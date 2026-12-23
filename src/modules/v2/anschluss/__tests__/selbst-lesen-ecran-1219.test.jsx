// fix:v2_selbst_lesen_1219 — la V2 lit elle-même les sources non-paie quand aucun Wochenplan n'a été ouvert.
// ① AUS = octet identique à l'avant (avant = les fichiers du lot tels qu'ils étaient au commit d'avant le lot, CALCULÉ ici
//    par git — jamais un sha figé), + contre-épreuve (AN : le rendu diffère, la comparaison le voit).
// ② AN, Wochenplan jamais ouvert : Stammdaten, Verfügbarkeit, Abwesenheiten, Qualifikationen, MA-Dokumente lus et affichés ;
//    Wochenplan « nicht gelesen » avec sa raison ; Mein Zwilling ne dit jamais « Keine eigene Aufgabe offen ».
// ③ aucune écriture : sSet jamais appelé. ④ aucune source de paie lue (clés demandées, champs des Stammdaten).
// ADAPTÉ AU TRAIN (K-BANCS-PROD-T5, ajout COORD3 22:50Z) : l'avant n'est plus « le parent du commit qui a ajouté la fiche » (sur un
//    train qui porte les 2 commits de la fiche, prod et essai, ce parent est côté prod et ignore l'essai d5ad28b54b, C2-ZUGANG F12 :
//    style inline retiré de ol.v2l-kette dans V2LageVoll.jsx → faux rouge). L'avant = l'ARBRE MOINS UNE LISTE FERMÉE des blocs du
//    lot selbst-lesen dans les 3 fichiers hôtes, chaque bloc trouvé EXACTEMENT une fois (sinon « NON PROUVÉ »). Mêmes assertions.
//    Contre-épreuves : bloc doublé/absent → NON PROUVÉ ; avant « non adapté » (le style F12 remis dans l'avant) → ROUGE.
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, afterEach, afterAll, vi } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";

const sGet = vi.fn();
const sSet = vi.fn();
vi.mock("../../../../lib/storage.js", async (orig) => ({ ...(await orig()), sGet: (...a) => sGet(...a), sSet: (...a) => sSet(...a) }));   // le reste de la porte tel quel (d'autres modules l'importent) ; lecture et écriture espionnées
// les modules que zusatzAnstossen charge à la demande : remplacés SANS charger l'original (leur graphe tire la paie)
vi.mock("../../../fuhrpark/logic.js", () => ({ fahrzeugNutzungssperre: () => null, fuehrerscheinStatus: () => null }));
vi.mock("../../../fahrgemeinschaft/logic.js", () => ({ sitzplaetze: () => 0 }));
vi.mock("../../../material/logic.js", () => ({ artikelStand: () => null, materialVerlauf: () => [] }));
vi.mock("../../../unterkunft/entscheidung.js", () => ({ suchLinks: () => [], suchFiche: () => null }));
vi.mock("../../../einsatzsteuerung/wochePruefen.js", () => ({ wochePruefen: () => null }));
vi.mock("../../../zwillingRegler/stand.js", () => ({ verteilungStand: () => null }));
vi.mock("../../../verwaltung/medizinUrteil.js", () => ({ medizinVerdeckt: () => false }));

import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { appStand, appStandSelbst, appStandTeilMelden, appStandMelden, _appStandLeeren } from "../appStand.js";
import { _zusatzLeeren, v2ZusatzMelden } from "../zusatz.js";
import { appTorSetzen, _appTorLeeren } from "../../kern/appTor.js";
import { selbstLesen, selbstMelden, sdOhnePaie, paieSchluessel, _selbstLeeren, SELBST_SCHLUESSEL, V2_SELBST_LESEN, NICHT_SELBST } from "../selbstLesen.js";
import { selbstAnstossen, selbstQuellen } from "../selbstHook.js";
import { QuellenBand } from "../QuellenBand.jsx";
import { V2LageVoll } from "../../ansicht/lage/V2LageVoll.jsx";
import { V2MeinZwilling } from "../../ansicht/mz/V2MeinZwilling.jsx";
import { aktuellerLeser } from "../sicht.js";
import { echtStand } from "./_echtWelt.js";
import { alsProfil } from "./_rechte.js";

