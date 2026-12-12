import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import {
  AccountStatus,
  GoalStatus,
  Prisma,
  RequestStatus,
  Role,
  SessionStatus,
} from '@prisma/client';
import bcrypt from 'bcryptjs';
import { PrismaService } from './prisma/prisma.service.js';
import type {
  CreateGoalDto,
  CreateProgressDto,
  CreateRequestDto,
  CreateSessionDto,
  LoginDto,
  RegisterDto,
  UpdateAccountStatusDto,
  UpdateGoalDto,
  UpdateProfileDto,
  UpdateRequestStatusDto,
  UpdateSessionDto,
  UpdateSessionStatusDto,
} from './app.types.js';
import type { JwtPayload } from './auth/jwt-auth.guard.js';

type Actor = Pick<JwtPayload, 'sub' | 'role'>;

@Injectable()
export class AppService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
  ) {}

  health() {
    return { status: 'ok', service: 'nexmentra-api', timestamp: new Date().toISOString() };
  }

  async register(input: RegisterDto) {
    const email = input.email.trim().toLowerCase();
    const role = input.role ?? Role.LEARNER;
    if (role === Role.ADMIN) {
      throw new BadRequestException('Administrator accounts cannot be self-registered');
    }

    const existing = await this.prisma.user.findUnique({ where: { email } });
    if (existing) {
      throw new ConflictException('An account with this email already exists');
    }

    const user = await this.prisma.user.create({
      data: {
        email,
        passwordHash: await bcrypt.hash(input.password, 12),
        role,
        status: AccountStatus.ACTIVE,
        profile: { create: { displayName: input.displayName.trim() } },
      },
      include: { profile: true },
    });
    return this.issueToken(user);
  }

  async login(input: LoginDto) {
    const user = await this.prisma.user.findUnique({
      where: { email: input.email.trim().toLowerCase() },
      include: { profile: true },
    });
    if (
      !user ||
      user.status !== AccountStatus.ACTIVE ||
      !(await bcrypt.compare(input.password, user.passwordHash))
    ) {
      throw new UnauthorizedException('Invalid email or password');
    }
    return this.issueToken(user);
  }

  recovery() {
    throw new BadRequestException('Password recovery is not configured for this application yet');
  }

  async me(actor: Actor) {
    const user = await this.prisma.user.findUnique({
      where: { id: actor.sub },
      select: {
        id: true,
        email: true,
        role: true,
        status: true,
        profile: { include: { skills: true } },
      },
    });
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async updateProfile(actor: Actor, input: UpdateProfileDto) {
    const { skills, ...profileInput } = input;
    return this.prisma.$transaction(async (transaction) => {
      const profile = await transaction.profile.upsert({
        where: { userId: actor.sub },
        create: { userId: actor.sub, ...profileInput },
        update: profileInput,
      });

      if (skills !== undefined) {
        const normalizedSkills = [...new Set(
          skills.map((skill) => skill.trim()).filter(Boolean),
        )];
        await transaction.skill.deleteMany({ where: { profileId: profile.id } });
        if (normalizedSkills.length) {
          await transaction.skill.createMany({
            data: normalizedSkills.map((name) => ({
              profileId: profile.id,
              name,
              normalizedName: name.toLowerCase(),
            })),
            skipDuplicates: true,
          });
        }
      }

      return transaction.profile.findUniqueOrThrow({
        where: { id: profile.id },
        include: { skills: true },
      });
    });
  }

  async mentors(search?: string) {
    const users = await this.prisma.user.findMany({
      where: {
        role: Role.MENTOR,
        status: AccountStatus.ACTIVE,
        profile: search
          ? {
              OR: [
                { displayName: { contains: search, mode: 'insensitive' } },
                { bio: { contains: search, mode: 'insensitive' } },
                { city: { contains: search, mode: 'insensitive' } },
                { country: { contains: search, mode: 'insensitive' } },
                { skills: { some: { name: { contains: search, mode: 'insensitive' } } } },
              ],
            }
          : undefined,
      },
      select: {
        id: true,
        profile: { include: { skills: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
    return users.map(({ id, profile }) => ({
      id,
      displayName: profile?.displayName ?? 'Mentor',
      bio: profile?.bio ?? '',
      city: profile?.city ?? '',
      country: profile?.country ?? '',
      skills: profile?.skills.map(({ name, category }) => ({ name, category })) ?? [],
    }));
  }

  async mentor(id: string) {
    const mentor = await this.prisma.user.findFirst({
      where: { id, role: Role.MENTOR, status: AccountStatus.ACTIVE },
      select: {
        id: true,
        profile: { include: { skills: true } },
      },
    });
    if (!mentor) throw new NotFoundException('Mentor not found');
    return {
      id: mentor.id,
      displayName: mentor.profile?.displayName ?? 'Mentor',
      bio: mentor.profile?.bio ?? '',
      city: mentor.profile?.city ?? '',
      country: mentor.profile?.country ?? '',
      skills: mentor.profile?.skills.map(({ name, category }) => ({ name, category })) ?? [],
    };
  }

  async requests(actor: Actor) {
    const where: Prisma.MentorshipRequestWhereInput =
      actor.role === Role.ADMIN
        ? {}
        : actor.role === Role.MENTOR
          ? { mentorId: actor.sub }
          : { learnerId: actor.sub };
    return this.prisma.mentorshipRequest.findMany({
      where,
      include: {
        learner: { select: { id: true, profile: { select: { displayName: true } } } },
        mentor: { select: { id: true, profile: { select: { displayName: true } } } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async createRequest(actor: Actor, input: CreateRequestDto) {
    if (actor.role !== Role.LEARNER) {
      throw new BadRequestException('Only learners can submit mentorship requests');
    }
    if (input.mentorId === actor.sub) {
      throw new BadRequestException('You cannot request mentorship from yourself');
    }
    const mentor = await this.prisma.user.findFirst({
      where: { id: input.mentorId, role: Role.MENTOR, status: AccountStatus.ACTIVE },
      select: { id: true },
    });
    if (!mentor) throw new NotFoundException('Mentor not found');
    return this.prisma.mentorshipRequest.create({
      data: { learnerId: actor.sub, mentorId: mentor.id, requestMessage: input.requestMessage.trim() },
    });
  }

  async updateRequestStatus(actor: Actor, id: string, input: UpdateRequestStatusDto) {
    const request = await this.prisma.mentorshipRequest.findUnique({ where: { id } });
    if (!request) throw new NotFoundException('Mentorship request not found');
    const mayRespond = actor.role === Role.ADMIN || (actor.role === Role.MENTOR && request.mentorId === actor.sub);
    const mayCancel = actor.role === Role.LEARNER && request.learnerId === actor.sub;
    if (!mayRespond && !mayCancel) throw new ForbiddenException('You cannot update this request');
    if (
      (mayCancel && input.status !== RequestStatus.CANCELLED) ||
      (mayRespond &&
        input.status !== RequestStatus.ACCEPTED &&
        input.status !== RequestStatus.DECLINED)
    ) {
      throw new BadRequestException('This status transition is not allowed');
    }
    if (request.status !== RequestStatus.PENDING) {
      throw new ConflictException('Only pending requests can be updated');
    }
    return this.prisma.mentorshipRequest.update({
      where: { id },
      data: { status: input.status, responseMessage: input.responseMessage?.trim() },
    });
  }

  async sessions(actor: Actor) {
    const where: Prisma.SessionWhereInput =
      actor.role === Role.ADMIN ? {} : actor.role === Role.MENTOR ? { mentorId: actor.sub } : { learnerId: actor.sub };
    return this.prisma.session.findMany({
      where,
      include: {
        learner: { select: { id: true, profile: { select: { displayName: true } } } },
        mentor: { select: { id: true, profile: { select: { displayName: true } } } },
        goal: {
          include: { progress: { orderBy: { recordedAt: 'desc' }, take: 1 } },
        },
      },
      orderBy: { scheduledAt: 'asc' },
      take: 100,
    });
  }

  async createSession(actor: Actor, input: CreateSessionDto) {
    const request = await this.prisma.mentorshipRequest.findUnique({ where: { id: input.requestId } });
    if (!request || request.status !== RequestStatus.ACCEPTED) {
      throw new NotFoundException('Accepted mentorship request not found');
    }
    if (actor.sub !== request.learnerId && actor.sub !== request.mentorId && actor.role !== Role.ADMIN) {
      throw new ForbiddenException('You are not part of this mentorship request');
    }
    const scheduledAt = new Date(input.scheduledAt);
    if (scheduledAt.getTime() <= Date.now()) {
      throw new BadRequestException('Sessions must be scheduled for a future date and time');
    }
    if (input.goalId) {
      const goal = await this.prisma.goal.findUnique({ where: { id: input.goalId } });
      if (!goal || goal.learnerId !== request.learnerId) {
        throw new BadRequestException('The selected goal does not belong to the learner');
      }
    }
    return this.prisma.session.create({
      data: {
        requestId: request.id,
        goalId: input.goalId,
        learnerId: request.learnerId,
        mentorId: request.mentorId,
        scheduledAt,
        durationMinutes: input.durationMinutes,
        notes: input.notes,
      },
    });
  }

  async updateSessionStatus(actor: Actor, id: string, input: UpdateSessionStatusDto) {
    return this.updateSession(actor, id, input);
  }

  async updateSession(actor: Actor, id: string, input: UpdateSessionDto) {
    const session = await this.prisma.session.findUnique({ where: { id } });
    if (!session) throw new NotFoundException('Session not found');
    if (actor.role !== Role.ADMIN && actor.sub !== session.learnerId && actor.sub !== session.mentorId) {
      throw new ForbiddenException('You are not part of this session');
    }
    if (input.status === undefined && input.notes === undefined) {
      throw new BadRequestException('Provide session notes or a status update');
    }
    if (input.status !== undefined && session.status !== SessionStatus.SCHEDULED) {
      throw new ConflictException('Only scheduled sessions can be updated');
    }
    if (input.status === SessionStatus.SCHEDULED) {
      throw new BadRequestException('A session cannot be rescheduled through this endpoint');
    }
    if (input.status === SessionStatus.NO_SHOW && actor.role === Role.LEARNER) {
      throw new ForbiddenException('Only mentors or administrators can mark a no-show');
    }
    return this.prisma.session.update({
      where: { id },
      data: {
        ...(input.status ? { status: input.status } : {}),
        ...(input.notes !== undefined ? { notes: input.notes.trim() || null } : {}),
      },
    });
  }

  async goals(actor: Actor) {
    return this.prisma.goal.findMany({
      where: actor.role === Role.ADMIN ? {} : { learnerId: actor.sub },
      include: { progress: { orderBy: { recordedAt: 'desc' } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  createGoal(actor: Actor, input: CreateGoalDto) {
    if (actor.role !== Role.LEARNER) {
      throw new BadRequestException('Only learners can create goals');
    }
    return this.prisma.goal.create({
      data: {
        learnerId: actor.sub,
        title: input.title.trim(),
        description: input.description?.trim(),
        targetDate: input.targetDate ? new Date(input.targetDate) : undefined,
      },
    });
  }

  async updateGoal(actor: Actor, id: string, input: UpdateGoalDto) {
    const goal = await this.prisma.goal.findUnique({ where: { id } });
    if (!goal) throw new NotFoundException('Goal not found');
    if (actor.role !== Role.ADMIN && goal.learnerId !== actor.sub) {
      throw new ForbiddenException('You cannot update this goal');
    }
    return this.prisma.goal.update({
      where: { id },
      data: {
        title: input.title?.trim(),
        description: input.description?.trim(),
        targetDate: input.targetDate ? new Date(input.targetDate) : undefined,
        status: input.status,
      },
    });
  }

  async createProgress(actor: Actor, goalId: string, input: CreateProgressDto) {
    if (actor.role !== Role.LEARNER) {
      throw new ForbiddenException('Only learners can update goal progress');
    }
    const goal = await this.prisma.goal.findUnique({ where: { id: goalId } });
    if (!goal) throw new NotFoundException('Goal not found');
    if (goal.learnerId !== actor.sub) {
      throw new ForbiddenException('You cannot update this goal');
    }

    return this.prisma.$transaction(async (transaction) => {
      const progress = await transaction.progressUpdate.create({
        data: {
          goalId,
          learnerId: actor.sub,
          title: input.title.trim(),
          notes: input.notes?.trim(),
          percentComplete: input.percentComplete,
        },
      });
      await transaction.goal.update({
        where: { id: goalId },
        data: {
          status:
            input.percentComplete === 100
              ? GoalStatus.COMPLETED
              : input.percentComplete > 0
                ? GoalStatus.IN_PROGRESS
                : GoalStatus.NOT_STARTED,
        },
      });
      return progress;
    });
  }

  resources() {
    return this.prisma.resource.findMany({ orderBy: { createdAt: 'desc' }, take: 100 });
  }

  opportunities() {
    return this.prisma.opportunity.findMany({ orderBy: { createdAt: 'desc' }, take: 100 });
  }

  async adminSummary(actor: Actor) {
    if (actor.role !== Role.ADMIN) throw new ForbiddenException('Administrator access required');
    const [users, mentors, pendingRequests] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.user.count({ where: { role: Role.MENTOR, status: AccountStatus.ACTIVE } }),
      this.prisma.mentorshipRequest.count({ where: { status: RequestStatus.PENDING } }),
    ]);
    return { users, mentors, pendingRequests };
  }

  async adminUsers(actor: Actor) {
    if (actor.role !== Role.ADMIN) throw new ForbiddenException('Administrator access required');
    return this.prisma.user.findMany({
      select: {
        id: true,
        email: true,
        role: true,
        status: true,
        createdAt: true,
        profile: { select: { displayName: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
  }

  async updateAccountStatus(actor: Actor, id: string, input: UpdateAccountStatusDto) {
    if (actor.role !== Role.ADMIN) throw new ForbiddenException('Administrator access required');
    if (input.status === AccountStatus.PENDING) {
      throw new BadRequestException('Accounts can only be activated or suspended');
    }
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: { id: true, role: true },
    });
    if (!user) throw new NotFoundException('User not found');
    if (user.role === Role.ADMIN) {
      throw new ForbiddenException('Administrator accounts cannot be changed here');
    }
    return this.prisma.user.update({
      where: { id },
      data: { status: input.status },
      select: { id: true, email: true, role: true, status: true },
    });
  }

  private async issueToken(user: {
    id: string;
    email: string;
    role: Role;
    profile: { displayName: string } | null;
  }) {
    const accessToken = await this.jwt.signAsync({
      sub: user.id,
      email: user.email,
      role: user.role,
    });
    return {
      accessToken,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        displayName: user.profile?.displayName ?? '',
      },
    };
  }
}
