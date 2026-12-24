// ============================================================
//  REPRISE K7/13 (15.12.2026) — corrections 7 (R39) et 13 (R51) du concept V2 (ch. 18), sur le monde factice fixe
//  k713.welt.js. Deux clés, AUS par défaut :
//   · hotfix:abdeckung_nenner_1215 — la Machbarkeit du Vorausblick compte comme la Deckung : des Posten (un poste un
//     jour) à partir d'aujourd'hui, sans personne sûre ; l'unité, la base, la KW et les blocs en défaut dits à part ;
//   · hotfix:pruefen_statt_verlust_1215 — la Lage dit « 69 Std. zu prüfen », jamais une perte définitive ; base et semaine.
//   ① R39 AN : un Kasten 3 × SI contre trois Kästen 1 × SI, une seule personne SI : « 2 Posten fehlen » des deux côtés
//      (Machbarkeit et Deckung −2), 1 bloc contre 2 ; correctif de couverture (hotfix:abdeckung_1214) AN et AUS ; personne
//      à confirmer ; poste d'hier ; sans machbarkeit_paar ; les contrôles du registre Z (Z-VO2-02/03, E4, E5) ; le
//      singulier « 1 · Posten fehlt » (Z-VO2-01, 1 et 2) ;
//   ② R39 AUS (absente / « aus » / « AN » / vide) : HTML et données du Vorausblick identiques à la base 2cfbe7e8a3 ;
//   ③ R51 AN : le héros, la frise, les tuiles, le détail — 69 Std. zu prüfen, 211,5 von 280,5 Std. bestätigt (75,4 %),
//      KW 51 ; ni « Verlust », ni « verloren », ni « − 69 » ; la chaîne elle-même inchangée ; les tuiles du MODÈLE
//      (leitstandRechnen) disent « Stunden zu prüfen 69 » (Z-MON-04) ; « zu prüfen » ne nomme que 69 (E7) : l'écart au Soll,
//      les passages et le Gewicht disent leur base en mots ; ⑦ le monde W1L du registre Z (563,2 / 107,2) ;
//   ④ R51 AUS : la Lage identique à la base 2cfbe7e8a3, fermée et maillons 3 / 4 ouverts, frise AN et AUS, lesbar AN ;
//   ⑤ les modules purs ne lèvent jamais ; carte illisible = AUS ;
//   ⑥ fichiers : lignes complétées, aucune ajoutée ; imports jamais derrière un « // » ; ni px (sauf 1px), ni #000, ni
//      <select>, ni date à saisir ; jamais la paie ; les deux fiches.
//  Valeurs d'or calculées à la main (voir k713.welt.js). DONNÉES INVENTÉES, aucun nom réel, aucune donnée de paie.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import * as W from "./k713.welt.js";
import { ohneBilanzRem, ohneKetteCss } from "../zahlen-1215/_cssKette1223.js";   // CSS 23.12, nommée

vi.setConfig({ testTimeout: 300000 });
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

