// ============================================================
//  UNIT · L3b — LE LEISTUNGSNACHWEIS-POSTFACH, §7 À §12, ET LA DÉCISION 30.
//  (Wortlaut 266 ; concept docs/KONZEPT-LEISTUNGSNACHWEIS-POSTFACH-2026-09-30,
//  version 1 ; docs/DECISIONS-21-57-TRANCHEES-2026-10-01.md, n° 30.)
//
//  CE BANC EST UN BANC DE LOGIQUE PURE. Il mesure, sur des mondes inventés et
//  sans magasin : la décision 30 contre la couche du Datencenter (une seule
//  règle de découpage), le radar (§7), la file commune (§8) contre la file
//  générale, les propositions motivées (§9), les droits (§11), l'archivage
//  proposé (§10) et la table de la passerelle (§12). Il ne dit rien de
//  l'écran : un banc n'est pas un navigateur.
//
//  Noms de banc seulement : « … Muster », « … Beispiel », « Musterstadt ».
// ============================================================
import { describe, it, expect, vi } from "vitest";

vi.mock("../../../supabase.js", () => ({
  supabase: null, IST_STAGING: false, UMGEBUNG: "test",
  sitzungOertlichSchliessen: () => {},
}));
import {
  postfachLesen, nachZeitraum, deckung, attentenAusPlan, kwVonIso,
  ACHSEN, ACHSE_TAG, ACHSE_WOCHE, ACHSE_MONAT, ERWARTUNG_STAND, FORTSETZUNG_MARKE,
  FORTSETZUNG_FRUEHER, postfachQuellen,
} from "../postfach.js";
import {
  schichtenAusWochen, erwartungenBilden, kwNachpruefung, tageDerKw,
  BESTAETIGT_DURCH, ENTFALL_GRUND, NACHPRUEFUNG,
} from "../postfachRadar.js";
import {
  postfachAufgaben, postfachWelt, zuordnungVorschlaege, pruefHinweise, hinweisDetails, anfrageEntwurf,
  postfachRechte, archivVorschlag, uebergangsTabelle, LN_POSTFACH_REGELN, POSTFACH_BEREICH,
  PRIO_GRUND, KEINE_FRIST, UEBERGANG,
} from "../postfachFile.js";
import { postfachRechnen, standAus } from "../postfachLage.js";
import { gruppieren } from "../../../lib/dokument/leser.js";
import { entscheidungen, ENTSCHEIDUNG_REGELN } from "../../../lib/entscheidungen.js";
import { LNW_VORLAGE_ID } from "../../../lib/lnwVordruck.js";
import { LNW_INFRAGO } from "../../../lib/kunden.js";
import { D_ANGENOMMEN, D_ZUORDNUNG, D_FREIGABE } from "../../../lib/dokument/objekt.js";
import { DOKUMENTE_BEREICH } from "../../../lib/dokument/ablage.js";
import { LN_POSTFACH_BEREICH } from "../postfachRepository.js";

// ------------------------------------------------------------
//  LES MONDES INVENTÉS.
// ------------------------------------------------------------
const KASTEN_A = { key: "27.09-03.10.26|0", weekTag: "27.09-03.10.26", bi: 0,
  titel: "Baustelle Muster A", kunde: "Kunde Muster", anr: "A-104",
  tage: { 0: "2026-09-27", 1: "2026-09-28", 2: "2026-09-29", 3: "2026-09-30", 4: "2026-10-01" } };
const KASTEN_B = { key: "27.09-03.10.26|1", weekTag: "27.09-03.10.26", bi: 1,
  titel: "Baustelle Beispiel B", kunde: "Kunde Beispiel", anr: "A-108",
  tage: { 0: "2026-09-27", 1: "2026-09-28" } };

const dok = (over = {}) => ({
  id: "dok-1", wurzel: "dok-1", version: 1,
  vorlage: LNW_VORLAGE_ID(LNW_INFRAGO), vorlageVersion: "1",
  baustelle: KASTEN_A.key,
  zeitraum: { von: "2026-09-27", bis: "2026-10-01" },
  felder: { anr: { wert: "A-104", schicht: "plan" }, lnNr: { wert: "LN-0001", schicht: "plan" } },
  zustand: "Entwurf", erstelltAm: "2026-09-30T08:00:00.000Z",
  ...over,
});
const lies = (dokumente, klassisch = {}, kaesten = [KASTEN_A, KASTEN_B]) =>
  postfachLesen({ dokumente, klassisch, kaesten });
const zurueck = { dateiId: "dokr-1", name: "scan.pdf", woche: "", version: 1, am: "2026-09-30T09:00:00.000Z", von: null };

