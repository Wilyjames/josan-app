// ============================================================
//  K3 · 01.10.2026 : PROPOSER SANS INVENTER, AGIR SUR ACCORD HUMAIN.
//  (Concept Datencenter v3 §10 ; mission K3, livrables ② et ⑤ ; décision 55.)
//
//  CE QUE CE BANC TIENT :
//   · les indices sont NOMMÉS (clause 19, Schicht du jour, personne lue sur la
//     pièce, pièce semblable), jamais un score ; un objet déjà rattaché ou une
//     proposition déjà écartée ne reviennent pas ; une correction se DIT ;
//   · CHAÎNE : le passage pose les propositions par la VRAIE porte
//     `zeigerSetzen` (`herkunft: "vorschlag"`), la file de confirmation sonne
//     une fois, une proposition ne couvre rien tant qu'elle n'est pas
//     confirmée (`zeigerBeweisend`), le rejeu ne fait sonner personne une
//     seconde fois, écarter exige un motif et l'écartée ne revient pas ;
//   · le plan d'action demande UN OUI PAR ÉTAPE, refuse une porte hors liste,
//     relit sa précondition, exige le motif d'une clôture, et finit par un
//     recalcul ; aucun envoi externe, aucune signature.
//
//  UN BANC N'EST PAS UN NAVIGATEUR. DONNÉES INVENTÉES : « … Muster ».
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sSet } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { vorschlaegeFuer, INDIZ, VORSCHLAEGE_AKTIV } from "../../../lib/dokument/vorschlaege.js";
import { zeigerBeweisend, normRegisterDokument } from "../../../lib/dokument/register.js";
import { planFuerVorschlag, planFuerAuffaelligkeit, wiedervorlage, ERLAUBTE_TORE, TOR } from "../../../lib/dokument/aktionsplan.js";
import { vorschlaegeErzeugen } from "../vorschlagLauf.js";
import { planAusfuehren, PLAN_STAND } from "../planAusfuehrung.js";
import { registerRepository, VORSCHLAG_GLOCKE, ZEIGER_GLOCKE } from "../registerRepository.js";
import { notificationsRepository } from "../../notifications/repository.js";

const KAESTEN = [{ key: "28.09-04.10.26|0", anr: "A-MUSTER-40", tage: { 0: "2026-09-28", 1: "2026-09-29", 2: "2026-09-30" } },
  { key: "28.09-04.10.26|1", anr: "A-MUSTER-41", tage: { 0: "2026-09-28" } }];
const PERSONEN = [{ id: "m-a", name: "Anna Muster" }];
const scan = (over = {}) => ({ wurzel: "dr:q:scan-1", name: "LN A-MUSTER-40.pdf", kategorie: "ln", geloescht: false,
  dateien: [{ dateiId: "f-scan" }], zeiger: [], eingangAm: "2026-09-29T08:00:00Z", leistung: null, anzeige: { wer: "Bernd Muster" }, ...over });

beforeEach(async () => {
  setDemo(true);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  setVerlaufAkteur(null);
  const reste = await notificationsRepository.meldungenVomTyp([VORSCHLAG_GLOCKE, ZEIGER_GLOCKE]);
  await notificationsRepository.zurueckziehenAlle(reste.map((m) => m.id));
});

