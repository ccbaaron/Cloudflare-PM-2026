/**
 * Digest workflow: load feedback (D1 or payload), build formatted digest string.
 */
import { WorkflowEntrypoint } from 'cloudflare:workers';
import { buildDigestFromItems } from './digest.js';

export class DigestWorkflow extends WorkflowEntrypoint {
	async run(event, step) {
		let items = event?.payload?.feedback ?? null;

		if (!items?.length && this.env.DB) {
			const rows = await step.do('get feedback from D1', async () => {
				try {
					const r = await this.env.DB.prepare(
						'SELECT * FROM feedback ORDER BY created_at DESC LIMIT 25'
					).all();
					return r.results ?? [];
				} catch (_) {
					return [];
				}
			});
			items = (rows && rows.length)
				? rows.map((row) => ({
						...row,
						sourceLabel: row.source_label,
						sentiment: { label: row.sentiment_label },
						urgency: { label: row.urgency_label },
						value: { label: row.value_label },
						themes: (() => {
							try {
								const t = JSON.parse(row.themes || '[]');
								return Array.isArray(t) ? t : [t];
							} catch {
								return [];
							}
						})(),
					}))
				: [];
		}

		const digest = items?.length ? buildDigestFromItems(items) : 'No feedback data.';

		return { digest, count: items?.length ?? 0 };
	}
}