// ============================================================
//  DÉCISION 30 — UNE RÉFÉRENCE DANS CHAQUE GROUPE TRAVERSÉ.
// ============================================================
describe("Décision 30 · le Postfach appelle la couche du Datencenter, il ne réécrit pas la règle", () => {
  const D1 = dok();                                                                   // 27.09 → 01.10
  const D2 = dok({ id: "dok-2", wurzel: "dok-2", zeitraum: { von: "2026-09-28", bis: "2026-11-02" } });
  const D3 = dok({ id: "dok-3", wurzel: "dok-3", zeitraum: { von: "2026-12-28", bis: "2027-01-05" } });
  const l = lies([D1, D2, D3]);

  it("sur chaque axe, les groupes et les exemplaires sont ceux de `gruppieren`, à l'écriture de la KW près", () => {
    const eintraege = l.dossiers.map((d) => ({ wurzel: d.id, leistung: { von: d.tage[0], bis: d.tage[d.tage.length - 1], tage: d.tage } }));
    for (const achse of ACHSEN) {
      const unser = nachZeitraum(l.dossiers, achse);
      const schicht = gruppieren(eintraege, { nach: achse });
      const kw = (k) => String(k).replace(/-W(\d{2})$/, "-KW$1");
      const erwartet = schicht.gruppen.map((g) => [kw(g.schluessel),
        g.eintraege.map((e) => `${e.wurzel}:${e.imGruppe.beginnt ? "B" : "F"}:${kw(e.imGruppe.beginntIn)}`).sort()]).sort();
      const gelesen = unser.gruppen.map((g) => [g.schluessel,
        g.eintraege.map((e) => `${e.dossier.id}:${e.imGruppe.beginnt ? "B" : "F"}:${e.imGruppe.beginntIn}`).sort()]).sort();
      expect(gelesen, `axe ${achse}`).toEqual(erwartet);
    }
  });

  it("une pièce n'est comptée que dans le groupe de son début ; les références se disent à part", () => {
    for (const achse of ACHSEN) {
      const t = nachZeitraum(l.dossiers, achse);
      const summe = t.gruppen.reduce((n, g) => n + g.zaehler.gesamt, 0);
      expect(summe, `axe ${achse} : la somme des groupes compte chaque pièce une fois`).toBe(3);
      expect(t.zaehler.gesamt).toBe(3);
      for (const g of t.gruppen) {
        expect(g.zaehler.gesamt + g.fortsetzungen).toBe(g.eintraege.length);
      }
    }
  });

  it("« bis » voyage sur l'exemplaire qui porte la pièce, jamais sur la référence", () => {
    const m = nachZeitraum(l.dossiers, ACHSE_MONAT);
    const alle = m.gruppen.flatMap((g) => g.eintraege);
    for (const e of alle.filter((x) => x.imGruppe.fortsetzung)) expect(e.bis).toBe(null);
    const sept = m.gruppen.find((g) => g.schluessel === "2026-09").eintraege.find((e) => e.dossier.id === "dok-2");
    expect(sept.bis).toBe("2026-11");
  });

  it("la mention dit « le mois précédent » quand c'est vrai, et « plus tôt » sinon", () => {
    const m = nachZeitraum(l.dossiers, ACHSE_MONAT);
    const ref = (k, id) => m.gruppen.find((g) => g.schluessel === k).eintraege.find((e) => e.dossier.id === id);
    expect(ref("2026-10", "dok-2").fortsetzungMarke).toMatchObject({ text: FORTSETZUNG_MARKE[ACHSE_MONAT], angrenzend: true, beginntIn: "2026-09" });
    // Commencé en septembre, il traverse octobre ET novembre : en novembre, il
    // n'a pas commencé « le mois précédent ».
    expect(ref("2026-11", "dok-2").fortsetzungMarke).toMatchObject({ text: FORTSETZUNG_FRUEHER, angrenzend: false, beginntIn: "2026-09" });
    // Le changement d'année ISO : la KW 01 de 2027 dit « la semaine précédente ».
    const w = nachZeitraum(l.dossiers, ACHSE_WOCHE);
    const kw01 = w.gruppen.find((g) => g.schluessel === "2027-KW01").eintraege.find((e) => e.dossier.id === "dok-3");
    expect(kw01.fortsetzungMarke.text).toBe(FORTSETZUNG_MARKE[ACHSE_WOCHE]);
    expect(kw01.imGruppe.beginntIn).toBe("2026-KW53");
  });

  it("le groupe montre d'abord ce qu'il porte, puis ses références", () => {
    const w = nachZeitraum(l.dossiers, ACHSE_WOCHE);
    for (const g of w.gruppen) {
      const ordre = g.eintraege.map((e) => (e.imGruppe.fortsetzung ? 1 : 0));
      expect(ordre).toEqual([...ordre].sort((a, b) => a - b));
    }
  });

  it("sans période, le dossier reste sous sa réception, seul porteur de son groupe", () => {
    const ohne = lies([dok({ id: "dok-x", wurzel: "dok-x", zeitraum: null, baustelle: null })]);
    const t = nachZeitraum(ohne.dossiers, ACHSE_TAG);
    expect(t.gruppen).toHaveLength(1);
    expect(t.gruppen[0].eintraege[0]).toMatchObject({ nachEmpfang: true, imGruppe: { beginnt: true, fortsetzung: false } });
  });
});

