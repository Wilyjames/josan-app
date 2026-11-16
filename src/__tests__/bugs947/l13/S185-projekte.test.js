// ============================================================
//  BUGS-947 · L13 — LE LOT `projekte` : CINQ CHIFFRES ET UN DOUBLON.
//
//  S185-2 (MED) · une quantite de ZERO comptait pour UNE dans le PDF client,
//    et « 1,5 » (ce que l'import produit) valait 1.
//  S185-3 (MED) · un Soll de « 8,5 » ne faisait ni une branche ni l'autre :
//    aucun Nachtrag ne sortait pour les heures au-dela du convenu.
//  S185-7 / S186-6 (MED) · le dedoublonnage du double clic etait PERMANENT :
//    un second projet au meme titre, Projekt-Nr vide, meme Kunde, ne se
//    creait pas — et l'ecran annoncait quand meme « Projekt angelegt ».
//  S186-7 (MED) · meme chose pour un second Nachtrag voulu.
//  S185-5 (LOW) · l'age d'un Entwurf se comptait en jours UTC.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sSet } from "../../../lib/storage.js";
import { zahlAusDe } from "../../../lib/format.js";
import { nachtragKandidaten, PROJEKTE_KEY,
  NACHTRAG_KEY } from "../../../modules/projekte/logic.js";
import { nachtragUebersicht } from "../../../modules/projekte/nachtrag.js";
import { projekteRepository } from "../../../modules/projekte/repository.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

// ------------------------------------------------------------
//  S185-2 — la quantite
// ------------------------------------------------------------
describe("S185-2 — zero est zero, et « 1,5 » vaut un et demi", () => {
  it("zahlAusDe lit la virgule que l'import produit", () => {
    // dispoImport reconnait la quantite par /\d{1,4}(?:[.,]\d{1,2})?/
    expect(zahlAusDe("1,5")).toBe(1.5);
    expect(zahlAusDe("1.5")).toBe(1.5);
    expect(zahlAusDe("130")).toBe(130);
    expect(zahlAusDe("0")).toBe(0);
  });

  it("une quantite NON DITE rend null — l'appelant decide, pas l'analyseur", () => {
    expect(zahlAusDe("")).toBe(null);
    expect(zahlAusDe(null)).toBe(null);
    expect(zahlAusDe(undefined)).toBe(null);
  });

  it("l'ancienne regle `+x || 1` confondait les trois cas", () => {
    // Le defaut, mesure sur l'expression d'avant, telle quelle :
    const alt = (m) => +m || 1;
    expect(alt("0")).toBe(1);        // un zero saisi comptait UNE unite
    expect(alt("1,5")).toBe(1);      // la demi-unite s'evaporait
    expect(alt("")).toBe(1);         // non dit : comportement VOULU, garde
    // La nouvelle, cas par cas :
    const neu = (m) => { const z = zahlAusDe(m); return z == null ? 1 : z; };
    expect(neu("0")).toBe(0);
    expect(neu("1,5")).toBe(1.5);
    expect(neu("")).toBe(1);
  });
});

// ------------------------------------------------------------
//  S185-3 — le Soll « 8,5 »
// ------------------------------------------------------------
const projekt = (soll) => ({ id: "p1", titel: "P-947", kunde: "K", preise: {},
  sollStunden: soll, sollMaterial: [] });

describe("S185-3 — un Soll de « 8,5 » produit enfin son Nachtrag", () => {
  it("10 h faites contre 8,5 h convenues : la creance sort", () => {
    const k = nachtragKandidaten({ projekt: projekt({ VA: "8,5" }),
      ist: { stunden: { VA: 10 }, material: {} } });
    const st = k.find((x) => x.ref === "st:VA");
    expect(st, "le candidat existe").toBeTruthy();
    expect(st.menge).toBe(1.5);
    expect(st.betreff).toContain("8,5 h vereinbart");   // W3 · 27.10 (Koordinator) : l'app ne parle qu'allemand — virgule décimale
  });

  it("l'ancienne comparaison ne faisait NI une branche NI l'autre", () => {
    expect(10 > +"8,5", "h > NaN est faux").toBe(false);
    expect(+"8,5").toBeNaN();
  });

  it("un Soll en point decimal marche aussi", () => {
    const k = nachtragKandidaten({ projekt: projekt({ VA: "8.5" }),
      ist: { stunden: { VA: 10 }, material: {} } });
    expect(k.find((x) => x.ref === "st:VA").menge).toBe(1.5);
  });

  it("sous le Soll, rien ne sort — la regle ne bouge pas", () => {
    const k = nachtragKandidaten({ projekt: projekt({ VA: "8,5" }),
      ist: { stunden: { VA: 8 }, material: {} } });
    expect(k.find((x) => x.ref === "st:VA")).toBeUndefined();
  });

  it("un Soll VIDE reste « hors devis », pas un depassement", () => {
    const k = nachtragKandidaten({ projekt: projekt({ VA: "8,5", ZZ: "" }),
      ist: { stunden: { ZZ: 4 }, material: {} } });
    expect(k.find((x) => x.ref === "ff:ZZ")).toBeTruthy();
  });
});

