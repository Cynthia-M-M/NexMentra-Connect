import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { AccountStatus, RequestStatus, Role, SessionStatus } from '@prisma/client';
import { JwtService } from '@nestjs/jwt';
import bcrypt from 'bcryptjs';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';
import { PrismaService } from './../src/prisma/prisma.service.js';

type TestProfile = {
  id: string;
  displayName: string;
  bio: string;
  country: string;
  city: string;
  interests: string[];
  availability: string[];
  skills: { name: string; category: string }[];
};

type TestUser = {
  id: string;
  email: string;
  passwordHash: string;
  role: Role;
  status: AccountStatus;
  profile: TestProfile | null;
  createdAt: Date;
};

type TestRequest = {
  id: string;
  learnerId: string;
  mentorId: string;
  status: RequestStatus;
  requestMessage: string;
  responseMessage?: string;
  createdAt: Date;
};

type TestSession = {
  id: string;
  requestId: string;
  goalId?: string;
  learnerId: string;
  mentorId: string;
  scheduledAt: Date;
  durationMinutes: number;
  status: SessionStatus;
  notes?: string;
};

describe('Core mentorship journey (HTTP e2e)', () => {
  let app: INestApplication<App>;
  let prisma: Awaited<ReturnType<typeof createPrismaMock>>;

  beforeAll(() => {
    process.env.JWT_SECRET = 'test-only-secret-that-is-never-used-outside-tests';
  });

  beforeAll(async () => {
    const setup = await createPrismaMock();
    prisma = setup;

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(PrismaService)
      .useValue(prisma)
      .overrideProvider(JwtService)
      .useValue({
        signAsync: async (payload: object) => `test-token-${JSON.stringify(payload)}`,
        verifyAsync: async (token: string) => {
          if (!token.startsWith('test-token-')) throw new Error('invalid token');
          return JSON.parse(token.slice('test-token-'.length));
        },
      })
      .compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));
    await app.init();
  }, 30_000);

  it('lists mentors, registers a learner, accepts a request, and schedules a session', async () => {
    const mentors = await request(app.getHttpServer())
      .get('/mentors')
      .expect(200);
    expect(mentors.body).toEqual([
      expect.objectContaining({ id: 'mentor-1', displayName: 'Zuri Okafor' }),
    ]);

    const learnerAuth = await request(app.getHttpServer())
      .post('/auth/register')
      .send({
        email: 'learner@example.test',
        password: 'a-secure-test-password',
        displayName: 'Test Learner',
      })
      .expect(201);
    const learnerToken = learnerAuth.body.accessToken as string;
    const learnerId = learnerAuth.body.user.id as string;

    const createdRequest = await request(app.getHttpServer())
      .post('/mentorship-requests')
      .set('Authorization', `Bearer ${learnerToken}`)
      .send({
        mentorId: 'mentor-1',
        requestMessage: 'I would like advice about my software career.',
      })
      .expect(201);
    expect(createdRequest.body.status).toBe(RequestStatus.PENDING);

    const mentorAuth = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: 'mentor.demo@example.test', password: 'mentor-test-password' })
      .expect(201);
    const mentorToken = mentorAuth.body.accessToken as string;

    await request(app.getHttpServer())
      .patch(`/mentorship-requests/${createdRequest.body.id}/status`)
      .set('Authorization', `Bearer ${mentorToken}`)
      .send({ status: RequestStatus.ACCEPTED, responseMessage: 'Let us work through your goals.' })
      .expect(200)
      .expect(({ body }) => expect(body.status).toBe(RequestStatus.ACCEPTED));

    const scheduledAt = new Date(Date.now() + 7 * 86_400_000).toISOString();
    const session = await request(app.getHttpServer())
      .post('/sessions')
      .set('Authorization', `Bearer ${learnerToken}`)
      .send({
        requestId: createdRequest.body.id,
        scheduledAt,
        durationMinutes: 45,
        notes: 'Discuss next career steps.',
      })
      .expect(201);
    expect(session.body).toEqual(
      expect.objectContaining({
        learnerId,
        mentorId: 'mentor-1',
        status: SessionStatus.SCHEDULED,
        durationMinutes: 45,
      }),
    );

    const learnerSessions = await request(app.getHttpServer())
      .get('/sessions')
      .set('Authorization', `Bearer ${learnerToken}`)
      .expect(200);
    expect(learnerSessions.body).toHaveLength(1);
    expect(learnerSessions.body[0]).toEqual(
      expect.objectContaining({
        id: session.body.id,
        learner: expect.objectContaining({ id: learnerId }),
        mentor: expect.objectContaining({ id: 'mentor-1' }),
      }),
    );
    expect(prisma.requests.get(createdRequest.body.id)?.status).toBe(RequestStatus.ACCEPTED);
  });

  it('returns the API health response', async () => {
    await request(app.getHttpServer())
      .get('/health')
      .expect(200)
      .expect(({ body }) => {
        expect(body.status).toBe('ok');
        expect(body.service).toBe('nexmentra-api');
      });
  });

  it('rejects unauthenticated access to mentorship requests', async () => {
    await request(app.getHttpServer()).get('/mentorship-requests').expect(401);
  });

  it('validates registration input before calling persistence', async () => {
    await request(app.getHttpServer())
      .post('/auth/register')
      .send({ email: 'not-an-email', password: 'short' })
      .expect(400);
  });

  afterAll(async () => {
    await app.close();
  });
});

