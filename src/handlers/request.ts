import { logger } from "../utils/logger";
import { RequestHandlerContext } from "../utils/types";


function normalizeId(value: unknown): string | undefined {
    if (typeof value !== 'string') return undefined;
    const trimmed = value.trim();
    if (!trimmed) return undefined;
    const lowered = trimmed.toLowerCase();
    if (lowered === 'null' || lowered === 'undefined') return undefined;
    return trimmed;
}

function getHeaderFirst(context: RequestHandlerContext, names: string[]): string | undefined {
    for (const name of names) {
        const v = normalizeId(context.req.header(name));
        if (v) return v;
    }
    return undefined;
}

function normalizeMessagesPayload(payload: unknown): Array<{ role: string; content?: unknown; parts?: unknown[] }> | undefined {
    // Supports:
    // - { messages: [...] }
    // - { messages: [{ messages: [...] }] } (nested)
    // - [...] (raw array)
    if (Array.isArray(payload)) return payload as any;
    if (payload && typeof payload === 'object') {
        const maybeMessages = (payload as any).messages;
        if (Array.isArray(maybeMessages)) {
            // unwrap accidental nesting: messages: [{ messages: [...] }]
            if (maybeMessages.length === 1 && maybeMessages[0] && typeof maybeMessages[0] === 'object' && Array.isArray((maybeMessages[0] as any).messages)) {
                return (maybeMessages[0] as any).messages;
            }
            return maybeMessages;
        }
    }
    return undefined;
}

export async function requestHandler(context: RequestHandlerContext, next: () => Promise<void>) {
    const requestMethod = context.req.method;
    const isPOSTRequest = requestMethod === 'POST';
    
    if (!isPOSTRequest) {
        await next();
        return;
    }

    try {
        logger.info('Processing POST request');
        logger.info('Request method: ' + context.req.method);
        logger.info('Request url: ' + context.req.url);

        const user_id = getHeaderFirst(context, ['x-user-id', 'user_id', 'user-id', 'User-Id']);
        const lease_id = getHeaderFirst(context, ['x-lease-id', 'lease_id', 'lease-id', 'Lease-Id']);
        const organization_id = getHeaderFirst(context, ['x-organization-id', 'organization_id', 'organization-id', 'Organization-Id']);

        if (!user_id || !lease_id) {
            logger.error('Missing user_id or lease_id in request headers');
            await next();
            return;
        }

        const runtimeContext = { user_id, lease_id, organization_id: organization_id ?? null };

        const contentType = context.req.header('content-type') || '';
        const isJsonRequest = contentType.includes('application/json');

        // Preserve original readers so we can wrap them.
        const originalJson = (context.req as unknown as { json?: () => Promise<any> }).json?.bind(context.req);
        const originalText = (context.req as unknown as { text?: () => Promise<string> }).text?.bind(context.req);

        if (isJsonRequest && originalJson) {
            const body = await originalJson();
            const messages = normalizeMessagesPayload(body);

            if (!messages || !Array.isArray(messages) || messages.length === 0) {
                logger.error('Missing/invalid messages in JSON request body');
                await next();
                return;
            }

            const transformedRequest = {
                ...(body && typeof body === 'object' ? body : {}),
                messages,
                runtimeContext,
            };

            (context.req as RequestHandlerContext['req']).json = async () => transformedRequest;
            (context.req as RequestHandlerContext['req']).text = async () => JSON.stringify(transformedRequest);

            await next();
            return;
        }

        // Form submission (multipart or x-www-form-urlencoded)
        const formData: FormData = await context.req.formData();
        const stringifiedMessages = formData.get('messages') as string | null;
        if (!stringifiedMessages) {
            logger.error('Missing messages field in form body');
            await next();
            return;
        }

        const parsed = JSON.parse(stringifiedMessages);
        const messages = normalizeMessagesPayload(parsed);
        if (!messages || !Array.isArray(messages) || messages.length === 0) {
            logger.error('Invalid messages payload');
            await next();
            return;
        }

        const transformedRequest = {
            messages,
            runtimeContext,
        };

        // Ensure downstream Mastra handler sees a JSON payload with messages.
        (context.req as RequestHandlerContext['req']).json = async () => transformedRequest;
        (context.req as RequestHandlerContext['req']).text = async () => {
            if (originalText) return originalText();
            return JSON.stringify(transformedRequest);
        };

        await next();
    } catch (error) {
        logger.error('Error processing POST request: ' + error);
        await next();
        return;
    }
}