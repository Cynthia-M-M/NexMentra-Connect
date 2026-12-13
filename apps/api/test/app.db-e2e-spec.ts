import 'dotenv/config';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { AccountStatus, GoalStatus, RequestStatus, Role, SessionStatus } from '@prisma/client';
import bcrypt from 'bcryptjs';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';
import { PrismaService } from '../src/prisma/prisma.service.js';

describe('Full API + PostgreSQL integration (db-e2e)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  const runId = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const createdUserIds: string[] = [];

  beforeAll(async () => {
    process.env.JWT_SECRET ??= 'local-dev-only-jwt-secret-change-in-prod';
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }),
    );
    await app.init();
    prisma = app.get(PrismaService);
  });

  afterAll(async () => {
    if (prisma && createdUserIds.length > 0) {
      await prisma.progressUpdate.deleteMany({
        where: { learnerId: { in: createdUserIds } },
      });
      await prisma.session.deleteMany({
        where: {
          OR: [
            { learnerId: { in: createdUserIds } },
            { mentorId: { in: createdUserIds } },
          ],
        },
      });
      await prisma.mentorshipRequest.deleteMany({
        where: {
          OR: [
            { learnerId: { in: createdUserIds } },
            { mentorId: { in: createdUserIds } },
          ],
        },
      });
      await prisma.goal.deleteMany({
        where: { learnerId: { in: createdUserIds } },
      });
      await prisma.user.deleteMany({
        where: { id: { in: createdUserIds } },
      });
    }
    if (app) {
      await app.close();
    }
  });

  it('exercises real PostgreSQL persistence, auth/RBAC guards, ownership checks, and session-goal linkage', async () => {
    await request(app.getHttpServer())
      .get('/health')
      .expect(200)
      .expect(({ body }) => {
        expect(body.status).toBe('ok');
        expect(body.service).toBe('nexmentra-api');
      });

    // Public mentor directory reads real seeded mentors from PostgreSQL.
    const seededMentors = await request(app.getHttpServer()).get('/mentors').expect(200);
    expect(seededMentors.body.length).toBeGreaterThanOrEqual(2);

    // Self-registering as ADMIN must be blocked.
    await request(app.getHttpServer())
      .post('/auth/register')
      .send({
        email: `blocked-admin-${runId}@example.test`,
        password: 'StrongTestPassword123!',
        displayName: 'Blocked Admin',
        role: Role.ADMIN,
      })
      .expect(400);

    // Register two learners and two mentors in real PostgreSQL.
    const learner1Res = await request(app.getHttpServer())
      .post('/auth/register')
      .send({
        email: `learner1-${runId}@example.test`,
        password: 'StrongTestPassword123!',
        displayName: 'DB Learner One',
        role: Role.LEARNER,
      })
      .expect(201);
    const learner1Token = learner1Res.body.accessToken as string;
    const learner1Id = learner1Res.body.user.id as string;
    createdUserIds.push(learner1Id);

    // Duplicate registration must fail with 409 Conflict.
    await request(app.getHttpServer())
      .post('/auth/register')
      .send({
        email: `learner1-${runId}@example.test`,
        password: 'StrongTestPassword123!',
        displayName: 'Duplicate Learner',
        role: Role.LEARNER,
      })
      .expect(409);

    const learner2Res = await request(app.getHttpServer())
      .post('/auth/register')
      .send({
        email: `learner2-${runId}@example.test`,
        password: 'StrongTestPassword123!',
        displayName: 'DB Learner Two',
        role: Role.LEARNER,
      })
      .expect(201);
    const learner2Token = learner2Res.body.accessToken as string;
    createdUserIds.push(learner2Res.body.user.id as string);

    const mentor1Res = await request(app.getHttpServer())
      .post('/auth/register')
      .send({
        email: `mentor1-${runId}@example.test`,
        password: 'StrongTestPassword123!',
        displayName: 'DB Mentor One',
        role: Role.MENTOR,
      })
      .expect(201);
    const mentor1Token = mentor1Res.body.accessToken as string;
    const mentor1Id = mentor1Res.body.user.id as string;
    createdUserIds.push(mentor1Id);

    const mentor2Res = await request(app.getHttpServer())
      .post('/auth/register')
      .send({
        email: `mentor2-${runId}@example.test`,
        password: 'StrongTestPassword123!',
        displayName: 'DB Mentor Two',
        role: Role.MENTOR,
      })
      .expect(201);
    const mentor2Token = mentor2Res.body.accessToken as string;
    createdUserIds.push(mentor2Res.body.user.id as string);

    // Login verifies real bcrypt hash against PostgreSQL.
    await request(app.getHttpServer())
      .post('/auth/login')
      .send({
        email: `learner1-${runId}@example.test`,
        password: 'StrongTestPassword123!',
      })
      .expect(201);

    // Mentor updates profile and skills in a real Prisma transaction.
    await request(app.getHttpServer())
      .patch('/profiles/me')
      .set('Authorization', `Bearer ${mentor1Token}`)
      .send({
        displayName: `DB Mentor One ${runId}`,
        bio: 'PostgreSQL-backed E2E mentor profile.',
        country: 'Kenya',
        city: 'Nairobi',
        skills: ['NestJS Architecture', 'PostgreSQL'],
        availability: ['Monday', 'Thursday'],
      })
      .expect(200);

    const filteredMentors = await request(app.getHttpServer())
      .get(`/mentors?search=${encodeURIComponent(runId)}`)
      .expect(200);
    expect(filteredMentors.body).toHaveLength(1);
    expect(filteredMentors.body[0].skills.map((s: { name: string }) => s.name)).toContain(
      'NestJS Architecture',
    );

    // Mentor cannot submit a mentorship request (only learners can).
    await request(app.getHttpServer())
      .post('/mentorship-requests')
      .set('Authorization', `Bearer ${mentor2Token}`)
      .send({
        mentorId: mentor1Id,
        requestMessage: 'Mentors should not be allowed to request mentorship.',
      })
      .expect(400);

    // Learner 1 submits a mentorship request to Mentor 1.
    const requestRes = await request(app.getHttpServer())
      .post('/mentorship-requests')
      .set('Authorization', `Bearer ${learner1Token}`)
      .send({
        mentorId: mentor1Id,
        requestMessage: 'Looking for guidance on full-stack testing and architecture.',
      })
      .expect(201);
    const mentorshipRequestId = requestRes.body.id as string;
    expect(requestRes.body.status).toBe(RequestStatus.PENDING);

    // Authorization checks on mentorship request transitions:
    // 1) Learner 1 cannot accept their own request.
    await request(app.getHttpServer())
      .patch(`/mentorship-requests/${mentorshipRequestId}/status`)
      .set('Authorization', `Bearer ${learner1Token}`)
      .send({ status: RequestStatus.ACCEPTED })
      .expect(400);

    // 2) Mentor 2 cannot accept Mentor 1's request.
    await request(app.getHttpServer())
      .patch(`/mentorship-requests/${mentorshipRequestId}/status`)
      .set('Authorization', `Bearer ${mentor2Token}`)
      .send({ status: RequestStatus.ACCEPTED })
      .expect(403);

    // 3) Mentor 1 sees the pending request and accepts it.
    const mentorRequestsRes = await request(app.getHttpServer())
      .get('/mentorship-requests')
      .set('Authorization', `Bearer ${mentor1Token}`)
      .expect(200);
    expect(mentorRequestsRes.body.some((r: { id: string }) => r.id === mentorshipRequestId)).toBe(
      true,
    );

    await request(app.getHttpServer())
      .patch(`/mentorship-requests/${mentorshipRequestId}/status`)
      .set('Authorization', `Bearer ${mentor1Token}`)
      .send({ status: RequestStatus.ACCEPTED, responseMessage: 'Excited to mentor you!' })
      .expect(200)
      .expect(({ body }) => expect(body.status).toBe(RequestStatus.ACCEPTED));

    // 4) Re-updating an already accepted request is rejected with 409.
    await request(app.getHttpServer())
      .patch(`/mentorship-requests/${mentorshipRequestId}/status`)
      .set('Authorization', `Bearer ${mentor1Token}`)
      .send({ status: RequestStatus.DECLINED })
      .expect(409);

    // Learner 1 creates a goal; Learner 2 cannot modify or record progress on it.
    const goalRes = await request(app.getHttpServer())
      .post('/goals')
      .set('Authorization', `Bearer ${learner1Token}`)
      .send({ title: 'Master full-stack E2E testing' })
      .expect(201);
    const goalId = goalRes.body.id as string;

    await request(app.getHttpServer())
      .post(`/goals/${goalId}/progress`)
      .set('Authorization', `Bearer ${learner2Token}`)
      .send({ title: 'Unauthorized update', percentComplete: 50 })
      .expect(403);

    // Past session scheduling must fail validation/service rule.
    await request(app.getHttpServer())
      .post('/sessions')
      .set('Authorization', `Bearer ${learner1Token}`)
      .send({
        requestId: mentorshipRequestId,
        scheduledAt: new Date(Date.now() - 3_600_000).toISOString(),
        durationMinutes: 45,
      })
      .expect(400);

    // Learner 2 cannot schedule a session on Learner 1's accepted request.
    await request(app.getHttpServer())
      .post('/sessions')
      .set('Authorization', `Bearer ${learner2Token}`)
      .send({
        requestId: mentorshipRequestId,
        scheduledAt: new Date(Date.now() + 86_400_000).toISOString(),
        durationMinutes: 45,
      })
      .expect(403);

    // Learner 1 schedules a future session linked to their goal.
    const sessionRes = await request(app.getHttpServer())
      .post('/sessions')
      .set('Authorization', `Bearer ${learner1Token}`)
      .send({
        requestId: mentorshipRequestId,
        goalId,
        scheduledAt: new Date(Date.now() + 2 * 86_400_000).toISOString(),
        durationMinutes: 60,
        notes: 'Initial agenda for testing review.',
      })
      .expect(201);
    const sessionId = sessionRes.body.id as string;

    // Mentor 1 saves session notes and marks session COMPLETED.
    await request(app.getHttpServer())
      .patch(`/sessions/${sessionId}`)
      .set('Authorization', `Bearer ${mentor1Token}`)
      .send({ notes: 'Reviewed Playwright and Cypress strategies.', status: SessionStatus.COMPLETED })
      .expect(200)
      .expect(({ body }) => {
        expect(body.status).toBe(SessionStatus.COMPLETED);
        expect(body.notes).toBe('Reviewed Playwright and Cypress strategies.');
      });

    // Learner 1 records 100% progress; goal transitions to COMPLETED and appears on session.
    await request(app.getHttpServer())
      .post(`/goals/${goalId}/progress`)
      .set('Authorization', `Bearer ${learner1Token}`)
      .send({ title: 'Completed E2E suite', percentComplete: 100 })
      .expect(201);

    const goalsRes = await request(app.getHttpServer())
      .get('/goals')
      .set('Authorization', `Bearer ${learner1Token}`)
      .expect(200);
    expect(goalsRes.body[0].status).toBe(GoalStatus.COMPLETED);

    const sessionsRes = await request(app.getHttpServer())
      .get('/sessions')
      .set('Authorization', `Bearer ${mentor1Token}`)
      .expect(200);
    const completedSession = sessionsRes.body.find((s: { id: string }) => s.id === sessionId);
    expect(completedSession.goal.progress[0].percentComplete).toBe(100);

    // Non-admin learner cannot access admin routes.
    await request(app.getHttpServer())
      .get('/admin/summary')
      .set('Authorization', `Bearer ${learner1Token}`)
      .expect(403);

    // Create a real ADMIN user directly in PostgreSQL and test admin RBAC + account suspension.
    const adminPassword = 'AdminTestPassword123!';
    const adminUser = await prisma.user.create({
      data: {
        email: `admin-${runId}@example.test`,
        passwordHash: await bcrypt.hash(adminPassword, 4),
        role: Role.ADMIN,
        status: AccountStatus.ACTIVE,
        profile: { create: { displayName: 'DB Test Admin' } },
      },
    });
    createdUserIds.push(adminUser.id);

    const adminLoginRes = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: adminUser.email, password: adminPassword })
      .expect(201);
    const adminToken = adminLoginRes.body.accessToken as string;

    await request(app.getHttpServer())
      .get('/admin/summary')
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200)
      .expect(({ body }) => {
        expect(body.users).toBeGreaterThanOrEqual(5);
      });

    // Admin suspends Learner 1; existing JWT is immediately rejected by JwtAuthGuard.
    await request(app.getHttpServer())
      .patch(`/admin/users/${learner1Id}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: AccountStatus.SUSPENDED })
      .expect(200)
      .expect(({ body }) => expect(body.status).toBe(AccountStatus.SUSPENDED));

    await request(app.getHttpServer())
      .get('/users/me')
      .set('Authorization', `Bearer ${learner1Token}`)
      .expect(401);

    await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: `learner1-${runId}@example.test`, password: 'StrongTestPassword123!' })
      .expect(401);

    // Admin cannot suspend another ADMIN account.
    await request(app.getHttpServer())
      .patch(`/admin/users/${adminUser.id}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: AccountStatus.SUSPENDED })
      .expect(403);
  });
});
