// ============================================================
//  LAUF 4 · LE BILAN ET LA JOURNÉE DE CHAQUE PROFIL (Wortlaut 545).
//  « le test doit tester tout les profils..et tout les modules de tout les
//  profiles.. le test doit simuler la vie de l entreprise et tester le
//  travail de chaque profil dans son entiereté ».
//
//  Ce banc garde scripts/v10/lauf4/bilan.mjs sur des exemples posés dans un
//  dossier temporaire, tant que les preuves du banc (K2), de l'écran (K9),
//  le comparateur (K2) et les registres (K1, K10, K11) n'existent pas :
//   ① chaque classe du comparateur (PASS, A, B, C, I, M) est comptée juste ;
//   ② un geste sans preuve n'est pas vert, un PASS sans preuve non plus ;
//   ③ la journée d'un profil sort dans l'ordre de l'horloge ;
//   ④ un inconnu se dit inconnu, jamais zéro ;
//   ⑤ le document ne porte ni tiret long ni ligne de liste à tiret ;
//   ⑥ la tête dit en dix lignes ce que le propriétaire doit savoir ; chaînes,
//     liens, matrice, jalons et volume sont rendus.
//  Aucune base, aucun navigateur, aucun réseau.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { mkdtempSync, mkdirSync, writeFileSync, rmSync, readFileSync, existsSync, cpSync } from "node:fs";
import { tmpdir } from "node:os";
import process from "node:process";
import { RACINE } from "../../../scripts/v10/lauf4/geste-schema.mjs";
import { join } from "node:path";
import {
  liesQuellen, bilanRechnen, bilanTagMd, bilanLaufMd, zaehlen, seitenUrteil, journeeOrdnen,
  prosaFehler, sauber, schreibeBilan, matrix, ketten, liens, aufgabenStand, KLASSEN, fensterTage, tageMitWinter,
} from "../../../scripts/v10/lauf4/bilan.mjs";

const TAG = "2026-11-30";
const TAG2 = "2026-12-01";

function geste(teil) {
  const id = `${teil.tag || TAG}|${teil.profil}|${teil.familie}|${teil.objet || "x"}`;
  return {
    id,
    tag: teil.tag || TAG,
    uhr: `${teil.tag || TAG}T${teil.heure}`,
    akteur: { profil: teil.profil, konto: teil.konto || `p-vt2609-${teil.profil}` },
    quelle: teil.quelle || "v3",
    tor: teil.tor === undefined ? "bestaetigungRepository.antwort" : teil.tor,
    erwartet: { ergebnis: "ok" },
    lesen: teil.lesen || [{ profil: "einsatzleiter", schirm: "wochenplan", anker: "wp-zeile" }],
    deckt: teil.deckt || [`funktion:BE|${teil.profil}|${teil.familie}`],
    text: teil.text || `${teil.profil} ${teil.familie}`,
    ...(teil.kette ? { kette: teil.kette, glied: teil.glied } : {}),
    ...(teil.liens ? { liens: teil.liens } : {}),
    ...(teil.nach ? { nach: teil.nach } : {}),
    ...(teil.banc ? { banc: teil.banc } : {}),
    ...(teil.herkunft ? { herkunft: teil.herkunft } : {}),
    ...(teil.aufgabe ? { aufgabe: teil.aufgabe } : {}),
  };
}

// Huit gestes de la Lohn le 30.11, posés dans le désordre de l'horloge ;
// deux gestes d'un Mitarbeiter ; un geste de l'Einsatzleiter à la même minute
// qu'un autre qu'il suit (nach).
const LOHN = [
  geste({ profil: "lohn", familie: "monat-pruefen", heure: "16:00", objet: "c1", kette: "T8", glied: 2, text: "La Lohn relit le mois — avant la clôture", herkunft: "DREHBUCH-14-TAGE.json#2026-11-30/lohn/0" }),
  geste({ profil: "lohn", familie: "vorschuss", heure: "07:10", objet: "pass", kette: "T5", glied: 1, liens: ["L-vorschuss-lohnmonat"], deckt: ["ansicht:lohn", "funktion:BE|lohn|vorschuss"] }),
  geste({ profil: "lohn", familie: "abzug", heure: "09:30", objet: "a", kette: "T3", glied: 1, liens: ["L-beleg-abzug"] }),
  geste({ profil: "lohn", familie: "zuschlag", heure: "08:05", objet: "b", kette: "T8", glied: 1, aufgabe: ["lohn-zuschlaege"] }),
  geste({ profil: "lohn", familie: "monat-sperre", heure: "17:45", objet: "c2" }),
  geste({ profil: "lohn", familie: "export", heure: "12:00", objet: "i", liens: ["L-hors-registre"] }),
  geste({ profil: "lohn", familie: "akte", heure: "13:15", objet: "m" }),
  geste({ profil: "lohn", familie: "lesen", heure: "06:30", objet: "ohne", tor: null }),
];
const MA = [
  geste({ profil: "mitarbeiter", konto: "p-vt2609-m03", familie: "schicht-bestaetigen", heure: "05:40", objet: "M03" }),
  geste({ profil: "mitarbeiter", konto: "p-vt2609-m03", familie: "vorschuss-antrag", heure: "05:50", objet: "M03", banc: { spielbar: false, motif: "porte à nommer" } }),
];
const EL = [
  geste({ profil: "einsatzleiter", familie: "schicht-setzen", heure: "06:00", objet: "zwei", nach: [`${TAG}|einsatzleiter|schicht-pruefen|eins`] }),
  geste({ profil: "einsatzleiter", familie: "schicht-pruefen", heure: "06:00", objet: "eins" }),
];
const ALLE = [...LOHN, ...MA, ...EL];
const id = (familie, objet) => ALLE.find((g) => g.id.includes(`|${familie}|${objet}`)).id;

