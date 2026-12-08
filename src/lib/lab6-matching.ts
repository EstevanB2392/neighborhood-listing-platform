// Pure matching: the complete context is a property ZIP, placement and injected clock.
export type MatchContext = {zip: string; placement: "property_detail"; now: number};
export type Campaign = {
 id: string; sponsorId: string; status: "draft" | "approved" | "paused";
 placement: "property_detail" | "listing_sidebar"; startAt: string; endAt: string;
 primaryZip: string; coverageZips: string[]; priority: number;
 sponsor: {active: boolean; name: string; description: string; href: string};
};
export type Selection = {
 campaignId: string; sponsorId: string; name: string; description: string;
 href: string; match: "exact" | "coverage";
};
function object(value: unknown): value is Record<string,unknown> {
 return typeof value === "object" && value !== null && !Array.isArray(value);
}
export function validZip(value: unknown): value is string {
 return typeof value === "string" && /^[0-9]{5}$/.test(value);
}
export function safeDestination(value: unknown): string | null {
 if (typeof value !== "string" || value.length > 2048 || /[\s\\\u0000-\u001f\u007f]/.test(value)) return null;
 if (!value.startsWith("https://")) return null;
 try {
  const url = new URL(value);
  if (url.protocol !== "https:" || url.username || url.password ||
      url.hostname !== "example.com" || url.port !== "") return null;
  return url.href;
 } catch {return null;}
}
export function instant(value: unknown): number | null {
 if (typeof value !== "string") return null;
 const parts = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.\d{1,3})?(Z|[+-]\d{2}:\d{2})$/.exec(value);
 if (!parts) return null;
 const [year,month,day,hour,minute,second] = parts.slice(1,7).map(Number);
 if (year < 2000 || year > 2100 || month < 1 || month > 12 || day < 1 ||
 day > new Date(Date.UTC(year,month,0)).getUTCDate() || hour > 23 || minute > 59 || second > 59) return null;
 const timestamp = Date.parse(value);
 return Number.isFinite(timestamp) ? timestamp : null;
}
function campaign(value: unknown): value is Campaign {
 if (!object(value) || !object(value.sponsor)) return false;
 const sponsor = value.sponsor;
 return typeof value.id === "string" && /^[A-Za-z0-9_-]{1,80}$/.test(value.id) &&
 typeof value.sponsorId === "string" && /^[A-Za-z0-9_-]{1,80}$/.test(value.sponsorId) &&
 ["draft","approved","paused"].includes(value.status as string) &&
 ["property_detail","listing_sidebar"].includes(value.placement as string) &&
 instant(value.startAt) !== null && instant(value.endAt) !== null &&
 validZip(value.primaryZip) && Array.isArray(value.coverageZips) && value.coverageZips.length <= 50 &&
 value.coverageZips.every(validZip) && new Set(value.coverageZips).size === value.coverageZips.length &&
 typeof value.priority === "number" && Number.isInteger(value.priority) && value.priority >= 0 && value.priority <= 100 &&
 typeof sponsor.active === "boolean" && typeof sponsor.name === "string" && sponsor.name.trim().length >= 2 && sponsor.name.length <= 120 &&
 typeof sponsor.description === "string" && sponsor.description.trim().length >= 10 && sponsor.description.length <= 1000 &&
 safeDestination(sponsor.href) !== null;
}
export function selectSponsor(context: unknown, candidates: unknown): Selection | null {
 if (!object(context) || Object.keys(context).sort().join(",") !== "now,placement,zip" ||
 !validZip(context.zip) || context.placement !== "property_detail" ||
 typeof context.now !== "number" || !Number.isFinite(context.now) ||
 !Number.isSafeInteger(context.now) || Math.abs(context.now) > 8640000000000000 ||
 !Array.isArray(candidates) || candidates.length > 100) return null;
 const seen = new Set<string>();
 // Ambiguous IDs fail the entire set closed; array order cannot choose a shadow record.
 for (const candidate of candidates) {
  if (object(candidate) && typeof candidate.id === "string") {
   if (seen.has(candidate.id)) return null;
   seen.add(candidate.id);
  }
 }
 let best: Campaign | null = null;
 for (const value of candidates) {
  if (!campaign(value) || value.status !== "approved" || value.sponsor.active !== true ||
   value.placement !== context.placement) continue;
  const start = instant(value.startAt)!, end = instant(value.endAt)!;
  if (start >= end || context.now < start || context.now >= end ||
   (value.primaryZip !== context.zip && !value.coverageZips.includes(context.zip))) continue;
  if (!best || value.priority > best.priority || (value.priority === best.priority && value.id < best.id)) best = value;
 }
 if (!best) return null;
 // Explicit DTO prevents extra/internal input fields from reaching the UI.
 return {campaignId:best.id,sponsorId:best.sponsorId,name:best.sponsor.name,
 description:best.sponsor.description,href:safeDestination(best.sponsor.href)!,
 match:best.primaryZip === context.zip ? "exact" : "coverage"};
}
