// ============================================================
//  D2 (F6) — LA COLONNE VERTÉBRALE, ÉTAGE UNITÉ.
//
//  Ce banc ne rend aucun pixel et n'ouvre aucun magasin : il met à l'épreuve
//  les RÈGLES, une par une, sur un monde inventé. Son frère de chaîne
//  (`d2-aufgabe-panel-kette.test.jsx`) rejoue les mêmes règles à travers la
//  VRAIE porte et le VRAI écran ; les deux étages sont exigés par la maison,
//  et aucun des deux ne suffit seul.
//
//  CE QU'IL MESURE, dans l'ordre du concept (update 8) :
//   ① le catalogue des sources — et le refus de deviner une catégorie ;
//   ② les pièces qui restent sur leur source ;
//   ③ les trois champs neufs, et ce que chacun EXIGE — jamais plus ;
//   ④ la garde de rôle fermée, y compris quand l'appelant tait sa rolle ;
//   ⑤ les rappels : au seul porteur, et un seul par jour ;
//   ⑥ les six filtres, et la mémoire d'appareil qui ne casse pas sans elle.
//
//  AUCUNE DONNÉE PERSONNELLE : les noms sont inventés, les identifiants
//  aussi, et les dates sont posées à la main.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import {
  REF_TABELLEN, refTabelleInfo, aufgabeQuelle, aufgabeAnlagen, anlagenVerbot,
  AUFGABE_FELDER_NEU, nachweisPflichtig, abhaengigkeit,
  AUFGABE_URTEIL, urteilRolle, melderDerErledigung, poseurIstTraeger,
  aufgabeStatusFehler, erinnerungsId, erinnerungsFaellige, aufgabenErinnerungen,
  AUFGABE_FILTER, FILTER_SCHALTER, FILTER_TEXT, BEFEHLE, befehlsNutzlast, FILTER_KEY,
  filterLesen, filterSchreiben, aufgabenFiltern,
} from "../aufgabe.js";
import { deadlineTag } from "../logic.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { TODO_STATUS } from "../../koordination/logic.js";

const HEUTE = new Date("2026-09-29T09:00:00.000Z");
const tag = (n) => new Date(HEUTE.getTime() + n * 86400000).toISOString();

/** Une tâche inventée — jamais un nom réel, jamais un identifiant réel. */
const aufgabe = (x = {}) => ({
  id: "A-1", titel: "Kabelschacht prüfen", beschreibung: "Was zu tun ist.",
  besitzerRolle: "material", quelle: "zugewiesen", zugewiesenVon: "teamleiter",
  status: "offen", prioritaet: "wichtig", deadline: tag(1),
  statusVerlauf: [], dateien: [], ...x,
});

beforeEach(() => {
  setVerlaufAkteur(null);
  try { globalThis.localStorage && globalThis.localStorage.removeItem(FILTER_KEY); } catch { /* pas de poste */ }
});

// ============================================================
//  ① LE CATALOGUE DES SOURCES
// ============================================================
describe("① `refTabelle` est enfin lisible — et un inconnu reste un inconnu", () => {
  it("les cinq sources que le concept ajoute sont au catalogue", () => {
    for (const k of ["berichte", "dokumente", "einweisungen", "unterkunft", "material"]) {
      expect(REF_TABELLEN[k], `« ${k} » manque au catalogue des sources`).toBeTruthy();
      expect(REF_TABELLEN[k].label, `« ${k} » n'a pas de nom lisible`).toBeTruthy();
    }
  });

  it("celles que le dépôt écrivait déjà y sont aussi — on n'en perd aucune", () => {
    for (const k of ["leistungsnachweise", "kraftstoff_anfragen", "ma_dokumente",
      "rechnungen", "zuweisungen", "kosten", "entscheidungen"]) {
      expect(REF_TABELLEN[k], `« ${k} » est écrite par le dépôt et absente du catalogue`).toBeTruthy();
    }
  });

  it("une table HORS catalogue rend `null`, jamais un objet vide", () => {
    expect(refTabelleInfo("erfundene_tabelle")).toBeNull();
    expect(refTabelleInfo("")).toBeNull();
    expect(refTabelleInfo(null)).toBeNull();
    // `hasOwnProperty` et pas `in` : sans cela, « constructor » aurait
    // renvoyé une fonction, et l'écran aurait affiché une source inventée.
    expect(refTabelleInfo("constructor")).toBeNull();
    expect(refTabelleInfo("toString")).toBeNull();
  });

  it("l'écran sait DIRE qu'il ne connaît pas la source", () => {
    const q = aufgabeQuelle(aufgabe({ refTabelle: "was_auch_immer", refId: "X-9" }));
    expect(q.bekannt).toBe(false);
    expect(q.label, "le nom brut est rendu, jamais une catégorie voisine").toBe("was_auch_immer");
    expect(q.ziel).toBeNull();
  });

  it("une tâche sans source rend `null` — et pas une source vide", () => {
    expect(aufgabeQuelle(aufgabe())).toBeNull();
  });

  it("aucune ancre n'est inventée : elle vaut `null` quand le registre n'en porte pas", () => {
    expect(REF_TABELLEN.einweisungen.anker,
      "une ancre fabriquée mène à une page qui n'existe pas").toBeNull();
    expect(REF_TABELLEN.berichte.anker).toBe("chefin-bericht-lesen");
  });
});