const NENNER = "hotfix:abdeckung_nenner_1215", PRUEFEN = "hotfix:pruefen_statt_verlust_1215";
const PAAR = "hotfix:machbarkeit_paar_1215", ABD = "hotfix:abdeckung_1214", KOPF = "hotfix:kette_kopf_1215", LESBAR = "hotfix:lesbar_1215";
const AUS_WERTE = [undefined, "aus", "AN", ""];
const BASIS = "2cfbe7e8a3";
// A1 24.12 : « ohne sichere Person » se lit maintenant « noch nicht sicher besetzt » ; le reste de l'écran est comparé à l'octet.
const alteWorte = (s) => s.replaceAll("Posten noch nicht sicher besetzt", "Posten ohne sichere Person").replaceAll("ab heute, noch nicht sicher besetzt", "ab heute, ohne sichere Person");
const sha = (s) => crypto.createHash("sha256").update(s).digest("hex").slice(0, 16);
const text = (html) => html.replace(/<style[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, "\"").replace(/&#x27;/g, "'").replace(/\s+/g, " ");
// 21c111cebc1 / b0e178ee8ae (24.12.) : la Machbarkeit compte aussi les Schichten sans personne ET sans fonction (`ohneFunktion`, 6 par Kasten dans ce monde, donnée seule :
// le HTML du Vorausblick est le même octet). Le champ est retiré avant l'empreinte, et sa valeur vérifiée ; tout autre octet reste comparé.
const ohneOhneFunktion = (o2, kaesten) => ({ ...o2, machbarkeit: { ...o2.machbarkeit, wochen: o2.machbarkeit.wochen.map(({ ohneFunktion, ...w }) => { expect(ohneFunktion).toBe(6 * kaesten); return w; }) } });
// JUMEAU-3 (24.12., décision COORD 18:21) : « nie erreicht » se dit dès 2 semaines, avec leur nombre ; les maillons 3 et 4 de ce monde (4 semaines) le disent
// donc maintenant. LISTE FERMÉE, chaque ajout trouvé au nombre exact ; retiré, l'empreinte d'hier.
const NIE = { aria3: 'aria-label="3. Bestätigt: 211,5 Std. · nie erreicht"', aria4: 'aria-label="4. Durchgeführt: 0 Std. · nie erreicht"' };
const NIE_ZEILE = /<span class="zpl-marke" data-ton="warn">In den letzten 4 Wochen nie erreicht<\/span><small data-zwilling="zwilling\.leitstand\.hauptursache">Hauptursache[^<]*<\/small>/g;
const ohneNie = (s, offen, frise = true) => {
  if (frise) for (const a of Object.values(NIE)) expect(s.split(a).length - 1, a).toBe(1);
  expect((s.match(NIE_ZEILE) || []).length, `nie erreicht, ${offen}`).toBe(offen ? 1 : 0);
  return Object.values(NIE).reduce((t, a) => t.replace(a, a.replace(" · nie erreicht", "")), s).replace(NIE_ZEILE, "");
};
const mit = (karte, k, v) => (v === undefined ? { ...karte } : { ...karte, [k]: v });

async function lade(karte) {
  vi.resetModules();
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; }, clear: () => ls.clear() });
  (await import("../../data/backendFlag.js"))._readFromFuerBank(karte);
  (await import("../../lib/schalterKarte.js")).schalterLeserSetzen(() => karte);
  const woche = await import("../../lib/woche.js");
  woche.setBestaetigungsTor(W.r51Tor()); woche.setDurchfuehrung({});
  (await import("../../modules/zwillingRegler/q3/SchichtLv.jsx")).schichtLvLeserSetzen(async () => ({ projekte: [], sd: null }));
}
/** La Lage (Leitstand premium) du monde R51. */
async function lage(karte, offen = null) {
  await lade(karte);
  const { LeitstandPremiumAnsicht } = await import("../../modules/zwillingRegler/leitstandPremium/LeitstandPremium.jsx");
  return r(h(LeitstandPremiumAnsicht, { daten: W.r51Daten(), faelle: [], heute: W.HEUTE, jetzt: new Date(W.JETZT), darf: true, onGehZu: () => {}, offenStart: offen }));
}
/** Le Vorausblick (Deckung + Machbarkeit) du monde R39 : les fabriques de l'app, le même instant. */
async function voraus(karte, kaesten, verf = "ja") {
  await lade(karte);
  const V = await import("../../modules/zwillingRegler/etape6/components/Vorausblick.jsx");
  const { bedarfsprognose } = await import("../../lib/bedarfsprognose.js");
  const { ablaufVorschau } = await import("../../lib/vorschauAblauf.js");
  const { wochePruefen } = await import("../../modules/einsatzsteuerung/wochePruefen.js");
  const { wochenPrognose } = await import("../../modules/kraftstoff/wochenPrognose.js");
  const d = V.vorausblickRechnen(W.r39Quellen(kaesten, verf), { prognose: bedarfsprognose, vorschau: ablaufVorschau, jetzt: new Date(W.JETZT), o2: { pruefen: wochePruefen, prognose: wochenPrognose, basis: null } });
  return { d, html: r(h(V.default, { start: d })) };
}
const nenner = async () => import("../../lib/hotfixAbdeckungNenner1215.js");
const kw51 = (d) => d.abdeckung.wochen.find((w) => w.kw === 51) || null;
const bloeckeText = (n) => `in ${n} ${n === 1 ? "Block" : "Blöcken"}`;

