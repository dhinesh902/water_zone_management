# Water Zone Management API

Node.js backend project structure using **Express.js**, **Sequelize**, and **MySQL** with a modular, feature-based architecture and clear separation of concerns.

## Project Structure

```text
src/
├── app.js                  # Express app configuration & middleware pipeline
├── server.js               # Application entry point & DB/server bootstrap
├── config/                 # Environment, Sequelize CLI, and database configs
├── constants/              # Shared constants (e.g. HTTP status codes)
├── database/               # Sequelize model registry, migrations, and seeders
├── middlewares/            # Global Express middlewares (error, 404, validation)
├── modules/                # Feature-based modules (routes, controller, service, model, validation)
│   └── health/             # Example module skeleton
├── routes/                 # Central API router mounting feature routes
└── utils/                  # Shared utilities (ApiError, ApiResponse, asyncHandler, logger)
```

## Getting Started

1. Copy `.env.example` to `.env` and configure your MySQL credentials.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run the server:
   ```bash
   npm run dev
   ```
