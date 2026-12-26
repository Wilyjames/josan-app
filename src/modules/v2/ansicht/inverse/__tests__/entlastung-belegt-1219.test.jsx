// C3 K-ENTLASTUNG-BELEGT (19.12.2026) — concept 1.4 sous la Strategie réelle, clé concept:v2_entlastung_belegt_1219 (AUS).
// ① le calcul (monde synthétique, Testdaten) ; ② AUS = l'écran d'avant, À L'OCTET : code d'avant CALCULÉ à l'exécution
// (liste FERMÉE de compléments [aujourd'hui, avant], modèle c3 _komplemente.js ; aucun sha figé, la réf de l'essai par son
// NOM) et RENDU de ce code d'avant comparé au rendu d'aujourd'hui ; ③ AN ; ④ contre-épreuves ; ⑤ sources ; ⑥ fiche.
// UTC ET Europe/Berlin. Aucune paie lue.
import { basisOrdner } from "../../../../../__tests__/_basisDatei.js";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { V2_INVERSE_REEL } from "../reelSchalter.js";
import { InverseEcht } from "../InverseEcht.jsx";
import { schichtSegment } from "../../../kern/index.js";
import { strategieVergleich } from "../../../ziel/strategie.js";
import { welt4Wochen } from "../../../ziel/__tests__/_welt4wochen.js";
import { EntlastungBelegt, entlastungAusZustand, entlastungFuerOption, entlastungBelegtAn, V2_ENTLASTUNG_BELEGT, V2_ECHTE_DATEN } from "../EntlastungBelegt.jsx";

const WURZEL = path.resolve(__dirname, "../../../../../..");
const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");
const karte = (k) => schalterLeserSetzen(() => k);
afterEach(() => schalterLeserSetzen(null));
const AN = { [V2_ENTLASTUNG_BELEGT]: "an", [V2_ECHTE_DATEN]: "an" };

// ---------- monde synthétique (Testdaten) : 3 Schichten neuves de la fonction 100, aucune personne ----------
const eng = (id, b, tag) => ({ engagementId: id, baustelle: b, segment: schichtSegment(tag, "06:00", "14:00"), posten: [{ funktion: "100", anzahl: 1, pflicht: true }], fest: false, teilbar: false });
const ZUSTAND = { engagements: [eng("t1|0|1", "Baustelle Nord", "2026-12-22"), eng("t1|0|2", "—", "2026-12-23"), eng("t1|1|1", "Baustelle Süd", "2027-02-10")],
  ressourcen: [], bestehend: [], quellen: { Wochenplan: "gelesen" } };
const MANDAT = { ziel: { neue: ["t1|0|1", "t1|0|2", "t1|1|1"] } };
const HEUTE = "2026-12-20";
const OPT_E = { id: "E", art: "einstellung", verfuegbarAb: "2026-12-21", anzahl: 1 };
const OPT_S = { id: "S", art: "schulung", verfuegbarAb: "2027-03-01", anzahl: 2 };
const calc = (o, z = ZUSTAND) => entlastungAusZustand({ mandat: MANDAT, zustand: z, heute: HEUTE, horizontTage: 30, option: o, funktion: "100" });