// Empreintes du Vorausblick et de la Lage AUJOURD'HUI, relevées sur la base 2cfbe7e8a3 (sources d'hier, seuls les fichiers
// neufs de ce banc présents), identiques en UTC et en Europe/Berlin : [HTML, d.o2, d.abdeckung] et HTML.
const BASIS_VB = {
  "an|an|einKasten|ja": ["fa0eb275eeacb8f6", "156d8e0d75e5c1a8", "ba07796f0fe4c8a1"],
  "an|an|einKasten|": ["395f0b70cf7ee9bf", "156d8e0d75e5c1a8", "4e5b39420682ab89"],
  "an|an|dreiKaesten|ja": ["a8ace7e40fd78d4b", "471eef997166d439", "ba07796f0fe4c8a1"],
  "an|an|dreiKaesten|": ["87858ae1cc84a1f7", "471eef997166d439", "4e5b39420682ab89"],
  "an|aus|einKasten|ja": ["fa0eb275eeacb8f6", "156d8e0d75e5c1a8", "0f9880dcdf59b14c"],
  "an|aus|einKasten|": ["395f0b70cf7ee9bf", "156d8e0d75e5c1a8", "931eedd889639300"],
  "an|aus|dreiKaesten|ja": ["a8ace7e40fd78d4b", "471eef997166d439", "0f9880dcdf59b14c"],
  "an|aus|dreiKaesten|": ["87858ae1cc84a1f7", "471eef997166d439", "931eedd889639300"],
  "aus|an|einKasten|ja": ["fa0eb275eeacb8f6", "156d8e0d75e5c1a8", "f78cae2a5428faab"],
  "aus|an|einKasten|": ["395f0b70cf7ee9bf", "156d8e0d75e5c1a8", "5477bc63acdf1c19"],
  "aus|an|dreiKaesten|ja": ["ff9889387a2bd17b", "8dd5696b666cfbed", "f78cae2a5428faab"],
  "aus|an|dreiKaesten|": ["50f58c6a0c7c211d", "8dd5696b666cfbed", "5477bc63acdf1c19"],
  "aus|aus|einKasten|ja": ["fa0eb275eeacb8f6", "156d8e0d75e5c1a8", "0f9880dcdf59b14c"],
  "aus|aus|einKasten|": ["395f0b70cf7ee9bf", "156d8e0d75e5c1a8", "931eedd889639300"],
  "aus|aus|dreiKaesten|ja": ["ff9889387a2bd17b", "8dd5696b666cfbed", "0f9880dcdf59b14c"],
  "aus|aus|dreiKaesten|": ["50f58c6a0c7c211d", "8dd5696b666cfbed", "931eedd889639300"],
};
// LAGE KLAR 23.12 (sans clé, défaut signalé par le Chef) : les empreintes de la Lage sont relevées à nouveau, « nicht gemessen » y est devenu la valeur et sa raison.
// h98 (conceptReste/FadenPremium.jsx, 23.12) : un seul sélecteur CSS a changé, [aujourd'hui, avant] ; tout autre octet reste comparé.
const FADEN = [".zp-raster.zp-raster[data-drei]:has(.zfp-offen)>:where(.zp-abschnitt,.zp-karte){grid-column:auto}", ".zp-raster.zp-raster[data-drei]:has(.zfp-offen)>*{grid-column:auto}"];
const ohneFadenCss = (s) => s.split(FADEN[0]).join(FADEN[1]);
const BASIS_LAGE = {
  "prod|null": "3c033ebd8140b69e", "prod|3": "f1b3e531b848a4ce", "prod|4": "6f653a107baf73f6",
  "kopfAus|null": "830d5da636c2e887", "kopfAus|3": "64de7ebe06563e57", "kopfAus|4": "1f9befdb851d1efb",
  "lesbar|null": "e7cded3545f95a41", "lesbar|3": "b65778ce84a2dc31", "lesbar|4": "73ca1ad276e1d2c9",
};
const LAGE_VARIANTEN = { prod: {}, kopfAus: { [KOPF]: "aus" }, lesbar: { [LESBAR]: "an" } };
// REPRISE K8/9/12 (fusion reprise/pose-1215c, 15.12) : sous hotfix:lesbar_1215 (AN en prod), la Lage (fermée, maillons 3 / 4) porte en plus le
// cadre R52 « Zeitraum … · Basis … · gemessen bis … (Schritt n von 7) » (<small data-lesbar="rahmen">, correction 8). La base
// devient « 2cfbe7e8a3 + K8/9/12 » : l'empreinte nouvelle ET, cadre retiré, l'empreinte de 2cfbe7e8a3 — seul le cadre diffère.
const BASIS_LAGE_K8912 = { "lesbar|null": "7e1915c8c42a5619", "lesbar|3": "b716f57bd18f8400", "lesbar|4": "5de10486a302f523" };   // k8912b @a7490a2172
const BASIS_LAGE_K8C = { "lesbar|null": "2ae57ba5659c3f9d", "lesbar|3": "c9ee346ea15c9a5e", "lesbar|4": "e4b60a41ea455a3f" };   // + E8 (K8c)
const OHNE_RAHMEN = (s) => s.replace(/<small data-lesbar="rahmen"[^>]*>[^<]*<\/small>/g, "");
// REPRISE K8c (registre Z · E8, 15.12) : sous lesbar, « Jeder Schritt im Vergleich zum Ziel » compte comme la Kette (g.ist,
// offen dit à part, KW ; sa feuille PILLE_CSS). Seul ce bloc change en plus du cadre : cadre, bloc et feuille retirés, l'empreinte de k8912b @a7490a2172.
const OHNE_K8 = (s) => OHNE_RAHMEN(s).replace(/<style>\nhtml \.zkr4-feuer>\.zkr4-feu:has[^<]*<\/style>/g, "").replace(/<div class="zkr4-block zkr4-breit" data-anker="zwilling\.leitstand\.ampel">[\s\S]*?<\/div>/g, "<div data-k8c=\"ampel\"></div>");
const BASIS_LAGE_K8C_OHNE = { "lesbar|null": "53cd82bdd3e15d5b", "lesbar|3": "8e60a0e30f095f02", "lesbar|4": "d93df9b97e71e8c2" };

