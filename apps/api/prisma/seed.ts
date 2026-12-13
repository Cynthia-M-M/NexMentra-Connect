import {
  AccountStatus,
  GoalStatus,
  PrismaClient,
  RequestStatus,
  Role,
  SessionStatus,
} from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

function requiredDemoPassword(name: string) {
  const password = process.env[name];
  if (!password || password.length < 16) {
    throw new Error(`${name} must be set to a unique password of at least 16 characters`);
  }
  return password;
}

async function main() {
  if (process.env.DEMO_SEED_ENABLED !== 'true') {
    throw new Error('Demo seeding is disabled; set DEMO_SEED_ENABLED=true to opt in');
  }

  const learnerPassword = requiredDemoPassword('DEMO_LEARNER_PASSWORD');
  const mentorPassword = requiredDemoPassword('DEMO_MENTOR_PASSWORD');
  if (learnerPassword === mentorPassword) {
    throw new Error('DEMO_LEARNER_PASSWORD and DEMO_MENTOR_PASSWORD must be different');
  }

  const [learnerPasswordHash, mentorPasswordHash] = await Promise.all([
    bcrypt.hash(learnerPassword, 12),
    bcrypt.hash(mentorPassword, 12),
  ]);
  const now = new Date();
  const future = (days: number) => new Date(now.getTime() + days * 86_400_000);

  await prisma.$transaction(async (transaction) => {
    const learner = await transaction.user.upsert({
      where: { email: 'learner.demo@nexmentra.local' },
      create: {
        email: 'learner.demo@nexmentra.local',
        passwordHash: learnerPasswordHash,
        role: Role.LEARNER,
        status: AccountStatus.ACTIVE,
      },
      update: {
        passwordHash: learnerPasswordHash,
        role: Role.LEARNER,
        status: AccountStatus.ACTIVE,
      },
    });
    const mentor = await transaction.user.upsert({
      where: { email: 'mentor.demo@nexmentra.local' },
      create: {
        email: 'mentor.demo@nexmentra.local',
        passwordHash: mentorPasswordHash,
        role: Role.MENTOR,
        status: AccountStatus.ACTIVE,
      },
      update: {
        passwordHash: mentorPasswordHash,
        role: Role.MENTOR,
        status: AccountStatus.ACTIVE,
      },
    });
    const secondMentor = await transaction.user.upsert({
      where: { email: 'mentor.product.demo@nexmentra.local' },
      create: {
        email: 'mentor.product.demo@nexmentra.local',
        passwordHash: mentorPasswordHash,
        role: Role.MENTOR,
        status: AccountStatus.ACTIVE,
      },
      update: {
        passwordHash: mentorPasswordHash,
        role: Role.MENTOR,
        status: AccountStatus.ACTIVE,
      },
    });

    const profiles = [
      {
        userId: learner.id,
        displayName: 'Amina Yusuf',
        bio: 'Aspiring product leader learning to build inclusive digital products.',
        country: 'Kenya',
        city: 'Nairobi',
        interests: ['Product', 'Career growth'],
        availability: ['Weekday evenings'],
      },
      {
        userId: mentor.id,
        displayName: 'Zuri Okafor',
        bio: 'Product strategist supporting early-career builders and teams.',
        country: 'Nigeria',
        city: 'Lagos',
        interests: ['Product strategy', 'Leadership'],
        availability: ['Tuesday', 'Friday'],
      },
      {
        userId: secondMentor.id,
        displayName: 'David Kimani',
        bio: 'Software engineer mentoring developers in cloud-native delivery.',
        country: 'Kenya',
        city: 'Nairobi',
        interests: ['Software engineering', 'Cloud'],
        availability: ['Wednesday', 'Saturday'],
      },
    ];

    for (const profile of profiles) {
      await transaction.profile.upsert({
        where: { userId: profile.userId },
        create: profile,
        update: profile,
      });
    }

    const mentorProfile = await transaction.profile.findUniqueOrThrow({
      where: { userId: mentor.id },
    });
    const secondMentorProfile = await transaction.profile.findUniqueOrThrow({
      where: { userId: secondMentor.id },
    });
    const skills = [
      { profileId: mentorProfile.id, name: 'Product Strategy', category: 'Product', normalizedName: 'product strategy' },
      { profileId: mentorProfile.id, name: 'Career Coaching', category: 'Career', normalizedName: 'career coaching' },
      { profileId: secondMentorProfile.id, name: 'TypeScript', category: 'Engineering', normalizedName: 'typescript' },
      { profileId: secondMentorProfile.id, name: 'Cloud Platforms', category: 'Cloud', normalizedName: 'cloud platforms' },
    ];
    for (const skill of skills) {
      await transaction.skill.upsert({
        where: {
          profileId_normalizedName: {
            profileId: skill.profileId,
            normalizedName: skill.normalizedName,
          },
        },
        create: skill,
        update: { name: skill.name, category: skill.category },
      });
    }

    const request = await transaction.mentorshipRequest.upsert({
      where: { id: 'demo_request_accepted_v1' },
      create: {
        id: 'demo_request_accepted_v1',
        learnerId: learner.id,
        mentorId: mentor.id,
        status: RequestStatus.ACCEPTED,
        requestMessage: 'I would appreciate guidance on building a product portfolio.',
        responseMessage: 'Happy to help you plan your next steps.',
      },
      update: {
        learnerId: learner.id,
        mentorId: mentor.id,
        status: RequestStatus.ACCEPTED,
        requestMessage: 'I would appreciate guidance on building a product portfolio.',
        responseMessage: 'Happy to help you plan your next steps.',
      },
    });
    await transaction.session.upsert({
      where: { id: 'demo_session_scheduled_v1' },
      create: {
        id: 'demo_session_scheduled_v1',
        requestId: request.id,
        learnerId: learner.id,
        mentorId: mentor.id,
        scheduledAt: future(3),
        durationMinutes: 45,
        status: SessionStatus.SCHEDULED,
        notes: 'Review portfolio goals and choose a first case study.',
      },
      update: {
        requestId: request.id,
        learnerId: learner.id,
        mentorId: mentor.id,
        scheduledAt: future(3),
        durationMinutes: 45,
        status: SessionStatus.SCHEDULED,
        notes: 'Review portfolio goals and choose a first case study.',
      },
    });

    const goal = await transaction.goal.upsert({
      where: { id: 'demo_goal_portfolio_v1' },
      create: {
        id: 'demo_goal_portfolio_v1',
        learnerId: learner.id,
        title: 'Build a product portfolio',
        description: 'Create three evidence-based product case studies.',
        targetDate: future(45),
        status: GoalStatus.IN_PROGRESS,
      },
      update: {
        learnerId: learner.id,
        title: 'Build a product portfolio',
        description: 'Create three evidence-based product case studies.',
        targetDate: future(45),
        status: GoalStatus.IN_PROGRESS,
      },
    });
    await transaction.progressUpdate.upsert({
      where: { id: 'demo_progress_case_study_v1' },
      create: {
        id: 'demo_progress_case_study_v1',
        goalId: goal.id,
        learnerId: learner.id,
        title: 'Completed first case study',
        notes: 'Documented the research, decisions, and outcomes.',
        percentComplete: 33,
      },
      update: {
        goalId: goal.id,
        learnerId: learner.id,
        title: 'Completed first case study',
        notes: 'Documented the research, decisions, and outcomes.',
        percentComplete: 33,
      },
    });

    const resources = [
      {
        id: 'demo_resource_portfolio_v1',
        title: 'Career portfolio guide',
        description: 'A practical framework for documenting career evidence.',
        type: 'GUIDE',
        url: 'https://example.com/portfolio-guide',
        category: 'Career planning',
        tags: ['career', 'portfolio'],
        createdById: mentor.id,
      },
      {
        id: 'demo_resource_meeting_v1',
        title: 'Mentorship meeting template',
        description: 'Prepare focused, productive mentorship conversations.',
        type: 'TEMPLATE',
        url: 'https://example.com/meeting-template',
        category: 'Mentorship',
        tags: ['mentorship'],
        createdById: mentor.id,
      },
    ];
    for (const resource of resources) {
      await transaction.resource.upsert({
        where: { id: resource.id },
        create: resource,
        update: resource,
      });
    }
  });

  console.info('Demo records seeded or updated successfully.');
}

main()
  .catch((error: unknown) => {
    console.error('Database seeding failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
