// ============================================================
//  C2-SICHT-MA-HORS-V2 (lot I156, compte 2, 19.12.2026) — LES 4 RÈGLES D'ÉCRAN DU CHEF, PROUVÉES DANS UN VRAI CHROMIUM,
//  pour les écrans d'un compte Mitarbeiter HORS src/modules/v2 que l'audit I152 n'a pas couverts (inventaire :
//  inventar.test.mjs) : Mein digitaler Zwilling (MeinZwillingPlatz → MeinZwillingMaPremium / MeinZwillingMaKarte),
//  Dein Stand (DeinStandKette : la chaîne du MA, ses deux formes), KraftstoffPlanHinweis (le trajet planifié de SA
//  demande), la bande et le tiroir Zwilling du MA (raccord7/MaZwilling → MaZwillingPremium).
//
//  Réglages : PROD (les clés « an » de la prod), C2 (base de l'ordre c2 + les 53 clés c2), puis C2 + les clés AUS qui
//  allument Dein Stand (ma:zwilling_einfach_1213) et sa forme « tout visible » (ma:mein_zwilling_sichtbar_1214 +
//  ma:zwilling_erweitert_1214) — sans elles, Dein Stand n'est jamais monté. Monde piégé : welt.mjs.
//
//  Scène : _chromium.js#buendeln (par _c2-maquette-gemeinsam.js#vorbereiten), FaulerBildschirm.jsx, rechte.js et
//  fixProfileSicht1216.js importés « import * as … », ET la porte A61 (kern/appTor.js) remplie À LA MAIN avec les vraies
//  faul / hatRecht / meineProfile (alerte I149 : dans l'iife du banc, leur dépôt en effet de bord peut ne pas
//  s'exécuter) ; la scène vérifie que faul est une fonction. Les lectures des écrans sont servies d'avance dans le
//  QueryClient (staleTime infini) : aucune requête ; toute requête http(s) est coupée et comptée.
//
//  ① chaque écran MA, chaque réglage, 390 et 1280 : aucune des 4 règles violée (texte ET attributs) ; écran MONTÉ et non
//     vide là où sa clé est allumée (sinon un « 0 fuite » ne prouve rien) ;
//  ② vue empruntée (nurLesen) : rien ;
//  ③ contre-épreuve : le MÊME monde rendu côté Büro montre motif, ville, autre personne → les détecteurs mordent ;
//  ④ aucune requête, aucune erreur de page.
//  Résultat écrit dans $SICHT_MA_HORS_V2_AUS (JSON) si la variable est posée.
// ============================================================
import fs from "node:fs";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { vorbereiten, seite } from "../../src/modules/v2/ansicht/__tests__/_c2-maquette-gemeinsam.js";
import { reglages, verstoesse, WELT_QUELLE, SELBST, KORREKTUR } from "./welt.mjs";

const R = reglages();
// branche de correctif : chaque réglage passe deux fois — clé du correctif éteinte (l'app d'aujourd'hui : les fuites figées,
// exactement), puis allumée (aucune fuite)
const LAEUFE = Object.entries(R).flatMap(([rn, cles]) => [[rn, cles, false], [`${rn} + ${KORREKTUR}`, [...cles, KORREKTUR], true]]);
const UHR = "2026-12-16T08:00:00Z";            // mercredi KW51
const BREITEN = [390, 1280];
const BUERO = "einsatzleiter";

// I157c, variante prod : la porte A61 (kern/appTor.js) n'existe pas sur 0cfa530676 → remplaçant local dans la scène.
const TOR_IMPORT = fs.existsSync(process.cwd() + "/src/modules/v2/kern/appTor.js")
  ? "import { appTorSetzen, appTorTeil } from \"src/modules/v2/kern/appTor.js\";"
  : "const __torTeile = {}; const appTorSetzen = (o) => Object.assign(__torTeile, o); const appTorTeil = (k) => __torTeile[k];   /* I157c prod : 0cfa530676 n a pas kern/appTor.js (porte A61) \u2014 rempla\u00e7ant local de banc */";