const WURZEL = process.cwd();
const ECHT = "concept:v2_echte_daten_1217";
const PAIE = /lohn|gehalt|stundensatz|verg(ue|ü)tung|zuschl|entgelt|tarif|abrechnung/i;
afterEach(() => { schalterLeserSetzen(null); _appStandLeeren(); _zusatzLeeren(); _selbstLeeren(); _appTorLeeren(); sGet.mockReset(); sSet.mockReset(); });
// la porte de l'app telle que la remplit src/lib/v2Zufuhr.js là où elle existe (A61) : même sGet espionné ; ailleurs, QuellenBand charge storage.js (remplacé ci-dessus)
const porte = () => appTorSetzen({ v2Zufuhr: () => ({ v2ZusatzLaden: ({ an, sofort }) => v2ZusatzMelden((k, d) => sGet(k, d), { an, sofort }) }) });

/** Ce que l'app range (stockage simulé) : les sources non-paie, plus des champs de paie qui ne doivent jamais passer. */
function speicher() {
  const s = echtStand();
  const sd = { ...s.sd, lohnsaetze: { A: 99 }, mitarbeiter: s.sd.mitarbeiter.map((m) => ({ ...m, stundenlohn: 17.5, lohnGruppe: "L3", gehalt: 3000 })) };
  const vw = { dokumentTypen: [], schulungen: [], maDokumente: [] };
  return { "app:stammdaten": sd, "state:verf": s.verf, "state:antraege": [], "state:qualis": s.qualis, "state:verwaltung": vw };
}
const lesenAus = (db) => async (k, d) => (k in db ? db[k] : d);

