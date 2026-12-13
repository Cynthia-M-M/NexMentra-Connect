import { BadRequestException, ForbiddenException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { AccountStatus, RequestStatus, Role, SessionStatus } from '@prisma/client';
import { JwtService } from '@nestjs/jwt';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AppService } from './app.service.js';
import { PrismaService } from './prisma/prisma.service.js';

describe('AppService mentorship workflow', () => {
  const prisma = {
    user: {
      findUnique: vi.fn(),
      findMany: vi.fn(),
      update: vi.fn(),
    },
    profile: {
      upsert: vi.fn(),
      findUniqueOrThrow: vi.fn(),
    },
    skill: {
      deleteMany: vi.fn(),
      createMany: vi.fn(),
    },
    $transaction: vi.fn(),
    mentorshipRequest: {
      findUnique: vi.fn(),
      update: vi.fn(),
    },
    goal: {
      findUnique: vi.fn(),
    },
    session: {
      create: vi.fn(),
      findUnique: vi.fn(),
      update: vi.fn(),
      findMany: vi.fn(),
    },
  };
  let service: AppService;

  beforeEach(async () => {
    vi.resetAllMocks();
    prisma.$transaction.mockImplementation((callback) => callback(prisma));
    const module = await Test.createTestingModule({
      providers: [
        AppService,
        { provide: PrismaService, useValue: prisma },
        { provide: JwtService, useValue: {} },
      ],
    }).compile();
    service = module.get(AppService);
  });

  it('links a learner-owned goal when scheduling an accepted mentorship session', async () => {
    prisma.mentorshipRequest.findUnique.mockResolvedValue({
      id: 'request-1',
      learnerId: 'learner-1',
      mentorId: 'mentor-1',
      status: RequestStatus.ACCEPTED,
    });
    prisma.goal.findUnique.mockResolvedValue({ id: 'goal-1', learnerId: 'learner-1' });
    prisma.session.create.mockResolvedValue({ id: 'session-1', goalId: 'goal-1' });

    await expect(service.createSession(
      { sub: 'learner-1', role: Role.LEARNER },
      {
        requestId: 'request-1',
        scheduledAt: new Date(Date.now() + 86_400_000).toISOString(),
        durationMinutes: 60,
        goalId: 'goal-1',
      },
    )).resolves.toEqual({ id: 'session-1', goalId: 'goal-1' });

    expect(prisma.session.create).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({ requestId: 'request-1', goalId: 'goal-1' }),
    }));
  });

  it("rejects linking another learner's goal to a session", async () => {
    prisma.mentorshipRequest.findUnique.mockResolvedValue({
      id: 'request-1',
      learnerId: 'learner-1',
      mentorId: 'mentor-1',
      status: RequestStatus.ACCEPTED,
    });
    prisma.goal.findUnique.mockResolvedValue({ id: 'goal-2', learnerId: 'different-learner' });

    await expect(service.createSession(
      { sub: 'learner-1', role: Role.LEARNER },
      {
        requestId: 'request-1',
        scheduledAt: '2026-12-13T10:00:00.000Z',
        durationMinutes: 60,
        goalId: 'goal-2',
      },
    )).rejects.toBeInstanceOf(BadRequestException);
    expect(prisma.session.create).not.toHaveBeenCalled();
  });

  it('rejects scheduling a session in the past', async () => {
    prisma.mentorshipRequest.findUnique.mockResolvedValue({
      id: 'request-1',
      learnerId: 'learner-1',
      mentorId: 'mentor-1',
      status: RequestStatus.ACCEPTED,
    });

    await expect(service.createSession(
      { sub: 'learner-1', role: Role.LEARNER },
      {
        requestId: 'request-1',
        scheduledAt: new Date(Date.now() - 60_000).toISOString(),
        durationMinutes: 60,
      },
    )).rejects.toBeInstanceOf(BadRequestException);
    expect(prisma.session.create).not.toHaveBeenCalled();
  });

  it('lets the assigned mentor accept a pending request', async () => {
    prisma.mentorshipRequest.findUnique.mockResolvedValue({
      id: 'request-1',
      learnerId: 'learner-1',
      mentorId: 'mentor-1',
      status: RequestStatus.PENDING,
    });
    prisma.mentorshipRequest.update.mockResolvedValue({
      id: 'request-1',
      status: RequestStatus.ACCEPTED,
    });

    await expect(service.updateRequestStatus(
      { sub: 'mentor-1', role: Role.MENTOR },
      'request-1',
      { status: RequestStatus.ACCEPTED },
    )).resolves.toEqual({ id: 'request-1', status: RequestStatus.ACCEPTED });
    expect(prisma.mentorshipRequest.update).toHaveBeenCalledWith({
      where: { id: 'request-1' },
      data: { status: RequestStatus.ACCEPTED, responseMessage: undefined },
    });
  });

  it("prevents a different mentor from responding to another mentor's request", async () => {
    prisma.mentorshipRequest.findUnique.mockResolvedValue({
      id: 'request-1',
      learnerId: 'learner-1',
      mentorId: 'mentor-1',
      status: RequestStatus.PENDING,
    });

    await expect(service.updateRequestStatus(
      { sub: 'mentor-2', role: Role.MENTOR },
      'request-1',
      { status: RequestStatus.ACCEPTED },
    )).rejects.toBeInstanceOf(ForbiddenException);
    expect(prisma.mentorshipRequest.update).not.toHaveBeenCalled();
  });

  it('returns a mentor only sessions assigned to that mentor and includes linked progress', async () => {
    prisma.session.findMany.mockResolvedValue([]);

    await service.sessions({ sub: 'mentor-1', role: Role.MENTOR });

    expect(prisma.session.findMany).toHaveBeenCalledWith(expect.objectContaining({
      where: { mentorId: 'mentor-1' },
      include: expect.objectContaining({
        goal: {
          include: { progress: { orderBy: { recordedAt: 'desc' }, take: 1 } },
        },
      }),
    }));
  });

  it('allows a session participant to save notes and complete a scheduled session', async () => {
    prisma.session.findUnique.mockResolvedValue({
      id: 'session-1',
      learnerId: 'learner-1',
      mentorId: 'mentor-1',
      status: SessionStatus.SCHEDULED,
    });
    prisma.session.update.mockResolvedValue({ id: 'session-1', status: SessionStatus.COMPLETED });

    await expect(service.updateSession(
      { sub: 'mentor-1', role: Role.MENTOR },
      'session-1',
      { status: SessionStatus.COMPLETED, notes: '  Discussed the next milestone.  ' },
    )).resolves.toEqual({ id: 'session-1', status: SessionStatus.COMPLETED });

    expect(prisma.session.update).toHaveBeenCalledWith({
      where: { id: 'session-1' },
      data: { status: SessionStatus.COMPLETED, notes: 'Discussed the next milestone.' },
    });
  });

  it('prevents a nonparticipant from changing session notes', async () => {
    prisma.session.findUnique.mockResolvedValue({
      id: 'session-1',
      learnerId: 'learner-1',
      mentorId: 'mentor-1',
      status: SessionStatus.SCHEDULED,
    });

    await expect(service.updateSession(
      { sub: 'other-user', role: Role.LEARNER },
      'session-1',
      { notes: 'private notes' },
    )).rejects.toBeInstanceOf(ForbiddenException);
    expect(prisma.session.update).not.toHaveBeenCalled();
  });

  it('lists account-safe user details for an administrator', async () => {
    const users = [{ id: 'user-1', email: 'learner@example.test', role: Role.LEARNER }];
    prisma.user.findMany.mockResolvedValue(users);

    await expect(service.adminUsers({ sub: 'admin-1', role: Role.ADMIN })).resolves.toEqual(users);
    expect(prisma.user.findMany).toHaveBeenCalledWith(expect.objectContaining({
      select: expect.not.objectContaining({ passwordHash: true }),
      take: 100,
    }));
  });

  it('rejects account oversight requests from non-administrator roles', async () => {
    const mentor = { sub: 'mentor-1', role: Role.MENTOR };

    await expect(service.adminUsers(mentor)).rejects.toBeInstanceOf(ForbiddenException);
    await expect(service.updateAccountStatus(
      mentor,
      'user-1',
      { status: AccountStatus.SUSPENDED },
    )).rejects.toBeInstanceOf(ForbiddenException);
    expect(prisma.user.findMany).not.toHaveBeenCalled();
    expect(prisma.user.update).not.toHaveBeenCalled();
  });

  it('allows administrators to suspend a non-administrator account', async () => {
    prisma.user.findUnique.mockResolvedValue({ id: 'user-1', role: Role.LEARNER });
    prisma.user.update.mockResolvedValue({
      id: 'user-1',
      email: 'learner@example.test',
      role: Role.LEARNER,
      status: AccountStatus.SUSPENDED,
    });

    await expect(service.updateAccountStatus(
      { sub: 'admin-1', role: Role.ADMIN },
      'user-1',
      { status: AccountStatus.SUSPENDED },
    )).resolves.toMatchObject({ status: AccountStatus.SUSPENDED });
    expect(prisma.user.update).toHaveBeenCalledWith(expect.objectContaining({
      where: { id: 'user-1' },
      data: { status: AccountStatus.SUSPENDED },
    }));
  });

  it('prevents changing administrator accounts and rejects pending as a status update', async () => {
    prisma.user.findUnique.mockResolvedValue({ id: 'admin-2', role: Role.ADMIN });

    await expect(service.updateAccountStatus(
      { sub: 'admin-1', role: Role.ADMIN },
      'admin-2',
      { status: AccountStatus.SUSPENDED },
    )).rejects.toBeInstanceOf(ForbiddenException);
    await expect(service.updateAccountStatus(
      { sub: 'admin-1', role: Role.ADMIN },
      'user-1',
      { status: AccountStatus.PENDING },
    )).rejects.toBeInstanceOf(BadRequestException);
    expect(prisma.user.update).not.toHaveBeenCalled();
  });

  it('updates mentor skills atomically and normalizes duplicate skill names', async () => {
    prisma.profile.upsert.mockResolvedValue({ id: 'profile-1' });
    prisma.profile.findUniqueOrThrow.mockResolvedValue({
      id: 'profile-1',
      skills: [{ name: 'React' }, { name: 'Mentoring' }],
    });

    await expect(service.updateProfile(
      { sub: 'mentor-1', role: Role.MENTOR },
      { displayName: 'Mentor', skills: [' React ', 'React', 'Mentoring'] },
    )).resolves.toMatchObject({ skills: [{ name: 'React' }, { name: 'Mentoring' }] });

    expect(prisma.skill.deleteMany).toHaveBeenCalledWith({ where: { profileId: 'profile-1' } });
    expect(prisma.skill.createMany).toHaveBeenCalledWith({
      data: [
        { profileId: 'profile-1', name: 'React', normalizedName: 'react' },
        { profileId: 'profile-1', name: 'Mentoring', normalizedName: 'mentoring' },
      ],
      skipDuplicates: true,
    });
  });
});
