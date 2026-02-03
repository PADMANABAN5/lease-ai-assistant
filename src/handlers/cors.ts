import { logger } from '../utils/logger';

type Next = () => Promise<void>;

function normalizeHeaderList(value: string): string {
	return value
		.split(',')
		.map((h) => h.trim())
		.filter(Boolean)
		.join(', ');
}

function setHeaderSafe(context: any, name: string, value: string) {
	if (!value) return;

	// Hono-style
	if (typeof context?.header === 'function') {
		context.header(name, value);
		return;
	}

	// Fetch Response-like
	const headers = context?.res?.headers;
	if (headers && typeof headers.set === 'function') {
		headers.set(name, value);
	}
}

function getReqHeader(context: any, name: string): string | undefined {
	const direct = context?.req?.header?.(name);
	if (typeof direct === 'string') return direct;
	const fromHeaders = context?.req?.headers?.get?.(name);
	if (typeof fromHeaders === 'string') return fromHeaders;
	return undefined;
}

export async function corsHandler(context: any, next: Next) {
	const origin = getReqHeader(context, 'origin');

	// Configure via env if needed.
	const allowOriginEnv = process.env.CORS_ALLOW_ORIGIN?.trim();
	const allowCredentials = process.env.CORS_ALLOW_CREDENTIALS === 'true';

	// If credentials are enabled, we must not use '*'. Reflect request origin unless user pins it.
	const allowOrigin = allowOriginEnv || (allowCredentials ? origin || '' : origin || '*');

	const allowMethods = process.env.CORS_ALLOW_METHODS?.trim() || 'GET,POST,OPTIONS';

	const allowHeaders = normalizeHeaderList(
		process.env.CORS_ALLOW_HEADERS?.trim() ||
			[
				'Content-Type',
				'Authorization',
				'X-User-Id',
				'X-Lease-Id',
				'X-Organization-Id',
				'User-Id',
				'Lease-Id',
				'Organization-Id',
				'user_id',
				'lease_id',
				'organization_id',
			].join(',')
	);

	if (allowOrigin) setHeaderSafe(context, 'Access-Control-Allow-Origin', allowOrigin);
	setHeaderSafe(context, 'Access-Control-Allow-Methods', allowMethods);
	setHeaderSafe(context, 'Access-Control-Allow-Headers', allowHeaders);
	if (allowCredentials) setHeaderSafe(context, 'Access-Control-Allow-Credentials', 'true');
	setHeaderSafe(context, 'Access-Control-Max-Age', '86400');
	setHeaderSafe(context, 'Vary', 'Origin');

	const method = context?.req?.method;
	if (method === 'OPTIONS') {
		// Preflight request: return immediately.
		if (typeof context?.body === 'function') return context.body(null, 204);
		if (typeof context?.text === 'function') return context.text('', 204);
		if (typeof context?.json === 'function') return context.json({}, 204);
		return;
	}

	try {
		await next();
	} catch (err) {
		logger.error(`CORS middleware error: ${err instanceof Error ? err.message : String(err)}`);
		throw err;
	}
}
