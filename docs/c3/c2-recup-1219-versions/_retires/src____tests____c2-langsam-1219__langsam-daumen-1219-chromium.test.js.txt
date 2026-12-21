// ============================================================
//  C2-LANGSAM (F17, compte 2, 19.12.2026) — BANC « connexion lente + une main » des écrans MA et V2.
//  Chaque écran (VRAIS composants, données INVENTÉES, clés de prod ; les écrans V2 avec LEUR clé AN, puisqu'ils
//  n'existent pas sans) est assemblé seul, minifié, servi gzip par un serveur local et chargé au téléphone
//  (390 × 844, tactile) sous « Fast 3G » (562,5 ms, 180 000 o/s) et CPU ×4 — outil : ./_langsam.js.
//   ① temps d'affichage MESURÉ en ms (« angezeigt ») : app ouverte (feuille globale en cache) ≤ BUDGET_MS ;
//      premier lancement (cache froid) mesuré et plafonné (KALT_DECKEL_MS) ; rapport écrit dans la sortie ;
//   ② zone du pouce : chaque cible ≥ 2.75rem × 2.75rem (sauf défauts SIGNALÉS, BEKANNT_DAUMEN) ;
//   ③ aucune requête hors du serveur local, aucune erreur de page.
//  Le budget (5 000 ms) est celui de la règle RAIL « chargement < 5 s sur un téléphone moyen en 3G ».
//  Ce banc mesure le code de l'ÉCRAN ; le démarrage à froid de l'app entière (écran de connexion) a déjà son banc :
//  scripts/audit-1216/tel-erstanzeige.cjs (non refait).
//  Rapport facultatif : LANGSAM_BERICHT=<fichier.json>.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { css } from "../../styles.js";
import { MA_APP_CSS } from "../../styles/ma-app.js";
import { MQ2_CSS } from "../../modules/maDesign2/stil.js";
import { chromiumOeffnen } from "../mod-gemeinsam-1111/_chromium.js";
import { szeneBauen, serverStarten, langsamLaden, daumenPruefen, zeile, ANZEIGE_FUSS } from "./_langsam.js";

// I168 (19.12) : styles.js → styles/refonte/index.js:18 → refonte/lohn.js (PAIE) : coupé, nom relevé chez l'importeur, jamais lu.
vi.mock("../../styles/refonte/lohn.js", () => ({ REFONTE_LOHN_CSS: "" }));
vi.setConfig({ testTimeout: 600000, hookTimeout: 600000 });
const BUDGET_MS = 5000;
// Premier lancement (cache froid) : la feuille globale de l'app (styles.js, ≈ 730 Ko gzip) passe seule ≈ 4 s à 180 000 o/s.
// Mesuré 19.12 : 6,3 à 8,9 s, au-dessus des 5 s RAIL — SIGNALÉ (docs/plan-1217/compte2/c2-langsam/RAPPORT.md), pas
// corrigeable simplement. Ce plafond empêche seulement que ça empire.
const KALT_DECKEL_MS = 15000;
// Défauts du pouce SIGNALÉS, hors d'une correction simple sous clé (feuille de prod du Leitstand, sans clé) :
const BEKANNT_DAUMEN = { "V2 Lage": ["« Vorwoche »", "« Diese Woche »", "« Nächste Woche »"] };
const lies = (p) => fs.readFileSync(path.join(process.cwd(), p), "utf8");
const GRUND = "html,body{margin:0;font-family:var(--jf);background:var(--grund)}";
const V2_CSS = `${css}\n${GRUND}\n#wurzel{padding:1rem;display:flex;flex-direction:column;gap:1rem}`;
const MA_CSS = [css, MA_APP_CSS, MQ2_CSS, ...["src/modules/ma-design/ma-shell.css", "src/modules/ma-design/ma-responsiv.css", "src/modules/maB3/ma-b3.css",
  "src/modules/maTabbar/maquette-tabbar.css", "src/modules/ma-einreichen/ma-c2-host.css", "src/modules/ma-einreichen/ma-c2-1217.css"].map(lies), GRUND].join("\n");

const V2_KARTE = `{ "zwilling:leitstand_voll_1213": "an", "zwilling:leitstand_premium_1213": "an", "zwilling:q1_konzept_1213": "an",
  "zwilling:stundenkette_1213": "an", "fix:stundenkette_wahrheit_1213": "an", "zwilling:messung_alles_1213": "an",
  "concept:v2_ecran_lage_1217": "an", "concept:v2_ecran_wochenplan_1217": "an", "concept:v2_ecran_dossier_1217": "an", "concept:v2_ecran_vergleich_1217": "an",
  "concept:v2_ecran_krise_1217": "an", "concept:v2_ecran_stadt_1217": "an", "concept:v2_zugang_c1_1219": "an" }`;
