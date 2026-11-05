const { chromium } = require('playwright');
const fs = require('fs');
const S = '/tmp/claude-0/-home-user/f09fb3ab-2885-50a2-8f1d-5e20e0281668/scratchpad/shots/';
const BASE = 'http://127.0.0.1:5173';
const VIEWS = ["lage","assistent","entscheidungen","gfcockpit","berichte","koord","todosall","ziele","ueberwachung","cockpit","monat","finanzen","rentab","statzuord","statkosten","defizit","plan","quartal","bilanz","postfach","datencenter","ln","notation","material","matverfolgung","fuel","wa","unbest","durchfuehrung","msgs","antr","abwesenheiten","todos","unterkunft","fahrgemeinschaft","fzliste","fzzuord","fzprotokoll","fzpostfach","fzfuehrerschein","fzadac","fzwartung","fzereignis","fzfahrten","fzversicherung","fzkosten","dokumente","schulungen","urlaubverw","bestaetigungen","kosten","psakleidung","medizinisch","lohnauto","lohn","lohnmonat","loehne","speicher","stamm","projekte","qmcockpit","abweichungen","auditmappe","dokumentation","verlauf","diagnose","konto","showroom"];
const FULL = new Set(["lage","plan","cockpit","gfcockpit","koord","lohnauto","lohnmonat","material","ln","msgs","stamm","fuel","unterkunft","fzliste","dokumente","rentab","datencenter","postfach","entscheidungen","assistent","todos","quartal","bilanz","wa","unbest"]);
const PROFILE = [["master","Administrator"],["chefin","Geschäftsführung"],["teamleiter","Teamleiter"],["einsatzleiter","Einsatzleitung"],["unterkunft","Unterkunft"],["fahrgemeinschaft","Fahrgemeinschaft"],["lohn","Lohnbuchhaltung"],["verwaltung","Verwaltung"],["lnb","LN-Management"],["statistiker","Statistiker"],["projektmanager","Projektmanager"],["kraftstoff","Kraftstoff"],["fuhrpark","Fuhrpark"],["material","Materialwirtschaft"],["qm","Qualitätsmanagement"]];
const log = (...a) => { console.log(...a); };
const meta = { desktop: {}, phone: {}, profile: {}, profileNav: {}, ma: {} };

async function enter(page, label) {
  await page.goto(BASE + '/?dev=dispo', { waitUntil: 'networkidle', timeout: 90000 });
  await page.waitForTimeout(1200);
  const tiles = page.locator('button.pw-tile', { hasText: label });
  if (await tiles.count()) { await tiles.first().click(); await page.waitForTimeout(3000); }
}
async function gotoView(page, v) {
  const ok = await page.evaluate((id) => { const el = document.querySelector('.side [data-view="' + id + '"]'); if (!el) return false; el.click(); return true; }, v);
  await page.waitForTimeout(1800);
  try { await page.waitForLoadState('networkidle', { timeout: 8000 }); } catch {}
  await page.waitForTimeout(400);
  // close drawer if open (phone)
  await page.evaluate(() => { const o = document.querySelector('.side-schleier'); if (o) o.click(); });
  await page.waitForTimeout(250);
  return ok;
}
async function snap(page, name, full=false) {
  await page.screenshot({ path: S + name + '.png', fullPage: full });
}
async function pageMeta(page) {
  return page.evaluate(() => ({ title: document.querySelector('.mainbar-t')?.innerText || '', h: document.documentElement.scrollHeight, w: document.documentElement.scrollWidth, url: location.pathname,
    secs: [...document.querySelectorAll('.sec-t,.sec-n')].map(e => e.innerText.trim()).filter(Boolean).slice(0, 14),
    tabs: [...document.querySelectorAll('.seg button,.seg2 button,.tabbar button')].map(e => e.innerText.trim()).filter(Boolean).slice(0, 20) }));
}
async function toggleDark(page) {
  await page.evaluate(() => { const b = [...document.querySelectorAll('.side .ui-ic')].find(x => (x.getAttribute('title')||'').includes('Hell')); b && b.click(); });
  await page.waitForTimeout(600);
}

