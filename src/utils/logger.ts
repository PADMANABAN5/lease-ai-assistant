import { LogLevel, PinoLogger } from '@mastra/loggers';

export const logger = new PinoLogger({
  name: 'DigitalConcierge',
  level: process.env.LOG_LEVEL as LogLevel || 'info',
});