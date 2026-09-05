// ============================================================
//  500 SCÉNARIOS — FAMILLE 13, « Storniert, Gelöscht et Ausfallschicht »
//  (S301 → S325).
//
//  Contrôles obligatoires, mot pour mot :
//   · Storniert doit être COHÉRENT dans toutes les listes et tous les totaux ;
//   · Gelöscht ne doit pas supprimer les AUDITS obligatoires ;
//   · Ausfallschicht bezahlt reste DISTINCTE de Storniert pour Lohn/LN ;
//   · le matériel et le Tankgeld déjà engagés doivent être traités
//     EXPLICITEMENT ;
//   · une double action ne doit pas doubler les effets.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../lib/storage.js";
import { statusWirkung } from "../lib/lohn.js";
import { isRegStorno } from "../lib/geld.js";
import { baustellenLoeschplan, baustelleSidecarsLoeschen,
  BAUSTELLE_DELETE_AUDIT_KEY } from "../lib/baustelleCascade.js";
import { zaehltMit, istAusfallBezahlt, berechneLohnMonat } from "../modules/lohn/logic.js";
import { stornoKaskade } from "../modules/material/bestandslage.js";
import { tageImZeitraum } from "../modules/ln/management.js";
import { MATERIAL_KEY } from "../modules/material/repository.js";
import { _resetDemo } from "../modules/notifications/repository.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo && _resetDemo();
});

const woche = (status) => ({ tag: "KW33", monday: "2026-08-10", blocks: [{
  titles: ["Kaiserslautern Hbf"], rechnr: "",
  days: [{ uhrzeit: "07:00-16:00", kunde: "DB", anr: "A-4711", status },
    {}, {}, {}, {}, {}, {}],
  pers: [{ perDay: [{ funktion: "SAKRA", gemeldet: "Anna" }, {}, {}, {}, {}, {}, {}] }] }] });

// ============================================================
describe("S301 · storniert AVANT confirmation · S302 · APRÈS confirmation", () => {
  it("Storniert coupe TOUT d'un coup — heures, majorations, carburant", () => {
    expect(statusWirkung("Storniert")).toMatchObject({ zaehlt: false, lohn: false,
      zuschl: false, fuel: false, pending: false, label: "Storniert" });
  });
  it("il n'attend rien : ce n'est pas une décision en suspens", () => {
    expect(statusWirkung("Storniert").pending, "un Storno est tranché").toBe(false);
    expect(statusWirkung("Ausfallschicht").pending,
      "un Ausfall SANS décision, lui, attend").toBe(true);
  });
  it("stornée, la Schicht n'entre plus au Lohn — confirmée ou non", () => {
    expect(zaehltMit({ id: "e1", status: "Storniert" }, {}, null)).toBe(false);
    expect(zaehltMit({ id: "e1", status: "Storniert" }, { nurBestaetigt: true },
      new Map([["e1", { st: "bestaetigt" }]])),
    "une confirmation ne ressuscite pas une Schicht annulée").toBe(false);
  });
  it("le registre des factures reconnaît le storno sous toutes ses écritures", () => {
    for (const s of ["Storniert", "storniert", "Storno", "STORNO-Gutschrift"])
      expect(isRegStorno(s), s).toBe(true);
    expect(isRegStorno("offen")).toBe(false);
    expect(isRegStorno(""), "l'absence de statut n'est pas un storno").toBe(false);
  });
});

describe("S307 · storniert APRÈS LN créé", () => {
  it("un jour storniert sort du Zeitraum couvert par un LN", () => {
    expect(tageImZeitraum(woche("Storniert"), 0, "2026-08-10", "2026-08-14"),
      "il ne se facture pas parce qu'il tombe dans la période").toEqual([]);
    expect(tageImZeitraum(woche(""), 0, "2026-08-10", "2026-08-14")).toEqual([0]);
  });
});

describe("S308 · storniert APRÈS Lohn provisoire", () => {
  it("recalculer après le Storno enlève la ligne — le total suit", () => {
    const e = (status) => [{ id: "e1", name: "Anna", date: new Date("2026-08-10T08:00:00"),
      funktion: "SAKRA", von: "07:00", bis: "15:00", net: 450, wirk: statusWirkung(status) }];
    const sd = { mitarbeiter: [{ id: "m1", name: "Anna" }], loehne: { m1: { SAKRA: 20 } } };
    const avant = berechneLohnMonat({ einsaetze: e(""), sd, konfig: {}, monat: "2026-08" });
    const apres = berechneLohnMonat({ einsaetze: e("Storniert"), sd, konfig: {},
      monat: "2026-08" });
    expect(avant.summe.count).toBe(1);
    expect(apres.summe.count, "liste et compteur ne peuvent pas se contredire").toBe(0);
    expect(apres.summe.brutto).toBe(0);
    expect(apres.rows).toEqual([]);
  });
});