// ============================================================
//  ② LES PIÈCES RESTENT SUR LEUR SOURCE
// ============================================================
describe("② les pièces d'un Bericht ou d'un LN ne se recopient pas", () => {
  it("la tâche les RÉFÉRENCE : `quelle` dit où elles sont", () => {
    const a = aufgabeAnlagen(aufgabe({ refTabelle: "berichte", refId: "B-7" }));
    expect(a.eigene).toEqual([]);
    expect(a.quelle && a.quelle.label).toBe("Bericht");
  });

  it("une tâche ORDINAIRE garde les siennes", () => {
    const a = aufgabeAnlagen(aufgabe({ dateien: [{ dateiId: "f-1", name: "Foto.jpg" }] }));
    expect(a.eigene).toHaveLength(1);
    expect(a.quelle, "aucune source ne les porte à sa place").toBeNull();
  });

  it("poser une pièce SUR une tâche liée à un Bericht est refusé, avec son motif", () => {
    const motif = anlagenVerbot(aufgabe({ refTabelle: "berichte", refId: "B-7",
      dateien: [{ dateiId: "f-1", name: "Kopie.jpg" }] }));
    expect(motif).toMatch(/Anlagen bleiben bei der Quelle/);
  });

  it("… mais une source qui NE PORTE PAS de pièces ne refuse rien", () => {
    expect(anlagenVerbot(aufgabe({ refTabelle: "material", refId: "M-1",
      dateien: [{ dateiId: "f-1", name: "Foto.jpg" }] }))).toBeNull();
  });
});

