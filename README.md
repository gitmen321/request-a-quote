# Request a Quote

A full-stack UAE service marketplace for creating service requests and submitting quotes. This repository contains both applications:

- [Backend](backend/README.md): Express, TypeScript, Prisma, and PostgreSQL API with JWT authentication.
- [Frontend](frontend/README.md): Next.js App Router interface for authentication, browsing and filtering requests, creating requests, and submitting quotes.

## Run locally

Follow the [backend setup instructions](backend/README.md) to configure PostgreSQL and start the API. Then follow the [frontend setup instructions](frontend/README.md) to install dependencies, configure its API URL, and start the interface. Each application has its own package manifest, pnpm lockfile, and verification commands.

The usual local addresses are `http://localhost:4000` for the API and `http://localhost:3000` for the frontend. The backend must allow the frontend origin through its CORS configuration.

Copy the relevant safe environment examples into local environment files as described in each application's README. Keep real environment values, credentials, dependencies, and generated output out of Git. Both application folders are ordinary directories in this root repository; no submodule setup is required.

See the application READMEs for detailed workflows, API contracts, tests, and known limitations.
