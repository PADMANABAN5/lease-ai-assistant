# Lease Assistant

A professional AI-powered assistant built with Mastra that helps users answer questions and resolve doubts regarding leases and rental agreements. The assistant provides intelligent responses about lease information, documents, and related real estate topics.

## Features

- Natural language queries about lease agreements
- Access to comprehensive lease information including tenant details, unit information, property data, and lease documents
- Context-aware responses with memory capabilities
- Markdown-formatted responses for easy rendering
- Multi-tenant support with organization and user-level access control

## Prerequisites

- Node.js >= 22.13.0
- MongoDB (local or remote instance)
- npm or compatible package manager

## Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd lease-assistant
```

2. Install dependencies:
```bash
npm install
```

## Configuration

### Environment Variables

Create a `.env` file in the root directory with the following variables:

```env
MONGODB_URI=mongodb://localhost:27017
MONGODB_DB_NAME=lease-assistant
```

- `MONGODB_URI`: MongoDB connection string (defaults to `mongodb://localhost:27017` if not set)
- `MONGODB_DB_NAME`: MongoDB database name (defaults to `lease-assistant` if not set)

### Database Setup

Ensure MongoDB is running and accessible. The application expects the following collections:
- `leases`: Main lease records
- `tenants`: Tenant information
- `units`: Unit/property unit details
- `properties`: Property information
- `lease_documents`: Lease-related documents
- `lease_details`: Additional lease details

## Usage

### Development Mode

Run the application in development mode:

```bash
npm run dev
```

This starts the Mastra development server with hot-reloading enabled.

### Production Build

Build the application for production:

```bash
npm run build
```

### Start Production Server

Start the production server:

```bash
npm start
```

## API Usage

### Endpoint

The lease assistant agent is available at:

```
POST /api/agents/leaseAgent/stream
```

### Request Headers

The following headers are required:

- `x-user-id`: User identifier
- `x-lease-id`: Lease identifier
- `x-organization-id`: Organization identifier
- `Content-Type`: `application/x-www-form-urlencoded` or `multipart/form-data`

### Request Body

For form-data requests, include a `messages` field containing a JSON stringified array of message objects:

```json
[
  {
    "role": "user",
    "content": "What is the rent amount for my lease?"
  }
]
```

### Example Request

```bash
curl -X POST http://localhost:3000/api/agents/leaseAgent/stream \
  -H "x-user-id: <user-id>" \
  -H "x-lease-id: <lease-id>" \
  -H "x-organization-id: <organization-id>" \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "messages=[{\"role\":\"user\",\"content\":\"What are the terms of my lease?\"}]"
```

## Project Structure

```
lease-assistant/
├── src/
│   ├── config/
│   │   └── db.ts                 # MongoDB connection configuration
│   ├── handlers/
│   │   └── request.ts            # Request middleware for extracting headers
│   ├── mastra/
│   │   ├── agents/
│   │   │   └── lease-assistant.ts # Lease agent definition
│   │   ├── tools/
│   │   │   └── get-lease-tool.ts # Tool for retrieving lease information
│   │   └── index.ts              # Mastra configuration
│   ├── models/
│   │   └── lease.ts              # Lease data model and database queries
│   └── utils/
│       ├── logger.ts             # Logging utilities
│       └── types.ts              # Type definitions
├── package.json
├── tsconfig.json
└── README.md
```

## Architecture

### Agent

The lease agent is configured with:
- **Model**: Groq Llama 3.3 70B Versatile
- **Memory**: LibSQL-based memory storage for conversation context
- **Tools**: Lease information retrieval tool

### Tools

**leaseInformationTool**: Retrieves comprehensive lease information including:
- Lease details
- Tenant information
- Unit and property details
- Associated documents
- Additional lease metadata

The tool uses the runtime context (user_id, lease_id, organization_id) to fetch the appropriate lease data from MongoDB.

### Memory

The agent uses LibSQL for persistent memory storage, allowing it to maintain context across conversations. Memory is stored in a local SQLite database file.

## Response Format

All responses from the lease assistant are formatted in Markdown for easy rendering in markdown viewers. The assistant provides concise, to-the-point answers focused on lease and real estate topics.

## Limitations

The assistant is designed to answer questions only about leases and real estate topics. Requests outside this domain will be politely declined with a suggestion to ask lease-related questions.

## License

ISC