// ============================================================
//  ③ LES TROIS CHAMPS NEUFS — ET CE QU'ILS EXIGENT, JAMAIS PLUS
// ============================================================
describe("③ motif de blocage, dépendance, preuve", () => {
  it("les trois sont nommés une seule fois", () => {
    expect(AUFGABE_FELDER_NEU).toEqual(["blockGrund", "abhaengigVon", "nachweis"]);
  });

  it("BLOQUER SANS MOTIF EST REFUSÉ — et le refus dit pourquoi", () => {
    const f = aufgabeStatusFehler(aufgabe(), { status: "blockiert" });
    expect(f).toMatch(/Ohne Grund wird keine Aufgabe blockiert/);
    expect(aufgabeStatusFehler(aufgabe(), { status: "blockiert", blockGrund: "Material fehlt" }))
      .toBeNull();
  });

  it("un motif DÉJÀ posé sur la tâche suffit — on ne le redemande pas à chaque pas", () => {
    expect(aufgabeStatusFehler(aufgabe({ blockGrund: "Wartet auf Freigabe" }),
      { status: "blockiert" })).toBeNull();
  });

  it("LA PREUVE N'EST JAMAIS IMPOSÉE À UNE PETITE TÂCHE", () => {
    expect(nachweisPflichtig(aufgabe())).toBe(false);
    expect(aufgabeStatusFehler(aufgabe(), { status: "erledigt", rolle: "material" })).toBeNull();
  });

  it("… et elle l'est quand le poseur l'a DEMANDÉE en posant la tâche", () => {
    const t = aufgabe({ nachweisPflicht: true });
    expect(nachweisPflichtig(t)).toBe(true);
    expect(aufgabeStatusFehler(t, { status: "erledigt", rolle: "material" }))
      .toMatch(/verlangt einen Nachweis/);
    expect(aufgabeStatusFehler(t, { status: "erledigt", rolle: "material", nachweis: "Foto 12:04" }))
      .toBeNull();
  });

  it("LA DÉPENDANCE MORD : on ne ferme pas avant celle dont on dépend", () => {
    const vorher = aufgabe({ id: "A-0", titel: "Schacht öffnen", status: "in_arbeit" });
    const nachher = aufgabe({ id: "A-1", abhaengigVon: "A-0" });
    const ab = abhaengigkeit(nachher, [vorher, nachher]);
    expect(ab.offen).toBe(true);
    expect(aufgabeStatusFehler(nachher, { status: "erledigt", rolle: "material", todos: [vorher, nachher] }))
      .toMatch(/Zuerst die Aufgabe abschließen/);
  });

  it("… et elle laisse passer dès que la précédente est close", () => {
    const vorher = aufgabe({ id: "A-0", status: "geprueft" });
    const nachher = aufgabe({ id: "A-1", abhaengigVon: "A-0" });
    expect(abhaengigkeit(nachher, [vorher, nachher]).offen).toBe(false);
    expect(aufgabeStatusFehler(nachher, { status: "erledigt", rolle: "material", todos: [vorher, nachher] }))
      .toBeNull();
  });

  it("UN LIEN CASSÉ EST UN INCONNU, jamais un feu vert", () => {
    const t = aufgabe({ abhaengigVon: "A-weg" });
    const ab = abhaengigkeit(t, [t]);
    expect(ab.unbekannt).toBe(true);
    expect(ab.offen, "un inconnu ne se lit ni comme ouvert ni comme fermé").toBeNull();
    expect(aufgabeStatusFehler(t, { status: "erledigt", rolle: "material", todos: [t] }))
      .toMatch(/nicht auffindbar/);
  });

  it("une tâche SANS dépendance n'en a aucune — et rien ne la retient", () => {
    expect(abhaengigkeit(aufgabe(), [])).toBeNull();
    expect(aufgabeStatusFehler(aufgabe(), { status: "erledigt", rolle: "material", todos: [] }))
      .toBeNull();
  });
});