(async () => {
  const browser = await chromium.launch();
  // ---- DESKTOP ----
  {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'de-DE', timezoneId: 'Europe/Berlin' });
    const page = await ctx.newPage();
    page.on('pageerror', e => log('PAGEERROR', e.message.slice(0, 120)));
    await enter(page, 'Administrator');
    for (const v of VIEWS) {
      const ok = await gotoView(page, v);
      meta.desktop[v] = { ok, ...(await pageMeta(page)) };
      await snap(page, 'd-' + v);
      if (FULL.has(v)) { try { await snap(page, 'df-' + v, true); } catch (e) { log('full fail', v, e.message.slice(0,80)); } }
      log('desktop', v, ok, meta.desktop[v].h);
    }
    // dark subset
    await gotoView(page, 'lage'); await toggleDark(page);
    for (const v of ["lage","plan","koord","lohnmonat","msgs","ln","material","fuel","stamm","cockpit","dokumente","fzliste"]) { await gotoView(page, v); await snap(page, 'dk-' + v); log('dark', v); }
    await toggleDark(page);
    // profiles: landing screen + visible nav
    for (const [drole, label] of PROFILE) {
      await enter(page, label);
      meta.profile[drole] = await pageMeta(page);
      meta.profileNav[drole] = await page.evaluate(() => [...document.querySelectorAll('.side-nav [data-view]')].filter(e => e.offsetParent !== null || getComputedStyle(e).display !== 'none').map(e => e.getAttribute('data-view') + '|' + e.innerText.replace(/\n/g, ' ').trim().slice(0, 30)));
      await snap(page, 'p-' + drole);
      try { await snap(page, 'pf-' + drole, true); } catch {}
      log('profile', drole, meta.profile[drole].title);
    }
    await ctx.close();
  }
  // ---- PHONE (Dispo) ----
  {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, locale: 'de-DE', timezoneId: 'Europe/Berlin' });
    const page = await ctx.newPage();
    await enter(page, 'Administrator');
    for (const v of VIEWS) {
      const ok = await gotoView(page, v);
      meta.phone[v] = { ok, ...(await pageMeta(page)) };
      await snap(page, 'm-' + v);
      if (FULL.has(v)) { try { await snap(page, 'mf-' + v, true); } catch {} }
      log('phone', v, ok, meta.phone[v].h);
    }
    // drawer open
    await gotoView(page, 'lage');
    await page.evaluate(() => document.querySelector('.burger')?.click()); await page.waitForTimeout(700);
    await snap(page, 'm-drawer');
    await page.evaluate(() => document.querySelector('.side-close')?.click()); await page.waitForTimeout(300);
    // dark subset
    await page.evaluate(() => document.querySelector('.burger')?.click()); await page.waitForTimeout(500);
    await toggleDark(page);
    await page.evaluate(() => document.querySelector('.side-close')?.click()); await page.waitForTimeout(300);
    for (const v of ["lage","plan","msgs","lohnmonat","ln"]) { await gotoView(page, v); await snap(page, 'mk-' + v); }
    await ctx.close();
  }
  // ---- MA app ----
  for (const [name, vp, dsf] of [["ma", { width: 390, height: 844 }, 2], ["mad", { width: 1440, height: 900 }, 1]]) {
    const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: dsf, isMobile: name === 'ma', hasTouch: name === 'ma', locale: 'de-DE', timezoneId: 'Europe/Berlin' });
    const page = await ctx.newPage();
    await page.goto(BASE + '/?dev=ma&mid=fabian-nack', { waitUntil: 'networkidle', timeout: 90000 });
    await page.waitForTimeout(3500);
    for (const t of ["heute","plan","stunden","chat","material","antr","profil"]) {
      await page.evaluate((id) => { const el = document.querySelector('[data-anker="ma-tab-' + id + '"]') || [...document.querySelectorAll('.tabbar button')].find(b => b.textContent.trim().toLowerCase().startsWith(id === 'antr' ? 'antr' : id)); el && el.click(); }, t);
      await page.waitForTimeout(1800);
      meta.ma[name + '-' + t] = await page.evaluate(() => ({ h: document.documentElement.scrollHeight, w: document.documentElement.scrollWidth }));
      await snap(page, name + '-' + t);
      try { await snap(page, name + 'f-' + t, true); } catch {}
      log(name, t, meta.ma[name + '-' + t].h);
    }
    if (name === 'ma') {
      await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find(x => (x.getAttribute('title')||'').includes('Hell')); b && b.click(); }); await page.waitForTimeout(600);
      for (const t of ["heute","plan"]) { await page.evaluate((id) => document.querySelector('[data-anker="ma-tab-' + id + '"]')?.click(), t); await page.waitForTimeout(1500); await snap(page, 'mak-' + t); }
    }
    await ctx.close();
  }
  fs.writeFileSync(S + 'meta.json', JSON.stringify(meta, null, 1));
  await browser.close();
  log('DONE');
})().catch(e => { console.error('ERR', e); process.exit(1); });
