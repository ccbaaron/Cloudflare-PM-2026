/**
 * Format feedback list and summary into a plain-text digest.
 */
import { getSummaryFromItems } from './db.js';

export function formatDigest(items, summary) {
	const lines = ['Daily Support View — Daily digest', ''];
	if (summary?.bySentiment) {
		lines.push(`Total: ${items.length} | Negative: ${summary.bySentiment.Negative ?? 0} | High urgency: ${summary.byUrgency?.High ?? 0}`);
		lines.push('');
	}
	const highUrgency = items.filter((i) => i.urgency?.label === 'High');
	if (highUrgency.length > 0) {
		lines.push('--- High urgency ---');
		highUrgency.slice(0, 5).forEach((i) => {
			lines.push(`  [${i.sourceLabel}] ${i.text.slice(0, 120)}${i.text.length > 120 ? '…' : ''}`);
		});
		lines.push('');
	}
	const negative = items.filter((i) => i.sentiment?.label === 'Negative');
	if (negative.length > 0) {
		lines.push('--- Negative sentiment (sample) ---');
		negative.slice(0, 3).forEach((i) => {
			lines.push(`  [${i.sourceLabel}] ${i.text.slice(0, 120)}${i.text.length > 120 ? '…' : ''}`);
		});
	}
	return lines.join('\n');
}

export function buildDigestFromItems(items) {
	const summary = getSummaryFromItems(items);
	return formatDigest(items, summary);
}
