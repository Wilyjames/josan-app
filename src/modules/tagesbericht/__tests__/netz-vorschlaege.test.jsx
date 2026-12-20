// ============================================================
//  NETZ — « Vorschläge des Netzes » (GO de M3, bus n24s, 29.11 ; clé tagesbericht:netz). Rendu et logique.
//   ① clé AUS : « Abläufe » rend EXACTEMENT l'écran d'hier (rien de monté) ;
//   ② Leitung : la liste, en allemand, avec « Annehmen » / « Verwerfen » ; aucune liste native, aucun lien ;
//   ③ Büro : la même liste sans bouton ; liste vide → rien ; lecture refusée (42501) → rien ;
//   ④ « Annehmen » d'un départ : le départ EXISTANT d'abord, puis la décision ; refusé → la proposition reste
//      ouverte (aucune décision) ; vorlage absente ou archivée → refus, rien n'est démarré ;
//   ⑤ « Annehmen » d'un « melden » / « beenden » : la décision seule, aucun départ, aucun geste sur le dossier ;
//   ⑥ « Verwerfen » : la décision seule ;
//   ⑦ l'Anlass donné au départ : reconnaissable par le moteur (clé courte, ou l'id d'objet) ;
//   ⑧ rien ne démarre seul : le composant n'appelle aucun geste au montage.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import AblaufVerwaltung from "../components/AblaufVerwaltung.jsx";
import NetzVorschlaege from "../components/NetzVorschlaege.jsx";
import { vorschlagText, annehmen, verwerfen, startAnlass, objektVon } from "../netzVorschlaege.js";
import { kennungAus } from "../ablauf.js";
import { anlassKennung } from "../../../lib/zwilling/netzLauf.js";

const F = [{ id: "einsatzleitung", name: "Einsatzleitung" }, { id: "verwaltung", name: "Verwaltung" }];
const M = [
  { id: "arbeitsunfall", name: "Arbeitsunfall", version: 1, schritte: [{ nr: 1, funktion_id: "einsatzleitung", titel: "Unfall aufnehmen", frist_werktage: 0 },
    { nr: 2, funktion_id: "verwaltung", titel: "BG melden", frist_werktage: 3 }] },
  { id: "rechnung_verfolgung", name: "Rechnung verfolgen", version: 1, schritte: [{ nr: 1, funktion_id: "verwaltung", titel: "Mahnen", frist_werktage: 2 }] },
  { id: "alt", name: "Alt", version: 1, archiviert: true, schritte: [{ nr: 1, funktion_id: "verwaltung", titel: "x", frist_werktage: 1 }] },
];
const V = [
  { id: "11111111-1111-4111-8111-111111111111", tun: "starten", ablauf_id: "arbeitsunfall", nr: null, anlass: "arbeitsunfall:u1",
    quelle: "glocke:arbeitsunfall", draht_id: "S07", stufe: 1, erstellt_am: "2026-12-01T08:15:00Z" },
  { id: "22222222-2222-4222-8222-222222222222", tun: "melden", ablauf_id: "arbeitsunfall", nr: 2, anlass: "arbeitsunfall:u2",
    quelle: "glocke:arbeitsunfall", draht_id: null, stufe: 1, erstellt_am: "2026-12-01T08:15:00Z" },
  { id: "33333333-3333-4333-8333-333333333333", tun: "starten", ablauf_id: "rechnung_verfolgung", nr: null, anlass: "rechnung:ausgang_ueberfaellig:RE-2026-101",
    quelle: "ereignis:rechnung:ausgang_ueberfaellig", draht_id: "S43", stufe: 1, erstellt_am: "2026-12-01T08:15:00Z" },
];
const JETZT = Date.parse("2026-12-02T10:00:00Z"); const html = (p) => renderToStaticMarkup(createElement(NetzVorschlaege, { jetzt: JETZT, ...p }));   // M9 : horloge fixe (sinon rouge le 13.12 / le 15.12, les propositions passant « Älter als 14 Tage »)
const text = (h) => h.replace(/<[^>]+>/g, " ").replace(/&quot;/g, "\"").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
const repoMit = (antwort = (x) => x) => ({ lesen: vi.fn(async () => V), entscheiden: vi.fn(async ({ id, stand }) => antwort({ id, stand })) });