describe("S325 · liste et compteur Statistik se contredisent après Storno", () => {
  it("le compteur EST la liste : il se dérive, il ne se tient pas à part", () => {
    const sd = { mitarbeiter: [{ id: "m1", name: "Anna" }], loehne: { m1: { SAKRA: 20 } } };
    const einsaetze = [
      { id: "e1", name: "Anna", date: new Date("2026-08-10T08:00:00"), funktion: "SAKRA",
        von: "07:00", bis: "15:00", net: 450, wirk: statusWirkung("") },
      { id: "e2", name: "Anna", date: new Date("2026-08-11T08:00:00"), funktion: "SAKRA",
        von: "07:00", bis: "15:00", net: 450, wirk: statusWirkung("Storniert") },
    ];
    const r = berechneLohnMonat({ einsaetze, sd, konfig: {}, monat: "2026-08" });
    expect(r.rows[0].rows, "une seule ligne dans la liste").toHaveLength(1);
    expect(r.summe.count, "et le compteur dit un").toBe(1);
    expect(r.summe.netMin).toBe(r.rows[0].netMin);
  });
});

describe("S312/S313/S314 · Ausfallschicht BEZAHLT reste distincte de Storniert", () => {
  it("payée : les heures comptent — c'est toute la différence avec Storniert", () => {
    const a = statusWirkung("Ausfallschicht bezahlt");
    const s = statusWirkung("Storniert");
    expect(a.zaehlt).toBe(true);
    expect(a.lohn).toBe(true);
    expect(s.lohn).toBe(false);
    expect(a.label).not.toBe(s.label);
  });
  it("mais SANS majorations, et SANS carburant", () => {
    const a = statusWirkung("Ausfallschicht bezahlt");
    expect(a.zuschl, "on paie l'attente, pas la nuit qu'on n'a pas faite").toBe(false);
    expect(a.fuel, "et aucun trajet n'a eu lieu").toBe(false);
  });
  it("elle porte son propre libellé, jamais celui d'un Storno", () => {
    expect(statusWirkung("Ausfallschicht bezahlt").label).toBe("Ausfall · bezahlt");
    expect(statusWirkung("Ausfallschicht unbezahlt").label).toBe("Ausfall · unbezahlt");
    expect(statusWirkung("Ausfallschicht").label).toBe("Ausfall · Entscheidung offen");
  });
  it("et le Lohn la reconnaît nommément", () => {
    expect(istAusfallBezahlt({ status: "Ausfallschicht bezahlt" })).toBe(true);
    expect(istAusfallBezahlt({ status: "Ausfallschicht unbezahlt" })).toBe(false);
    expect(istAusfallBezahlt({ status: "Storniert" })).toBe(false);
  });
});

describe("S315 · Ausfall unbezahlt avec Unterkunft · S316 · avec Tankgeld", () => {
  it("non payée ne compte nulle part — mais reste un état NOMMÉ", () => {
    const a = statusWirkung("Ausfallschicht unbezahlt");
    expect([a.zaehlt, a.lohn, a.zuschl, a.fuel]).toEqual([false, false, false, false]);
    expect(a.label, "elle ne disparaît pas des écrans pour autant").toBeTruthy();
  });
  it("un Ausfall SANS décision ne se transforme pas en refus par défaut", () => {
    const a = statusWirkung("Ausfallschicht");
    expect(a.pending, "tant que personne n'a tranché, la question reste posée").toBe(true);
    expect(a.lohn, "et rien n'est payé avant la décision").toBe(false);
  });
});

