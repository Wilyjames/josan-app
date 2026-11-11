// ============================================================
//  revue 11.11 · F19 (revue 05, H1) — lib/assistent/auftragLauf.js:123-128.
//  Un ordre entre `offen` dans la liste AVANT de partir ; l'app fermée pendant
//  les portes le laissait `offen` pour toujours (et l'onglet « Aufträge » y
//  offrait « Ja, ausführen »). ROUGE avant : la ligne abandonnée reste `offen`
//  après le lancement suivant, et une étape illisible lève en laissant la
//  sienne `offen`. VERT après : elle est soldée « gescheitert », avec motif.
// ============================================================
import { describe, it, expect } from "vitest";
import * as L from "../auftragLauf.js";
import { auftraegeLesen, auftragNeu, auftragMerken, STAND, STUFE, AUFTRAEGE_KEY } from "../auftraege.js";

const { auftragAusfuehren } = L;
const AKTEUR = { name: "Person A", rolle: "chefin" };
const speicher = (start = "[]") => { let wert = start; return { getItem: (k) => (k === AUFTRAEGE_KEY ? wert : null), setItem: (_k, v) => { wert = v; } }; };
const vor = (min) => new Date(Date.now() - min * 60000).toISOString();
const lauf = (zeit, extra = {}) => ({ ...auftragNeu({ titel: "Wache setzen", stufe: STUFE.VORBEREITEN, person: AKTEUR, geste: { art: "auftrag", auftrag: "a1" }, zeit }), ...extra });
const ORDRE = { id: "a2", titel: "Zeigen", stufe: STUFE.VORBEREITEN, schritte: [{ porte: "gehZu", text: "Öffnen", args: {} }] };
const tueren = { gehZu: async () => ({ ok: true }) };

describe("F19 · un ordre abandonné ne reste pas « offen » pour toujours", () => {
  it("① la ligne d'un ordre né avant la session, sans lancement vivant, est soldée au lancement suivant", async () => {
    const sp = speicher();
    const alt = lauf(vor(60));
    auftragMerken(sp, alt);
    const r = await auftragAusfuehren(ORDRE, { akteur: AKTEUR, tueren, speicher: sp });
    expect(r.ok).toBe(true);
    const zeile = auftraegeLesen(sp).find((a) => a.id === alt.id);
    expect(zeile.stand, "plus jamais « offen »").toBe(STAND.GESCHEITERT);
    expect(zeile.grund).toBe("Die App wurde während der Ausführung geschlossen.");
    expect(auftraegeLesen(sp).find((a) => a.id === r.auftragId).stand).toBe(STAND.ERLEDIGT);
  });

  it("② l'écran peut la solder à l'ouverture : verwaisteLaeufeSchliessen rend l'identifiant", () => {
    const sp = speicher();
    const alt = lauf(vor(30));
    auftragMerken(sp, alt);
    expect(typeof L.verwaisteLaeufeSchliessen).toBe("function");
    expect(L.verwaisteLaeufeSchliessen(sp)).toEqual([alt.id]);
    expect(L.verwaisteLaeufeSchliessen(sp), "une seule fois").toEqual([]);
  });

  it("③ on ne touche ni à l'ordre trop jeune (un autre onglet l'exécute), ni à un travail qui attend un oui, ni à une heure illisible", () => {
    const sp = speicher();
    const jung = lauf(vor(1));
    const wartet = { ...auftragNeu({ titel: "Urlaub vorbereiten", stufe: STUFE.VORBEREITEN, person: AKTEUR, geste: { art: "antrag" }, zeit: vor(600) }) };
    const ohneUhr = lauf(vor(600), { zeit: "irgendwann" });
    for (const a of [jung, wartet, ohneUhr]) auftragMerken(sp, a);
    expect(L.verwaisteLaeufeSchliessen(sp)).toEqual([]);
    expect(auftraegeLesen(sp).every((a) => a.stand === STAND.OFFEN)).toBe(true);
  });

  it("④ pendant le lancement l'ordre est « vivant » ; après, il ne l'est plus", async () => {
    const sp = speicher();
    let mitten = null, lebt = null, verwaist = null;
    const t = { gehZu: async () => { mitten = auftraegeLesen(sp)[0]; lebt = L.auftragLaeuft(mitten.id); verwaist = L.istVerwaisterLauf({ ...mitten, zeit: vor(600) }); return { ok: true }; } };
    const r = await auftragAusfuehren(ORDRE, { akteur: AKTEUR, tueren: t, speicher: sp });
    expect(mitten.stand).toBe(STAND.OFFEN);
    expect(lebt, "vivant pendant les portes").toBe(true);
    expect(verwaist, "jamais soldé pendant qu'il tourne ici, même vieux").toBe(false);
    expect(L.auftragLaeuft(r.auftragId)).toBe(false);
  });

  it("⑤ une étape illisible échoue en le disant : la ligne est soldée, rien ne lève", async () => {
    const sp = speicher();
    const r = await auftragAusfuehren({ ...ORDRE, schritte: [null] }, { akteur: AKTEUR, tueren, speicher: sp });
    expect(r.ok).toBe(false);
    expect(auftraegeLesen(sp).find((a) => a.id === r.auftragId).stand).toBe(STAND.GESCHEITERT);
  });

  it("⑥ une liste illisible n'est jamais écrasée et n'empêche pas l'ordre", async () => {
    const stumm = { getItem: () => { throw new Error("kein Zugriff"); }, setItem: () => { throw new Error("darf nicht"); } };
    expect(L.verwaisteLaeufeSchliessen(stumm)).toEqual([]);
    const r = await auftragAusfuehren(ORDRE, { akteur: AKTEUR, tueren, speicher: stumm });
    expect(r.ok).toBe(true);
    expect(r.gemerkt).toBe(false);
  });
});