describe("NETZ · Vorschläge des Netzes", () => {
  it("① clé AUS : « Abläufe » est l'écran d'hier, rien de monté", () => {
    const p = { heute: "2026-12-01", ich: { name: "GF", drole: "chefin" }, repo: {}, gesten: {}, stamm: {}, start: { modelle: M, funktionen: F, laufend: [], vorschlaege: V } };
    const aus = renderToStaticMarkup(createElement(AblaufVerwaltung, { ...p, netz: false }));
    const ohne = renderToStaticMarkup(createElement(AblaufVerwaltung, p));   // sans carte de clés : éteint
    expect(aus).toBe(ohne);
    expect(aus).not.toContain("tagesbericht.netz");
    const an = renderToStaticMarkup(createElement(AblaufVerwaltung, { ...p, netz: true }));
    expect(an).toContain('data-anker="tagesbericht.netz"');
    expect(an.replace(/<section class="tb-ablauf" aria-label="Vorschläge des Netzes"[\s\S]*?<\/section>/, "")).toBe(aus);   // le reste de l'écran ne bouge pas
  });

  it("② Leitung : la liste en allemand, Annehmen / Verwerfen, ni <select> ni lien", () => {
    const h = html({ darfEntscheiden: true, modelle: M, funktionen: F, start: V, repo: repoMit() });
    const t = text(h);
    expect(t).toContain("Vorschläge des Netzes");
    expect(t).toContain("Start · Ablauf starten: Arbeitsunfall");
    expect(t).toContain("Schritt 2 erledigt melden: Arbeitsunfall — BG melden (Verwaltung)");
    expect(t).toContain("Anlass: Arbeitsunfall · Quelle: Meldung · Arbeitsunfall gemeldet · seit 01.12.2026");   // G2 (vague 4) : en mots ; l'id brut en attribut
    expect(t).toContain("Anlass: Rechnung · Quelle: Ereignis · Rechnung überfällig");
    expect(t).not.toMatch(/\bu1\b|\bu2\b|RE-2026-101|arbeitsunfall:|_/);
    expect(h).toContain('data-anlass="arbeitsunfall:u1"'); expect(h).toContain('data-anlass="rechnung:ausgang_ueberfaellig:RE-2026-101"');
    expect(t).toContain("Bedingung: Zahlungsziel seit 1 bis 60 Tagen überschritten, weder bezahlt noch storniert Annehmen");
    expect(t).not.toMatch(/Schalter|M3|D2|tagesbericht:netz/);
    expect(t).toContain("Nichts startet von allein");
    expect((h.match(/data-geste="annehmen"/g) || []).length).toBe(3);
    expect((h.match(/data-geste="verwerfen"/g) || []).length).toBe(3);
    expect(h).not.toMatch(/<select|<a\s|href=/);
  });

  it("③ Büro : sans bouton ; vide → rien ; Leitung vide → « Keine offenen Vorschläge. »", () => {
    const h = html({ darfEntscheiden: false, modelle: M, funktionen: F, start: V, repo: repoMit() });
    expect(h).not.toContain("data-geste");
    expect(text(h)).toContain("Über die Vorschläge entscheidet die Geschäftsführung");
    expect(html({ darfEntscheiden: false, start: [], repo: repoMit() })).toBe("");
    expect(text(html({ darfEntscheiden: true, start: [], repo: repoMit() }))).toContain("Keine offenen Vorschläge.");
  });

  it("④ Annehmen d'un départ : le départ existant d'abord, puis la décision", async () => {
    const repo = repoMit();
    const gesten = { starten: vi.fn(async () => ({ kette: { id: "funktion_folge:arbeitsunfall:arbeitsunfall_u1" } })) };
    const r = await annehmen({ vorschlag: V[0], modelle: M, funktionen: F, ich: { name: "GF" }, gesten, repo });
    expect(gesten.starten).toHaveBeenCalledWith({ modell: M[0], funktionen: F, anlass: "arbeitsunfall:u1", ich: { name: "GF" } });
    expect(repo.entscheiden).toHaveBeenCalledWith({ id: V[0].id, stand: "angenommen" });
    expect(r).toMatchObject({ angenommen: true, gestartet: { id: "funktion_folge:arbeitsunfall:arbeitsunfall_u1" } });
    expect(gesten.starten.mock.invocationCallOrder[0]).toBeLessThan(repo.entscheiden.mock.invocationCallOrder[0]);
  });

  it("④b départ refusé ou en erreur : aucune décision (la proposition reste ouverte) ; vorlage archivée : rien ne démarre", async () => {
    for (const antwort of [{ refus: { code: "ohne_anlass", text: "x" } }, { fehler: "Netz" }, null]) {
      const repo = repoMit(); const gesten = { starten: vi.fn(async () => antwort) };
      const r = await annehmen({ vorschlag: V[0], modelle: M, funktionen: F, gesten, repo });
      expect(repo.entscheiden).not.toHaveBeenCalled();
      expect(r && (r.refus || r.fehler)).toBeTruthy();
    }
    const repo = repoMit(); const gesten = { starten: vi.fn() };
    const r = await annehmen({ vorschlag: { ...V[0], ablauf_id: "alt" }, modelle: M, gesten, repo });
    expect(r.refus.code).toBe("vorlage_fehlt");
    expect(gesten.starten).not.toHaveBeenCalled();
    expect(repo.entscheiden).not.toHaveBeenCalled();
    expect(vorschlagText({ ...V[0], ablauf_id: "alt" }, { modelle: M }).vorlageFehlt).toBe(true);
  });

  it("④c départ fait, décision en erreur : l'erreur est dite, le départ aussi (un second clic rejoue le même dossier)", async () => {
    const repo = repoMit(() => ({ fehler: "Netz", code: null }));
    const gesten = { starten: vi.fn(async () => ({ kette: { id: "k" } })) };
    const r = await annehmen({ vorschlag: V[0], modelle: M, gesten, repo });
    expect(r).toMatchObject({ fehler: "Netz", gestartet: { id: "k" } });
  });

  it("⑤ Annehmen d'un « melden » / « beenden » : la décision seule, aucun geste", async () => {
    for (const v of [V[1], { ...V[1], tun: "beenden", nr: null }]) {
      const repo = repoMit(); const gesten = { starten: vi.fn(), weitergeben: vi.fn(), abbrechen: vi.fn(), leitungWeitergeben: vi.fn() };
      expect(await annehmen({ vorschlag: v, modelle: M, gesten, repo })).toEqual({ angenommen: true });
      for (const g of Object.values(gesten)) expect(g).not.toHaveBeenCalled();
      expect(repo.entscheiden).toHaveBeenCalledWith({ id: v.id, stand: "angenommen" });
    }
  });

  it("⑥ Verwerfen : la décision seule", async () => {
    const repo = repoMit();
    expect(await verwerfen({ vorschlag: V[2], repo })).toEqual({ verworfen: true });
    expect(repo.entscheiden).toHaveBeenCalledWith({ id: V[2].id, stand: "verworfen" });
    expect((await verwerfen({ vorschlag: {}, repo })).refus.code).toBe("unbekannt");
  });

  it("⑦ l'Anlass du départ : clé courte gardée ; clé coupée → l'id d'objet ; le moteur reconnaît le dossier", () => {
    expect(objektVon(V[0])).toBe("u1");
    expect(startAnlass(V[0])).toBe("arbeitsunfall:u1");
    expect(kennungAus(V[2].anlass).length).toBe(40);   // coupée
    expect(startAnlass(V[2])).toBe("RE-2026-101");
    const uuid = { ...V[0], anlass: "plan:baustelle_abgeschlossen:aaaaaaaa-0000-4000-8000-000000000001", quelle: "ereignis:plan:baustelle_abgeschlossen" };
    expect(startAnlass(uuid)).toBe("aaaaaaaa-0000-4000-8000-000000000001");
    // la clé que l'app donnera au dossier = celle que le moteur compare (netzLauf : x.anlass === clé de l'objet, ou clé complète < 40)
    for (const v of [V[0], V[2], uuid]) {
      const dossier = kennungAus(startAnlass(v));
      const ob = anlassKennung(objektVon(v));
      expect(dossier === anlassKennung(v.anlass) || dossier === ob || dossier.endsWith(`_${ob}`), v.anlass).toBe(true);
      expect(dossier.length).toBeLessThan(40);
    }
  });

  it("⑧ rien ne démarre seul : au rendu, aucun geste n'est appelé", () => {
    const gesten = { starten: vi.fn() }; const repo = repoMit();
    html({ darfEntscheiden: true, modelle: M, funktionen: F, start: V, repo, gesten });
    expect(gesten.starten).not.toHaveBeenCalled();
    expect(repo.entscheiden).not.toHaveBeenCalled();
  });
});

