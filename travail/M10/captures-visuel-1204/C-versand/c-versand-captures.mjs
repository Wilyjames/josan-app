// M40-P8 (06.12) — porte visuelle de ln:versand_text_1204 et ln:versand_spur_1204 (demande de M3, 00:33Z).
// Lancer depuis la racine de C : node <ce fichier> --dist <dossier> --bilder <dossier>
// Monde : harnais du circuit Offenbach (PGlite, toutes les migrations ; double PostgREST ; réseau bloqué hors 127.0.0.1).
// DONNÉES INVENTÉES SEULEMENT : projets du banc, adresses en example.com (RFC 2606), Message-ID de démonstration.
import fs from "node:fs";
import path from "node:path";
const WURZEL = process.cwd();
const H = path.join(WURZEL, "src/__tests__/offenbach-circuit-1204");
const { weltStarten, bauen, PROJEKTE, projektId, SCHLUESSEL_PROD } = await import(path.join(H, "offenbach-circuit-1204-browser-welt.mjs"));
const arg = (n) => { const i = process.argv.indexOf("--" + n); return i > 0 ? process.argv[i + 1] : null; };
const DIST = path.resolve(arg("dist")); const BILDER = path.resolve(arg("bilder"));
fs.mkdirSync(BILDER, { recursive: true });
bauen(DIST, WURZEL);
const warten = (ms) => new Promise((r) => setTimeout(r, ms));
const w = await weltStarten({ dist: DIST, schluessel: SCHLUESSEL_PROD });
// captures pour une personne : deviceScaleFactor 2
const neu0 = w.browser.newContext.bind(w.browser);
w.browser.newContext = (o = {}) => neu0({ ...o, deviceScaleFactor: 2 });
const F = PROJEKTE.find((p) => p.buchstabe === "F"); const KEY = projektId(F.pnr);
const ABS = "ln-versand@example.com";
await w.sqlLesen("insert into public.ln_mail_absender (adresse, testmail_status, testmail_am) values ($1, 'ok', now() - interval '3 days')", [ABS]);
await w.sqlLesen(`insert into public.ln_mail_einstellungen (projekt_key, aktiv, zustaendig, an, cc) values ($1, true, $2, $3, $4)
  on conflict (projekt_key) do update set aktiv = true, zustaendig = excluded.zustaendig, an = excluded.an, cc = excluded.cc`,
  [KEY, ABS, ["bauueberwacher@example.com"], ["projektbuero@example.com"]]);
const V = [
  { art: "termin", grund: null, status: "gesendet", imid: "<demo-ln-0001@example.com>", fehler: null, tage: 7, inhalt: "demo-1" },
  { art: "erneut", grund: "Korrektur der Mengen (Demo)", status: "gesendet", imid: "<AAMkADemoLangeMessageIdOhneLeerzeichen0123456789abcdefghijklmnopqrstuvwxyz@example.com>", fehler: null, tage: 6, inhalt: "demo-2" },
  { art: "manuell", grund: null, status: "fehler", imid: null, fehler: "graph_403", tage: 1, inhalt: "demo-3" },
];
for (const v of V) {
  await w.sqlLesen(`insert into public.ln_mail_versand (projekt_key, periode_schluessel, periode_von, periode_bis, inhalt_schluessel, art, grund, absender,
      empfaenger_anzahl, status, internet_message_id, fehler, angelegt_am, gesendet_am)
    values ($1, '2026-W48', date '2026-11-23', date '2026-11-29', $2, $3, $4, $5, 2, $6, $7, $8, now() - make_interval(days => $9),
      case when $6 = 'gesendet' then now() - make_interval(days => $9) else null end)`,
    [KEY, v.inhalt, v.art, v.grund, ABS, v.status, v.imid, v.fehler, v.tage]);
}
const ZUSTAND = { aus: { "ln:versand_text_1204": null, "ln:versand_spur_1204": null }, an: { "ln:versand_text_1204": "an", "ln:versand_spur_1204": "an" } };
async function schalter(z) {
  for (const [k, wert] of Object.entries(ZUSTAND[z])) {
    if (wert == null) await w.sqlLesen("update public.app_config set value = value - $1 where key = 'read_from'", [k]);
    else await w.sqlLesen("update public.app_config set value = value || $1::jsonb where key = 'read_from'", [JSON.stringify({ [k]: wert })]);
  }
  return (await w.sqlLesen("select value->>'ln:versand_text_1204' t, value->>'ln:versand_spur_1204' s from public.app_config where key = 'read_from'"))[0];
}
const klick = (page, sel) => page.evaluate((s) => { const e = document.querySelector(s); if (!e) return false; e.scrollIntoView({ block: "center" }); e.click(); return true; }, sel);
const klickText = (page, text, tags, wurzel = "body") => page.evaluate(({ text, tags, wurzel }) => {
  const r0 = document.querySelector(wurzel) || document.body; const t = (e) => (e.innerText || "").replace(/\s+/g, " ").trim();
  const el = [...r0.querySelectorAll(tags)].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; }).find((e) => t(e) === text || t(e).includes(text));
  if (el) { el.scrollIntoView({ block: "center" }); el.click(); return true; } return false; }, { text, tags, wurzel });
