// ============================================================
//  C2-CSS-PAGES-V2 (compte 2, 21.12.2026) — la SCÈNE et les MESURES des bancs Chromium de seiten1221.js (css:v2_<pages>_1221),
//  aussi l'outil du relevé docs/plan-1217/compte2/CSS-PAGES-V2-1221.md. Les VRAIS hôtes V2 (Lage, Dossier, Wochenplan, Ziele,
//  Szenarien + Krise, Vergleich, Selbst, Pilot, Terrain · MA, Ausführung, Ergebnis, Stadt) sur la copie : DONNÉES INVENTÉES
//  (concept:v2_echte_daten_1217 éteinte : rien n'est lu), profil chefin. Aucun nom de personne, aucun montant de paie.
//  window.__zeigen(szene, drole, karte) ; MESSEN(wurzel) rend les défauts mesurés (pixels CSS, mesure seulement).
//  karteFuer(extra) : toutes les clés V2 des fiches docs/schalter (hors clés _1221 et données réelles), plus la Lage et
//  « Heute zuerst » refaites, plus `extra`.
// ============================================================
import { execSync } from "node:child_process";
import path from "node:path";

export function karteFuer(extra = {}) {
  const fichen = execSync("git ls-files docs/schalter", { encoding: "utf8" }).split("\n").filter(Boolean).map((f) => path.basename(f, ".md"));
  const k = {};
  for (const n of fichen) {
    const m = n.match(/^(concept|zwilling|fix|perf|hotfix|ma|css|josan)-(.+)$/); if (!m) continue;
    const s = `${m[1]}:${m[2].replace(/-/g, "_")}`;
    if (/v2|zwilling|ein_zustand|q2_konzept|q1_konzept/.test(s) && !/_1221$/.test(s)) k[s] = "an";
  }
  for (const s of ["css:v2_lage_seite_1221", "css:v2_mz_heute_1221", "fix:v2_lage_kopf_raster_1221", "fix:v2_lage_quellen_doppelt_1221"]) k[s] = "an";
  delete k["concept:v2_echte_daten_1217"];
  return { ...k, ...extra };
}

export const BUEHNE = `
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { _readFromFuerBank } from "src/data/backendFlag.js";
import { schalterLeserSetzen } from "src/lib/schalterKarte.js";
import { akteurLeserSetzen } from "src/lib/akteurKarte.js";
import * as __faulModul from "src/components/FaulerBildschirm.jsx"; import * as __rechteModul from "src/lib/rechte.js"; import * as __sichtModul from "src/lib/fixProfileSicht1216.js"; import { appTorSetzen } from "src/modules/v2/kern/appTor.js"; appTorSetzen({ faul: __faulModul.faul, hatRecht: __rechteModul.hatRecht, meineProfile: __sichtModul.meineProfile });
import * as KW from "src/modules/zwillingRegler/__tests__/hotfix-kette-1213.welt.js";
import * as RW from "src/modules/zwillingRegler/__tests__/hotfix-regler-1213.welt.js";
import { V2LageKopf } from "src/modules/v2/ansicht/V2LageKopf.jsx";
import { V2WochenplanBand } from "src/modules/v2/ansicht/V2WochenplanBand.jsx";
import { V2Vergleich } from "src/modules/v2/ansicht/V2Vergleich.jsx";
import { V2Krise } from "src/modules/v2/ansicht/V2Krise.jsx";
import { V2Selbst } from "src/modules/v2/ansicht/V2Selbst.jsx";
import { V2Dossier } from "src/modules/v2/ansicht/V2Dossier.jsx";
import { V2Steuerung, V2Szenarien } from "src/modules/v2/ansicht/zwilling/V2Zwilling.jsx";
import { V2PilotTor } from "src/modules/v2/ansicht/pilot/pilotHost.jsx";
import { v2TerrainHeld } from "src/modules/v2/ansicht/terrain/V2TerrainMa.jsx";
import { V2Ausfuehrung } from "src/modules/v2/ansicht/ausfuehrung/V2Ausfuehrung.jsx";
import { V2Ergebniskontrolle } from "src/modules/v2/ansicht/ergebnis/V2Ergebniskontrolle.jsx";
import { V2StadtSchicht } from "src/modules/v2/ansicht/stadt/V2StadtSchicht.jsx";
let KARTE = {};
const ZEIT = new Date("2026-12-21T08:00:00Z");
const TABS = [["ziele","Ziele"],["szenarien","Szenarien"],["vergleich","Vergleich"],["autonomie","Autonomie"],["pilot","Pilot"]];
const SZENEN = {
  lage: () => h(V2LageKopf, { daten: RW.leitstand(KW.HEUTE), faelle: [], heute: KW.HEUTE, onGehZu: () => {} }),
  dossier: () => h(V2Dossier, { zu: () => {} }),
  wochenplan: () => h(V2WochenplanBand),
  ziele: () => h(V2Steuerung, { tabs: TABS, zuTab: () => {} }),
  szenarien: () => h("div", null, h(V2Szenarien, { zuTab: () => {} }), h(V2Krise)),
  vergleich: () => h(V2Vergleich, null),
  selbst: () => h(V2Selbst, { nurLesen: false }),
  pilot: () => h(V2PilotTor, { ich: { drole: "chefin" } }),
  terrainMa: () => v2TerrainHeld(h("div", { "data-held": "1" }, "Heute"), { q: { onTab: () => {}, onChat: () => {} }, name: "MA-T", zeit: ZEIT }),
  ausfuehrung: () => h(V2Ausfuehrung, { adresse: "" }),
  ergebnis: () => h(V2Ergebniskontrolle, { onGehZu: () => {} }),
  stadt: () => h(V2StadtSchicht),
};
window.__szenen = Object.keys(SZENEN);
window.__zeigen = (szene, drole, karte) => {
  KARTE = karte;
  _readFromFuerBank(KARTE); schalterLeserSetzen(() => KARTE); akteurLeserSetzen(() => ({ drole }));
  if (window.__root) window.__root.unmount();
  window.__root = createRoot(document.getElementById("wurzel"));
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  window.__root.render(h(QueryClientProvider, { client: qc }, SZENEN[szene](drole)));
};
`;