describe("UNITÉ · des indices nommés, jamais un score", () => {
  it("décision 55 : les propositions sont allumées", () => { expect(VORSCHLAEGE_AKTIV).toBe(true); });

  it("clause 19 : l'A-Nummer lue sur la pièce, dans les jours du Kasten", () => {
    const v = vorschlaegeFuer([scan()], { kaesten: KAESTEN });
    expect(v).toEqual([{ wurzel: "dr:q:scan-1", ziel: { art: "kasten", id: KAESTEN[0].key }, rolle: "decktSchichten",
      indizien: [expect.objectContaining({ art: INDIZ.KLAUSEL19, werte: { anr: "A-MUSTER-40", tage: ["2026-09-29"], gelesenIn: "name" } })] }]);
    expect(v[0]).not.toHaveProperty("score");
    // La même A-Nummer HORS des jours du Kasten ne propose rien.
    expect(vorschlaegeFuer([scan({ eingangAm: "2026-10-20T08:00:00Z" })], { kaesten: KAESTEN })).toEqual([]);
  });

  it("la Schicht du jour : la personne qui dépose, sur un seul Kasten ce jour-là", () => {
    const v = vorschlaegeFuer([scan({ name: "foto.jpg" })], { kaesten: KAESTEN,
      einsaetze: [{ name: "Bernd Muster", tag: "2026-09-29", baustelleKey: KAESTEN[0].key }] });
    expect(v.map((x) => x.indizien.map((i) => i.art))).toEqual([[INDIZ.SCHICHT_DES_TAGES]]);
    const zwei = vorschlaegeFuer([scan({ name: "foto.jpg" })], { kaesten: KAESTEN, einsaetze: [
      { name: "Bernd Muster", tag: "2026-09-29", baustelleKey: KAESTEN[0].key },
      { name: "Bernd Muster", tag: "2026-09-29", baustelleKey: KAESTEN[1].key }] });
    expect(zwei, "deux Kästen le même jour : on ne devine pas").toEqual([]);
  });

  it("la personne lue sur la pièce, par son nom complet dans le texte", () => {
    const v = vorschlaegeFuer([scan({ name: "x.pdf" })], { personen: PERSONEN, textVon: () => "Untersuchung von Anna Muster, Sehtest G25" });
    expect(v.map((x) => [x.ziel, x.indizien[0].art])).toEqual([[{ art: "person", id: "m-a" }, INDIZ.PERSON_AUF_STUECK]]);
  });

  it("une pièce semblable prête son rattachement CONFIRMÉ, et le dit", () => {
    const alt = scan({ wurzel: "dr:q:alt", name: "x.pdf", anzeige: { lieferant: "Tankstelle Muster", betragCt: 6120, datum: "2026-09-29" },
      zeiger: [{ ziel: { art: "kasten", id: KAESTEN[1].key }, rolle: "betrifft", bestaetigt: true, geschlossenAm: null }] });
    const neu = scan({ name: "y.pdf", anzeige: { lieferant: "tankstelle muster", betragCt: 6120, datum: "2026-09-29" } });
    const v = vorschlaegeFuer([neu, alt], { nurWurzeln: ["dr:q:scan-1"] });
    expect(v.map((x) => [x.ziel.id, x.indizien[0].art])).toEqual([[KAESTEN[1].key, INDIZ.AEHNLICHES_STUECK]]);
  });

  it("déjà rattachée : rien ; déjà écartée : ne revient pas ; une correction se DIT", () => {
    const deja = vorschlaegeFuer([scan()], { kaesten: KAESTEN,
      zeiger: [{ wurzel: "dr:q:scan-1", ziel: { art: "kasten", id: KAESTEN[0].key }, rolle: "decktSchichten", herkunft: "hand", geschlossenAm: null }] });
    expect(deja).toEqual([]);
    const verworfen = vorschlaegeFuer([scan()], { kaesten: KAESTEN,
      zeiger: [{ wurzel: "dr:q:scan-1", ziel: { art: "kasten", id: KAESTEN[0].key }, rolle: "decktSchichten", herkunft: "vorschlag",
        geschlossenAm: "2026-09-30T08:00:00Z", grund: "falscher Kasten" }] });
    expect(verworfen, "une proposition écartée est revenue").toEqual([]);
    const korr = vorschlaegeFuer([scan({ wurzel: "dr:q:scan-2" })], { kaesten: KAESTEN, zeiger: [
      { wurzel: "dr:q:scan-1", ziel: { art: "kasten", id: KAESTEN[0].key }, rolle: "decktSchichten", herkunft: "vorschlag", geschlossenAm: "2026-09-30T08:00:00Z", grund: "falscher Kasten" },
      { wurzel: "dr:q:scan-1", ziel: { art: "kasten", id: KAESTEN[1].key }, rolle: "decktSchichten", herkunft: "hand", geschlossenAm: null }] });
    const k = korr[0].indizien.find((i) => i.art === INDIZ.KORREKTUR);
    expect(k.werte).toEqual({ ersetztDurch: [`kasten:${KAESTEN[1].key}`], gruende: ["falscher Kasten"] });
  });
});

