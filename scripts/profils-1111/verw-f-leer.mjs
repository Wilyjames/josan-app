#!/usr/bin/env node
// M2.p-verw-f — FORMULAIRE VIDE : pour chaque écran du rôle (et chaque onglet interne), ouvre chaque bouton
// « + … / … hinzufügen / … erfassen / Neu… », puis presse le bouton d'enregistrement SANS RIEN SAISIR.
// Relève : bouton grisé ? message ? écriture partie (POST/PATCH hors lectures rpc) ? Le monde est un banc local.
//   node verw-f-leer.mjs <rolle> <breite> <sortie.json> [view,view…]
import fs from "node:fs";
import { sitzung, ruhe } from "./verw-f-lib.mjs";
const [rolle, breite, sortie, nur] = process.argv.slice(2);
const s = await sitzung(rolle, Number(breite));
const { page, reqs } = s;
const warte = async (ms = 450) => { await page.waitForTimeout(ms); await ruhe(page, reqs, 4000, 600); };
const LESEN = /rpc\/(app_state_eigen|app_state_schreibbar|verlauf_anhaengen|.*lesen)/;
const OEFFNEN = /^(\+|＋)\s*\S|hinzufügen$|erfassen$|^Neue?[rs]?\s/;
const SPEICHERN = /^(✓\s*)?(Speichern|.*\sspeichern|Anlegen|Hinzufügen|Erfassen|Übernehmen|Senden|Eintragen)$/;
let views = await page.evaluate(() => [...new Set([...document.querySelectorAll("nav.side-nav [data-view]")].map((e) => e.getAttribute("data-view")))]);
if (nur) views = views.filter((v) => nur.split(",").includes(v));
const sichtbareKnoepfe = (re) => page.evaluate((src) => { const re = new RegExp(src); return [...document.querySelectorAll("main button")].filter((b) => b.getBoundingClientRect().width > 0 && re.test(b.innerText.trim().replace(/\s+/g, " "))).map((b) => b.innerText.trim().replace(/\s+/g, " ")); }, re.source);
const klick = (txt) => page.evaluate((txt) => { const b = [...document.querySelectorAll("main button")].find((b) => b.getBoundingClientRect().width > 0 && b.innerText.trim().replace(/\s+/g, " ") === txt); if (!b) return "fehlt"; if (b.disabled) return "grau"; b.click(); return "ok"; }, txt);
const toasts = () => page.evaluate(() => [...document.querySelectorAll(".toast, [role=alert], .hint.rot, [aria-invalid=true]")].map((e) => (e.innerText || e.getAttribute("aria-label") || e.tagName).trim()).filter(Boolean).slice(-3));
const funde = [];
const geheZu = async (v, tab) => {
  await page.evaluate((v) => document.querySelector(`nav.side-nav [data-view="${v}"]`).click(), v); await warte(700);
  if (tab) await page.evaluate((tab) => { const b = [...document.querySelectorAll("main [role=tab], main .tabs button, main .seg button, main .subtabs button, main .pill-tabs button")].find((x) => (x.innerText || "").trim().split("\n")[0] === tab); if (b) b.click(); }, tab), await warte(600);
};
for (const v of views) {
  await geheZu(v);
  const tabs = await page.evaluate(() => [...new Set([...document.querySelectorAll("main [role=tab], main .tabs button, main .seg button, main .subtabs button, main .pill-tabs button")].map((b) => (b.innerText || "").trim().split("\n")[0]).filter(Boolean))].slice(0, 14));
  for (const tab of [null, ...tabs]) {
    await geheZu(v, tab);
    const oeffner = (await sichtbareKnoepfe(OEFFNEN)).filter((t) => !/Nebenkosten|Position|Zeile/.test(t)).slice(0, 4);
    for (const o of oeffner) {
      await geheZu(v, tab);
      const vor = new Set(await sichtbareKnoepfe(SPEICHERN));
      const k = await klick(o); if (k !== "ok") { funde.push({ wo: `${v}${tab ? " › " + tab : ""}`, oeffner: o, zustand: k }); continue; }
      await warte(600);
      // dialogue ouvert par le bouton ?
      const dlg = await page.evaluate(() => { const d = [...document.querySelectorAll("[role=dialog]")].pop(); return d ? d.innerText.slice(0, 120).replace(/\n+/g, " | ") : ""; });
      const neu = (await sichtbareKnoepfe(SPEICHERN)).filter((t) => !vor.has(t));
      const ziel = neu[0] || [...vor][0];
      const e = { wo: `${v}${tab ? " › " + tab : ""}`, oeffner: o, dialog: dlg, speichern: ziel || null };
      if (ziel) {
        const r0 = reqs.length;
        e.knopf = await klick(ziel); await warte(900);
        e.schreib = reqs.slice(r0).filter((r) => r.m !== "GET" && !LESEN.test(r.p)).map((r) => `${r.st} ${r.m} ${r.p.slice(0, 60)}`).slice(0, 4);
        e.meldung = await toasts();
        e.dialogDanach = await page.evaluate(() => { const d = [...document.querySelectorAll("[role=dialog]")].pop(); return d ? d.innerText.slice(0, 160).replace(/\n+/g, " | ") : ""; });
      }
      funde.push(e);
      console.log(JSON.stringify(e));
      // fermer un dialogue resté ouvert
      await page.keyboard.press("Escape").catch(() => {}); await page.waitForTimeout(200);
      const abbr = page.locator("[role=dialog] button", { hasText: /Abbrechen|Schließen|Korrigieren/ }); if (await abbr.count()) await abbr.last().click().catch(() => {});
    }
  }
}
fs.writeFileSync(sortie, JSON.stringify({ rolle, breite: Number(breite), wann: new Date().toISOString(), funde, konsole: [...new Set(s.konsole)].slice(0, 8), fehler: s.fehler.slice(0, 5) }, null, 1));
await s.zu();
