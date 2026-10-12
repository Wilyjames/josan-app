// ============================================================
//  LAUF 4 · UN MONDE D'EXEMPLE, POUR DIRE LA FORME (lot M7).
//
//  Ce n'est PAS un semis du test : c'est la forme que le moteur attend,
//  écrite une fois, pour que le lot K2 n'ait pas à la deviner et pour que le
//  banc des invariants ait un sol propre à fausser.
//
//  Le jour est le 26.11.2026 (jeudi), premier jour du LAUF 4 ; la semaine est
//  celle du 23.11. Les clefs et les formes sont celles du code d'aujourd'hui.
//  Les valeurs qui se dérivent (l'empreinte d'une Schicht confirmée) ne sont
//  PAS écrites en dur : elles se calculent par la loi de l'app, sinon le monde
//  d'exemple garderait un chiffre périmé le jour où la loi change.
// ============================================================
import { weekEinsaetze, schnappschuss, fingerprint } from "../../../../src/lib/woche.js";
import { wKey, sKey } from "../../../../src/modules/bestaetigung/logic.js";

export const TAG = "2026-11-26";
export const MONTAG = "2026-11-23";
export const WOCHE_TAG = "48-26";

/** La semaine : un Kasten, un jour occupé (jeudi), un homme avec son
 *  véhicule. `d = 3` est le 26.11. */
function woche() {
  return {
    tag: WOCHE_TAG, monday: MONTAG,
    blocks: [{
      addr: "Bahnhof Ost, Gleis 4", rechnr: "",
      titles: ["", "", "", "B05", "", "", ""],
      days: [{}, {}, {}, { uhrzeit: "13:00-19:00", status: "", kunde: "DB Netz" }, {}, {}, {}],
      pers: [{ perDay: [{}, {}, {},
        { funktion: "SIPO", gemeldet: "Max Mustermann", maId: "m01", auto: "X" }, {}, {}, {}] }],
      mat: [],
    }],
  };
}

/** Le monde juste : rien ne s'y contredit. Chaque appel rend un objet NEUF
 *  (un banc qui fausse le monde ne doit pas fausser celui du banc suivant). */
