// ============================================================
//  Z1 · HOTFIX 5 bis (13.12.2026) — la chaîne du Mitarbeiter (concept ch. 6 « Terrain »), clé ma:zwilling_einfach_1213.
//   ① tout est bon : UNE ligne « Alles bereit für Mo 14.12. » ;
//   ② pas lu : « noch nicht bekannt », jamais un faux ✓ ;
//   ③ chaque maillon : Fahrt (il conduit, permis, véhicule ; on le prend ; rien), Unterkunft (seulement s'il en a une),
//      Material, Dokumente (la pièce qui expire et la Schicht qu'il perdrait ; à signer ; Aushänge) ;
//   ④ aucun mot de bureau, aucun montant ; ⑤ la carte : une ligne par maillon, l'état en forme + mot, puis l'action.
//  Données inventées.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { maKette, tagKurz, NICHT_BEKANNT, naechsterSchritt } from "../../modules/maHeute/maKette.js";
import { DeinStandKetteKarte, BUERO_WOERTER } from "../../modules/maHeute/components/DeinStand.jsx";

const SCHICHT = { datum: "2026-12-14", von: "07:00", ort: "Karlsruhe Gbf", duFaehrst: true };
const GUT = { schicht: SCHICHT, fahrt: null, fahrzeug: { kennzeichen: "KA-JS 214" }, fuehrerschein: { status: "gueltig" },
  unterkunft: { name: "Pension Muster", bis: "2026-12-16" }, material: [], dokumente: { ablauf: [], unterschreiben: 0, aushaenge: 0 }, heute: "2026-12-13" };
const g = (k, id) => k.glieder.find((x) => x.id === id);
const text = (h) => h.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();

describe("① tout est bon", () => {
  it("bereit : une seule ligne, le jour court de Berlin", () => {
    const k = maKette(GUT);
    expect(k.bereit).toBe(true);
    expect(k.titel).toBe("Alles bereit für Mo 14.12.");
    expect(text(renderToStaticMarkup(createElement(DeinStandKetteKarte, { kette: k })))).toBe("Alles bereit für Mo 14.12.");
    expect(tagKurz("2026-12-20")).toBe("So 20.12.");
  });
  it("aucune Schicht : « Keine Schicht geplant », et « Alles erledigt » quand les pièces vont bien", () => {
    const k = maKette({ ...GUT, schicht: null });
    expect(g(k, "schicht")).toMatchObject({ wert: "Keine Schicht geplant", stand: "info" });
    expect(k.glieder.map((x) => x.id)).toEqual(["schicht", "dokumente"]);
    expect(k.titel).toBe("Alles erledigt");
  });
});

describe("② pas lu = « noch nicht bekannt »", () => {
  it("rien de lu : chaque maillon le dit, la chaîne n'est jamais « bereit »", () => {
    const k = maKette({ schicht: SCHICHT, dokumente: {} });
    expect(k.bereit).toBe(false);
    for (const id of ["fahrt", "unterkunft", "material", "dokumente"]) expect(g(k, id).stand, id).toBe("ungemessen");
    expect(g(k, "unterkunft").wert).toBe(NICHT_BEKANNT);
    expect(g(k, "fahrt").wert).toBe("Du fährst · Führerschein noch nicht bekannt");
    expect(maKette({}).glieder[0]).toMatchObject({ id: "schicht", wert: NICHT_BEKANNT, stand: "ungemessen" });
    const h = renderToStaticMarkup(createElement(DeinStandKetteKarte, { kette: k }));
    expect(h).not.toMatch(/data-stand="ok"[^>]*data-anker="dein-stand\.(fahrt|unterkunft|material|dokumente)"/);
  });
});

