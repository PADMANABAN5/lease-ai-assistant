
import { Mastra } from '@mastra/core/mastra';
import { PinoLogger } from '@mastra/loggers';
import { LibSQLStore } from '@mastra/libsql';
import { corsHandler } from '../handlers/cors';
import { requestHandler } from '../handlers/request';
import { healthHandler } from '../handlers/health';
import { leaseAgent } from './agents/lease-assistant';
export const mastra = new Mastra({
  bundler: {
    externals: ["kerberos", "@mongodb-js/zstd", "@aws-sdk/credential-providers", "snappy", "socks", "aws4", "mongodb-client-encryption"],
  },
  agents: { leaseAgent },
  storage: new LibSQLStore({
    url: ":memory:",
  }),
  serverMiddleware: [
    { handler: corsHandler, path: "/api/agents/leaseAgent/stream" },
    { handler: requestHandler, path: "/api/agents/leaseAgent/stream" },
    { handler: healthHandler, path: "/api/health" },
  ],
  logger: new PinoLogger({
    name: 'Mastra',
    level: 'info',
  }),
  telemetry: {
    enabled: false,
  },
  observability: {
    default: { enabled: true },
  },
});
