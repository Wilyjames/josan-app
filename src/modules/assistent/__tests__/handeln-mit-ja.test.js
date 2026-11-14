// ============================================================
//  12.11.2026 · SMART JA5 — agir avec oui : Schicht, Antrag, relance préparés (josan.handeln).
//  Le vrai catalogue (`zuAuftrag`), le vrai livre des ordres (`auftragAusfuehren`,
//  `rueckgaengigAusfuehren`), des portes de banc qui COMPTENT leurs appels.
//  ① AUS : le befehl est l'objet lui-même, aucune porte appelée ;
//  ② chaque porte rend un brouillon « wartet auf Ja », avec ses contrôles ; 0 écriture sans oui ;
//  ③ avec oui : 1 écriture ; puis 1 retour arrière (plan) ;
//  ④ un contrôle qui refuse (ArbZG, destinataire, date) bloque le oui ;
//  ⑤ le brouillon entre au livre des ordres (« wartet auf Ja ») et se solde sur le oui / le non ;
//  ⑥ l'écran : pas de bouton « Ja » quand c'est bloqué ; l'assistant ne lance rien de bloqué.
// ============================================================
import { readFileSync } from "node:fs";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

let KARTE = {};
vi.mock("../../../data/backendFlag.js", () => ({ readFromKarte: () => KARTE, schalterAn: (k) => KARTE[k] === "an" }));   // HOTFIX 13.11 : la Arbeitszeitregelung se lit par schalterAn
const { handelnBefehl, entwurfMerken, entwurfSchliessen, PRUEFUNG, HANDELN_ART } = await import("../handeln.js");
const { zuAuftrag } = await import("../../../lib/assistent/auftragKatalog.js");
const { auftragAusfuehren, rueckgaengigAusfuehren } = await import("../../../lib/assistent/auftragLauf.js");
const { auftraegeLesen, STAND } = await import("../../../lib/assistent/auftraege.js");
const { default: AuftragKarte } = await import("../components/AuftragKarte.jsx");

function speicher() { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)) }; }
function tueren(extra = {}) {
  const ruf = { planSchreiben: 0, planZuruecknehmen: 0, sende: 0, antragVorbereiten: 0, logEreignis: 0 };
  const t = {
    planSchreiben: async () => { ruf.planSchreiben += 1; return { ok: true, zelle: "b0-p1-d0" }; },
    planZuruecknehmen: async () => { ruf.planZuruecknehmen += 1; return { ok: true }; },
    sende: async () => { ruf.sende += 1; return { ok: true }; },
    logEreignis: async () => { ruf.logEreignis += 1; },
    empfaengerFuer: async (n) => (n === "Anna Arndt" ? "ma:anna-a" : null),
    gehZu: async () => ({ ok: true }),
    ...extra,
  };
  return { t, ruf };
}
const AKTEUR = { name: "Eva Einsatz", rolle: "einsatzleiter" };
const ALLE = ["planSchreiben", "planZuruecknehmen", "sende", "logEreignis", "gehZu", "veilleSetzen", "ketteStarten", "unterkunftEntscheiden"];
const befehlVon = (lesart) => ({ ...zuAuftrag(lesart, { tueren: ALLE }), titel: null, lesart });
const SCHICHT = { verb: "plane", person: "Anna Arndt", ort: "Baustelle Nord", zeit: { iso: "2026-11-16" }, funktion: "Sipo" };
const RELANCE = { verb: "erinnere", person: "Anna Arndt", roh: "Erinnere Anna an die Stunden" };
const URLAUB = { verb: "melde", objekt: "urlaub", zeit: { datum: { tag: 20, monat: 11, jahr: 2026 } } };

describe("① AUS", () => {
  beforeEach(() => { KARTE = {}; });
  it("le befehl est l'objet lui-même ; aucune porte appelée", async () => {
    const { t, ruf } = tueren({ antragVorbereiten: async () => ({ ok: true }) });
    for (const l of [SCHICHT, RELANCE, URLAUB]) { const b = befehlVon(l); expect(await handelnBefehl(b, { tueren: t })).toBe(b); }
    expect(Object.values(ruf).every((n) => n === 0)).toBe(true);
  });
});

