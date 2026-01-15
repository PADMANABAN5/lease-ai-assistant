import { logger } from "../utils/logger";
import { RequestHandlerContext } from "../utils/types";


export async function requestHandler(context: RequestHandlerContext, next: () => Promise<void>) {
    const requestMethod = context.req.method;
    const isPOSTRequest = requestMethod === 'POST';
    
    if (!isPOSTRequest) {
        await next();
        return;
    }

    try {
        logger.info('Processing POST request')
        logger.info("Request Path : " + context.req.method);
        logger.info("Request path : " + context.req.url);

        const user_id = context.req.header('x-user-id');
        const lease_id = context.req.header('x-lease-id');
        const organization_id = context.req.header('x-organization-id');

        // Check if request is JSON (normal JSON request) or form-data
        const contentType = context.req.header('content-type') || '';
        const isJsonRequest = contentType.includes('application/json');
        
        if (isJsonRequest) {
            // Normal JSON request - skip processing and let it pass through
            await next();
            return;
        }

        // Form-data request - continue with form data processing
        const formData: FormData = await context.req.formData();
        const stringifiedMessages = formData.get('messages') as string | null;
        if (!stringifiedMessages) {
            logger.error('Missing text field in form data');
            await next();
            return;
        }
        let messages = JSON.parse(stringifiedMessages);
        messages = messages as Array<{ role: string; content: any }>;
        logger.info('Stringified messages: ' + JSON.stringify(messages));

        if (!user_id || !lease_id || !organization_id || !messages) {
            logger.error('Missing user_id or lease_id in request headers');
            await next();
            return;
        }
        
        const runtimeContext = {
            user_id, 
            lease_id,
            organization_id
        }
        
        const transformedRequest = {
            ...messages,
            runtimeContext,
        };

        logger.info('Request transformed', transformedRequest);
        const wrappedResponse = { transformed: transformedRequest };
        (context.req as RequestHandlerContext['req']).json = async () => ({ ...transformedRequest });
        (context.req as RequestHandlerContext['req']).text = async () => JSON.stringify(wrappedResponse);

        await next();



    } catch (error) {
        logger.error('Error processing POST request: ' + error);
        await next();
        return;
    }
}