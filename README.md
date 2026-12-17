<p align="center">
  <img src="frontend/src/assets/ventrivex-logo.svg" alt="Ventrivex logo" width="84" />
</p>

<h1 align="center">Ventrivex</h1>
<p align="center"><strong>Explore. Validate. Venture.</strong></p>
<p align="center">A venture-intelligence workspace for evidence-informed founder decisions.</p>

## The problem

Early-stage founders often make consequential choices with scattered research, untested assumptions, and little visibility into where a conclusion came from.

## The approach

Ventrivex brings idea definition, bounded web research, critical analysis, source traceability, and founder review into one workflow. It is decision support, not a substitute for customer discovery or professional advice.

## Venture Intelligence Loop

1. **Define** a venture and its assumptions in Idea Studio.
2. **Research** markets, competitors, and customer needs with configured AI and search providers.
3. **Challenge** conclusions through Critical Thinking and the AI Boardroom.
4. **Trace** findings and citations in Evidence DNA.
5. **Decide** in the required Human Judgment checkpoint.
6. **Report** the research, limitations, and founder decisions as a snapshot.

## Implemented capabilities

- Project setup and owner-scoped project management.
- Multi-agent market, competitor, and customer research with asynchronous status polling.
- Critical Thinking and evidence/source records.
- AI Boardroom, with bounded provider usage and explicitly labeled analytical perspectives.
- Evidence DNA as a bounded projection of persisted research relationships.
- Human review before report finalization; active Boardroom sessions must be ended first.
- Historical validation reports and PDF export.
- A clearly labeled fictional SkillBridge AI starter in Idea Studio. It contains no sample findings; users must start a real research run.

**Not implemented:** Founder Mirror, persisted Experiment Lab, Venture Simulator, Adaptive Research, and Venture Evolution. Phase 8.6 is partial; see [implementation status](docs/phase-8.6-implementation-status.md).

## Architecture

```mermaid
flowchart LR
    Browser[React + Vite frontend] -->|HTTP-only session cookie| API[Express API]
    API --> Mongo[(MongoDB Atlas)]
    API --> Search[Tavily search]
    API --> Models[Groq and/or Gemini]
    API --> Jobs[In-process asynchronous research]
    Jobs --> Mongo
    API --> Review[Human review gate]
    Review --> Reports[Report snapshots]
```

In the proposed hosting arrangement, Vercel serves the frontend and proxies `/api/*` to Render. That proxy destination is still pending the actual Render service URL; no public deployment is currently verified.

## Technology

- Frontend: React, Vite, React Router, Tailwind CSS, Motion, Three.js, React Flow, and Recharts.
- Backend: Node.js 22, Express 5, Mongoose 9, Zod, JWT in HTTP-only cookies, Helmet, and express-rate-limit.
- Data and providers: MongoDB Atlas, Groq, Gemini, and Tavily.

## Repository layout

```text
backend/     Express API, models, agents, orchestration, tests
frontend/    React/Vite application and static deployment config
docs/        Phase 8.6 status and Phase 9 deployment guides
render.yaml  Render backend Blueprint (free demo plan)
```

## Run locally

Use Node.js 22.12 or later within the 22.x line and npm. Install each application separately:

```sh
npm ci --prefix backend
npm ci --prefix frontend
```

1. Copy `backend/.env.example` to `backend/.env`; set the required MongoDB, JWT, Tavily, and at least one complete AI provider/model pair.
2. Start the API: `npm --prefix backend run dev`.
3. Copy `frontend/.env.example` to `frontend/.env`.
4. Start Vite: `npm --prefix frontend run dev`.

Vite proxies local `/api` requests to `http://localhost:5000`. Never copy backend credentials into frontend variables. See [environment variables](docs/environment-variables.md).

## Deployment

The checked-in configuration prepares a Render web service and Vercel SPA routing. It is **not deployed**. Before Vercel can reach the API, add the external `/api/:path*` rewrite using the actual Render URL. Follow the [deployment guide](docs/deployment-guide.md) and review the [current deployment status](docs/phase-9-deployment-status.md).

- Public URL: not deployed.
- Demo video: not available.
- Hackathon: [HETIC AI Agents for Founders Challenge](https://ai-agents-founders-hetic-26.devpost.com/).

## Responsible AI and limitations

Provider-generated analysis can be wrong, stale, incomplete, or schema-invalid. A source URL or excerpt does not prove that it supports a claim. Boardroom perspectives are generated logical roles, not independent experts. Do not treat hypothetical assumptions as evidence or business outcomes as predictions. Founders remain responsible for validating findings and making decisions.

Research and Boardroom jobs run in-process. They are marked failed after a server restart and are not durable queue jobs. Free hosting may sleep, restart, or rate-limit; do not rely on it for production availability.

## Security

Local `.env` files are ignored by Git; only placeholder examples should be tracked. Keep API keys, Atlas credentials, and JWT secrets in backend/hosting secret settings. The frontend receives only public configuration. Do not publish this repository or provision hosted resources until the project owner approves.

## Contributing and license

Review the working tree and staged changes before committing; do not blindly stage the repository. No `LICENSE` file is included because licensing has not been approved by the project owner.