describe("③ les maillons", () => {
  it("Fahrt : il conduit avec son véhicule ; permis qui expire → à vérifier ; expiré → dringend, sa Fahrt tombe", () => {
    expect(g(maKette(GUT), "fahrt")).toMatchObject({ wert: "Du fährst · KA-JS 214", stand: "ok" });
    expect(g(maKette({ ...GUT, fuehrerschein: { status: "laeuft_ab", tage: 9 } }), "fahrt")).toMatchObject({ wert: "Du fährst · KA-JS 214 · Führerschein läuft in 9 Tagen ab", stand: "warn" });
    expect(g(maKette({ ...GUT, fuehrerschein: { status: "abgelaufen" } }), "fahrt")).toMatchObject({ stand: "gefahr", hinweis: "Ohne gültigen Führerschein fällt deine Fahrt am Mo 14.12. weg." });
    expect(g(maKette({ ...GUT, fahrzeug: null }), "fahrt")).toMatchObject({ wert: "Du fährst — noch kein Fahrzeug", stand: "warn" });
    // aucun permis ENREGISTRÉ : on ne dit pas qu'il n'en a pas, on lui demande de le montrer
    expect(g(maKette({ ...GUT, fuehrerschein: { status: "fehlt" } }), "fahrt")).toMatchObject({ wert: "Du fährst · KA-JS 214 — Führerschein nicht hinterlegt".replace(" · KA-JS 214 —", " · KA-JS 214 —"), stand: "gefahr", hinweis: "Bitte vorzeigen, sonst fällt deine Fahrt am Mo 14.12. weg." });
  });
  it("Fahrt : quelqu'un le prend ; Mitfahrt abgesagt ; rien d'inscrit (neutre, pas un problème)", () => {
    const mit = { ...GUT, schicht: { ...SCHICHT, duFaehrst: false } };
    expect(g(maKette({ ...mit, fahrt: { binFahrer: false, fahrer: "Arvid Muster" } }), "fahrt")).toMatchObject({ wert: "Mit Arvid Muster", stand: "ok" });
    expect(g(maKette({ ...mit, fahrt: { binFahrer: false, abgesagt: true } }), "fahrt")).toMatchObject({ stand: "warn" });
    expect(g(maKette({ ...mit, fahrt: null }), "fahrt")).toMatchObject({ wert: "Keine Mitfahrt eingetragen", stand: "info" });
    expect(g(maKette({ ...mit, schicht: { ...SCHICHT, duFaehrst: false, mit: "Arvid Brachfeld" }, fahrt: null }), "fahrt")).toMatchObject({ wert: "Mit Arvid Brachfeld", stand: "ok" });
    expect(maKette({ ...mit, fahrt: null }).bereit).toBe(true);
  });
  it("Unterkunft : seulement s'il en a une ; Material : celui de la Schicht (information, pas un problème)", () => {
    expect(g(maKette(GUT), "unterkunft")).toMatchObject({ wert: "Pension Muster · bis Mi 16.12.", stand: "ok" });
    expect(g(maKette({ ...GUT, unterkunft: null }), "unterkunft")).toBeUndefined();
    const m = g(maKette({ ...GUT, material: [{ name: "Warnweste" }, { name: "Signalhorn", menge: 2 }, { name: "Helm" }, { name: "Lampe" }] }), "material");
    expect(m).toMatchObject({ wert: "Für die Schicht: Warnweste, 2× Signalhorn, Helm +1", stand: "info" });
    expect(g(maKette({ ...GUT, material: [] }), "material")).toMatchObject({ wert: "Nichts eingetragen", stand: "ok" });
  });
  it("Dokumente : la pièce qui expire et la Schicht qu'il perdrait ; déjà échue ; à signer ; Aushänge", () => {
    const bald = maKette({ ...GUT, dokumente: { ablauf: [{ name: "Sehtest G25", bis: "2026-12-20", schichtTage: ["2026-12-21"], sperrt: true }], unterschreiben: 0, aushaenge: 0 } });
    expect(g(bald, "dokumente")).toMatchObject({ wert: "Sehtest G25 läuft am 20.12.2026 ab — sonst fällt deine Schicht am Mo 21.12. weg", stand: "gefahr" });
    const vorbei = maKette({ ...GUT, dokumente: { ablauf: [{ name: "Sehtest G25", bis: "2026-12-12", schichtTage: ["2026-12-14", "2026-12-15"], sperrt: true }], unterschreiben: 2, aushaenge: 1 } });
    expect(g(vorbei, "dokumente").wert).toBe("Sehtest G25 ist am 12.12.2026 abgelaufen — deine Schicht am Mo 14.12. fällt weg (und 1 weitere Schicht) · 2 zum Unterschreiben · 1 Aushang zu lesen");
    // 23.12. (ohne Sperre kein Blockieren) : la même pièce sans Sperre activée est un rappel
    const nurErinnerung = maKette({ ...GUT, dokumente: { ablauf: [{ name: "Sehtest G25", bis: "2026-12-12", schichtTage: ["2026-12-14"], sperrt: false }], unterschreiben: 0, aushaenge: 0 } });
    expect(g(nurErinnerung, "dokumente")).toMatchObject({ wert: "Sehtest G25 ist am 12.12.2026 abgelaufen — deine Schicht bleibt geplant", stand: "warn" });
    const ohneSchicht = maKette({ ...GUT, dokumente: { ablauf: [{ name: "Erste Hilfe", bis: "2027-01-31", schichtTage: [] }], unterschreiben: 0, aushaenge: 2 } });
    expect(g(ohneSchicht, "dokumente")).toMatchObject({ wert: "Erste Hilfe läuft am 31.01.2027 ab · 2 Aushänge zu lesen", stand: "warn" });
  });
});

