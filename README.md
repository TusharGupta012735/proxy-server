Project URL :
https://roadmap.sh/projects/caching-server

# Proxy Web Server with Caching

A high-performance **HTTP caching proxy server** built with TypeScript and Express.js. This server acts as an intermediary that forwards HTTP requests to a target origin server while intelligently caching responses using Redis for improved performance and reduced latency.

## 📋 Overview

The Proxy Web Server intercepts incoming HTTP requests, checks if the response is already cached in Redis, and returns the cached result if available. For cache misses, it forwards the request to the origin server, caches the response (with a configurable TTL), and returns it to the client.

### Key Features

- ⚡ Request caching with Redis
- 🔄 Transparent HTTP request forwarding
- ⏱️ Configurable cache TTL (default: 60 seconds)
- 🖥️ CLI-based server management
- 📝 Verbose logging support
- 🧹 Cache clearing functionality

---

## 🚀 Prerequisites

Before running this project, ensure you have the following installed:

### Required Downloads

1. **Node.js & npm** (LTS recommended)
   - Download from: https://nodejs.org/
   - Verify installation:
     ```bash
     node --version
     npm --version
     ```

2. **Docker** (for running Redis)
   - Download from: https://www.docker.com/products/docker-desktop
   - Verify installation:
     ```bash
     docker --version
     ```

3. **Git** (optional, for version control)
   - Download from: https://git-scm.com/

---

## 🔧 Installation

### Step 1: Install Dependencies

Navigate to the project directory and install all npm dependencies:

```bash
npm install
```

This will install the following packages:

- **express**: Web framework for handling HTTP requests
- **axios**: HTTP client for forwarding requests
- **ioredis**: Redis client for caching
- **yargs**: CLI argument parser
- **tsx**: TypeScript executor
- **typescript**: TypeScript compiler
- **@types/express**, **@types/node**, **@types/yargs**: Type definitions

### Step 2: Set Up Environment Variables

Create a `.env` file in the root directory of the project with the following configuration:

```env
# Redis Configuration
REDIS_HOST=localhost
REDIS_PORT=6379

# Server Configuration
SERVER_PORT=3000
ORIGIN_URL=https://api.example.com

**Environment Variables Explained:**

| Variable      | Description                            | Example                   | Required |
| ------------- | -------------------------------------- | ------------------------- | -------- |
| `REDIS_HOST`  | Hostname/IP where Redis is running     | `localhost`               | Yes      |
| `REDIS_PORT`  | Port where Redis is listening          | `6379`                    | Yes      |
| `SERVER_PORT` | Port for the proxy server to listen on | `3000`                    | Yes      |
| `ORIGIN_URL`  | Target server URL to proxy requests to | `https://api.example.com` | Yes      |
| `VERBOSE`     | Enable verbose logging                 | `true` or `false`         | No       |

---

## 🐳 Running Redis with Docker

### Step 1: Pull Redis Image

```bash
docker pull redis:latest
```

### Step 2: Start Redis Container

Run Redis on port 6379 (default):

```bash
docker run -d --name redis-cache -p 6379:6379 redis:latest
```

**Explanation:**

- `-d`: Run in detached mode (background)
- `--name redis-cache`: Name of the container
- `-p 6379:6379`: Map port 6379 from container to host
- `redis:latest`: Use the latest Redis image

### Step 3: Verify Redis is Running

```bash
docker ps
```

You should see the `redis-cache` container running.

### Step 4: Test Redis Connection

```bash
docker exec -it redis-cache redis-cli
```

Type `PING` and you should get `PONG` as response.

### Step 5: Stop Redis (when done)

```bash
docker stop redis-cache
docker rm redis-cache
```

---

## 📦 Project Structure & File Importance

### Root Level Files

- **package.json** - Project metadata and dependency manager
  - Defines all npm dependencies
  - Specifies build and run scripts
  - Configures the CLI entry point via `bin.caching-proxy`

- **tsconfig.json** - TypeScript compiler configuration
  - Sets compilation target (ES2022)
  - Configures module resolution
  - Enables strict type checking

