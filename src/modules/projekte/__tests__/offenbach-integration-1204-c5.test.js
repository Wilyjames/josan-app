// ============================================================
//  M10-C5 (04.12.2026, équipe C « Offenbach », lot fiche-integration) — bancs des CORRECTIONS de C5, sur le chemin
//  réel de l'app (les bancs rouges des collègues C1–C4 restent la preuve « avant » ; ceux-ci gardent le comportement).
//  Données inventées seulement.
// ============================================================
import { describe, it, expect } from "vitest";
import { ntAntrag } from "../ntAntrag.js";
import { ntAntragDokument } from "../export.js";
import { afterEach } from "vitest";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { lvAlarmeTracker } from "../alarmZentrale.js";
import { bueroProjekt, leereDaten, HEUTE } from "./fixtures/offenbach-tracker-1204.js";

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

// ---- D3 (C4) : les cloches d'un projet du modèle suivent le modèle ; hors modèle (clé AUS ou case décochée) : T51 comme avant

describe("D3 (C4) — cloches LV et Nachtrag-Modell", () => {
  afterEach(() => _readFromFuerBank(null));
  const halb = { ln: "X-2027-0010", datum: "2027-02-01", rechnungNr: "RE-E-010", rechnungBrutto: 18445, bezahltAm: "2027-02-20", mengen: { "01.01.0010": 500 } };
  const projekt = (modell) => { const p = bueroProjekt("010", { nachtragModell: modell }); p.lose[0].abrufe = [halb]; p.lose[0].budgetNetto = 16000; return p; };
  const ids = (p) => lvAlarmeTracker([p], { ...leereDaten(), trackerAn: true, heute: HEUTE }).meldungen.map((m) => m.id);
  it("clé du modèle AUS : la cloche T51 du budget commandé sonne comme avant (rien ne change)", () => {
    _readFromFuerBank({ "projekte:nachtrag_tracker": "an" });
    expect(ids(projekt(true)).some((id) => /:jetzt/.test(id))).toBe(true);
  });
  it("clé AN mais case « Nachtrag-Modell » décochée : T51 comme avant", () => {
    _readFromFuerBank({ "projekte:nachtrag_modell_1203": "an", "projekte:nachtrag_tracker": "an" });
    expect(ids(projekt(false)).some((id) => /:jetzt/.test(id))).toBe(true);
  });
  it("clé AN et case cochée : le modèle (budget = Σ positions) — pas d'alarme de budget", () => {
    _readFromFuerBank({ "projekte:nachtrag_modell_1203": "an", "projekte:nachtrag_tracker": "an" });
    expect(ids(projekt(true)).some((id) => /:jetzt/.test(id))).toBe(false);
  });
});