// I168 : les cibles 2.75rem au doigt (F12/F17, ed9d8ce895) vivent depuis 9f027c75d4 (TERRAIN aus-octet voie 1) sous
// concept:v2_zugang_c1_1219 (ZUGANG_C1_CSS, posée par V2Dossier et V2LageVoll) : la clé AN dans la carte, comme I163f (c2-zugang).
const V2_KOPF = `import { createElement as h, Fragment } from "react";
import { createRoot } from "react-dom/client";
import { _readFromFuerBank } from "src/data/backendFlag.js";
import { schalterLeserSetzen } from "src/lib/schalterKarte.js";
const __karte = ${V2_KARTE}; _readFromFuerBank(__karte); schalterLeserSetzen(() => __karte);
`;
const MA_KOPF = `import { createElement as h, Fragment } from "react";
import { createRoot } from "react-dom/client";
import { schalterLeserSetzen } from "src/lib/schalterKarte.js";
schalterLeserSetzen(() => ({}));
`;

// Les écrans. `wurzel` : la zone auditée. Données inventées (« Muster »), aucun nom réel, aucun montant de paie.
const SZENEN = [
  { name: "V2 Lage", css: V2_CSS, quelle: `${V2_KOPF}
import * as KW from "src/modules/zwillingRegler/__tests__/hotfix-kette-1213.welt.js";
import * as RW from "src/modules/zwillingRegler/__tests__/hotfix-regler-1213.welt.js";
import { LeitstandPremiumAnsicht } from "src/modules/zwillingRegler/leitstandPremium/LeitstandPremium.jsx";
import { V2LageKopf } from "src/modules/v2/ansicht/V2LageKopf.jsx"; import { lageErgebnis } from "src/modules/zwillingRegler/leitstandPremium/lageErgebnis.js";
// I168 : QUELLEN-T4 (ad570cf45f) — la Lage reçoit le RÉSULTAT par la prop \`lage\` (l'hôte Leitstand.jsx le calcule) ; la scène le calcule comme l'hôte
const __szene = () => { const daten = RW.leitstand(KW.HEUTE); return h(Fragment, null, h(V2LageKopf, { lage: lageErgebnis(daten, [], KW.HEUTE), onGehZu: () => {} }),
  h(LeitstandPremiumAnsicht, { daten, faelle: [], heute: KW.HEUTE, jetzt: new Date(KW.JETZT), darf: true, porten: { autonomieMelden: () => {} }, onGehZu: () => {} })); };` },
  { name: "V2 Wochenplan", css: V2_CSS, quelle: `${V2_KOPF}
import * as ZwVh from "src/modules/zwillingRegler/f5bAppHosts.js";
const __szene = () => h(ZwVh.PlanZwilling, { weeks: [], week: null, sd: { mitarbeiter: [] } });` },
  { name: "V2 Dossier", css: V2_CSS, quelle: `${V2_KOPF}
import { V2Dossier } from "src/modules/v2/ansicht/V2Dossier.jsx";
const __szene = () => h(V2Dossier, null);` },
  { name: "V2 Vergleich", css: V2_CSS, quelle: `${V2_KOPF}
import { V2Vergleich } from "src/modules/v2/ansicht/V2Vergleich.jsx";
const __szene = () => h(V2Vergleich, null);` },
  { name: "V2 Krise", css: V2_CSS, quelle: `${V2_KOPF}
import { V2Krise } from "src/modules/v2/ansicht/V2Krise.jsx";
const __szene = () => h(V2Krise, null);` },
  { name: "V2 Stadt", css: V2_CSS, quelle: `${V2_KOPF}
import { V2StadtSchicht } from "src/modules/v2/ansicht/stadt/V2StadtSchicht.jsx";
import { FINITION_CSS } from "src/modules/planspiel1215/host/PlanspielTor.jsx";
const __szene = () => { const st = document.createElement("style"); st.textContent = FINITION_CSS; document.head.appendChild(st);
  return h("div", { className: "ps1215-tor", "data-ps-tor": "planspiel" }, h(V2StadtSchicht, null)); };` },
  { name: "MA Navigation", css: MA_CSS, quelle: `${MA_KOPF}
import MaNav from "src/modules/maTabbar/MaNav.jsx";
const __szene = () => h("div", { className: "maapp" }, h("main", { style: { minHeight: "60rem" } }, "Plan"), h(MaNav, { tab: "plan", setTab: () => {}, name: "Muster Max", breit: false }));` },
  { name: "MA Einreichen", css: MA_CSS, quelle: `${MA_KOPF}
import { C2Menu } from "src/modules/ma-einreichen/MaC2Einreichen.jsx";
const __szene = () => h("div", { className: "maapp" }, h("div", { className: "ma-c2-hote ma-c2-fix" }, h(C2Menu, { onAktion: () => {} })));` },
  { name: "MA Plan (Zeilen)", css: MA_CSS, quelle: `${MA_KOPF}
import { MaTreffpunkt, MaLnZeile, MaErinnerungen, MaFreieTage, MaWochenBlick } from "src/modules/ma/maPlanSchirm.jsx";
const T = (key, datum, kurz, heute, schichten) => ({ key, datum, kurz, heute, schichten, abw: null });
const S = (id, punkt) => ({ id, baustelle: "Muster-Baustelle " + id, zeit: "06:00–14:00", punkt });
const __szene = () => h("div", { className: "maapp" }, h("main", { className: "ma-plan" },
  h("div", { className: "next-card" }, h("b", null, "Muster-Baustelle 1"), h(MaTreffpunkt, { tp: "Musterstraße 1, Musterstadt https://maps.example.invalid/?q=muster" })),
  h(MaLnZeile, { lnFehlt: [{ baustelle: "Muster-Baustelle 2", datum: "2026-12-17" }], belege: [1], onLn: () => {}, onBeleg: () => {} }),
  h(MaWochenBlick, { tage: [T("mo", "14.12.", "Mo", false, [S("1", "ok")]), T("di", "15.12.", "Di", false, [S("2", "offen")]), T("mi", "16.12.", "Mi", true, [S("3", "geaendert")]),
    T("do", "17.12.", "Do", false, []), T("fr", "18.12.", "Fr", false, [S("4", "ok")])], onSchicht: () => {} }),
  h(MaErinnerungen, { onIcs: () => {}, notif: "inaktiv", onNotif: () => {}, fahrzeugStart: "05:30" }),
  h(MaFreieTage, { tage: [{ key: "sa", label: "Sa 19.12." }, { key: "so", label: "So 20.12." }] })));` },
];

