import { PrismaClient, Role, AccountStatus, RequestStatus, SessionStatus, GoalStatus } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  await prisma.progressUpdate.deleteMany();
  await prisma.goal.deleteMany();
  await prisma.session.deleteMany();
  await prisma.mentorshipRequest.deleteMany();
  await prisma.skill.deleteMany();
  await prisma.profile.deleteMany();
  await prisma.resource.deleteMany();
  await prisma.opportunity.deleteMany();
  await prisma.user.deleteMany();

  const password = await bcrypt.hash('Learner123!', 10);
  const learner = await prisma.user.create({ data: { email: 'learner@nexmentra.local', passwordHash: password, role: Role.LEARNER, status: AccountStatus.ACTIVE, profile: { create: { displayName: 'Amina Yusuf', bio: 'Aspiring product leader learning to build inclusive digital products.', country: 'Kenya', city: 'Nairobi', interests: ['Product', 'Career growth'], availability: ['Weekday evenings'] } } } });
  const mentorPassword = await bcrypt.hash('Mentor123!', 10);
  const mentor = await prisma.user.create({ data: { email: 'mentor@nexmentra.local', passwordHash: mentorPassword, role: Role.MENTOR, status: AccountStatus.ACTIVE, profile: { create: { displayName: 'Zuri Okafor', bio: 'Product strategist and experienced cross-functional mentor.', country: 'Nigeria', city: 'Lagos', interests: ['Product strategy', 'Leadership'], availability: ['Tuesday', 'Friday'], skills: { create: [{ name: 'Product Strategy', category: 'Product', normalizedName: 'product strategy' }, { name: 'Career Coaching', category: 'Career', normalizedName: 'career coaching' }] } } } } });
  const adminPassword = await bcrypt.hash('Admin123!', 10);
  await prisma.user.create({ data: { email: 'admin@nexmentra.local', passwordHash: adminPassword, role: Role.ADMIN, status: AccountStatus.ACTIVE, profile: { create: { displayName: 'NexMentra Administrator', country: 'International' } } } });

  const request = await prisma.mentorshipRequest.create({ data: { learnerId: learner.id, mentorId: mentor.id, status: RequestStatus.ACCEPTED, requestMessage: 'I would like guidance on building a product portfolio.' } });
  await prisma.session.create({ data: { requestId: request.id, learnerId: learner.id, mentorId: mentor.id, scheduledAt: new Date(Date.now() + 3 * 86400000), durationMinutes: 60, status: SessionStatus.SCHEDULED } });
  const goal = await prisma.goal.create({ data: { learnerId: learner.id, title: 'Build a strong product portfolio', description: 'Create and document three evidence-based product case studies.', targetDate: new Date(Date.now() + 45 * 86400000), status: GoalStatus.IN_PROGRESS } });
  await prisma.progressUpdate.create({ data: { learnerId: learner.id, goalId: goal.id, title: 'Completed first case study', notes: 'Added research, decisions, and outcomes.', percentComplete: 72 } });
  await prisma.resource.createMany({ data: [{ title: 'Career portfolio guide', description: 'A practical framework for documenting career evidence.', type: 'GUIDE', url: 'https://example.com/portfolio-guide', category: 'Career planning', tags: ['career', 'portfolio'], createdById: mentor.id }, { title: 'Mentorship meeting template', description: 'Prepare focused, productive mentorship conversations.', type: 'TEMPLATE', url: 'https://example.com/meeting-template', category: 'Mentorship', tags: ['mentorship'], createdById: mentor.id }] });
  await prisma.opportunity.createMany({ data: [{ title: 'African Tech Fellowship', organization: 'Community Technology Network', location: 'Africa', type: 'Fellowship', deadline: new Date(Date.now() + 30 * 86400000), link: 'https://example.com/fellowship', category: 'Fellowship', tags: ['technology'], createdById: mentor.id }, { title: 'Community Impact Internship', organization: 'Impact Collective', location: 'Remote', type: 'Internship', deadline: new Date(Date.now() + 40 * 86400000), link: 'https://example.com/internship', category: 'Internship', tags: ['community'], createdById: mentor.id }] });
}

main()
  .catch((error: unknown) => {
    console.error('Database seeding failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
