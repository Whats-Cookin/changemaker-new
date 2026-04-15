# Changemaker Content Planner

AI-powered content planner for social impact professionals, built around Catherine Alonzo's values-based framework. Users define their core values, vision story, and brand voice — then the tool helps them plan, create, schedule, and publish aligned content across platforms.

**Team Lead:** Golda Velez
**Slack Channel:** #changemaker

## Key Links

| Item | Link |
|------|------|
| Proposal | See below — feature research and scope |
| Task Board | TBD (Taiga) |
| Sprint Plan | [SPRINT-PLAN.md](SPRINT-PLAN.md) |
| Repo(s) | TBD — @SIA may have started one |
| DevOps | |
| Drive Folder | |
| Client | Catherine Alonzo — catherinealonzo.com |
| Start & End Dates | April 2026 — TBD |
| Timeline, Budget & Contacts | |
| Use cases / Design docs | catherinealonzo.com (book, workshop, quiz) |
| Marketing Sharables | |

*All team members should be added to [hackers](https://github.com/orgs/Whats-Cookin/teams/hackers) team, to slack channel, and to taiga. If you do not have access please ask the lead to add you.*

## Tech Stack (Agreed April 2026)

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js (App Router), TypeScript, Tailwind CSS, shadcn/ui |
| API | Next.js API Routes (`app/api/`) |
| AI Backend | amebo (Agent Framework) → Claude API |
| Database | PostgreSQL + Prisma ORM |
| Vector Store | pgvector (for RAG + alignment scoring) |

> **Note:** Original proposal was Svelte + Django. Team agreed to switch to Next.js + shadcn/ui for faster delivery — pre-built calendar, date picker, and form components out of the box. This is an MVP, not a demo — PostgreSQL from day one. See Slack discussion in #changemaker for full context.

---

## Getting Started / Background

### What is a content planner?

A content planner is a centralized tool that manages the full content lifecycle — plan, create, review, approve, schedule, publish, analyze — across multiple channels (social media, blog, email) from one workspace. Examples: Sprout Social, Jasper, Buffer, Hootsuite, Planable.

### Who is Catherine Alonzo?

Social impact consultant, author of *The Changemaker's Toolkit*, founder of Javelina (branding/marketing agency for social change), and host of the *How to Change the World* podcast. She helps changemakers discover their **core values** and **vision story** to drive intentional, aligned action.

Her 4-part framework:
1. **Vision Story** — a narrative for the world as you believe it should be
2. **Core Values** — 3-5 authentic values that guide decisions and behavior
3. **Consistent Action** — systems for sustained, focused effort
4. **Belief Building** — strengthening conviction in your ability to create change

### Our differentiator

Existing tools are either operations-focused (Sprout Social — scheduling, publishing, analytics) or AI-creation-focused (Jasper — content generation, brand voice). None start from a **values and purpose framework**. We build the content planner around Catherine's methodology: define your values/vision/story first, then AI helps create and schedule content that stays aligned.

### Key resources to study

- catherinealonzo.com — especially /the-book, /core-values-discovery-workshop, /my-story, /services
- The Changemaker's Toolkit (book)
- Core Values Discovery Workshop (1.5-2hr, identifies 3-5 core values)
- The Changemaker's Toolkit Quiz (online values assessment)

### Feature scope (prioritized)

**MVP:**
1. Visual content calendar (month/week view, drag-and-drop)
2. Multi-platform post composer (write once, customize per platform, preview)
3. Scheduling + auto-publish (Instagram, X, LinkedIn, Facebook)
4. Basic approval workflow (draft > review > approve > publish)
5. Asset library (images, video, templates)
6. Team roles & permissions
7. Basic analytics dashboard

**Phase 2:**
8. AI content generation (captions, hashtags, content ideas)
9. Optimal send time recommendations
10. Campaign tagging & filtering
11. Content templates

**Differentiator features (Catherine's framework):**
12. Values-aligned content generation — AI content stays true to user's defined values and brand voice
13. Core Values Discovery flow built into onboarding (digital version of Catherine's workshop)
14. Vision Story builder — guided process to define your narrative
15. Brand voice training from existing content
16. Alignment scoring — how well does your content match your stated values?

### Initial task allocation (discuss Monday 8am)

| Task | Owner | Status |
|------|-------|--------|
| Study content planner tools (Sprout, Jasper, etc.) | All | Done (initial research) |
| Study catherinealonzo.com thoroughly | All | In progress |
| Create MAIN.md from template | Zakia | Done |
| Mockup: values/vision/story onboarding flow | TBD | TBD |
| Share existing repo if started | SIA | TBD |
| Define tech stack | TBD | Monday |
| Set up Taiga board | TBD | Monday |

---

## Project Notes

### Competitive landscape (April 2026)

| Tool | Focus | Price | What it lacks |
|------|-------|-------|---------------|
| Sprout Social | Operations (schedule, publish, analytics) | $199-399/seat/mo | No values framework, AI is bolt-on |
| Jasper | AI content creation, brand voice | $39-59/mo | No publishing, no scheduling |
| Buffer | Simple scheduling | Free-$120/mo | Limited AI, no approval workflows |
| Hootsuite | Operations + some AI | $99-249/mo | No values alignment |
| Planable | Visual planning + approvals | $33-83/user/mo | No AI generation |

None combine values-based methodology with AI generation and publishing operations.

---

## Historical

*No previous phases — new project as of April 2026.*