describe("CHAÎNE · le passage nourrit la file de confirmation, et une proposition ne prouve rien", () => {
  const WEEKS = [{ tag: "28.09-04.10.26", monday: "2026-09-28T00:00:00.000Z", blocks: [
    { titles: ["Baustelle Muster", "", "", "", "", "", ""], days: [{ uhrzeit: "22:00 - 06:00", kunde: "K", anr: "A-MUSTER-40" }, {}, {}, {}, {}, {}, {}], pers: [], mat: [] },
  ] }];
  const fiche = () => registerRepository.ablegen(normRegisterDokument({ wurzel: "dr:q:scan-1", kategorie: "ln", name: "LN A-MUSTER-40.pdf",
    versionen: [{ versionId: "dr:q:scan-1#v1", eingangAm: "2026-09-28T08:00:00Z", dateien: [{ dateiId: "f-scan", rolle: "original" }] }],
    herkunft: { modul: "ln", quelleIds: ["scan-1"] } }), { von: "Verwaltung Muster", jetzt: "2026-10-01T06:00:00Z" });

  it("la proposition entre NON confirmée, sonne une fois, porte ses indices, et ne couvre rien", async () => {
    await fiche();
    const a = await vorschlaegeErzeugen({ weeks: WEEKS, von: "Verwaltung Muster", jetzt: "2026-10-01T06:01:00Z" });
    expect(a.gesetzt).toBe(1);
    const [z] = await registerRepository.zeiger("dr:q:scan-1");
    expect(z.herkunft).toBe("vorschlag");
    expect(z.bestaetigt).toBe(false);
    expect(zeigerBeweisend(z), "une proposition compte comme une preuve").toBe(false);
    expect(z.indizien.map((i) => i.art)).toEqual([INDIZ.KLAUSEL19]);
    let glocken = await notificationsRepository.meldungenVomTyp([VORSCHLAG_GLOCKE]);
    expect(glocken.length).toBe(1);
    // Rejouer : rien de neuf, personne ne sonne une seconde fois.
    const b = await vorschlaegeErzeugen({ weeks: WEEKS, von: "Verwaltung Muster" });
    expect(b.gesetzt).toBe(0);
    glocken = await notificationsRepository.meldungenVomTyp([VORSCHLAG_GLOCKE]);
    expect(glocken.length).toBe(1);
    expect((await verlaufListe("dateien")).filter((s) => s.aktion === "dokumentregister_vorschlaege").length).toBe(1);
  });

  it("écarter exige un motif ; l'écartée ne revient pas au passage suivant", async () => {
    await fiche();
    await vorschlaegeErzeugen({ weeks: WEEKS });
    const [z] = await registerRepository.zeiger("dr:q:scan-1");
    expect((await registerRepository.vorschlagVerwerfen(z.id, { von: "Verwaltung Muster" })).refus.code).toBe("ohne_grund");
    await registerRepository.vorschlagVerwerfen(z.id, { von: "Verwaltung Muster", grund: "falscher Kasten" });
    const c = await vorschlaegeErzeugen({ weeks: WEEKS });
    expect(c.gesetzt, "la proposition écartée est revenue").toBe(0);
    expect((await notificationsRepository.meldungenVomTyp([VORSCHLAG_GLOCKE])).length, "la question tranchée sonne encore").toBe(0);
  });

  it("le plan demande UN OUI PAR ÉTAPE, relit sa précondition et finit par un recalcul", async () => {
    await fiche();
    await vorschlaegeErzeugen({ weeks: WEEKS });
    const [z] = await registerRepository.zeiger("dr:q:scan-1");
    const p = planFuerVorschlag(z);
    expect(p.schritte.map((s) => s.tor)).toEqual([TOR.VORSCHLAG_BESTAETIGEN, TOR.NEU_BERECHNEN]);
    expect(p.schritte[0]).toMatchObject({ umkehrbar: true, rueckweg: "zeigerSchliessen" });
    // Aucun oui : rien ne bouge.
    expect((await planAusfuehren(p, {})).stand).toBe(PLAN_STAND.WARTET);
    // Un seul oui, celui de la première étape : la chaîne s'arrête avant le recalcul.
    const halb = await planAusfuehren(p, { bestaetigt: [p.schritte[0].id], von: "Verwaltung Muster" });
    expect(halb.stand).toBe(PLAN_STAND.WARTET);
    expect(halb.beiSchritt).toBe(p.schritte[1].id);
    expect((await registerRepository.zeiger("dr:q:scan-1"))[0].bestaetigt).toBe(true);
    // Rejoué : la précondition est RELUE, le Zeiger est déjà confirmé.
    const nochmal = await planAusfuehren(p, { bestaetigt: p.schritte.map((s) => s.id), von: "Verwaltung Muster" });
    expect(nochmal.stand).toBe(PLAN_STAND.VORBEDINGUNG);
  });

  it("le recalcul est mesuré quand l'appelant le fournit, et dit qu'il ne l'est pas sinon", async () => {
    await fiche();
    await vorschlaegeErzeugen({ weeks: WEEKS });
    const [z] = await registerRepository.zeiger("dr:q:scan-1");
    const p = planFuerVorschlag(z);
    const r = await planAusfuehren(p, { bestaetigt: p.schritte.map((s) => s.id), von: "Verwaltung Muster", neuBerechnen: async () => "gedeckt" });
    expect(r.stand).toBe(PLAN_STAND.FERTIG);
    expect(r.erledigt[1]).toMatchObject({ gemessen: true, ergebnis: "gedeckt" });
  });
});