// ---------- code d'avant, sans sha figé : liste FERMÉE des compléments du lot ----------
const ESSAI_REF = "origin/reprise/pose-1218-n-essai";
const KOMPLEMENTE = Object.freeze({
  "src/modules/v2/ansicht/inverse/InverseEcht.jsx": Object.freeze([
    // JUMEAU-3 24.12 (zwilling:ziel_alle_quellen_1224, AUS : rien de plus au rendu) : les lignes des 15 sources, sur des lignes existantes
    ["{s.mittel && s.mittel.length ? <p className=\"v2e-leise\" data-mittel=\"\">{tt(\"Im Zeitraum, wie geplant\")}: {s.mittel.map((x) => tt(x)).join(\" · \")}</p> : null}{s.nichtGerechnet ? <p className=\"v2e-leise\" data-nicht-gerechnet=\"\">{s.nichtGerechnet.map((x) => `${tt(\"noch nicht gerechnet\")}: ${tt(x)}`).join(\" · \")}</p> : null}", ""],
    ["{z.mittel && z.mittel.length ? <p className=\"v2e-leise\" data-mittel=\"\">{tt(\"Fahrzeug, Unterkunft und Material der Schichten, wie geplant\")}: {z.mittel.map((x) => tt(x)).join(\" · \")}</p> : null}<p className=\"v2e-leise\" data-quellen=\"\">{z.mittel && !z.quellenFehlen.length ? tt(\"Alle Quellen gelesen\") : <>{tt(\"nicht gelesen\")}: {z.quellenFehlen.map((q) => tt(q)).join(\", \") || \"—\"}</>}", "<p className=\"v2e-leise\" data-quellen=\"\">{tt(\"nicht gelesen\")}: {z.quellenFehlen.map((q) => tt(q)).join(\", \") || \"—\"}"],
    // JUMEAU-3 24.12 (zwilling:ziel_mittel_suche_1224, AUS : les options d'hier, aucune ligne de plus au rendu) : la Langzeitmiete calculée, et véhicule, lit, matériel par variante
    [' import { echtOptionen } from "./reelWelt.js";', ""],
    ["useState(() => echtOptionen(ECHT_OPTIONEN).map(", "useState(() => ECHT_OPTIONEN.map("],
    ["{v.mittel && v.mittel.length ? <span className=\"v2e-leise\" data-variante-mittel=\"\">{tt(\"Mit diesem Team\")}: {v.mittel.map((x) => tt(x)).join(\" · \")}</span> : null}", ""],
    [' import { EntlastungBelegt } from "./EntlastungBelegt.jsx";   /* C3 K-ENTLASTUNG-BELEGT : concept:v2_entlastung_belegt_1219 (+ echte_daten) ; AUS : rend null, à l\'octet */', ""],
    ["<EntlastungBelegt stand={stand} heute={heute} horizontTage={horizont} option={{ id: o.id, art: o.art, anzahl: r.anzahl, verfuegbarAb: o.verfuegbarAb }} funktion={s.funktion} />", ""],
    // JUMEAU-3 24.12 (zwilling:neue_baustelle_termin_1224, AUS : la carte rend null) : le moteur terminSuche branché, sur deux lignes existantes
    [' import { NeueBaustelleTermin } from "./NeueBaustelleTermin1224.jsx";', ""],
    ["<NeueBaustelleTermin stand={stand} heute={heute} />", ""],
    // ZWILLING-SMART-4 24.12 (zwilling:ziel_drei_plaene_1224, AUS : la carte rend null) : « Ein Ziel, drei Pläne » sous « Ziel suchen », sur deux lignes existantes
    [' import { ZielSuchen } from "../../../zielPlan1224/ZielSuchen1225.jsx";', ""],
    // ZWILLING-SMART-4 25.12 (même clé, AUS : les variantes d'hier, à l'octet) : allumée, la page des trois plans tient leur place ; chaque changement nommé
    ["import { useMemo, useState } from \"react\"; import { dreiPlaeneAn } from \"../../../zielPlan1224/dreiPlaene.js\";", "import { useMemo, useState } from \"react\";"],
    ["const n = z.nacht, plaeneDa = dreiPlaeneAn();   // allumée : on prend un plan, au lieu de lire trois variantes ; la « Störung » ne servait qu'à elles", "const n = z.nacht;"],
    ["{n.stoerung && !plaeneDa ? (", "{n.stoerung ? ("],
    ["{n.stoerung && !plaeneDa ? <p", "{n.stoerung ? <p"],
    ["tt(plaeneDa ? \"Engste Nacht · echter Plan · nur lesen\" : \"Ziel suchen · echter Plan · nur lesen\")", "tt(\"Ziel suchen · echter Plan · nur lesen\")"],
    ["{plaeneDa ? null : <div className=\"v2e-karte\" data-varianten=\"\">", "<div className=\"v2e-karte\" data-varianten=\"\">"],
    ["      </div>}\n", "      </div>\n"],
    ["<ZielSuchen />", ""],
    // fix:knopf_grund_rest_1220 (c3/rouges-tout1a-1220, clé fix AUS) : son import et les title des deux boutons bloqués, nommés
    ["   import { knopfGrundRest } from \"../../../../lib/fixKnopfGrundRest1220.js\";   // fix:knopf_grund_rest_1220 (AUS : \u00e0 l'octet)", ""],
    [" title={knopfGrundRest(!r.ab, \"Schon der fr\u00fcheste Termin\")}", ""],
    [" title={knopfGrundRest(r.anzahl <= 1, \"Mindestens eine\")}", ""],
    // fix:krise_reserve_echt_1222 (22.12, clé AUS : z.grundlage absent, le même texte) : la phrase, nommée
    ["{tt(z.grundlage || GRUNDLAGE)}", "{tt(GRUNDLAGE)}"],
  ]),
  "src/modules/v2/ziel/strategie.js": Object.freeze([
    ["export function einheiten(o, bis) {", "function einheiten(o, bis) {"],
  ]),
});
const ohneNl = (s) => (s.endsWith("\n") ? s.slice(0, -1) : s);
function vorher(text, liste, name) {
  let t = text;
  for (const [neu, alt] of liste) {
    const n = t.split(neu).length - 1;
    if (n !== 1) throw new Error(`${name} : complément trouvé ${n} fois (attendu 1) : ${neu.slice(0, 60)}`);
    t = t.replace(neu, () => alt);
  }
  return t;
}
function diffFremd(diff, liste) {
  const plus = [], minus = [];
  for (const l of String(diff).split("\n")) {
    if (l.startsWith("+++") || l.startsWith("---")) continue;
    if (l.startsWith("+")) plus.push(l.slice(1)); else if (l.startsWith("-")) minus.push(l.slice(1));
  }
  const zeileVorher = (z) => { let x = z; for (const [neu, alt] of liste) { const n = ohneNl(neu); if (x.includes(n)) x = x.replace(n, () => ohneNl(alt)); } return x; };
  const fremd = [], erwartet = [];
  for (const L of plus) {
    if (!liste.some(([neu]) => ohneNl(neu) && L.includes(ohneNl(neu)))) { fremd.push(`+ ${L}`); continue; }
    const v = zeileVorher(L); if (v !== "") erwartet.push(v);
  }
  for (const M of minus) { const i = erwartet.indexOf(M); if (i < 0) fremd.push(`- ${M}`); else erwartet.splice(i, 1); }
  for (const x of erwartet) fremd.push(`(ligne d'avant absente) ${x}`);
  return fremd;
}
function essaiDiff(datei, marke = null) {
  const opt = { cwd: WURZEL, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] };
  let mb;
  try { execFileSync("git", ["rev-parse", "--verify", "-q", `${ESSAI_REF}^{commit}`], opt); mb = execFileSync("git", ["merge-base", "HEAD", ESSAI_REF], opt).trim(); } catch { return null; }
  // n°117 (20.12) : la base contient déjà la ligne attendue (K-CORR-PREEX-B 83f9e38635, posé sur l'essai) → base = le parent du DERNIER
  // commit qui la pose (calculé par git log -S, jamais un sha du banc) ; la comparaison reste à l'octet, ligne pour ligne.
  if (marke) {
    try {
      const c = execFileSync("git", ["log", "-1", "--format=%H", "-S", marke, "HEAD", "--", datei], opt).trim();
      if (/^[0-9a-f]{40}$/.test(c)) { execFileSync("git", ["merge-base", "--is-ancestor", c, mb], opt); mb = execFileSync("git", ["rev-parse", `${c}^`], opt).trim(); }
    } catch { /* le commit n'est pas dans la base : la base d'avant reste */ }
  }
  return execFileSync("git", ["diff", "--no-color", "-U0", mb, "--", datei], { ...opt, maxBuffer: 1 << 26 });
}