// ============================================================
//  ④ LA GARDE DE RÔLE, FERMÉE
// ============================================================
describe("④ un exécutant ne s'auto-valide jamais", () => {
  it("les trois pas qui JUGENT sont nommés", () => {
    expect(AUFGABE_URTEIL).toEqual(["erledigt", "geprueft", "unzureichend"]);
    for (const s of AUFGABE_URTEIL) expect(TODO_STATUS).toContain(s);
  });

  it("la rolle se RÉSOUT sur la session quand l'appelant la tait", () => {
    expect(urteilRolle("")).toBe("");
    setVerlaufAkteur({ name: "A. Muster", rolle: "Einsatzplanung", drole: "material" });
    expect(urteilRolle("")).toBe("material");
    expect(urteilRolle("lohn"), "un argument explicite passe devant la session").toBe("lohn");
  });

  it("hors session, la garde SE TAIT — un banc et un semis écrivent comme hier", () => {
    setVerlaufAkteur(null);
    expect(urteilRolle("")).toBe("");
    expect(aufgabeStatusFehler(aufgabe(), { status: "erledigt", rolle: urteilRolle("") })).toBeNull();
  });

  it("LE TROU FERMÉ : taire sa rolle ne fait plus passer une auto-validation", () => {
    // Le porteur a rendu compte en se nommant, comme l'écran le fait.
    const t = aufgabe({
      status: "erledigt",
      statusVerlauf: [{ von: "in_arbeit", nach: "erledigt", wer: "A. Muster", rolle: "material", ts: tag(0) }],
    });
    expect(melderDerErledigung(t).rolle).toBe("material");
    // Il revient, SANS nommer sa rolle, pour signer sa propre Endabnahme.
    expect(aufgabeStatusFehler(t, { status: "geprueft", rolle: "material" }))
      .toMatch(/prüft sie nicht selbst|Nur wer die Aufgabe gegeben hat/);
    // Et le poseur, lui, passe.
    expect(aufgabeStatusFehler(t, { status: "geprueft", rolle: "teamleiter" })).toBeNull();
  });

  it("sans rolle des deux côtés, c'est la PERSONNE qui est comparée", () => {
    const t = aufgabe({
      status: "erledigt",
      statusVerlauf: [{ von: "in_arbeit", nach: "erledigt", wer: "A. Muster", rolle: null, ts: tag(0) }],
    });
    expect(aufgabeStatusFehler(t, { status: "geprueft", wer: "A. Muster" }))
      .toMatch(/prüft sie nicht selbst/);
    expect(aufgabeStatusFehler(t, { status: "geprueft", wer: "B. Beispiel" })).toBeNull();
  });

  it("L'EXCEPTION, NOMMÉE : qui donne ET porte la tâche n'a personne d'autre pour signer", () => {
    const t = aufgabe({
      besitzerRolle: "teamleiter", zugewiesenVon: "teamleiter", status: "erledigt",
      statusVerlauf: [{ von: "in_arbeit", nach: "erledigt", wer: "A. Muster", rolle: "teamleiter", ts: tag(0) }],
    });
    expect(poseurIstTraeger(t)).toBe(true);
    expect(aufgabeStatusFehler(t, { status: "geprueft", rolle: "teamleiter" })).toBeNull();
  });

  it("les deux gardes du 04.09 n'ont pas bougé d'un mot", () => {
    const t = aufgabe();
    expect(aufgabeStatusFehler(t, { status: "erledigt", rolle: "lohn" }))
      .toMatch(/Nur die zuständige Abteilung/);
    expect(aufgabeStatusFehler(t, { status: "geprueft", rolle: "lohn" }))
      .toMatch(/Nur wer die Aufgabe gegeben hat/);
    expect(aufgabeStatusFehler(t, { status: "unzureichend", rolle: "teamleiter" }))
      .toMatch(/nachzubessern/);
  });

  it("un statut hors catalogue est refusé ici aussi, et une tâche absente se dit", () => {
    expect(aufgabeStatusFehler(aufgabe(), { status: "quatsch" })).toMatch(/Unbekannter Status/);
    expect(aufgabeStatusFehler(null, { status: "erledigt" })).toMatch(/nicht gefunden/);
  });

  it("chaque refus porte un MOTIF — aucun n'est une chaîne vide", () => {
    const faelle = [
      [aufgabe(), { status: "blockiert" }],
      [aufgabe({ nachweisPflicht: true }), { status: "erledigt", rolle: "material" }],
      [aufgabe(), { status: "erledigt", rolle: "lohn" }],
      [aufgabe(), { status: "geprueft", rolle: "lohn" }],
      [aufgabe(), { status: "unzureichend", rolle: "teamleiter" }],
    ];
    for (const [t, arg] of faelle) {
      const f = aufgabeStatusFehler(t, arg);
      expect(f, `« ${arg.status} » refuse sans dire pourquoi`).toBeTruthy();
      expect(String(f).length).toBeGreaterThan(10);
    }
  });
});

// ============================================================
//  ⑤ LES RAPPELS
// ============================================================
describe("⑤ des rappels aux seules personnes concernées, sans doublon", () => {
  it("la Frist OPPOSABLE décide, pas la date du demandeur", () => {
    // Le demandeur a écrit le 30 ; le porteur a proposé le 29 et le demandeur
    // a accepté. C'est le 29 qui compte — donc le rappel part aujourd'hui.
    const t = aufgabe({ deadline: tag(1), organisationStatus: "akzeptiert",
      organisationDeadline: HEUTE.toISOString() });
    expect(erinnerungsFaellige([t], HEUTE)).toHaveLength(1);
  });

  it("une tâche SANS porteur ne réveille personne", () => {
    const t = aufgabe({ besitzerRolle: null, besitzerId: null, deadline: tag(-1) });
    expect(erinnerungsFaellige([t], HEUTE)).toEqual([]);
  });

  it("une tâche CLOSE ne réveille personne non plus", () => {
    for (const s of ["erledigt", "geprueft", "storniert", "verworfen"]) {
      expect(erinnerungsFaellige([aufgabe({ status: s, deadline: tag(-1) })], HEUTE),
        `« ${s} » relance encore son porteur`).toEqual([]);
    }
  });

  it("une tâche SANS terme ne relance rien — on ne fabrique pas une échéance", () => {
    expect(erinnerungsFaellige([aufgabe({ deadline: null })], HEUTE)).toEqual([]);
  });

  it("le rappel va au SEUL porteur, et il dit s'il est en retard", () => {
    const [r] = aufgabenErinnerungen([aufgabe({ deadline: tag(-2) })], HEUTE);
    expect(r.an).toBe("dispo:material");
    expect(r.typ).toBe("aufgabe_erinnerung");
    expect(r.text).toMatch(/überfällig seit 27\.09\.2026/);   // MOD-TODO 7 (11.11) : la date se lit comme partout dans la maison, plus en ISO
    expect(r.prioritaet).toBe("warn");
  });

  it("une tâche confiée à une PERSONNE va à son compte, pas à une Abteilung", () => {
    const [r] = aufgabenErinnerungen(
      [aufgabe({ besitzerRolle: null, besitzerId: "u-erfunden", deadline: tag(0) })], HEUTE);
    expect(r.an).toBe("konto:u-erfunden");
  });

  it("DEUX OUVERTURES LE MÊME JOUR = UN SEUL RAPPEL : identifiant et contenu identiques", () => {
    const t = aufgabe({ deadline: tag(-1) });
    const a = aufgabenErinnerungen([t], HEUTE)[0];
    const b = aufgabenErinnerungen([t], new Date(HEUTE.getTime() + 3 * 3600 * 1000))[0];
    expect(a.id).toBe(erinnerungsId("A-1"));
    expect(b.id).toBe(a.id);
    expect(b, "un contenu qui bouge dans la journée ferait rajeunir la cloche").toEqual(a);
  });

  it("… et LE LENDEMAIN le contenu change, donc la relance est neuve", () => {
    const t = aufgabe({ deadline: tag(-1) });
    const heute = aufgabenErinnerungen([t], HEUTE)[0];
    const morgen = aufgabenErinnerungen([t], new Date(HEUTE.getTime() + 86400000))[0];
    expect(morgen.id, "l'identifiant reste stable — la suppression doit pouvoir le retirer")
      .toBe(heute.id);
    expect(morgen.tag).not.toBe(heute.tag);
  });
});