describe("S303/S304 · storniert après Tank-Anfrage / après Materialausgabe", () => {
  it("le matériel déjà SORTI est traité explicitement — jamais effacé", () => {
    const k = stornoKaskade([
      { id: "a", name: "ATWS", menge: 2, status: "Ausgabe geplant" },
      { id: "b", name: "Leitkegel", menge: 12, status: "auf Baustelle" },
    ]);
    expect(k.positionen[0]).toMatchObject({ neueLage: "verfuegbar", handeln: false });
    expect(k.positionen[1]).toMatchObject({ neueLage: "geliefert", handeln: true });
    expect(k.positionen[1].folge).toMatch(/zurückholen/);
    expect(k.zuErledigen.map((p) => p.id), "la liste de ce qu'il reste à faire")
      .toEqual(["b"]);
  });
  it("l'histoire du matériel RESTE — c'est la règle du module", () => {
    expect(stornoKaskade([{ id: "a", name: "ATWS", status: "auf Baustelle" }]).verlaufBleibt)
      .toBe(true);
  });
  it("l'argent en jeu est CHIFFRÉ, jamais déduit tout seul", () => {
    const k = stornoKaskade([{ id: "a", name: "ATWS", menge: 2,
      status: "auf Baustelle", kostenCt: 25000 }]);
    expect(k.wertBetroffenCt).toBe(25000);
    expect(k.kostenHinweis).toMatch(/[Nn]ichts wird automatisch abgezogen/);
  });
  it("ce qui a été CONSOMMÉ reste dû — on ne libère que ce qui n'a jamais servi", () => {
    const benutzt = stornoKaskade([{ id: "a", name: "Warnband", menge: 5,
      status: "benutzt", kostenCt: 3000 }]);
    expect(benutzt.wertBetroffenCt, "5 rouleaux déroulés ne se rendent pas").toBe(0);
    expect(benutzt.positionen[0].kostenEntfaellt).toBe(false);
  });
  it("perdu ou cassé : le coût reste dû aussi", () => {
    for (const st of ["verloren", "defekt"])
      expect(stornoKaskade([{ id: "a", status: st, kostenCt: 5000 }]).wertBetroffenCt, st)
        .toBe(0);
  });
});

describe("S317/S318/S319 · Problem devient Erfolgreich, Ausfall bezahlt ou non", () => {
  it("« Problem » n'est pas un statut de calcul : tout compte normalement", () => {
    expect(statusWirkung("Problem")).toMatchObject({ zaehlt: true, lohn: true,
      zuschl: true, fuel: true });
  });
  it("chaque transition change le calcul — et rien d'autre ne bouge tout seul", () => {
    const w = (st) => statusWirkung(st);
    expect([w("").lohn, w("Ausfallschicht bezahlt").lohn,
      w("Ausfallschicht unbezahlt").lohn, w("Storniert").lohn])
      .toEqual([true, true, false, false]);
    expect([w("").zuschl, w("Ausfallschicht bezahlt").zuschl])
      .toEqual([true, false]);
  });
  it("un statut INCONNU compte normalement — on n'invente pas une sanction", () => {
    expect(statusWirkung("irgendwas"), "l'absence de règle n'est pas une règle")
      .toMatchObject({ zaehlt: true, lohn: true });
  });
});

describe("S320 · storno puis restauration · S321 · DOUBLE storno", () => {
  it("annuler deux fois donne exactement le même effet — c'est un état, pas un compteur", () => {
    expect(statusWirkung("Storniert")).toEqual(statusWirkung("Storniert"));
  });
  it("retirer le Storno rend la Schicht au calcul — l'état seul décide", () => {
    expect(statusWirkung("").lohn, "le verrou suit l'état, pas l'histoire").toBe(true);
  });
});

