# 🎓 CapTrack — Capstone Project Lifecycle Management System

<p align="center">
  <strong>One workspace for every stage of a university capstone project.</strong><br>
  CSE412 · Department of Computer Science and Engineering · East West University
</p>

<p align="center">
  <img alt="React" src="https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white&style=flat-square">
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-Frontend-3178C6?logo=typescript&logoColor=white&style=flat-square">
  <img alt="Node.js" src="https://img.shields.io/badge/Node.js-Backend-339933?logo=node.js&logoColor=white&style=flat-square">
  <img alt="MongoDB" src="https://img.shields.io/badge/MongoDB-Database-47A248?logo=mongodb&logoColor=white&style=flat-square">
  <img alt="Project" src="https://img.shields.io/badge/Project-Academic-64748B?style=flat-square">
</p>

## Overview

CapTrack is a full-stack MERN web application built to simplify the university capstone workflow. Students can find teammates and supervisors, manage project milestones, submit deliverables, and receive feedback. Supervisors can manage groups and review work, while administrators have dedicated management views. A searchable archive helps users discover previous projects.

<img width="100%" alt="CapTrack dashboard" src="https://github.com/user-attachments/assets/3b607b44-6809-4629-8cb7-c6cebfed4acc" />

## Live demo

| Resource | Link |
| --- | --- |
| Frontend | [Vercel deployment](https://frontend-scqb.vercel.app) |
| Backend | [Render deployment](https://captrack-backend-3c36.onrender.com) |
| Walkthrough | [Demo video](https://youtu.be/Hwu2flbv8Y8) |

These links and the screenshot come from the original project README; current availability has not been verified. The original README notes that the free-tier Render service may take 30–50 seconds to wake up.

## Features

| Students | Supervisors | Shared / administration |
| --- | --- | --- |
| University-email registration and login | Assigned-group dashboard | Role-based access |
| Student dashboard and activity feed | Supervision requests | Project archive |
| Teammate discovery by skills, CGPA and availability | Milestone review and deadline extensions | User and semester management views |
| Supervisor directory and requests | Submission review and revision feedback | Project and submission administration views |
| Collaboration feed, project workspace, tasks, chat and file sharing | Supervision-slot tracking | Activity notifications |

## Technology stack

| Layer | Technologies |
| --- | --- |
| Frontend | React, TypeScript/TSX, Vite, Tailwind CSS, Radix UI, Axios |
| Backend | Node.js, Express, Mongoose, JSON Web Tokens, bcryptjs |
| Database | MongoDB (MongoDB Atlas in the original deployment) |
| Deployment | Vercel and Render |

## Architecture

```mermaid
flowchart LR
    U[Student / Supervisor / Admin] --> F[React + Vite frontend]
    F -->|Axios / REST API| B[Node.js + Express backend]
    B --> A[JWT authentication]
    B --> M[Mongoose models]
    M --> D[(MongoDB)]
```

## Repository structure

This repository brings both application layers together while keeping their dependencies independent.

```text
CapTrack/
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── components/
│   │   │   │   ├── figma/
│   │   │   │   └── ui/
│   │   │   └── App.tsx
│   │   ├── styles/
│   │   └── main.tsx
│   ├── index.html
│   ├── package.json
│   ├── package-lock.json
│   └── vite.config.ts
├── backend/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── index.js
│   ├── package.json
│   ├── package-lock.json
│   └── .env.example
├── docs/
│   └── packaging-notes.md
├── .gitignore
└── README.md
```

## Getting started

### Prerequisites

- Node.js 22 LTS (or a supported version meeting the dependencies' requirements; Mongoose requires Node.js 20.19.0 or newer)
- npm
- A local MongoDB server or MongoDB Atlas connection
- Two terminal windows

### 1. Download the repository

Use GitHub **Code → Download ZIP**, extract the files, and open the project root in your editor. Alternatively, clone the repository using its GitHub clone URL.

### 2. Configure the backend

**Important:** the supplied backend has an unresolved demo route in `index.js`. Before running, review [packaging notes](docs/packaging-notes.md) and apply the one-line startup fix described there if the demo endpoint is not needed. The distributed application source has not been changed automatically.

Open a terminal in the project root:

```bash
cd backend
npm ci
```

Copy `.env.example` to `.env` (on PowerShell, `Copy-Item .env.example .env`). Set `MONGO_URI` to your own database connection and replace `JWT_SECRET` with a strong random secret. Use a separate development database.

```bash
npm run dev
```

Default API port: `5000`. The root endpoint `http://localhost:5000/` should return the backend operational message after the startup issue is addressed.

### 3. Configure the frontend

Open a second terminal from the project root:

```bash
cd frontend
npm ci
npm run dev
```

Open the local URL printed by Vite (normally `http://localhost:5173`). The frontend currently points to the existing Render API. For fully local testing, update the `baseURL` values in the frontend's `axios.create()` calls to `http://localhost:5000/api`. Do not use production data when testing. This configuration change has not been applied automatically.

To generate a production frontend build:

```bash
npm run build
```

## API modules

These route prefixes are defined in the supplied Express entry point.

| Prefix | Purpose |
| --- | --- |
| `/api/auth` | Authentication and account profile |
| `/api/projects` | Projects and supervision workflow |
| `/api/admin` | Administration |
| `/api/submissions` | Deliverable submission and review |
| `/api/profiles` | Student and supervisor profiles |
| `/api/feed` | Collaboration feed |
| `/api/activity` | Activity and notifications |
| `/api/tasks` | Tasks and milestones |
| `/api/chat` | Group messages |
| `/api/files` | Group file records |

The original entry point also mounts `/api/seed`, a demo-only endpoint excluded from this publication copy. See the packaging notes before running.

## Data model

The backend contains models for `User`, `Project`, `SupervisionRequest`, `Task`, `Submission`, `Message`, `GroupFile`, `CollaborationPost`, `ActivityNotification`, and `Semester`.

## Deployment

If redeploying this combined repository, configure Vercel with `frontend` as its root directory and Render with `backend` as its root directory. Use `npm run build` for the frontend and `npm start` for the backend after resolving the startup issue. Configure database credentials and a strong JWT secret in the hosting dashboard, never in GitHub. Review the existing permissive CORS policy and hard-coded JWT fallbacks before public deployment. No hosting configuration was changed during packaging.

## Team

**Group 5 — CSE412, East West University**

- Md. Sabik Hossen
- Wasimul Bari Rahat

Original repositories: [Frontend](https://github.com/SabikHossen07/frontend) · [Backend](https://github.com/SabikHossen07/captrack-backend).

## Project status and usage

Academic coursework project. No new open-source license is assigned by this packaging. Please obtain the authors' permission before redistribution or reuse. See [packaging notes](docs/packaging-notes.md) for exclusions, verification scope, and unresolved issues.