/** Les mesures, dans la page (évaluées par page.evaluate). */
export const MESSEN = () => {
  const W = document.getElementById("wurzel");
  const sicht = (e) => e.getClientRects().length > 0 && getComputedStyle(e).visibility !== "hidden";
  const kurz = (s) => String(s || "").replace(/\s+/g, " ").trim().slice(0, 60);
  const zerdrueckt = [], gebrochen = [];
  const tw = document.createTreeWalker(W, NodeFilter.SHOW_TEXT);
  for (let n = tw.nextNode(); n; n = tw.nextNode()) {
    if (!n.textContent.trim() || !n.parentElement || !sicht(n.parentElement) || n.parentElement.closest("details:not([open])>:not(summary)")) continue;
    const re = /\S+/g; let m, worte = 0; const zeilen = new Set();
    while ((m = re.exec(n.textContent))) {
      const r = document.createRange(); r.setStart(n, m.index); r.setEnd(n, m.index + m[0].length);
      const rs = [...r.getClientRects()].filter((x) => x.width > 0); if (!rs.length) continue; worte++;
      const tops = new Set(rs.map((x) => Math.round(x.top))); if (tops.size > 1 && m[0].length > 3) gebrochen.push(m[0]);
      tops.forEach((t) => zeilen.add(t));
    }
    if (worte >= 3 && zeilen.size >= worte) zerdrueckt.push(kurz(n.textContent));
    // colonne étroite : bloc dont la largeur < 6 rem avec ≥ 4 lignes
  }
  const eng = [];
  for (const e of W.querySelectorAll("p,span,small,b,td,th,li,div,dd,dt,label,button,a")) {
    if (!sicht(e) || e.closest("details:not([open])>:not(summary)")) continue;
    if ([...e.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim().length > 20)) {
      const r = e.getBoundingClientRect(); const lh = parseFloat(getComputedStyle(e).lineHeight) || parseFloat(getComputedStyle(e).fontSize) * 1.3;
      if (r.width < 110 && r.height / lh >= 4) eng.push(`${kurz(e.textContent)} [${Math.round(r.width)}px × ${Math.round(r.height / lh)} lignes]`);
    }
  }
  const raus = [];
  for (const e of W.querySelectorAll("*")) {
    if (!sicht(e) || e.closest("details:not([open])>:not(summary)")) continue;
    const box = e.parentElement && e.parentElement.closest(".v2e-karte,.v2e,section"); if (!box) continue;
    const a = e.getBoundingClientRect(), b = box.getBoundingClientRect();
    const ov = getComputedStyle(box).overflowX;
    if (a.width && ov === "visible" && (a.right > b.right + 1 || a.left < b.left - 1)) raus.push(`${e.tagName.toLowerCase()}.${kurz(e.className)} « ${kurz(e.textContent).slice(0, 30)} »`);
  }
  const roll = [];
  for (const e of W.querySelectorAll("*")) {
    const s = getComputedStyle(e);
    if (/(auto|scroll)/.test(s.overflowY) && e.scrollHeight > e.clientHeight + 2) roll.push(`Y ${e.tagName.toLowerCase()}.${kurz(e.className)} (${e.clientHeight}/${e.scrollHeight})`);
    if (/(auto|scroll)/.test(s.overflowX) && e.scrollWidth > e.clientWidth + 2) roll.push(`X ${e.tagName.toLowerCase()}.${kurz(e.className)} (${e.clientWidth}/${e.scrollWidth})`);
  }
  const zeilen = {};
  for (const e of W.querySelectorAll("p,li,small,summary,h2,h3,h4,dt,dd,span.v2e-leise,div.v2e-leise")) {
    if (!sicht(e) || e.closest("details:not([open])>:not(summary)")) continue;
    const t = kurz(e.innerText); if (t.length < 18) continue; zeilen[t] = (zeilen[t] || 0) + 1;
  }
  const doppelt = Object.entries(zeilen).filter(([, n]) => n > 1).map(([t, n]) => `${n}× « ${t} »`);
  const zahlen = [];
  for (const t of W.querySelectorAll("table")) {
    if (!sicht(t)) continue;
    for (const td of t.querySelectorAll("td")) { const s = getComputedStyle(td); const x = td.innerText.trim(); if (/^[\d.,\s]+(Std\.|€|%|h|Min\.)?$/.test(x) && x && s.textAlign !== "right" && s.textAlign !== "end") { zahlen.push(`« ${x} » ${s.textAlign}`); } }
  }
  const tabnum = [...W.querySelectorAll("td,b,strong,.v2e-zahl")].filter((e) => sicht(e) && /^\d[\d.,]*\s?(Std\.|€|%|Min\.)?$/.test(e.innerText.trim()) && !/tabular/.test(getComputedStyle(e).fontVariantNumeric)).length;
  const groessen = {};
  for (const e of W.querySelectorAll("h1,h2,h3,h4")) if (sicht(e)) { const k = e.tagName + " " + getComputedStyle(e).fontSize; groessen[k] = (groessen[k] || 0) + 1; }
  const karten = [...W.querySelectorAll(".v2e-karte")].filter(sicht);
  const luecken = new Set(); for (const k of karten) { const p = k.parentElement; if (p) luecken.add(getComputedStyle(p).rowGap + "|" + getComputedStyle(p).gap); }
  const hScroll = document.documentElement.scrollWidth > window.innerWidth + 0.5 ? `${document.documentElement.scrollWidth} > ${window.innerWidth}` : null;
  const anker = [...new Set([...W.querySelectorAll("[data-anker]")].map((x) => x.getAttribute("data-anker") + (x.classList.contains("v2e") ? "(v2e)" : x.classList.contains("v2e-karte") ? "(k)" : "")))];
  return { anker, hoehe: Math.round(W.getBoundingClientRect().height), hScroll, zerdrueckt: [...new Set(zerdrueckt)], gebrochen: [...new Set(gebrochen)], eng: [...new Set(eng)].slice(0, 30), raus: [...new Set(raus)].slice(0, 30), roll, doppelt: doppelt.slice(0, 30), zahlen: [...new Set(zahlen)].slice(0, 20), ohneTabnum: tabnum, groessen, karten: karten.length, luecken: [...luecken], text: W.innerText.length };
};

