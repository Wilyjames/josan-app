// ============================================================
//  M10-C5 (04.12.2026, équipe C « Offenbach », lot fiche-integration) — bancs des CORRECTIONS de C5, sur le chemin
//  réel de l'app (les bancs rouges des collègues C1–C4 restent la preuve « avant » ; ceux-ci gardent le comportement).
//  Données inventées seulement.
// ============================================================
import { describe, it, expect } from "vitest";
import { ntAntrag } from "../ntAntrag.js";
import { ntAntragDokument } from "../export.js";

describe("D4 (C4) — le PDF du NT-Antrag porte le n° que l'écran affiche", () => {
  const los = { id: "los_E990000010", projektNr: "E990000010", titel: "BS TEST Probe", kurz: "Los 010", positionen: [] };
  const projekt = { id: "erfunden-e990000010", titel: "BS TEST Probe" };
  // Un Nachtrag tel que nachtragErfassen le garde : n° de l'app, SANS ntNr (NachtragModellPanel le retire avant l'écriture).
  const gespeichert = { id: "nt-e-1", nr: "N-001", status: "eingereicht" };
  const meta = (a) => Object.fromEntries((ntAntragDokument({ projekt, antrag: a }).meta || []).map(([k, v]) => [k, v]));
  it("le n° passé par l'écran (nrVorschau du modèle, NT-<Los>-NNN) va au PDF", () => {
    const a = ntAntrag({ projekt, los, nachtrag: gespeichert, heute: "2027-03-15", nachtragNr: "NT-010-001" });
    expect(meta(a)["Nachtrag-Nr."]).toBe("NT-010-001");
  });
  it("sans n° de l'écran (Tracker T51, hors modèle) : le n° de l'app, comme avant", () => {
    const a = ntAntrag({ projekt, los, nachtrag: gespeichert, heute: "2027-03-15" });
    expect(meta(a)["Nachtrag-Nr."]).toBe("N-001");
  });
});