// ---------- ① AUS octet identique : l'avant calculé par git ----------
const LOT = ["src/modules/v2/anschluss/QuellenBand.jsx", "src/modules/v2/anschluss/appStand.js", "src/modules/v2/ansicht/lage/V2LageVoll.jsx"];
// LISTE FERMÉE des blocs du lot selbst-lesen dans les 3 fichiers hôtes (« nachher » = avec le lot, « vorher » = sans).
export const BLOECKE = Object.freeze({
  "src/modules/v2/anschluss/QuellenBand.jsx": [
    { nachher: 'import { useSelbstStand } from "./selbstHook.js"; import { NICHT_SELBST } from "./selbstLesen.js";   /* fix:v2_selbst_lesen_1219 (AUS : null, rien lu) */ ', vorher: "" },
    { nachher: "const SELBST_SATZ = `Noch kein Wochenplan geöffnet: Wochenplan nicht gelesen (${NICHT_SELBST[0].grund}) Die übrigen Quellen liest die V2 selbst, nur lesend.`;   // fix:v2_selbst_lesen_1219\n", vorher: "" },
    // 848a4525a13 (K-HORS-LISTE, 20.12) : la ligne du lot est repliée sur celle du useEffect d'hier — le bloc est la fin de cette ligne
    { nachher: " const selbst = useSelbstStand(stand, L);   // fix:v2_selbst_lesen_1219 AN, sans plan : les sources lues par la V2 elle-même (le Wochenplan reste non lu)", vorher: "" },
    { nachher: "useMemo(() => (selbst ? { ...echtLesen(selbst, { heute: heuteIso() }), gelesen: false, selbst: true } : L.darf.plan && (!laufWorkerAn() || laufBereit(stand, { heute: heuteIso() })) ? echtLesen(stand, { heute: heuteIso() }) : null), [stand, L, selbst]);",
      vorher: "useMemo(() => (L.darf.plan && (!laufWorkerAn() || laufBereit(stand, { heute: heuteIso() })) ? echtLesen(stand, { heute: heuteIso() }) : null), [stand, L]);" },
    { nachher: '{tt(q.selbst ? (wocheSelbstAn() ? SELBST_SATZ_1221 : SELBST_SATZ) : "Noch kein Wochenplan geöffnet: die Daten sind nicht gelesen.")}', vorher: '{tt("Noch kein Wochenplan geöffnet: die Daten sind nicht gelesen.")}' },   // + fix:v2_wochenplan_selbst_1221 (C2-WOCHE, 21.12) : l'avant = sans les deux lots
    // 257dcc3c461 (V2-MESSWERT, fix:v2_messwert_luecken_1220) : la ligne MesswertBand garde le cas selbst-lesen ; sans le lot, q.selbst n'existe pas
    { nachher: "sollIstAusLauf(q.gelesen && !q.selbst ? laufBereit(", vorher: "sollIstAusLauf(q.gelesen ? laufBereit(" },
    // C2-WOCHE (fix:v2_wochenplan_selbst_1221, 21.12) : les blocs du lot voisin, retirés aussi (l'avant = sans les deux lots)
    { nachher: "import { wocheSelbstAn, wocheSelbstAnstossen, NEU_LESEN_MS as WOCHE_NEU_MS } from \"./wocheSelbst1221.js\"; const useWocheSelbst = () => useEffect(() => { if (!wocheSelbstAn()) return undefined; wocheSelbstAnstossen({ abstand: 60000 }); const t = setInterval(() => wocheSelbstAnstossen({ abstand: 60000 }), WOCHE_NEU_MS); return () => clearInterval(t); }, []); const SELBST_SATZ_1221 = \"Wochenplan noch nicht gelesen: die App lädt die Woche. Die übrigen Quellen liest die V2 selbst, nur lesend.\";   /* fix:v2_wochenplan_selbst_1221 AN : la V2 fait lire le Wochenplan par l app (porte v2Zufuhr) ; plus de « bitte die Woche öffnen » ; AUS : rien */ ", vorher: "" },
    { nachher: "export const useAppStand = () => { useWocheSelbst(); return useSyncExternalStore(appStandAbonnieren, appStand, appStand); };   // fix:v2_wochenplan_selbst_1221 : AUS → useWocheSelbst ne fait rien", vorher: "export const useAppStand = () => useSyncExternalStore(appStandAbonnieren, appStand, appStand);" },
  ],
  "src/modules/v2/anschluss/appStand.js": [
    { nachher: `// fix:v2_selbst_lesen_1219 (AUS : jamais rempli → \`appStandSelbst()\` rend null, \`appStand()\` inchangé) — ce que la V2 a lu
// ELLE-MÊME (selbstLesen.js : Stammdaten, Verfügbarkeit, Abwesenheiten, Qualifikationen, par sGet, lecture seule) quand
// aucun Wochenplan n'a été ouvert. JAMAIS mêlé au plan : \`appStand()\` reste null tant que le relais du plan n'a rien
// déposé (les écrans qui calculent des verdicts disent donc toujours « nicht gelesen ») ; seules les bandes des sources
// le lisent. \`weeks\` reste null : le Wochenplan ne se lit que par la planification de l'app (le fichier de la semaine, interdit ici).
const SELBST_FELDER = ["sd", "verf", "antraege", "qualis"];
let SELBST = null;
let SELBST_MIT = null;
export function appStandSelbstMelden(t, { an = v2EchteDatenAn, jetzt = uhr } = {}) {
  if (!an() || !t || typeof t !== "object") return false;
  const neu = Object.fromEntries(SELBST_FELDER.map((k) => [k, t[k] ?? null]));
  if (SELBST && SELBST_FELDER.every((k) => SELBST[k] === neu[k])) return false;
  zeitenSetzen(SELBST, neu, SELBST_FELDER, jetzt());
  SELBST = Object.freeze(neu);
  SELBST_MIT = null;
  VERSION += 1;
  wecken();
  return true;
}
/** L'état lu par la V2 elle-même (+ les parts des autres hôtes), sans plan : \`weeks\` et \`week\` null, \`selbst: true\`. */
export const appStandSelbst = () => {
  if (!SELBST) return null;
  if (!SELBST_MIT || SELBST_MIT.teil !== TEIL) SELBST_MIT = { teil: TEIL, wert: Object.freeze({ weeks: null, week: null, ...SELBST, ...(TEIL || {}), selbst: true }) };
  return SELBST_MIT.wert;
};
`, vorher: "" },
    { nachher: "MIT = null; SELBST = null; SELBST_MIT = null; ZEITEN", vorher: "MIT = null; ZEITEN" },
  ],
  "src/modules/v2/ansicht/lage/V2LageVoll.jsx": [
    { nachher: ' import { useSelbstStand, selbstQuellen } from "../../anschluss/selbstHook.js";   /* fix:v2_selbst_lesen_1219 */', vorher: "" },
    { nachher: "  const selbst = useSelbstStand(stand, leser);   // fix:v2_selbst_lesen_1219 AN, sans plan : l'état des sources lues par la V2 elle-même (AUS : null)\n", vorher: "" },
    { nachher: "quellen: (selbst && selbstQuellen(selbst, leser, { heute: tag })) || l.quellen || {},", vorher: "quellen: l.quellen || {}," },
    { nachher: "}).daten, [an, stand, leser, selbst]);", vorher: "}).daten, [an, stand, leser]);" },
    // C2-ROUGES-URGENT (21.12) : C2-WOCHE d816a64da40 (fix:v2_wochenplan_selbst_1221) lit `stand` AVANT `r` et l'ajoute aux
    // dépendances de `r` ; son commentaire nomme le lot voisin. Comme pour QuellenBand : l'avant = sans les deux lots (lignes d'avant d816a64da40^).
    { nachher: "  const stand = useLaufRuhig(useAppStand(), heuteIso());   // (fix:v2_wochenplan_selbst_1221 : lu AVANT r — un nouveau relais relit la porte de confirmation ; AUS : même r)\n  const r = useMemo(() => { if (lage == null) return null; try { return ohneUngeleseneBestaetigung(lage); } catch { return null; } }, [lage, stand]);   // T4 : le résultat déposé par l'hôte ; R2 I161b (AUS : même objet) ; sans hôte : rien de mesuré\n",
      vorher: "  const r = useMemo(() => { if (lage == null) return null; try { return ohneUngeleseneBestaetigung(lage); } catch { return null; } }, [lage]);   // T4 : le résultat déposé par l'hôte ; R2 I161b (AUS : même objet) ; sans hôte : rien de mesuré\n  const stand = useLaufRuhig(useAppStand(), heuteIso());\n" },   // + C2-VITESSE (23.12, perf:app_tempo_1223) : useLaufRuhig dans les deux, un AUTRE lot (AUS : le même objet)
  ],
});
/** L'arbre moins la liste fermée : chaque bloc trouvé EXACTEMENT une fois, sinon NON PROUVÉ. */
export function ohneBloecke(quelle, bloecke, datei = "") {
  let out = quelle;
  for (const b of bloecke) {
    const n = out.split(b.nachher).length - 1;
    if (n !== 1) throw new Error(`NON PROUVÉ : bloc trouvé ${n} fois (attendu 1) : ${datei} ${JSON.stringify(b.nachher.slice(0, 60))}`);
    out = out.replace(b.nachher, () => b.vorher);
  }
  return out;
}
const TMP = path.join(WURZEL, "src/modules/v2/anschluss/__tests__", `__avant_selbst_${process.pid}`);
afterAll(() => { fs.rmSync(TMP, { recursive: true, force: true }); });
/** Écrit les fichiers du lot tels qu'à l'avant (arbre − liste fermée), imports relatifs réécrits vers les originaux (sauf entre
 *  fichiers du lot). `marke` : suffixe des noms (une autre variante = d'autres modules) ; `nachbessern(rel, src)` : contre-épreuve. */