export function beispielWelt() {
  const w = woche();
  const e = weekEinsaetze(w)[0];
  const unterschrift = fingerprint(schnappschuss(e, w.monday));
  const k = wKey(WOCHE_TAG, e.name);
  const sk = sKey(e);
  return {
    tag: TAG,
    uhr: `${TAG}T20:00:00.000Z`,
    kv: {
      "plan:index": [WOCHE_TAG],
      [`plan:week:${WOCHE_TAG}`]: w,

      "app:stammdaten": {
        mitarbeiter: [{ id: "m01", name: "Max Mustermann", personalnr: "101" },
          { id: "m02", name: "Ayse Demir", personalnr: "102" }],
        loehne: { m01: { satz: 20 }, m02: { satz: 18 } },
        // Un homme parti le 20.11 : plus de fiche, plus de taux dans la table,
        // son taux gardé au registre pour le mois qu'il a travaillé.
        austritte: {
          m03: { name: "Hasan Yilmaz", datum: "2026-11-20", personalnr: "103",
            steuerklasse: "1", vertrag: "Vollzeit", satz: { satz: 19 } },
        },
      },

      // Les heures réelles : la case, sa provenance, et la ligne du journal.
      "state:ist": {
        [e.id]: { von: "13:00", bis: "19:00", st: "ok", ts: `${TAG}T19:10:00.000Z`, plan: e.net },
      },
      "state:zeitbefunde": {
        [`${TAG}|m01`]: {
          sid: "", tag: TAG, person: { name: "Max Mustermann", maId: "m01" },
          ort: { weekTag: WOCHE_TAG, bi: 0, d: 3, pi: 0 },
          quellen: { ist: { wer: "Eva Leiter", wann: `${TAG}T19:10:00.000Z`, kanal: "einsatzleiter" } },
          korrekturen: [], klaerungRef: null,
        },
      },

      // La promesse du Mitarbeiter, avec l'empreinte du plan qu'il a vu.
      "state:conf": {},
      "state:conf2": {
        [k]: {
          ts: `${TAG}T12:30:00.000Z`,
          schichten: {
            [sk]: { st: "bestaetigt", ts: `${TAG}T12:30:00.000Z`, quelle: "app",
              v: unterschrift, snap: schnappschuss(e, w.monday) },
          },
        },
      },

      // Le mois en cours a été fermé à 10 h, rouvert à 11 h avec un motif : ce
      // qui s'écrit APRÈS la réouverture est légitime, et l'invariant doit le
      // voir ainsi. C'est pour cela qu'il lit l'historique et non le statut.
      "state:monatsabschluss": {
        "2026-11": {
          monat: "2026-11", status: "offen",
          geschlossenVon: "Eva Leiter", geschlossenAm: `${TAG}T10:00:00.000Z`,
          wiedergeoeffnetVon: "Eva Leiter", wiedergeoeffnetAm: `${TAG}T11:00:00.000Z`,
          wiedergeoeffnetGrund: "Abzug zu korrigieren",
          verlauf: [
            { id: "h1", aktion: "geschlossen", akteur: "Eva Leiter", ts: `${TAG}T10:00:00.000Z` },
            { id: "h2", aktion: "geoeffnet", akteur: "Eva Leiter", ts: `${TAG}T11:00:00.000Z`,
              grund: "Abzug zu korrigieren" },
          ],
        },
      },
      "state:kaskade_journal": [],

      "state:fuhrpark": {
        fahrzeuge: [{ id: "f1", kennzeichen: "B-JO 101", mitarbeiterId: "m01" },
          { id: "f2", kennzeichen: "B-JO 102", mitarbeiterId: null }],
        zuordnungen: [{ id: "z1", fahrzeugId: "f1", mitarbeiterId: "m01",
          mitarbeiterName: "Max Mustermann", von: `${MONTAG}T07:00:00.000Z`, bis: null,
          zugeordnetVon: "Eva Leiter", zugeordnetAm: `${MONTAG}T07:00:00.000Z` }],
        einstellungen: {}, ereignisse: [], kfzKosten: [], versicherungen: [], fuehrerscheine: {},
      },

      "state:unterkunft": [{
        id: "u1", name: "Pension Lindenweg", betten: ["Z1-A", "Z1-B"],
        belegungen: [
          { id: "b1", maId: "m01", name: "Max Mustermann", von: "2026-11-23", bis: "2026-11-27", bett: "Z1-A" },
          { id: "b2", maId: "m02", name: "Ayse Demir", von: "2026-11-23", bis: "2026-11-27", bett: "Z1-B" },
          // Le lit de celui qui est parti le 20.11 : fermé à son départ, avec
          // son motif — et le journal l'a dit à la maison.
          { id: "b3", maId: "m03", name: "Hasan Yilmaz", von: "2026-11-02", bis: "2026-11-20",
            bett: "Z2-A", beendetGrund: "Mitarbeiter entfernt", beendetVon: "Eva Leiter",
            beendetAm: "2026-11-20T16:00:00.000Z" },
        ],
        zahlungen: [],
      }],

      "state:sonstige_antraege": {
        antraege: [{
          id: "a1", typ: "vorschuss", name: "Ayse Demir", mitarbeiterId: "m02",
          betrag: 300, grund: "Miete", status: "genehmigt",
          bearbeitetVon: "Eva Leiter", bearbeitungNotiz: "ok",
          entschiedenAm: `${TAG}T09:00:00.000Z`, abzugFaellig: "2026-12-15",
          updatedAt: `${TAG}T09:00:00.000Z`, abzuege: [],
        }],
      },

      "state:rechnreg": { stand: TAG, rows: [{ nr: "R-2026-0815", status: "", betrag: 4200, eingNetto: 4200, von: "2026-11-23", bis: "2026-11-27", baustelle: "B05" }] },
      "state:rechnungzuordnung": {
        [`${WOCHE_TAG}|0`]: { nr: "R-2026-0815", betrag: 4200, bestaetigt: true,
          zugeordnetVon: "Eva Leiter", ts: `${TAG}T17:00:00.000Z` },
      },

      "state:notifv2": [
        { id: "antrag-entscheid:a1", an: "ma:m02", typ: "antrag_entschieden",
          titel: "Vorschuss-Antrag genehmigt", text: "Begründung: ok.", ziel: { tab: "antr" } },
      ],

      "state:durchfuehrung": {},

      // Le journal : une ligne par acte du jour, comme les portes l'écrivent.
      "state:eventlog": [
        { id: "v1", ts: `${TAG}T09:00:00.000Z`, domaene: "antraege", aktion: "antrag_genehmigt",
          akteur: "Eva Leiter", vorher: "beantragt", nachher: "genehmigt",
          ref: { antragId: "a1", typ: "vorschuss", name: "Ayse Demir" }, details: null },
        { id: "v2", ts: `${TAG}T12:30:00.000Z`, domaene: "bestaetigung", aktion: "schicht_bestaetigt",
          akteur: "Max Mustermann", vorher: "offen", nachher: "bestaetigt",
          ref: { tag: WOCHE_TAG, schichtKey: sk, name: "Max Mustermann" },
          details: { quelle: "app", baustelle: "B05" } },
        { id: "v3", ts: `${TAG}T17:00:00.000Z`, domaene: "app", aktion: "rechnung_zugeordnet",
          akteur: "Eva Leiter", ref: `${WOCHE_TAG}|0`,
          details: { baustelle: "B05", nr: "R-2026-0815", betrag: 4200, manuell: false } },
        { id: "v4", ts: `${TAG}T19:10:00.000Z`, domaene: "zeitbefund", aktion: "zeitbefund_ist_gesetzt",
          akteur: "Eva Leiter", vorher: "—", nachher: "13:00–19:00",
          ref: { id: `${TAG}|m01`, sid: null, tag: TAG, name: "Max Mustermann" },
          details: { kanal: "einsatzleiter", pause: null } },
        { id: "v5", ts: `${TAG}T10:00:00.000Z`, domaene: "lohn", aktion: "lohn_monat_geschlossen",
          akteur: "Eva Leiter", vorher: "offen", nachher: "geschlossen", ref: "2026-11",
          details: { erzwungen: false } },
        { id: "v0", ts: "2026-11-20T16:00:00.000Z", domaene: "unterkunft", aktion: "belegung_beendet",
          akteur: "Eva Leiter", grund: "Mitarbeiter entfernt", ref: "u1",
          vorher: "2026-11-02→offen", nachher: "2026-11-02→2026-11-20",
          details: { wer: "Hasan Yilmaz", mitarbeiterId: "m03", haus: "Pension Lindenweg", bett: "Z2-A" } },
        { id: "v6", ts: `${TAG}T11:00:00.000Z`, domaene: "lohn", aktion: "lohn_monat_wieder_geoeffnet",
          akteur: "Eva Leiter", vorher: "geschlossen", nachher: "offen", ref: "2026-11",
          grund: "Abzug zu korrigieren" },
      ],
    },
    // Ce que le joueur a lu chez deux lecteurs : la même durée, au bout des
    // deux chemins. C'est la transversalité mesurée, pas déduite.
    messungen: [
      { fakt: `dauer:${e.id}`, wert: e.net,
        quelle: { modul: "lohn", leser: "lohnZeilen", datei: "src/modules/lohn/logic.js", zeile: 215 } },
      { fakt: `dauer:${e.id}`, wert: e.net,
        quelle: { modul: "ln", leser: "lnwZeilen", datei: "src/lib/lnw.js", zeile: 352 } },
    ],
  };
}

