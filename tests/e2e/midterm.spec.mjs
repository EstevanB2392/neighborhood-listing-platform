import {test,expect} from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import {spawnSync} from "node:child_process";
import {client,localConfig,ensure} from "../../scripts/lab5-local.mjs";
import {demoPropertyIds as props,demoCampaignIds as campaigns} from "../../src/lib/lab6-fixture.ts";
const admin=client(localConfig().service);
// One worker runs independent cases sequentially; failures do not skip later evidence.
async function ready(page){
 await page.goto("/midterm");
 await expect(page.getByRole("status").filter({hasText:"3 properties found."})).toBeVisible();
 await expect(page.getByText("Loading local partner…",{exact:true})).toHaveCount(0);
}
test("happy path: approved properties, exact/coverage/fallback, filters, favorite and details",async({page})=>{
 await ready(page);
 await expect(page.locator("article")).toHaveCount(3);
 await expect(page.getByText("Sponsored",{exact:true})).toHaveCount(2);
 await expect(page.getByRole("complementary",{name:"Community message"})).toHaveCount(1);
 const favorite=page.getByRole("button",{name:"Favorite 100 Fictional Echo Way",exact:true});
 await favorite.click();await expect(favorite).toHaveAttribute("aria-pressed","true");
 await page.locator("summary").first().click();
 await expect(page.locator("details").first()).toHaveAttribute("open","");
 await page.getByLabel("City",{exact:true}).selectOption("Pasadena");
 await page.getByRole("button",{name:"Apply filters",exact:true}).click();
 await expect(page.locator("article")).toHaveCount(1);
 await expect(page.getByRole("heading",{name:"300 Fictional Arroyo Way",exact:true})).toBeVisible();
});
test("failure: no-results filter shows an empty state and no paid placements",async({page})=>{
 await ready(page);await page.getByLabel("Maximum price (USD)",{exact:true}).fill("1");
 await page.getByRole("button",{name:"Apply filters",exact:true}).click();
 await expect(page.getByText("No properties match.",{exact:false})).toBeVisible();
 await expect(page.locator("article")).toHaveCount(0);await expect(page.getByText("Sponsored",{exact:true})).toHaveCount(0);
 await expect(page.getByRole("complementary",{name:"Community message"})).toBeVisible();
});
test("failure: bad filter is rejected with focus and no application crash",async({page})=>{
 await ready(page);const field=page.getByLabel("Maximum price (USD)",{exact:true});await field.fill("-1");
 await page.getByRole("button",{name:"Apply filters",exact:true}).click();
 await expect(page.getByRole("main").getByRole("alert")).toContainText("greater than zero");await expect(field).toBeFocused();
 await expect(page.locator("article")).toHaveCount(3);
});
test("failure: real local REST outage shows safe timeout and recovers on retry",async({page,request})=>{
 try{
  const stopped=spawnSync("docker",["stop","supabase_rest_cis3610-lab5"],{encoding:"utf8"});
  expect(stopped.status).toBe(0);
  await page.goto("/midterm");
  await expect(page.getByRole("main").getByRole("alert")).toHaveText("Listings are temporarily unavailable. Please try again.",{timeout:20000});
  await expect(page.locator("body")).not.toContainText("internal_review_notes");
 }finally{
  const started=spawnSync("docker",["start","supabase_rest_cis3610-lab5"],{encoding:"utf8"});
  expect(started.status).toBe(0);
 }
 await expect.poll(async()=>{
  try{return (await request.get("/api/lab5/listings",{timeout:2000})).status();}catch{return 0;}
 },{timeout:30000}).toBe(200);
 await page.getByRole("button",{name:"Try again",exact:true}).click();
 await expect(page.locator("article")).toHaveCount(3);
});
test("failure: expired sponsors produce house messages and stale clicks return 410",async({page,request})=>{
 try{
  ensure(await admin.from("sponsor_campaigns").update({end_at:"2021-01-01T00:00:00Z"}).in("id",campaigns.slice(0,2)));
  await ready(page);await expect(page.getByText("Sponsored",{exact:true})).toHaveCount(0);
  await expect(page.getByRole("complementary",{name:"Community message"})).toHaveCount(3);
  const r=await request.get(`/api/lab6/click?propertyId=${props[0]}&campaignId=${campaigns[0]}`,{maxRedirects:0});
  expect(r.status()).toBe(410);
 }finally{ensure(await admin.from("sponsor_campaigns").update({end_at:"2099-01-01T00:00:00Z"}).in("id",campaigns.slice(0,2)));}
});
test("failure: broken image has an accessible fallback without removing listing content",async({page})=>{
 await page.route("**/midterm-house.svg",route=>route.abort());await ready(page);
 await expect(page.getByRole("img",{name:"Property illustration unavailable",exact:true})).toHaveCount(3);
 await expect(page.getByRole("heading",{name:"100 Fictional Echo Way",exact:true})).toBeVisible();
});
test("failure: malformed listing response is rejected instead of rendering untrusted fields",async({page})=>{
 await page.route("**/api/lab5/listings",route=>route.fulfill({status:200,contentType:"application/json",body:JSON.stringify({listings:[{owner_id:"DO_NOT_RENDER"}]})}));
 await page.goto("/midterm");await expect(page.getByRole("main").getByRole("alert")).toContainText("temporarily unavailable");
 await expect(page.locator("body")).not.toContainText("DO_NOT_RENDER");
});
test("keyboard sponsor navigation reaches only the stored approved destination",async({page})=>{
 await ready(page);
 // Stub only the external site's content, not the application's redirect decision.
 await page.route("https://example.com/**",route=>route.fulfill({contentType:"text/html",body:"<h1>External destination test stub</h1>"}));
 const link=page.getByRole("link",{name:"Visit Fictional Neighborhood Market",exact:true}).first();
 await link.focus();await page.keyboard.press("Enter");await expect(page).toHaveURL("https://example.com/sponsors/lab6-1");
});
for(const width of [375,768,1280])test(`responsive layout at ${width}px has no horizontal overflow`,async({page})=>{
 await page.setViewportSize({width,height:900});await ready(page);
 const dimensions=await page.evaluate(()=>({viewport:window.innerWidth,content:document.documentElement.scrollWidth}));
 expect(dimensions.content).toBeLessThanOrEqual(dimensions.viewport);
 await expect(page.getByRole("button",{name:"Apply filters",exact:true})).toBeVisible();
});
test("automated accessibility scan and keyboard skip navigation",async({page},info)=>{
 await ready(page);
 const report=await new AxeBuilder({page}).withTags(["wcag2a","wcag2aa","wcag21a","wcag21aa"]).analyze();
 await info.attach("axe-results",{body:JSON.stringify(report,null,2),contentType:"application/json"});
 expect(report.violations).toEqual([]);
 await page.goto("/midterm");await page.keyboard.press("Tab");
 await expect(page.getByRole("link",{name:"Skip to listings",exact:true})).toBeFocused();
 await page.keyboard.press("Enter");await expect(page.locator("#midterm-content")).toBeFocused();
});
test("visible impressions contain only allowed IDs and do not repeat on scroll-back",async({page})=>{
 await page.setViewportSize({width:375,height:600});const events=[];
 page.on("response",response=>{
  if(new URL(response.url()).pathname==="/api/lab6/impressions" && response.status()===204)
   events.push(response.request().postDataJSON());
 });
 await ready(page);
 const placements=page.locator('aside[aria-labelledby^="partner-"]');
 await placements.first().scrollIntoViewIfNeeded();
 await expect.poll(()=>events.filter(e=>e.propertyId===props[0]).length).toBe(1);
 await placements.nth(1).scrollIntoViewIfNeeded();
 await expect.poll(()=>events.filter(e=>e.propertyId===props[1]).length).toBe(1);
 await placements.first().scrollIntoViewIfNeeded();
 await page.waitForTimeout(900); // Observe a second dwell window, not a load synchronization.
 expect(events.filter(e=>e.propertyId===props[0])).toHaveLength(1);
 for(const event of events)expect(Object.keys(event).sort()).toEqual(["campaignId","propertyId"]);
});
