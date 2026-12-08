// Stable synthetic IDs; no credentials or personal identifiers.
export const demoPropertyIds = [
 "60000000-0000-4000-8000-000000000001",
 "60000000-0000-4000-8000-000000000002",
 "60000000-0000-4000-8000-000000000003",
];
export const demoSponsorIds = [
 "61000000-0000-4000-8000-000000000001",
 "61000000-0000-4000-8000-000000000002",
 "61000000-0000-4000-8000-000000000003",
];
export const demoCampaignIds = Array.from({length:7},(_,i) =>
 `62000000-0000-4000-8000-${String(i+1).padStart(12,"0")}`);