describe("NETZ · la condition se lit sans notes internes", () => {
  it("chaque condition de lien, telle que l'écran la montre : ni M3, ni Schalter, ni D2/D4", async () => {
    const { DRAHT_VORSCHLAEGE } = await import("../../../lib/zwilling/drahtVorschlaege.js");
    const { wennText } = await import("../netzVorschlaege.js");
    for (const d of DRAHT_VORSCHLAEGE.filter((x) => x.wenn)) {
      const w = wennText(d.wenn);
      expect(w, d.id).not.toMatch(/\bM3\b|Schalter|\bD\d\b|tagesbericht:/);
      expect(w.length, d.id).toBeGreaterThan(3);
    }
  });
});

// Remarques de M3 (t26p) : ① « Neu geladen. » seulement sur une relecture réussie ; ② Mein Tagesbericht ne monte
//  les propositions que pour un profil du bureau ; ③ le commentaire G2 sur sa ligne.
describe("NETZ · remarques t26p", () => {
  const fs = () => import("node:fs").then((m) => m.default);
  const lire = async (f) => (await fs()).readFileSync(`${process.cwd()}/src/modules/tagesbericht/components/${f}`, "utf8");

  it("① « Erneut laden » : le succès n'est dit que si la relecture réussit", async () => {
    const src = await lire("NetzVorschlaege.jsx");
    expect(src).not.toMatch(/geste\(async \(\) => \(\{\}\), "Neu geladen\."\)/);
    expect(src).toMatch(/const ok = await Promise\.all\(\[laden\(\), standLaden\(\)\]\)\.then\(\(\[a\]\) => a\)\.finally\(\(\) => setLaeuft\(false\)\);/);
    expect(src).toMatch(/if \(ok\) setMeldung\(\{ fehler: false, text: tt\("Neu geladen\."\) \}\)/);
    expect(src).toMatch(/onClick=\{neuLaden\}/);
  });

  it("② sans profil du bureau, rien n'est monté (clé allumée) ; avec un profil, la clé décide", async () => {
    const { schalterLeserSetzen } = await import("../../../lib/schalterKarte.js");
    const { netzFuerProfil } = await import("../schalter.js");
    const karte = { "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "tagesbericht:netz": "an" };
    try {
      schalterLeserSetzen(() => karte);
      expect(netzFuerProfil("chefin")).toBe(true);
      for (const d of ["", null, undefined, "kein_profil", "mitarbeiter"]) expect(netzFuerProfil(d), String(d)).toBe(false);
      schalterLeserSetzen(() => ({ ...karte, "tagesbericht:netz": "aus" }));
      expect(netzFuerProfil("chefin")).toBe(false);
    } finally { schalterLeserSetzen(null); }
    const src = await lire("MeinTagesbericht.jsx");
    expect(src).not.toMatch(/<NetzVorschlaege/);   // HOTFIX (30.11) : le Büro ne voit plus la liste dans Mein Tagesbericht ; elle reste dans Abläufe (Leitung)
    expect(src).not.toMatch(/const netzAn = /);
  });

  it("③ le commentaire G2 est sur la ligne de ablaufAn", async () => {
    const src = await lire("MeinTagesbericht.jsx");
    expect(src).toMatch(/const ablaufAn = !nurLesen && tagesberichtAblaufAn\(\); {3}\/\/ G2 : /);
    expect(src).not.toMatch(/const netzAn = [^\n]*G2/);
  });
});

describe("NETZ · HU/TÜV (20261129900200)", () => {
  it("la source se lit en allemand : « HU/TÜV fällig » ; l'Anlass d'un UUID reste reconnaissable (moteur ; G2 : au survol, jamais en clair)", () => {
    const v = { id: "t1", tun: "starten", ablauf_id: "arbeitsunfall", draht_id: "S96", stufe: 1, stand: "offen",
      anlass: "fuhrpark:tuev_faellig:3f2a9c1e-7b4d-4e8f-9a01-23456789abcd.20261220", quelle: "ereignis:fuhrpark:tuev_faellig" };
    expect(vorschlagText(v, { modelle: M, funktionen: F }).quelle).toContain("HU/TÜV fällig");
    expect(objektVon(v)).toBe("3f2a9c1e-7b4d-4e8f-9a01-23456789abcd.20261220");
    expect(kennungAus(startAnlass(v))).toBe(anlassKennung(objektVon(v)));
    // G2 (vague 4) : reconnaissable par le MOTEUR (la clé ci-dessus) et par la GF au survol (title, data-anlass) — jamais en clair à l'écran
    const seite = renderToStaticMarkup(createElement(NetzVorschlaege, { jetzt: JETZT, darfEntscheiden: true, modelle: M, funktionen: F, start: [v], repo: repoMit(), gesten: {} }));
    expect(text(seite)).not.toContain("3f2a9c1e");
    expect(text(seite)).toContain("Anlass: Fahrzeug · Quelle: Ereignis · HU/TÜV fällig am 20.12.2026");
    expect(seite).toContain(`title="${v.anlass}"`); expect(seite).toContain(`data-anlass="${v.anlass}"`);
  });

  it("M3 t27p : « HU/TÜV fällig am TT.MM.JJJJ » (jour tiré de l'objet), le véhicule ni par plaque ni par nom (G2 : son id d'app en attribut seulement)", async () => {
    const { tuevText } = await import("../netzVorschlaege.js");
    const v = { id: "t2", tun: "starten", ablauf_id: "arbeitsunfall", draht_id: "S96", stufe: 1, stand: "offen", erstellt_am: "2026-11-29T01:20:58Z",
      anlass: "fuhrpark:tuev_faellig:fz1.20261215", quelle: "ereignis:fuhrpark:tuev_faellig" };
    const t = vorschlagText(v, { modelle: M, funktionen: F });
    expect(t.quelle).toBe("Ereignis · HU/TÜV fällig am 15.12.2026");
    expect(t.anlass).toBe("Fahrzeug");   // G2 (vague 4) : l'id d'app du véhicule ne se montre plus en clair (attribut seulement)
    expect(t.anlassRoh).toBe("fuhrpark:tuev_faellig:fz1.20261215");
    const seite = html({ darfEntscheiden: true, modelle: M, funktionen: F, start: [v], repo: repoMit(), gesten: {} });
    expect(seite).toContain("HU/TÜV fällig am 15.12.2026");
    expect(text(seite)).toContain("Anlass: Fahrzeug · Quelle");
    expect(text(seite)).not.toMatch(/20261215|fz1/);
    // un objet d'une autre forme, ou un jour illisible (G7) : le texte général, rien d'inventé
    for (const o of ["fz1", "fz1.20261200", "fz1.20261315", "fz1.2026121"]) expect(tuevText(o), o).toBeNull();
    expect(vorschlagText({ ...v, anlass: "fuhrpark:tuev_faellig:fz1" }).quelle).toBe("Ereignis · HU/TÜV fällig");
    // l'Anlass donné au départ reste l'objet complet (la clé du moteur), pas le texte de l'écran
    expect(startAnlass(v)).toBe("fuhrpark:tuev_faellig:fz1.20261215");
  });
});

describe("NETZ · Rückgabe mit Mangel (20261129901200)", () => {
  it("la source se lit « Ereignis · Rückgabe mit Mangel » ; l'Anlass dit « Rückgabe-Protokoll » (G2 : l'id du protocole en attribut seulement)", () => {
    const v = { id: "m1", tun: "starten", ablauf_id: "fahrzeug_schaden", draht_id: "S97", stufe: 1, stand: "offen",
      anlass: "fuhrpark:rueckgabe_mangel:p1", quelle: "ereignis:fuhrpark:rueckgabe_mangel" };
    const t = vorschlagText(v, { modelle: M, funktionen: F });
    expect(t.quelle).toBe("Ereignis · Rückgabe mit Mangel");
    expect(t.anlass).toBe("Rückgabe-Protokoll");   // G2 (vague 4) : la nature en mots ; l'id du protocole en attribut seulement
    expect(t.anlassRoh).toBe("fuhrpark:rueckgabe_mangel:p1");
    expect(t.wenn).toBe("Rückgabe-Protokoll mit neuem Mangel (nicht aus dem letzten Protokoll übernommen), in den letzten 30 Tagen, nicht widerrufen");
  });
});
