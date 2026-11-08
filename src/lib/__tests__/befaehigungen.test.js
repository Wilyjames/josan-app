// ============================================================
//  DOKUMENTE & BEFÄHIGUNGEN (27.10.2026) — le plan de la reprise et les vues
//  que lisent le Fuhrpark et la planification (lib/befaehigungen.js).
//   ① le permis devient un document du type Führerschein, contrôle compris ;
//   ② une attestation libre devient un document d'un type à son nom (ou du
//     type existant du même nom), son fichier passe à la Personalakte ;
//   ③ idempotent : un second passage ne change rien ;
//   ④ conflit même personne + même type : l'échéance la plus récente gagne,
//     les deux cas au journal ;
//   ⑤ la carte du Fuhrpark se lit au lieu, l'ancienne fiche en repli ;
//   ⑥ la liste des alertes : pas de doublon, la valeur du lieu fait foi ;
//   ⑦ l'écriture de `state:qualis` ne reçoit jamais une entrée du lieu et ne
//     perd jamais une entrée reprise.
// ============================================================
import { describe, it, expect } from "vitest";
import { zusammenfuehren, fuehrerscheineSicht, nachweisSicht, qualisZumSchreiben, nachweisSchluessel,
  FS_TYP_ID, FS_DOK_PRAEFIX, Q_DOK_PRAEFIX } from "../befaehigungen.js";
import { fuehrerscheinStatus } from "../../modules/fuhrpark/logic.js";
import { expiredCerts } from "../../modules/einsatzsteuerung/logic.js";

const AM = "2026-10-27T05:00:00.000Z";
const V0 = () => ({
  dokumentTypen: [
    { id: "t-bahnarzt", name: "Bahnarzt-Untersuchung", kategorie: "medizinisch", pflicht: false, warnungTage: [30, 7] },
    { id: "t-sakra", name: "Prüfungsschein 150 SA Sakra", kategorie: "pruefung", pflicht: true, warnungTage: [30, 7] },
  ],
  maDokumente: [
    { id: "d1", mitarbeiterId: "m2", typId: "t-sakra", ablaufAm: "2027-01-31", pruefung: { status: "geprueft", wer: "V", am: "2026-01-01" } },
  ],
  schulungen: [{ id: "s1" }],
});
const FP = () => ({ fahrzeuge: [{ id: "f1" }], fuehrerscheine: {
  m1: { nummer: "B072", klasse: "BE", gueltigBis: "2028-05-01", geprueftAm: "2026-03-01", geprueftVon: "Fuhrpark", privatAuto: true },
  m3: { nummer: "", klasse: "B", gueltigBis: null },
} });
const Q = () => [
  { id: "q1", maId: "m1", name: "Medizinische Eignung", ablauf: "2026-11-15", fileId: "f-q1", fname: "eignung.pdf", von: "Disposition" },
  { id: "q2", maId: "m2", name: "prüfungsschein 150 SA  sakra", ablauf: "2027-06-30" },
  { id: "q3", maId: "m2", name: "Prüfungsschein 150 SA Sakra", ablauf: "2026-12-01" },
  { id: "q4", maId: "m3", name: "fit", ablauf: "" },
  { id: "q5", maId: "m3", name: "alt", ablauf: "2020-01-01", deletedAt: "2026-01-01" },
];