// ============================================================
//  §7 — LE RADAR DES LN ATTENDUS.
// ============================================================
const WOCHE = {
  tag: "27.09-03.10.26", monday: "2026-09-27",
  blocks: [
    { titles: ["Baustelle Muster A"], days: [
      { kunde: "Kunde Muster", anr: "A-104", uhrzeit: "07:00-15:00" },
      { kunde: "Kunde Muster", anr: "A-104", uhrzeit: "07:00-15:00" },
      { kunde: "Kunde Muster", anr: "A-104", uhrzeit: "07:00-15:00", status: "Storniert" },
    ] },
  ],
};

describe("§7 · la source du radar : le plan, avec le constat de la Durchführung", () => {
  it("un plan non lu rend `null`, jamais une liste vide", () => {
    expect(schichtenAusWochen(null)).toBe(null);
    expect(schichtenAusWochen([])).toEqual([]);
  });

  it("une ligne par cellule planifiée, avec son sid, son chantier, son client, sa date", () => {
    const s = schichtenAusWochen([WOCHE]);
    expect(s.map((x) => x.datum)).toEqual(["2026-09-27", "2026-09-28", "2026-09-29"]);
    expect(s[0]).toMatchObject({ baustelleKey: KASTEN_A.key, baustelle: "Baustelle Muster A", kunde: "Kunde Muster", anr: "A-104" });
    expect(s[2].storniert).toBe(true);
    expect(s.every((x) => typeof x.sid === "string" && x.sid.length > 0)).toBe(true);
  });

  it("le constat a TROIS valeurs : vrai, faux quand les einsätze sont lus, `null` quand ils ne le sont pas", () => {
    expect(schichtenAusWochen([WOCHE])[0].durchgefuehrt).toBe(null);
    const s = schichtenAusWochen([WOCHE], { einsaetzeVon: () => [{ block: 0, tag: 0, durchgefuehrt: true }] });
    expect(s[0].durchgefuehrt).toBe(true);
    expect(s[1].durchgefuehrt).toBe(false);
  });
});

describe("§7 · l'attente : le constat ou la confirmation du manager, et la trace", () => {
  const s = schichtenAusWochen([WOCHE], { einsaetzeVon: () => [{ block: 0, tag: 0, durchgefuehrt: true }] });

  it("le plan seul ne fabrique AUCUNE obligation ; le constat en fait une", () => {
    const e = erwartungenBilden(s, []);
    expect(e.zeilen[0]).toMatchObject({ bestaetigt: true, bestaetigtDurch: BESTAETIGT_DURCH.BEFUND });
    expect(e.zeilen[1]).toMatchObject({ bestaetigt: false, bestaetigtDurch: null });
    const a = attentenAusPlan(e.zeilen);
    expect(a.find((x) => x.sid === s[1].sid).stand).toBe(ERWARTUNG_STAND.ZU_BESTAETIGEN);
    expect(a.find((x) => x.sid === s[0].sid).stand).toBe(ERWARTUNG_STAND.LN_FEHLT);
    // La Schicht stornierte n'attend rien.
    expect(a.map((x) => x.sid)).not.toContain(s[2].sid);
  });

  it("la confirmation du manager établit l'attente ; son retrait la défait, mais pas un constat", () => {
    const j = [
      { sid: s[1].sid, art: "bestaetigt", am: "2026-09-29T08:00:00.000Z", von: "Muster Manager", grund: "Leistung telefonisch bestätigt" },
      { sid: s[0].sid, art: "zurueckgenommen", am: "2026-09-29T09:00:00.000Z", von: "Muster Manager", grund: "Irrtum" },
    ];
    const e = erwartungenBilden(s, j);
    expect(e.zeilen[1]).toMatchObject({ bestaetigt: true, bestaetigtDurch: BESTAETIGT_DURCH.MANAGER });
    expect(e.zeilen[1].managerEntscheidung).toMatchObject({ art: "bestaetigt", von: "Muster Manager" });
    // Le retrait ne défait pas le constat de la Durchführung.
    expect(e.zeilen[0].bestaetigt).toBe(true);
    const zurueck = erwartungenBilden(s, [...j, { sid: s[1].sid, art: "zurueckgenommen", am: "2026-09-29T10:00:00.000Z", grund: "Doch nicht" }]);
    expect(zurueck.zeilen[1].bestaetigt).toBe(false);
  });

  it("une confirmation dont la Schicht est annulée ou disparue ne s'efface pas : elle est « entfallen »", () => {
    const j = [
      { sid: s[2].sid, art: "bestaetigt", am: "2026-09-29T08:00:00.000Z", grund: "x" },
      { sid: "sid-verschwunden", art: "bestaetigt", am: "2026-09-29T08:00:00.000Z", grund: "y", datum: "2026-09-30" },
    ];
    const e = erwartungenBilden(s, j);
    expect(e.entfallen.map((x) => x.grund).sort()).toEqual([ENTFALL_GRUND.NICHT_MEHR_IM_PLAN, ENTFALL_GRUND.STORNIERT].sort());
  });

  it("des décisions non lues : le radar entier reste « nicht gemessen » (pas de couverture amputée)", () => {
    const r = postfachRechnen({ dokumente: [], lnState: {}, weeks: [WOCHE], stand: null, einsaetzeVon: () => [] });
    expect(r.deck.gemessen).toBe(false);
    const ok = postfachRechnen({ dokumente: [], lnState: {}, weeks: [WOCHE],
      stand: { kwAbschluesse: [], erwartungen: [], ausnahmen: [], prioritaeten: {} }, einsaetzeVon: () => [] });
    expect(ok.deck.gemessen).toBe(true);
    // Une liste brute n'est pas un stand : on ne la devine pas.
    expect(standAus([])).toBe(null);
  });
});

