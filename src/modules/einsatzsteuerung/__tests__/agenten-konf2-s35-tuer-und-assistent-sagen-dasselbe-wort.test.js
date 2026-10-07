// ============================================================
//  S35 · KONF2 (05.09.2026) — « die Tür des Plans sagt WARUM », ligne [6]
//
//  L'ÉLÉMENT CITÉ : docs/AUTOPILOT/SZENARIEN-100-LAUF/2026-09-04/35.fix.json,
//  ligne repariert[6] — « Identite des motifs porte / assistant (rouge 3) :
//  figee, la ou elle n'etait qu'une intention de commentaire ».
//  La confirmation KONF2 (2026-09-05-KONF2/S35.confirm.json) l'a rendue ROUGE
//  avec ce motif : « aucune surface d'assistant distincte de la matrice n'a ete
//  localisee pour comparer le motif de Dorian Frei mot pour mot ».
//
//  CE BANC DIT DEUX CHOSES, ET SÉPARÉMENT.
//
//  ① LE ROUGE EST UN FAUX ROUGE — un rouge d'INSTRUMENT, pas d'application.
//     Le mesureur a comparé deux phrases qui ne peuvent pas coïncider, parce
//     qu'elles ne sortent pas de la même autorité :
//       · « abgelaufen · bis 06.08.26 » est le `title` d'une CELLULE de la
//         matrice ÜBERSICHT (VerwaltungBereich.jsx) — un état de DOCUMENT,
//         fabriqué par `statusInfo(...).label` + « bis » + la date ;
//       · le motif de la PORTE est `sperrText(gruende, tt, dateLabel)` =
//         « T3 Erste-Hilfe (abgelaufen · 12.09.2026) » — un refus de
//         PLANIFICATION, qui nomme la pièce et n'écrit jamais « bis ».
//     Chercher la première sur l'écran de l'assistant ne pouvait rien rendre.
//     La surface qu'il fallait lire EXISTE : PLANUNG > Wochenplan, bouton
//     « 🧠 Assistent: N · ⛔ M » d'une journée de Baustelle, panneau ouvert,
//     bloc « ⛔ Gesperrt ». Elle est derrière un bouton (`freiOpen[d]`) et
//     n'affiche que `VU_KANDIDATEN` bloqués sur les 126 de la production —
//     un homme nommé d'avance n'a aucune raison d'y être. Les trois pièges
//     sont figés ici pour que la prochaine mesure vise juste.
//
//  ② UN VRAI DÉFAUT TROUVÉ EN VÉRIFIANT LA LIGNE, ET RÉPARÉ À LA PORTE.
//     La ventilation par motif du même panneau (« ⛔ Gesperrt: 66 · Dokument
//     5 … ») traduisait par une table écrite à la main, `CODE_WORT`, qui
//     nommait QUATRE codes. `SPERRE` en porte SIX depuis le n°343
//     (`unbekannt`) et le banc PLAN du 03.09 (`kein_datum`). Le repli
//     `tt(CODE_WORT[c] || c)` sortait alors la CLEF BRUTE — et ni
//     `kein_datum` ni `unbekannt` n'ont d'entrée dans i18n.auto.js : l'écran
//     affichait « ⛔ Gesperrt: 66 · kein_datum 66 » en snake_case, dans les
//     cinq langues. Famille (ii) : une table recopiée à côté d'une autorité
//     qui a grandi. Et c'est le défaut que S35 combat exactement — la porte
//     doit dire POURQUOI, pas montrer son identifiant interne.
//     Réparé avec les chaînes que la porte pose DÉJÀ dans ses `gruende`
//     (`UNBEKANNT_TEXT`, `KEIN_DATUM_TEXT`), traduites dans les cinq langues :
//     aucun libellé neuf n'entre par cette correction.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import {
  darfEingeplantWerden, personDerZelle, sperrText,
  SPERRE, UNBEKANNT_TEXT, KEIN_DATUM_TEXT,
} from "../logic.js";
import { kandidatenBefund } from "../../../lib/planungsAssistent.js";
import { statusInfo } from "../../verwaltung/logic.js";
import { ttFor } from "../../../i18n.js";

const LANGUES = ["fr", "en", "tr", "pl", "ro"];

// ------------------------------------------------------------
//  LE SOL — le même semis P-A2-* que le banc S35 du 04.09, pour que les
//  deux bancs parlent des mêmes hommes. Aucun nom réel.
// ------------------------------------------------------------
const DIENSTAG = "2026-09-29";

