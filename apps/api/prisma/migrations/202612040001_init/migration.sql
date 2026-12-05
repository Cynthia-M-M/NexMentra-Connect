CREATE TYPE "Role" AS ENUM ('LEARNER', 'MENTOR', 'ADMIN');
CREATE TYPE "AccountStatus" AS ENUM ('PENDING', 'ACTIVE', 'SUSPENDED');
CREATE TYPE "RequestStatus" AS ENUM ('PENDING', 'ACCEPTED', 'DECLINED', 'CANCELLED', 'COMPLETED');
CREATE TYPE "SessionStatus" AS ENUM ('SCHEDULED', 'COMPLETED', 'CANCELLED', 'NO_SHOW');
CREATE TYPE "GoalStatus" AS ENUM ('NOT_STARTED', 'IN_PROGRESS', 'COMPLETED');

CREATE TABLE "User" (
  "id" TEXT PRIMARY KEY,
  "email" TEXT NOT NULL UNIQUE,
  "passwordHash" TEXT NOT NULL,
  "role" "Role" NOT NULL DEFAULT 'LEARNER',
  "status" "AccountStatus" NOT NULL DEFAULT 'ACTIVE',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL
);

CREATE TABLE "Profile" (
  "id" TEXT PRIMARY KEY,
  "userId" TEXT NOT NULL UNIQUE,
  "displayName" TEXT NOT NULL,
  "bio" TEXT,
  "country" TEXT,
  "city" TEXT,
  "imageUrl" TEXT,
  "interests" TEXT[] NOT NULL DEFAULT '{}',
  "availability" TEXT[] NOT NULL DEFAULT '{}',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Profile_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE "Skill" ("id" TEXT PRIMARY KEY,"name" TEXT NOT NULL,"category" TEXT,"normalizedName" TEXT NOT NULL,"profileId" TEXT,CONSTRAINT "Skill_profileId_fkey" FOREIGN KEY ("profileId") REFERENCES "Profile"("id") ON DELETE CASCADE ON UPDATE CASCADE);
CREATE UNIQUE INDEX "Skill_profileId_normalizedName_key" ON "Skill"("profileId","normalizedName");
CREATE TABLE "MentorshipRequest" ("id" TEXT PRIMARY KEY,"learnerId" TEXT NOT NULL,"mentorId" TEXT NOT NULL,"status" "RequestStatus" NOT NULL DEFAULT 'PENDING',"requestMessage" TEXT NOT NULL,"responseMessage" TEXT,"createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,"updatedAt" TIMESTAMP(3) NOT NULL,CONSTRAINT "MentorshipRequest_learnerId_fkey" FOREIGN KEY ("learnerId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE,CONSTRAINT "MentorshipRequest_mentorId_fkey" FOREIGN KEY ("mentorId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE);
CREATE INDEX "MentorshipRequest_learnerId_status_idx" ON "MentorshipRequest"("learnerId","status");
CREATE INDEX "MentorshipRequest_mentorId_status_idx" ON "MentorshipRequest"("mentorId","status");
CREATE TABLE "Session" ("id" TEXT PRIMARY KEY,"requestId" TEXT,"learnerId" TEXT NOT NULL,"mentorId" TEXT NOT NULL,"scheduledAt" TIMESTAMP(3) NOT NULL,"durationMinutes" INTEGER NOT NULL DEFAULT 60,"status" "SessionStatus" NOT NULL DEFAULT 'SCHEDULED',"notes" TEXT,"meetingLinkReference" TEXT,"createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,"updatedAt" TIMESTAMP(3) NOT NULL,CONSTRAINT "Session_requestId_fkey" FOREIGN KEY ("requestId") REFERENCES "MentorshipRequest"("id") ON DELETE SET NULL ON UPDATE CASCADE,CONSTRAINT "Session_learnerId_fkey" FOREIGN KEY ("learnerId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE,CONSTRAINT "Session_mentorId_fkey" FOREIGN KEY ("mentorId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE);
CREATE TABLE "Goal" ("id" TEXT PRIMARY KEY,"learnerId" TEXT NOT NULL,"title" TEXT NOT NULL,"description" TEXT,"targetDate" TIMESTAMP(3),"status" "GoalStatus" NOT NULL DEFAULT 'NOT_STARTED',"createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,"updatedAt" TIMESTAMP(3) NOT NULL,CONSTRAINT "Goal_learnerId_fkey" FOREIGN KEY ("learnerId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE);
CREATE TABLE "ProgressUpdate" ("id" TEXT PRIMARY KEY,"goalId" TEXT,"learnerId" TEXT NOT NULL,"title" TEXT NOT NULL,"notes" TEXT,"percentComplete" INTEGER NOT NULL DEFAULT 0,"recordedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,CONSTRAINT "ProgressUpdate_goalId_fkey" FOREIGN KEY ("goalId") REFERENCES "Goal"("id") ON DELETE CASCADE ON UPDATE CASCADE,CONSTRAINT "ProgressUpdate_learnerId_fkey" FOREIGN KEY ("learnerId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE);
CREATE TABLE "Resource" ("id" TEXT PRIMARY KEY,"title" TEXT NOT NULL,"description" TEXT NOT NULL,"type" TEXT NOT NULL,"url" TEXT NOT NULL,"category" TEXT NOT NULL,"tags" TEXT[] NOT NULL DEFAULT '{}',"createdById" TEXT,"createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,"updatedAt" TIMESTAMP(3) NOT NULL,CONSTRAINT "Resource_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE);
CREATE TABLE "Opportunity" ("id" TEXT PRIMARY KEY,"title" TEXT NOT NULL,"organization" TEXT NOT NULL,"location" TEXT,"type" TEXT NOT NULL,"deadline" TIMESTAMP(3),"link" TEXT NOT NULL,"category" TEXT NOT NULL,"tags" TEXT[] NOT NULL DEFAULT '{}',"createdById" TEXT,"createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,"updatedAt" TIMESTAMP(3) NOT NULL,CONSTRAINT "Opportunity_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE);
