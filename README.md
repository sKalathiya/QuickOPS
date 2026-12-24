# QuickOps - Ops Queue

QuickOps receives operational requests that require different skills. Three agents have limited capacity. A queue
allows a coordinator to add requests, see their state, and run a deterministic assignment. A request that cannot be
assigned remain visible with an explanation.

## Tech Stack

| Technology     | Purpose                  |
| -------------- | ------------------------ |
| Next.js        | Frontend and backend API |
| TypeScript     | Type safety              |
| SQLite         | Persistent database      |
| better-sqlite3 | Database access          |
| Zod            | Input validation         |
| Vitest         | Automated testing        |
| CSS Modules    | Component styling        |

## Getting Started

### Prerequisites

- Node.js (tested with v24.19.0)
- npm
- Git

### 1. Clone the repository

```bash
git clone https://github.com/sKalathiya/QuickOPS
cd QuickOPS/ops-queue
```

### 2. Install dependencies

```bash
npm ci
```

### 3. Start the development server

```bash
npm run dev
```

Open http://localhost:3000 in your browser.

### Database Setup

The SQLite database is automatically created and populated with
the supplied seed data on first use.

## Running Tests

```bash
npm test
```

## Production Build

```bash
npm run build
npm start
```

## API Endpoints

| Method | Endpoint          | Description                                                                |
| ------ | ----------------- | -------------------------------------------------------------------------- |
| GET    | `/api/agents`     | Retrieve all agents with skills, total capacity and remaining capacity.    |
| GET    | `/api/requests`   | Retrieve all requests with their assignment status and unassigned reasons. |
| POST   | `/api/requests`   | Create a new request after validating the input.                           |
| POST   | `/api/assignment` | Run the assignment algorithm and return the assignment summary.            |

### Request Filters

The GET `/api/requests` endpoint supports the following optional query parameters:

| Parameter    | Accepted Values                 |
| ------------ | ------------------------------- |
| `priority`   | `all`, `1`, `2`, `3`            |
| `assignment` | `all`, `assigned`, `unassigned` |

Example: `/api/requests?priority=1&assignment=unassigned`

## Design Notes

There are 3 tables in this project. `agents`, `agent_skills`, `requests`. A separate skill table makes it so that there is no duplicate agent information for each agent skills.I have added a assignedAgentId in requests which helps to confirm if a request is assigned or not. Remaining capacity is calculated by the SQL using the capacity and join on request.

It retreives only the unassigned request from the database, then start a transaction for the entire batch for assignment. First, we create a map based on skills and classify each agent in this map. Next, for each reqeust, agent list from the respected skill is selected and then each agent is checked for remaining capacity and the one with highest availbale capacity is selected and its remaining capacity is changed for further request. Once we have decisions for all the request, it is committed to the database before sending back the decision to UI.

Assignment request continue consuming the capacity as we are assuming that request completeion or re-assignment are not possible. Newly pending request remain unassigned untill the next assignment run.

## Limitations and Future Improvements

- SQLite is suitable for small applications but has limited concurrent write scalability. PostgreSQL could be used as the application grows.
- The assignment algorithm scans agents within matching skill groups. Priority queues could improve performance for larger agent pools.
- Pagination could be introduced to efficiently handle larger request queues.
- Agent data is currently fetched whenever request filters change. Separate fetching could reduce unnecessary API calls.