// ============================================================
//  ⑥ LES SIX FILTRES, ET LEUR MÉMOIRE D'APPAREIL
// ============================================================
describe("⑥ les filtres du panneau", () => {
  const welt = [
    aufgabe({ id: "A-1", besitzerRolle: "material", status: "offen", deadline: tag(-3), baustelle: "Nord" }),
    aufgabe({ id: "A-2", besitzerRolle: "lohn", status: "blockiert", blockGrund: "x", deadline: tag(5) }),
    aufgabe({ id: "A-3", besitzerRolle: "material", status: "erledigt", deadline: tag(-1) }),
    aufgabe({ id: "A-4", besitzerRolle: "lohn", status: "in_arbeit", deadline: null, besitzerName: "C. Erfunden" }),
  ];

  it("les six sont ceux du concept, pas un de plus", () => {
    expect(AUFGABE_FILTER.map((f) => f.id))
      .toEqual(["meine", "ueberfaellig", "blockiert", "zu_pruefen", "baustelle", "verantwortlich"]);
  });

  it("QUATRE SE COCHENT, DEUX SE TAPENT — et l'écran doit le savoir", () => {
    expect(FILTER_SCHALTER).toEqual(["meine", "ueberfaellig", "blockiert", "zu_pruefen"]);
    expect(FILTER_TEXT).toEqual(["baustelle", "verantwortlich"]);
  });

  it("UNE BASCULE RANGÉE DANS UN FILTRE DE TEXTE NE VIDE PAS LA LISTE", () => {
    // Le tort, mesuré sur le premier jet de l'écran : les deux filtres de
    // texte étaient rendus en chips, `wahl.baustelle` valait `true`, et le
    // filtre cherchait les chantiers contenant « true ». Zéro résultat, et
    // aucune erreur pour le dire.
    expect(aufgabenFiltern(welt, { baustelle: true }, { now: HEUTE })).toHaveLength(4);
    expect(aufgabenFiltern(welt, { verantwortlich: true }, { now: HEUTE })).toHaveLength(4);
    expect(aufgabenFiltern(welt, { suche: true }, { now: HEUTE })).toHaveLength(4);
  });

  it("« à moi » lit le rôle ET le compte", () => {
    expect(aufgabenFiltern(welt, { meine: true }, { rolle: "material", now: HEUTE }).map((t) => t.id))
      .toEqual(["A-1", "A-3"]);
  });

  it("« en retard » lit la Frist opposable, et jamais une tâche close", () => {
    expect(aufgabenFiltern(welt, { ueberfaellig: true }, { now: HEUTE }).map((t) => t.id))
      .toEqual(["A-1"]);
  });

  it("« bloquées » et « à vérifier » disent exactement leur état", () => {
    expect(aufgabenFiltern(welt, { blockiert: true }, { now: HEUTE }).map((t) => t.id)).toEqual(["A-2"]);
    expect(aufgabenFiltern(welt, { zu_pruefen: true }, { now: HEUTE }).map((t) => t.id)).toEqual(["A-3"]);
  });

  it("chantier et responsable filtrent par leur texte", () => {
    expect(aufgabenFiltern(welt, { baustelle: "nor" }, { now: HEUTE }).map((t) => t.id)).toEqual(["A-1"]);
    expect(aufgabenFiltern(welt, { verantwortlich: "erfunden" }, { now: HEUTE }).map((t) => t.id))
      .toEqual(["A-4"]);
  });

  it("la recherche lit aussi le motif de blocage et la preuve", () => {
    const w = [aufgabe({ id: "A-9", blockGrund: "Kranausfall", nachweis: "Foto 12:04" })];
    expect(aufgabenFiltern(w, { suche: "kranausfall" }, { now: HEUTE })).toHaveLength(1);
    expect(aufgabenFiltern(w, { suche: "12:04" }, { now: HEUTE })).toHaveLength(1);
  });

  it("aucun filtre = rien n'est filtré", () => {
    expect(aufgabenFiltern(welt, {}, { now: HEUTE })).toHaveLength(4);
  });

  it("la mémoire d'appareil rend {} quand le poste refuse — l'écran rend quand même", () => {
    const echt = globalThis.localStorage;
    try {
      Object.defineProperty(globalThis, "localStorage", {
        configurable: true,
        get() { throw new Error("SecurityError"); },
      });
      expect(filterLesen()).toEqual({});
      expect(filterSchreiben({ meine: true }), "une écriture refusée se DIT, elle ne jette pas")
        .toBe(false);
    } finally {
      Object.defineProperty(globalThis, "localStorage", { configurable: true, value: echt });
    }
  });
});