async function createPrismaMock() {
  const passwordHash = await bcrypt.hash('mentor-test-password', 4);
  const mentor: TestUser = {
    id: 'mentor-1',
    email: 'mentor.demo@example.test',
    passwordHash,
    role: Role.MENTOR,
    status: AccountStatus.ACTIVE,
    profile: {
      id: 'profile-mentor-1',
      displayName: 'Zuri Okafor',
      bio: 'A mentor for the integration test.',
      country: 'Nigeria',
      city: 'Lagos',
      interests: ['Product'],
      availability: ['Friday'],
      skills: [{ name: 'Product Strategy', category: 'Product' }],
    },
    createdAt: new Date(),
  };
  const users = new Map<string, TestUser>([[mentor.id, mentor]]);
  const requests = new Map<string, TestRequest>();
  const sessions = new Map<string, TestSession>();
  let nextId = 0;
  const newId = (prefix: string) => `${prefix}-${++nextId}`;

  return {
    users,
    requests,
    sessions,
    user: {
      async findUnique({ where }: { where: { id?: string; email?: string } }) {
        return [...users.values()].find((user) =>
          where.id ? user.id === where.id : user.email === where.email,
        ) ?? null;
      },
      async findMany({ where }: { where: { role?: Role; status?: AccountStatus } }) {
        return [...users.values()].filter((user) =>
          (!where.role || user.role === where.role) &&
          (!where.status || user.status === where.status),
        );
      },
      async findFirst({ where }: { where: { id: string; role: Role; status: AccountStatus } }) {
        const user = users.get(where.id);
        return user?.role === where.role && user.status === where.status ? user : null;
      },
      async create({
        data,
      }: {
        data: {
          email: string;
          passwordHash: string;
          role: Role;
          status: AccountStatus;
          profile?: { create: { displayName: string } };
        };
      }) {
        const profile = data.profile
          ? {
              id: newId('profile'),
              displayName: data.profile.create.displayName,
              bio: '',
              country: '',
              city: '',
              interests: [],
              availability: [],
              skills: [],
            }
          : null;
        const user: TestUser = {
          id: newId('learner'),
          email: data.email,
          passwordHash: data.passwordHash,
          role: data.role,
          status: data.status,
          profile,
          createdAt: new Date(),
        };
        users.set(user.id, user);
        return user;
      },
    },
    mentorshipRequest: {
      async create({
        data,
      }: {
        data: { learnerId: string; mentorId: string; requestMessage: string };
      }) {
        const created: TestRequest = {
          id: newId('request'),
          learnerId: data.learnerId,
          mentorId: data.mentorId,
          status: RequestStatus.PENDING,
          requestMessage: data.requestMessage,
          createdAt: new Date(),
        };
        requests.set(created.id, created);
        return created;
      },
      async findUnique({ where }: { where: { id: string } }) {
        return requests.get(where.id) ?? null;
      },
      async update({
        where,
        data,
      }: {
        where: { id: string };
        data: { status: RequestStatus; responseMessage?: string };
      }) {
        const current = requests.get(where.id);
        if (!current) throw new Error('Test request not found');
        const updated = { ...current, ...data };
        requests.set(where.id, updated);
        return updated;
      },
      async findMany({ where }: { where: { learnerId?: string; mentorId?: string } }) {
        return [...requests.values()].filter((entry) =>
          (!where.learnerId || entry.learnerId === where.learnerId) &&
          (!where.mentorId || entry.mentorId === where.mentorId),
        );
      },
    },
    session: {
      async create({
        data,
      }: {
        data: {
          requestId: string;
          goalId?: string;
          learnerId: string;
          mentorId: string;
          scheduledAt: Date;
          durationMinutes: number;
          notes?: string;
        };
      }) {
        const created: TestSession = {
          id: newId('session'),
          ...data,
          status: SessionStatus.SCHEDULED,
        };
        sessions.set(created.id, created);
        return created;
      },
      async findMany({ where }: { where: { learnerId?: string; mentorId?: string } }) {
        return [...sessions.values()]
          .filter((entry) =>
            (!where.learnerId || entry.learnerId === where.learnerId) &&
            (!where.mentorId || entry.mentorId === where.mentorId),
          )
          .map((entry) => ({
            ...entry,
            learner: { id: entry.learnerId, profile: { displayName: users.get(entry.learnerId)?.profile?.displayName } },
            mentor: { id: entry.mentorId, profile: { displayName: users.get(entry.mentorId)?.profile?.displayName } },
            goal: null,
          }));
      },
    },
  };
}