describe("§7 · les sept lectures de la couverture, et les Zeiger", () => {
  const schicht = [{ sid: "s-a1", datum: "2026-09-28", baustelleKey: KASTEN_A.key, baustelle: "Baustelle Muster A",
    kunde: "Kunde Muster", bestaetigt: true, bestaetigtDurch: "befund" }];
  const stand = (d) => deckung(attentenAusPlan(schicht), lies([d]).dossiers).erwartungen[0].stand;

  it("brouillon → en préparation ; libéré → retour attendu ; reçu → contrôle attendu ; accepté → couvert", () => {
    expect(stand(dok())).toBe(ERWARTUNG_STAND.IN_VORBEREITUNG);
    expect(stand(dok({ entscheidungen: [{ art: D_FREIGABE, am: "2026-09-30T08:10:00.000Z", von: "Muster Manager", version: 1 }] })))
      .toBe(ERWARTUNG_STAND.RUECKLAUF_ERWARTET);
    expect(stand(dok({ zustand: "zurück erhalten", rueckgabe: zurueck }))).toBe(ERWARTUNG_STAND.PRUEFUNG_ERWARTET);
    expect(stand(dok({ zustand: "zurück erhalten", rueckgabe: zurueck,
      entscheidungen: [{ art: D_ANGENOMMEN, am: "2026-09-30T10:00:00.000Z", von: "Muster Manager", version: 1 }] })))
      .toBe(ERWARTUNG_STAND.GEDECKT);
  });

  it("une acceptation suivie d'une réaffectation ne couvre plus : contrôle attendu, et la raison nommée", () => {
    const d = dok({ zustand: "zurück erhalten", rueckgabe: zurueck, entscheidungen: [
      { art: D_ANGENOMMEN, am: "2026-09-30T10:00:00.000Z", von: "Muster Manager", version: 1 },
      { art: D_ZUORDNUNG, am: "2026-09-30T11:00:00.000Z", von: "Muster Manager", vorher: {}, nachher: {} },
    ] });
    const e = deckung(attentenAusPlan(schicht), lies([d]).dossiers).erwartungen[0];
    expect(e.stand).toBe(ERWARTUNG_STAND.PRUEFUNG_ERWARTET);
    expect(e.neuZuPruefen).toEqual(["dok-1"]);
  });

  it("un Zeiger PROPOSÉ ne couvre rien et se montre ; un Zeiger confirmé couvre", () => {
    const fremd = dok({ id: "dok-z", wurzel: "dok-z", baustelle: KASTEN_B.key });   // ni le chantier ni la Schicht
    const ds = lies([fremd]).dossiers;
    const z = (bestaetigt) => [{ wurzel: "dok-z", ziel: { art: "schicht", id: "s-a1" }, rolle: "decktSchichten",
      bestaetigt, herkunft: bestaetigt ? "hand" : "vorschlag" }];
    const vorschlag = deckung(attentenAusPlan(schicht), ds, { zeiger: z(false) }).erwartungen[0];
    expect(vorschlag.stand).toBe(ERWARTUNG_STAND.LN_FEHLT);
    expect(vorschlag.deckende).toEqual([]);
    expect(vorschlag.vorgeschlagen).toHaveLength(1);
    const echt = deckung(attentenAusPlan(schicht), ds, { zeiger: z(true) }).erwartungen[0];
    expect(echt.deckende).toEqual(["dok-z"]);
  });

  it("le taux reste « nicht gemessen » sans règle d'unité par client ; il se calcule quand elle existe", () => {
    const d = deckung(attentenAusPlan(schicht), lies([dok()]).dossiers);
    expect(d.quote).toBe(null);
    const mit = deckung(attentenAusPlan(schicht), lies([dok({ zustand: "zurück erhalten", rueckgabe: zurueck,
      entscheidungen: [{ art: D_ANGENOMMEN, am: "2026-09-30T10:00:00.000Z", von: "Muster Manager", version: 1 }] })]).dossiers,
    { einheitRegeln: { "Kunde Muster": "Schicht" } });
    expect(mit.quote).toBe(1);
    // Une règle qui parle d'une AUTRE unité ne mesure rien.
    const anders = deckung(attentenAusPlan(schicht), lies([dok()]).dossiers, { einheitRegeln: { "Kunde Muster": "Zeitraum" } });
    expect(anders.quote).toBe(null);
  });
});

