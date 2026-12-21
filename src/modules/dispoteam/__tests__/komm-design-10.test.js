// 08.11.2026 · KOMM-DESIGN-10 — le masquage du bloc du haut (demande de Proprietaire) : somme des compteurs cachés, mémoire par appareil.
import { describe, it, expect } from "vitest";
const { kopfZahlen, kopfZuLesen, kopfZuSchreiben, KOPF_KEY, QUICK } = await import("../komm/kommAnsicht.js");

const speicher = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)) }; };

describe("KOMM-DESIGN-10 · bloc du haut", () => {
  it("somme exacte : rail + Archiviert, Chats compté une fois", () => {
    const z = kopfZahlen({ zahl: { bell: 10, post: 3, aufg: 1, antr: 6, outbox: 0 }, chatsU: 5, archivU: 2 });
    expect(z.summe).toBe(27);
    expect(z.rot).toBe(false);
  });
  it("rouge si Dringend non lu ou Anforderung en retard ; jamais rouge à zéro", () => {
    expect(kopfZahlen({ zahl: {}, chatsU: 1, dringend: true }).rot).toBe(true);
    expect(kopfZahlen({ zahl: { outbox: 4 } }).rot).toBe(true);
    expect(kopfZahlen({ zahl: {}, dringend: true })).toEqual({ summe: 0, rot: false });
  });
  it("valeurs absentes ou fausses : 0", () => {
    expect(kopfZahlen({ zahl: { bell: "x", post: -2, aufg: null } }).summe).toBe(0);
    expect(kopfZahlen().summe).toBe(0);
  });
  it("masqué par défaut, mémorisé par appareil, stockage cassé = masqué", () => {
    const s = speicher();
    expect(kopfZuLesen(s)).toBe(true);
    kopfZuSchreiben(false, s); expect(s.getItem(KOPF_KEY)).toBe("auf"); expect(kopfZuLesen(s)).toBe(false);
    kopfZuSchreiben(true, s); expect(kopfZuLesen(s)).toBe(true);
    const kaputt = { getItem: () => { throw new Error("x"); }, setItem: () => { throw new Error("x"); } };
    expect(kopfZuLesen(kaputt)).toBe(true);
    expect(() => kopfZuSchreiben(false, kaputt)).not.toThrow();
  });
  it("QUICK : 7 réactions, ✅ en dernier (comme REAKTIONEN_SCHNELL)", () => {
    expect(QUICK).toHaveLength(7);
    expect(QUICK[6]).toBe("✅");
  });
});

// C.rel-cets (mineur sur 4c6d83ca18) : le banc klassen ne juge que les classes SEULES ; une classe KOMM posée à côté d'une autre
// (`rb2 km-rweiss km-umfrage`) pouvait perdre sa règle sans rougir. Ici : toute classe km-* écrite dans KOMM est définie dans kommRahmen.css.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
const KOMM = path.resolve(process.cwd(), "src/modules/dispoteam/komm");
export function kmFehlend(css, quellen) {
  const fehlt = new Set();
  for (const src of quellen) for (const m of src.matchAll(/\bkm-[a-z0-9-]*[a-z0-9]\b/g)) {
    const k = m[0];
    if (/^km-(comp-h|mx|my|unten|kopf-zeit|unter|eng|luft|rand|weit|halb|menu-z)$/.test(k)) continue;   // variables CSS, pas des classes
    if (!new RegExp("\\." + k + "(?![a-z0-9-])").test(css)) fehlt.add(k);
  }
  return [...fehlt];
}
describe("KOMM · chaque classe km-* écrite existe dans kommRahmen.css (classes multiples comprises)", () => {
  // KOMM-DESIGN-9 : les feuilles du dossier komm (kommRahmen.css + kommRubriken.css, importée par KommRubriken.jsx).
  const css = fs.readdirSync(KOMM).filter((f) => f.endsWith(".css")).map((f) => fs.readFileSync(path.join(KOMM, f), "utf8")).join("\n");
  const quellen = fs.readdirSync(KOMM).filter((f) => f.endsWith(".jsx")).map((f) => fs.readFileSync(path.join(KOMM, f), "utf8"));
  it("aucune classe km-* sans règle", () => { expect(kmFehlend(css, quellen)).toEqual([]); });
  it("mutant : la règle .km-umfrage retirée → rouge", () => {
    expect(kmFehlend(css.split(".km-umfrage").join(".km-xx"), quellen)).toContain("km-umfrage");
  });
});

