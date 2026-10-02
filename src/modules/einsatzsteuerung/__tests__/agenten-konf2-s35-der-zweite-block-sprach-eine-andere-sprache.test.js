// ============================================================
//  S35 · KONF2, PASSE 2 (05.09.2026) — « die Tür des Plans sagt WARUM »,
//  ligne repariert[6] : « Identite des motifs porte / assistant ».
//
//  L'ÉLÉMENT CITÉ : docs/AUTOPILOT/SZENARIEN-100-LAUF/2026-09-04/35.fix.json,
//  ligne repariert[6], rendue ROUGE par la confirmation KONF2
//  (2026-09-05-KONF2/S35.confirm.json, voie2) : « pas retrouve, sur
//  Koordination ni Wochenplan, une surface d'assistant distincte de la matrice
//  documentaire portant le MEME motif pour Dorian Frei ».
//
//  LA PASSE 1 a établi que ce rouge est un rouge d'INSTRUMENT (deux phrases de
//  deux autorités différentes comparées entre elles) et a réparé, DANS le
//  panneau que la ligne [6] désigne, la ventilation `CODE_WORT` qui ne
//  connaissait que quatre des six verrous.
//
//  CE BANC-CI DIT AUTRE CHOSE, ET C'EST UN VRAI DÉFAUT, TROUVÉ HUIT LIGNES
//  PLUS BAS DANS LE MÊME PANNEAU.
//
//  Le panneau « 🧠 Assistent » de PLANUNG > Wochenplan porte DEUX blocs de
//  refus, l'un sous l'autre :
//    · « ⛔ Gesperrt »        — motif fabriqué par LA PORTE (`sperrText`) ;
//    · « 🔒 Nicht verfügbar » — motif fabriqué À LA MAIN dans le JSX.
//  Le second faisait `grund: isAbsent(abs,n,dd) || …`, c'est-à-dire la valeur
//  BRUTE de `buildAbsences` (lib/woche.js:702 — « Krank », ou `a.art ||
//  "Abwesend"`), envoyée à l'écran SANS `tt()` — alors que ses deux replis
//  voisins, eux, sont traduits. DEUX MESURES, ET ELLES NE DISENT PAS LA MÊME
//  CHOSE :
//    (a) « Abwesend » n'a AUCUNE entrée dans src/i18n.auto.js — 0 occurrence,
//        vérifié ici — donc de l'allemand s'affichait dans les cinq langues ;
//    (b) pour LE MÊME FAIT, la porte dit « Urlaub genehmigt · 12.09.26 –
//        14.09.26 » : traduit, et daté. Deux mots pour un seul refus, à huit
//        lignes d'écart, dans le même panneau — exactement la contradiction
//        d'écran que S35 existe pour fermer, et exactement la famille (ii) de
//        la ventilation `CODE_WORT` réparée à la passe 1 : un motif recopié à
//        la main à côté d'une autorité qui le produit déjà.
//
//  RÉPARÉ À LA PORTE D'ABORD : le motif vient désormais de `tuerFuerName`
//  (`darfEingeplantWerden`, la porte littérale), et on ne garde d'elle QUE le
//  verrou d'absence — ce bloc doit continuer de dire ce que la porte NE dit
//  pas (« schon eingeplant »), il ne devient pas un second « ⛔ Gesperrt ».
//  Le repli sur la valeur brute est conservé, mais TRADUIT : si les deux
//  sources d'absence divergent (`abs` est bâti par NOM, `abwesenheitAm` par
//  identifiant), l'écran ne perd rien de ce qu'il disait avant.
//
//  AUCUN LIBELLÉ NEUF n'entre par cette correction : « Krank », « Urlaub
//  genehmigt », « schon eingeplant », « nicht verfügbar » sont déjà traduits
//  5/5, et le banc le vérifie.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { darfEingeplantWerden, sperrText, SPERRE } from "../logic.js";
import { buildAbsences, isAbsent } from "../../../lib/woche.js";
import { dateLabel } from "../../../lib/dates.js";
import { ttFor } from "../../../i18n.js";

const LANGUES = ["fr", "en", "tr", "pl", "ro"];

const APP = path.join(process.cwd(), "src", "legacy", "App.jsx");
const I18N = path.join(process.cwd(), "src", "i18n.auto.js");
const src = () => fs.readFileSync(APP, "utf8");

