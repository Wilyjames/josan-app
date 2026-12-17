// V2 · T-A · Préparation L6/L7 : dossier de décision (14.1), cycle de vie (14.2), trace d'opérations idempotente (16.3).
// Recettes : R17 (véhicule obtenu, lit échoue), R18 (coupure avant réponse : pas de second effet), R19/R60 (mandat 470, lit à
// 70 → 480), R56 (deux relances du même cas : deux tentatives, un dossier). Montants = Testdaten du ch. 09, fournis en entrée.
import { describe, it, expect } from "vitest";
import { berlinMinuten } from "../../kern/zeit.js";
import {
  dossierOeffnen, uebergang, varianteHinzufuegen, waehlen, mandatPruefen, operationPlanen, antwortEmpfangen,
  naechsterSchritt, ausfuehrungsStand, stornoPlanen, entscheidungsId, operationsSchluessel, UEBERGAENGE, PHASEN,
} from "../entscheidung.js";

const T16 = berlinMinuten("2026-12-14", "16:00");
const offen = (quellen = { wochenplan: "gelesen", fuhrpark: "gelesen", unterkunft: "gelesen" }) => dossierOeffnen({
  mandat: { objekt: "engagement:C", verantwortlich: "Projektmanager", ziel: "A und B halten, C annehmen", geschuetzt: ["engagement:A", "engagement:B"], kostenGrenze: 470 },
  ausgang: { stichtag: T16, versionen: { wochenplan: "v12" }, quellen },
});
const TESTDATEN = { quelle: "Testdaten (Kap. 09)" };

function bisAutorisiert() {
  let d = offen();
  d = varianteHinzufuegen(d, { name: "P1", hypothesen: ["E-A bestätigt", "V-L gemietet", "2. Bett"], kosten: { wert: 465, ...TESTDATEN } });
  d = waehlen(d, { varianteId: d.varianten[0].id, autor: "Geschäftsführung" }).dossier;
  d = uebergang(d, "autorisiert", { zeit: T16 + 12 }).dossier;
  return uebergang(d, "revalidierung", { zeit: T16 + 19 }).dossier;
}

describe("Identifiants stables et cycle de vie", () => {
  it("même mandat et même état de départ → même id de décision ; clé d'opération déterministe", () => {
    expect(offen().id).toBe(offen().id);
    expect(offen().id).toMatch(/^ent-[0-9a-f]{16}$/);
    expect(entscheidungsId({ objekt: "x", verantwortlich: "y", stichtag: 1 })).not.toBe(entscheidungsId({ objekt: "x", verantwortlich: "y", stichtag: 2 }));
    expect(operationsSchluessel("ent-1", "fuhrpark miete V-L")).toBe("v2:ent-1:fuhrpark_miete_V-L");
  });
  it("chaque phase a ses transitions ; une Übung s'abandonne sans effet", () => {
    expect(Object.keys(UEBERGAENGE).sort()).toEqual([...PHASEN].sort());
    const r = uebergang(offen(), "verworfen");
    expect(r.ok).toBe(true);
    expect(r.dossier.operationen).toEqual([]);
    expect(uebergang(offen(), "ausgefuehrt").ok).toBe(false);
  });
  it("on n'exécute pas avec une source non lue", () => {
    let d = offen({ wochenplan: "gelesen", lager: "nicht gelesen" });
    d = varianteHinzufuegen(d, { name: "P0" });
    d = waehlen(d, { varianteId: d.varianten[0].id, autor: "GF" }).dossier;
    d = uebergang(d, "autorisiert").dossier;
    d = uebergang(d, "revalidierung").dossier;
    const r = uebergang(d, "in_ausfuehrung");
    expect(r.ok).toBe(false);
    expect(r.fehler).toContain("lager");
  });
  it("une variante recalculée garde la précédente (parent) ; le coût absent est « nicht gemessen »", () => {
    let d = varianteHinzufuegen(offen(), { name: "P1" });
    d = varianteHinzufuegen(d, { name: "P1", parent: d.varianten[0].id });
    expect(d.varianten).toHaveLength(2);
    expect(d.varianten[0].kosten).toEqual({ wert: null, text: "nicht gemessen" });
  });
});

describe("Mandat (R19, R60)", () => {
  it("lit à 70 € au lieu de 55 € : P1 passe à 480, dépassement de 10 € sur un plafond de 470 → nouvel accord", () => {
    const d = bisAutorisiert();
    const p1 = 465 - 55 + 70;
    expect(p1).toBe(480);
    expect(mandatPruefen(d, p1)).toMatchObject({ zustand: "neue_freigabe", ueber: 10 });
    expect(mandatPruefen(d, 465).zustand).toBe("im_rahmen");
    expect(mandatPruefen(d, null).text).toBe("Betrag nicht gemessen");
  });
});

