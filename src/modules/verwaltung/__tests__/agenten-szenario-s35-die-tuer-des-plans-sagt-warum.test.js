// ============================================================
//  S35 · « Sonntagabend, 20:40 : die Tür des Plans sagt WARUM »
//  (docs/AUTOPILOT/SZENARIEN-100-TERRAIN.md, joué à l'écran le 04.09.2026)
//
//  CE QUE L'ÉCRAN A MONTRÉ, et qui est rouge :
//   ① Les deux radios du régime existent sur Stammdaten, une cochée — mais
//      AUCUNE bascule n'a pu être jouée : le réglage est global, l'app est en
//      exploitation réelle. Le scénario demande pourtant quatre choses de
//      cette bascule (compteur 1→3→1, refus à l'Einsatzleitung « à l'écran ET
//      au réseau », motifs identiques porte/assistant, ligne au Verlauf).
//   ② Sous `einsatzleiter`, le groupe VERWALTUNG est absent du menu : elle
//      n'atteint pas l'écran du tout, là où le scénario la voyait « voir sans
//      pouvoir toucher ».
//
//  CE QUE LA LECTURE DU CODE A TROUVÉ DERRIÈRE (et que ce banc fige) :
//   · le réglage n'avait AUCUNE porte — l'`onChange` de la radio appelait
//     `setStammdaten` et rien d'autre. Pas de garde nommée, pas de cloche,
//     et surtout PAS UNE LIGNE de Verlauf : la signature d'échec du scénario
//     (« aucune trace du changement de régime ») était vraie. Sa voisine de
//     section, la Pausenregel, trace pourtant chaque cran depuis le 03.09.
//   · le motif d'un document périmé disait le TYPE et la CAUSE, jamais
//     DEPUIS QUAND — le scénario attend « T3 Erste-Hilfe — abgelaufen
//     12.09.2026 ». Un congé et une formation portaient déjà leur période.
//
//  ② N'EST PAS UN DÉFAUT, et ce banc le dit aussi : `DISPO_ALLOW`
//  (src/lib/roles.js, doctrine n°156 « le profil s'ouvrait sur l'écran d'un
//  autre métier ») ne donne pas `stamm` à l'einsatzleiter. Cacher est PLUS
//  fort que montrer-et-refuser ; ce qui manquait n'était pas l'écran, c'était
//  le refus DERRIÈRE l'écran — celui qu'une requête hors menu rencontre
//  (n°403 : « la porte écran n'est pas la porte réseau »).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sSet } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { nichtPlanbar, dokumentRegel } from "../logic.js";
import { darfEingeplantWerden, sperrText, SPERRE } from "../../einsatzsteuerung/logic.js";
import { tuerLage, kandidatenBefund } from "../../../lib/planungsAssistent.js";
import { ansichtenVon } from "../../../lib/roles.js";
import { ttFor } from "../../../i18n.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";
import { dokumentRegelSetzen, darfDokumentRegel, DOKUMENTREGEL_ROLLEN,
  VERWALTUNG_KEY } from "../repository.js";

// ------------------------------------------------------------
//  LE SOL DU SCÉNARIO — semé sous préfixe P-, jamais un nom réel.
//  KW40 : dimanche 27.09.2026 au soir, la Schicht visée est le mardi 29.09.
// ------------------------------------------------------------
const JETZT = new Date("2026-09-27T20:40:00");
const DIENSTAG = "2026-09-29";

const T1 = { id: "P-A2-T1", name: "T1 Sicherheitsunterweisung", pflicht: true };
const T3 = { id: "P-A2-T3", name: "T3 Erste-Hilfe", pflicht: true };
const T4 = { id: "P-A2-T4", name: "T4 G25", pflicht: true };
const TYPEN = [T1, T3, T4];

const MA = [
  { id: "p-a2-ma1", name: "P-A2-MA1 Kilic" },     // dossier complet
  { id: "p-a2-ma2", name: "P-A2-MA2 Barbu" },     // T3 PÉRIMÉ le 12.09.2026
  { id: "p-a2-ma4", name: "P-A2-MA4 Demir" },     // T4 MANQUANT
  { id: "p-a2-ma5", name: "P-A2-MA5 Frei" },      // T4 MANQUANT
  { id: "p-a2-ma6", name: "P-A2-MA6 Ozan" },      // dossier complet
];

/** Un exemplaire au dossier : valable et CONTRÔLÉ, sauf mention contraire. */
const dok = (maId, typId, ablaufAm) => ({
  id: `P-A2-D-${maId}-${typId}`, mitarbeiterId: maId, typId, ablaufAm,
  pruefung: { status: "geprueft" },
});