describe("② ③ EIN : brouillon, 0 écriture sans oui, 1 écriture et 1 retour avec oui", () => {
  beforeEach(() => { KARTE = { "josan.handeln": "ein", "planung:arbzg_streng": "an" }; });   // HOTFIX 13.11 : Regelung AN (la ligne ArbZG est attendue)
  it("Schicht : brouillon + ArbZG dit + Zwilling « nicht simuliert » ; oui → 1 écriture ; retour → 1 retour", async () => {
    const { t, ruf } = tueren();
    const b = await handelnBefehl(befehlVon(SCHICHT), { tueren: t });
    expect(b.wartetAufJa).toBe(true);
    expect(b.entwurf.art).toBe(HANDELN_ART.SCHICHT);
    expect(b.entwurf.zeilen).toEqual([["Person", "Anna Arndt"], ["Baustelle", "Baustelle Nord"], ["Wann", "2026-11-16"], ["Funktion", "Sipo"]]);
    expect(b.pruefungen.map((p) => [p.art, p.stand])).toEqual([["arbzg", PRUEFUNG.OFFEN], ["zwilling", PRUEFUNG.OFFEN]]);
    expect(b.blockiert).toBe(false);
    expect(ruf.planSchreiben).toBe(0);                       // 0 écriture sans oui
    const lauf = await auftragAusfuehren(b.auftrag, { akteur: AKTEUR, tueren: t, speicher: speicher(), frage: "Plane Anna" });
    expect(lauf.ok).toBe(true);
    expect(ruf.planSchreiben).toBe(1);                       // 1 écriture avec oui
    const zurueck = await rueckgaengigAusfuehren(lauf, { tueren: t, akteur: AKTEUR });
    expect(zurueck.ok).toBe(true);
    expect(ruf.planZuruecknehmen).toBe(1);                   // 1 retour arrière
  });
  it("Relance : destinataire résolu ; oui → 1 envoi", async () => {
    const { t, ruf } = tueren();
    const b = await handelnBefehl(befehlVon(RELANCE), { tueren: t });
    expect(b.entwurf.art).toBe(HANDELN_ART.NACHFASSEN);
    expect(b.pruefungen).toEqual([{ art: "empfaenger", stand: PRUEFUNG.OK, text: "Empfänger gefunden." }]);
    expect(ruf.sende).toBe(0);
    expect((await auftragAusfuehren(b.auftrag, { akteur: AKTEUR, tueren: t, speicher: speicher() })).ok).toBe(true);
    expect(ruf.sende).toBe(1);
  });
  it("Antrag du MA : sans la porte de l'hôte, rien ne change ; avec elle, brouillon puis 1 dépôt avec oui", async () => {
    const sans = tueren();
    const b0 = befehlVon(URLAUB);
    expect(await handelnBefehl(b0, { tueren: sans.t })).toBe(b0);
    let gerufen = 0;
    const mit = tueren({ antragVorbereiten: async () => { gerufen += 1; return { ok: true }; } });
    const b = await handelnBefehl(befehlVon(URLAUB), { tueren: mit.t });
    expect(b.auftrag.id).toBe("antrag-vorbereiten");
    expect(b.entwurf.zeilen).toEqual([["Antrag", "Urlaub"], ["Wann", "20.11.2026"]]);
    expect(b.blockiert).toBe(false);
    expect(gerufen).toBe(0);
    expect((await auftragAusfuehren(b.auftrag, { akteur: { name: "Anna Arndt" }, tueren: mit.t, speicher: speicher() })).ok).toBe(true);
    expect(gerufen).toBe(1);
  });
});

