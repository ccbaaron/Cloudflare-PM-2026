/**
 * Feedback analysis: Workers AI for sentiment, keyword-based urgency/value/themes.
 */
import { MOCK_FEEDBACK, SOURCE_LABELS } from './data/feedback.js';

const URGENCY_HIGH = ['urgent', 'asap', 'critical', 'blocking', 'failing', 'production', 'refund', 'charged twice', 'month-end'];
const VALUE_HIGH = ['enterprise', 'procurement', 'integration', 'payout', 'reconciliation', 'vendor', 'bulk', 'sales'];
const THEME_KEYWORDS = {
	'Payments / Payouts': ['paypal', 'payout', 'payment', 'direct to paypal', 'paid', 'refund', 'charged'],
	'Sales Interface': ['sales interface', 'sales portal', 'vendor portal', 'vendor-facing', 'vendor ui', 'quote'],
	'Reconciliation / Numbers': ['miscalculat', 'numbers', 'totals', 'reconciliation', 'ledger', 'statement', 'fx rate', 'currency'],
	'Billing / Invoicing': ['billing', 'invoice', 'invoicing', 'duplicate', 'twice'],
	'Vendor Experience': ['vendor', 'vendor report', 'approval', 'payout history', 'download', 'pdf'],
	'Reliability / Bugs': ['bug', 'bugged', 'failed', 'failing', '500', 'error', 'blank', 'logged out'],
	'Feature / UX': ['webhook', 'feature request', 'filter', 'session', 'menu'],
};

/** Workers AI sentiment: uses @cf/huggingface/distilbert-sst-2-int8. Returns Positive, Negative, or Neutral. */
export async function aiSentiment(AI, text) {
	if (!AI || !text?.trim()) return { label: 'Neutral', score: 0 };
	try {
		const out = await AI.run('@cf/huggingface/distilbert-sst-2-int8', { text: text.slice(0, 500) });
		const item = Array.isArray(out) ? out[0] : out;
		const rawLabel = item?.label ?? 'NEUTRAL';
		const score = Number(item?.score) ?? 0.5;
		// Distilbert returns POSITIVE/NEGATIVE only; use score for Neutral
		if (score < 0.65 && score > 0.35) return { label: 'Neutral', score };
		const label = rawLabel === 'POSITIVE' ? 'Positive' : rawLabel === 'NEGATIVE' ? 'Negative' : 'Neutral';
		return { label, score };
	} catch (e) {
		return { label: 'Neutral', score: 0 };
	}
}

function analyzeUrgency(text) {
	const lower = (text || '').toLowerCase();
	const hits = URGENCY_HIGH.filter((w) => lower.includes(w)).length;
	return { label: hits >= 1 ? 'High' : 'Normal', score: hits >= 2 ? 2 : hits };
}

function analyzeValue(text) {
	const lower = (text || '').toLowerCase();
	const hits = VALUE_HIGH.filter((w) => lower.includes(w)).length;
	return { label: hits >= 2 ? 'High' : hits >= 1 ? 'Medium' : 'Low', score: hits };
}

function extractThemes(text) {
	const lower = (text || '').toLowerCase();
	const themes = [];
	for (const [theme, keywords] of Object.entries(THEME_KEYWORDS)) {
		if (keywords.some((kw) => lower.includes(kw))) themes.push(theme);
	}
	return themes.length ? themes : ['General'];
}

/**
 * Analyze one raw item using Workers AI for sentiment and keywords for urgency/value/themes.
 * Returns item shaped for DB/dashboard: { id, source, sourceLabel, author, text, createdAt, sentiment, urgency, value, themes }.
 */
export async function analyzeWithAI(env, raw) {
	const sentiment = env?.AI ? await aiSentiment(env.AI, raw.text) : { label: 'Neutral', score: 0 };
	const urgency = analyzeUrgency(raw.text);
	const value = analyzeValue(raw.text);
	const themes = extractThemes(raw.text);
	return {
		id: raw.id,
		source: raw.source,
		sourceLabel: SOURCE_LABELS[raw.source] || raw.source,
		author: raw.author ?? '',
		text: raw.text,
		createdAt: raw.createdAt,
		sentiment,
		urgency,
		value,
		themes,
	};
}

// Legacy: keyword-only sentiment (used when AI not bound or for fallback)
function analyzeSentimentKeyword(text) {
	const lower = (text || '').toLowerCase();
	const pos = ['love', 'great', 'good', 'better', 'improvement', 'kudos', 'clean', '10/10', 'huge'].filter((w) => lower.includes(w)).length;
	const neg = ['bug', 'buggy', 'failing', 'urgent', 'killing', 'blocking', 'outdated', 'steep', 'considering switching', 'crashes', 'drops', 'refund', 'duplicate'].filter((w) => lower.includes(w)).length;
	if (neg > pos) return { label: 'Negative', score: -1 };
	if (pos > neg) return { label: 'Positive', score: 1 };
	return { label: 'Neutral', score: 0 };
}

/** In-memory analysis without AI (for tests or fallback). */
export function analyzeFeedback(items = MOCK_FEEDBACK) {
	return items.map((item) => {
		const sentiment = analyzeSentimentKeyword(item.text);
		const urgency = analyzeUrgency(item.text);
		const value = analyzeValue(item.text);
		const themes = extractThemes(item.text);
		return {
			...item,
			sourceLabel: SOURCE_LABELS[item.source] || item.source,
			sentiment,
			urgency,
			value,
			themes,
		};
	});
}

export function getSummary(analyzed) {
	const bySource = {};
	const bySentiment = { Positive: 0, Neutral: 0, Negative: 0 };
	const byUrgency = { High: 0, Normal: 0 };
	const themeCounts = {};
	analyzed.forEach((item) => {
		bySource[item.sourceLabel] = (bySource[item.sourceLabel] || 0) + 1;
		bySentiment[item.sentiment?.label] = (bySentiment[item.sentiment?.label] ?? 0) + 1;
		byUrgency[item.urgency?.label] = (byUrgency[item.urgency?.label] || 0) + 1;
		(item.themes || []).forEach((t) => (themeCounts[t] = (themeCounts[t] || 0) + 1));
	});
	return { bySource, bySentiment, byUrgency, themeCounts };
}