describe("§7 · la demande de réexamen d'une semaine close", () => {
  const abschluss = { kw: "2026-KW40", am: "2026-09-30T12:00:00.000Z", ausnahmen: [], wiedereroeffnetAm: null };

  it("les sept jours d'une KW ISO, et une KW qui n'existe pas rend []", () => {
    expect(tageDerKw("2026-KW40")).toEqual(["2026-09-28", "2026-09-29", "2026-09-30", "2026-10-01", "2026-10-02", "2026-10-03", "2026-10-04"]);
    expect(tageDerKw("2025-KW53")).toEqual([]);
  });

  it("une pièce tardive ouvre une demande, sans rouvrir la semaine", () => {
    const spaet = dok({ eingang: { art: "papier", am: "2026-10-01T08:00:00.000Z" } });
    const n = kwNachpruefung(abschluss, { dossiers: lies([spaet]).dossiers });
    expect(n.noetig).toBe(true);
    expect(n.gruende.map((g) => g.code)).toContain(NACHPRUEFUNG.SPAETES_STUECK);
    expect(n.abschluss).toBe(abschluss);
  });

  it("des dossiers non lus : la demande est « nicht gemessen », jamais « rien à revoir »", () => {
    expect(kwNachpruefung(abschluss, { dossiers: null }).noetig).toBe(null);
    expect(kwNachpruefung({ ...abschluss, wiedereroeffnetAm: "2026-10-01T00:00:00.000Z" }, { dossiers: [] })).toBe(null);
  });
});

// ============================================================
//  §8 — LA FILE COMMUNE.
// ============================================================
describe("§8 · la file du Postfach EST la file générale", () => {
  const scan = dok({ id: "dok-s", wurzel: "dok-s", vorlage: "LNW-PAPIER", baustelle: null, zeitraum: null,
    zustand: "zurück erhalten", rueckgabe: { ...zurueck, dateiId: "dokr-s" } });
  // Un Papier-LN RANGÉ (chantier et période confirmés) dont le retour est là :
  // son modèle n'a pas de zones mesurables, la suite est le contrôle.
  const pruefen = dok({ id: "dok-p", wurzel: "dok-p", vorlage: "LNW-PAPIER", zustand: "zurück erhalten", rueckgabe: zurueck });
  const l = lies([scan, pruefen]);
  const schicht = [{ sid: "s-b1", datum: "2026-09-27", baustelleKey: KASTEN_B.key, baustelle: "Baustelle Beispiel B",
    bestaetigt: true, bestaetigtDurch: "befund" }];
  const deck = deckung(attentenAusPlan(schicht), l.dossiers);

  it("les six règles nommées existent dans la file unique, avec leur propriétaire", () => {
    const regeln = new Set(ENTSCHEIDUNG_REGELN.map((r) => r.regel));
    expect(LN_POSTFACH_REGELN.filter((r) => !regeln.has(r))).toEqual([]);
    for (const r of LN_POSTFACH_REGELN) expect(ENTSCHEIDUNG_REGELN.find((x) => x.regel === r).besitzer).toBe("lnb");
  });

  it("chaque tâche porte l'identifiant de la file générale, et rien de plus", () => {
    const a = postfachAufgaben({ lesung: l, deckungsStand: deck, prioritaeten: {} });
    const generale = new Set(entscheidungen(postfachWelt(l, deck)).map((e) => e.id));
    expect(a.gelesen).toBe(true);
    expect(a.aufgaben.map((x) => x.id).filter((id) => !generale.has(id))).toEqual([]);
    expect(a.aufgaben.map((x) => x.id).sort()).toEqual(
      ["ln_fehlt:s-b1", "ln_ruecklauf_zu_pruefen:dok-p", "ln_scan_ohne_zuordnung:dok-s"]);
  });

  it("l'échéance absente est NOMMÉE, jamais déduite de la fin de la prestation", () => {
    const a = postfachAufgaben({ lesung: l, deckungsStand: deck, prioritaeten: {} });
    for (const x of a.aufgaben) { expect(x.frist).toBe(null); expect(x.fristText).toBe(KEINE_FRIST); }
    const q = postfachQuellen(l, deck);
    expect(q.lnRuecklaufZuPruefen.every((o) => o.frist === null)).toBe(true);
    expect(q.lnLeistungOhneNachweis[0]).toMatchObject({ tag: "2026-09-27", frist: null });
  });

  it("la priorité vient des faits, et chaque fait est nommé", () => {
    const a = postfachAufgaben({ lesung: l, deckungsStand: deck, prioritaeten: {} });
    const von = (id) => a.aufgaben.find((x) => x.id === id).prioritaet;
    expect(von("ln_fehlt:s-b1")).toMatchObject({ stufe: "hoch", quelle: "fakten" });
    expect(von("ln_fehlt:s-b1").gruende.map((g) => g.code)).toEqual([PRIO_GRUND.ABSCHLUSS_VERHINDERT]);
    expect(von("ln_ruecklauf_zu_pruefen:dok-p").gruende.map((g) => g.code)).toContain(PRIO_GRUND.RUECKLAUF_ZU_PRUEFEN);
    expect(von("ln_scan_ohne_zuordnung:dok-s").gruende.map((g) => g.code)).toContain(PRIO_GRUND.ZUORDNUNG_FEHLT);
    // La plus haute d'abord.
    expect(a.aufgaben[0].id).toBe("ln_fehlt:s-b1");
  });

  it("le manager change une priorité AVEC un motif ; sans motif, rien ne change", () => {
    const hand = { "ln_scan_ohne_zuordnung:dok-s": { stufe: "hoch", grund: "Kunde wartet", von: "Muster Manager", am: "2026-09-30T12:00:00.000Z" },
      "ln_ruecklauf_zu_pruefen:dok-p": { stufe: "niedrig", grund: "" } };
    const a = postfachAufgaben({ lesung: l, deckungsStand: deck, prioritaeten: hand });
    const s = a.aufgaben.find((x) => x.id === "ln_scan_ohne_zuordnung:dok-s").prioritaet;
    expect(s).toMatchObject({ stufe: "hoch", quelle: "manager", grund: "Kunde wartet", von: "Muster Manager", ausFakten: "normal" });
    expect(a.aufgaben.find((x) => x.id === "ln_ruecklauf_zu_pruefen:dok-p").prioritaet.quelle).toBe("fakten");
  });

  it("la tâche disparaît quand son besoin disparaît : un retour accepté ne se contrôle plus", () => {
    const angenommen = dok({ id: "dok-p", wurzel: "dok-p", zustand: "zurück erhalten", rueckgabe: zurueck,
      entscheidungen: [{ art: D_ANGENOMMEN, am: "2026-09-30T10:00:00.000Z", von: "Muster Manager", version: 1 }] });
    const a = postfachAufgaben({ lesung: lies([scan, angenommen]), deckungsStand: null, prioritaeten: {} });
    expect(a.aufgaben.map((x) => x.id)).not.toContain("ln_ruecklauf_zu_pruefen:dok-p");
  });

  it("sans lecture, la file dit « nicht gemessen » ; sans radar, `ln_fehlt` se tait par son nom", () => {
    expect(postfachAufgaben({ lesung: null })).toEqual({ gelesen: false, aufgaben: null, stumm: null });
    const a = postfachAufgaben({ lesung: l, deckungsStand: null, prioritaeten: null });
    expect(a.stumm).toContain("ln_fehlt");
    expect(a.aufgaben.every((x) => x.handGelesen === false)).toBe(true);
  });
});