describe("UNITÉ · un plan ne sort pas de la maison, et un report revient à sa date ou sur un fait nouveau", () => {
  it("la liste des portes est fermée : aucun envoi externe, aucune signature", () => {
    expect([...ERLAUBTE_TORE].sort()).toEqual(["neuBerechnen", "unterlageAnfordern", "vorschlagBestaetigen", "zeigerSchliessen", "zeigerSetzen"]);
  });
  it("une porte hors liste est refusée par son nom", async () => {
    setDemo(true);
    const r = await planAusfuehren({ id: "x", schritte: [{ id: "x#1", tor: "dokumentSenden", args: {} }] }, { bestaetigt: ["x#1"] });
    expect(r.stand).toBe(PLAN_STAND.TOR_NICHT_ERLAUBT);
  });
  it("clore un Zeiger : le plan n'invente pas le motif, l'exécution le refuse sans lui", async () => {
    setDemo(true);
    await sSet("state:dokumentregister", []);
    const p = planFuerAuffaelligkeit({ id: "zeiger_ohne_ziel:w>person:x", art: "zeiger_ohne_ziel", wurzeln: ["w"], werte: { ziel: { art: "person", id: "x" } } });
    expect(p.schritte[0].args.grund).toBe(null);
    expect((await planAusfuehren(p, { bestaetigt: p.schritte.map((s) => s.id) })).stand).toBe(PLAN_STAND.GRUND_FEHLT);
  });
  it("un report revient à sa date, ou quand le fait a changé, et pas avant", () => {
    expect(wiedervorlage({ bis: "2026-10-10", fakt: "a" }, { heute: "2026-10-05", faktJetzt: "a" }).zurueck).toBe(false);
    expect(wiedervorlage({ bis: "2026-10-10", fakt: "a" }, { heute: "2026-10-10", faktJetzt: "a" })).toEqual({ zurueck: true, grund: "datum" });
    expect(wiedervorlage({ bis: "2026-10-10", fakt: "a" }, { heute: "2026-10-05", faktJetzt: "b" })).toEqual({ zurueck: true, grund: "neuer_fakt" });
  });
});