describe("S309/S310/S311 · Schicht ou Baustelle GELÖSCHT", () => {
  it("le plan de suppression nomme EXACTEMENT ce qui part", () => {
    const p = baustellenLoeschplan([woche("")], { baustelle: "Kaiserslautern Hbf" });
    expect(p.refs).toHaveLength(1);
    expect(p.refs[0]).toMatchObject({ weekTag: "KW33", bi: 0, titel: "Kaiserslautern Hbf" });
    expect(p.refs[0].anrs, "les A-Nummern partent avec le chantier").toEqual(["A-4711"]);
    expect(p.weeks[0].blocks, "le Kasten a disparu de la semaine").toEqual([]);
  });
  it("une Baustelle qui n'existe pas ne supprime RIEN", () => {
    const p = baustellenLoeschplan([woche("")], { baustelle: "Gibt es nicht" });
    expect(p.refs).toEqual([]);
    expect(p.weeks[0].blocks).toHaveLength(1);
  });
  it("les blocs restants sont RÉINDEXÉS — les sidecars suivent, ils ne s'égarent pas", () => {
    const w = { tag: "KW33", monday: "2026-08-10", blocks: [
      { titles: ["A"], days: [{ uhrzeit: "07:00-16:00" }, {}, {}, {}, {}, {}, {}] },
      { titles: ["B"], days: [{ uhrzeit: "07:00-16:00" }, {}, {}, {}, {}, {}, {}] },
      { titles: ["C"], days: [{ uhrzeit: "07:00-16:00" }, {}, {}, {}, {}, {}, {}] },
    ] };
    const p = baustellenLoeschplan([w], { baustelle: "B" });
    expect(p.weeks[0].blocks.map((b) => b.titles[0])).toEqual(["A", "C"]);
    const m = p.maps.get("KW33");
    expect(m.indexMap.get(0), "A reste en 0").toBe(0);
    expect(m.indexMap.get(2), "C passe de 2 à 1").toBe(1);
    expect(m.entfernen.has(1)).toBe(true);
  });
  it("supprimer PLUSIEURS chantiers d'un coup les nomme tous", () => {
    const w = { tag: "KW33", monday: "2026-08-10", blocks: [
      { titles: ["A"], days: [{ uhrzeit: "07:00-16:00" }, {}, {}, {}, {}, {}, {}] },
      { titles: ["B"], days: [{ uhrzeit: "07:00-16:00" }, {}, {}, {}, {}, {}, {}] },
    ] };
    const p = baustellenLoeschplan([w], { baustellen: ["A", "B"] });
    expect(p.refs.map((r) => r.titel).sort()).toEqual(["A", "B"]);
    expect(p.weeks[0].blocks).toEqual([]);
  });

  it("la suppression LAISSE UN AUDIT — c'est le contrôle de la famille", async () => {
    const p = baustellenLoeschplan([woche("")], { baustelle: "Kaiserslautern Hbf" });
    await baustelleSidecarsLoeschen(p, { wer: "Disposition", grund: "Kunde abgesagt" });
    const audit = await sGet(BAUSTELLE_DELETE_AUDIT_KEY, []);
    expect(audit, "gelöscht n'efface pas la preuve d'avoir effacé").toHaveLength(1);
    expect(audit[0]).toMatchObject({ baustelle: "Kaiserslautern Hbf",
      wer: "Disposition", grund: "Kunde abgesagt", kaesten: 1 });
    expect(audit[0].ts, "et l'acte est daté").toBeTruthy();
  });
  it("S322 · supprimer DEUX FOIS laisse DEUX entrées d'audit, pas une réécriture", async () => {
    const p = baustellenLoeschplan([woche("")], { baustelle: "Kaiserslautern Hbf" });
    await baustelleSidecarsLoeschen(p, { wer: "Disposition", grund: "1. Versuch" });
    await baustelleSidecarsLoeschen(p, { wer: "Disposition", grund: "2. Versuch" });
    const audit = await sGet(BAUSTELLE_DELETE_AUDIT_KEY, []);
    expect(audit.map((a) => a.grund)).toEqual(["1. Versuch", "2. Versuch"]);
  });
  it("mais la 2e suppression ne DOUBLE aucun effet — il n'y a plus rien à retirer", async () => {
    await sSet(MATERIAL_KEY, { inventar: [{ id: "art1", name: "ATWS", bestand: 10 }],
      bewegungen: [{ id: "b1", artikelId: "art1", typ: "ausgabe", menge: 2,
        baustelle: "Kaiserslautern Hbf" }], rueckgaben: [], audit: [] });
    const p = baustellenLoeschplan([woche("")], { baustelle: "Kaiserslautern Hbf" });
    await baustelleSidecarsLoeschen(p, { wer: "D", grund: "x" });
    const nach1 = await sGet(MATERIAL_KEY, {});
    await baustelleSidecarsLoeschen(p, { wer: "D", grund: "y" });
    const nach2 = await sGet(MATERIAL_KEY, {});
    // ------------------------------------------------------------------
    //  05.09.2026 · S77 — CE BANC SE RESSERRE, IL NE SE DÉSARME PAS.
    //
    //  Son SUJET est l'idempotence (« la 2e suppression ne DOUBLE aucun
    //  effet ») : il est intact, et il est même mesuré plus finement
    //  qu'avant. Ce qui change est la valeur d'ARRIVÉE, et elle change sur
    //  décision du scénario S77 (« Wenn eine Baustelle verschwindet »),
    //  tableau d'impact : « Material | 3 sorties → Rückgabe fällig, radar
    //  7 jours armé », signature d'échec : « le radar matériel ne s'arme
    //  pas ». Une Ausgabe ENCORE DEHORS ne disparaît plus avec le Kasten —
    //  les deux ATWS sont posés sur un chantier, pas au comptoir. Elle est
    //  MARQUÉE (`baustelleEntfallen`), le stock ne bouge pas d'un gramme, et
    //  aucun retour n'est inventé (doctrine de la cascade de l'Austritt,
    //  S33 : « RIEN ne se rend tout seul »).
    // ------------------------------------------------------------------
    expect(nach1.bewegungen.map((b) => b.id),
      "ce qui est dehors reste dehors — S77").toEqual(["b1"]);
    expect(nach1.bewegungen[0].baustelleEntfallen, "marquée, jamais rebookée").toBe(true);
    expect(nach1.bewegungen.filter((b) => b.typ === "rueckgabe"),
      "signature d'échec : un retour inventé par la machine").toEqual([]);
    // L'IDEMPOTENCE, le sujet du banc : rien ne double, rien ne se ré-marque.
    expect(nach2.bewegungen).toEqual(nach1.bewegungen);
    expect(nach2.bewegungen[0].baustelleEntfallenAm,
      "la date du fait ne se réécrit pas à chaque passage")
      .toBe(nach1.bewegungen[0].baustelleEntfallenAm);
    expect(nach2.inventar, "l'INVENTAIRE, lui, reste — le stock ne s'évapore pas")
      .toEqual(nach1.inventar);
  });
  it("un plan SANS nom ni Kasten ne touche à rien et ne fabrique pas d'audit", async () => {
    const p = baustellenLoeschplan([woche("")], {});
    expect(p.refs, "rien de désigné").toEqual([]);
    const r = await baustelleSidecarsLoeschen(p, { wer: "D", grund: "x" });
    expect(r).toMatchObject({ bereiche: 0, dateien: 0 });
    expect(await sGet(BAUSTELLE_DELETE_AUDIT_KEY, [])).toEqual([]);
  });
  it("un nom SANS Kasten balaie quand même les sidecars — les données lui survivent", async () => {
    // Un chantier peut n'avoir plus aucun Kasten dans les semaines chargées et
    // garder des enregistrements ailleurs. Nettoyer par NOM reste donc légitime,
    // et l'acte reste tracé : « kaesten: 0 » dit honnêtement ce qui a été trouvé.
    const p = baustellenLoeschplan([woche("")], { baustelle: "Alte Baustelle" });
    expect(p.refs).toEqual([]);
    await baustelleSidecarsLoeschen(p, { wer: "D", grund: "Altlasten" });
    const audit = await sGet(BAUSTELLE_DELETE_AUDIT_KEY, []);
    expect(audit).toHaveLength(1);
    expect(audit[0]).toMatchObject({ baustelle: "Alte Baustelle", kaesten: 0 });
  });
});

describe("S324 · donnée historique réapparaît après reload", () => {
  it("ce qui est écrit est ce qui se relit — pas un état de mémoire", async () => {
    await sSet(MATERIAL_KEY, { inventar: [{ id: "art1", name: "ATWS", bestand: 7 }],
      bewegungen: [], rueckgaben: [], audit: [] });
    const a = await sGet(MATERIAL_KEY, {});
    const b = await sGet(MATERIAL_KEY, {});
    expect(b).toEqual(a);
    expect(b.inventar[0].bestand).toBe(7);
  });
  it("l'inventaire SURVIT à la suppression d'un chantier", async () => {
    await sSet(MATERIAL_KEY, { inventar: [{ id: "art1", name: "ATWS", bestand: 10 }],
      bewegungen: [], rueckgaben: [], audit: [] });
    const p = baustellenLoeschplan([woche("")], { baustelle: "Kaiserslautern Hbf" });
    await baustelleSidecarsLoeschen(p, { wer: "D", grund: "x" });
    const S = await sGet(MATERIAL_KEY, {});
    expect(S.inventar, "supprimer un chantier ne vide pas le Lager")
      .toEqual([{ id: "art1", name: "ATWS", bestand: 10 }]);
  });
});