const DOKUMENTE = [
  dok("p-a2-ma1", T1.id, "2027-06-30"), dok("p-a2-ma1", T3.id, "2027-06-30"), dok("p-a2-ma1", T4.id, "2027-06-30"),
  // LE CAS DU SCÉNARIO : présent, contrôlé, et périmé depuis le 12.09.2026.
  dok("p-a2-ma2", T1.id, "2027-06-30"), dok("p-a2-ma2", T3.id, "2026-09-12"), dok("p-a2-ma2", T4.id, "2027-06-30"),
  dok("p-a2-ma4", T1.id, "2027-06-30"), dok("p-a2-ma4", T3.id, "2027-06-30"),
  dok("p-a2-ma5", T1.id, "2027-06-30"), dok("p-a2-ma5", T3.id, "2027-06-30"),
  dok("p-a2-ma6", T1.id, "2027-06-30"), dok("p-a2-ma6", T3.id, "2027-06-30"), dok("p-a2-ma6", T4.id, "2027-06-30"),
];

const SD = (regel) => ({ mitarbeiter: MA, ...(regel ? { dokumentRegel: regel } : {}) });

const zaehler = (regel) => nichtPlanbar(MA, DOKUMENTE, TYPEN, {}, JETZT, SD(regel));

/** Le contexte de la porte — le MÊME objet que l'écriture et l'assistant. */
const porte = (regel) => ({
  stammdaten: SD(regel), maDokumente: DOKUMENTE, dokumentTypen: TYPEN,
  maFunktionen: {}, antraege: [], schulungen: [], verfuegbarkeit: {},
});

/** Une semaine KW40 sans personne planifiée : `busy` ne peut rien expliquer. */
const KW40 = () => ({
  tag: "KW40", monday: new Date("2026-09-28T00:00:00").toISOString(),
  blocks: [{
    titles: Array.from({ length: 7 }, () => ""),
    days: Array.from({ length: 7 }, () => ({ uhrzeit: "07:00-16:00", kunde: "", anr: "", status: "" })),
    pers: [], mat: [],
  }],
});

/** Le formateur de date de l'écran (App.jsx passe `dateLabel` à `sperrText`). */
const dateLabel = (d) => `${String(d.getDate()).padStart(2, "0")}.${String(d.getMonth() + 1).padStart(2, "0")}.${d.getFullYear()}`;

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
  setVerlaufAkteur({ name: "P-A2-VW Reuter", rolle: "Verwaltung" });
  await sSet(VERWALTUNG_KEY, { dokumentTypen: TYPEN, maDokumente: DOKUMENTE, maFunktionen: {} });
});

// ============================================================
//  ① LE COMPTEUR — 1 → 3 → 1, et il redescend EXACTEMENT
// ============================================================
describe("S35 · le compteur « Wer ist nicht planbar » suit le régime dans les deux sens", () => {
  it("`nur_abgelaufen` : UN seul bloqué — celui dont la pièce est périmée", () => {
    const l = zaehler("nur_abgelaufen");
    expect(l.map((x) => x.id)).toEqual(["p-a2-ma2"]);
    expect(l[0].gruende[0].typName).toBe("T3 Erste-Hilfe");
  });

  it("`auch_fehlend` : TROIS — le périmé, plus les deux à qui T4 manque", () => {
    const l = zaehler("auch_fehlend");
    expect(l.map((x) => x.id).sort()).toEqual(["p-a2-ma2", "p-a2-ma4", "p-a2-ma5"]);
    // Le bord (4) du scénario : les DEUX nouveaux le sont pour un MANQUE,
    // pas pour une péremption — sinon le motif enverrait chercher un papier
    // qui n'a jamais existé.
    for (const id of ["p-a2-ma4", "p-a2-ma5"]) {
      const g = l.find((x) => x.id === id).gruende;
      expect(g).toHaveLength(1);
      expect(g[0].fehlt, `${id} : le motif doit dire « fehlt »`).toBe(true);
      expect(g[0].typName).toBe("T4 G25");
    }
  });

  it("l'ALLER-RETOUR redescend à 1, pas à 2 — signature d'échec du scénario", () => {
    expect(zaehler("nur_abgelaufen")).toHaveLength(1);
    expect(zaehler("auch_fehlend")).toHaveLength(3);
    expect(zaehler("nur_abgelaufen"), "le régime est LU, jamais accumulé").toHaveLength(1);
  });
});