const PASS_ECRAN = (gid, extra = {}) => ({ id: gid, tag: TAG, statut: "PASS", grund: "", lu: { zeile: "ok" }, assertions: [{ ok: true, phrase: "ok" }], ...extra });
// La ligne du banc au format du joueur du lot K2 (scripts/v10/lauf4/banc/spieler.mjs) :
// verdict, motif, ergebnis { erwartet, erhalten }, kontrollen, lesen, werte.
const PASS_BANC = (gid, extra = {}) => ({
  id: gid, tag: TAG, welt: "MEM", verdict: "PASS", motif: "vert",
  ergebnis: { erwartet: "ok", erhalten: "ok", motif: null, art: "ok" },
  kontrollen: [{ kontrolle: "GOOD ACTOR", verdict: "PASS", stand: "gruen", motif: "accepté" }],
  lesen: [{ profil: "einsatzleiter", schirm: "wochenplan", anker: "wp-zeile", gelesen: { wert: "1" }, ok: true }],
  werte: [], ...extra,
});

// Le banc : tout vert sauf le geste « ohne » (aucune ligne) et le Vorschuss
// du Mitarbeiter (non jouable). Le geste « c2 » est rejoué : rouge puis vert.
const BANC = [
  ...LOHN.filter((g) => !g.id.endsWith("|ohne")).map((g) => PASS_BANC(g.id)),
  { id: id("monat-sperre", "c2"), verdict: "FAIL", motif: "premier essai", ergebnis: { erwartet: "ok", erhalten: "refus" } },
  PASS_BANC(id("monat-sperre", "c2")),
  PASS_BANC(id("schicht-bestaetigen", "M03")),
  PASS_BANC(EL[0].id),
  PASS_BANC(EL[1].id, {
    motif: "vert ; contrôles non jouables au banc : STALE VERSION/CAS",
    kontrollen: [{ kontrolle: "GOOD ACTOR", verdict: "PASS" }, { kontrolle: "STALE VERSION/CAS", verdict: "NICHT_SPIELBAR" }],
  }),
  { art: "orakel", tag: TAG, geprueft: 40, gleich: 40 },
  { id: "geste-fantome", statut: "PASS", gelesen: [1] },
];

// L'écran : le geste « pass » vert ; « a » vert (le comparateur dira A) ;
// « b » lit autre chose ; « c1 » et « c2 » verts ; « i » sans verdict ; « m »
// bloqué ; « zuschlag » vert. Le Mitarbeiter : PASS SANS PREUVE.
const ECRAN = [
  PASS_ECRAN(id("vorschuss", "pass")),
  PASS_ECRAN(id("abzug", "a")),
  { id: id("zuschlag", "b"), statut: "FAIL", grund: "la valeur lue diffère — 412,00 € au lieu de 415,00 €", lu: { wert: "412,00 €" }, assertions: [{ ok: false }] },
  PASS_ECRAN(id("monat-pruefen", "c1")),
  PASS_ECRAN(id("monat-sperre", "c2")),
  { id: id("export", "i"), statut: "OHNE", grund: "la recette n'a pas rendu de verdict pour ce geste" },
  { id: id("akte", "m"), statut: "BLOCKED", grund: "le monde ne porte pas la fiche" },
  { id: id("schicht-bestaetigen", "M03"), statut: "PASS", grund: "" },
  PASS_ECRAN(EL[1].id),
  { id: EL[0].id, statut: "PASS", grund: "", lu: { a: 1 }, assertions: [{ ok: true }, { ok: false }] },
];

// Le comparateur : une entrée de chaque classe, et une classe inconnue.
const VERGLEICH = {
  tag: TAG,
  orakel: { ecran: { geprueft: 40, gleich: 38 } },
  gesten: [
    { id: id("vorschuss", "pass"), klasse: "PASS" },
    { id: id("abzug", "a"), klasse: "A", ursache: "le moteur compte le Lohnabzug deux fois" },
    { id: id("zuschlag", "b"), klasse: "B", ursache: "l'écran lit le chemin KV, pas la table" },
    { id: id("monat-pruefen", "c1"), klasse: "C", richtung: "le serveur laisse passer", ursache: "politique de la table trop large" },
    { id: id("monat-sperre", "c2"), klasse: "c", richtung: "le serveur refuse à tort" },
    { id: id("export", "i"), klasse: "I", ursache: "la recette n'a pas trouvé l'ancre lohn-export" },
    { id: id("akte", "m"), klasse: "M", ursache: "la fiche de M07 n'est pas semée" },
    { id: id("schicht-bestaetigen", "M03"), klasse: "PASS" },
    { id: EL[1].id, klasse: "PASS" },
    { id: "hors-drehbuch", klasse: "Z", ursache: "classe mal écrite" },
  ],
};

let DIR;
let MODELL;

function ecrisJsonl(datei, lignes) {
  writeFileSync(datei, lignes.map((l) => JSON.stringify(l)).join("\n") + "\n");
}