describe("① le calcul (concept 1.4) : quelles Schichten, quand, à quelles conditions", () => {
  it("Einstellung disponible à temps : les 2 Schichten du horizon, Baustelle de la Schicht, dates TT.MM.JJJJ Berlin ; même gain que la Strategie", () => {
    const e = calc(OPT_E);
    expect(e.gelesen).toBe(true);
    expect(e.schichten).toEqual([
      { baustelle: "Baustelle Nord", von: "22.12.2026 06:00", bis: "22.12.2026 14:00" },
      { baustelle: "eine Baustelle", von: "23.12.2026 06:00", bis: "23.12.2026 14:00" },
    ]);
    expect(e.minuten).toBe(960);
    const s = strategieVergleich({ mandat: MANDAT, zustand: ZUSTAND, heute: HEUTE, horizontTage: 30, optionen: [{ ...OPT_E, funktion: "100" }] });
    expect(e.minuten).toBe(s.optionen[0].gewonnenMinuten);   // les MÊMES ressources que la Strategie compte
    expect(e.text).toBe("Prüfhinweis: 16 Std. möglich in 2 Schichten, erst prüfen – 1 Person noch nicht bestätigt");
  });
  it("une personne fictive n'est jamais « belegt » ; trop tard : aucune Schicht, dit tel quel", () => {
    expect(calc(OPT_E).belegt).toBe(false);
    const s = calc(OPT_S);
    expect(s.belegt).toBe(false);
    expect(s.schichten).toEqual([]);
    expect(s.text).toBe("Prüfhinweis: erst prüfen – keine Schicht wechselt nachweisbar auf bereit; 2 Personen noch nicht bestätigt");
  });
  it("une source non lue : « nicht gelesen: … » ; rien lu : « nicht gelesen »", () => {
    const z = { ...ZUSTAND, quellen: { Wochenplan: "gelesen", Abwesenheiten: "nicht gelesen" } };
    expect(calc(OPT_E, z).text).toContain("nicht gelesen: Abwesenheiten");
    expect(entlastungFuerOption(null, { heute: HEUTE, option: OPT_E }).text).toBe("nicht gelesen");
    expect(entlastungFuerOption({ weeks: [] }, { heute: HEUTE, option: OPT_E }).gelesen).toBe(false);
    expect(entlastungAusZustand({ mandat: MANDAT, zustand: ZUSTAND, option: OPT_E }).gelesen).toBe(false);
  });
  it("aucun id technique, aucun montant dans ce qui est rendu", () => {
    const blob = JSON.stringify([calc(OPT_E), calc(OPT_S)]);
    expect(blob).not.toMatch(/t1\||einstellung:|schulung:|€|Kosten|Lohn/);
  });
});