const T1 = { id: "P-A2-T1", name: "T1 Sicherheitsunterweisung", pflicht: true };
const T3 = { id: "P-A2-T3", name: "T3 Erste-Hilfe", pflicht: true };
const T4 = { id: "P-A2-T4", name: "T4 G25", pflicht: true };
const TYPEN = [T1, T3, T4];

const MA = [
  { id: "p-a2-ma1", name: "P-A2-MA1 Kilic" },   // dossier complet
  { id: "p-a2-ma2", name: "P-A2-MA2 Barbu" },   // T3 PÉRIMÉ le 12.09.2026
  { id: "p-a2-ma4", name: "P-A2-MA4 Demir" },   // T4 MANQUANT
];

const dok = (maId, typId, ablaufAm) => ({
  id: `P-A2-D-${maId}-${typId}`, mitarbeiterId: maId, typId, ablaufAm,
  pruefung: { status: "geprueft" },
});

const DOKUMENTE = [
  dok("p-a2-ma1", T1.id, "2027-06-30"), dok("p-a2-ma1", T3.id, "2027-06-30"), dok("p-a2-ma1", T4.id, "2027-06-30"),
  dok("p-a2-ma2", T1.id, "2027-06-30"), dok("p-a2-ma2", T3.id, "2026-09-12"), dok("p-a2-ma2", T4.id, "2027-06-30"),
  dok("p-a2-ma4", T1.id, "2027-06-30"), dok("p-a2-ma4", T3.id, "2027-06-30"),
];

const SD = (regel) => ({ mitarbeiter: MA, ...(regel ? { dokumentRegel: regel } : {}) });

const porte = (regel) => ({
  stammdaten: SD(regel), maDokumente: DOKUMENTE, dokumentTypen: TYPEN,
  maFunktionen: {}, antraege: [], schulungen: [], verfuegbarkeit: {},
});

/** KW40 — personne n'est planifié : `busy` ne peut rien expliquer. */
const KW40 = () => ({
  tag: "KW40", monday: new Date("2026-09-28T00:00:00").toISOString(),
  blocks: [{
    titles: Array.from({ length: 7 }, () => ""),
    days: Array.from({ length: 7 }, () => ({ uhrzeit: "07:00-16:00", kunde: "", anr: "", status: "" })),
    pers: [], mat: [],
  }],
});

/** Le formateur de date de l'écran — App.jsx passe `dateLabel` aux DEUX surfaces. */
const dateLabel = (d) => `${String(d.getDate()).padStart(2, "0")}.${String(d.getMonth() + 1).padStart(2, "0")}.${d.getFullYear()}`;

// ------------------------------------------------------------
//  LES DEUX CHEMINS D'ÉCRAN, écrits comme App.jsx les écrit.
// ------------------------------------------------------------

/** LA CELLULE DU PLAN (App.jsx, `nichtPlanbar:` de la Schicht) : la personne
 *  est résolue par `personDerZelle` — l'identifiant d'abord (U0.1) — puis la
 *  porte parle, et `sperrText` habille. */
const motifDeLaCellule = (nom, regel, tt = (x) => x) => {
  const ma = personDerZelle(SD(regel), { gemeldet: nom }).ma;
  const u = darfEingeplantWerden(ma, { datum: DIENSTAG, funktion: null, name: nom }, porte(regel));
  return u.erlaubt ? null : sperrText(u.gruende, tt, dateLabel);
};

/** LE PANNEAU DE L'ASSISTANT (App.jsx, bloc « ⛔ Gesperrt ») : la même porte,
 *  appelée par `tuerLage`, et le MÊME `sperrText` avec les MÊMES trois
 *  arguments. */
const motifDeLAssistant = (nom, regel, tt = (x) => x) => {
  const ctx = { sd: SD(regel), namen: MA.map((m) => m.name), tuerKontext: porte(regel) };
  const b = kandidatenBefund(KW40(), 1, ctx, {});   // tag 1 = mardi 29.09
  const p = b.gesperrt.personen.find((x) => x.name === nom);
  return p ? sperrText(p.gruende, tt, dateLabel) : null;
};