// ============================================================
//  ② LE REFUS NOMME LE TYPE **ET DEPUIS QUAND** — et l'assistant
//     dit EXACTEMENT le même mot que la porte
// ============================================================
describe("S35 · « T3 Erste-Hilfe — abgelaufen 12.09.2026 »", () => {
  const barbu = () => darfEingeplantWerden(MA[1], { datum: DIENSTAG, name: MA[1].name }, porte("nur_abgelaufen"));

  it("la porte refuse la case du mardi 29.09 et NOMME la pièce", () => {
    const r = barbu();
    expect(r.erlaubt).toBe(false);
    expect(r.gruende).toHaveLength(1);
    expect(r.gruende[0].code).toBe(SPERRE.DOKUMENT);
    expect(r.gruende[0].text).toBe("T3 Erste-Hilfe");
    // LE DÉFAUT RÉPARÉ : la date de péremption traverse la porte.
    expect(r.gruende[0].ablaufAm, "la porte transporte la date du dossier").toBe("2026-09-12");
  });

  it("le texte de l'écran porte la CAUSE et la DATE", () => {
    expect(sperrText(barbu().gruende, (x) => x, dateLabel))
      .toBe("T3 Erste-Hilfe (abgelaufen · 12.09.2026)");
  });

  it("sans formateur de date, le texte est EXACTEMENT celui d'avant — aucun banc voisin désarmé", () => {
    // Même règle que pour un congé ou une formation : la date n'apparaît que
    // si l'appelant a passé son `datumLabel`.
    expect(sperrText(barbu().gruende, (x) => x)).toBe("T3 Erste-Hilfe (abgelaufen)");
  });

  it("l'ASSISTANT dit le même motif que la porte — pas un mot de plus, pas un de moins", () => {
    const ctx = { sd: SD("nur_abgelaufen"), namen: MA.map((m) => m.name), tuerKontext: porte("nur_abgelaufen") };
    const b = kandidatenBefund(KW40(), 1, ctx, {});   // tag 1 = mardi 29.09
    const p = b.gesperrt.personen.find((x) => x.name === MA[1].name);
    expect(p, "l'assistant doit NOMMER celui que la porte écarte").toBeTruthy();
    expect(sperrText(p.gruende, (x) => x, dateLabel))
      .toBe(sperrText(barbu().gruende, (x) => x, dateLabel));
  });

  it("la porte et l'assistant écartent le MÊME monde sous chaque régime", () => {
    for (const regel of ["nur_abgelaufen", "auch_fehlend"]) {
      const ctx = { sd: SD(regel), namen: MA.map((m) => m.name), tuerKontext: porte(regel) };
      const lage = tuerLage(KW40(), 1, ctx, {});
      expect(lage.abgewiesen.map((x) => x.name).sort(), regel)
        .toEqual(zaehler(regel).map((x) => x.name).sort());
    }
  });

  it("les TROIS motifs se traduisent — le scénario passe l'écran en français à 20 h 55", () => {
    // `abgelaufen`, `fehlt` et « noch nicht kontrolliert » sont les seules
    // chaînes que `sperrText` fabrique côté document. Aucune ne doit rester
    // en allemand sur un écran `fr` (signature d'échec du scénario).
    for (const lg of ["fr", "en", "tr", "pl", "ro"]) {
      for (const mot of ["abgelaufen", "fehlt", "noch nicht kontrolliert"]) {
        expect(ttFor(lg, mot), `${lg} · ${mot}`).not.toBe(mot);
      }
    }
  });
});