describe("Befähigungen · ① ② la reprise", () => {
  const r = zusammenfuehren({ verwaltung: V0(), personalakte: { dokumente: {}, medizinischZugriffe: [] }, fuhrpark: FP(), qualis: Q(), am: AM });
  const dok = (id) => r.verwaltung.maDokumente.find((d) => d.id === id);

  it("le permis : type Führerschein (60/30/7), échéance, contrôle, champs propres", () => {
    const t = r.verwaltung.dokumentTypen.find((x) => x.id === FS_TYP_ID);
    expect(t).toMatchObject({ name: "Führerschein", kategorie: "schein", pflicht: false, warnungTage: [60, 30, 7] });
    expect(dok(FS_DOK_PRAEFIX + "m1")).toMatchObject({ mitarbeiterId: "m1", typId: FS_TYP_ID, ablaufAm: "2028-05-01",
      fuehrerschein: { nummer: "B072", klasse: "BE", privatAuto: true },
      pruefung: { status: "geprueft", wer: "Fuhrpark", am: "2026-03-01" }, quelle: { art: "fuhrpark", id: "m1" }, createdAt: AM });
    expect(dok(FS_DOK_PRAEFIX + "m3")).toMatchObject({ ablaufAm: null, pruefung: { status: "unklar" } });
  });

  it("une attestation libre : type à son nom (ausNachweis, sonstiges, sans obligation), contrôle « unklar », fichier à la Personalakte", () => {
    const t = r.verwaltung.dokumentTypen.find((x) => x.name === "Medizinische Eignung");
    expect(t).toMatchObject({ id: "typ-nachweis-medizinische-eignung", kategorie: "sonstiges", pflicht: false,
      voraussetzungFuerFunktionen: [], ausNachweis: true });
    expect(dok(Q_DOK_PRAEFIX + "q1")).toMatchObject({ mitarbeiterId: "m1", typId: t.id, ablaufAm: "2026-11-15",
      pruefung: { status: "unklar" }, quelle: { art: "qualis", id: "q1", von: "Disposition" } });
    expect(r.personalakte.dokumente[Q_DOK_PRAEFIX + "q1"]).toEqual({ dateiId: "f-q1", fname: "eignung.pdf", notiz: null });
    expect(dok(Q_DOK_PRAEFIX + "q4")).toMatchObject({ ablaufAm: null });
    expect(dok(Q_DOK_PRAEFIX + "q5")).toBeUndefined();          // archivée : non reprise
  });

  it("le reste des blocs ne bouge pas", () => {
    expect(r.verwaltung.schulungen).toEqual([{ id: "s1" }]);
    expect(r.personalakte.medizinischZugriffe).toEqual([]);
    expect(r.n).toMatchObject({ fuehrerscheine: 2, nachweise: 4, typen_neu: 3, dateien: 1 });
  });

  it("④ même personne + même type (nom normalisé) : la plus récente gagne, la plus ancienne est écartée, au journal", () => {
    expect(nachweisSchluessel("prüfungsschein 150 SA  sakra")).toBe(nachweisSchluessel("Prüfungsschein 150 SA Sakra"));
    // q2 (2027-06-30) > d1 (2027-01-31) : d1 prend la date, son contrôle tombe
    expect(dok("d1")).toMatchObject({ ablaufAm: "2027-06-30", befaehigungUebernahme: { ablaufVorher: "2027-01-31" } });
    expect(dok("d1").pruefung).toBeUndefined();
    // q3 (2026-12-01) < 2027-06-30 : écartée
    expect(dok(Q_DOK_PRAEFIX + "q2")).toBeUndefined();
    expect(dok(Q_DOK_PRAEFIX + "q3")).toBeUndefined();
    expect(r.journal.filter((z) => z.art.startsWith("konflikt")).map((z) => [z.art, z.quelle.id]))
      .toEqual([["konflikt_neuer", "q2"], ["konflikt_aelter", "q3"]]);
    expect(r.n).toMatchObject({ konflikt_neuer: 1, konflikt_aelter: 1, neu: 4 });
  });

  it("③ un second passage ne change rien", () => {
    const r2 = zusammenfuehren({ verwaltung: r.verwaltung, personalakte: r.personalakte, fuhrpark: FP(),
      qualis: Q().filter((q) => !["q2", "q3"].includes(q.id)), am: AM });
    expect(r2.verwaltung).toBe(null);
    expect(r2.personalakte).toBe(null);
    expect(r2.n).toMatchObject({ neu: 0, schon_da: 4, typen_neu: 0 });
  });

  it("rien à reprendre : rien à écrire", () => {
    const r0 = zusammenfuehren({ verwaltung: V0(), personalakte: {}, fuhrpark: { fuehrerscheine: {} }, qualis: [] });
    expect([r0.verwaltung, r0.personalakte, r0.journal]).toEqual([null, null, []]);
  });
});

