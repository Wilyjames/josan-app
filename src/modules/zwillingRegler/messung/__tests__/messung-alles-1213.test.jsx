// ============================================================
//  MESURE (Z1, 13.12.2026) — le côté écran de zwilling:messung_alles_1213.
//   ① AUS : « Mein Regelkreis » d'hier au caractère près pour les 15 profils (clé absente / « aus ») ; profilZieleVoll
//      sans ctx.messung rend exactement l'objet d'hier
//   ② AN : chaque objectif du tableau reçoit sa source nommée ; mesuré → erreicht / Abweichung au chiffre près ;
//      source vide → « Noch keine Messung seit <Datum> » (jamais « erreicht ») ; source non lue → « nicht gemessen »
//   ③ sources de l'écran : ausser_lv (règle N3), schalter_fiche (manifeste à jour)
//   ④ rendu : gestes sous l'objectif (vue d'hier et vue premium), pas de select ni de champ date, pas de #000
//  À jouer en UTC puis en Europe/Berlin. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";   // C3 K-ROUGES-ESSAI-B : manifeste prouvé par son script (--pruefen)
import process from "node:process";

const KEY = "zwilling:messung_alles_1213";
const LS = "zwilling:leitstand_voll_1213";
const PREMIUM = "zwilling:premium_ueberall_1213";
const HEUTE = "2026-12-13";
const ALLE = ["master", "chefin", "teamleiter", "einsatzleiter", "statistiker", "kraftstoff", "fuhrpark", "verwaltung", "lohn",
  "material", "lnb", "projektmanager", "unterkunft", "fahrgemeinschaft", "qm"];
const KOMPASS = { gelesen: true, aufgaben: [], stumm: [] };

async function lade(karte) {
  vi.resetModules();
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; }, clear: () => ls.clear() });
  const F = await import("../../../../data/backendFlag.js");
  F._readFromFuerBank(karte);
  const S = await import("../../../../lib/schalterKarte.js");
  S.schalterLeserSetzen(() => karte);
}
vi.setConfig({ testTimeout: 180000 });
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

import { MESSUNG } from "./messungDaten.js";

const zielVon = (res, id) => res.ziele.find((z) => z.id === id);

describe("① AUS : l'écran d'hier", () => {
  it("profilZieleVoll sans ctx.messung : l'objet d'hier, pour les 15 profils", async () => {
    await lade({ [LS]: "an" });
    const { profilZieleVoll } = await import("../../leitstand/ziele.js");
    for (const p of ALLE) {
      const a = profilZieleVoll(p, KOMPASS, { heute: HEUTE });
      const b = profilZieleVoll(p, KOMPASS, { heute: HEUTE, messung: undefined });
      expect(b).toEqual(a);
      expect(J(a)).not.toMatch(/gesten|Quelle: /);
    }
  });
  it("Mein Regelkreis : même HTML clé absente ou « aus » (vue d'hier et vue premium)", async () => {
    for (const prem of [{}, { [PREMIUM]: "an" }]) {
      const html = async (karte) => {
        await lade({ [LS]: "an", ...prem, ...karte });
        const { profilZieleVoll } = await import("../../leitstand/ziele.js");
        const { ProfilZieleVollAnsicht } = await import("../../leitstand/ProfilZieleVoll.jsx");
        return ALLE.map((p) => r(h(ProfilZieleVollAnsicht, { drole: p, r: profilZieleVoll(p, KOMPASS, { heute: HEUTE }) }))).join("\n");
      };
      const ohne = await html({});
      expect(await html({ [KEY]: "aus" })).toBe(ohne);
      expect(ohne).not.toContain("zwilling.messung");
    }
  });
});
const J = (x) => JSON.stringify(x);