const BUEHNE = `
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { _readFromFuerBank } from "src/data/backendFlag.js";
import { schalterLeserSetzen } from "src/lib/schalterKarte.js";
import { akteurLeserSetzen } from "src/lib/akteurKarte.js";
// A61 : « import * as » (un import nu n'est pas résolu par l'assemblage) ET la porte remplie à la main (alerte I149)
import * as _faulModul from "src/components/FaulerBildschirm.jsx";
import * as _rechteDerApp from "src/lib/rechte.js"; import * as _sichtDerApp from "src/lib/fixProfileSicht1216.js";
${TOR_IMPORT}
appTorSetzen({ faul: _faulModul.faul, hatRecht: _rechteDerApp.hatRecht, meineProfile: _sichtDerApp.meineProfile });
window.__appTor = { faul: typeof appTorTeil("faul"), hatRecht: typeof appTorTeil("hatRecht"), meineProfile: typeof appTorTeil("meineProfile") };
import MeinZwillingPlatz from "src/modules/maHeute/components/MeinZwillingPlatz.jsx";
import { DeinStandKette, maEinfachAn } from "src/modules/maHeute/components/DeinStand.jsx";
import MaZwilling from "src/modules/zwillingRegler/raccord7/MaZwilling.jsx";
import { KraftstoffPlanHinweis, PlanHinweisZeile } from "src/modules/zwillingRegler/verhalten/KraftstoffZwilling.jsx";
import { eigeneAnfrageHinweis, planFahrtVon } from "src/modules/zwillingRegler/verhalten/kraftstoffZwilling.js";
import { v2TerrainLeitungDazu } from "src/modules/v2/ansicht/terrain/V2TerrainLeitung.jsx";
import { distanzSchluessel, MATRIX_ART } from "src/modules/einsatzsteuerung/logic.js";
import { weekEinsaetze } from "src/lib/woche.js";   // exécuté dans la scène (ids des Schichten), jamais lu
${WELT_QUELLE}
const ZEIT = new Date("${UHR}");
// la matrice des distances (domicile d'Anna → chantiers), par la vraie clé de la matrice
VORAB.push([["einsatzsteuerung", "distanzmatrix"], Object.fromEntries([[KF_ADR.nord, 3.5], [KF_ADR.ost, 150]].map(([nach, km]) =>
  [distanzSchluessel({ art: MATRIX_ART.MA_BAU, von: HEIM, nach }), { km, lage: "gemessen", quelle: "banc" }]))]);
const KF_ID = (maId) => (weekEinsaetze(KFWOCHE).find((e) => e && e.maId === maId) || {}).id || "";
const HOST = (k) => h("div", { "data-anker": "ma.heute.host" }, "Heute · " + SELBST.name, k);
const SZENEN = {
  mzPlatz: (nurLesen) => HOST(h(MeinZwillingPlatz, { nurLesen })),
  // la garde de MaHeute.jsx l. 489 (lue, non importée : zone ma-design) : « maEinfachAn() && !nurLesen ? <DeinStandKette …/> »
  deinStand: (nurLesen) => HOST(maEinfachAn() && !nurLesen && h(DeinStandKette, { q: { ...Q, nurLesen }, name: SELBST.name, zeit: ZEIT, lage: LAGE, zurUnterschrift: { gemessen: true, liste: [] },
    aushaenge: [], fgListe: FG, jetzt: JETZT, nurLesen })),
  maZwilling: (nurLesen) => HOST(h(MaZwilling, { daten: Q.data, me: { ...SELBST }, name: SELBST.name, nurLesen })),
  // le VRAI composant (Tank → KraftstoffAnfrage), sur SA Schicht du vendredi : useMeineWoche → wochenVerbrauch → planFahrtVon
  kfHinweis: () => HOST(h(KraftstoffPlanHinweis, { me: { ...SELBST, start: HEIM }, name: SELBST.name, sd: SD, schichtId: KF_ID(SELBST.id), vorschlag: 1 })),
  // relevé (pas d'assertion) : la même ligne si la demande portait la Schicht de l'HOMONYME (même nom)
  kfHinweisHomonym: () => HOST(h(KraftstoffPlanHinweis, { me: { ...SELBST, start: HEIM }, name: SELBST.name, sd: SD, schichtId: KF_ID(HOMONYM.id), vorschlag: 1 })),
  // la même ligne, sur les trajets chiffrés piégés (ceux de Bruno et de l'homonyme à côté du sien)
  kfZeile: () => HOST(h(PlanHinweisZeile, { h: eigeneAnfrageHinweis({ plan: planFahrtVon("s-fr", FAHRTEN), vorschlag: 13, schwelleProzent: 10 }) })),
  // contre-épreuve : le MÊME monde rendu côté Büro
  bueroWelt: () => h("div", { "data-anker": "buero.welt" }, v2TerrainLeitungDazu(h("ul", null, PERSONEN.map((p) => h("li", { key: p.id, "data-ma": p.id },
    p.name + " · " + p.wohnort + (p.abwesend ? " · " + p.abwesend.grund : "")))), { onGehZu: () => {} })),
};
const ruhe = () => new Promise((r) => setTimeout(() => requestAnimationFrame(() => setTimeout(r, 40)), 40));
window.__zeigen = async (szene, cles, anker, drole, nurLesen) => {
  const K = Object.fromEntries(cles.map((k) => [k, "an"]));
  _readFromFuerBank(K); schalterLeserSetzen(() => K); akteurLeserSetzen(() => ({ drole, maId: drole === "mitarbeiter" ? SELBST.id : null }));
  if (window.__root) window.__root.unmount();
  const w = document.getElementById("wurzel");
  w.innerHTML = "";
  window.__root = createRoot(w);
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false, refetchOnWindowFocus: false, refetchOnMount: false, staleTime: Infinity } } });
  for (const [k, d] of VORAB) qc.setQueryData(k, d);
  for (const wk of WEEKS) qc.setQueryData(["bestaetigung", wk.tag], {});
  window.__root.render(h(QueryClientProvider, { client: qc }, SZENEN[szene](!!nurLesen)));
  await ruhe(); await ruhe();
  // ce que l'utilisateur voit en dépliant : les <details>, et les boutons repliés (le tiroir du Zwilling)
  for (const d of w.querySelectorAll("details")) d.open = true;
  for (const b of w.querySelectorAll('button[aria-expanded="false"]')) b.click();
  await ruhe(); await ruhe();
  const a = anker ? w.querySelector(anker) : null;
  return { html: w.innerHTML, text: w.innerText, monte: !!a, ankerText: a ? a.innerText.trim() : "", appTor: window.__appTor,
    anker: [...new Set([...w.querySelectorAll("[data-anker]")].map((x) => x.getAttribute("data-anker")))] };
};
`;