// ============================================================
//  §9 — UNE INTELLIGENCE QUI MONTRE SES RAISONS.
// ============================================================
describe("§9 · rapprocher, vérifier, préparer", () => {
  it("la proposition dit ses concordances ET ses contradictions, et ne range rien", () => {
    const scan = lies([dok({ id: "dok-s", wurzel: "dok-s", baustelle: null, zeitraum: { von: "2026-09-27", bis: "2026-09-28" } })]).dossiers[0];
    const v = zuordnungVorschlaege(scan, { kaesten: [KASTEN_A, KASTEN_B], dossiers: [] });
    expect(v.gemessen).toBe(true);
    expect(v.vorschlaege[0].baustelleKey).toBe(KASTEN_A.key);
    expect(v.vorschlaege[0].uebereinstimmungen.map((g) => g.code)).toEqual(["anr_gleich", "tage_im_plan"]);
    expect(v.vorschlaege[0].bestaetigt).toBe(false);
    const b = v.vorschlaege.find((x) => x.baustelleKey === KASTEN_B.key);
    expect(b.widersprueche.map((g) => g.code)).toContain("anr_anders");
    expect(v.hinweis).toBe("Ein Vorschlag ist keine Zuordnung — bestätigen muss ein Mensch.");
    // Le document n'a pas bougé.
    expect(scan.baustelleKey).toBe(null);
  });

  it("sans plan lu, aucune proposition : « nicht gemessen »", () => {
    const d = lies([dok()]).dossiers[0];
    expect(zuordnungVorschlaege(d, { kaesten: null })).toMatchObject({ gemessen: false, vorschlaege: null });
  });

  it("la même LN-Nummer imprimée propose de rapprocher d'un LN EXISTANT", () => {
    const ds = lies([dok(), dok({ id: "dok-2", wurzel: "dok-2", baustelle: null })]).dossiers;
    const v = zuordnungVorschlaege(ds.find((d) => d.id === "dok-2"), { kaesten: [], dossiers: ds });
    expect(v.vorschlaege).toEqual([expect.objectContaining({ art: "leistungsnachweis", dossierId: "dok-1" })]);
  });

  it("un papier reçu est « à vérifier » : la machine ne lit pas de signature sur un scan", () => {
    const d = lies([dok({ zustand: "zurück erhalten", rueckgabe: zurueck })]).dossiers[0];
    const p = pruefHinweise(d, { kaesten: [KASTEN_A] });
    expect(p.hinweise.map((h) => h.code)).toContain("papier_zu_sichten");
    expect(p.planGelesen).toBe(true);
  });

  it("P1 24.12 : un LN de plusieurs semaines cherche ses jours dans tous les Kästen du même chantier ; les jours se lisent en plages", () => {
    const lang = lies([dok({ zeitraum: { von: "2026-09-27", bis: "2026-10-03" } })]).dossiers[0];
    const zweite = { ...KASTEN_A, key: "04.10-10.10.26|0", tage: { 5: "2026-10-02", 6: "2026-10-03" } };
    expect(pruefHinweise(lang, { kaesten: [KASTEN_A, zweite] }).hinweise.map((h) => h.code)).not.toContain("zeitraum_abweichend");
    expect(pruefHinweise(lang, { kaesten: [KASTEN_A, { ...zweite, anr: "A-999" }] }).hinweise.map((h) => h.code)).toContain("zeitraum_abweichend");
    const d = (...details) => hinweisDetails({ code: "zeitraum_abweichend", details });
    expect(d("2026-10-02", "2026-10-03", "2026-10-06")).toBe(": 02.10.2026–03.10.2026, 06.10.2026");
    expect(d("2026-10-24", "2026-10-25", "2026-10-27", "2026-10-29", "2026-10-31")).toBe(": 24.10.2026–25.10.2026, 27.10.2026, 29.10.2026 … (5 Tage)");
    expect(hinweisDetails({ code: "pflicht_offen", details: ["A", "B"] })).toBe(": A, B"); expect(hinweisDetails({ code: "x", details: null })).toBe("");
  });

  it("une période qui sort des jours du plan, et un chantier que le plan ne connaît pas", () => {
    const hors = lies([dok({ zeitraum: { von: "2026-09-27", bis: "2026-10-03" } })]).dossiers[0];
    expect(pruefHinweise(hors, { kaesten: [KASTEN_A] }).hinweise.find((h) => h.code === "zeitraum_abweichend").details)
      .toEqual(["2026-10-02", "2026-10-03"]);
    const fremd = lies([dok({ baustelle: "99.99-99.99.99|9" })], {}, [KASTEN_A]).dossiers[0];
    expect(pruefHinweise(fremd, { kaesten: [KASTEN_A] }).hinweise.map((h) => h.code)).toContain("baustelle_unbekannt");
    // Sans plan, ces deux points ne sont pas rendus, et la lecture le dit.
    expect(pruefHinweise(fremd, { kaesten: null }).planGelesen).toBe(false);
  });

  it("la demande préparée nomme le dossier et le manque précis ; sans manque, pas de demande", () => {
    const d = lies([dok({ zustand: "zurück erhalten", rueckgabe: zurueck })]).dossiers[0];
    const a = anfrageEntwurf(d);
    expect(a.referenz).toMatchObject({ dossierId: "dok-1", anr: "A-104", nummer: "LN-0001", version: 1 });
    expect(a.manko.map((m) => m.code)).toContain("papier_zu_sichten");
    const angenommen = lies([dok({ entscheidungen: [{ art: D_ANGENOMMEN, am: "2026-09-30T10:00:00.000Z", von: "Muster Manager", version: 1 }] })]).dossiers[0];
    expect(anfrageEntwurf(angenommen)).toBe(null);
  });
});