describe("① R39 · clé AN : la Machbarkeit compte comme la Deckung", () => {
  it("un Kasten 3 × SI contre trois Kästen 1 × SI, une personne SI sûre : −2 des deux côtés, 1 bloc contre 2 ; couverture AN et AUS", async () => {
    // Or : mercredi 16.12., 3 postes SI ouverts, une seule personne SI (sûre) → 3 − 1 = 2 Posten sans personne sûre,
    // dans les deux présentations ; un Kasten = 1 bloc en défaut ; trois Kästen = 2 blocs en défaut (le 3ᵉ prend la personne).
    for (const abd of ["an", "aus"]) for (const [name, bloecke] of [["einKasten", 1], ["dreiKaesten", 2]]) {
      const { d, html } = await voraus({ ...W.PROD, [PAAR]: "an", [ABD]: abd, [NENNER]: "an" }, W.R39_DARSTELLUNG[name]());
      const { nennerKachel } = await nenner();
      const dk = kw51(d);
      expect([dk.bedarf, dk.kapazitaet, dk.defizit], `${abd} ${name} Deckung`).toEqual([3, 1, 2]);
      const w = d.o2.machbarkeit.wochen[0];
      expect(w.kw).toBe(51);
      expect(w.nenner, `${abd} ${name}`).toEqual({ offen: 3, ohneSicher: 2, fehlen: 2, zuBestaetigen: 0, bloecke, gemeinsam: true, ab: W.HEUTE });
      const fuss = `Posten fehlen · 3 offen · ${bloeckeText(bloecke)}`;
      expect(nennerKachel(w)).toEqual({ wert: "2", fuss, ton: "gefahr" });
      const { machbarkeitKachel } = await import("../../modules/zwillingRegler/q3/vorausO2.js");
      expect(machbarkeitKachel(w)).toEqual({ wert: "2", fuss, ton: "gefahr" });
      // registre Z (Z-VO2-02/03, E4) : le chiffre de la tuile = les Posten sans personne (wochePruefen) = le déficit de la Deckung
      expect([Number(machbarkeitKachel(w).wert), w.nenner.fehlen, dk.defizit], `${abd} ${name} Z`).toEqual([2, 2, 2]);
      expect(`${machbarkeitKachel(w).wert} ${machbarkeitKachel(w).fuss}`).toMatch(/^2 Posten fehlen · 3 offen/);
      expect(html).toContain(`<b>KW 51</b><strong>2</strong><span>${fuss}</span>`);
      const t = text(html);
      expect(t).toContain("−2 Posten fehlen · KW 51");
      expect(t).toContain("Deckung je KW KW 51 −2 Posten fehlen · Bedarf 3 · SI");
      expect(t).toContain(`Machbarkeit je KW KW 51 2 ${fuss} Gezählt wie „Deckung je KW“: Posten je Tag ab heute, noch nicht sicher besetzt — dort alle Posten des Plans, hier die offenen. Eine Person zählt je Zeitfenster nur einmal, über alle Blöcke. Block = eine Baustelle an einem Tag. Nichts wird geschrieben.`);
      expect(t).not.toMatch(/offen · machbar|Lücken? · 3 offen|größte Lücke/);
    }
  });

  it("Z-VO2-01 : le verbe s'accorde — « 1 · Posten fehlt » (2 postes, une personne), « 2 · Posten fehlen » ; la Deckung et le chiffre fort aussi", async () => {
    // Or : 2 postes SI le 16.12. (un Kasten 2 × SI, ou deux Kästen 1 × SI), une seule personne SI sûre → 2 − 1 = 1 Posten.
    const { fehlenWort } = await nenner();
    expect([0, 1, 2, 3].map(fehlenWort)).toEqual(["Posten fehlen", "Posten fehlt", "Posten fehlen", "Posten fehlen"]);
    const zwei = { einKasten: () => [W.r39Kasten("Baustelle Ost (erfunden)", 2, "06:00-14:00", ["100 SI", "100 SI"])],
      zweiKaesten: () => ["Baustelle Ost (erfunden)", "Baustelle West (erfunden)"].map((t) => W.r39Kasten(t, 2, "06:00-14:00", ["100 SI"])) };
    for (const [name, bloecke] of [["einKasten", 1], ["zweiKaesten", 1]]) {
      const { d, html } = await voraus({ ...W.PROD, [PAAR]: "an", [NENNER]: "an" }, zwei[name]());
      const { machbarkeitKachel } = await import("../../modules/zwillingRegler/q3/vorausO2.js");
      expect([kw51(d).bedarf, kw51(d).defizit], name).toEqual([2, 1]);
      expect(machbarkeitKachel(d.o2.machbarkeit.wochen[0]), name).toEqual({ wert: "1", fuss: `Posten fehlt · 2 offen · ${bloeckeText(bloecke)}`, ton: "gefahr" });
      const t = text(html);
      expect(t, name).toContain("−1 Posten fehlt · KW 51");
      expect(t, name).toContain("Deckung je KW KW 51 −1 Posten fehlt · Bedarf 2 · SI");
      expect(t, name).toContain(`Machbarkeit je KW KW 51 1 Posten fehlt · 2 offen · ${bloeckeText(bloecke)}`);
    }
    // et 2 : le pluriel (le monde R39, trois postes)
    const drei = await voraus({ ...W.PROD, [PAAR]: "an", [NENNER]: "an" }, W.R39_DARSTELLUNG.einKasten());
    expect(text(drei.html)).toContain("Machbarkeit je KW KW 51 2 Posten fehlen · 3 offen · in 1 Block");
  });

  it("la personne seulement « zu bestätigen » (Verfügbarkeit sans réponse) : −3 des deux côtés, dont 1 tenu à confirmer", async () => {
    // Or : aucune personne sûre → 3 Posten sans personne sûre ; la personne à confirmer en tient 1 → 2 sans personne du tout.
    for (const [name, bloecke] of [["einKasten", 1], ["dreiKaesten", 3]]) {
      const { d, html } = await voraus({ ...W.PROD, [PAAR]: "an", [NENNER]: "an" }, W.R39_DARSTELLUNG[name](), "");
      const dk = kw51(d);
      expect([dk.bedarf, dk.kapazitaet, dk.defizit], name).toEqual([3, 0, 3]);
      expect(d.o2.machbarkeit.wochen[0].nenner, name).toEqual({ offen: 3, ohneSicher: 3, fehlen: 2, zuBestaetigen: 1, bloecke, gemeinsam: true, ab: W.HEUTE });
      expect(html).toContain(`<strong>3</strong><span>Posten noch nicht sicher besetzt · 3 offen · ${bloeckeText(bloecke)} · 1 zu bestätigen</span>`);
      expect(text(html)).toContain("Deckung je KW KW 51 −3 Posten fehlen · Bedarf 3 · SI");
    }
  });

  it("un poste ouvert hier (lundi 14.12.) ne compte plus — la Deckung part d'aujourd'hui elle aussi", async () => {
    const gestern = () => [W.r39Kasten("Baustelle Ost (erfunden)", 0, "06:00-14:00", ["100 SI", "100 SI", "100 SI"])];
    const { d, html } = await voraus({ ...W.PROD, [PAAR]: "an", [NENNER]: "an" }, gestern());
    expect(d.abdeckung.wochen.some((w) => w.defizit > 0)).toBe(false);
    expect(d.o2.machbarkeit.wochen[0].nenner).toEqual({ offen: 0, ohneSicher: 0, fehlen: 0, zuBestaetigen: 0, bloecke: 0, gemeinsam: true, ab: W.HEUTE });
    expect(html).toContain("<b>KW 51</b><strong>✓</strong><span>ab heute kein Posten offen</span>");
    // AUS, la même semaine : la tuile d'aujourd'hui compte encore le poste d'hier
    const aus = await voraus({ ...W.PROD, [PAAR]: "an" }, gestern());
    expect(aus.html).toContain("<b>KW 51</b><strong>1</strong><span>Lücke · 3 offen</span>");
  });

  it("sans machbarkeit_paar : chaque bloc jugé seul, et la tuile le dit (jamais un faux « machbar »)", async () => {
    const { nennerKachel } = await nenner();
    const ein = await voraus({ ...W.PROD, [PAAR]: "aus", [NENNER]: "an" }, W.R39_DARSTELLUNG.einKasten());
    expect(ein.d.o2.machbarkeit.wochen[0].nenner).toEqual({ offen: 3, ohneSicher: 2, fehlen: 2, zuBestaetigen: 0, bloecke: 1, gemeinsam: false, ab: W.HEUTE });
    expect(nennerKachel(ein.d.o2.machbarkeit.wochen[0])).toEqual({ wert: "2", fuss: "Posten fehlen · 3 offen · in 1 Block · je Block einzeln geprüft", ton: "gefahr" });
    const drei = await voraus({ ...W.PROD, [PAAR]: "aus", [NENNER]: "an" }, W.R39_DARSTELLUNG.dreiKaesten());
    expect(nennerKachel(drei.d.o2.machbarkeit.wochen[0])).toEqual({ wert: "0", fuss: "Posten fehlen · 3 offen · je Block einzeln geprüft", ton: "warn" });
    expect(text(drei.html)).toContain("Jeder Block wird einzeln geprüft: dieselbe Person kann in zwei Blöcken zählen.");
  });
});

