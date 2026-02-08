/**
 * D1 helpers for feedback: read, write, and summary from DB.
 */

const SOURCE_LABELS = {
	discord: 'Discord',
	github: 'GitHub',
	support: 'Support',
	twitter: 'X / Twitter',
	forum: 'Community Forum',
	email: 'Email',
};

/**
 * Row from D1 feedback table → dashboard/API shape.
 */
export function rowToItem(row) {
	const themes = safeParseJSON(row.themes, []);
	return {
		id: row.id,
		source: row.source,
		sourceLabel: row.source_label,
		author: row.author || '',
		text: row.text,
		createdAt: row.created_at,
		sentiment: { label: row.sentiment_label, score: row.sentiment_score ?? 0 },
		urgency: { label: row.urgency_label },
		value: { label: row.value_label },
		themes: Array.isArray(themes) ? themes : [themes],
	};
}

function safeParseJSON(str, fallback) {
	if (str == null || str === '') return fallback;
	try {
		const v = JSON.parse(str);
		return v != null ? v : fallback;
	} catch {
		return fallback;
	}
}

/**
 * Fetch all feedback from D1, newest first.
 */
export async function getAllFeedback(db) {
	const { results } = await db
		.prepare('SELECT * FROM feedback ORDER BY created_at DESC')
		.all();
	return (results || []).map(rowToItem);
}

/**
 * Build summary stats from feedback items (same shape as getSummary in analysis.js).
 */
export function getSummaryFromItems(items) {
	const bySource = {};
	const bySentiment = { Positive: 0, Neutral: 0, Negative: 0 };
	const byUrgency = { High: 0, Normal: 0 };
	const themeCounts = {};
	items.forEach((item) => {
		bySource[item.sourceLabel] = (bySource[item.sourceLabel] || 0) + 1;
		bySentiment[item.sentiment?.label] = (bySentiment[item.sentiment?.label] ?? 0) + 1;
		byUrgency[item.urgency?.label] = (byUrgency[item.urgency?.label] || 0) + 1;
		(item.themes || []).forEach((t) => (themeCounts[t] = (themeCounts[t] || 0) + 1));
	});
	return { bySource, bySentiment, byUrgency, themeCounts };
}

/**
 * Insert one feedback row. Returns the same item shape.
 */
export async function insertFeedback(db, item) {
	const themesJson = JSON.stringify(item.themes || []);
	await db
		.prepare(
			`INSERT INTO feedback (
      id, source, source_label, author, text, created_at,
      sentiment_label, sentiment_score, urgency_label, value_label, themes
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
		)
		.bind(
			item.id,
			item.source,
			item.sourceLabel ?? SOURCE_LABELS[item.source] ?? item.source,
			item.author ?? null,
			item.text,
			item.createdAt,
			item.sentiment?.label ?? 'Neutral',
			item.sentiment?.score ?? null,
			item.urgency?.label ?? 'Normal',
			item.value?.label ?? 'Low',
			themesJson
		)
		.run();
	return item;
}

export { SOURCE_LABELS };
