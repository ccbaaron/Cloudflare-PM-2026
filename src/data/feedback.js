/**
 * Sample feedback data across support, Discord, GitHub, email, forum, and X.
 */
export const MOCK_FEEDBACK = [
	{ id: '1', source: 'support', author: 'vendor_acme', text: 'My direct to PayPal failed again. Payment shows pending on your side but never hit our PayPal. Need this fixed ASAP for month-end.', createdAt: '2025-02-04T14:22:00Z' },
	{ id: '2', source: 'support', author: 'sales_rep', text: 'The sales interface bugged out when I tried to generate the Q4 vendor report. Page went blank and I lost the filters. Had to start over.', createdAt: '2025-02-04T11:00:00Z' },
	{ id: '3', source: 'email', author: 'finance_ops', text: 'URGENT: Numbers miscalculated on the vendor payout summary. Totals are off by ~$12k vs our ledger. Blocking reconciliation.', createdAt: '2025-02-04T09:15:00Z' },
	{ id: '4', source: 'discord', author: 'vendor_beta', text: 'Invoice totals in the sales portal don’t match the PDF we download. One line item is duplicated. Can someone check?', createdAt: '2025-02-03T18:45:00Z' },
	{ id: '5', source: 'github', author: 'integrations_team', text: 'Bug: Direct-to-PayPal flow returns 500 after the last deploy. Our vendors are getting error screens. No status in dashboard.', createdAt: '2025-02-03T16:30:00Z' },
	{ id: '6', source: 'support', author: 'enterprise_vendor', text: 'We need bulk payout approval in the vendor-facing UI. Right now we approve one by one and it’s blocking procurement.', createdAt: '2025-02-03T12:00:00Z' },
	{ id: '7', source: 'forum', author: 'fpanda_user', text: 'Sales interface is much better after the redesign. Reconciliation view loads fast and the filters actually stick. Kudos.', createdAt: '2025-02-03T08:00:00Z' },
	{ id: '8', source: 'support', author: 'vendor_gamma', text: 'Currency conversion on the payout screen is wrong. We’re seeing EUR amounts that don’t match the FX rate we were quoted.', createdAt: '2025-02-02T20:00:00Z' },
	{ id: '9', source: 'twitter', author: '@fintech_cfo', text: 'Tried the new FP&A vendor portal. Clean UI but my direct to PayPal failed twice. Support said they’re investigating.', createdAt: '2025-02-02T15:30:00Z' },
	{ id: '10', source: 'support', author: 'ticket_8847', text: 'Vendor reported numbers miscalculated on their statement. We verified—our side shows correct total but their download is different. Escalating.', createdAt: '2025-02-02T10:00:00Z' },
	{ id: '11', source: 'github', author: 'dev_contractor', text: 'Feature request: webhook when a payout status changes so we can update our internal sales dashboard without polling.', createdAt: '2025-02-01T17:00:00Z' },
	{ id: '12', source: 'email', author: 'sales_lead', text: 'The sales interface logged me out in the middle of building a quote. Lost 20 minutes of work. Session timeout too short?', createdAt: '2025-02-01T14:00:00Z' },
	{ id: '13', source: 'support', author: 'vendor_delta', text: 'Billing charged us twice for the same invoice. Ticket #8848. Need refund and correction on the vendor statement.', createdAt: '2025-02-01T11:00:00Z' },
	{ id: '14', source: 'discord', author: 'fpanda_pm', text: 'Direct to PayPal + better reconciliation export would make the vendor experience a 10/10. Currently we do a lot of manual checks.', createdAt: '2025-01-31T22:00:00Z' },
	{ id: '15', source: 'support', author: 'new_vendor', text: 'First time in the vendor portal. Where do I see my payout history? The sales interface has a lot of menus and I got lost.', createdAt: '2025-01-31T19:00:00Z' },
];

export const SOURCE_LABELS = {
	discord: 'Discord',
	github: 'GitHub',
	support: 'Support',
	twitter: 'X / Twitter',
	forum: 'Community Forum',
	email: 'Email',
};
