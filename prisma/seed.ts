import { config } from "dotenv";
config({ path: ".env.local" });

import { Pool } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../lib/generated/prisma";
import { hashSync } from "bcryptjs";

const pool = new Pool({ connectionString: process.env["DATABASE_URL"] });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

// Default password for seed users: "password123"
const DEFAULT_PASSWORD_HASH = hashSync("password123", 10);

async function main() {
  // Clean existing data
  await prisma.postStatusChange.deleteMany();
  await prisma.calendarEvent.deleteMany();
  await prisma.post.deleteMany();
  await prisma.brandVoice.deleteMany();
  await prisma.visionStory.deleteMany();
  await prisma.coreValues.deleteMany();
  await prisma.membership.deleteMany();
  await prisma.session.deleteMany();
  await prisma.account.deleteMany();
  await prisma.verificationToken.deleteMany();
  await prisma.user.deleteMany();
  await prisma.organisation.deleteMany();

  // Create organisation
  const org = await prisma.organisation.create({
    data: {
      name: "Changemakers United",
      slug: "changemakers-united",
      description: "A social impact content collective",
    },
  });

  // Create users
  const alice = await prisma.user.create({
    data: {
      email: "alice@example.com",
      name: "Alice Johnson",
      passwordHash: DEFAULT_PASSWORD_HASH,
      onboardingComplete: true,
    },
  });

  const bob = await prisma.user.create({
    data: {
      email: "bob@example.com",
      name: "Bob Martinez",
      passwordHash: DEFAULT_PASSWORD_HASH,
      onboardingComplete: false,
    },
  });

  // Create memberships
  await prisma.membership.create({
    data: {
      userId: alice.id,
      organisationId: org.id,
      role: "ADMIN",
    },
  });

  await prisma.membership.create({
    data: {
      userId: bob.id,
      organisationId: org.id,
      role: "EDITOR",
    },
  });

  // Create Alice's core values
  await prisma.coreValues.create({
    data: {
      userId: alice.id,
      values: [
        { id: "v1", label: "Justice" },
        { id: "v2", label: "Community" },
        { id: "v3", label: "Sustainability" },
      ],
    },
  });

  // Create Alice's vision story
  await prisma.visionStory.create({
    data: {
      userId: alice.id,
      text: "I envision a world where every community has equal access to clean water, green spaces, and the resources to thrive — where collective action is the norm, not the exception.",
    },
  });

  // Create Alice's brand voice
  await prisma.brandVoice.create({
    data: {
      userId: alice.id,
      tone: "Warm, purposeful, and direct",
      style: "Conversational but authoritative",
      vocabulary: ["changemaker", "collective action", "impact", "community-driven"],
      examples: [
        "Every small action ripples outward. Today, we planted 200 trees with our neighbors.",
        "Justice isn't abstract — it's the clean water in your tap and the park down your street.",
      ],
      summary:
        "Speaks with conviction and warmth. Uses concrete examples over abstract language. Favors 'we' over 'I'. Ties every message back to community impact.",
    },
  });

  // Create sample posts
  const post1 = await prisma.post.create({
    data: {
      title: "Community Garden Launch",
      content:
        "Excited to announce our new community garden project! Together, we're transforming an empty lot into a space for growing food, building relationships, and nurturing our neighborhood.",
      platforms: ["INSTAGRAM", "LINKEDIN"],
      platformVariants: [
        {
          platform: "instagram",
          content:
            "🌱 Big news! Our community garden is officially open. From empty lot to thriving green space — built by neighbors, for neighbors. #CommunityGarden #CollectiveAction",
        },
        {
          platform: "linkedin",
          content:
            "Proud to share that our community garden initiative has officially launched. What started as a conversation between neighbors is now a thriving space for food security and community building.",
        },
      ],
      status: "APPROVED",
      scheduledAt: new Date("2026-04-28T10:00:00Z"),
      alignmentScore: 92,
      authorId: alice.id,
      organisationId: org.id,
    },
  });

  const post2 = await prisma.post.create({
    data: {
      title: "Water Access Report",
      content:
        "New data shows 1 in 4 families in our district still lack reliable clean water access. This is a justice issue, and we need to talk about it.",
      platforms: ["X", "FACEBOOK"],
      platformVariants: [
        {
          platform: "x",
          content:
            "1 in 4 families in our district lack clean water. This isn't a statistic — it's a justice issue. Thread on what we can do 👇",
        },
        {
          platform: "facebook",
          content:
            "New data just dropped about water access in our district, and it's not good. 1 in 4 families still don't have reliable clean water. Here's what we're doing about it, and how you can help.",
        },
      ],
      status: "DRAFT",
      authorId: alice.id,
      organisationId: org.id,
    },
  });

  // Create calendar events linked to posts
  await prisma.calendarEvent.create({
    data: {
      title: "Publish: Community Garden Launch",
      startTime: new Date("2026-04-28T10:00:00Z"),
      allDay: false,
      userId: alice.id,
      organisationId: org.id,
      postId: post1.id,
    },
  });

  // Create a standalone calendar event
  await prisma.calendarEvent.create({
    data: {
      title: "Content planning meeting",
      description: "Weekly sync on content strategy and upcoming campaigns",
      startTime: new Date("2026-04-30T14:00:00Z"),
      endTime: new Date("2026-04-30T15:00:00Z"),
      allDay: false,
      userId: alice.id,
      organisationId: org.id,
    },
  });

  // Create a status change for post1
  await prisma.postStatusChange.create({
    data: {
      postId: post1.id,
      actorId: alice.id,
      fromStatus: "DRAFT",
      toStatus: "REVIEW",
      comment: "Ready for review",
    },
  });

  await prisma.postStatusChange.create({
    data: {
      postId: post1.id,
      actorId: bob.id,
      fromStatus: "REVIEW",
      toStatus: "APPROVED",
      comment: "Looks great — on brand and on message.",
    },
  });

  console.log("Seed complete:");
  console.log(`  Organisation: ${org.name} (${org.slug})`);
  console.log(`  Users: ${alice.name}, ${bob.name}`);
  console.log(`  Posts: ${post1.title}, ${post2.title}`);
  console.log(`  Calendar events: 2`);
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