describe("② R39 · AUS : le Vorausblick d'aujourd'hui, à l'octet", () => {
  it("clé absente, « aus », « AN », vide : HTML et données identiques à la base (paar × couverture × présentation × réponse)", async () => {
    for (const paar of ["an", "aus"]) for (const abd of ["an", "aus"]) for (const name of ["einKasten", "dreiKaesten"]) for (const verf of ["ja", ""]) {
      for (const v of AUS_WERTE) {
        const { d, html } = await voraus(mit({ ...W.PROD, [PAAR]: paar, [ABD]: abd }, NENNER, v), W.R39_DARSTELLUNG[name](), verf);
        expect([sha(alteWorte(html)), sha(alteWorte(JSON.stringify(ohneOhneFunktion(d.o2, name === "einKasten" ? 1 : 3)))), sha(alteWorte(JSON.stringify(d.abdeckung)))], `${paar}|${abd}|${name}|${verf} · ${v}`).toEqual(BASIS_VB[`${paar}|${abd}|${name}|${verf}`]);
        expect(d.o2.machbarkeit.wochen.some((w) => "nenner" in w)).toBe(false);
      }
    }
  });
  it("les tuiles d'aujourd'hui (le constat R39) : « 1 · Lücke · 3 offen », « 2 · Lücken · 3 offen », « 3 · offen · machbar »", async () => {
    expect((await voraus({ ...W.PROD, [PAAR]: "an" }, W.R39_DARSTELLUNG.einKasten())).html).toContain("<strong>1</strong><span>Lücke · 3 offen</span>");
    expect((await voraus({ ...W.PROD, [PAAR]: "an" }, W.R39_DARSTELLUNG.dreiKaesten())).html).toContain("<strong>2</strong><span>Lücken · 3 offen</span>");
    expect((await voraus({ ...W.PROD, [PAAR]: "aus" }, W.R39_DARSTELLUNG.dreiKaesten())).html).toContain("<strong>3</strong><span>offen · machbar</span>");
  });
});