describe("④ ⑤ les mots et la carte", () => {
  const VOLL = { ...GUT, fuehrerschein: { status: "laeuft_ab", tage: 9 }, material: [{ name: "Warnweste" }],
    dokumente: { ablauf: [{ name: "Sehtest G25", bis: "2026-12-12", schichtTage: ["2026-12-14"], sperrt: true }], unterschreiben: 2, aushaenge: 1 } };
  it("aucun mot de bureau, aucun montant", () => {
    for (const w of [GUT, VOLL, { schicht: SCHICHT, dokumente: {} }]) {
      const t = text(renderToStaticMarkup(createElement(DeinStandKetteKarte, { kette: maKette(w), jetzt: { verb: "Tankbeleg", sub: "KA-118 · 68,40 € · +1", tuer: () => {} } })));
      for (const b of BUERO_WOERTER) expect(t, b).not.toContain(b);
      expect(t).not.toMatch(/€|EUR/);
    }
  });
  it("une ligne par maillon, l'état en forme + mot, puis l'action avec son bouton", () => {
    // Z1 13.12 (suite HF5 bis) : « Als Nächstes » prend le maillon le plus grave — la pièce échue qui fait tomber la Schicht
    // passe avant la signature de « Für dich » ; sa porte est la page Nachweise du Profil.
    const h = renderToStaticMarkup(createElement(DeinStandKetteKarte, { kette: maKette(VOLL), jetzt: { verb: "Dokumente zur Unterschrift", zahl: 2, sub: "LN BS-021", tuer: () => {} }, tueren: { profil: () => {} } }));
    expect(text(h)).toBe("Dein Stand für Mo 14.12. Schicht Mo 14.12. · 07:00 · Karlsruhe Gbf Fahrt bitte prüfen Du fährst · KA-JS 214 · Führerschein läuft in 9 Tagen ab "
      + "Unterkunft Pension Muster · bis Mi 16.12. Material Für die Schicht: Warnweste Dokumente dringend Sehtest G25 ist am 12.12.2026 abgelaufen — deine Schicht am Mo 14.12. fällt weg · 2 zum Unterschreiben · 1 Aushang zu lesen "
      + "Als Nächstes Sehtest G25 erneuern Ist am 12.12.2026 abgelaufen — deine Schicht am Mo 14.12. fällt weg Nachweise öffnen");
    expect((h.match(/class="zp-st" data-stand=/g) || []).length).toBe(5);
    expect(h).toContain('data-geste="dein-stand.jetzt"');
    expect(renderToStaticMarkup(createElement(DeinStandKetteKarte, { kette: maKette(VOLL), nurLesen: true }))).toBe("");
  });
});