// ------------------------------------------------------------
//  LE SOL — semis P-A2-*, les mêmes hommes que les deux bancs S35 qui
//  précèdent, pour que les trois parlent du même monde. Aucun nom réel.
// ------------------------------------------------------------
const DIENSTAG = "2026-09-29";
const TAG = new Date(DIENSTAG);

const MA_URLAUB = { id: "p-a2-ma6", name: "P-A2-MA6 Nagy" };   // Urlaub SANS `art`
const MA_KRANK = { id: "p-a2-ma7", name: "P-A2-MA7 Ionescu" }; // Krank
const MA_KLAR = { id: "p-a2-ma8", name: "P-A2-MA8 Weber" };    // rien du tout

const STAMM = { mitarbeiter: [MA_URLAUB, MA_KRANK, MA_KLAR] };

// Deux Anträge APPROUVÉS qui couvrent le 29.09 — la seule matière dont les
// deux sources d'absence ont besoin.
const ANTRAEGE = [
  { id: "P-A2-A6", typ: "urlaub", status: "genehmigt", name: MA_URLAUB.name,
    mitarbeiterId: MA_URLAUB.id, von: "2026-09-28", bis: "2026-09-30" },
  { id: "P-A2-A7", typ: "krank", status: "genehmigt", name: MA_KRANK.name,
    mitarbeiterId: MA_KRANK.id, von: "2026-09-29", bis: "2026-09-29" },
];

const KONTEXT = { stammdaten: STAMM, antraege: ANTRAEGE };
const ABS = buildAbsences(ANTRAEGE);

const tuer = (ma) => darfEingeplantWerden(ma, { datum: TAG, funktion: null, name: ma.name }, KONTEXT);
const abwesenheitsGruende = (ma) => (tuer(ma).gruende || []).filter((g) => g && g.code === SPERRE.ABWESEND);

// ============================================================
//  ① LA MESURE DU DÉFAUT — deux mots pour un seul fait, et l'un des deux
//     n'est traduit nulle part.
// ============================================================
describe("S35 · KONF2 ② — le second bloc du panneau parlait une autre langue que la porte", () => {
  it("MESURE ① — « Abwesend », ce que l'ancien motif envoyait à l'écran, n'a AUCUNE entrée i18n", () => {
    const i18n = fs.readFileSync(I18N, "utf8");
    // La forme exacte d'une clef traduite dans ce fichier : `    "clef": "…"`.
    const entrees = (i18n.match(/^ {4}"Abwesend":/gm) || []).length;
    expect(entrees, "« Abwesend » n'est traduit dans aucune des cinq langues").toBe(0);
    for (const lg of LANGUES) {
      expect(ttFor(lg, "Abwesend"), `${lg} : l'allemand s'affichait tel quel`).toBe("Abwesend");
    }
  });

  it("MESURE ② — pour le MÊME jour et le MÊME homme, l'ancien motif et celui de la porte diffèrent", () => {
    // L'ANCIEN motif du bloc « 🔒 Nicht verfügbar », reproduit tel que le JSX
    // l'écrivait : la valeur brute de `buildAbsences`, sans `tt`, sans date.
    const alt = isAbsent(ABS, MA_URLAUB.name, TAG);
    expect(alt, "l'Antrag n'a pas d'`art` — le repli de buildAbsences sort").toBe("Abwesend");

    // Le motif de LA PORTE pour le même fait, tel que le bloc « ⛔ Gesperrt »
    // deux lignes plus haut l'affiche.
    const ausDerTuer = sperrText(tuer(MA_URLAUB).gruende, (s) => s, dateLabel);
    expect(ausDerTuer).toContain("Urlaub genehmigt");
    expect(ausDerTuer).not.toBe(alt);
    // Et la porte DATE le refus — c'est la moitié que l'ancien motif perdait.
    expect(ausDerTuer).toMatch(/·/);
    expect(alt).not.toMatch(/·/);
  });

  it("MESURE ③ — « Krank » aussi : la porte le date, la valeur brute non", () => {
    const alt = isAbsent(ABS, MA_KRANK.name, TAG);
    expect(alt).toBe("Krank");
    const ausDerTuer = sperrText(abwesenheitsGruende(MA_KRANK), (s) => s, dateLabel);
    expect(ausDerTuer.startsWith("Krank")).toBe(true);
    expect(ausDerTuer).not.toBe(alt);
  });
});