const W = welt4Wochen({ wochen: 1 });
const STAND = { weeks: W.wochen, sd: W.stammdaten, verf: null };
const gfHtml = (Komp) => r(h(Komp, { gf: true, stand: STAND, heute: W.von, rolle: "chefin" }));

describe("② AUS = l'écran d'avant, à l'octet (code d'avant calculé, rendu comparé)", () => {
  for (const [nom, k] of [["absente", {}], ["« aus »", { [V2_ENTLASTUNG_BELEGT]: "aus" }], ["« AN »", { [V2_ENTLASTUNG_BELEGT]: "AN" }], ["vide", { [V2_ENTLASTUNG_BELEGT]: "" }],
    ["AN sans echte_daten", { [V2_ENTLASTUNG_BELEGT]: "an" }]]) {
    it(`clé ${nom} : InverseEcht (GF, plan réel) = rendu du code d'avant`, async () => {
      const p = "src/modules/v2/ansicht/inverse/InverseEcht.jsx";
      const alt = vorher(lies(p), KOMPLEMENTE[p], p);
      const B = basisOrdner(); const tmp = B.datei("src/modules/v2/ansicht/inverse/__vorher_entlastung_belegt.jsx", alt);   // C2 22.12 : copie hors de src/ (outil commun)
      try {
        const { InverseEcht: Vorher } = await import(/* @vite-ignore */ `${tmp}?t=${Date.now()}`);
        karte({ [V2_INVERSE_REEL]: "an", ...k });
        expect(entlastungBelegtAn()).toBe(false);
        const heute = gfHtml(InverseEcht);
        expect(heute).toContain("v2.inverse.echt.strategie");
        expect(heute).toBe(gfHtml(Vorher));
        expect(heute).not.toContain("data-entlastung");
      } finally { B.weg(); }
    }, 120000);
  }
  it("lecteur qui lève : AUS ; EntlastungBelegt rend rien", () => {
    schalterLeserSetzen(() => { throw new Error("kaputt"); });
    expect(entlastungBelegtAn()).toBe(false);
    expect(r(h(EntlastungBelegt, { stand: STAND, heute: W.von, horizontTage: 30, option: OPT_E, funktion: "100" }))).toBe("");
  });
  it("liste FERMÉE : après retrait des compléments, plus aucune trace du lot ; depuis l'essai, toute ligne changée est un complément connu", () => {
    for (const [p, liste] of Object.entries(KOMPLEMENTE)) {
      const alt = vorher(lies(p), liste, p);
      expect(alt).not.toMatch(/EntlastungBelegt|entlastung_belegt|export function einheiten/);
      expect(lies(p).split("\n").length, p).toBe(alt.split("\n").length);   // aucune ligne ajoutée : des lignes existantes complétées
      const d = essaiDiff(p);
      expect(d, `NON PROUVÉ : réf ${ESSAI_REF} absente (fetch par nom)`).not.toBeNull();
      expect(diffFremd(d, liste), p).toEqual([]);
    }
  });
});