describe("③ R51 · clé AN : « 69 Std. zu prüfen », jamais une perte définitive", () => {
  it("le héros : 280,5 − 211,5 = 69 Std. zu prüfen ; 211,5 von 280,5 Std. bestätigt (75,4 %) · KW 51 ; la suite dite telle qu'elle est", async () => {
    await lade({ ...W.PROD, [PRUEFEN]: "an" });
    const { leitstandRechnen } = await import("../../modules/zwillingRegler/leitstandPremium/modell.js");
    const { heldPruefen } = await import("../../lib/hotfixPruefenStattVerlust1215.js");
    const x = leitstandRechnen(W.r51Daten(), [], W.HEUTE, "woche");
    expect(x.kette.glieder.map((g) => [g.nr, g.gemessen, g.gemessen ? g.wirksam : null, g.gemessen ? g.verlust : null, !!g.geschaetzt]))
      .toEqual([[1, true, 280.5, 0, false], [2, true, 280.5, 0, false], [3, true, 211.5, 69, false], [4, true, 0, 211.5, true], [5, false, null, null, false], [6, false, null, null, false], [7, false, null, null, false]]);
    const ph = heldPruefen(x.kette, { kw: "KW 51" });
    expect(ph).toMatchObject({ zuPruefen: 69, bewiesen: 211.5, basis: 280.5, satz: "69 Std. zu prüfen.", zahl: "75,4 %", zahlText: "bestätigt", fuss: "211,5 von 280,5 Std. bestätigt · KW 51" });
    expect(ph.text).toBe("211,5 von 280,5 Std. bestätigt (75,4 %) · KW 51. Danach: „Durchgeführt“ geschätzt; „Nachgewiesen“, „Freigegeben“, „Bilanz“ noch ohne Stunden. Nichts davon gilt als endgültig verloren.");
  });

  it("rendu fermé et maillons 3 / 4 ouverts, frise AN et AUS, lesbar AN : les mots « zu prüfen », la base, la semaine", async () => {
    for (const [nom, extra] of Object.entries(LAGE_VARIANTEN)) for (const offen of [null, 3, 4]) {
      const t = text(await lage({ ...W.PROD, ...extra, [PRUEFEN]: "an" }, offen));
      const m = `${nom} · ${offen}`;
      expect(t, m).toContain("69 Std. zu prüfen. Diese Woche, nur abgeschlossene Tage (bis gestern). 211,5 von 280,5 Std. bestätigt (75,4 %) · KW 51. Danach: „Durchgeführt“ geschätzt; „Nachgewiesen“, „Freigegeben“, „Bilanz“ noch ohne Stunden. Nichts davon gilt als endgültig verloren.");
      expect(t, m).toContain("75,4 % bestätigt 211,5 von 280,5 Std. bestätigt · KW 51 · Stand");
      expect(t, m).toMatch(nom === "kopfAus" ? /69 Std\. weniger als „Geplant“ · Engpass/ : /69 Std\. weniger · Engpass/);   // sans frise : la colonne nomme sa base
      expect(t, m).toMatch(nom === "kopfAus" ? /≈ 211,5 Std\. weniger als „Bestätigt“ · geschätzt/ : /≈ 211,5 Std\. weniger · geschätzt/);
      // E7 (registre Z) : « zu prüfen » ne nomme qu'une grandeur, 69 ; l'écart au Soll et le Gewicht disent leur base en mots
      expect([...new Set([...t.matchAll(/(\d[\d.,]*) (?:Std\.|Stunden) zu prüfen|zu prüfen (\d[\d.,]*)/g)].map((x) => x[1] || x[2]))], m).toEqual(["69"]);
      expect(t, m).toMatch(/Stunden zu prüfen 69 Stunden/);
      expect(t, m).toContain("Hier hängt es gerade Bestätigung 69 Std. unter dem Soll von „Bestätigt“");
      expect(t, m).toContain("Soll 280,5 Std. · 280,5 Std. weniger von „Beauftragt“ bis „Durchgeführt“ (geschätzt)");
      if (nom !== "kopfAus") expect(t, m).toContain("Engpass: 3. Bestätigt · 69 Std. unter dem Soll von „Bestätigt“");
      expect(t, m).toContain("Stunden zu prüfen 69 Stunden 211,5 von 280,5 Std. bestätigt · KW 51");
      expect(t.replace("Nichts davon gilt als endgültig verloren.", ""), m).not.toMatch(/Verlust|verloren|Verloren|verliert/);
      expect(t, m).not.toMatch(/− (69|211,5|45|24|8|7,5|138) Std\.(?! unter Soll)/);
      expect(t, m).not.toMatch(/das Ende der Kette nicht|Fehlende Stunden diese Woche|0 % bis zum Ende der Kette/);
      if (offen === 3) {   // les annulations retrouvables : par chantier, sans signe de perte
        expect(t, m).toContain("Weniger je Projekt Bahnübergang km 8,4 (erfunden) 45 Std.");
        expect(t, m).toContain("Weiche 3 · Ostbahnhof (erfunden) 24 Std.");
        if (nom !== "kopfAus") expect(t, m).toContain("3. Bestätigt · 211,5 Std. · 69 Std. weniger");   // l'en-tête du maillon ouvert de la frise (sans frise : la colonne, plus haut)
      }
    }
  });

  it("la chaîne elle-même ne change pas : leitstandRechnen identique hors tuiles, clé AN et AUS ; les tuiles du modèle (Z-MON-04)", async () => {
    const ohne = ({ kacheln, ...rest }) => JSON.stringify(rest);
    const txt = (k) => JSON.stringify(k);
    await lade(W.PROD);
    const a = (await import("../../modules/zwillingRegler/leitstandPremium/modell.js")).leitstandRechnen(W.r51Daten(), [], W.HEUTE, "woche");
    await lade({ ...W.PROD, [PRUEFEN]: "an" });
    const b = (await import("../../modules/zwillingRegler/leitstandPremium/modell.js")).leitstandRechnen(W.r51Daten(), [], W.HEUTE, "woche");
    expect(ohne(b)).toBe(ohne(a));
    expect(txt(a.kacheln)).toMatch(/69 Std\. unter Soll/);   // aujourd'hui (le constat)
    // Z-MON-04 : la tuile « Stunden zu prüfen » 69 ; « Hier hängt es gerade » dit sa base (E7), jamais « zu prüfen » une 2ᵉ fois
    expect(b.kacheln.find((k) => k.key === "luecke")).toMatchObject({ titel: "Stunden zu prüfen", wert: 69, unter: "211,5 von 280,5 Std. bestätigt · KW 51" });
    expect(b.kacheln.find((k) => k.key === "engpass").unter).toBe("69 Std. unter dem Soll von „Bestätigt“");
    expect(txt(b.kacheln)).not.toMatch(/69 Std\. unter Soll|verloren|Std\. zu prüfen/);
    expect(b.kacheln.map((k) => k.key)).toEqual(a.kacheln.map((k) => k.key));
  });
});

