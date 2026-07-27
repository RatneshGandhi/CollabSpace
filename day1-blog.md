# Building a Real-Time Collaborative Document Editor: Day 1 Scaffolding, Docker, and Drizzle ORM

Every developer dreams of building a flagship project that stands out—something that mirrors the architecture of real-world SaaS products rather than college assignments. For my portfolio flagship project, I am building **CollabSpace**: a production-grade, real-time collaborative document editor (think Google Docs meets Notion, with a developer-centric twist). 

Today was **Day 1**, and instead of rushing to write API endpoints, I focused entirely on establishing a clean, secure, and professional development infrastructure. Here is a review of what I built, the engineering decisions behind them, and what I learned along the way.

---

## The Architectural Blueprint (Tech Stack)
To build a highly responsive, real-time system, I chose a modern **PERN** stack laid out as a monorepo:
*   **Frontend:** React (JavaScript) + Vite + Tailwind CSS + TanStack Query.
*   **Backend:** Node.js + Express.js + WebSockets (Socket.IO).
*   **Database & ORM:** PostgreSQL + Drizzle ORM (via the `pg` node-postgres driver).
*   **DevOps:** Docker (for local database isolation).

---

## Lesson 1: Professional Planning Over Rushing Code
In software companies, coding doesn't start in the editor—it starts on the planning board. 

Before initializing Git, I set up a **GitHub Project Board** using a Kanban structure (`Backlog`, `To Do`, `In Progress`, `Review/Testing`, `Done`) and defined our first release milestone: **`v0.1.0 - Auth & CRUD`**. 

I broke the day's goals into distinct tickets, mapped them on the board, and dragged the first card into **In Progress**. This habit keeps development focused and prevents "scope creep."

---

## Lesson 2: Git Hygiene and Secrets Security
One of the easiest ways to fail a code review is committing database credentials (`.env`) or bloating your repository with `node_modules`. 

I set up a defensive `.gitignore` in the root workspace directory. During this step, I learned a subtle but critical lesson: **Git ignore patterns are highly strict about leading spaces.** A copy-paste indentation error can cause Git to miss patterns completely. 

After cleaning up the leading spaces and running `git reset` to clear the cached staging index, only clean, untracked source directories remained.

---

## Lesson 3: Running PostgreSQL Without "Installing" It (Enter Docker)
For local database development, I decided not to pollute my Windows host system with a native PostgreSQL installation. Instead, I used **Docker**.

By running:
```bash
docker run --name collab-pg -e POSTGRES_PASSWORD=mysecretpassword -e POSTGRES_DB=collabspace -p 5432:5432 -d postgres
```
Docker pulled a pre-configured PostgreSQL Linux image, booted it in a sandbox container, and mapped port `5432` inside the container to `localhost:5432` on my Windows host. 

To my Express server, the database behaves as if it is installed locally, but my host machine remains clean. If I ever want to delete it, one command (`docker rm`) cleans it up completely.

---

## Lesson 4: The Database Connection Pool vs. Single Connections
In Express, opening a new database connection for every incoming HTTP request is a recipe for disaster. Establishing a connection requires handshakes and authentication which add 20ms–100ms of latency, and high traffic spikes can crash the database by exhausting connection limits.

To solve this, I configured a **Connection Pool** (`pg.Pool`):
```javascript
import { Pool } from 'pg';

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});
```
The pool maintains a warm cache of persistent database connections. When a request arrives, it borrows a connection, executes the query instantly, and returns it to the pool. This maximizes throughput and lowers latency.

---

## Lesson 5: Schema Mapping with Drizzle ORM
To query the database, I chose **Drizzle ORM** over Prisma or raw SQL drivers. Drizzle acts as a lightweight, type-safe SQL-like translator. 

I defined our initial schema inside `src/db/schema.js` using JavaScript:
```javascript
import { pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  email: text('email').unique().notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull()
});
```
This serves as our single source of truth. Drizzle Kit reads this JS structure and auto-generates raw SQL migration files inside our `/drizzle` folder. We run:
1.  `npm run db:generate` to output migrations.
2.  `npm run db:migrate` to push them to PostgreSQL.

I then ran `npx drizzle-kit studio` which opened Drizzle's built-in visual editor in my browser, letting me inspect the generated tables directly.

---

## Wrapping Up Day 1
By the end of the day, I had:
*   [x] Set up the Kanban board and milestone tracks.
*   [x] Configured Git and defensive ignore files.
*   [x] Spun up a PostgreSQL database inside a Docker container.
*   [x] Configured Express with ES Modules, connected to PostgreSQL via Drizzle ORM, and verified a `GET /api/v1/health` route.
*   [x] Flattened the frontend Vite + React project layout.
*   [x] Pushed a clean initial commit to GitHub.

Day 1 is in the books, and all today's tickets are marked **Done**. 

**Next Up for Day 2:** User registration, password encryption (bcrypt), and building our secure JWT authentication pipeline!

*Are you building with Drizzle ORM or Docker? Let me know your thoughts on this setup in the comments!*