- **dist/** - Compiled JavaScript output
  - Generated when running the build process
  - Contains transpiled `.js` files from `src/`

### Source Files (src/)

#### `src/cli.ts` - Command-Line Interface Handler

**Importance:** Entry point for the application

Responsibilities:

- Parses command-line arguments using yargs
- Provides `serve` command to start the proxy server
- Provides `remove-cache` command to clear all cached data
- Supports options:
  - `-p, --port`: Port number (default: 8080)
  - `-o, --origin`: Origin server URL
  - `-v, --verbose`: Enable verbose logging

**Example Usage:**

```bash
npx tsx src/cli.ts serve -p 5000 -o http://dummyjson.com -v   
```

#### `src/server.ts` - Express Server Setup

**Importance:** Core HTTP server initialization

Responsibilities:

- Creates an Express application instance
- Configures middleware (JSON parsing)
- Mounts the proxy handler on all routes
- Starts the server on the specified port
- Logs connection information

#### `src/proxy.ts` - Request Forwarding Logic

**Importance:** Heart of the caching proxy functionality

Responsibilities:

- Checks cache for incoming requests
- Returns cached responses on cache hits
- Forwards requests to origin server on cache misses
- Caches responses with 60-second TTL
- Handles HTTP errors gracefully
- Sanitizes headers before forwarding (removes host, origin, connection)

**Flow:**

1. Extract cache key from request URL
2. Check Redis cache
3. If hit: return cached data
4. If miss: forward request to origin server
5. Cache the response
6. Return response to client

#### `src/cache.ts` - Redis Cache Management

**Importance:** Data persistence and cache operations

Responsibilities:

- Initializes Redis connection (localhost:6379)
- `getCache()`: Retrieves cached data by key
- `setCache()`: Stores data with 60-second expiration
- `clearCache()`: Flushes all cached data

---

## 🔄 Overall Application Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                     Client Request                              │
│                    (HTTP GET/POST/etc)                           │
└────────────────────────┬────────────────────────────────────────┘
                         │
                         ▼
            ┌────────────────────────────┐
            │   Express Server           │
            │   (Port: 3000)             │
            │  ✓ Listens for requests   │
            └────────────┬───────────────┘
                         │
                         ▼
            ┌────────────────────────────┐
            │   Proxy Handler            │
            │  ✓ Extracts URL as key    │
            └────────────┬───────────────┘
                         │
                         ▼
              ┌──────────────────────┐
              │  Check Redis Cache   │
              │  (Key = URL)        │
              └────┬──────────┬──────┘
           CACHE   │          │   CACHE
            HIT    │          │    MISS
                   ▼          ▼
            ┌──────────┐  ┌────────────────────┐
            │ Return   │  │ Forward to Origin  │
            │ Cached   │  │ Server (axios)     │
            │ Response │  │ Ex: api.example.com│
            └────┬─────┘  └────────┬───────────┘
                 │                 │
                 │                 ▼
                 │        ┌──────────────────┐
                 │        │ Receive Response │
                 │        │ from Origin      │
                 │        └────────┬─────────┘
                 │                 │
                 │                 ▼
                 │      ┌──────────────────────┐
                 │      │  Cache Response in  │
                 │      │  Redis (TTL: 60s)   │
                 │      └────────┬─────────────┘
                 │               │
                 └───────┬───────┘
                         │
                         ▼
            ┌────────────────────────────┐
            │  Return Response to Client │
            │  (HTTP 200 + Data)         │
            └────────────────────────────┘
```

---

## ▶️ Running the Application

### Development Mode (with tsx)

```bash
npm run dev
```

This runs the command defined in package.json:

```bash
npx tsx src/cli.ts serve -p 3000 -o https://example.com -v
```

### Build for Production

```bash
npx tsc
```

This compiles TypeScript to JavaScript in the `dist/` folder.

### Run CLI with Custom Options

```bash
npx tsx src/cli.ts serve --port 8080 --origin https://api.example.com --verbose
```

Or using short flags:

```bash
npx tsx src/cli.ts serve -p 8080 -o https://api.example.com -v
```

### Clear Cache

```bash
npx tsx src/cli.ts remove-cache
```

---

## 📝 Usage Examples

### Example 1: Proxy Local API

Start the proxy server:

```bash
npx tsx src/cli.ts serve -p 3000 -o http://localhost:5000 -v
```

Make a request:

```bash
curl http://localhost:3000/users/123
```

**Result:**

- First request: Forwards to `http://localhost:5000/users/123`, caches result, returns response
- Subsequent requests (within 60s): Returns cached data immediately

### Example 2: Proxy Remote API

```bash
npx tsx src/cli.ts serve -p 8080 -o https://jsonplaceholder.typicode.com -v
```

Make a request:

```bash
curl http://localhost:8080/posts/1
```

**Result:**

- Caches the post data for 60 seconds
- Subsequent identical requests are served from cache

### Example 3: Monitor Request Flow

With `-v` (verbose) flag enabled, you'll see:

```
🚀 Proxy running on http://localhost:3000
🔁 Forwarding to https://api.example.com
cache hit for /users/123
CACHE MISS :  /products/456
Forwarding to: https://api.example.com/products/456
```

---

## 🛠️ Troubleshooting

### Redis Connection Error

**Problem:** `Error: connect ECONNREFUSED 127.0.0.1:6379`

**Solution:** Ensure Redis is running

```bash
docker ps  # Check if redis-cache is running
docker start redis-cache  # If not, start it
```

### Port Already in Use

**Problem:** `Error: listen EADDRINUSE: address already in use :::3000`

**Solution:** Use a different port

```bash
npx tsx src/cli.ts serve -p 3001 -o https://example.com
```

### Module Not Found

**Problem:** `Error: Cannot find module`

**Solution:** Install dependencies

```bash
npm install
```

---

## 📚 Technology Stack

| Technology     | Purpose                    | Version   |
| -------------- | -------------------------- | --------- |
| **TypeScript** | Type-safe JavaScript       | ^5.9.3    |
| **Express.js** | HTTP server framework      | ^5.2.1    |
| **ioredis**    | Redis client               | ^5.9.3    |
| **Axios**      | HTTP client for forwarding | ^1.13.5   |
| **Yargs**      | CLI argument parsing       | ^18.0.0   |
| **Node.js**    | Runtime                    | 18+ (LTS) |

---

## 🎯 Use Cases

- **API Gateway**: Act as a caching layer in front of your API
- **Performance Optimization**: Reduce origin server load with intelligent caching
- **CDN Alternative**: Local caching for frequently accessed endpoints
- **Development**: Test proxy behavior and caching strategies
- **Rate Limiting**: Combine with rate-limiting middleware for robust APIs

---

## 📄 License

ISC

---

## 👤 Author

Created as a caching proxy solution for optimized API response delivery.

---

## 📞 Support

For issues or questions:

1. Check the Troubleshooting section above
2. Verify Redis is running: `docker ps`
3. Check logs with verbose mode: `-v` flag
4. Ensure environment variables are properly configured

---

**Last Updated:** February 2026