describe("④ R51 · AUS : la Lage d'aujourd'hui, à l'octet", () => {
  it("clé absente, « aus », « AN », vide : HTML identique à la base, fermé et maillons 3 / 4 ouverts, frise AN et AUS, lesbar AN", async () => {
    for (const [nom, extra] of Object.entries(LAGE_VARIANTEN)) for (const offen of [null, 3, 4]) for (const v of AUS_WERTE) {
      const html = ohneNie(ohneFadenCss(ohneBilanzRem(ohneKetteCss(await lage(mit({ ...W.PROD, ...extra }, PRUEFEN, v), offen)))), offen, nom !== "kopfAus").replaceAll("Std. aus beendeten Schichten · gemessen bis", "Std. beauftragt · gemessen bis"), k = `${nom}|${offen}`;   /* Z2 (24.12.) : la base compte des Schichten finies, pas un Auftrag ; le mot d’hier est remis avant l’empreinte */
      if (k in BASIS_LAGE_K8912) {
        expect(html).toContain('data-lesbar="rahmen"');
        expect(sha(html), `${k} · ${v} (base + K8/9/12 + E8)`).toBe(BASIS_LAGE_K8C[k]);
        expect(html).toContain('data-anker="zwilling.leitstand.ampel"');
        expect(sha(OHNE_K8(html)), `${k} · ${v} (cadre et bloc E8 retirés = k8912b, empreinte ${BASIS_LAGE_K8912[k]} avant E8)`).toBe(BASIS_LAGE_K8C_OHNE[k]);
      } else expect(sha(html), `${k} · ${v}`).toBe(BASIS_LAGE[k]);
    }
  });
  it("les mots d'aujourd'hui (le constat R51) : « erreichen 280,5 Std. das Ende der Kette nicht », « − 69 Std. · Engpass »", async () => {
    const t = text(await lage(W.PROD));
    expect(t).toContain("Von 280,5 Std. beauftragt erreichen 280,5 Std. das Ende der Kette nicht.");
    expect(t).toContain("− 69 Std. · Engpass");
    expect(t).toContain("− 211,5 Std.");
  });
});

describe("⑤ les modules purs ne lèvent jamais ; carte illisible = AUS", () => {
  it("carte qui lève, entrées absentes ou fausses : AUS et des valeurs sûres", async () => {
    vi.resetModules();
    (await import("../../lib/schalterKarte.js")).schalterLeserSetzen(() => { throw new Error("carte illisible (erfunden)"); });
    const N = await import("../../lib/hotfixAbdeckungNenner1215.js");
    const P = await import("../../lib/hotfixPruefenStattVerlust1215.js");
    expect(N.nennerAn()).toBe(false);
    expect(P.pruefenAn()).toBe(false);
    expect(P.pw("Verlust")).toBe("Verlust");
    expect(P.pw("− ")).toBe("− ");
    expect(P.mitPruefen({ fuss: "x" }, { nr: 3 })).toEqual({ fuss: "x" });
    for (const x of [null, undefined, {}, { gelesen: true }, { gelesen: true, zeilen: [null, { offen: "x" }, { offen: 2, fehlt: 5, iso: "2026-12-20", zugeteilt: null }] }]) expect(() => N.machbarkeitNenner(x, "kein Datum")).not.toThrow();
    expect(N.machbarkeitNenner({ gelesen: true, zeilen: [{ offen: 2, fehlt: 5, iso: "2026-12-20", block: 0 }] }, null)).toEqual({ offen: 2, ohneSicher: 2, fehlen: 2, zuBestaetigen: 0, bloecke: 1, gemeinsam: false, ab: null });
    for (const x of [null, {}, { gelesen: true }, { gelesen: true, nenner: {} }]) expect(() => N.nennerKachel(x)).not.toThrow();
    expect(N.deckungFuss(null)).toBe("");
    for (const x of [null, {}, { glieder: [{}] }, { glieder: [{ nr: 1, gemessen: true, wirksam: 10 }] }, { glieder: "x" }]) expect(P.heldPruefen(x)).toBe(null);
    for (const x of [null, undefined, {}, { gemessen: true }]) { expect(() => P.passageText(x)).not.toThrow(); expect(() => P.verlustText(x)).not.toThrow(); }
    expect(P.pruefenKacheln(null, {})).toBe(null);
    expect(P.passageText({ nr: 3, gemessen: true, verlust: 2, offen: 5 })).toBe("2 Std. weniger · 5 Std. offen");
    expect(P.verlustText({ verlust: 2 }, undefined, { label: "Geplant" })).toBe("2 Std. weniger als „Geplant“");
    expect(P.unterSollText(107.2, "Durchgeführt")).toBe("107,2 Std. unter dem Soll von „Durchgeführt“");
    for (const x of [null, {}, { glieder: "x" }]) expect(() => P.gewichtText(x, x)).not.toThrow();
    expect(P.gewichtText({ verlust_h: 107.2, glieder: [3, 4] }, { glieder: [{ label: "Beauftragt" }, { label: "Geplant" }, { label: "Bestätigt" }, { label: "Durchgeführt" }] })).toBe("107,2 Std. weniger von „Geplant“ bis „Durchgeführt“");
    expect(P.passageText({ nr: 3, gemessen: true, verlust: 0, offen: 5 })).toBe("5 Std. offen");
    expect(P.passageText({ nr: 3, gemessen: true, verlust: 0 })).toBe("alle angekommen");
  });
});