const ANKER = {
  mzPlatz: '[data-anker="mein-zwilling-ma"]', deinStand: '[data-anker="dein-stand"]', maZwilling: '[data-anker="zwilling.ma-band"]',
  kfHinweis: '[data-anker="zwilling.kf-plan-vorschlag"]', kfHinweisHomonym: '[data-anker="zwilling.kf-plan-vorschlag"]', kfZeile: '[data-anker="zwilling.kf-plan-vorschlag"]', bueroWelt: '[data-anker="buero.welt"]',
};
// où chaque écran DOIT être monté (non vide) : réglage → écrans. Ailleurs, sa clé est éteinte ou il cède la place.
const MONTE = {
  prod: ["maZwilling", "kfZeile", "kfHinweis"],
  c2: ["maZwilling", "kfZeile", "kfHinweis"],
  "c2+mz": ["mzPlatz", "maZwilling", "kfZeile", "kfHinweis"],
  "c2+einfach": ["deinStand", "kfZeile", "kfHinweis"],
  "c2+sichtbar": ["deinStand", "kfZeile", "kfHinweis"],
};
const NIE = { "c2+einfach": ["mzPlatz", "maZwilling"], "c2+sichtbar": ["mzPlatz", "maZwilling"], prod: ["mzPlatz", "deinStand"], c2: ["mzPlatz", "deinStand"], "c2+mz": ["deinStand"] };
const MA_SCHIRME = ["mzPlatz", "deinStand", "maZwilling", "kfHinweis", "kfZeile"];
// LES FUITES TROUVÉES PAR I156 (clé du correctif ma:sicht_nur_ich_1219 éteinte, c.-à-d. l'app d'aujourd'hui) — figées ici à
// l'extrait près : une fuite de plus OU de moins fait rougir le banc. Toutes viennent de l'HOMONYME (même nom qu'Anna, autre
// id) : la Schicht du jeudi (« Baustelle Ost ») et son Unterkunft (« Pension Erfurt Mitte ») sont lues PAR LE NOM.
//   · maZwilling (bande + tiroir, raccord7, AN en PROD) : « Nächste Schicht · Do 17.12. · Baustelle Ost » (MaZwilling.jsx l. 161,
//     nextShifts par le nom) et « 17.12.2026 · Baustelle Ost · Du bist dran · zu bestätigen » (zwillingMa/quellen.js, les
//     listes de useBestaetigung reprises sans istPerson) ;
//   · deinStand (ma:zwilling_einfach_1213, AUS en PROD) : la Schicht (nextShifts par le nom) et l'Unterkunft
//     (maUnterkunftAm(…, name, …) en repli) de l'homonyme.
// Avec la clé du correctif allumée (ma:sicht_nur_ich_1219, src/modules/maHeute/nurIch1219.js), plus aucune.
// I157c : + l'HOMONYME SANS id (case du mercredi « Baustelle Süd », FG de cette case conduite par Bruno, place sans id) — lu au nom
// clé AUS ; la règle d'I156 (id seulement quand les deux en portent) le laissait passer ; clé AN (C1 05:24Z) : exclu.
const LECKS_AUS = { maZwilling: { autre: ["Baustelle Süd", "Baustelle Ost"] }, deinStand: { ville: ["Erfurt"], autre: ["Baustelle Süd", "Bruno", "Fremd"] } };

