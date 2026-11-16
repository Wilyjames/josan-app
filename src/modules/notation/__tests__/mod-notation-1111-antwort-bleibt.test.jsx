// ============================================================
//  MOD-NOTATION 1111 · ⑦ — UNE RÉPONSE REMPLACÉE NE DISPARAÎT PLUS.
//
//  Le banc S65 fixe qu'une seconde réponse CORRIGE la première (la dernière
//  fait foi). Mais la première était perdue sans trace : la Disposition qui
//  saisit « Antwort erfassen » pendant que l'homme répond de son téléphone
//  écrasait SES mots (ou l'inverse), et rien au dossier ne disait qu'il y
//  avait eu une autre version. La déposition d'un homme dans une affaire qui
//  pèse sur sa note ne se perd pas : l'ancienne version reste au dossier
//  (`fruehere`), la Disposition la lit sous la réponse qui fait foi. Le
//  Mitarbeiter, lui, lit ce qu'il lisait : sa réponse en vigueur.
//  Monde inventé.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

vi.mock("../../notifications/repository.js", () => ({
  notificationsRepository: { async sende(m) { return m; }, async zurueckziehen(id) { return { id }; } },
}));
const DATEN = { wert: null };
vi.mock("../hooks.js", () => ({ useNotation: () => DATEN.wert }));
vi.mock("../../bestaetigung/index.js", () => ({
  useBestaetigung: () => ({ statusMap: {} }), alleSchichtenVon: () => [], offeneVon: () => [],
}));
const { MEM, setDemo } = await import("../../../lib/storage.js");
const { setVerlaufAkteur } = await import("../../../lib/verlauf.js");
const { notationRepository } = await import("../repository.js");
const { default: StellungnahmeBereich } = await import("../components/StellungnahmeBereich.jsx");

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setVerlaufAkteur({ name: "Banc", rolle: "Administrator" });
});
const affaire = () => notationRepository.stellungnahmeSpeichern({
  baustelle: "Gleis 4", betreff: "Vorfall", verursacher: ["m1", "m2"], erstelltVon: "einsatzleiter" });
const antworte = (id, text, wer) => notationRepository.stellungnahmeAntworten({
  id, mitarbeiterId: "m1", text, sprache: "pl", wer });
const akte = async () => (await notationRepository.uebersicht()).stellungnahmen[0];

describe("mod-notation 1111 ⑦ · la réponse remplacée reste au dossier", () => {
  it("la dernière fait foi (S65), la première est gardée avec son auteur et sa date", async () => {
    const s = await affaire();
    await antworte(s.id, "Pociąg nie przyjechał.", "m1");
    const erste = (await akte()).antworten.m1;
    await antworte(s.id, "Er sagt, er habe verschlafen.", "einsatzleiter");
    const a = (await akte()).antworten.m1;
    expect(a.text).toBe("Er sagt, er habe verschlafen.");
    expect(a.fruehere).toHaveLength(1);
    expect(a.fruehere[0]).toMatchObject({ text: "Pociąg nie przyjechał.", sprache: "pl",
      erfasstVon: "m1", beantwortetAm: erste.beantwortetAm });
  });

  it("trois versions : rien ne se perd, dans l'ordre", async () => {
    const s = await affaire();
    await antworte(s.id, "eins", "m1"); await antworte(s.id, "zwei", "m1"); await antworte(s.id, "drei", "m1");
    const a = (await akte()).antworten.m1;
    expect(a.text).toBe("drei");
    expect(a.fruehere.map((x) => x.text)).toEqual(["eins", "zwei"]);
    expect(a.fruehere.every((x) => !("fruehere" in x)), "pas de poupées russes").toBe(true);
  });

  it("la même réponse renvoyée ne crée pas de version (double tap)", async () => {
    const s = await affaire();
    await antworte(s.id, "eins", "m1"); await antworte(s.id, "eins", "m1");
    expect((await akte()).antworten.m1.fruehere).toBeUndefined();
  });

  it("le Mitarbeiter lit sa réponse en vigueur, pas l'historique", async () => {
    const s = await affaire();
    await antworte(s.id, "eins", "m1"); await antworte(s.id, "zwei", "einsatzleiter");
    const [meine] = await notationRepository.meineStellungnahmen("m1");
    expect(meine.antwort).toEqual({ text: "zwei", sprache: "pl", beantwortetAm: expect.any(String) });
  });

  it("la Disposition lit l'ancienne version sous celle qui fait foi", async () => {
    const s = await affaire();
    await antworte(s.id, "Pociąg nie przyjechał.", "m1");
    await antworte(s.id, "Er sagt, er habe verschlafen.", "einsatzleiter");
    const u = await notationRepository.uebersicht();
    DATEN.wert = { laedt: false, ...u, regelnEigen: false, refresh: () => {} };
    const html = renderToStaticMarkup(
      <StellungnahmeBereich akteur="einsatzleiter" mitarbeiter={[{ id: "m1", name: "Tomasz Banc" }, { id: "m2", name: "Marek Banc" }]} />);
    expect(html).toContain("Er sagt, er habe verschlafen.");
    expect(html).toContain("Pociąg nie przyjechał.");
  });
});