// ============================================================
//  §10 et §11 — LES GESTES ET LEURS DROITS.
// ============================================================
describe("§11 · les droits viennent de la matrice des portes", () => {

  it("le domaine nommé est celui que les deux portes jugent", () => {
    expect(POSTFACH_BEREICH).toBe(DOKUMENTE_BEREICH);
    expect(POSTFACH_BEREICH).toBe(LN_POSTFACH_BEREICH);
  });

  it("le LN-Management voit et écrit ; un profil sans le domaine voit et ne range pas, avec son motif", () => {
    const lnb = postfachRechte("lnb");
    expect(lnb.sehen.darf).toBe(true);
    expect(lnb.zuordnen).toMatchObject({ darf: true, grund: null });
    const stat = postfachRechte("statistiker");
    expect(stat.sehen.darf).toBe(true);
    expect(stat.zuordnen).toMatchObject({ darf: false, grund: "Ordnen darf nur, wer die Dokumente dieses Postfachs schreiben darf." });
    expect(postfachRechte("").sehen.darf).toBe(false);
  });

  it("accepter n'est pas encore contrôlé à part : la ligne le DIT au lieu de le simuler", () => {
    const r = postfachRechte("lnb");
    expect(r.annehmen.getrennt).toBe(false);
    expect(r.zuordnen.getrennt).toBe(true);
  });

  it("la surcharge des Stammdaten retire le droit comme elle le retire à la porte", () => {
    expect(postfachRechte("lnb", { dateien: ["master", "chefin"] }).zuordnen.darf).toBe(false);
  });
});