// ============================================================
//  ② LA RÉPARATION, LUE DANS LE SOURCE DE L'ÉCRAN.
// ============================================================
describe("S35 · KONF2 ② — le motif du second bloc vient de la porte", () => {
  it("le JSX ne fabrique plus le motif à la main", () => {
    const s = src();
    expect(s, "l'ancien motif — la valeur brute, sans tt, sans date")
      .not.toContain("grund:isAbsent(abs,n,dd)||");
  });

  it("il interroge LA PORTE et n'en garde que le verrou d'absence", () => {
    const s = src();
    const bloc = s.slice(s.indexOf("const nichtFrei=maNames.filter"),
      s.indexOf("const nichtFrei=maNames.filter") + 900);
    expect(bloc, "la porte, littéralement — la même fonction que l'écriture")
      .toContain("tuerFuerName(n,dd,zielFn)");
    expect(bloc, "le CODE du verrou, jamais une chaîne recopiée")
      .toContain("g.code===SPERRE.ABWESEND");
    expect(bloc, "et le texte du refus par l'autorité de tous les écrans")
      .toContain("sperrText(ab,tt,dateLabel)");
    // Ce bloc ne devient PAS un second « ⛔ Gesperrt » : il ne rend jamais
    // `u.gruende` en entier.
    expect(bloc).not.toContain("sperrText(u.gruende");
  });

  it("le repli sur la valeur brute est conservé — et TRADUIT", () => {
    const bloc = src();
    expect(bloc, "rien n'est perdu si les deux sources d'absence divergent")
      .toContain("const roh=isAbsent(abs,n,dd);");
    expect(bloc, "et ce qui reste passe par tt, comme ses deux voisins")
      .toContain("return roh?tt(roh):(busy.has(n)?tt(\"schon eingeplant\"):tt(\"nicht verfügbar\"));");
  });

  it("`SPERRE` est importé du module qui le définit, pas redéclaré dans l'écran", () => {
    const s = src();
    const imp = s.slice(0, s.indexOf("from \"../modules/einsatzsteuerung/logic.js\"") + 60);
    expect(imp).toMatch(/,\s*SPERRE\s*\}/);
    expect(s, "aucune table de codes recopiée à côté de l'autorité")
      .not.toContain("const SPERRE=");
  });

  it("la porte n'est interrogée que pour les six lignes réellement affichées", () => {
    // `slice` AVANT `map` : même résultat à l'écran, six appels de porte au
    // lieu d'un par planifié du jour.
    const bloc = src();
    expect(bloc).toContain(".slice(0,6).map(n=>({n,grund:");
  });
});

// ============================================================
//  ③ L'IDENTITÉ — le fait de la ligne [6], sur les DEUX blocs du MÊME
//     panneau, et dans les cinq langues.
// ============================================================
describe("S35 · KONF2 ② — les deux blocs du panneau disent le même mot", () => {
  it("« ⛔ Gesperrt » et « 🔒 Nicht verfügbar » rendent la même chaîne pour la même absence", () => {
    for (const ma of [MA_URLAUB, MA_KRANK]) {
      // Le chemin du bloc « ⛔ Gesperrt », tel que App.jsx l'écrit.
      const gesperrt = sperrText(tuer(ma).gruende, (s) => s, dateLabel);
      // Le chemin du bloc « 🔒 Nicht verfügbar », tel que App.jsx l'écrit
      // DEPUIS CETTE CORRECTION.
      const nichtFrei = sperrText(abwesenheitsGruende(ma), (s) => s, dateLabel);
      expect(nichtFrei, `${ma.name} : un seul refus, un seul mot`).toBe(gesperrt);
      expect(nichtFrei.length > 0).toBe(true);
    }
  });

  it("l'identité tient dans les CINQ langues, et le motif n'y reste pas en allemand", () => {
    for (const lg of LANGUES) {
      const tt = (s) => ttFor(lg, s);
      const gesperrt = sperrText(tuer(MA_URLAUB).gruende, tt, dateLabel);
      const nichtFrei = sperrText(abwesenheitsGruende(MA_URLAUB), tt, dateLabel);
      expect(nichtFrei, `${lg} : les deux blocs`).toBe(gesperrt);
      expect(nichtFrei, `${lg} : le mot allemand ne traverse plus`).not.toContain("Urlaub genehmigt");
      expect(nichtFrei, `${lg} : et surtout plus la valeur brute`).not.toBe("Abwesend");
      // La date reste lisible — c'est la moitié que l'ancien motif perdait.
      expect(nichtFrei).toMatch(/\d{2}\.\d{2}\.\d{2}/);
    }
  });

  it("les quatre libellés employés sont déjà traduits 5/5 — aucun libellé neuf", () => {
    for (const w of ["Krank", "Urlaub genehmigt", "schon eingeplant", "nicht verfügbar"]) {
      for (const lg of LANGUES) {
        expect(ttFor(lg, w), `${lg} / ${w} : la maison le traduit déjà`).not.toBe(w);
      }
    }
  });
});