const { textTeile, ohneZeichen, chatZeilen } = await import("../komm/kommAnsicht.js");
describe("E13 / E14 · aperçu des Eingänge, texte riche de la palette", () => {
  it("textTeile : *gras*, _italique_, ~barré~, `code`, lien, @mention ; le reste en texte", () => {
    expect(textTeile("Arbeitsbeginn erst um *8 Uhr*.")).toEqual([["", "Arbeitsbeginn erst um "], ["b", "8 Uhr"], ["", "."]]);
    expect(textTeile("ein _kleiner_ ~alter~ `x` Test @MA-13 https://josan.de/a")).toEqual([["", "ein "], ["i", "kleiner"], ["", " "], ["s", "alter"], ["", " "], ["code", "x"],
      ["", " Test "], ["mention", "@MA-13"], ["", " "], ["a", "https://josan.de/a"]]);
    expect(textTeile("snake_case_wort")).toEqual([["", "snake_case_wort"]]);
    expect(textTeile("javascript:alert(1)")).toEqual([["", "javascript:alert(1)"]]);
    expect(textTeile(null)).toEqual([]);
  });
  it("ohneZeichen : l'aperçu sans les marques (plain de la palette)", () => {
    expect(ohneZeichen("auf *14 Uhr*.")).toBe("auf 14 Uhr.");
  });
  // HOTFIX 09.11 (décision de Proprietaire, via A : « les messages automatiques du système ne doivent pas apparaître ») :
  //  les Eingänge sont un flux d'avis automatiques — plus de ligne dans Chats, ni aperçu, ni compteur (ils vivent dans Anfragen).
  it("Eingänge : plus de ligne dans la liste des chats (avis automatiques)", () => {
    const e = [{ id: "e1", art: "urlaub", abteilung: "verwaltung", ts: "2026-11-12T05:58:00Z", wer: "MA-17" }];
    const z = chatZeilen({ eingaenge: e, abteilungName: (id) => (id === "verwaltung" ? "Verwaltung" : "") });
    expect(z.find((r) => r.titel === "Eingänge von Mitarbeitern")).toBeUndefined();
    expect(z.filter((r) => r.u > 0)).toEqual([]);
  });
});