const sichtbar = (page, sel) => page.evaluate((s) => { const e = document.querySelector(s); if (!e) return false; const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; }, sel);
const ERG = [];
for (const z of ["aus", "an"]) {
  const cfg = await schalter(z);
  for (const breite of [390, 1280]) for (const dunkel of [false, true]) {
    const name = `c-versand-${z}-${breite}-${dunkel ? "dunkel" : "hell"}`;
    const e = { name, zustand: z, read_from: cfg, breite, dunkel };
    let s = null;
    try {
      s = await w.anmelden("chefin", { breite, hoehe: breite <= 500 ? 844 : 900, dunkel });
      const sel = '[data-anker="menue-eintrag-projekte"]';
      for (let i = 0; i < 40 && !(await s.page.$(sel)); i++) await warten(500);
      await klick(s.page, sel); await warten(2500);
      if (await s.page.$('[data-anker="projekte.zurueck"]')) { await klick(s.page, '[data-anker="projekte.zurueck"]'); await warten(1000); }
      for (let i = 0; i < 6 && !(await sichtbar(s.page, '[data-anker="ln-versand"]')); i++) { await klickText(s.page, "LN-Versand (E-Mail)", "button,[role=button],[role=tab],a,summary"); await warten(2000); }
      if (!(await sichtbar(s.page, '[data-anker="ln-versand"]'))) throw new Error("écran LN-Versand introuvable");
      // Geltungsbereich = projet F (JosanWahl)
      await s.page.evaluate(() => { const b = document.querySelector('.jw-knopf[aria-label="Geltungsbereich"]') || document.querySelector('[data-anker="ln-versand"] .jw-knopf'); if (b) { b.scrollIntoView({ block: "center" }); b.click(); } });
      await warten(400);
      e.scope = await s.page.evaluate((k) => { const o = [...document.querySelectorAll("[role=option]")].find((x) => x.getAttribute("data-wert") === k); if (!o) return false; o.click(); return true; }, KEY);
      await warten(1500);
      await klickText(s.page, "Verlauf", "[role=tab]", '[data-anker="ln-versand"]'); await warten(2000);
      if (dunkel) { await s.page.evaluate(() => document.documentElement.setAttribute("data-theme", "dark")); await warten(500); }
      await s.page.evaluate(() => { const v = document.querySelector('[data-anker="ln-versand"]'); if (v) v.scrollIntoView({ block: "start" }); });
      await warten(500);
      e.relevé = await s.page.evaluate(() => {
        const vw = document.documentElement.clientWidth;
        const karte = document.querySelector('[data-anker="ln-versand"]');
        const raus = karte ? [...karte.querySelectorAll("*")].filter((x) => { const r = x.getBoundingClientRect(); return r.width > 0 && (r.right > vw + 1 || r.left < -1); })
          .map((x) => `${x.tagName.toLowerCase()}.${(x.className || "").toString().split(" ")[0]} ${Math.round(x.getBoundingClientRect().right)}`).slice(0, 8) : ["karte absente"];
        const innen = karte ? [...karte.querySelectorAll("*")].filter((x) => { const cs = getComputedStyle(x); return x.scrollWidth > x.clientWidth + 1 && !/auto|scroll|hidden/.test(cs.overflowX) && x.clientWidth > 0; })
          .map((x) => `${x.tagName.toLowerCase()}.${(x.className || "").toString().split(" ")[0]}`).slice(0, 8) : [];
        const t = (s) => [...document.querySelectorAll(s)].map((x) => (x.innerText || "").replace(/\s+/g, " ").trim());
        return { overflowSeite: document.documentElement.scrollWidth - vw, elementeHorsEcran: raus, debordementInterne: innen,
          textfeld: t('[data-anker="ln-versand.text-dieser-versand"]'), spur: t('[data-anker="ln-versand.spur"]'),
          zeilen: t('[data-anker="ln-versand.verlauf"]').length, theme: document.documentElement.getAttribute("data-theme") || "hell" };
      });
      const karte = await s.page.$('[data-anker="ln-versand"]');
      await karte.screenshot({ path: path.join(BILDER, name + "-karte.png") });   // la carte LN-Versand entière (élément)
      await s.page.evaluate(() => { const v = document.querySelector('[data-anker="ln-versand"] [role=tablist]') || document.querySelector('[data-anker="ln-versand"]'); v.scrollIntoView({ block: "start" }); window.scrollBy(0, -80); });
      await warten(400);
      await s.page.screenshot({ path: path.join(BILDER, name + "-ecran.png"), fullPage: false });   // l'écran tel que vu (fenêtre)
      e.pageerrors = s.konsole.filter((x) => x.startsWith("pageerror")); e.konsoleFehler = s.konsole.filter((x) => !x.startsWith("pageerror") && !x.startsWith("[planFolger]")).slice(0, 6);
      e.netzFremd = s.fremd.length;
    } catch (err) { e.fehler = String((err && err.message) || err).slice(0, 300); if (s) { try { await s.page.screenshot({ path: path.join(BILDER, name + "-FEHLER.png"), fullPage: true }); } catch {} } }
    if (s) await s.ctx.close();
    ERG.push(e); console.log(JSON.stringify(e));
  }
}
fs.writeFileSync(path.join(BILDER, "releve.json"), JSON.stringify(ERG, null, 1));
await w.schliessen();
console.log("FINI");