beforeAll(() => {
  DIR = mkdtempSync(join(tmpdir(), "lauf4-bilan-"));
  const dreh = join(DIR, "drehbuch");
  mkdirSync(dreh);
  writeFileSync(join(dreh, `${TAG}.v3.json`), JSON.stringify({ tag: TAG, quelle: "v3", gesten: ALLE }));
  writeFileSync(join(dreh, `${TAG2}.stoerung.json`), JSON.stringify({
    tag: TAG2, quelle: "stoerung",
    gesten: [geste({ tag: TAG2, profil: "verwaltung", familie: "dokument-ablauf", heure: "08:00", quelle: "stoerung", kette: "T6", glied: 1, liens: ["L-dokument-plan"] })],
  }));
  ecrisJsonl(join(DIR, `BEWEIS-BANC-${TAG}.jsonl`), BANC);
  ecrisJsonl(join(DIR, `BEWEIS-${TAG}.jsonl`), ECRAN);
  writeFileSync(join(DIR, `VERGLEICH-${TAG}.json`), JSON.stringify(VERGLEICH));
  writeFileSync(join(DIR, `VOLUMEN-${TAG}.json`), JSON.stringify({ tag: TAG, debut: { octets_total: 1000000 }, fin: { octets_total: 1012345 } }));
  // Le registre au format réel du lot K1 (scripts/v10/lauf4/liens.mjs) : un
  // écrivain (ecrivain.modul) et plusieurs lecteurs (lecteurs[].modul), jamais
  // un simple von/nach. L-vorschuss-lohnmonat et L-beleg-abzug sont cités par
  // un geste de LOHN ; L-dokument-plan par le geste du TAG2 ; L-sans-geste par
  // aucun ; L-hors-registre n'est cité ici que par un geste, jamais écrit ici.
  writeFileSync(join(DIR, "LIENS-LAUF-4.json"), JSON.stringify({
    liens: [
      { id: "L-vorschuss-lohnmonat", fait: "tabelle:vorschuss", art: "metier", ecrivain: { porte: "antraege.posted", modul: "antraege" }, lecteurs: [{ modul: "lohn" }] },
      { id: "L-beleg-abzug", fait: "tabelle:kraftstoff_beleg", art: "metier", ecrivain: { porte: "kraftstoff.erfasst", modul: "kraftstoff" }, lecteurs: [{ modul: "lohn" }] },
      { id: "L-dokument-plan", fait: "tabelle:dokument_plan", art: "metier", ecrivain: { porte: "verwaltung.geplant", modul: "verwaltung" }, lecteurs: [{ modul: "planung" }, { modul: "lohn" }] },
      { id: "L-sans-geste", fait: "tabelle:fuhrpark_status", art: "metier", ecrivain: { porte: "fuhrpark.erfasst", modul: "fuhrpark" }, lecteurs: [{ modul: "statistik" }] },
    ],
  }));
  // Le relevé au format du lot K10 : menue[].view, aufgaben[] avec takt et renvois v3.
  writeFileSync(join(DIR, "PROFILE-LAUF-4.json"), JSON.stringify({
    profile: {
      lohn: {
        drole: "lohn",
        menue: [{ view: "lohn", label: "Lohn-Monat" }, { view: "zeiterfassung", label: "Zeiterfassung" }],
        aufgaben: [
          { id: "lohn-monat-pruefen", takt: "monat", v3: ["DREHBUCH-14-TAGE.json#2026-11-30/lohn/0"] },
          { id: "lohn-zuschlaege", takt: "tag" },
          { id: "lohn-datev", takt: "monat" },
        ],
        // Le relevé approfondi (sous-agent) du lot K10 : geliefert et fehlend, avec sa preuve.
        zuErledigen: {
          geliefert: [{ box: "Meine Aufgaben", wo: "todos", beleg: "src/legacy/App.jsx:6047", was: "Les tâches assignées au Lohn." }],
          fehlend: [{ box: "Lohn-Postfach", beweis: "La coque Postfach.jsx — et postfachLogik.js — n'existent pas." }],
        },
      },
      fuhrpark: {
        drole: "fuhrpark", menue: [{ view: "fuhrpark", label: "Fahrzeuge" }], aufgaben: [],
        // Le relevé direct (script) du lot K10 : boitesVues et coquilleCommune.
        zuErledigen: { boitesVues: ["postfach", "todos"], coquilleCommune: false, note: "Pas de Postfach commun par profil." },
      },
    },
  }));
  MODELL = bilanRechnen(liesQuellen({ dir: DIR }));
});

afterAll(() => { if (DIR) rmSync(DIR, { recursive: true, force: true }); });