// ============================================================
//  ③ LA PORTE DU RÉGIME — le droit, la trace, les cloches
// ============================================================
describe("S35 · le régime documentaire a une porte, et elle dit non", () => {
  it("l'EINSATZLEITUNG ne bascule pas le régime — ni à l'écran, ni au réseau", async () => {
    // À l'écran : depuis CONSIGNES-SIM5.md §0 bis l.278 (22.10, 23 h 25, Wilfrid : « le einsatzleiter doit pouvoir voir les stammdaten ») il OUVRE l'écran — mais « voir » n'est pas « basculer » : c'est la COMMANDE du régime qui lui reste fermée (ligne suivante), pas l'écran.
    expect(ansichtenVon("einsatzleiter"), "le droit de LECTURE donne par Wilfrid le 22.10").toContain("stamm");
    // Au réseau : et c'est ce qui manquait — une requête hors menu passait.
    expect(darfDokumentRegel("einsatzleiter")).toBe(false);
    await expect(dokumentRegelSetzen("auch_fehlend", {
      drole: "einsatzleiter", stammdaten: SD("nur_abgelaufen"), schreiben: async () => true,
    })).rejects.toThrow(/Keine Berechtigung/);
    expect(await verlaufListe("verwaltung"), "un refus n'écrit rien").toHaveLength(0);
  });

  it("la VERWALTUNG bascule — c'est son métier, et le scénario l'y envoie", async () => {
    expect(darfDokumentRegel("verwaltung")).toBe(true);
    expect(DOKUMENTREGEL_ROLLEN).toEqual(["master", "chefin", "teamleiter", "verwaltung"]);
    let ecrit = null;
    const r = await dokumentRegelSetzen("auch_fehlend", {
      drole: "verwaltung", stammdaten: SD("nur_abgelaufen"), jetzt: JETZT,
      schreiben: async (sd) => { ecrit = sd; return true; },
    });
    expect(dokumentRegel(ecrit), "le régime est écrit là où il vit").toBe("auch_fehlend");
    expect(r.geaendert).toBe(true);
  });

  it("la DÉCISION laisse sa ligne au Verlauf — avant → après, auteur, rôle", async () => {
    await dokumentRegelSetzen("auch_fehlend", {
      drole: "verwaltung", stammdaten: SD("nur_abgelaufen"), jetzt: JETZT,
      schreiben: async () => true,
    });
    const log = await verlaufListe("verwaltung");
    const e = log.find((x) => x.aktion === "dokumentregel_geaendert");
    expect(e, "la signature d'échec du scénario : « aucune trace »").toBeTruthy();
    expect(e.akteur).toBe("P-A2-VW Reuter");
    expect(e.rolle).toBe("Verwaltung");
    expect(e.ts).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    expect(e.vorher).toContain("Nur abgelaufene");
    expect(e.nachher).toContain("Fehlende UND abgelaufene");
    expect(e.details.vorher).toBe("nur_abgelaufen");
    expect(e.details.nachher).toBe("auch_fehlend");
  });

  it("le régime STRICT prévient les NOUVEAUX bloqués — eux seuls", async () => {
    const r = await dokumentRegelSetzen("auch_fehlend", {
      drole: "verwaltung", stammdaten: SD("nur_abgelaufen"), jetzt: JETZT,
      schreiben: async () => true,
    });
    expect(r.neuGesperrt.map((x) => x.id).sort()).toEqual(["p-a2-ma4", "p-a2-ma5"]);
    for (const id of ["p-a2-ma4", "p-a2-ma5"]) {
      const cloches = (await notificationsRepository.list({ art: "ma", id }))
        .filter((n) => n.typ === "nicht_planbar");
      expect(cloches, `${id} doit l'apprendre`).toHaveLength(1);
      expect(cloches[0].text, "et savoir QUELLE pièce").toContain("T4 G25");
    }
    // Celui qui était DÉJÀ bloqué hier n'apprend rien de neuf.
    expect((await notificationsRepository.list({ art: "ma", id: "p-a2-ma2" }))
      .filter((n) => n.typ === "nicht_planbar"), "rien de neuf pour lui").toHaveLength(0);
  });

  it("le MÊME régime deux fois n'est pas une décision : ni écriture, ni trace", async () => {
    let ecrit = false;
    const r = await dokumentRegelSetzen("nur_abgelaufen", {
      drole: "verwaltung", stammdaten: SD("nur_abgelaufen"),
      schreiben: async () => { ecrit = true; return true; },
    });
    expect(r.geaendert).toBe(false);
    expect(ecrit, "rien à écrire").toBe(false);
    expect(await verlaufListe("verwaltung"), "l'aller-retour ne laisse pas quatre lignes").toHaveLength(0);
  });

  it("une valeur inconnue est refusée AVANT toute écriture", async () => {
    await expect(dokumentRegelSetzen("streng_und_gnadenlos", {
      drole: "master", stammdaten: SD("nur_abgelaufen"), schreiben: async () => true,
    })).rejects.toThrow(/Sperrregel/);
  });

  it("une écriture qui ne tient pas n'invente ni cloche ni trace", async () => {
    await expect(dokumentRegelSetzen("auch_fehlend", {
      drole: "verwaltung", stammdaten: SD("nur_abgelaufen"), schreiben: async () => false,
    })).rejects.toThrow(/nicht gespeichert/);
    expect(await verlaufListe("verwaltung")).toHaveLength(0);
  });
});