describe("Opérations : ordre, idempotence, reprise", () => {
  function geplant() {
    let d = uebergang(bisAutorisiert(), "in_ausfuehrung").dossier;
    d = operationPlanen(d, { schritt: "lit-c", modul: "unterkunft", geste: "aufgabe", art: "zustimmungspflichtig", extern: true }).dossier;
    d = operationPlanen(d, { schritt: "miete-vl", modul: "fuhrpark", geste: "aufgabe", art: "umkehrbar", extern: true }).dossier;
    d = operationPlanen(d, { schritt: "erinnerung", modul: "komm", geste: "autopilot:komm_1214", art: "vorbereitend" }).dossier;
    const lit = d.operationen.find((o) => o.schritt === "lit-c").id;
    d = operationPlanen(d, { schritt: "info-team-c", modul: "komm", geste: "autopilot:komm_1214", art: "umkehrbar", abhaengig: [lit] }).dossier;
    return d;
  }
  it("l'ordre prépare d'abord, l'accord ensuite ; un fournisseur externe passe par une demande humaine", () => {
    const d = geplant();
    expect(d.operationen.map((o) => o.schritt)).toEqual(["erinnerung", "info-team-c", "lit-c", "miete-vl"]);
    expect(d.operationen.find((o) => o.schritt === "miete-vl")).toMatchObject({ art: "zustimmungspflichtig", nurMensch: true });
  });
  it("paie refusée ; geld et Lexoffice jamais automatiques", () => {
    const d = geplant();
    expect(operationPlanen(d, { schritt: "x", modul: "lohn", geste: "autopilot:lohn_1214" }).ok).toBe(false);
    const g = operationPlanen(d, { schritt: "beleg", modul: "kraftstoff", geste: "autopilot:geld_1214", art: "umkehrbar" }).dossier;
    expect(g.operationen.find((o) => o.schritt === "beleg")).toMatchObject({ nurMensch: true, art: "zustimmungspflichtig" });
    expect(naechsterSchritt(g, g.operationen.find((o) => o.schritt === "beleg").id)).toBe("mensch");
  });
  it("planifier deux fois la même étape ne crée pas deux opérations", () => {
    const d = geplant();
    expect(operationPlanen(d, { schritt: "lit-c", modul: "unterkunft", geste: "aufgabe" }).dossier.operationen).toHaveLength(4);
  });
  it("R18 : une réponse reçue deux fois ne produit pas deux effets ; sans réponse on vérifie avant de renvoyer", () => {
    let d = geplant();
    const o = d.operationen.find((x) => x.schritt === "erinnerung");
    d = antwortEmpfangen(d, { schluessel: o.schluessel, status: "gesendet", antwortId: "r-1" }).dossier;
    d = antwortEmpfangen(d, { schluessel: o.schluessel, status: "ohne_antwort" }).dossier;
    expect(naechsterSchritt(d, o.id)).toBe("erst_pruefen");
    const r1 = antwortEmpfangen(d, { schluessel: o.schluessel, status: "bestaetigt", antwortId: "r-2" });
    const r2 = antwortEmpfangen(r1.dossier, { schluessel: o.schluessel, status: "bestaetigt", antwortId: "r-2" });
    expect(r1.neu).toBe(true);
    expect(r2.neu).toBe(false);
    expect(r2.dossier).toBe(r1.dossier);
    expect(r2.dossier.operationen.find((x) => x.id === o.id).antworten.filter((a) => a.status === "bestaetigt")).toHaveLength(1);
  });
  it("R56 : deux relances du même cas → deux tentatives attestées, une opération, zéro clôture", () => {
    let d = geplant();
    const o = d.operationen.find((x) => x.schritt === "erinnerung");
    d = antwortEmpfangen(d, { schluessel: o.schluessel, status: "gesendet", antwortId: "a" }).dossier;
    d = antwortEmpfangen(d, { schluessel: o.schluessel, status: "gesendet", antwortId: "b" }).dossier;
    const op = d.operationen.find((x) => x.id === o.id);
    expect(op.versuche).toBe(2);
    expect(d.operationen.filter((x) => x.schritt === "erinnerung")).toHaveLength(1);
    expect(op.status).not.toBe("bestaetigt");
  });
  it("R17 : véhicule obtenu, lit échoue → dossier partiel, véhicule conservé, suite dépendante suspendue, aucune double location", () => {
    let d = geplant();
    const s = (n) => d.operationen.find((x) => x.schritt === n);
    d = antwortEmpfangen(d, { schluessel: s("erinnerung").schluessel, status: "bestaetigt", antwortId: "e" }).dossier;
    d = antwortEmpfangen(d, { schluessel: s("miete-vl").schluessel, status: "bestaetigt", antwortId: "m" }).dossier;
    d = antwortEmpfangen(d, { schluessel: s("lit-c").schluessel, status: "abgelehnt", antwortId: "l" }).dossier;
    const st = ausfuehrungsStand(d);
    expect(st.phase).toBe("teilweise");
    expect(st.erfolgreich).toContain(s("miete-vl").id);
    expect(st.ausgesetzt).toEqual([s("info-team-c").id]);
    expect(naechsterSchritt(d, s("miete-vl").id)).toBe("nichts");
    expect(antwortEmpfangen(d, { schluessel: s("miete-vl").schluessel, status: "bestaetigt", antwortId: "m" }).neu).toBe(false);
    expect(uebergang(d, "teilweise").ok).toBe(true);
  });
  it("une annulation est une nouvelle opération documentée, dépendante de l'originale, frais « nicht gemessen »", () => {
    const d = geplant();
    const m = d.operationen.find((x) => x.schritt === "miete-vl");
    const r = stornoPlanen(d, m.id, { bleibt: "Stornogebühr möglich" });
    const st = r.dossier.operationen.find((x) => x.schritt === "storno:miete-vl");
    expect(st).toMatchObject({ storniert: m.id, abhaengig: [m.id], kosten: "nicht gemessen", art: "zustimmungspflichtig" });
  });
});