describe("Befähigungen · ⑤ la carte du Fuhrpark", () => {
  const r = zusammenfuehren({ verwaltung: V0(), personalakte: {}, fuhrpark: FP(), qualis: [], am: AM });
  it("la fiche se lit au lieu, à la forme d'hier, et le statut est le même", () => {
    const alt = FP().fuehrerscheine;
    const sicht = fuehrerscheineSicht({}, r.verwaltung);
    expect(sicht.m1).toMatchObject({ nummer: "B072", klasse: "BE", gueltigBis: "2028-05-01", geprueftAm: "2026-03-01",
      geprueftVon: "Fuhrpark", privatAuto: true });
    const jetzt = new Date("2026-10-27T10:00:00Z");
    for (const id of ["m1", "m3"]) expect(fuehrerscheinStatus(sicht[id], jetzt)).toEqual(fuehrerscheinStatus(alt[id], jetzt));
  });
  it("le lieu fait foi ; l'ancienne fiche reste le repli ; un document effacé ne compte plus", () => {
    const v = structuredClone(r.verwaltung);
    v.maDokumente.find((d) => d.id === FS_DOK_PRAEFIX + "m1").ablaufAm = "2029-01-01";
    v.maDokumente.find((d) => d.id === FS_DOK_PRAEFIX + "m3").deletedAt = AM;
    const sicht = fuehrerscheineSicht({ m1: { gueltigBis: "2020-01-01" }, m9: { nummer: "X" } }, v);
    expect(sicht.m1.gueltigBis).toBe("2029-01-01");
    expect(sicht.m9).toEqual({ nummer: "X" });
    expect(sicht.m3).toBeUndefined();
  });
});

describe("Befähigungen · ⑥ ⑦ la liste des alertes et son écriture", () => {
  const r = zusammenfuehren({ verwaltung: V0(), personalakte: {}, fuhrpark: { fuehrerscheine: {} }, qualis: Q(), am: AM });
  const neu = { id: "q9", maId: "m4", name: "Sehtest", ablauf: "2026-11-01" };   // déposée par l'homme après la reprise
  const roh = [...Q(), neu];

  it("pas encore lu reste pas lu ; sans reprise, la liste est celle d'hier", () => {
    expect(nachweisSicht(null, r.verwaltung)).toBe(null);
    expect(nachweisSicht(roh, V0())).toBe(roh);
  });

  it("chaque attestation une fois : reprise → depuis le lieu, nouvelle → telle quelle", () => {
    const s = nachweisSicht(roh, r.verwaltung);
    expect(s.filter((q) => q.id === "q1")).toHaveLength(1);
    expect(s.find((q) => q.id === "q1")).toMatchObject({ maId: "m1", name: "Medizinische Eignung", ablauf: "2026-11-15", ausDokument: "dok-q-q1" });
    expect(s.find((q) => q.id === "q9")).toBe(neu);
    // q2/q3 ont été écartées par le conflit (non reprises) : elles restent libres, comme hier
    expect(s.filter((q) => ["q2", "q3"].includes(q.id) && !q.ausDokument)).toHaveLength(2);
    // la planification lit la même chose qu'hier pour une attestation reprise
    expect(expiredCerts(s, "", "2026-11-20", "m1", { nurId: true })).toEqual(["Medizinische Eignung"]);
  });

  it("une échéance changée au lieu fait foi ; un document effacé au lieu ne ressuscite pas l'entrée libre", () => {
    const v = structuredClone(r.verwaltung);
    v.maDokumente.find((d) => d.id === "dok-q-q1").ablaufAm = "2028-01-01";
    expect(nachweisSicht(roh, v).find((q) => q.id === "q1").ablauf).toBe("2028-01-01");
    v.maDokumente.find((d) => d.id === "dok-q-q1").deletedAt = AM;
    expect(nachweisSicht(roh, v).some((q) => q.id === "q1")).toBe(false);
  });

  it("⑦ écrire la vue : jamais une entrée du lieu, jamais une perte, l'ordre du magasin gardé", () => {
    const s = nachweisSicht(roh, r.verwaltung);
    const mehr = [...s, { id: "q10", maId: "m4", name: "Erste Hilfe", ablauf: "" }];
    const w = qualisZumSchreiben(mehr, roh);
    expect(w.some((q) => q.ausDokument)).toBe(false);
    expect(w.map((q) => q.id)).toEqual(["q1", "q2", "q3", "q4", "q5", "q9", "q10"]);
    // une entrée libre retirée par l'écran part ; une entrée reprise reste
    const ohne9 = qualisZumSchreiben(s.filter((q) => q.id !== "q9"), roh);
    expect(ohne9.map((q) => q.id)).toEqual(["q1", "q2", "q3", "q4", "q5"]);
    // une liste sans entrée du lieu passe telle quelle
    expect(qualisZumSchreiben(roh, roh)).toBe(roh);
  });
});