// ============================================================
//  ⑦ LES SIX COMMANDES, ET LE CALENDRIER
// ============================================================
describe("⑦ les commandes de l'écran et la Frist opposable du calendrier", () => {
  it("les six commandes du concept sont là, et chacune sait ce qu'elle demande", () => {
    expect(BEFEHLE.map((b) => b.id))
      .toEqual(["zuweisen", "starten", "blockieren", "erledigen", "zurueckgeben", "pruefen"]);
    expect(BEFEHLE.find((b) => b.id === "blockieren").braucht).toBe("blockGrund");
    expect(BEFEHLE.find((b) => b.id === "erledigen").braucht).toBe("nachweis");
    expect(BEFEHLE.find((b) => b.id === "zurueckgeben").braucht).toBe("nachbesserung");
    expect(BEFEHLE.find((b) => b.id === "starten").braucht).toBeNull();
    // Chacune porte son ancre : le registre des pages doit pouvoir la citer.
    for (const b of BEFEHLE) expect(b.anker).toMatch(/^aufgabe-panel-/);
  });

  it("chaque commande envoie SON champ, et pas celui d'une autre", () => {
    const b = (id) => BEFEHLE.find((x) => x.id === id);
    expect(befehlsNutzlast(b("blockieren"), " Kran fehlt ")).toEqual({ blockGrund: "Kran fehlt" });
    expect(befehlsNutzlast(b("zurueckgeben"), "Foto fehlt")).toEqual({ nachbesserung: "Foto fehlt" });
    expect(befehlsNutzlast(b("erledigen"), "Foto 12:04")).toEqual({ nachweis: "Foto 12:04" });
    expect(befehlsNutzlast(b("starten"), "egal")).toEqual({});
  });

  it("LE CALENDRIER RANGE SUR LA FRIST OPPOSABLE (décision 22), plus sur `deadline`", () => {
    const t = aufgabe({
      deadline: "2026-09-22T10:00:00.000Z",
      organisationStatus: "akzeptiert", organisationDeadline: "2026-09-21T10:00:00.000Z",
    });
    expect(deadlineTag(t), "la case du 21 restait vide et celle du 22 comptait un retard")
      .toBe("2026-09-21");
    // Tant que l'organisation n'est que PROPOSÉE, la date du demandeur tient.
    expect(deadlineTag({ ...t, organisationStatus: "vorgeschlagen" })).toBe("2026-09-22");
    expect(deadlineTag(aufgabe({ deadline: null }))).toBeNull();
    expect(deadlineTag(aufgabe({ deadline: "31.02.2026" })),
      "une échéance illisible est « pas de terme », jamais une exception nue").toBeNull();
  });
});