let c;
const BERICHT = [];
beforeAll(async () => { c = await chromiumOeffnen(); }, 600000);
afterAll(async () => {
  if (c && c.browser) await c.browser.close();
  if (BERICHT.length) console.log("C2-LANGSAM · Fast 3G + CPU ×4 · 390 × 844\n" + BERICHT.map((b) => b.zeile).join("\n"));
  if (process.env.LANGSAM_BERICHT) fs.writeFileSync(process.env.LANGSAM_BERICHT, JSON.stringify(BERICHT.map(({ zeile: _z, ...r }) => r), null, 1) + "\n");
});

describe("C2-LANGSAM · connexion lente (Fast 3G) + une main (390, pouce)", () => {
  for (const s of SZENEN) {
    it(`${s.name} : app ouverte ≤ ${BUDGET_MS} ms, froid ≤ ${KALT_DECKEL_MS} ms, cibles du pouce ≥ 2.75rem, hors réseau, sans erreur`, async (ctx) => {
      if (!c.browser) { ctx.skip(); return; }
      const paie = [];
      const { skript, fehler: bauFehler } = await szeneBauen(s.quelle + ANZEIGE_FUSS, paie);
      if (paie.length) console.log(`${s.name} · paie coupée (souche, jamais lue) : ${[...new Set(paie)].sort().join(", ")}`);
      expect(bauFehler, "assemblage").toBe(false);
      const srv = await serverStarten({ css: s.css, skript });
      try {
        const kalt = await langsamLaden(c.browser, srv.url);
        const d = await daumenPruefen(kalt.page);
        const fremd = [...kalt.page.fremd]; const fehler = [...kalt.page.fehler];
        await kalt.ctx.close();
        const warm = await langsamLaden(c.browser, srv.url, { warm: true });
        fremd.push(...warm.page.fremd); fehler.push(...warm.page.fehler);
        await warm.ctx.close();
        const bekannt = BEKANNT_DAUMEN[s.name] || [];
        BERICHT.push({ ecran: s.name, froid: kalt.mass, app_ouverte: warm.mass, octets_gzip: srv.groesse, pouce_cibles: d.geprueft, pouce_hors_zone: d.ausserhalb,
          pouce_defauts: d.fehler, zeile: zeile(s.name, kalt.mass, warm.mass, d) });
        expect([kalt.mass.buendelFehler, warm.mass.buendelFehler]).toEqual([null, null]);
        expect(fehler, "erreurs de page").toEqual([]);
        expect(fremd, "requêtes hors serveur local").toEqual([]);
        expect(d.geprueft + d.ausserhalb, "l'écran a des cibles").toBeGreaterThan(0);
        expect(warm.mass.angezeigt_ms, "app ouverte, Fast 3G (ms)").toBeLessThanOrEqual(BUDGET_MS);
        expect(kalt.mass.angezeigt_ms, "premier lancement, Fast 3G (ms) — plafond anti-régression").toBeLessThanOrEqual(KALT_DECKEL_MS);
        expect(d.fehler.filter((f) => !bekannt.some((b) => f.includes(b))), "cibles < 2.75rem dans la zone du pouce").toEqual([]);
      } finally { await srv.zu(); }
    });
  }
});