describe("② AN : chaque objectif a sa source", () => {
  const mit = async (profil, messung = MESSUNG, extra = {}) => {
    await lade({ [LS]: "an", [KEY]: "an" });
    const { profilZieleVoll } = await import("../../leitstand/ziele.js");
    return profilZieleVoll(profil, KOMPASS, { heute: HEUTE, jetzt: "2026-12-13T09:00:00Z", messung, ...extra });
  };
  it("plus aucun objectif « noch nicht messbar » chez les profils du tableau", async () => {
    for (const p of ["master", "lohn", "projektmanager", "fuhrpark", "material", "unterkunft", "fahrgemeinschaft", "statistiker", "verwaltung", "qm", "chefin"]) {
      const res = await mit(p);
      expect(res.ziele.filter((z) => z.stand === "nicht_messbar").map((z) => z.id), p).toEqual([]);
    }
  });
  it("254 / 255 Admin : diagnose 1 cas ; schalter_fiche erreicht ; sources nommées", async () => {
    const res = await mit("master");
    expect([zielVon(res, "diagnose").stand, zielVon(res, "diagnose").spaet]).toEqual(["abweichung", 1]);
    expect(zielVon(res, "diagnose").grund).toMatch(/^Quelle: Fehlerzähler/);
    expect(zielVon(res, "schalter_fiche").stand).toBe("erreicht");
    expect(zielVon(res, "schalter_fiche").grund).toMatch(/Schalter-Verzeichnis/);
  });
  it("ligne 50 Admin : la condition System dans sa propre unité — Planzeilen et Belege, jamais en heures ; vide : « Noch keine Messung », jamais « erreicht »", async () => {
    const res = await mit("master");
    const dq = zielVon(res, "datenqualitaet"), lx = zielVon(res, "lexoffice");
    expect([dq.stand, dq.spaet, lx.stand, lx.spaet]).toEqual(["abweichung", 1, "abweichung", 1]);
    expect(dq.grund).toMatch(/Einheit: Planzeilen mit Namen ohne Personen-ID/);
    expect(lx.grund).toMatch(/Einheit: Belege/);
    expect([dq.stunden, lx.stunden]).toEqual([null, null]);
    const leer = await mit("master", { ...MESSUNG, quellen: { ...MESSUNG.quellen, lexoffice: { basis: 0, faelle: [], seit: "2026-12-01" } } });
    expect(zielVon(leer, "lexoffice").stand).toBe("nicht_gemessen");
    expect(zielVon(leer, "lexoffice").grund).toMatch(/^Noch keine Messung seit 01\.12\.2026/);
    await lade({});
    const { profilZieleVoll } = await import("../../leitstand/ziele.js");
    const aus = profilZieleVoll("master", KOMPASS, { heute: HEUTE });
    expect(aus ? aus.ziele.map((z) => z.id) : []).not.toContain("lexoffice");
  });
  it("268 Lohn : AU 1 cas + faits d'absence 28 jours ; 241 Vorschuss : 1 cas en retard (2 Werktage)", async () => {
    const res = await mit("lohn");
    const au = zielVon(res, "au_3t");
    expect([au.stand, au.spaet]).toEqual(["abweichung", 1]);
    expect(au.grund).toBe("Quelle: Abwesenheiten (Krankmeldung ohne AU, ab 3 Tagen) · 28 Tage: 3 Krankmeldungen, 14 Fehltage");
    const v = zielVon(res, "vorschuss_2t");
    expect(v.schwelle).toMatchObject({ wert: 2, einheit: "werktage" });
    expect([v.stand, v.imTakt]).toEqual(["erreicht", 1]);   // demandé hier (samedi) : 0 Werktag au dimanche 13.12
  });
  it("241 GF : la part Vorschuss vient du serveur, les règles restent", async () => {
    const res = await mit("chefin");
    const e = zielVon(res, "entscheidung_2t");
    expect(e.grund).toMatch(/Anträge \(Vorschuss/);
    expect(["erreicht", "abweichung"]).toContain(e.stand);
  });
  it("287 PM : 12 Std. hors LV, mesurées (pas « geschätzt »)", async () => {
    const z = zielVon(await mit("projektmanager"), "ausser_lv");
    expect([z.stand, z.stunden, z.stundenArt]).toEqual(["abweichung", 12, "gemessen"]);
  });
  it("299 Fuhrpark : 4 dossiers, tous traités → erreicht ; 276 Verwaltung vide → « Noch keine Messung seit 01.12.2026 »", async () => {
    expect(zielVon(await mit("fuhrpark"), "schaden").stand).toBe("erreicht");
    const v = zielVon(await mit("verwaltung"), "unfall");
    expect(v.stand).toBe("nicht_gemessen");
    expect(v.grund).toBe("Noch keine Messung seit 01.12.2026 · Quelle: Verbandbuch (bearbeitet)");
    expect(v.text).toBe("Jeder Arbeitsunfall im Verbandbuch bearbeitet");
  });
  it("324 QM : objectif ajouté, 1 cas", async () => {
    const z = zielVon(await mit("qm"), "unfall_ursache");
    expect([z.stand, z.spaet]).toEqual(["abweichung", 1]);
  });
  it("305 Material : Mietmaterial 1 cas ; l'objectif voisin (Rückgaben) inchangé", async () => {
    const res = await mit("material");
    expect([zielVon(res, "miete").stand, zielVon(res, "miete").spaet]).toEqual(["abweichung", 1]);
    expect(zielVon(res, "rueckgabe_ende").grund).toBe(null);
  });
  it("310 Unterkunft : aa en retard (Frist 2 Werktage), bb im Takt ; deux gestes ; 311 : 1 maison-semaine", async () => {
    const res = await mit("unterkunft");
    const a = zielVon(res, "anpassung");
    expect([a.stand, a.spaet, a.imTakt]).toEqual(["abweichung", 1, 1]);
    expect(a.gesten.map((g) => [g.ref, g.knopf])).toEqual([["aa", "Belegung angepasst"], ["bb", "Belegung angepasst"]]);
    expect([zielVon(res, "leer").stand, zielVon(res, "leer").spaet]).toEqual(["abweichung", 1]);
  });
  it("310 : la Frist réglée par la Leitung l'emporte", async () => {
    const res = await mit("unterkunft", MESSUNG, { fristen: [{ art: "objektiv", element: "anpassung", portee: "firma", wert: 5, einheit: "werktage" }] });
    expect(zielVon(res, "anpassung")).toMatchObject({ stand: "erreicht", imTakt: 2 });
  });
  it("315 Fahrgemeinschaft : 4 personnes, toutes confirmées → erreicht", async () => {
    expect(zielVon(await mit("fahrgemeinschaft"), "fahrt_person").stand).toBe("erreicht");
  });
  it("327 Statistiker : jamais vérifié = en retard « ohne Datum » ; vérifié il y a 2 jours = im Takt", async () => {
    const z = zielVon(await mit("statistiker"), "wirtschaft");
    expect([z.stand, z.spaet, z.imTakt, z.unbekannt]).toEqual(["abweichung", 1, 1, 1]);
    expect(z.gesten.map((g) => g.knopf)).toEqual(["Wirtschaftlichkeit geprüft", "Wirtschaftlichkeit geprüft"]);
  });
  it("124 Notation, une seule source : la mesure compte (un en retard, un im Takt) et mène à la Notation ; elle ne propose ni ne pose", async () => {
    const z = zielVon(await mit("einsatzleiter"), "notenpunkte");
    expect([z.stand, z.spaet, z.imTakt]).toEqual(["abweichung", 1, 1]);
    expect(z.gesten.map((g) => [g.knopf, g.view])).toEqual([["In der Notation entscheiden", "notation"], ["In der Notation entscheiden", "notation"]]);
    expect(J(z)).not.toMatch(/vorschlag|delta|Annehmen|Ablehnen/);
    await lade({ [LS]: "an", [KEY]: "an" });
    const { ProfilZieleVollAnsicht } = await import("../../leitstand/ProfilZieleVoll.jsx");
    const { profilZieleVoll } = await import("../../leitstand/ziele.js");
    const rr = profilZieleVoll("einsatzleiter", KOMPASS, { heute: HEUTE, messung: MESSUNG });
    const html = r(h(ProfilZieleVollAnsicht, { drole: "einsatzleiter", r: rr, onGehZu: () => {} }));
    expect(html).toContain("In der Notation entscheiden");
    expect(html).toContain('data-view="notation"');
    expect(html).not.toMatch(/Annehmen|Ablehnen/);
    expect(r(h(ProfilZieleVollAnsicht, { drole: "einsatzleiter", r: rr }))).not.toContain("In der Notation entscheiden");   // sans navigation : le texte seul
    expect(zielVon(await mit("chefin"), "notenpunkte").stand).toBe("abweichung");
  });
  it("124 : plus aucune porte qui pose un point depuis la mesure ; le lien appelle la navigation, aucun RPC", async () => {
    await lade({ [KEY]: "an" });
    const { messungPorten } = await import("../laden.js");
    expect(messungPorten(async () => ({})).punktBuchen).toBeUndefined();
    vi.doMock("react", async (orig) => { const R = await orig(); return { ...R, default: R, useState: (v) => [v, () => {}] }; });
    const { default: MessungGesten } = await import("../MessungGesten.jsx");
    vi.doUnmock("react");
    const aufrufe = [];
    const el = MessungGesten({ gesten: [{ art: "notation", ref: "tb:a1", text: "x", knopf: "In der Notation entscheiden", view: "notation" }],
      onGehZu: (z) => aufrufe.push(z), porten: { gesteSetzen: async () => { aufrufe.push("rpc"); } } });
    const finde = (n) => (n && n.props && n.props["data-geste"] === "messung-gehe-zu" ? n : [].concat(n && n.props ? n.props.children : []).flat(9).map(finde).find(Boolean));
    finde(el).props.onClick();
    expect(aufrufe).toEqual([{ view: "notation", anker: null }]);
  });
  it("source non lue → « nicht gemessen » ; jamais « erreicht » sans mesure ; « Alles erledigt » jamais faux", async () => {
    const res = await mit("material", { quellen: {}, lokal: {}, gelesen: false });
    expect(zielVon(res, "miete").stand).toBe("nicht_gemessen");
    expect(zielVon(res, "miete").grund).toMatch(/gerade nicht gelesen$/);
    expect(res.alleWahr).toBe(false);
  });
});

describe("③ sources de l'écran", () => {
  it("ausserLvMessen : la règle de N3 (funktion_fremd), heures, projets inactifs ignorés", async () => {
    const { ausserLvMessen } = await import("../laden.js");
    const logik = {
      projektIst: ({ projekt }) => ({ id: projekt.id }),
      nachtragKandidaten: ({ projekt }) => (projekt.id === "p1" ? [{ typ: "funktion_fremd", ref: "ff:150", menge: 12.25 }, { typ: "stunden", ref: "st:110", menge: 4 }] : []),
    };
    const m = ausserLvMessen([{ id: "p1", titel: "A7 Nord" }, { id: "p2", titel: "B" }, { id: "p3", archiviert: true }], { weeks: [], logik });
    expect(m).toEqual({ basis: 2, faelle: [{ id: "ohne-lv:p1:150", text: "A7 Nord · Funktion 150: 12,3 Std. ohne LV-Position", stunden: 12.3 }] });
    expect(ausserLvMessen(null, { logik })).toBe(null);
  });
  it("schalter_fiche : le manifeste est à jour et ne montre aucune clé à l'écran", async () => {
    const datei = JSON.parse(fs.readFileSync(path.join(process.cwd(), "src/modules/zwillingRegler/messung/schalterManifest.json"), "utf8"));
    // C3 K-ROUGES-ESSAI-B (19.12) : dans le worker, la suite CACHE la paie aux parcours (setup-paie-wache, COORD 07:38Z) — le contrôle de
    // l'instantané gesperrt.json (liste des NOMS de paie) y verrait 0 nom et s'arrête. L'actualité est donc prouvée par le script lui-même,
    // dans son processus (aucune paie lue, le surveillant suit par NODE_OPTIONS) : --pruefen = comparaison À L'OCTET (plus strict que toEqual).
    const pruefen = execFileSync(process.execPath, ["scripts/messung-schalter-manifest.mjs", "--pruefen"], { cwd: process.cwd(), encoding: "utf8" });
    expect(pruefen).toMatch(/schalterManifest\.json aktuell/);   // AUTO-LN 14.12, #255 : rouge si non régénéré — node scripts/messung-schalter-manifest.mjs
    expect(datei.schalter).toBeGreaterThan(800);
    expect(datei.ohneFiche.every((x) => /^[0-9a-f]{10}$/.test(x))).toBe(true);   // aucune clé en clair dans l'app
    const { schalterFicheMessen } = await import("../laden.js");
    const m = schalterFicheMessen(datei);
    expect(m.basis).toBe(datei.schalter);
    expect(new Set(m.faelle.map((f) => f.text))).toEqual(new Set([...(datei.ohneFiche.length ? ["Schalter ohne Fiche"] : []), ...(datei.ohneRueckweg.length ? ["Fiche ohne Rückweg"] : [])]));
  });
  it("messungLesen : serveur tombé → aucune source serveur (jamais un zéro), l'écran garde les siennes", async () => {
    await lade({ [KEY]: "an" });
    const { messungLesen } = await import("../laden.js");
    const m = await messungLesen("lnb", { porten: { lesen: async () => ({ fehler: true, code: "55000" }) } });
    expect(m).toEqual({ quellen: {}, seit: null, lokal: {}, gelesen: false });
  });
});

describe("④ rendu", () => {
  for (const prem of [false, true]) {
    it(`gestes sous l'objectif (${prem ? "premium" : "vue d'hier"}) ; pas de select, pas de champ date, pas de #000`, async () => {
      await lade({ [LS]: "an", [KEY]: "an", ...(prem ? { [PREMIUM]: "an" } : {}) });
      const { profilZieleVoll } = await import("../../leitstand/ziele.js");
      const { ProfilZieleVollAnsicht } = await import("../../leitstand/ProfilZieleVoll.jsx");
      const res = profilZieleVoll("statistiker", KOMPASS, { heute: HEUTE, messung: MESSUNG });
      const html = r(h(ProfilZieleVollAnsicht, { drole: "statistiker", r: res }));
      expect(html).toContain('data-anker="zwilling.messung.gesten"');
      expect((html.match(/data-geste="messung-geste"/g) || []).length).toBe(2);
      expect(html).toContain("Wirtschaftlichkeit geprüft");
      expect(html).toContain("Quelle: aktive Projekte");
      expect(html).not.toMatch(/<select|type="date"|#000\b/);
    });
  }
  it("« Keine Aktion offen » dit la vérité sous la clé (pas « noch nicht gemessen » quand tout est mesuré)", async () => {
    const { ruheText } = await import("../ziele.js");
    expect(ruheText({ ziele: [{ stand: "erreicht" }, { stand: "abweichung" }] })).toBe("Die Abweichungen stehen unter „Meine Ziele“.");
    expect(ruheText({ ziele: [{ stand: "erreicht" }, { stand: "nicht_gemessen" }] })).toBe("Einige Ziele sind noch nicht gemessen.");
    expect(ruheText({ ziele: [{ stand: "erreicht" }] })).toBe("Alle Ziele sind gemessen.");
  });
  it("les refus du geste parlent allemand, sans code brut", async () => {
    const { gesteRefusText } = await import("../laden.js");
    expect(gesteRefusText({ code: "42501" })).toBe("Nur das zuständige Profil kann das festhalten.");
    expect(gesteRefusText({ code: "P0001" })).toBe("Nicht gespeichert — bitte erneut versuchen.");
  });
});