describe("⑦ E7 · le monde W1L du registre Z (KW 50, carte « train ») : « zu prüfen » = 563,2 seulement ; 107,2 dit sa base", () => {
  it("héros et tuile 563,2 zu prüfen ; Engpass, « Hier hängt es gerade », Gewicht : 107,2 unter dem Soll / weniger, base en mots", async () => {
    vi.resetModules();
    const Z = await import("../zahlen-1215/welt.js");
    vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date(Z.JETZT));
    const ls = new Map();
    vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; }, clear: () => ls.clear() });
    try {
      const M = await import("../zahlen-1215/_messen.js");
      await M.karteSetzen("train");
      const t = await M.lageText();
      expect([...new Set([...t.matchAll(/(\d[\d.,]*) (?:Std\.|Stunden) zu prüfen|zu prüfen (\d[\d.,]*)/g)].map((x) => x[1] || x[2]))]).toEqual(["563,2"]);
      expect(t).toContain("563,2 Std. zu prüfen.");
      expect(t).toContain("Stunden zu prüfen 563,2 Stunden 0 von 563,2 Std. in der Bilanz · KW 50");
      expect(t).toContain("Hier hängt es gerade Durchführung 107,2 Std. unter dem Soll von „Durchgeführt“");
      expect(t).toContain("Engpass: 4. Durchgeführt · 107,2 Std. unter dem Soll von „Durchgeführt“");
      expect(t).toContain("Soll 563,2 Std. · 107,2 Std. weniger von „Beauftragt“ bis „Durchgeführt“");
      expect(t).toContain("67,2 Std. weniger");
      expect(t).toContain("40 Std. weniger · 176 Std. offen · Engpass");
      expect(t).not.toMatch(/107,2 Std\. zu prüfen|zu prüfen 107,2|− 107,2/);
    } finally { vi.useRealTimers(); }
  });
});

describe("⑥ fichiers", () => {
  const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
  const n = (s) => (s.endsWith("\n") ? s.split("\n").length - 1 : s.split("\n").length);
  const ZR = "src/modules/zwillingRegler";
  const BERUEHRT = [`${ZR}/q3/vorausO2.js`, `${ZR}/q3/VorausO2.jsx`, `${ZR}/premium/VorausblickPremium.jsx`, `${ZR}/leitstandPremium/LeitstandPremium.jsx`,
    `${ZR}/leitstandPremium/KetteKopf.jsx`, `${ZR}/leitstandPremium/KetteImLeitstand.jsx`, `${ZR}/premium/kachelHf1214.jsx`, `${ZR}/conceptReste/PremiumReste.jsx`, `${ZR}/leitstandPremium/modell.js`];
  const NEU = ["src/lib/hotfixAbdeckungNenner1215.js", "src/lib/hotfixPruefenStattVerlust1215.js"];
  it("lignes complétées, aucune ajoutée (comptées contre la base) ; LeitstandPremium 236 ; imports jamais derrière un « // »", () => {
    for (const f of BERUEHRT) expect(n(lies(f)), f).toBe(n(execFileSync("git", ["show", `${BASIS}:${f}`], { encoding: "utf8", maxBuffer: 1 << 26 })));
    expect(n(lies(`${ZR}/leitstandPremium/LeitstandPremium.jsx`))).toBe(236);
    for (const f of BERUEHRT) for (const l of lies(f).split("\n")) for (const m of ["hotfixAbdeckungNenner1215.js", "hotfixPruefenStattVerlust1215.js"]) {
      if (l.includes(m) && l.includes("//")) expect(l.indexOf("//"), f).toBeGreaterThan(l.indexOf(m));
    }
  });
  it("modules neufs : purs, ni px (sauf 1px), ni #000, ni <select>, ni date à saisir ; jamais la paie", () => {
    for (const f of NEU) {
      const s = lies(f);
      expect(s.replace(/\b1px\b/g, ""), f).not.toMatch(/\d\s*px\b|#000\b|<select|type="(date|time)"/);
      expect(s, f).not.toMatch(/from ["'][^"']*(lohn|Abwesenheiten|react)/i);
    }
  });
  it("les deux fiches : la clé, ce qu'elle fait, le Rückweg", () => {
    for (const [k, f] of [[NENNER, "docs/schalter/hotfix-abdeckung-nenner-1215.md"], [PRUEFEN, "docs/schalter/hotfix-pruefen-statt-verlust-1215.md"]]) {
      const s = lies(f);
      expect(s).toContain(k);
      expect(s).toMatch(/Rückweg/);
      expect(s).toMatch(/AUS/);
    }
  });
});
