
import { Mastra } from '@mastra/core/mastra';
import { PinoLogger } from '@mastra/loggers';
import { LibSQLStore } from '@mastra/libsql';
import { requestHandler } from '../handlers/request';
import { leaseAgent } from './agents/lease-assistant';
export const mastra = new Mastra({
  agents: { leaseAgent },
  storage: new LibSQLStore({
    url: ":memory:",
  }),
  serverMiddleware: [
    {handler: requestHandler, path: "/api/agents/leaseAgent/stream"},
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