describe("⑥ « Als Nächstes » = le maillon le plus grave (Z1 13.12, même clé)", () => {
  const SIGNATUR = { verb: "Dokumente zur Unterschrift", zahl: 2, sub: "LN BS-021", tuer: () => {} };
  const FEHLT = { ...GUT, fuehrerschein: { status: "fehlt" }, dokumente: { ablauf: [], unterschreiben: 2, aushaenge: 0 } };
  it("un permis non hinterlegt qui fait tomber la Fahrt passe avant une signature ; sa porte : le Team", () => {
    const wege = [];
    const n = naechsterSchritt(maKette(FEHLT), SIGNATUR, { chat: () => wege.push("chat"), profil: (a) => wege.push(a) });
    expect(n).toMatchObject({ quelle: "kette", glied: "fahrt", stand: "gefahr", verb: "Führerschein vorzeigen", sub: "Sonst fällt deine Fahrt am Mo 14.12. weg", knopf: "Im Team melden" });
    n.tuer();
    expect(wege).toEqual(["chat"]);
  });
  it("gefahr avant warn, quel que soit l'ordre de la chaîne ; warn avant « Für dich »", () => {
    const w = { ...GUT, fahrzeug: null, dokumente: { ablauf: [{ name: "Sehtest G25", bis: "2026-12-20", schichtTage: ["2026-12-21"], sperrt: true }], unterschreiben: 1, aushaenge: 0 } };
    expect(naechsterSchritt(maKette(w), SIGNATUR, {})).toMatchObject({ glied: "dokumente", stand: "gefahr", verb: "Sehtest G25 erneuern" });
    const nurWarn = { ...GUT, fuehrerschein: { status: "laeuft_ab", tage: 9 }, dokumente: { ablauf: [], unterschreiben: 2, aushaenge: 0 } };
    expect(naechsterSchritt(maKette(nurWarn), SIGNATUR, {})).toMatchObject({ glied: "fahrt", stand: "warn", verb: "Führerschein verlängern" });
  });
  it("sans maillon grave : la tâche de « Für dich », telle quelle ; sans rien : null", () => {
    const k = maKette({ ...GUT, dokumente: { ablauf: [], unterschreiben: 2, aushaenge: 0 } });
    expect(naechsterSchritt(k, SIGNATUR, {})).toMatchObject({ quelle: "fuerdich", verb: "Dokumente zur Unterschrift", zahl: 2 });
    expect(naechsterSchritt(maKette(GUT), null, {})).toBe(null);
    expect(naechsterSchritt(maKette({ ...GUT, fahrzeug: undefined }), null, {})).toBe(null);   // pas lu (ungemessen) : jamais une action inventée
  });
  it("la pièce échue ouvre la page Nachweise du Profil ; sans porte, pas de bouton", () => {
    const wege = [];
    const VOLLK = maKette({ ...GUT, dokumente: { ablauf: [{ name: "G25", bis: "2026-12-12", schichtTage: ["2026-12-14"], sperrt: true }], unterschreiben: 0, aushaenge: 0 } });
    naechsterSchritt(VOLLK, null, { profil: (a) => wege.push(a) }).tuer();
    expect(wege).toEqual(["mitarbeiter-nachweise"]);
    expect(naechsterSchritt(VOLLK, null, {}).tuer).toBeUndefined();
    const h = renderToStaticMarkup(createElement(DeinStandKetteKarte, { kette: maKette(FEHLT), jetzt: SIGNATUR, tueren: { chat: () => {} } }));
    expect(text(h)).toContain("Als Nächstes Führerschein vorzeigen Sonst fällt deine Fahrt am Mo 14.12. weg Im Team melden");
    for (const b of BUERO_WOERTER) expect(text(h), b).not.toContain(b);
  });
});