// ------------------------------------------------------------
//  S185-7 / S186-6 / S186-7 — le doublon n'est plus eternel
// ------------------------------------------------------------
describe("S185-7 / S186-6 — un second projet voulu se cree enfin", () => {
  it("meme titre, Projekt-Nr vide, meme Kunde, mais pas le meme instant", async () => {
    const a = await projekteRepository.anlegen(
      { titel: "Hauptstr", kunde: "DB Netz", pnr: "" }, "banc");
    // Le double clic vit en secondes : on vieillit la premiere fiche de 11 s.
    const alle = await projekteRepository.liste();
    alle[0].angelegt = new Date(Date.now() - 11000).toISOString();
    await sSet(PROJEKTE_KEY, alle);

    const b = await projekteRepository.anlegen(
      { titel: "Hauptstr", kunde: "DB Netz", pnr: "" }, "banc");
    expect(b.id, "deux troncons de la meme rue sont deux projets").not.toBe(a.id);
    expect(b.schonVorhanden).toBeUndefined();
    expect((await projekteRepository.liste()).length).toBe(2);
  });

  it("le VRAI double clic est toujours reconnu, et il le DIT", async () => {
    const a = await projekteRepository.anlegen(
      { titel: "Hauptstr", kunde: "DB Netz", pnr: "" }, "banc");
    const b = await projekteRepository.anlegen(
      { titel: "Hauptstr", kunde: "DB Netz", pnr: "" }, "banc");
    expect(b.id).toBe(a.id);
    // Sans ce drapeau, l'ecran annoncait « Projekt angelegt ✓» sur un projet
    // qui existait deja.
    expect(b.schonVorhanden).toBe(true);
    expect((await projekteRepository.liste()).length).toBe(1);
  });

  it("une fiche sans `angelegt` lisible n'est jamais un double clic", async () => {
    await sSet(PROJEKTE_KEY, [{ id: "alt", titel: "Hauptstr",
      kunde: "DB Netz", pnr: "" }]);
    const neu = await projekteRepository.anlegen(
      { titel: "Hauptstr", kunde: "DB Netz", pnr: "" }, "banc");
    expect(neu.id).not.toBe("alt");
  });
});

describe("S186-7 — un second Nachtrag voulu se saisit", () => {
  const felder = (p) => ({ projektId: p, typ: "frei", betreff: "Mehraushub",
    menge: 2, einheit: "h", betrag: 400 });

  it("le meme objet, un mois plus tard, fait une SECONDE creance", async () => {
    const p = await projekteRepository.anlegen({ titel: "P-947", kunde: "K" }, "banc");
    const n1 = await projekteRepository.nachtragErfassen(felder(p.id), "banc");
    const alle = await projekteRepository.nachtraege();
    await sSet(NACHTRAG_KEY,
      alle.map((x) => ({ ...x, ts: new Date(Date.now() - 11000).toISOString() })));

    const n2 = await projekteRepository.nachtragErfassen(felder(p.id), "banc");
    expect(n2.id).not.toBe(n1.id);
    expect((await projekteRepository.nachtraege()).length).toBe(2);
  });

  it("le VRAI double clic reste un seul Nachtrag, et il le dit", async () => {
    const p = await projekteRepository.anlegen({ titel: "P-947", kunde: "K" }, "banc");
    const n1 = await projekteRepository.nachtragErfassen(felder(p.id), "banc");
    const n2 = await projekteRepository.nachtragErfassen(felder(p.id), "banc");
    expect(n2.id).toBe(n1.id);
    expect(n2.schonVorhanden).toBe(true);
    expect((await projekteRepository.nachtraege()).length).toBe(1);
  });
});

// ------------------------------------------------------------
//  S185-5 — le jour de Berlin
// ------------------------------------------------------------
describe("S185-5 — l'age d'un Entwurf se compte en jours de Berlin", () => {
  it("a 00:30 a Berlin, « aujourd'hui » n'est plus la veille", () => {
    // 2026-07-01T22:30Z = 2026-07-02 00:30 a Berlin (heure d'ete, +02:00).
    const jetzt = new Date("2026-07-01T22:30:00.000Z");
    // Un Entwurf du 2026-06-18 : 14 jours pleins au 2026-07-02 de Berlin,
    // 13 seulement si l'on compte en UTC (2026-07-01).
    const u = nachtragUebersicht([{ id: "n1", status: "erfasst",
      betrag: 100, createdAt: "2026-06-18T09:00:00.000Z" }], { heute: jetzt });
    expect(u.liegenGeblieben.map((x) => x.id),
      "le dossier qui dort depuis 14 jours est signale le bon jour")
      .toContain("n1");
  });

  it("la mesure de l'ecart UTC/Berlin, sans le code", () => {
    const jetzt = new Date("2026-07-01T22:30:00.000Z");
    expect(jetzt.toISOString().slice(0, 10)).toBe("2026-07-01");
  });

  it("une chaine passee telle quelle n'est pas retouchee", () => {
    const u = nachtragUebersicht([{ id: "n1", status: "erfasst", betrag: 100,
      createdAt: "2026-06-18T09:00:00.000Z" }], { heute: "2026-07-02" });
    expect(u.liegenGeblieben.map((x) => x.id)).toContain("n1");
  });
});