let b;
const ERG = { tz: process.env.TZ || "", uhr: UHR, korrektur: KORREKTUR, reglages: Object.fromEntries(Object.entries(R).map(([n, k]) => [n, k.length])),
  anfragen: 0, anfragenListe: [], pageerror: [], appTor: null, ma: {}, leihe: {}, gegenprobe: {} };
beforeAll(async () => { b = await vorbereiten(BUEHNE); }, 240000);
afterAll(async () => {
  if (b && b.browser) await b.browser.close();
  if (process.env.SICHT_MA_HORS_V2_AUS) fs.writeFileSync(process.env.SICHT_MA_HORS_V2_AUS, JSON.stringify(ERG, null, 1) + "\n");
});

async function mitSeite(breite, f) {
  const page = await seite(b, { breite, dunkel: false });
  await page.clock.setFixedTime(new Date(UHR));
  const zeigen = async (szene, cles, drole, nurLesen = false) => {
    const a0 = page.anfragen.length, f0 = page.fehler.length;
    const r = await page.evaluate(([s, k, a, d, n]) => window.__zeigen(s, k, a, d, n), [szene, cles, ANKER[szene], drole, nurLesen]);
    r.anfragen = page.anfragen.slice(a0); r.fehler = page.fehler.slice(f0);
    ERG.anfragen += r.anfragen.length; ERG.anfragenListe.push(...r.anfragen.map((u) => `${szene} : ${u.slice(0, 90)}`));
    for (const x of r.fehler) ERG.pageerror.push(`${szene}/${drole}@${breite} : ${x.slice(0, 160)}`);
    ERG.appTor = r.appTor;
    return r;
  };
  try { return await f(zeigen); } finally { await page.context().close(); }
}