// ============================================================
//  ④ CE QUI NE DOIT PAS AVOIR BOUGÉ.
// ============================================================
describe("S35 · KONF2 ② — les deux replis d'avant sont intacts", () => {
  it("un homme sans absence ne reçoit aucun motif de la porte — le bloc garde son mot à lui", () => {
    expect(abwesenheitsGruende(MA_KLAR).length, "la porte n'a rien à dire sur lui").toBe(0);
    expect(isAbsent(ABS, MA_KLAR.name, TAG) || null, "et la carte des absences non plus").toBe(null);
    // Le JSX retombe donc sur « schon eingeplant » / « nicht verfügbar »,
    // exactement comme avant la correction.
    const bloc = src();
    expect(bloc).toContain("tt(\"schon eingeplant\")");
    expect(bloc).toContain("tt(\"nicht verfügbar\")");
  });

  it("le bloc « 🔒 Nicht verfügbar » n'a pas changé de population", () => {
    // Le FILTRE — qui décide QUI apparaît — est resté celui d'avant ; seul le
    // MOT a changé d'autorité. Un correcteur pressé qui élargirait le filtre
    // ferait apparaître deux fois les mêmes hommes dans un panneau qui les
    // sépare exprès (n°325).
    const bloc = src();
    expect(bloc).toContain(
      "const nichtFrei=maNames.filter(n=>!frei.includes(n)&&!gesperrtNamen.has(n)&&(busy.has(n)||isAbsent(abs,n,dd)||vOf(n)===\"nein\"))");
  });

  it("la ventilation `CODE_WORT` de la passe 1 est toujours complète — six verrous, six mots", () => {
    const bloc = src();
    for (const code of Object.values(SPERRE)) {
      expect(bloc, `le verrou ${code} a toujours son mot`).toMatch(new RegExp(`${code}\\s*:`));
    }
    expect(bloc).toContain("unbekannt:UNBEKANNT_TEXT");
    expect(bloc).toContain("kein_datum:KEIN_DATUM_TEXT");
  });
});

// ============================================================
//  ⑤ LA CLEF REACT DU BLOC « ⛔ Gesperrt » — deux homonymes bloqués
//     donnaient deux clefs identiques.
// ============================================================
describe("S35 · KONF2 ② — deux hommes du même nom ne partagent plus une clef", () => {
  // 30.09.2026 · W4/W5 — LE BLOC « ⛔ Gesperrt » A DÉMÉNAGÉ DANS
  // `AssistentPanel.jsx`, et le déménagement avait repris la clef par le NOM
  // SEUL — exactement la faute que ce garde-fou nomme. Il l'a rattrapée. Le
  // banc suit donc la règle là où elle vit, et il garde les deux moitiés :
  // la clef porte le rang, et le motif garde son formateur de date.
  const panneau = () => fs.readFileSync(
    path.resolve(process.cwd(), "src/modules/einsatzsteuerung/components/AssistentPanel.jsx"), "utf8");

  it("le rang porte la clef, le nom seul ne suffit plus", () => {
    const s = panneau();
    expect(s, "l'ancienne clef — identique pour deux homonymes bloqués")
      .not.toContain("key={`s_${p.name}`}");
    expect(s, "le rang de la liste est stable (tri déterministe, n°325)")
      .toContain("key={`s_${pi}|${p.name}`}");
  });

  it("le motif reste celui de la porte, avec son formateur de date", () => {
    // Garde-fou de la ligne [6] : si un jour cet écran perdait son formateur,
    // l'identité avec la cellule du plan se romprait en silence.
    const s = panneau();
    expect(s).toContain("sperrText(p.gruende, tt, datumFormat)");
    expect(s, "et l'absence de formateur ne se déguise pas en refus muet")
      .toContain('tt("Grund wurde nicht genannt")');
  });
});
