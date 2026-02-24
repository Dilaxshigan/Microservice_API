## E-Commerce Microservices Backend 

This project is a **RESTful e-commerce backend** built with a **microservices architecture**, using modern 2025–2026 patterns:

- **Node.js + Express** per service
- **MongoDB** per service (decentralized data ownership)
- **RabbitMQ** for async, event-driven workflows
- **Redis** for caching and session-related state
- **API Gateway** for routing, centralized auth, and basic rate limiting
- **Docker Compose** for local/dev orchestration

### Services

- **Auth Service**
  - User registration and login
  - JWT-based authentication
  - Role-based authorization (e.g., `user`, `admin`)
  - Redis-backed token/session helpers (e.g., blacklist)

- **Product Service**
  - Product catalog CRUD
  - Basic search (by name, category)
  - Inventory quantity per SKU

- **Order Service**
  - Order creation from a cart payload
  - Status transitions (e.g., `pending` → `confirmed` → `shipped`)
  - HTTP calls to Product service to validate inventory
  - Publishes RabbitMQ events (e.g., `order.created`) for other services

- **Notification Service**
  - Listens to `order.created` (and similar) events from RabbitMQ
  - Sends email/push-style notifications (stubbed with logs; pluggable)

- **API Gateway**
  - Single entry-point for clients
  - Validates JWTs and propagates user identity to downstream services
  - Routes `/auth/*`, `/products/*`, `/orders/*`, `/notifications/*`
  - Basic per-IP rate limiting

### High-Level Architecture

- **Sync communication**: Service-to-service HTTP (e.g., Order → Product).
- **Async communication**: RabbitMQ events for workflows that should not block user requests (e.g., order → notifications).
- **Data ownership**: Each service has its own MongoDB database/collections and owns its schema.
- **Logging**: Centralized logger per service via Winston-style logger.

### Prerequisites

- **Docker** and **Docker Compose**
- Optional: **Node.js 20+** and **npm** if you want to run services directly without Docker.

### Environment Variables

Each service reads configuration from environment variables. For local development via Docker Compose, sensible defaults are provided.

Common variables:

- `MONGODB_URI` – MongoDB connection string (different DB name per service)
- `RABBITMQ_URL` – RabbitMQ connection string (e.g., `amqp://rabbitmq:5672`)
- `REDIS_URL` – Redis connection string (e.g., `redis://redis:6379`)
- `JWT_SECRET` – Secret for signing/verifying JWTs (Auth + API Gateway)
- `PORT` – Port the service listens on

### Running with Docker Compose

**Requirement:** [Docker Desktop for Windows](https://www.docker.com/products/docker-desktop/) must be installed. If you see `docker is not recognized`, install Docker Desktop, restart your PC, then open a **new** terminal.

From the project root:

```bash
docker compose up --build
```

This will start:

- `api-gateway` (API at http://localhost:8080)
- `auth-service`, `product-service`, `order-service`, `notification-service`
- `mongo` (shared MongoDB instance with separate DBs per service)
- `redis`
- `rabbitmq`

Once running, use **http://localhost:8080** for all API calls (e.g. Postman, scripts).

Example API routes (full list in each service):

- `POST /auth/register`
- `POST /auth/login`
- `GET /products`
- `POST /orders`

### Running Without Docker (no Docker installed)

If you don't have Docker or get **"docker is not recognized"**:

1. **Install Node.js** (LTS) from [nodejs.org](https://nodejs.org).
2. **Install MongoDB, Redis, and RabbitMQ** on your machine (or install only [Docker Desktop](https://www.docker.com/products/docker-desktop/) and run just these three in containers).
3. **Start each service** in a separate terminal from the project root:

   ```powershell
   # Terminal 1 – Auth
   cd auth-service && npm install && npm run dev

   # Terminal 2 – Product
   cd product-service && npm install && npm run dev

   # Terminal 3 – Order
   cd order-service && npm install && npm run dev

   # Terminal 4 – Notification
   cd notification-service && npm install && npm run dev

   # Terminal 5 – API Gateway
   cd api-gateway && npm install && npm start
   ```

4. Use **http://localhost:8080** for the API.  
   Default config expects MongoDB at `localhost:27017`, Redis at `localhost:6379`, RabbitMQ at `localhost:5672`. Set env vars if yours differ.

### Local Development (with Docker)

You can also run individual services directly:

1. Install dependencies in each service directory, for example:

   ```bash
   cd auth-service
   npm install
   npm run dev
   ```

2. Make sure MongoDB, Redis, and RabbitMQ are running and reachable (locally or in containers).
3. Set environment variables (or use an `.env` file per service).

### Next Steps / Extensions

- Add more advanced search (e.g., text indexes, Elastic/OpenSearch integration).
- Integrate real email/SMS providers in the Notification service.
- Add observability stack (Prometheus + Grafana or OpenTelemetry pipeline).
- Harden security (password policies, refresh tokens, mTLS between services, etc.).