describe("§10 · l'archivage est une proposition, jamais un effacement", () => {
  const accepted = dok({ zustand: "zurück erhalten", rueckgabe: zurueck,
    entscheidungen: [{ art: D_ANGENOMMEN, am: "2026-09-30T10:00:00.000Z", von: "Muster Manager", version: 1 }] });
  const d = lies([accepted]).dossiers[0];
  const zu = (kw) => ({ kw, am: "2026-10-05T00:00:00.000Z", wiedereroeffnetAm: null });

  it("accepté, semaines closes, file vide : proposé", () => {
    expect(archivVorschlag(d, { aufgaben: [], kwAbschluesse: [zu("2026-KW39"), zu("2026-KW40")] }))
      .toEqual({ vorgeschlagen: true, gruende: [] });
  });

  it("une semaine encore ouverte ou une tâche pendante empêche, et chaque motif est nommé", () => {
    const r = archivVorschlag(d, { aufgaben: [{ ref: { art: "dossier", id: "dok-1" } }], kwAbschluesse: [zu("2026-KW39")] });
    expect(r.vorgeschlagen).toBe(false);
    expect(r.gruende.map((g) => g.code).sort()).toEqual(["aufgabe_offen", "woche_offen"]);
  });

  it("la file ou les clôtures non lues : la proposition est « nicht gemessen »", () => {
    expect(archivVorschlag(d, { aufgaben: null, kwAbschluesse: [] }).vorgeschlagen).toBe(null);
  });

  it("un dossier non accepté n'est jamais proposé", () => {
    const r = archivVorschlag(lies([dok()]).dossiers[0], { aufgaben: [], kwAbschluesse: [zu("2026-KW39"), zu("2026-KW40")] });
    expect(r.gruende.map((g) => g.code)).toContain("nicht_angenommen");
  });
});

// ============================================================
//  §12 — LA PASSERELLE CLASSIQUE ET SA TABLE.
// ============================================================
describe("§12 · la table de correspondance lit, elle ne crée rien", () => {
  const KL = {
    "27.09-03.10.26|0|0": { st: "whatsapp", ts: "2026-09-28T08:00:00.000Z", fileId: "f-muster-1", fname: "ln.pdf" },
    "27.09-03.10.26|0|1": { st: "geprueft", ts: "2026-09-29T08:00:00.000Z", fileId: "f-muster-1", fname: "ln.pdf", wer: "Muster Manager" },
    "27.09-03.10.26|1|0": { st: "excel", ts: "2026-09-28T08:00:00.000Z", fileId: "f-muster-2", fname: "b.pdf" },
  };

  it("deux entrées du même fichier sont UN dossier à deux clés ; aucune acceptation n'est inventée", () => {
    const l = lies([], KL);
    const kl = l.dossiers.filter((d) => d.herkunft === "klassisch");
    expect(kl).toHaveLength(2);
    const a = kl.find((d) => d.baustelleKey === KASTEN_A.key);
    expect(a.klassischSchluessel).toHaveLength(2);
    for (const d of kl) expect(d.kontrolle.stand).not.toBe("angenommen");
  });

  it("la même pièce au document : eindeutig ; aucune : sans contrepartie, et rien n'est créé", () => {
    const doc = dok({ id: "dok-k", wurzel: "dok-k", zustand: "zurück erhalten", rueckgabe: { ...zurueck, dateiId: "f-muster-1" } });
    const l = lies([doc], KL);
    const t = uebergangsTabelle(l);
    const a = t.zeilen.find((z) => z.dateien.includes("f-muster-1"));
    expect(a).toMatchObject({ stand: UEBERGANG.EINDEUTIG, dokumentId: "dok-k" });
    const b = t.zeilen.find((z) => z.dateien.includes("f-muster-2"));
    expect(b.stand).toBe(UEBERGANG.OHNE_GEGENSTUECK);
    expect(t.abgleich).toMatchObject({ eintraege: 2, schluessel: 3, eindeutig: 1, ohneGegenstueck: 1, abloesbar: false });
    // La lecture n'a ajouté aucun document.
    expect(l.dossiers.filter((d) => d.herkunft === "dokument")).toHaveLength(1);
  });

  it("deux documents qui couvrent les mêmes jours du même chantier : ambigu, à trancher par un humain", () => {
    const l = lies([dok({ id: "dok-m1", wurzel: "dok-m1" }), dok({ id: "dok-m2", wurzel: "dok-m2" })], KL);
    const a = uebergangsTabelle(l).zeilen.find((z) => z.dateien.includes("f-muster-1"));
    expect(a).toMatchObject({ stand: UEBERGANG.MEHRDEUTIG, dokumentId: null });
    expect(a.kandidaten.sort()).toEqual(["dok-m1", "dok-m2"]);
  });

  it("sans flux classique lu, la table est `null`", () => {
    expect(uebergangsTabelle(lies([], null))).toBe(null);
  });
});

describe("Le sigle KW et l'écriture de la semaine ne divergent pas", () => {
  it("kwVonIso et la couche parlent de la même semaine", () => {
    expect(kwVonIso("2026-09-28").schluessel).toBe("2026-KW40");
  });
});
