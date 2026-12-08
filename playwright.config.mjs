import {defineConfig} from "@playwright/test";
export default defineConfig({
 testDir:"./tests/e2e",fullyParallel:false,workers:1,retries:0,timeout:60000,
 expect:{timeout:15000},forbidOnly:Boolean(process.env.CI),
 reporter:[["list"],["json",{outputFile:"docs/evidence/lab8/browser-tests.json"}]],
 outputDir:"test-results/lab8",
 use:{baseURL:"http://127.0.0.1:3107",browserName:"chromium",headless:true,
  viewport:{width:1280,height:900},trace:"retain-on-failure",screenshot:"only-on-failure"},
});