describe("LAUF 4 · bilan (Wortlaut 545)", () => {
  it("① chaque classe du comparateur est comptée juste, la classe mal écrite à part", () => {
    const z = zaehlen(MODELL, [TAG]);
    expect(KLASSEN).toEqual(["PASS", "A", "B", "C", "I", "M"]);
    expect(z.klassen).toEqual({ PASS: 3, A: 1, B: 1, C: 2, I: 1, M: 1, OFFEN: 0, "?": 1 });
    expect(z.defauts.map((d) => d.klasse).sort()).toEqual(["A", "B", "C", "C"]);
    // la cause manquante se dit, elle n'est pas inventée
    const c2 = z.ecarts.find((e) => e.id === id("monat-sperre", "c2"));
    expect(c2.ursache).toBeNull();
    const md = bilanTagMd(MODELL, TAG);
    expect(md).toMatch(/\| A \| 1 \|/);
    expect(md).toMatch(/\| C \| 2 \|/);
    expect(md).toMatch(/\| classe inconnue \| 1 \|/);
    expect(md).toMatch(/le moteur compte le Lohnabzug deux fois/);
    expect(md).toMatch(/le serveur refuse à tort ; cause non écrite/);
    expect(md).toMatch(/Défauts de l'app trouvés \(classes A, B et C\) : 4 ;/);
  });

  it("② un geste sans preuve n'est pas vert ; un PASS sans preuve ni un PASS contredit non plus", () => {
    const parId = new Map(MODELL.eintraege.map((e) => [e.g.id, e]));
    expect(parId.get(id("lesen", "ohne")).banc.statut).toBe("NICHT_GESPIELT");
    expect(parId.get(id("lesen", "ohne")).ecran.statut).toBe("NICHT_GESPIELT");
    expect(parId.get(id("vorschuss-antrag", "M03")).banc.statut).toBe("NICHT_SPIELBAR");
    expect(parId.get(id("vorschuss-antrag", "M03")).banc.grund).toBe("porte à nommer");
    expect(parId.get(id("schicht-bestaetigen", "M03")).ecran.statut).toBe("SANS_PREUVE");
    expect(parId.get(EL[0].id).ecran.statut).toBe("FAIL");
    // le dernier verdict gagne : c2, rouge puis vert au banc
    expect(parId.get(id("monat-sperre", "c2")).banc.statut).toBe("PASS");
    // le PASS du comparateur sur M03 ne fait pas un geste juste : l'écran n'a pas de preuve
    expect(parId.get(id("schicht-bestaetigen", "M03")).juste).toBe(false);
    expect(parId.get(id("vorschuss", "pass")).juste).toBe(true);
    const z = zaehlen(MODELL, [TAG]);
    expect(z.juste).toBe(2);
    expect(z.passSansPreuve.map((e) => e.g.id)).toEqual([id("schicht-bestaetigen", "M03")]);
    expect(z.banc.PASS).toBe(10);
    expect(z.banc.NICHT_GESPIELT).toBe(1);
    expect(z.banc.NICHT_SPIELBAR).toBe(1);
    expect(z.ecran.PASS).toBe(5);
    // un geste sans aucune ligne : jamais vert, à aucun étage
    expect(seitenUrteil([], { id: "x" }, "banc").statut).toBe("NICHT_GESPIELT");
    expect(seitenUrteil(undefined, { id: "x" }, "ecran").statut).toBe("NICHT_GESPIELT");
    expect(seitenUrteil([{ id: "x", statut: "PASS" }], { id: "x" }, "ecran").statut).toBe("SANS_PREUVE");
    expect(seitenUrteil([{ id: "x", statut: "FREI", lu: {} }], { id: "x" }, "ecran").statut).toBe("FREI");
    expect(seitenUrteil([{ id: "x", ok: true, gelesen: [1] }], { id: "x" }, "banc").statut).toBe("PASS");
    // une ligne d'essai garde l'id du geste et peut y ajouter un suffixe « #… »,
    // même quand l'id du geste finit déjà par « #v3 »
    const zeilen = [{ id: "2026-11-30|gf|x|y#v3#wrong-actor", statut: "PASS", gelesen: [1] }];
    const q = { tage: [TAG], gesten: [{ ...LOHN[1], id: "2026-11-30|gf|x|y#v3", akteur: { profil: "gf", konto: "p-rolle-chefin" } }],
      banc: { [TAG]: { lignes: zeilen } }, ecran: { [TAG]: { absent: true } }, vergleich: { [TAG]: { absent: true } }, volumen: { [TAG]: { absent: true } },
      deckung: { absent: true }, liens: { absent: true }, profile: { absent: true }, torModul: new Map() };
    expect(bilanRechnen(q).eintraege[0].banc.statut).toBe("PASS");
    // le joueur de l'écran (K9) écrit SKIP : sauté, ni joué ni vert
    expect(seitenUrteil([{ id: "x", statut: "SKIP", grund: "nach rouge" }], { id: "x" }, "ecran").statut).toBe("SKIP");
  });

  it("③ la journée d'un profil sort dans l'ordre de l'horloge, nach compris à la même minute", () => {
    const ordre = journeeOrdnen(LOHN).map((g) => g.uhr.slice(11, 16));
    expect(ordre).toEqual(["06:30", "07:10", "08:05", "09:30", "12:00", "13:15", "16:00", "17:45"]);
    expect(journeeOrdnen(EL).map((g) => g.id)).toEqual([EL[1].id, EL[0].id]);
    // à la même minute et sans dépendance : l'ordre des sources (v3 avant kontrolle), comme le joueur de l'écran
    const essai = geste({ profil: "lohn", familie: "wrong-actor", heure: "07:10", objet: "k", quelle: "kontrolle" });
    expect(journeeOrdnen([essai, LOHN[1]]).map((g) => g.quelle)).toEqual(["v3", "kontrolle"]);
    const md = bilanTagMd(MODELL, TAG);
    const bloc = md.split("### lohn")[1].split("\n### ")[0];
    const heures = [...bloc.matchAll(/^\| (\d\d:\d\d) \|/gm)].map((m) => m[1]);
    expect(heures).toEqual(["06:30", "07:10", "08:05", "09:30", "12:00", "13:15", "16:00", "17:45"]);
    // un Mitarbeiter a sa propre journée, sous son compte
    expect(md).toMatch(/### mitarbeiter M03/);
    // les profils se suivent dans l'ordre du schéma : einsatzleiter avant lohn avant mitarbeiter
    expect(md.indexOf("### einsatzleiter")).toBeLessThan(md.indexOf("### lohn"));
    expect(md.indexOf("### lohn")).toBeLessThan(md.indexOf("### mitarbeiter M03"));
  });

  it("④ un inconnu se dit inconnu, jamais zéro", () => {
    const z2 = zaehlen(MODELL, [TAG2]);
    expect(z2.juste).toBeNull();
    expect(z2.klassen).toBeNull();
    const md2 = bilanTagMd(MODELL, TAG2);
    expect(md2).toMatch(/Juste \(oracle, banc et écran égaux, deux preuves vertes\) : inconnu/);
    expect(md2).toMatch(/Le comparateur par classe : inconnu/);
    expect(md2).toMatch(/Défauts de l'app trouvés \(classes A, B et C\) : inconnu/);
    expect(md2).toMatch(/volume écrit dans la base : inconnu/);
    expect(md2).not.toMatch(/Juste[^\n]*: 0 /);
    // le jour mesuré rend son volume et son oracle
    const md = bilanTagMd(MODELL, TAG);
    expect(md).toMatch(/12345 octets de plus/);
    expect(md).toMatch(/Oracle du soir au banc : 40 sur 40 \(100 %\), fermé ; à l'écran : 38 sur 40 \(95 %\), ouvert/);
    // le lauf entier (les 21 jours plus les 7 jours d'hiver) : les jours sans comparateur sont dits inconnus
    const zl = zaehlen(MODELL, MODELL.tage);
    expect(MODELL.tage).toHaveLength(28);
    expect(zl.ohneVgl.length).toBe(27);
    const lauf = bilanLaufMd(MODELL);
    expect(lauf).toMatch(/inconnu pour 27 jours/);
    // le registre de couverture absent : inconnu, pas zéro
    expect(lauf).toMatch(/DECKUNG-PLAN-LAUF-4\.json\) est absent : le nombre d'éléments sans geste est inconnu/);
  });

  it("⑤ le document ne porte ni tiret long ni ligne de liste à tiret", () => {
    const docs = [bilanTagMd(MODELL, TAG), bilanTagMd(MODELL, TAG2), bilanLaufMd(MODELL), bilanLaufMd(MODELL, { voll: true })];
    for (const md of docs) {
      expect(prosaFehler(md)).toEqual([]);
      expect(md).not.toMatch(/[\u2014\u2013]/);
      expect(md).not.toMatch(/^\s*[-*+]\s/m);
    }
    // les textes venus des sources sont nettoyés : le tiret long du geste et du motif devient une virgule
    expect(bilanTagMd(MODELL, TAG)).toMatch(/La Lohn relit le mois, avant la clôture/);
    expect(sauber("a — b – c")).toBe("a, b, c");
    // et le garde lui-même voit les fautes
    expect(prosaFehler("Titre\n- une ligne\nun — tiret")).toHaveLength(2);
  });

  it("⑥ la tête tient en dix lignes ; matrice, chaînes, liens et sections sont rendus", () => {
    const md = bilanLaufMd(MODELL);
    const tete = md.split("## 1. Ce que le propriétaire doit savoir\n\n")[1].split("\n\n## 2.")[0].split("\n");
    expect(tete).toHaveLength(10);
    tete.forEach((l, i) => expect(l.startsWith(`${i + 1}. `)).toBe(true));
    for (const s of ["## 2. Les trois semaines de chaque profil", "## 3. La matrice profil par module, et les tâches de métier", "## 4. Les chaînes T1 à T17, maillon par maillon",
      "## 5. Les liens joués et les liens ouverts", "## 6. Les écarts du comparateur, par classe", "## 7. Les jalons de l'oracle",
      "## 8. Le volume écrit dans la base", "## 9. La couverture", "## 10. Ce qui bloque", "## 11. Les sources lues"]) expect(md).toContain(s);
    // la matrice : la Lohn joue son entrée de menu « lohn » (vert), ne joue pas « zeiterfassung »
    // (ouvert) ; le fuhrpark voit « fuhrpark » sans geste (ouvert) ; les gestes sans entrée de menu
    // se rangent sous le module de leur porte
    const mx = matrix(MODELL, MODELL.tage);
    const zeile = (m) => mx.lignes.find((l) => l.modul === m);
    expect(zeile("lohn").zellen[mx.profile.indexOf("lohn")]).toBe("vert");
    expect(zeile("zeiterfassung").zellen[mx.profile.indexOf("lohn")]).toBe("ouvert");
    expect(zeile("fuhrpark").zellen[mx.profile.indexOf("fuhrpark")]).toBe("ouvert");
    expect(zeile("bestaetigung (porte)").zellen[mx.profile.indexOf("lohn")]).toBe("rouge");
    expect(zeile("bestaetigung (porte)").zellen[mx.profile.indexOf("fuhrpark")]).toBe("");
    // les tâches de métier : par renvoi v3, par champ aufgabe, ou sans geste
    const a = Object.fromEntries(aufgabenStand(MODELL, MODELL.tage).find((x) => x.profil === "lohn").zeilen.map((y) => [y.id, y.zustand]));
    expect(a).toEqual({ "lohn-monat-pruefen": "rouge", "lohn-zuschlaege": "rouge", "lohn-datev": "sans geste" });
    expect(md).toMatch(/\| lohn \| 3 \| 0 \| 0 \| 2 \| 0 \| 1 \|/);
    // les chaînes : T5 verte (un seul maillon, juste), T8 pas verte, T6 non jouée
    const k = Object.fromEntries(ketten(MODELL, MODELL.tage).map((x) => [x.kette, x]));
    expect(k.T5.gruen).toBe(true);
    expect(k.T8.gruen).toBe(false);
    expect(k.T6.zeilen[0].zustand).toBe("non joué");
    expect(k.T1.anzahl).toBe(0);
    // les liens : un joué, les autres ouverts, un cité par un geste mais absent du registre
    const lignesLiens = liens(MODELL, MODELL.tage).zeilen;
    const li = Object.fromEntries(lignesLiens.map((l) => [l.id, l.zustand]));
    expect(li).toEqual({
      "L-beleg-abzug": "rouge", "L-dokument-plan": "non joué", "L-hors-registre": "rouge",
      "L-sans-geste": "sans geste", "L-vorschuss-lohnmonat": "joué des deux côtés",
    });
    expect(md).toMatch(/registre des liens \(LIENS-LAUF-4\.json\) en porte 4 hors liens rayés/);
    // le nom du lien vient de la forme réelle du lot K1 (ecrivain.modul, lecteurs[].modul),
    // jamais von/nach ; un lien absent du registre n'invente pas de nom
    const nomDe = Object.fromEntries(lignesLiens.map((l) => [l.id, l.name]));
    expect(nomDe["L-vorschuss-lohnmonat"]).toBe("antraege › lohn");
    expect(nomDe["L-dokument-plan"]).toBe("verwaltung › lohn, planung");
    expect(nomDe["L-hors-registre"]).toBe("");
    expect(md).toMatch(/1 lien nommé par des gestes et absent du registre : `L-hors-registre`/);
    // la ligne de preuve qui ne renvoie à aucun geste ne colore rien
    expect(md).toMatch(/1 ligne de preuve ne renvoie à aucun geste du Drehbuch/);
  });

  it("⑦ schreibeBilan écrit le bilan du jour et celui du lauf, et refuse un jour hors fenêtre", () => {
    const aus = join(DIR, "aus");
    const { docs } = schreibeBilan({ dir: DIR, aus, erzeugt: new Date("2026-12-16T20:00:00Z") });
    expect(docs.map((d) => d.datei.split(/[\\/]/).pop())).toEqual([`BILAN-${TAG}.md`, `BILAN-${TAG2}.md`, "BILAN-LAUF-4.md"]);
    expect(existsSync(join(aus, "BILAN-LAUF-4.md"))).toBe(true);
    expect(readFileSync(join(aus, `BILAN-${TAG}.md`), "utf8")).toMatch(/^# LAUF 4 : bilan du lundi 30\.11\.2026, jour 5/);
    expect(() => schreibeBilan({ dir: DIR, aus, tag: "2026-12-17", stdout: true })).toThrow(/hors de la fenêtre/);
    expect(fensterTage()).toHaveLength(21);
    // décision Porte 5, §4 : un jour d'hiver (WINTERTAGE) a son bilan comme les autres, jamais numéroté « jour N »
    expect(tageMitWinter()).toHaveLength(28);
    expect(() => schreibeBilan({ dir: DIR, aus, tag: "2026-01-03", stdout: true })).toThrow(/hors de la fenêtre/);
    const hiver = schreibeBilan({ dir: DIR, aus, tag: "2026-12-24", stdout: true });
    expect(hiver.docs[0].md).toMatch(/^# LAUF 4 : bilan du jeudi 24\.12\.2026, jour d'hiver/);
    // le titre du lauf sépare les trois semaines des jours d'hiver, sans gonfler la portée annoncée
    expect(bilanLaufMd(MODELL)).toMatch(/^# LAUF 4 : bilan des trois semaines, du 26\.11 au 16\.12\.2026, et 7 jours d'hiver \(24\.12\.2026, 25\.12\.2026, 26\.12\.2026, 31\.12\.2026, 04\.01\.2027, 06\.01\.2027, 07\.01\.2027\)/);
    // Pour relire les exemples rendus : BILAN_BEISPIEL_AUS=<dossier> npx vitest run src/__tests__/lauf4/bilan.test.js
    if (process.env.BILAN_BEISPIEL_AUS) schreibeBilan({ dir: DIR, aus: process.env.BILAN_BEISPIEL_AUS, voll: true });
  });

  it("⑧ BILAN-VORLAGE.md suit la règle de forme, et son exemple est ce que le bilan rend", () => {
    const vorlage = readFileSync(join(RACINE, "docs", "AUTOPILOT", "VT2609", "LAUF-4", "BILAN-VORLAGE.md"), "utf8");
    expect(prosaFehler(vorlage)).toEqual([]);
    const beispiel = vorlage.split("## 8. Un exemple")[1].split("\n").filter((l) => /^\d+\. /.test(l));
    const tete = bilanTagMd(MODELL, TAG).split("## 1. Ce que le propriétaire doit savoir\n\n")[1].split("\n\n## 2.")[0].split("\n");
    expect(beispiel).toEqual(tete);
  });

  it("⑨ le plan de couverture du lot K11 : trous, familles, exclusions signées ou non, maillons attendus", () => {
    const dir = mkdtempSync(join(tmpdir(), "lauf4-bilan-k11-"));
    try {
      cpSync(DIR, dir, { recursive: true });
      writeFileSync(join(dir, "DECKUNG-PLAN-LAUF-4.json"), JSON.stringify({
        version: 4, ok: false,
        resume: ["Le plan est ouvert : 12 trou(s)."],
        familien: {
          funktion: { gesamt: 765, ausgeschlossen: 1, banc: 10, ecran: 9, beide: 9, trous: 755 },
          lien: { gesamt: 0, ausgeschlossen: 0, banc: 0, ecran: 0, beide: 0, trous: 0 },
        },
        fehlendeQuellen: ["liens"],
        trous: { gesamt: 12, parFamille: { funktion: [{ key: "funktion:BE|lohn|lohn-datev", fehlt: ["banc", "ecran"] }], kette: [{ key: "kette:T5|2", fehlt: ["banc"] }] } },
        ausschluesse: {
          angewendet: [{ id: "profil-modul:lohn|zeiterfassung", motif: "vue relevée par erreur", signiert: { von: "le propriétaire", am: "2026-10-12" } }],
          nichtAngewendet: [{ id: "funktion:BE|master|master-cleanup", motif: "le cleanup VT2609 n'est pas joué" }],
        },
        ketten: [{ id: "T5", name: "L'absence qui cogne partout", maillons: 9 }, { id: "T8", name: "Le mois qui se ferme", maillons: 12 }],
        nichtZuDecken: [{ key: "klausel:198", klasse: "prozedur" }],
      }));
      const m = bilanRechnen(liesQuellen({ dir }));
      // la case exclue par une exclusion signée
      const mx = matrix(m, m.tage);
      expect(mx.lignes.find((l) => l.modul === "zeiterfassung").zellen[mx.profile.indexOf("lohn")]).toBe("exclu");
      // T5 : un maillon vert sur les neuf attendus, la chaîne n'est pas verte
      const t5 = ketten(m, m.tage).find((k) => k.kette === "T5");
      expect(t5.soll).toBe(9);
      expect(t5.zeilen).toHaveLength(9);
      expect(t5.gruen).toBe(false);
      expect(t5.zeilen[1].zustand).toBe("aucun geste");
      const md = bilanLaufMd(m);
      expect(prosaFehler(md)).toEqual([]);
      expect(md).toMatch(/T5 L'absence qui cogne partout : pas verte, 1 maillon vert sur 9 \(9 attendus au plan de couverture\)/);
      expect(md).toMatch(/\| funktion \| 765 \| 1 \| 10 \| 9 \| 9 \| 755 \|/);
      expect(md).toMatch(/\| lien \| inconnu \(liens absent\) \|/);
      expect(md).toMatch(/Éléments sans geste : 12, par exemple `funktion:BE\|lohn\|lohn-datev`/);
      expect(md).toMatch(/signée par le propriétaire le 2026-10-12/);
      expect(md).toMatch(/master-cleanup \(le cleanup VT2609 n'est pas joué ; non signée, elle ne vaut pas\)/);
      expect(md).toMatch(/le plan de couverture compte 12 trous/i);
      expect(md).toMatch(/1 exclusion attend la signature de le propriétaire/i);
      // sans plan, le nombre de maillons attendus se dit inconnu
      expect(bilanLaufMd(MODELL)).toMatch(/nombre de maillons attendus inconnu : plan de couverture absent/);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("⑩ le format du lot K2 : verdicts MONDE, FEHLER et NICHT_SPIELBAR, lecture prouvée par lesen, OFFEN, contrôles et oracle", () => {
    const T = "2026-11-26";
    const dir = mkdtempSync(join(tmpdir(), "lauf4-bilan-k2-"));
    try {
      mkdirSync(join(dir, "drehbuch"));
      const G = (profil, familie, objet, heure, extra = {}) => ({ ...geste({ tag: T, profil, familie, objet, heure }), ...extra });
      const g1 = G("einsatzleiter", "schicht-setzen", "M02-B05", "06:10", { tor: "planungRepository.writeWeekZusammengefuehrt", kontrollen: ["GOOD ACTOR"] });
      const g2 = G("einsatzleiter", "schicht-setzen", "M01-B05", "06:05", { tor: "planungRepository.writeWeekZusammengefuehrt", kontrollen: ["GOOD ACTOR", "AUDIT"] });
      const g3 = G("lohn", "stunden-relesen", "M01", "20:00", { tor: null, lesen: [{ profil: "lohn", schirm: "buero", anker: "buero-erfassung-kalender" }],
        erwartet: { ergebnis: "ok", werte: [{ was: "Stunden M01", wert: 4, orakel: "lohnMonat.m01.stunden" }] } });
      const g4 = G("mitarbeiter", "schicht-bestaetigen", "M01", "12:30", { akteur: { profil: "mitarbeiter", konto: "p-vt2609-m01" } });
      const g5 = G("mitarbeiter", "vorschuss-antrag", "M01", "12:40", { akteur: { profil: "mitarbeiter", konto: "p-vt2609-m01" }, banc: { spielbar: false, motif: "porte à nommer" } });
      const g6 = G("gf", "vorschuss-entscheiden", "M12", "09:30", { tor: "sonstigeAntraegeRepository.antragBearbeiten" });
      writeFileSync(join(dir, "drehbuch", `${T}.v3.json`), JSON.stringify({ tag: T, quelle: "v3", gesten: [g1, g2, g3, g4, g5, g6] }));
      // Les lignes telles que banc/spieler.mjs les écrit (raccourcies).
      const kopf = (g) => ({ id: g.id, tag: T, uhr: g.uhr, quelle: "v3", tor: g.tor, akteur: g.akteur, kette: null, glied: null, welt: "MEM", pfad: { planung: "kv", meldungen: "demo" } });
      writeFileSync(join(dir, `BEWEIS-BANC-${T}.jsonl`), [
        { ...kopf(g1), verdict: "PASS", motif: "vert", aufruf: { modus: "adaptateur" }, ergebnis: { erwartet: "ok", erhalten: "ok", motif: null, art: "ok" },
          kontrollen: [{ kontrolle: "GOOD ACTOR", verdict: "PASS", stand: "gruen", motif: "accepté pour einsatzleiter" }],
          lesen: [{ profil: "einsatzleiter", schirm: "wochenplan", anker: "wochenplan.zeile", gelesen: { wert: "06:00-18:00" }, ok: true }], werte: [], dauer_ms: 15 },
        { ...kopf(g2), verdict: "FAIL", motif: "contrôle(s) en échec : AUDIT (aucune ligne d'acte)", ergebnis: { erwartet: "ok", erhalten: "ok" },
          kontrollen: [{ kontrolle: "GOOD ACTOR", verdict: "PASS" }, { kontrolle: "AUDIT", verdict: "FAIL", motif: "aucune ligne d'acte" }], lesen: [], werte: [] },
        { ...kopf(g3), verdict: "PASS", motif: "vert", aufruf: null, ergebnis: null, kontrollen: [],
          lesen: [{ profil: "lohn", schirm: "buero", anker: "buero-erfassung-kalender", soll: { wert: 4 }, gelesen: { wert: 4 }, ok: true }], werte: [] },
        { ...kopf(g4), verdict: "MONDE", motif: "la semaine 23.11-29.11.26 n'existe pas au plan", dauer_ms: 2 },
        { ...kopf(g5), verdict: "NICHT_SPIELBAR", motif: "porte à nommer", dauer_ms: 0 },
        { ...kopf(g6), verdict: "FEHLER", motif: "porte introuvable : sonstigeAntraegeRepository.antragBearbeiten", dauer_ms: 1 },
      ].map((l) => JSON.stringify(l)).join("\n") + "\n");
      // Le comparateur tel que vergleich.mjs l'écrit.
      const orakel = (werte = []) => ({ ergebnis: "ok", werte });
      writeFileSync(join(dir, `VERGLEICH-${T}.json`), JSON.stringify({
        tag: T, erzeugt: "2026-10-11T19:00:00.000Z", quellen: {}, klassen: { PASS: "Oracle, banc et écran égaux" },
        summe: { PASS: 0, A: 1, B: 0, C: 0, I: 1, M: 1, OFFEN: 3 }, offen: 3, ohneGeste: [],
        gesten: [
          { id: g1.id, klasse: null, stand: "OFFEN", motif: "pas de ligne à l'écran : le geste n'a pas encore été joué à l'écran", fehlt: "ecran", banc: { verdict: "PASS" }, ecran: null, orakel: orakel() },
          { id: g2.id, klasse: "A", stand: "A", motif: "le banc juge le geste FAIL : contrôle(s) en échec : AUDIT (aucune ligne d'acte)", banc: { verdict: "FAIL" }, ecran: null, orakel: orakel() },
          { id: g3.id, klasse: null, stand: "OFFEN", motif: "pas de ligne à l'écran", fehlt: "ecran", banc: { verdict: "PASS" }, ecran: null,
            orakel: orakel([{ was: "Stunden M01", wert: 4, orakel: "lohnMonat.m01.stunden", orakelGefunden: true, orakelWert: 4, soll: 4 }]) },
          { id: g4.id, klasse: "M", stand: "M", motif: "le monde ne porte pas l'objet du geste : la semaine 23.11-29.11.26 n'existe pas au plan", banc: { verdict: "MONDE" }, ecran: null, orakel: orakel() },
          { id: g5.id, klasse: null, stand: "OFFEN", motif: "le banc ne sait pas jouer ce geste : porte à nommer", fehlt: "banc", banc: { verdict: "NICHT_SPIELBAR" }, ecran: null, orakel: orakel() },
          { id: g6.id, klasse: "I", stand: "I", motif: "l'outil du banc n'a pas pu jouer le geste : porte introuvable", banc: { verdict: "FEHLER" }, ecran: null, orakel: orakel() },
        ],
      }));
      const m = bilanRechnen(liesQuellen({ dir }));
      const st = Object.fromEntries(m.eintraege.map((e) => [e.g.id, e.banc.statut]));
      expect(st).toEqual({ [g1.id]: "PASS", [g2.id]: "FAIL", [g3.id]: "PASS", [g4.id]: "MONDE", [g5.id]: "NICHT_SPIELBAR", [g6.id]: "FEHLER" });
      const z = zaehlen(m, [T]);
      // NICHT_SPIELBAR n'est pas joué ; MONDE et FEHLER sont joués et ne sont pas verts
      expect(z.banc.joues).toBe(5);
      expect(z.banc.PASS).toBe(2);
      expect(z.kontrollen.banc).toEqual({ essayes: 3, PASS: 2, FAIL: 1, NICHT_SPIELBAR: 0, autres: 0 });
      expect(z.kontrollen.ecran).toBeNull();
      // OFFEN n'est ni une classe inconnue ni un PASS, ni un écart
      expect(z.klassen).toEqual({ PASS: 0, A: 1, B: 0, C: 0, I: 1, M: 1, OFFEN: 3, "?": 0 });
      expect(z.ecarts.map((e) => e.klasse).sort()).toEqual(["A", "I", "M"]);
      expect(z.defauts).toHaveLength(1);
      expect(z.juste).toBe(0);
      // l'oracle tiré des entrées : au banc, un geste cite l'oracle et l'égale ; à l'écran, pas encore jugé
      expect(m.proTag[T].orakel.banc).toMatchObject({ geprueft: 1, gleich: 1, geschlossen: true });
      const md = bilanTagMd(m, T);
      expect(prosaFehler(md)).toEqual([]);
      expect(md).toMatch(/1 en échec de l'outil, 1 sans l'objet du monde/);
      expect(md).toMatch(/contrôles du Gate Sweep : 3 essayés, 2 verts, 1 rouge, 0 non jouable/);
      expect(md).toMatch(/PASS 0, A 1, B 0, C 0, I 1, M 1, OFFEN 3\./);
      expect(md).toMatch(/\| OFFEN \| 3 \|/);
      expect(md).toMatch(/3 gestes restent OFFEN : 1 sans le banc, 2 sans l'écran/);
      expect(md).toMatch(/monde sans l'objet : la semaine 23\.11-29\.11\.26 n'existe pas au plan/);
      expect(md).toMatch(/OFFEN, il manque le banc/);
      expect(md).toMatch(/Oracle du soir au banc : 1 sur 1 \(100 %\), fermé/);
      expect(md).not.toMatch(/classe inconnue/);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("⑪ la boîte « zu erledigen » du lot K10 : approfondie ou directe, jamais le jour joué", () => {
    const md = bilanLaufMd(MODELL);
    expect(md).toContain("## 12. La boîte « zu erledigen » de chaque profil");
    const bloc = md.split("## 12. La boîte « zu erledigen » de chaque profil")[1];
    // lohn : relevé approfondi, une boîte livrée, un manque avec sa preuve
    expect(bloc).toMatch(/\| lohn \| Meine Aufgaben \| approfondi \| Lohn-Postfach : La coque Postfach\.jsx, et postfachLogik\.js, n'existent pas\. \|/);
    // fuhrpark : relevé direct, Postfach non unifié, la note en cause
    expect(bloc).toMatch(/\| fuhrpark \| postfach ; todos \| direct \| Postfach unifié \(concept n° 26\) : Pas de Postfach commun par profil\. \|/);
    // un profil du relevé sans zuErledigen (einsatzleiter n'est pas dans la fixture) : inconnu, jamais zéro
    expect(bloc).toMatch(/\| einsatzleiter \| inconnu \| inconnu \| inconnu \|/);
    // le point du concept que cette section ne tranche pas reste dit « inconnu », jamais fermé
    expect(bloc).toMatch(/reste inconnu tant qu'elle manque/);
    expect(prosaFehler(md)).toEqual([]);
    // sans PROFILE-LAUF-4.json : la section entière se dit inconnue
    const sansProfil = bilanLaufMd(bilanRechnen({ ...liesQuellen({ dir: DIR }), profile: { absent: true } }));
    expect(sansProfil).toMatch(/inconnu : le relevé des profils \(PROFILE-LAUF-4\.json\) est absent\./);
  });
});