const { anforderungBezug } = await import("../komm/kommAnsicht.js");
const { anforderungEntwurf } = await import("../../anforderungen/dispoAnsicht.js");
describe("E8 · ＋ → Anforderung pose details.bezug.konv (serveur 270500)", () => {
  it("la source du fil : Alle, Brett, Ganzes Team = dispo_gruppe, groupe Team ; DM et autres : aucune", () => {
    expect(anforderungBezug("alle")).toEqual({ konv: "alle" });
    expect(anforderungBezug("brett")).toEqual({ konv: "brett" });
    expect(anforderungBezug("team")).toEqual({ konv: "dispo_gruppe" });
    expect(anforderungBezug("g:6F1C2A3B-0000-4000-8000-00000000AB12")).toEqual({ konv: "gruppe:6f1c2a3b-0000-4000-8000-00000000ab12" });
    expect(anforderungBezug("g:komm-dispo")).toBeNull();
    expect(anforderungBezug("dm:x@y.de")).toBeNull();
  });
  it("le brouillon porte details.bezug (konv, nachricht si donnée) ; sans source, aucune clé bezug", () => {
    const basis = { typ: "ln_anfordern", fristLokal: "2026-11-20T12:00", maIds: ["m1"] };
    expect(anforderungEntwurf({ ...basis, bezug: { konv: "dispo_gruppe" } }, "a1").anfrage.details.bezug).toEqual({ konv: "dispo_gruppe" });
    expect(anforderungEntwurf({ ...basis, bezug: { konv: "alle", nachricht: "komm-a3" } }, "a1").anfrage.details.bezug).toEqual({ konv: "alle", nachricht: "komm-a3" });
    expect(anforderungEntwurf(basis, "a1").anfrage.details).not.toHaveProperty("bezug");
    expect(anforderungEntwurf({ ...basis, bezug: {} }, "a1").anfrage.details).not.toHaveProperty("bezug");
  });
  it("DispoAnforderungen transmet la source au brouillon ; KommTeam ouvre le formulaire avec la source du fil", () => {
    const d = fs.readFileSync(path.resolve(process.cwd(), "src/modules/anforderungen/components/DispoAnforderungen.jsx"), "utf8");
    expect(d).toContain("anforderungEntwurf({ typ, fristLokal: frist, maIds: wahl, text, punkte, bezug }, id)");
    expect(d).toMatch(/<Neu [^>]*bezug=\{bezug\}/);
    const k = fs.readFileSync(path.resolve(process.cwd(), "src/modules/dispoteam/komm/KommTeam.jsx"), "utf8");
    expect(k).toContain("setAnfBezug(anforderungBezug(cur))");
    expect(k).toMatch(/<DispoAnforderungen [^>]*bezug=\{anfBezug\} startNeu/);
  });
  it("la ligne Dispo lit quelle (contrat KOMM_E8) : « name · n von m » ; n/m null (MA) → le nom seul ; quelle null → rien", async () => {
    const { anforderungZeile } = await import("../../anforderungen/dispoAnsicht.js");
    const { KOMM_E8 } = await import("../../../__tests__/team-dispo-server-k7/_vertrag.js");
    const q = { art: "gruppe", gruppe_typ: "team", konv: "gruppe:6f1c2a3b-0000-4000-8000-00000000ab12", m: 5, n: 2, nachricht: null, name: "Kolonne Nord" };
    expect(Object.keys(q).sort()).toEqual([...KOMM_E8.QUELLE]);
    const a = { id: "a1", typ: "ln_anfordern", gesamt: 5, erledigt: 2 };
    expect(anforderungZeile({ ...a, quelle: q }).quelle).toBe("Kolonne Nord · 2 von 5");
    expect(anforderungZeile({ ...a, quelle: { ...q, n: null, m: null } }).quelle).toBe("Kolonne Nord");
    expect(anforderungZeile({ ...a, quelle: null }).quelle).toBe("");
    expect(anforderungZeile(a).quelle).toBe("");
    const d = fs.readFileSync(path.resolve(process.cwd(), "src/modules/anforderungen/components/DispoAnforderungen.jsx"), "utf8");
    expect(d).toMatch(/z\.quelle && <small data-anker=\{"team\.anforderung\.quelle\." \+ z\.id\}>/);
  });
  it("270800 : stellen refusé (22023 « Quelle nicht verfügbar ») — le formulaire montre le message du serveur, il ne se ferme pas", async () => {
    const { vi } = await import("vitest");
    vi.resetModules();
    vi.doMock("../../../supabase.js", () => ({ supabase: { rpc: async () => ({ data: null, error: { code: "22023", message: "Quelle nicht verfügbar" } }) } }));
    const { anforderungenRepository } = await import("../../anforderungen/index.js");
    await expect(anforderungenRepository.stellen({ id: "a1", typ: "ln_anfordern", frist: "2026-11-20T11:00:00.000Z", an: ["m1"], details: { bezug: { konv: "alle", nachricht: "x" } } }))
      .rejects.toThrow("Quelle nicht verfügbar");
    vi.doUnmock("../../../supabase.js");
    const d = fs.readFileSync(path.resolve(process.cwd(), "src/modules/anforderungen/components/DispoAnforderungen.jsx"), "utf8");
    const senden = d.slice(d.indexOf("const senden = async"), d.indexOf("return (", d.indexOf("const senden = async")));
    expect(senden).toMatch(/catch \(e\) \{ setFehler\(\[klartextBreit\(\(e && e\.message\) \|\| "Nicht gespeichert"\)\]\); \}/);   // T44-I1 : via klartextBreit (AUS = identité)
    expect(senden.indexOf("onFertig()")).toBeLessThan(senden.indexOf("catch (e)"));
    expect(d).toMatch(/fehler\.length > 0 && <p className="dt-anf-fehler" role="alert"/);
  });
  it("K4-PLUS (Option hinzufügen) : « Senden » de l'Umfrage est fermé pendant l'envoi et sans formulaire valide ; l'envoi referme le panneau", () => {
    const m = fs.readFileSync(path.resolve(process.cwd(), "src/modules/dispoteam/komm/KommMenue.jsx"), "utf8");
    expect(m).toMatch(/<button type="submit" className="btn pri" disabled=\{busy \|\| !gueltig\} title=\{[^}]*\} data-anker="team\.umfrage\.senden"/);
    const k = fs.readFileSync(path.resolve(process.cwd(), "src/modules/dispoteam/komm/KommTeam.jsx"), "utf8");
    expect(k).toContain('const onUmfrageNeu = nurLesen || !uFaden ? null : (frage, optionen, mehrfach) => mit(async () => { await kommServer.umfrageAnlegen(uFaden, neueId(), frage, optionen, mehrfach, { nurLesen }); await uLaden(); setRechts(""); }');
    expect(k).toMatch(/busy=\{busy\}/);
  });
  it("charte 15:05Z : la Frist n'est plus un datetime-local natif — champ de date de la maison + heure (liste), même valeur « YYYY-MM-DDTHH:MM »", async () => {
    const { FRIST_ZEITEN } = await import("../../anforderungen/dispoAnsicht.js");
    expect(FRIST_ZEITEN[0]).toBe("06:00"); expect(FRIST_ZEITEN.at(-1)).toBe("20:00"); expect(FRIST_ZEITEN).toContain("12:00"); expect(FRIST_ZEITEN).toHaveLength(29);
    const d = fs.readFileSync(path.resolve(process.cwd(), "src/modules/anforderungen/components/DispoAnforderungen.jsx"), "utf8");
    expect(d).not.toMatch(/type="(datetime-local|date|time)"/);
    expect(d).toMatch(/<DatumFeld required value=\{frist\.slice\(0, 10\)\} onChange=\{\(e\) => setFrist\(e\.target\.value \? e\.target\.value \+ "T" \+ \(frist\.slice\(11, 16\) \|\| fristStandardZeit\(e\.target\.value\)\) : ""\)\}/);   // revue anforderungen 11.11, TRANCHÉ D4 : 12:00, sauf aujourd'hui après 12:00
    { const { fristStandardZeit } = await import("../../anforderungen/dispoAnsicht.js"); expect(fristStandardZeit("2026-11-20", new Date(2026, 10, 11, 15, 10))).toBe("12:00"); expect(fristStandardZeit("2026-11-11", new Date(2026, 10, 11, 15, 10))).toBe("15:30"); }
    expect(d).toMatch(/<JosanWahl value=\{frist\.slice\(11, 16\) \|\| "12:00"\} disabled=\{!frist\}/);
    expect(anforderungEntwurf({ typ: "ln_anfordern", fristLokal: "2026-11-20" + "T" + "14:30", maIds: ["m1"] }, "a1").anfrage.frist).toBe(new Date("2026-11-20T14:30").toISOString());
  });
  it("C (A 15:35Z) : un bouton désactivé dit pourquoi — Senden de l'Umfrage, options du sondage, Zusagen du Termin (title conditionnel)", () => {
    const m = fs.readFileSync(path.resolve(process.cwd(), "src/modules/dispoteam/komm/KommMenue.jsx"), "utf8");
    const k = fs.readFileSync(path.resolve(process.cwd(), "src/modules/dispoteam/komm/KommTeam.jsx"), "utf8");
    expect(m).toContain('disabled={busy || !gueltig} title={busy ? tt("Wird gesendet …") : !gueltig ? tt("Frage und mindestens zwei verschiedene Antworten eingeben") : ""}');
    expect(k).toContain('disabled={busy || m.poll.geschlossen || !onAbstimmen} title={m.poll.geschlossen ? tt("Umfrage beendet") : !onAbstimmen ? tt("Nur Ansicht — abstimmen nicht möglich") : busy ? tt("Wird gespeichert …") : ""}');
    expect(k).toContain('disabled={busy || !onZusagen || m.event.abgesagt} title={m.event.abgesagt ? tt("Termin abgesagt") : !onZusagen ? tt("Nur Ansicht — zusagen nicht möglich") : busy ? tt("Wird gespeichert …") : ""}');
    // aucun <button … disabled={…}> de ces deux fichiers sans title (sauf ceux qui en portent déjà un)
    for (const [f, src] of [["KommMenue", m], ["KommTeam", k]])
      for (const b of src.match(/<button\b[^>]*\bdisabled=\{[^>]*>/g) || []) expect(b, f + " : " + b.slice(0, 90)).toMatch(/\btitle=/);
  });
});