// ============================================================
//  ① LA LIGNE [6] ELLE-MÊME — le même mot des deux côtés
// ============================================================
describe("S35 · KONF2 ① — la porte et l'assistant disent le MÊME mot", () => {
  it("le document PÉRIMÉ : la cellule du plan et le panneau de l'assistant rendent la même chaîne, mot pour mot", () => {
    const cellule = motifDeLaCellule("P-A2-MA2 Barbu", "nur_abgelaufen");
    const assistant = motifDeLAssistant("P-A2-MA2 Barbu", "nur_abgelaufen");
    expect(cellule, "la cellule doit refuser").toBe("T3 Erste-Hilfe (abgelaufen · 12.09.2026)");
    expect(assistant, "et l'assistant doit dire exactement la même chose").toBe(cellule);
  });

  it("le document MANQUANT sous `auch_fehlend` : même identité, et le motif dit « fehlt », pas « abgelaufen »", () => {
    const cellule = motifDeLaCellule("P-A2-MA4 Demir", "auch_fehlend");
    const assistant = motifDeLAssistant("P-A2-MA4 Demir", "auch_fehlend");
    expect(cellule).toBe("T4 G25 (fehlt)");
    expect(assistant).toBe(cellule);
    // Le bord (4) du scénario : un manque n'envoie pas chercher une date.
    expect(cellule, "un papier qui n'a jamais existé n'a pas de date de péremption")
      .not.toMatch(/\d{2}\.\d{2}\.\d{4}/);
  });

  it("l'identité tient dans les CINQ langues — l'écran de 20 h 55 est en français", () => {
    for (const lg of LANGUES) {
      const tt = (s) => ttFor(lg, s);
      const cellule = motifDeLaCellule("P-A2-MA2 Barbu", "nur_abgelaufen", tt);
      expect(motifDeLAssistant("P-A2-MA2 Barbu", "nur_abgelaufen", tt), `${lg}`).toBe(cellule);
      expect(cellule, `${lg} : le motif ne reste pas en allemand`).not.toContain("abgelaufen");
      expect(cellule, `${lg} : la date reste lisible`).toContain("12.09.2026");
    }
  });

  it("les DEUX surfaces d'écran existent et appellent `sperrText` avec les mêmes trois arguments", () => {
    const src = fs.readFileSync(path.resolve(process.cwd(), "src/legacy/App.jsx"), "utf8");
    // ============================================================
    //  30.09.2026 · W4/W5 — LE PANNEAU A DÉMÉNAGÉ, LA RÈGLE NON.
    //
    //  Le bloc « ⛔ Gesperrt » ne vit plus dans App.jsx : W4 l'a porté dans
    //  `AssistentPanel.jsx`. Le déménagement avait emporté le formateur de
    //  date (`sperrText(p.gruende, tt, null)`) : le panneau aurait dit
    //  « Prüfungsschein (abgelaufen) » là où la cellule dit « … · 12.09.2026 ».
    //  C'est EXACTEMENT ce que ce garde-fou existe pour attraper, et il l'a
    //  attrapé. Le composant reçoit donc son formateur en prop (`datumFormat`),
    //  et le banc suit la règle là où elle vit maintenant.
    // ============================================================
    const panel = fs.readFileSync(
      path.resolve(process.cwd(), "src/modules/einsatzsteuerung/components/AssistentPanel.jsx"), "utf8");
    // La cellule du plan (la PORTE, telle que le planificateur la lit).
    expect(src, "la cellule du plan rend le motif de la porte")
      .toContain("sperrText(u.gruende,tt,dateLabel)");
    // Le panneau de l'assistant (le bloc « ⛔ Gesperrt »), et son fil.
    expect(panel, "le panneau de l'assistant rend le motif de la porte")
      .toContain("sperrText(p.gruende, tt, datumFormat)");
    expect(src, "et l'hôte lui passe VRAIMENT le formateur de date")
      .toContain("datumFormat={dateLabel}");
    expect(panel, "un panneau qui perdrait son formateur rendrait un motif sans date")
      .not.toContain("sperrText(p.gruende, tt, null)");
    // Une seule fonction pour tous : si l'un des sites perdait `dateLabel`,
    // l'identité de la ligne [6] serait rompue SANS qu'aucun test unitaire ne
    // bouge — c'est exactement ce que ce garde-fou empêche. Mesuré le
    // 05.09.2026 : SEPT appels sur CINQ surfaces — la reprise de semaine
    // (l.1399-1400, toast), « Team vom Vortag » (l.4052, toast), la
    // duplication de Baustelle (l.4351-4352, toast), LA CELLULE DU PLAN
    // (l.5266) et LE PANNEAU DE L'ASSISTANT (l.5758). Les deux dernières
    // sont celles de la ligne [6] : les seules qui restent affichées.
    // On ne fige pas leur NOMBRE — il grandira — mais le fait qu'aucune ne
    // se passe du formateur de date.
    const avec = (src.match(/sperrText\([a-zA-Z]+\.gruende,\s*tt,\s*dateLabel\)/g) || []).length;
    const tous = (src.match(/sperrText\([a-zA-Z]+\.gruende,\s*tt\b/g) || []).length;
    expect(avec, "au moins les deux surfaces de S35").toBeGreaterThanOrEqual(2);
    expect(avec, "aucun écran ne rend le motif de la porte sans sa date").toBe(tous);
  });
});

// ============================================================
//  ② LE FAUX ROUGE, NOMMÉ : le repère du mesureur n'était pas
//     celui de la porte
// ============================================================
describe("S35 · KONF2 ② — « abgelaufen · bis 06.08.26 » ne sort PAS de la porte", () => {
  /** La cellule de la matrice ÜBERSICHT, reconstruite depuis SON autorité —
   *  VerwaltungBereich.jsx : `title = statusInfo(status).label [+ « · bis » + date]`. */
  const titreDeLaMatrice = (status, datum, tt = (x) => x) =>
    `${tt(statusInfo(status).label)}${datum ? ` · ${tt("bis")} ${datum}` : ""}`;

  it("la chaîne lue par le mesureur est bien celle de la MATRICE — un état de document, pas un refus de planification", () => {
    expect(titreDeLaMatrice("abgelaufen", "06.08.26")).toBe("abgelaufen · bis 06.08.26");
  });

  it("la porte n'écrit JAMAIS « bis » — les deux phrases ne peuvent pas coïncider, par construction", () => {
    const motif = motifDeLaCellule("P-A2-MA2 Barbu", "nur_abgelaufen");
    expect(motif, "le motif de la porte ne porte pas le mot de la matrice").not.toContain(" bis ");
    expect(motif, "il nomme la PIÈCE, ce que la matrice ne fait pas dans sa cellule")
      .toContain("T3 Erste-Hilfe");
    // Et la matrice, elle, ne nomme pas la pièce dans la cellule : c'est la
    // COLONNE qui la porte. Comparer les deux chaînes mot pour mot était donc
    // une comparaison sans objet — le faux rouge tient entièrement là.
    expect(titreDeLaMatrice("abgelaufen", "06.08.26")).not.toContain("T3 Erste-Hilfe");
  });

  it("le panneau de l'assistant est DERRIÈRE UN BOUTON, et il ne montre que dix bloqués", () => {
    const src = fs.readFileSync(path.resolve(process.cwd(), "src/legacy/App.jsx"), "utf8");
    // Piège 1 — le panneau n'existe pas tant que le bouton n'est pas cliqué.
    expect(src, "le panneau est conditionné par l'ouverture").toContain("freiOpen[d]&&");
    expect(src, "et le bouton qui l'ouvre porte le compte des bloqués")
      .toContain("setFreiOpen({...freiOpen,[d]:!freiOpen[d]})");
    // Piège 2 — même ouvert, il ne liste que les dix premiers. Sur la
    // production (126 bloqués), un homme nommé d'avance n'a aucune raison
    // d'être dans la fenêtre : le mesureur doit lire le FORMAT d'une ligne
    // affichée, jamais chercher un nom choisi ailleurs.
    // 30.09.2026 · W4/W5 — la troncature a suivi le panneau dans
    // `AssistentPanel.jsx`. Le déménagement l'avait perdue (126 bloqués se
    // seraient déroulés d'un coup) ; ce garde-fou l'a rattrapée, et la règle
    // est maintenant nommée là où elle vit, avec sa constante.
    const panel = fs.readFileSync(
      path.resolve(process.cwd(), "src/modules/einsatzsteuerung/components/AssistentPanel.jsx"), "utf8");
    expect(panel, "la liste des bloqués est tronquée")
      .toContain("gesperrtePersonen.slice(0, GESPERRT_FENSTER)");
    expect(panel, "et le reste est compté, pas caché").toContain("gesperrteRest > 0");
    expect(panel.match(/const GESPERRT_FENSTER = (\d+);/)[1], "dix").toBe("10");
    expect(src.match(/const VU_KANDIDATEN=(\d+);/)[1], "dix, la même fenêtre côté hôte").toBe("10");
  });

  it("le panneau ne s'affiche que sur une journée de Baustelle OUVERTE — sans chantier, pas d'écran à lire", () => {
    const src = fs.readFileSync(path.resolve(process.cwd(), "src/legacy/App.jsx"), "utf8");
    // Piège 3 — la journée doit porter une heure, un client ou une A-Nr.
    // Une semaine créée vide (décision 25) n'affiche AUCUN bouton Assistent :
    // la mesure exige de poser d'abord une Baustelle P-KETTE avec un jour actif.
    expect(src, "la journée ne se rend que si elle est renseignée")
      // 07.10.2026 (Wortlaut 374) : la condition vit dans le prédicat unique tagGeplant.
      .toContain("const on=tagGeplant(D);if(!on)return null;");
  });
});

// ============================================================
//  ③ LE DÉFAUT RÉPARÉ — la ventilation nomme les SIX verrous
// ============================================================
describe("S35 · KONF2 ③ — « ⛔ Gesperrt » ne montre plus une clef brute", () => {
  const codeWortSrc = () => {
    const src = fs.readFileSync(path.resolve(process.cwd(), "src/legacy/App.jsx"), "utf8");
    const m = src.match(/const CODE_WORT=\{([\s\S]*?)\};/);
    expect(m, "la table de ventilation existe toujours").toBeTruthy();
    return m[1];
  };

  it("CHAQUE code de `SPERRE` a son mot — la table suit l'autorité, elle ne la devine plus", () => {
    const table = codeWortSrc();
    const codes = Object.values(SPERRE);
    expect(codes, "six verrous depuis le banc PLAN du 03.09").toHaveLength(6);
    const manquants = codes.filter((c) => !new RegExp(`(^|[,{\\s])${c}\\s*:`).test(table));
    expect(manquants, `sans mot, l'écran affiche la clef brute : ${manquants.join(", ")}`).toEqual([]);
  });

  it("les deux mots ajoutés sont ceux que la PORTE pose déjà — aucun libellé neuf", () => {
    const table = codeWortSrc();
    // Des IDENTIFIANTS, pas de l'allemand recopié : une chaîne recopiée
    // diverge le jour où la porte change la sienne, et l'écran dirait alors
    // un autre mot que le détail juste en dessous.
    expect(table, "le cinquième verrou").toMatch(/unbekannt\s*:\s*UNBEKANNT_TEXT/);
    expect(table, "le sixième verrou").toMatch(/kein_datum\s*:\s*KEIN_DATUM_TEXT/);
    // Et ce sont bien les textes que `sperrText` affiche à la ligne du dessous.
    expect(sperrText([{ code: SPERRE.UNBEKANNT, text: UNBEKANNT_TEXT }])).toBe(UNBEKANNT_TEXT);
    expect(sperrText([{ code: SPERRE.KEIN_DATUM, text: KEIN_DATUM_TEXT }])).toBe(KEIN_DATUM_TEXT);
  });

  it("LA MESURE DU DÉFAUT ① — `kein_datum` n'est traduit NULLE PART : l'écran montrait la clef en snake_case", () => {
    // Mesuré le 05.09.2026 : zéro occurrence de « kein_datum » dans
    // i18n.auto.js. Le repli `tt(c)` rendait donc la clef telle quelle —
    // « ⛔ Gesperrt: 66 · kein_datum 66 », en français comme en allemand.
    for (const lg of LANGUES) {
      expect(ttFor(lg, SPERRE.KEIN_DATUM), `${lg} : la clef brute passait à l'écran`)
        .toBe(SPERRE.KEIN_DATUM);
      expect(ttFor(lg, KEIN_DATUM_TEXT), `${lg} : le mot de la porte, lui, est traduit`)
        .not.toBe(KEIN_DATUM_TEXT);
    }
  });

  it("LA MESURE DU DÉFAUT ② — `unbekannt` était traduit, mais par un AUTRE mot que le refus", () => {
    // Plus discret et plus trompeur que la clef brute : « unbekannt » existe
    // en i18n comme adjectif isolé, donc la ventilation disait « inconnu 3 »
    // pendant que le détail, deux lignes plus bas, disait « Aucun
    // collaborateur de ce nom ». Deux mots pour un seul refus, dans le MÊME
    // panneau — la contradiction d'écran que S35 est là pour fermer.
    for (const lg of LANGUES) {
      const clef = ttFor(lg, SPERRE.UNBEKANNT);
      const motif = ttFor(lg, UNBEKANNT_TEXT);
      expect(motif, `${lg} : le mot de la porte est traduit`).not.toBe(UNBEKANNT_TEXT);
      expect(clef, `${lg} : et ce n'était pas le même mot`).not.toBe(motif);
    }
  });

  it("les quatre mots d'avant n'ont pas bougé — aucune ventilation existante désarmée", () => {
    const table = codeWortSrc();
    for (const [code, mot] of [["dokument", "Dokument"], ["abwesend", "abwesend"],
      ["schulung", "Schulung"], ["nicht_verfuegbar", "nicht verfügbar"]]) {
      expect(table, `${code} garde son mot`).toContain(`${code}:"${mot}"`);
      for (const lg of LANGUES) {
        expect(ttFor(lg, mot), `${lg} · ${mot}`).not.toBe(mot);
      }
    }
  });
});
