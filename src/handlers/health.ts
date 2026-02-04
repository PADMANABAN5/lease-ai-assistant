import { logger } from '../utils/logger';

type Next = () => Promise<void>;

export interface HealthResponse {
    status: 'healthy' | 'unhealthy';
    timestamp: string;
    uptime: number;
    service: string;
    version: string;
}

export async function healthHandler(context: any, next: Next) {
    const method = context?.req?.method;

    // Handle GET requests for health check
    if (method === 'GET') {
        logger.info('Health check requested');

        const healthResponse: HealthResponse = {
            status: 'healthy',
            timestamp: new Date().toISOString(),
            uptime: process.uptime(),
            service: 'lease-assistant',
            version: '1.0.0',
        };

        // Return JSON response
        if (typeof context?.json === 'function') {
            return context.json(healthResponse, 200);
        }

        // Fallback
        return;
    }

    // For other methods, continue to next middleware
    await next();
}