describe("③ AN (avec echte_daten) : sous chaque option, « Prüfhinweis », jamais « Belegt », jamais un montant", () => {
  it("InverseEcht GF : une ligne par option, sans montant ni id ni px", () => {
    karte({ [V2_INVERSE_REEL]: "an", ...AN });
    expect(entlastungBelegtAn()).toBe(true);
    const html = gfHtml(InverseEcht);
    const n = (html.match(/data-entlastung-belegt="pruefen"/g) || []).length;
    expect(n).toBe((html.match(/data-option="/g) || []).length);
    expect(n).toBeGreaterThan(0);
    expect(html).not.toContain('data-entlastung-belegt="belegt"');
    const teil = html.split('data-entlastung-belegt="pruefen"').slice(1).map((x) => x.split("</span>")[0]).join(" ");
    expect(teil).toContain("Prüfhinweis");
    expect(teil).not.toMatch(/€|Kosten|einstellung:|schulung:|\d+px|<select/);
  });
  it("composant seul sur le monde synthétique : liste des Schichten", () => {
    karte(AN);
    const z = { weeks: null };
    expect(r(h(EntlastungBelegt, { stand: z, heute: HEUTE, horizontTage: 30, option: OPT_E, funktion: "100" }))).toContain("nicht gelesen");
  });
});

describe("④ contre-épreuves", () => {
  it("la clé seule (« an ») sans echte_daten : rien ; echte_daten seule : rien ; les deux : la ligne", () => {
    const el = () => r(h(EntlastungBelegt, { stand: STAND, heute: W.von, horizontTage: 30, option: OPT_E, funktion: "100" }));
    karte({ [V2_ENTLASTUNG_BELEGT]: "an" }); expect(el()).toBe("");
    karte({ [V2_ECHTE_DATEN]: "an" }); expect(el()).toBe("");
    karte(AN); expect(el()).toContain("data-entlastung-belegt");
  });
  it("le rendu d'avant n'est pas vide de sens : sous AN, aujourd'hui ≠ avant", async () => {
    const p = "src/modules/v2/ansicht/inverse/InverseEcht.jsx";
    const B = basisOrdner(); const tmp = B.datei("src/modules/v2/ansicht/inverse/__vorher_entlastung_belegt.jsx", vorher(lies(p), KOMPLEMENTE[p], p));   // C2 22.12 : copie hors de src/
    try {
      const { InverseEcht: Vorher } = await import(/* @vite-ignore */ `${tmp}?t=${Date.now()}`);
      karte({ [V2_INVERSE_REEL]: "an", ...AN });
      expect(gfHtml(InverseEcht)).not.toBe(gfHtml(Vorher));
    } finally { B.weg(); }
  }, 120000);
  it("liste fermée : un complément absent ou doublé → erreur ; une ligne hors liste → « fremd »", () => {
    const p = "src/modules/v2/ziel/strategie.js";
    const [k] = KOMPLEMENTE[p][0];
    expect(() => vorher(lies(p).replace(k, () => k.slice(0, -3)), KOMPLEMENTE[p], p)).toThrow(/trouvé 0 fois/);
    expect(() => vorher(lies(p) + "\n" + k, KOMPLEMENTE[p], p)).toThrow(/trouvé 2 fois/);
    const d = essaiDiff(p);
    expect(diffFremd(`${d}\n+export const X = 1;`, KOMPLEMENTE[p])).toEqual(["+ export const X = 1;"]);
  });
});

describe("⑤ sources", () => {
  it("EntlastungBelegt.jsx : imports fermés, aucune paie, pas de lookbehind, pas de px, pas de <select>", () => {
    const s = lies("src/modules/v2/ansicht/inverse/EntlastungBelegt.jsx");
    expect([...s.matchAll(/from "([^"]+)"/g)].map((m) => m[1])).toEqual(["./alleQuellen1224.js", "./kriseReserve1222.js", "react", "../../../../i18n.js", "../../../../lib/schalterKarte.js",   // JUMEAU-3 24.12 : les 15 sources du moteur, juges sans paie
      "../../versprechen/versprechen.js", "../../ziel/strategie.js", "../../ziel/lesen/realZustand.js", "../haus/hausSchalter.js", "../../kern/index.js"]);
    expect(s).not.toMatch(/lohn|\(\?<[!=]|<select|\d+px\b/i);
  });
  it("versprechen.js et zielSuche non touchés ; ziel/strategie.js : le seul mot « export »", () => {
    // K-CORR-PREEX-B (c3/rouges-preex-b-1220, décision COORD3 12:03Z, banc perf/ma-weg-direkt) : une seule différence admise par fichier,
    // la ligne d'import du barrel kern/index.js remplacée par ses fichiers directs — comparée à l'octet, rien d'autre.
    const NUR_IMPORT = {
      "src/modules/v2/versprechen/versprechen.js": ['-import { stundenText, berlinTeile } from "../kern/index.js";', '+import { stundenText, berlinTeile } from "../kern/zeit.js";'],
      "src/modules/v2/ziel/varianten.js": ['-import { verdikt, datenFehlen, schlechtester, GRUND, stundenText } from "../kern/index.js";', '+import { verdikt, datenFehlen, schlechtester, GRUND } from "../kern/verdikt.js"; import { stundenText } from "../kern/zeit.js";',
        // C2-ROUGES-SUITE (21.12) : + la seconde différence, posée ensuite par 57bb919850d (concept:v2_praeferenzen_1220, §7.3 :
        // départage par la saisie, rien ne change sans saisie) — ses deux lignes, à l'octet.
        "-import { praeferenzRang, PRAEFERENZ_REGEL } from \"./praeferenzRang.js\";   // C2-SOLVEUR : préférences F4, seulement si mandat.praeferenz (clé modell AN)",
        "+import { praeferenzRang, PRAEFERENZ_REGEL } from \"./praeferenzRang.js\"; import { saisieRang } from \"./praeferenzenSaisie1220.js\";   /* concept:v2_praeferenzen_1220 : seulement si mandat.praeferenzenSaisie (clé AN, saisie non vide) */   // C2-SOLVEUR : préférences F4, seulement si mandat.praeferenz (clé modell AN)",
        // JUMEAU-3 24.12 (zwilling:ziel_fahrer_zuerst_1224, AUS : `mandat.vorzug` absent, rien ne change) : un départage de plus, ses deux lignes, à l'octet.
        "+import { vorzugRang } from \"./vorzugRang.js\";",
        "-  if (mitPraeferenz) ctx.rang = praeferenzRang(mandatRoh.praeferenz, zustand, rang);",
        "+  if (mitPraeferenz) ctx.rang = praeferenzRang(mandatRoh.praeferenz, zustand, rang); if (Array.isArray(mandatRoh.praeferenzenSaisie) && mandatRoh.praeferenzenSaisie.length) ctx.rang = saisieRang(mandatRoh.praeferenzenSaisie, zustand, ctx.rang || rang) || ctx.rang;   // 7.3 (concept:v2_praeferenzen_1220) : départage seulement ; absent → rien ne change",
        "+  if (typeof mandatRoh.vorzug === \"function\") ctx.rang = vorzugRang(mandatRoh.vorzug, ctx.rang || rang);   // JUMEAU-3 24.12 : un départage de plus (ziel/vorzugRang.js) ; absent : rien",
        // WILY-1224 (ordre du Chef, 24.12.) : l'assistant s'appelle Wily, deux phrases
        "-        text: `Bett für die Nacht prüfen und bestätigen lassen (${r.id}). Suche mit den vorhandenen Links (suchLinks, suchFiche); Josan bucht nie selbst.` });",
        "+        text: `Bett für die Nacht prüfen und bestätigen lassen (${r.id}). Suche mit den vorhandenen Links (suchLinks, suchFiche); Wily bucht nie selbst.` });",
        "-      text: `Kein Bett in den erfassten Unterkünften für die Nacht ${s.slot.nacht}. Suche mit suchLinks/suchFiche; Josan bucht nie selbst.` });",
        "+      text: `Kein Bett in den erfassten Unterkünften für die Nacht ${s.slot.nacht}. Suche mit suchLinks/suchFiche; Wily bucht nie selbst.` });",
      ],
    };
    const zeilen = (d) => (d == null ? d : d.split("\n").filter((l) => /^[-+]/.test(l) && !/^(\+\+\+|---) /.test(l)));
    expect(zeilen(essaiDiff("src/modules/v2/versprechen/versprechen.js", NUR_IMPORT["src/modules/v2/versprechen/versprechen.js"][1].slice(1)))).toEqual(NUR_IMPORT["src/modules/v2/versprechen/versprechen.js"]);
    // JUMEAU-3 26.12 (große Woche: 350 000 solutions, `Math.max(...liste)` levait) : le même résultat, calculé plus vite. Les lignes changées, à l'octet, dans le fichier à côté ;
    // l'égalité avec l'ancien calcul : ziel/__tests__/praeferenz-rang-1219 et praeferenzen-1220 (témoin figé), varianten-schnell-1226. Les différences admises avant y sont toutes.
    const jetzt = zeilen(essaiDiff("src/modules/v2/ziel/varianten.js", NUR_IMPORT["src/modules/v2/ziel/varianten.js"][1].slice(1))), schnell = lies("src/modules/v2/ansicht/inverse/__tests__/varianten-schnell-1226.diff.txt").replace(/\n$/, "").split("\n");
    expect(jetzt, "src/modules/v2/ziel/varianten.js").toEqual(schnell);
    expect(NUR_IMPORT["src/modules/v2/ziel/varianten.js"].filter((l) => !schnell.includes(l))).toEqual([]);
  });
});

describe("⑥ fiche et plan", () => {
  it("fiche : titre « # `clé` — » en ligne 1, Profil allemand, Rückweg, Empfehlung: an, Lohn/Projekte, Standardwerte", () => {
    const f = lies("docs/schalter/concept-v2-entlastung-belegt-1219.md");
    expect(f.split("\n")[0]).toMatch(/^# `concept:v2_entlastung_belegt_1219` — /);
    for (const m of ["**Profil** : ", "**Rückweg** : ", "Empfehlung: an", "Lohn/Projekte : manuell, auf Wunsch des Chefs", "**Standardwerte**", "concept:v2_echte_daten_1217"]) expect(f).toContain(m);
  });
  it("plan.js : une seule ligne pour la clé", () => {
    const s = lies("src/modules/v2/pilot/plan.js");
    expect(s.split('key: "concept:v2_entlastung_belegt_1219"').length - 1).toBe(1);
  });
});
