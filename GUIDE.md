# CollabSpace Development Guide & Engineering Handbook

Welcome to the team! This handbook serves as your core reference, architectural map, and engineering companion for building **CollabSpace**—a production-grade, real-time collaborative document editor.

As your Senior Mentor, my goal is to guide you in transitioning from an intermediate PERN (Postgres, Express, React, Node) developer into a professional software engineer. We will not take shortcuts, we will not build a simple "college assignment," and we will treat this codebase with the same standards required in a tech startup or enterprise environment.

---

## Table of Contents
1. [Project Overview](#1-project-overview)
2. [Product Vision](#2-product-vision)
3. [Learning Goals](#3-learning-goals)
4. [Development Philosophy](#4-development-philosophy)
5. [Development Roadmap](#5-development-roadmap)
6. [Daily Workflow](#6-daily-workflow)
7. [Git Workflow](#7-git-workflow)
8. [GitHub Projects & Task Management](#8-github-projects--task-management)
9. [Versioning Strategy (SemVer)](#9-versioning-strategy-semver)
10. [Folder Structure](#10-folder-structure)
11. [Coding Standards](#11-coding-standards)
12. [Engineering Best Practices & Principles](#12-engineering-best-practices--principles)
13. [Testing Strategy](#13-testing-strategy)
14. [Debugging Strategy](#14-debugging-strategy)
15. [Documentation Standards](#15-documentation-standards)
16. [Common Mistakes & Avoidance Strategies](#16-common-mistakes--avoidance-strategies)
17. [Code Review Checklist](#17-code-review-checklist)
18. [End-of-Day Checklist](#18-end-of-day-checklist)
19. [End-of-Week Checklist](#19-end-of-week-checklist)
20. [Project Completion Checklist (v1.0.0)](#20-project-completion-checklist-v100)

---

## 1. Project Overview

### What the Application Does
CollabSpace is a web-based, multi-user workspace that enables users to create, search, star, and collaboratively edit rich text documents in real-time. It features custom roles (Owner, Editor, Viewer), access request workflows, and live presence features such as collaborative cursors.

### Why it Exists
In a remote-first world, collaborative text manipulation is an essential utility. However, building sync engines, managing state consistency, ensuring secure permission transitions, and keeping database storage clean under frequent small writes present classic distributed systems challenges. CollabSpace serves as a concrete platform to solve these complex problems.

### Who the Users Are
*   **Knowledge Workers & Teams:** Need a shared canvas to draft documentation, notes, and specifications.
*   **Document Owners:** Require absolute control over who edits, reviews, or views their intellectual property.
*   **Collaborators:** Need a friction-free, instantaneous editing experience where they can see their colleagues working in real-time without overwriting each other's changes.

### Architectural Purpose of Features

```
+-------------------------------------------------------------------+
|                            CollabSpace                            |
+-----------------------------------+-------------------------------+
| Feature                           | Engineering Purpose           |
+-----------------------------------+-------------------------------+
| JWT Auth (HttpOnly Cookies)       | Secure Session Management     |
| Role-Based Access Control (RBAC)  | Data Privacy & Authorization  |
| WebSockets (Socket.IO)            | Event-Driven Sync & Presence  |
| Tiptap Editor & CRDT Integration  | Conflict Resolution & UX      |
| Activity Logging & Audit Trails   | Compliance & Event History    |
| DB Indexes & Search Optimizations | Low Latency Reads             |
+-----------------------------------+-------------------------------+
```

---

## 2. Product Vision

CollabSpace is designed to move beyond the saturated market of basic Google Docs clones. Google Docs is built for static, print-oriented document compilation. CollabSpace is envisioned as a **Developer-Centric Modular Wiki**.

### What Differentiates CollabSpace:
1.  **Block-Based Markdown Hybrids:** Integration of developer-first editing elements (syntax-highlighted code blocks, inline task check-lists, and math typesetting) alongside traditional rich text formatting.
2.  **Explicit Access Lifecycle:** Unlike Google Docs, where sharing often results in accidental link leaks, CollabSpace implements a strict "Permission Request Queue" where owners are prompted in real-time to accept or reject incoming viewer/editor request nodes.
3.  **Low-Footprint Footnote & Audit Trail:** A built-in history pane that acts like git commit records, showing exactly who modified what section, preventing the chaotic "undo-history" issues common in shared drives.

---

## 3. Learning Goals

Building this project is not about writing templates; it is about mastering architectural paradigms.

```
                      +-----------------------------+
                      |    Professional Mastery     |
                      +--------------+--------------+
                                     |
         +---------------------------+---------------------------+
         |                                                       |
+--------v--------+                                     +--------v--------+
|   System Design |                                     | Software Craft  |
+-----------------+                                     +-----------------+
 * Event-Driven Arch                                     * Clean Code (SOLID)
 * State Synchronization                                 * Defensive Coding
 * DB Indexing & Scaling                                 * Automated Testing
 * Security & Hardening                                  * CI/CD Pipelines
```

### Detailed Learning Outcomes:
*   **System Design & WebSockets:** Master connection state management, heartbeat mechanisms, workspace division (rooms), and how to recover from disconnect states without losing data.
*   **State Sync (CRDTs vs. OT):** Learn how collaborative editing algorithms resolve conflicts. Understand the mathematical foundation of Conflict-free Replicated Data Types (CRDTs) versus Operational Transformation (OT).
*   **Advanced Relational DB Design:** Master schema design in PostgreSQL, foreign keys, table relations (1:1, 1:N, N:M), transaction isolation levels, indexing, and migrations using **Drizzle ORM**.
*   **Security & Authorization:** Dive deep into cryptographic storage, signature validation, CSRF mitigation using SameSite/HttpOnly cookie architectures, and Route Guarding at both the API and socket boundaries.
*   **Clean Architecture (Separation of Concerns):** Structure code so that the transport layer (HTTP/Socket) is decoupled from the business logic layer (Services), which in turn is decoupled from the database layer (Drizzle schema/client).

---

## 4. Development Philosophy

Professional software engineers prioritize clarity, safety, and longevity over quick completion. Keep these core philosophies in mind:

### Code is Written for Humans First
*   If a junior engineer cannot understand your code within 5 minutes of reading, it is too complex.
*   Avoid clever one-liners or nesting operations. Prefer descriptive names, early returns, and isolated helper functions.

### The Trade-off of Tech Debt
*   It is acceptable to build simple implementations early (e.g., REST-based auto-save) *if* your codebase is designed modularly enough to swap it out for WebSockets later without rewriting your entire routing tier.
*   Document your technical trade-offs using `TODO` or `FIXME` comments, and track them as tasks.

### Defensive Engineering
*   Assume user input is malicious.
*   Assume the network is unstable.
*   Assume database calls can fail or timeout.
*   Implement boundaries (Zod validations, robust try/catch handlers, circuit breakers, fallback states) at every interface entry point.

---

## 5. Development Roadmap

To build CollabSpace effectively, we divide the project into six distinct phases. Each phase relies on the completion of the previous one. Do not skip ahead.

```
+--------------------------------------------------------------------------+
|                            ROADMAP LIFECYCLE                             |
+--------------------------------------------------------------------------+
|  Phase 1: Foundation & Auth API  -->  Phase 2: Document CRUD & REST      |
|                                                                          |
|  Phase 3: WebSocket Sync Engine  -->  Phase 4: Collaboration & RBAC      |
|                                                                          |
|  Phase 5: Exports & Dark Mode    -->  Phase 6: Hardening & Deployment    |
+--------------------------------------------------------------------------+
```

### Phase 1: Foundation & Authentication (API & Client Setup)
*   **Objective:** Set up the monorepo, define linting rules, establish database connections, and build a secure authentication pipeline (JWT via HttpOnly cookies).
*   **Why it comes first:** Without secure identity validation, documents cannot have owners, permissions cannot be verified, and workspace socket rooms cannot be secured.
*   **Expected Outcome:** A functional client and server that handles sign-up, sign-in, token refresh, and session validation.
*   **Definition of Done:**
    *   [ ] Server runs with database connection pooling and graceful shutdown handlers.
    *   [ ] API validates request payloads using Zod schemas and returns unified JSON error payloads.
    *   [ ] Client displays clean forms with client-side validation using React Hook Form or standard state.
    *   [ ] Cookies are securely set (`HttpOnly`, `Secure`, `SameSite=Lax`).
    *   [ ] No user credentials or secrets are committed to Git (enforced via `.gitignore`).

### Phase 2: Document CRUD & Single-User Editor
*   **Objective:** Implement relational tables (Users, Documents, Stars), REST APIs for CRUD operations, search mechanics, and integrate the Tiptap editor engine with auto-save capabilities.
*   **Why it comes first:** Real-time collaboration requires a structured document model. Setting up local document creation, rendering, and auto-saving first establishes the data flow before introducing WebSockets.
*   **Expected Outcome:** A user dashboard displaying personal documents, an editor page containing a functional Tiptap editor, and search/star mechanics working over HTTP REST.
*   **Definition of Done:**
    *   [ ] Database indices exist on search keys (`owner_id`, and full-text search indexes on title/content).
    *   [ ] Tiptap editor saves drafts locally to database via debounced HTTP `PATCH` requests.
    *   [ ] Dashboard features working pagination and search filters.
    *   [ ] Unauthenticated users are redirected away from the editor page via React Router route guards.

### Phase 3: Real-Time Sync & Cursor Engines (WebSockets)
*   **Objective:** Set up Socket.IO, design room assignments for document instances, and build real-time text sync alongside live cursor movements.
*   **Why it comes first:** Dynamic sync relies on the single-user editor states from Phase 2. Now we introduce the multi-user transport layer.
*   **Expected Outcome:** Multiple browsers open to the same document see changes instantly, alongside colored user badges representing active cursors.
*   **Definition of Done:**
    *   [ ] Sockets are authenticated using the same JWT cookie validation as HTTP requests.
    *   [ ] Socket server manages client rooms dynamically based on document IDs.
    *   [ ] Mouse coordinates are throttled (e.g., every 50-100ms) on the client side before emitting to prevent network saturation.
    *   [ ] Reconnection strategies handle network drops gracefully without breaking the editor document state.

### Phase 4: Collaboration Settings, Sharing, & RBAC
*   **Objective:** Define roles (Owner, Editor, Viewer), build invitation mechanics, and implement real-time permission modifications.
*   **Why it comes first:** Implementing sharing before real-time synchronization is stable can lead to race conditions where unauthorized edits bypass socket validations.
*   **Expected Outcome:** A sharing modal allowing link generation, role assignment, and an active queue where editors can request access and owners can approve them.
*   **Definition of Done:**
    *   [ ] Middlewares check user privileges against document roles before serving CRUD operations.
    *   [ ] Socket connection handlers reject clients whose authorization state has changed or expired.
    *   [ ] Real-time notification system updates active clients when a change to their permission level occurs (e.g., view-only locks editor inputs immediately).

### Phase 5: Additional Features (Exporting, Dark Mode, & Activity Logs)
*   **Objective:** Introduce helper operations such as exporting files to PDF/DOCX, recording audit logs of changes, and styling user preference modes.
*   **Why it comes first:** These are utility features that enhance the core product experience once the primary collaboration flow is finalized and stable.
*   **Expected Outcome:** Fully styled editor with theme toggles, downloadable PDF/DOCX exports of editor text, and an audit side-panel.
*   **Definition of Done:**
    *   [ ] PDF export parses Tiptap JSON safely and renders layouts without clipping.
    *   [ ] Database transaction models log history records for documents without blocking main UI updates.
    *   [ ] Theme classes are managed cleanly using Tailwind utility classes and CSS variables.

### Phase 6: Hardening, Security, & Production Deployment
*   **Objective:** Optimize bundles, configure CORS, run security sweeps (Helmet, rate limits), and deploy to Vercel/Railway.
*   **Why it comes first:** This is the final step to package your validated development code into a production-ready application.
*   **Expected Outcome:** A secure, live application accessible via HTTPS, backed by an online database cluster.
*   **Definition of Done:**
    *   [ ] All environment variables are correctly mapped for production environments.
    *   [ ] Express rate-limiting is implemented to prevent API abuse.
    *   [ ] Production React bundle is built, compressed, and served with cache-control headers.
    *   [ ] Code contains zero hardcoded API endpoints, secrets, or console log noise.

---

## 6. Daily Workflow

A disciplined daily routine helps maintain code quality and steady progress. Use this iterative cycle:

```
    +---------------------------------------------------+
    |                   DAILY CYCLE                     |
    +---------------------------------------------------+
    | 1. PLAN         -> Map your tasks for the day     |
    | 2. UNDERSTAND   -> Inspect dependencies & files   |
    | 3. DESIGN       -> Outline APIs, models, schemas  |
    | 4. IMPLEMENT    -> Write modular, clean code      |
    | 5. TEST         -> Verify manual & automated paths|
    | 6. COMMIT       -> Commit using conventional style|
    | 7. DOCUMENT     -> Update READMEs/API schema lists|
    | 8. REVIEW       -> Run through self-review checks |
    +---------------------------------------------------+
```

### Step-by-Step Breakdown:
1.  **Plan:** Check your Kanban board. Select 1-2 tickets for the day. Avoid working on more than two items at once.
2.  **Understand:** Read the code surrounding the feature you will modify. Locate potential side effects.
3.  **Design:** Write out data shapes and SQL schemas/migrations before writing functional logic.
4.  **Implement:** Write your code in small steps. Keep functions short, focused, and testable.
5.  **Test:** Verify the changes using unit tests, API client tests, or UI assertions.
6.  **Commit:** Write a descriptive conventional commit message. Push your branch.
7.  **Document:** If you introduced a new API route, update your API document. If you added environment variables, update `.env.example`.
8.  **Review:** Walk through the [Code Review Checklist](#17-code-review-checklist) before wrapping up your day.

---

## 7. Git Workflow

We use a structured Git branching strategy to keep our history clean and make teamwork (or code review) straightforward.

```
[main]          ==================o==============================> (Production Releases)
                                  ^
                                  | (Merge PR / Release Tags)
[develop]       =====o============o==============================> (Integration Branch)
                     \           / \
                      \ (Pull)  /   \ (Pull Request)
[feature/...]          o=======o     o==========o (Feature work)
```

### Branch Naming Conventions
*   `main`: Production-ready code. Never commit directly to this branch.
*   `develop`: Integration branch where all feature branches merge.
*   `feature/<name>`: New feature work (e.g., `feature/jwt-auth`, `feature/document-crud`).
*   `bugfix/<name>`: Fixes for bugs found on `develop` (e.g., `bugfix/cursor-flicker`).
*   `hotfix/<name>`: Critical patches merged directly to `main` and then back-ported to `develop`.

### Pull Request & Merge Strategy
1.  **Create Branch:** Branch off `develop`.
2.  **Make Commits:** Commit often with descriptive conventional messages.
3.  **Sync:** Periodically merge `develop` into your feature branch to resolve conflicts early.
4.  **Open Pull Request:** Target `develop` as the destination branch.
5.  **Merge Strategy:**
    *   Use **Squash and Merge** when merging feature branches into `develop`. This condenses your commits into a single clear block of work.
    *   Use **Standard Merge Commits** when merging `develop` into `main` for release tags.

---

## 8. GitHub Projects & Task Management

Treat this project like a professional sprint. Set up a GitHub Projects board to track tasks.

### Board Columns
1.  **Backlog:** All features, bug reports, and refactor ideas.
2.  **To Do:** Tasks selected for the current milestone.
3.  **In Progress:** What you are actively writing code for *right now*. Limit this to maximum 2 items.
4.  **Review/Testing:** Code complete, awaiting manual verification, or PR review.
5.  **Done:** Merged, tested, and fully functional.

### Issue Styling Template
Every issue should follow a simple structure:
```markdown
## Description
Brief summary of the target functionality.

## Technical Tasks
- [ ] Create route logic in `/routes/documents.js`
- [ ] Implement query filters in `documentController.js`
- [ ] Update frontend service client `documentService.js`

## Acceptance Criteria
- [ ] HTTP GET `/api/documents` returns standard paginated structure.
- [ ] Search query parameters correctly filter title names.
```

---

## 9. Versioning Strategy (SemVer)

We follow [Semantic Versioning (SemVer)](https://semver.org/) to track releases. The version schema is `MAJOR.MINOR.PATCH` (e.g., `1.2.3`).

*   **MAJOR:** Incompatible API changes.
*   **MINOR:** Backward-compatible functionality additions.
*   **PATCH:** Backward-compatible bug fixes.

### Release Progression:

| Version | Phase Focus | Included Features |
| :--- | :--- | :--- |
| **`v0.1.0`** | Authentication & Core CRUD | Registration, Login, Logout, Dashboard, Document Creation, Basic editing & local saves. |
| **`v0.2.0`** | Real-Time Sync Engine | WebSocket configuration, document rooms, dynamic cursor synchronization. |
| **`v0.3.0`** | Sharing & Collaboration | Role assignment schema, permission validation, real-time access requests. |
| **`v1.0.0`** | Production Release | PDF exports, Dark Mode, full activity logging, secure deployment, rate-limiting. |

---

## 10. Folder Structure

We organize this application as a monorepo containing distinct `/frontend` and `/backend` packages. This structure separates your application layers clearly.

```
/collabspace-monorepo
├── /frontend               # React + Vite application
│   ├── /public             # Static assets
│   ├── /src
│   │   ├── /assets         # Images, fonts, SVG icons
│   │   ├── /components     # Global reusable UI (Buttons, Modals, Inputs)
│   │   │   └── /ui
│   │   ├── /context        # Global state (AuthContext, ThemeContext)
│   │   ├── /hooks          # Custom React hooks (useSocket, useAuth)
│   │   ├── /layouts        # Page wrapper wrappers (AuthLayout, DashboardLayout)
│   │   ├── /pages          # Complete pages (Login, Dashboard, Editor)
│   │   ├── /routes         # Route definitions and Router Guards
│   │   ├── /services       # API connection wrappers (Axios clients, queries)
│   │   ├── /types          # TypeScript type definitions (if applicable)
│   │   ├── /utils          # General helper functions (formatters, constants)
│   │   ├── App.jsx         # App configuration
│   │   └── main.jsx        # App entry point
│   ├── tailwind.config.js
│   ├── vite.config.js
│   └── package.json
│
├── /backend                # Node + Express API & WebSocket Server
│   ├── /drizzle            # Generated SQL migrations (managed by drizzle-kit)
│   │   ├── /migrations     # Migration history records
│   ├── /src
│   │   ├── /config         # General middleware, module configs, and environment configurations
│   │   ├── /controllers    # Express request controllers (orchestrates logic)
│   │   ├── /db             # Drizzle database configurations
│   │   │   ├── index.js    # Connection pool initialization
│   │   │   └── schema.js   # Drizzle relational table mappings
│   │   ├── /middlewares    # Authentication, Role verification, Error handlers
│   │   ├── /routes         # HTTP REST endpoints definitions
│   │   ├── /services       # Core business logic (DB queries, operations)
│   │   ├── /sockets        # Socket.IO event handlers and logic
│   │   ├── /utils          # Custom logger, error classes, utility helpers
│   │   └── server.js       # App entry and listener script
│   ├── drizzle.config.js   # Drizzle CLI settings
│   └── package.json
│
└── README.md
```

### Why folders are separated this way:
*   **Controllers vs. Services:** Controllers handle Express request/response operations, parse parameters, and choose HTTP status codes. Services contain the actual database queries and business calculations. This makes the database logic testable without mocking HTTP requests.
*   **UI Components vs. Pages:** `/components` houses raw atomic blocks (like standard UI inputs or custom buttons) that have no connection to custom services. `/pages` consumes these components and feeds them data retrieved from API services.

---

## 11. Coding Standards

Uniform code formatting makes it easier to read and maintain the project.

### Naming Conventions
*   **React Components:** Use `PascalCase` and match the file name (e.g., `DocumentCard.jsx`).
*   **Variable/Function Names:** Use `camelCase` (e.g., `fetchDocumentById`).
*   **Folders (Frontend UI):** Use `kebab-case` for UI folder organization (e.g., `/user-profile`).
*   **Database Tables & Columns:** Use plural snake_case for tables (e.g., `users`, `documents`, `starred_documents`) and snake_case for columns (e.g., `owner_id`, `is_starred`). Drizzle maps these back to camelCase automatically in JavaScript.
*   **Constants:** Use `UPPER_SNAKE_CASE` (e.g., `MAX_RETRY_ATTEMPTS`).

### API Naming Conventions
Follow RESTful design principles. Always use plural nouns for resource paths and HTTP verbs to define actions:

*   `POST /api/v1/auth/register` (Register user)
*   `POST /api/v1/auth/login` (Login user)
*   `GET /api/v1/documents` (Fetch user's documents - supports page/search params)
*   `POST /api/v1/documents` (Create a document)
*   `GET /api/v1/documents/:id` (Fetch single document details)
*   `PATCH /api/v1/documents/:id` (Update document contents/meta)
*   `DELETE /api/v1/documents/:id` (Delete document)

### Conventional Commits
Commit messages must follow the standard syntax:
`<type>(<scope>): <short description>`

*   `feat(auth): add HttpOnly cookie extraction middleware`
*   `fix(sockets): fix cursor flicker by throttling mouse coordinate emissions`
*   `refactor(editor): extract editor menu bar into a standalone component`
*   `docs(readme): update environment variable setup instructions`

---

## 12. Engineering Best Practices & Principles

Apply these design principles as you build out the application.

### SOLID Principles in JavaScript
*   **Single Responsibility (SRP):** Do not write database queries directly inside your routes or controllers. Create distinct functions inside your services layer that orchestrate queries via the Drizzle `db` instance.
*   **Open/Closed Principle:** Design your collaborative editor block formats dynamically. If you want to add support for a new custom editor block (like a code cell) later, you should be able to register a new plugin block style without rewriting the core editor rendering engine.

### Error Handling Architecture
*   **Backend:** Do not write loose `try-catch` blocks that silently swallow exceptions. Use an Express async-handler wrapper to catch unhandled rejections and forward them to a centralized Error Middleware.
*   **Frontend:** Wrap major page layers with React **Error Boundaries** to prevent the entire app from crashing if a single element fails to render.

### Validation Strategy
*   Validate incoming data at your application's boundaries.
*   **Never trust the client.** Use **Zod** to validate request payloads on the server side. If validation fails, return a clear `400 Bad Request` before calling any database logic.

```
[ Client Request ] --> [ Route Parser ] --> [ Zod Validator ] --> [ Service / DB Action ]
                                                 |
                                         (Failed Validation)
                                                 v
                                        [ 400 Bad Request ]
```

### Database Performance
*   Avoid fetching entire documents when you only need metadata. Use select projection fields (e.g., `db.select({ id: documents.id, title: documents.title }).from(documents)`) when querying documents list.
*   Add compound indices to lookup keys (e.g., index `[owner_id, is_starred]`) in your Drizzle schema definition to ensure dashboard queries run quickly as the dataset grows.

---

## 13. Testing Strategy

Testing ensures changes do not break existing functionality. We use the Testing Pyramid as a reference.

```
      /\
     /  \       E2E Tests (Cypress/Playwright) - Focus on core auth & editor flows.
    /----\
   /      \     Integration Tests (Supertest) - Verify route handlers & database queries.
  /--------\
 /          \   Unit Tests (Vitest) - Verify helper utils, hooks, and calculations.
/------------\
```

### How to Test Core Features:
*   **APIs:** Use **Supertest** along with **Vitest** to test REST API routes. Use an isolated test database, spin up the server, perform requests, and assert responses. Mock the Drizzle `db` queries in unit tests to speed up execution.
*   **WebSockets:** Test WebSockets by initializing a mock socket client inside your test suites. Verify that joining a room broadcasts messages to other clients in that room.
*   **Manual Testing Protocol:**
    *   Maintain a local collection of requests in an API client (like Postman or Bruno) with environment configurations for local and production testing.
    *   Test multi-user capabilities by opening two different browser profiles (e.g., Chrome standard and Chrome Incognito) to verify collaborative changes, presence indicators, and permission blocks.

---

## 14. Debugging Strategy

Professional engineers debug system state systematically, rather than guessing.

### Systematic Debugging Process:
1.  **Isolate the Layer:** Determine if the bug originates in the Frontend UI, the API Route controllers, or the database queries.
2.  **Inspect WebSocket Frames:** Use the Chrome DevTools **Network -> WS -> Messages** tab to review real-time messages. This allows you to verify if data payloads are actually sending or if they are failing silently.
3.  **Trace Database Queries:** Enable query logs inside your Drizzle Client configuration to see raw queries printed to the console:
    ```javascript
    const db = drizzle(pool, { schema, logger: true });
    ```
4.  **Backend Process Debugging:** Start your Node application with the `--inspect` flag and connect a debugger to step through code execution line-by-line rather than relying only on `console.log`.

---

## 15. Documentation Standards

Keep documentation updated alongside code changes:
*   **API Directory:** Maintain a clean list of routes in a documentation folder or inside the `README.md`. Document the expected request body shapes and response codes.
*   **Environment Setup:** Document environment variables in a template file:
    ```bash
    # /backend/.env.example
    PORT=5000
    DATABASE_URL="postgresql://username:password@localhost:5432/database_name"
    JWT_SECRET=your_jwt_signing_key_here
    ```
*   **Release Log:** Update your `CHANGELOG.md` file during major releases to track version changes and bug fixes.

---

## 16. Common Mistakes & Avoidance Strategies

| Typical Beginner Mistake | Why It Breaks | How to Avoid It |
| :--- | :--- | :--- |
| **Storing JWTs in LocalStorage** | Exposes authentication tokens to Cross-Site Scripting (XSS) attacks. | Save JWT tokens in **HttpOnly, Secure, SameSite=Strict** cookies. |
| **Unbounded WebSocket Listeners** | Registering socket events inside React components without cleaning them up leads to memory leaks. | Always return a cleanup function in your React `useEffect` hooks to disconnect or unsubscribe listeners. |
| **Omitting Socket Payload Validation** | Assumes the client only sends clean data payloads. Users can modify clients to send malformed data, crashing the socket server. | Apply **Zod schema checks** on incoming socket events before emitting updates to other users. |
| **Save Race Conditions** | Running full document updates on every keystroke floods the database and creates edit conflicts. | **Debounce** save requests on the client side (e.g., wait for 1-2 seconds of inactivity) and use difference patching patterns. |
| **Forgot Migration Commands** | Changing tables in `schema.js` without generating or running migrations results in column-missing errors. | Always execute `npm run db:generate` followed by `npm run db:migrate` when changing database schemas. |
| **N+1 SQL Queries** | Fetching a list of documents and executing a separate query for each document to fetch its owner data. | Use Drizzle's relational query API (`db.query.documents.findMany({ with: { owner: true } })`) to load nested relations in a single join query. |

---

## 17. Code Review Checklist

Review this checklist before opening a pull request or merging code to `develop`:

*   [ ] **Code Quality:** No debug statements (e.g., `debugger`, `console.log`) or commented-out blocks of code.
*   [ ] **Validation:** All incoming controller parameters are validated using Zod.
*   [ ] **Errors Handled:** Async calls are wrapped in clean error catches.
*   [ ] **Resource Cleanup:** Subscriptions, event listeners, and open intervals are correctly cleaned up.
*   [ ] **Performance:** Database queries use projections and indices to prevent full-table scans.
*   [ ] **Security:** Routes are guarded with authentication middlewares; route checks verify user access permissions.

---

## 18. End-of-Day Checklist

Complete these tasks before finishing work for the day:

*   [ ] **Build check:** Run a local production build command (`npm run build`) to ensure there are no compilation errors.
*   [ ] **Tests pass:** Verify that the existing automated tests pass successfully.
*   [ ] **Commit Work:** Save your progress. Push your branch to the remote repository.
*   [ ] **Update Tasks:** Move completed cards to the **Done** column on your task board, and move active cards to **In Progress**.
*   [ ] **Document Issues:** Note any remaining issues or open items as comments in your tasks so you can pick them up quickly the next day.

---

## 19. End-of-Week Checklist

Reflect on your progress at the end of each week:

*   [ ] **Prune Merged Branches:** Delete local and remote feature branches that have been merged into `develop`.
*   [ ] **Review Roadmap:** Review the phase timeline to make sure the project is on track.
*   [ ] **Run Security Checks:** Run security checks on your dependencies to flag vulnerable library imports:
    ```bash
    npm audit
    ```
*   [ ] **Check Code Consistency:** Review folder and component layouts to ensure naming standards remain consistent.

---

## 20. Project Completion Checklist (v1.0.0)

Your project is ready for release when it meets these production standards:

*   [ ] **Real-Time Consistency:** Multiple users can write to a document concurrently without losing data or experiencing cursor drifting.
*   [ ] **Role-Based Security:** Changing an editor's role to viewer blocks access in real-time. Unauthorized users cannot access documents.
*   [ ] **Production Deployment:** Frontend is deployed with custom domain configuration; backend is running with automatic restart monitors; database is hosted on a secure cloud provider.
*   [ ] **Zero Leakage:** No API keys, credentials, or development parameters are exposed in public client bundles or code repositories.
*   [ ] **Clear Documentation:** The repository README provides instructions on running the project locally, testing components, and deploying updates.