describe("④ un contrôle qui refuse bloque le oui", () => {
  beforeEach(() => { KARTE = { "josan.handeln": "ein", "planung:arbzg_streng": "an" }; });   // HOTFIX 13.11 : Regelung AN (la ligne ArbZG est attendue)
  it("ArbZG verweigert (porte d'aperçu de l'hôte) ; destinataire inconnu ; Antrag sans date", async () => {
    const a = tueren({ arbzgVorschau: async () => ({ urteil: "verweigert", grund: "Mehr als zehn Stunden." }) });
    const b1 = await handelnBefehl(befehlVon(SCHICHT), { tueren: a.t });
    expect(b1.blockiert).toBe(true);
    expect(b1.pruefungen[0]).toEqual({ art: "arbzg", stand: PRUEFUNG.VERWEIGERT, text: "Mehr als zehn Stunden." });
    const b2 = await handelnBefehl(befehlVon({ ...RELANCE, person: "Niemand Hier" }), { tueren: tueren().t });
    expect(b2.blockiert).toBe(true);
    const b3 = await handelnBefehl(befehlVon({ ...URLAUB, zeit: null }), { tueren: tueren({ antragVorbereiten: async () => ({ ok: true }) }).t });
    // Décision du propriétaire 13.11 05:00Z (AUDIT2-1113 A2-outils-05) : sans date, le formulaire Urlaub s'ouvre
    //  et le MA y choisit ses dates — l'Antrag sans date n'est plus bloqué (il était attendu `true` avant).
    expect(b3.blockiert).toBe(false);
    expect(a.ruf.planSchreiben).toBe(0);
  });
});

describe("⑤ « wartet auf Ja » au livre des ordres", () => {
  beforeEach(() => { KARTE = { "josan.handeln": "ein", "planung:arbzg_streng": "an" }; });   // HOTFIX 13.11 : Regelung AN (la ligne ArbZG est attendue)
  it("le brouillon entre ouvert ; le oui le solde, le non l'écarte avec son motif", async () => {
    const sp = speicher();
    const b = await handelnBefehl(befehlVon(SCHICHT), { tueren: tueren().t });
    const id1 = entwurfMerken(sp, b, { akteur: AKTEUR, frage: "Plane Anna" });
    expect(auftraegeLesen(sp).find((x) => x.id === id1)).toMatchObject({ stand: STAND.OFFEN, titel: "Entwurf: Im Plan schreiben" });
    entwurfSchliessen(sp, id1, true);
    expect(auftraegeLesen(sp).find((x) => x.id === id1).stand).toBe(STAND.ERLEDIGT);
    const id2 = entwurfMerken(sp, b, { akteur: AKTEUR });
    entwurfSchliessen(sp, id2, false);
    expect(auftraegeLesen(sp).find((x) => x.id === id2)).toMatchObject({ stand: STAND.VERWORFEN, grund: "Nein gesagt." });
  });
});

describe("⑥ l'écran", () => {
  beforeEach(() => { KARTE = { "josan.handeln": "ein", "planung:arbzg_streng": "an" }; });   // HOTFIX 13.11 : Regelung AN (la ligne ArbZG est attendue)
  it("brouillon et contrôles rendus ; pas de « Ja » quand c'est bloqué ; l'assistant ne lance rien de bloqué", async () => {
    const ok = await handelnBefehl(befehlVon(SCHICHT), { tueren: tueren().t });
    const h1 = renderToStaticMarkup(createElement(AuftragKarte, { befehl: ok, onJa: () => {}, onNein: () => {} }));
    expect(h1).toContain('data-anker="assistent.befehl.entwurf"');
    expect(h1).toContain("Entwurf — wartet auf dein Ja");
    expect(h1).toContain('data-anker="assistent.befehl.ja"');
    const zu = await handelnBefehl(befehlVon(SCHICHT), { tueren: tueren({ arbzgVorschau: async () => ({ urteil: "verweigert" }) }).t });
    const h2 = renderToStaticMarkup(createElement(AuftragKarte, { befehl: zu, onJa: () => {}, onNein: () => {} }));
    expect(h2).toContain("Entwurf — so nicht möglich");
    expect(h2).not.toContain('data-anker="assistent.befehl.ja"');
    expect(h2).toContain('data-anker="assistent.befehl.nein"');
    const src = readFileSync(new URL("../components/AssistentFrage.jsx", import.meta.url), "utf8");
    expect(src).toMatch(/if \(x\.befehl\.blockiert\) return;/);
    expect(src).toMatch(/if \(handelnAn\(\)\) \{\s*handelnBefehl\(befehl, \{ tueren \}\)/);
  });
  it("AUS : la carte d'un ordre reste celle d'hier (aucun brouillon)", () => {
    KARTE = {};
    const b = befehlVon(SCHICHT);
    const h = renderToStaticMarkup(createElement(AuftragKarte, { befehl: b, onJa: () => {}, onNein: () => {} }));
    expect(h).not.toContain("assistent.befehl.entwurf");
    expect(h).toContain('data-anker="assistent.befehl.ja"');
  });
});