function avantSchreiben({ marke = "", nachbessern = null } = {}) {
  fs.mkdirSync(TMP, { recursive: true });
  const ziel = (rel) => path.join(TMP, `${marke}${rel.replace(/\//g, "__")}`);
  for (const rel of LOT) {
    let src = ohneBloecke(fs.readFileSync(path.join(WURZEL, rel), "utf8"), BLOECKE[rel], rel);
    if (nachbessern) src = nachbessern(rel, src);
    src = src.replace(/(from\s+|import\()(["'])(\.{1,2}\/[^"']+)\2/g, (m, pre, q, spec) => {
      const abs = path.resolve(path.dirname(path.join(WURZEL, rel)), spec);
      const relZiel = path.relative(WURZEL, abs).replace(/\\/g, "/");
      return `${pre}${q}${LOT.includes(relZiel) ? ziel(relZiel) : abs}${q}`;
    });
    fs.writeFileSync(ziel(rel), src);
  }
  return { datei: ziel };
}

describe("0 · l'avant : l'arbre moins la liste fermée", () => {
  it("chaque bloc trouvé exactement une fois ; l'avant ne parle plus du lot selbst-lesen", () => {
    for (const rel of LOT) {
      const q = fs.readFileSync(path.join(WURZEL, rel), "utf8");
      for (const b of BLOECKE[rel]) expect(q.split(b.nachher).length - 1, rel).toBe(1);
      expect(ohneBloecke(q, BLOECKE[rel], rel).replace(/fix:v2_wochenplan_selbst_1221/g, ""), rel).not.toMatch(/selbst|SELBST/i);   // C2 22.12 : le nom de la clé d'un AUTRE lot (C2-WOCHE 3, V2LageVoll.jsx) n'est pas le lot selbst-lesen
    }
  });
  it("contre-épreuve : un bloc DOUBLÉ ou ABSENT → NON PROUVÉ", () => {
    for (const rel of LOT) {
      const q = fs.readFileSync(path.join(WURZEL, rel), "utf8");
      for (const b of BLOECKE[rel]) {
        expect(() => ohneBloecke(q + b.nachher, BLOECKE[rel], rel)).toThrow(/NON PROUVÉ.*2 fois/);
        expect(() => ohneBloecke(q.replace(b.nachher, ""), BLOECKE[rel], rel)).toThrow(/NON PROUVÉ.*0 fois/);
      }
    }
  });
});

describe("① AUS = octet identique (avant calculé), contre-épreuve", () => {
  it("QuellenBand et V2LageVoll : clé AUS, sans plan puis avec plan → même rendu que l'avant", async () => {
    const { datei } = avantSchreiben();
    const A_qb = await import(/* @vite-ignore */ datei(LOT[0]));
    const A_st = await import(/* @vite-ignore */ datei(LOT[1]));
    const A_lv = await import(/* @vite-ignore */ datei(LOT[2]));
    alsProfil("einsatzleiter");
    for (const karte of [{}, { [ECHT]: "an" }, { [V2_SELBST_LESEN]: "aus", [ECHT]: "an" }]) {
      schalterLeserSetzen(() => karte);
      // sans plan, même si une lecture autonome a été tentée (clé AUS : rien déposé)
      await selbstMelden(lesenAus(speicher()), { sofort: true });
      expect(appStandSelbst()).toBe(null);
      expect(r(h(QuellenBand))).toBe(r(h(A_qb.QuellenBand)));
      expect(r(h(V2LageVoll, { daten: null, faelle: [], heute: "2026-12-15" }))).toBe(r(h(A_lv.V2LageVoll, { daten: null, faelle: [], heute: "2026-12-15" })));
      // avec plan
      const s = echtStand();
      appStandMelden(s); A_st.appStandMelden(s);
      expect(r(h(QuellenBand))).toBe(r(h(A_qb.QuellenBand)));
      _appStandLeeren(); A_st._appStandLeeren(); _selbstLeeren();
    }
  });
  it("contre-épreuve : avant NON ADAPTÉ (le style inline d'avant F12 remis sur ol.v2l-kette, comme l'avant côté prod) → ROUGE", async () => {
    const ALT_OL = '<ol className="v2l-kette" style={{ listStyle: "none", margin: 0, padding: 0 }}>';
    const { datei } = avantSchreiben({ marke: "f12_", nachbessern: (rel, src) => {
      if (!rel.endsWith("V2LageVoll.jsx")) return src;
      expect(src.split('<ol className="v2l-kette">').length - 1).toBe(1);
      return src.replace('<ol className="v2l-kette">', () => ALT_OL);
    } });
    const A_lv = await import(/* @vite-ignore */ datei(LOT[2]));
    alsProfil("einsatzleiter");
    const abweichend = [];
    for (const karte of [{}, { [ECHT]: "an" }, { [V2_SELBST_LESEN]: "aus", [ECHT]: "an" }]) {
      schalterLeserSetzen(() => karte);
      if (r(h(V2LageVoll, { daten: null, faelle: [], heute: "2026-12-15" })) !== r(h(A_lv.V2LageVoll, { daten: null, faelle: [], heute: "2026-12-15" }))) abweichend.push(JSON.stringify(karte));
    }
    expect(abweichend.length).toBeGreaterThan(0);
  });
  it("contre-épreuve : clé AN sans plan → le rendu diffère de l'avant (la comparaison voit un changement)", async () => {
    const { datei } = avantSchreiben();
    const A_qb = await import(/* @vite-ignore */ datei(LOT[0]));
    alsProfil("einsatzleiter");
    schalterLeserSetzen(() => ({ [ECHT]: "an", [V2_SELBST_LESEN]: "an" }));
    await selbstMelden(lesenAus(speicher()), { sofort: true });
    expect(r(h(QuellenBand))).not.toBe(r(h(A_qb.QuellenBand)));
  });
});

// ---------- ② AN, Wochenplan jamais ouvert ----------
describe("② AN, Wochenplan jamais ouvert : les sources non-paie sont lues et affichées", () => {
  const an = () => schalterLeserSetzen(() => ({ [ECHT]: "an", [V2_SELBST_LESEN]: "an" }));
  it("dépôt hors du plan : appStand() reste null, appStandSelbst() porte les sources, weeks null", async () => {
    an(); alsProfil("einsatzleiter");
    await selbstMelden(lesenAus(speicher()), { sofort: true });
    expect(appStand()).toBe(null);
    const s = appStandSelbst();
    expect(s.selbst).toBe(true);
    expect(s.weeks).toBe(null);
    expect(s.sd.mitarbeiter.length).toBeGreaterThan(0);
  });
  it("bandeau des sources : Stammdaten, Qualifikationen, Abwesenheiten, Verfügbarkeit, MA-Dokumente gelesen ; Wochenplan nicht gelesen + raison", async () => {
    an(); alsProfil("einsatzleiter");
    const db = speicher();
    await selbstMelden(lesenAus(db), { sofort: true });
    appStandTeilMelden({ maDokumente: db["state:verwaltung"].maDokumente, dokumentTypen: [], schulungen: [] });
    const html = r(h(QuellenBand));
    const chip = (k) => (html.match(new RegExp(`data-quelle="${k}" data-gelesen="(ja|nein)"`)) || [])[1];
    for (const k of ["Stammdaten", "Qualifikationen", "Abwesenheiten", "Verfügbarkeit", "Mitarbeiter-Dokumente", "Schulungen"]) expect(chip(k), k).toBe("ja");
    expect(chip("Wochenplan")).toBe("nein");
    expect(html).toContain(NICHT_SELBST[0].grund);
    expect(html).not.toContain("die Daten sind nicht gelesen");
    // écran : pas de select, pas de px hors 1px, pas d'id technique, pas de montant de paie
    expect(html).not.toMatch(/<select/i);
    expect(html.replace(/\b1px\b/g, "")).not.toMatch(/\d+px/);
    expect(html).not.toMatch(/ma-[a-z0-9]{4,}|[0-9a-f]{8}-[0-9a-f]{4}-/i);
    expect(html).not.toMatch(/17[.,]5|3000|Lohn/);
  });
  it("Lage : l'en-tête des sources compte les sources lues ; Wochenplan nicht gelesen", async () => {
    an(); alsProfil("einsatzleiter");
    await selbstMelden(lesenAus(speicher()), { sofort: true });
    const q = selbstQuellen(appStandSelbst(), aktuellerLeser(), { heute: "2026-12-15" });
    expect(q.Stammdaten).toBe("gelesen");
    expect(q.Qualifikationen).toBe("gelesen");
    expect(q.Abwesenheiten).toBe("gelesen");
    expect(q.Wochenplan).toBe("nicht gelesen");
  });
  it("Mein Zwilling : jamais « Keine eigene Aufgabe offen » sans Wochenplan (pas de faux tout-va-bien)", async () => {
    an(); alsProfil("einsatzleiter");
    await selbstMelden(lesenAus(speicher()), { sofort: true });
    const html = r(h(V2MeinZwilling, { profile: ["einsatzleiter"] }));
    expect(html).not.toContain("Keine eigene Aufgabe offen");
    expect(html).toContain("Noch nicht vollständig geprüft");
  });
  it("plan ouvert ensuite : le plan l'emporte, la lecture autonome n'est plus montrée", async () => {
    an(); alsProfil("einsatzleiter");
    await selbstMelden(lesenAus(speicher()), { sofort: true });
    appStandMelden(echtStand());
    expect(appStand().selbst).toBe(undefined);
    expect(r(h(QuellenBand))).not.toContain(NICHT_SELBST[0].grund);
  });
});

// ---------- ③ aucune écriture ----------
describe("③ aucune écriture : sSet jamais appelé", () => {
  it("selbstAnstossen (porte storage + parts) : seulement sGet, jamais sSet", async () => {
    schalterLeserSetzen(() => ({ [ECHT]: "an", [V2_SELBST_LESEN]: "an" }));
    alsProfil("einsatzleiter");
    const db = speicher();
    sGet.mockImplementation(async (k, d) => (k in db ? db[k] : d));
    porte();
    await selbstAnstossen({ sofort: true });
    expect(sGet).toHaveBeenCalled();
    expect(sSet).not.toHaveBeenCalled();
    expect(appStandSelbst()).not.toBe(null);
  });
  it("clé AUS : rien lu, rien chargé", async () => {
    schalterLeserSetzen(() => ({ [ECHT]: "an" }));
    expect(selbstAnstossen()).toBe(null);
    expect(selbstMelden(sGet)).toBe(false);
    expect(sGet).not.toHaveBeenCalled();
  });
});

// ---------- ④ aucune source de paie ----------
describe("④ aucune source de paie lue", () => {
  it("les clés demandées : aucune de paie (liste fermée)", async () => {
    schalterLeserSetzen(() => ({ [ECHT]: "an", [V2_SELBST_LESEN]: "an" }));
    alsProfil("einsatzleiter");
    const db = speicher();
    sGet.mockImplementation(async (k, d) => (k in db ? db[k] : d));
    porte();
    await selbstAnstossen({ sofort: true });
    const keys = [...new Set(sGet.mock.calls.map((c) => c[0]))].sort();
    expect(keys).toEqual(["app:stammdaten", "state:antraege", "state:fuhrpark", "state:material", "state:qualis", "state:unterkunft", "state:verf", "state:verwaltung"]);
    for (const k of keys) expect(PAIE.test(k), k).toBe(false);
    expect(Object.values(SELBST_SCHLUESSEL).some(paieSchluessel)).toBe(false);
  });
  it("une clé au nom de paie n'est jamais demandée ; les champs de paie des Stammdaten ne passent pas", async () => {
    expect(paieSchluessel("state:lohnsaetze")).toBe(true);
    const lesen = vi.fn(async () => null);
    await selbstLesen({ lesen });
    for (const c of lesen.mock.calls) expect(paieSchluessel(c[0])).toBe(false);
    const sd = sdOhnePaie(speicher()["app:stammdaten"]);
    expect(JSON.stringify(sd)).not.toMatch(PAIE);
    expect(sd.mitarbeiter[0]).toEqual({ id: sd.mitarbeiter[0].id, name: sd.mitarbeiter[0].name, kuerzel: sd.mitarbeiter[0].kuerzel });
  });
});