describe("C2-SICHT-MA-HORS-V2 · les 4 règles du Chef, écrans Mitarbeiter hors V2 (Chromium, aucun hôte réel)", () => {
  it("la scène s'assemble ; la porte A61 tient les vraies faul / hatRecht / meineProfile", async () => {
    expect(b.browser, b.grund).toBeTruthy();
    expect(b.skript).not.toMatch(/__buendelFehler/);
    await mitSeite(390, async (zeigen) => { await zeigen("mzPlatz", R.c2, "mitarbeiter"); });
    expect(ERG.appTor).toEqual({ faul: "function", hatRecht: "function", meineProfile: "function" });
  }, 120000);

  for (const [rn, cles, mitKorrektur] of LAEUFE) {
    it(`① MA (${rn}) : ni paie, ni motif, ni ville, personne d'autre (AUS : exactement les fuites figées) ; écran monté là où sa clé est allumée`, async () => {
      const fehlt = [], verletzt = {};
      for (const breite of BREITEN) await mitSeite(breite, async (zeigen) => {
        for (const s of MA_SCHIRME) {
          const r = await zeigen(s, cles, "mitarbeiter");
          const v = verstoesse(r.text, r.html, { eigenerWeg: s === "kfHinweis" || s === "kfZeile" });
          const auszug = Object.values(v).flat().flatMap((x) => { const out = []; for (let i = r.text.indexOf(x); i >= 0 && out.length < 6; i = r.text.indexOf(x, i + 1)) out.push(r.text.slice(Math.max(0, i - 70), i + 60).replace(/\n+/g, " | ")); return out.length ? out : [x + " (attribut)"]; });
          ERG.ma[`${s}/${rn}@${breite}`] = { monte: r.monte, laenge: r.ankerText.length, anker: r.anker, verstoesse: v, auszug, text: r.text.slice(0, 1500) };
          const erwartet = mitKorrektur || !r.monte ? {} : (LECKS_AUS[s] || {});
          if (JSON.stringify(v) !== JSON.stringify(erwartet)) verletzt[`${s}@${breite}`] = { gesehen: v, erwartet };
          expect(r.text, `${s} : l'hôte est là`).toContain(SELBST.name);
          if ((MONTE[rn.split(" + ")[0]] || []).includes(s) && (!r.monte || r.ankerText.length < 10)) fehlt.push(`${s}@${breite}`);
          if ((NIE[rn.split(" + ")[0]] || []).includes(s) && r.monte) fehlt.push(`${s}@${breite} monté alors qu'il ne doit pas l'être`);
        }
      });
      expect(verletzt, `violations hors des fuites figées (${rn})`).toEqual({});
      expect(fehlt, `écrans vides ou mal montés (${rn})`).toEqual([]);
    }, 600000);

    it(`② MA, vue empruntée (nurLesen, ${rn}) : Mein Zwilling, Dein Stand, bande Zwilling — rien`, async () => {
      await mitSeite(390, async (zeigen) => {
        for (const s of ["mzPlatz", "deinStand", "maZwilling"]) {
          const r = await zeigen(s, cles, "mitarbeiter", true);
          ERG.leihe[`${s}/${rn}`] = { monte: r.monte, anker: r.anker };
          expect(r.monte, s).toBe(false);
          expect(r.anker, s).toEqual(["ma.heute.host"]);
          expect(verstoesse(r.text, r.html), s).toEqual({});
        }
      });
    }, 300000);
  }

  it("③ contre-épreuve : le même monde piégé, rendu côté Büro, montre motif, ville et l'autre personne", async () => {
    await mitSeite(390, async (zeigen) => {
      const r = await zeigen("bueroWelt", R.c2, BUERO);
      const v = verstoesse(r.text, r.html);
      ERG.gegenprobe = { verstoesse: v };
      expect(r.monte).toBe(true);
      expect(v.motif, "motif vu côté Büro").toBeTruthy();
      expect(v.ville, "ville vue côté Büro").toBeTruthy();
      expect(v.autre, "autre personne vue côté Büro").toBeTruthy();
    });
  }, 120000);

  it("⑤ KraftstoffPlanHinweis (vrai composant) : SON trajet (1,06 €) ; la Schicht de l'HOMONYME : AUS chiffrée (fuite figée), AN plus rien", async () => {
    await mitSeite(390, async (zeigen) => {
      const r = await zeigen("kfHinweis", R.prod, "mitarbeiter");
      expect(r.monte, "ligne montée").toBe(true);
      expect(r.ankerText).toMatch(/Geplanter Weg: 1,06\s?€/);
      // AUS (l'app d'aujourd'hui) : planFahrten (verbrauchSchaetzung.js) rattache par le NOM le trajet de l'homonyme à la ligne
      // d'Anna, et useMeineSchichten (hooks.js) lui propose sa Schicht → la ligne chiffre le trajet de l'autre (Erfurt, 150 km)
      const aus = await zeigen("kfHinweisHomonym", R.prod, "mitarbeiter");
      const an = await zeigen("kfHinweisHomonym", [...R.prod, KORREKTUR], "mitarbeiter");
      const an2 = await zeigen("kfHinweis", [...R.prod, KORREKTUR], "mitarbeiter");
      ERG.kfHomonym = { aus: aus.ankerText, an: an.ankerText, eigenAn: an2.ankerText };
      expect(aus.monte).toBe(true);
      expect(aus.ankerText).toMatch(/Geplanter Weg: 45,36\s?€/);
      expect(an.monte, "clé AN : plus de trajet de l'homonyme sur la ligne d'Anna").toBe(false);
      expect(an2.ankerText, "clé AN : son trajet, inchangé").toMatch(/Geplanter Weg: 1,06\s?€/);
    });
  }, 120000);

  it("④ aucune requête réseau, aucune erreur de page", () => {
    expect(ERG.anfragenListe).toEqual([]);
    expect(ERG.pageerror).toEqual([]);
  });
});
