/**
 * Daily Support View — Feedback aggregation and daily digest.
 *
 * GET /              → Dashboard
 * GET /api/feedback   → { feedback, summary }
 * GET /api/digest     → Plain-text digest
 * POST /api/seed      → Seed D1 (when D1 is configured)
 * Cron                → Triggers digest workflow
 */
import { analyzeFeedback } from './analysis.js';
import { DASHBOARD_HTML } from './dashboard.html.js';
import { buildDigestFromItems } from './digest.js';
import { getAllFeedback, getSummaryFromItems, insertFeedback } from './db.js';
import { MOCK_FEEDBACK } from './data/feedback.js';
import { DigestWorkflow } from './workflow.js';

export { DigestWorkflow };

function jsonResponse(data, status = 200) {
	return new Response(JSON.stringify(data), {
		status,
		headers: { 'Content-Type': 'application/json' },
	});
}

function htmlResponse(html) {
	return new Response(html, {
		headers: { 'Content-Type': 'text/html; charset=utf-8' },
	});
}

/** Feedback from D1 if bound and has data, else predetermined static list + keyword analysis. */
async function getFeedbackForRequest(env) {
	if (env.DB) {
		try {
			const list = await getAllFeedback(env.DB);
			if (list.length > 0) return list;
		} catch (_) {}
	}
	return analyzeFeedback(MOCK_FEEDBACK);
}

export default {
	async fetch(request, env, ctx) {
		const url = new URL(request.url);

		if (url.pathname === '/' && request.method === 'GET') {
			return htmlResponse(DASHBOARD_HTML);
		}

		if (url.pathname === '/api/feedback' && request.method === 'GET') {
			try {
				const feedback = await getFeedbackForRequest(env);
				const summary = getSummaryFromItems(feedback);
				return jsonResponse({ feedback, summary });
			} catch (e) {
				return jsonResponse({ error: e.message }, 500);
			}
		}

		if (url.pathname === '/api/digest' && request.method === 'GET') {
			try {
				const feedback = await getFeedbackForRequest(env);
				const digest = buildDigestFromItems(feedback);
				return new Response(digest, {
					headers: { 'Content-Type': 'text/plain; charset=utf-8' },
				});
			} catch (e) {
				return jsonResponse({ error: e.message }, 500);
			}
		}

		if (url.pathname === '/api/seed' && request.method === 'POST') {
			if (!env.DB) return jsonResponse({ error: 'D1 not configured' }, 503);
			try {
				const { analyzeWithAI } = await import('./analysis.js');
				let inserted = 0;
				for (const raw of MOCK_FEEDBACK) {
					const item = await analyzeWithAI(env, raw);
					await insertFeedback(env.DB, item);
					inserted++;
				}
				return jsonResponse({ ok: true, inserted });
			} catch (e) {
				return jsonResponse({ error: e.message }, 500);
			}
		}

		if (url.pathname === '/api/feedback/ingest' && request.method === 'POST') {
			if (!env.DB) return jsonResponse({ error: 'D1 not configured' }, 503);
			try {
				const body = await request.json();
				const rawList = Array.isArray(body) ? body : body.items ? body.items : [body];
				const { analyzeWithAI } = await import('./analysis.js');
				const ids = [];
				for (const raw of rawList) {
					const id = raw.id || `ingest-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
					const item = await analyzeWithAI(env, { ...raw, id, createdAt: raw.createdAt || new Date().toISOString(), source: raw.source || 'support' });
					await insertFeedback(env.DB, item);
					ids.push(id);
				}
				return jsonResponse({ ok: true, ids });
			} catch (e) {
				return jsonResponse({ error: e.message }, 500);
			}
		}

		return new Response('Not Found', { status: 404 });
	},

	async scheduled(event, env, ctx) {
		if (!env.DIGEST_WORKFLOW) return;
		try {
			await env.DIGEST_WORKFLOW.create({ id: `cron-${Date.now()}` });
		} catch (e) {
			ctx.waitUntil(Promise.reject(e));
		}
	},
};