/** LE MONDE JUSTE, AVEC SES TABLES — la réponse au seul invariant qui restait
 *  muet dans l'exemple (`PLAN-KV-UND-TABELLEN-GLEICH`).
 *
 *  Il reste muet par CONSTRUCTION quand le monde vient de MEM : il n'y a pas
 *  de tables à comparer, et c'est la vérité du banc, pas un trou. Dès qu'on
 *  dispose de la règle de l'app (`weekToRows`, qu'on injecte parce que son
 *  module tire le stockage), les tables se sèment AVEC elle — jamais à la
 *  main, sinon l'exemple garderait un chiffre périmé le jour où la règle
 *  change — et les vingt invariants sont alors tous mesurés.
 *
 *  @param {function} weekToRows  la règle de l'app (data/repositories/planung.js) */
export function beispielWeltMitTabellen(weekToRows) {
  const welt = beispielWelt();
  if (typeof weekToRows !== "function") return welt;
  const rows = weekToRows(welt.kv[`plan:week:${WOCHE_TAG}`]);
  welt.tabellen = {
    schichten: (rows && Array.isArray(rows.schichten) ? rows.schichten : []).map((x) => ({ ...x })),
    baustellen: (rows && Array.isArray(rows.baustellen) ? rows.baustellen : []).map((x) => ({ ...x })),
  };
  return welt;
}

/** Les coordonnées du monde d'exemple, pour que les bancs n'aient pas à les
 *  recalculer : l'id de la case d'Einsatz et les deux clefs de la
 *  confirmation. */
export function beispielOrte() {
  const w = woche();
  const e = weekEinsaetze(w)[0];
  return { einsatzId: e.id, confKey: wKey(WOCHE_TAG, e.name), schichtKey: sKey(e),
    unterschrift: fingerprint(schnappschuss(e, w.monday)), netto: e.net, name: e.name };
}
