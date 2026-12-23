// ============================================================
//  Z1 · C-reste (13.12.2026) — BANC DES LIGNES R1–R10 DU RAPPORT (clé zwilling:concept_reste_1213). Monde inventé.
//   R2  Sperrpause / Panne : le geste envoie l'événement (art, objet, référence propre) ; clé éteinte : rien n'est envoyé ;
//       il vit dans le fil d'une Schicht ; jamais sur un écran de paie.
//   R6  Dossier : Regler + Soll de la chaîne dans une liste, valeurs lisibles ; lecture tombée : la liste d'hier, dite.
//   R10 Titulaire : « Getragen von » + noms (absent marqué) dans la matrice ; lecture tombée : le nombre, dit.
//   R8  relecture du catalogue ≤ 5 min (zwillingRegler/laden.js, déjà en place) ;
//   R9  vérification profil par profil, en local (staging/prod interdits ici) : chaque profil du bureau a son maillon ou sa
//       condition, ses objectifs du ch. 11, chacun avec sa source ou « noch nicht messbar ».
//   R1, R4, R5 : déjà posés par fix2 / l'étape 7 — Fristen d'étape seules réglables, curseur Vorwoche rejouée, mode Übung.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";

vi.setConfig({ testTimeout: 60000 });
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });
const text = (html) => html.replace(/<style>[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
const src = (f) => fs.readFileSync(path.join(process.cwd(), "src/modules", f), "utf8");

async function lade(an = true) {
  vi.resetModules();
  const karte = { "zwilling:regler_1213": "an", "zwilling:modul_band_1213": "an", ...(an ? { "zwilling:concept_reste_1213": "an" } : {}) };
  (await import("../../../data/backendFlag.js"))._readFromFuerBank(karte);
  (await import("../../../lib/schalterKarte.js")).schalterLeserSetzen(() => karte);
  return { RR: await import("../conceptReste/reglerReste.js"), RJ: await import("../conceptReste/ReglerReste.jsx") };
}

describe("R2 — Sperrpause et Panne", () => {
  it("le geste envoie l'événement ; clé éteinte : rien", async () => {
    const { RR } = await lade(true);
    const melden = vi.fn(async () => ({ id: "x", profile: ["einsatzleiter"] }));
    expect(await RR.stoerungMelden("sperrpause", "KW51-erf-b1-d1", { melden })).toMatchObject({ id: "x" });
    expect(melden).toHaveBeenLastCalledWith({ art: "sperrpause", objektArt: "schicht", objektRef: "KW51-erf-b1-d1", titel: "Sperrpause entfällt" });
    await RR.stoerungMelden("panne", "B-XY 123", { melden });
    expect(melden).toHaveBeenLastCalledWith({ art: "panne", objektArt: "fahrzeug", objektRef: "B-XY-123", titel: "Panne am Fahrzeug" });
    expect(await RR.stoerungMelden("panne", "§§§", { melden })).toEqual({ fehler: true, code: "22023" });
    expect(await RR.stoerungMelden("unbekannt", "a", { melden })).toBeNull();
    expect(await RR.stoerungMelden("sperrpause", "a", { melden: async () => null })).toEqual({ fehler: true, code: "55000" });
    const { RR: aus } = await lade(false);
    const m2 = vi.fn();
    expect(await aus.stoerungMelden("sperrpause", "a", { melden: m2 })).toBeNull();
    expect(m2).not.toHaveBeenCalled();
  });
  it("dans le fil d'une Schicht, en deux temps ; jamais en paie, jamais sans objet", async () => {
    const { RJ } = await lade(true);
    const html = r(h(RJ.StoerungMelden, { e: { sid: "KW51-erf-b1-d1", fahrzeug: "FZ-7" } }));
    expect(html.match(/data-stoerung="/g)).toHaveLength(2);
    expect(text(html)).toContain("Störung: Sperrpause entfällt");
    expect(text(html)).not.toContain("Ja, melden");   // la confirmation n'apparaît qu'après le choix
    expect(r(h(RJ.StoerungMelden, { e: { sid: "a" }, schutz: "lohn" }))).toBe("");
    expect(r(h(RJ.StoerungMelden, { e: { text: "ohne Objekt" } }))).toBe("");
    const B = await import("../conceptReste/BandReste.jsx");
    const band = r(h(B.FadenKnoepfe, { e: { sid: "KW51-erf-b1-d1", baustelle: "Baustelle Süd (erfunden)", regel: "einweisung_fehlt" }, schichten: [], faelle: [], fakten: [], offenStart: "schicht" }));
    expect(band).toContain('data-stoerung="sperrpause"');
    const band2 = r(h(B.FadenKnoepfe, { e: { sid: "KW51-erf-b1-d1", baustelle: "Baustelle Süd (erfunden)" }, schichten: [], faelle: [], fakten: [], offenStart: "projekt" }));
    expect(band2).not.toContain("data-stoerung");
  });
});

describe("R6 — le Dossier", () => {
  const START = { eintraege: [
    { quelle: "kette", art: "soll", ziel: "glied:3", vorher: { wert: 0.97, art: "bestaetigt", aktiv: true }, nachher: { geste: "ersetzen", wert: 0.93, einheit: "anteil" }, von_profil: "chefin", am: "2026-12-13T08:00:00Z" },
    { quelle: "regler", art: "frist", ziel: "ln:pruefen", vorher: null, nachher: { wert: 3, einheit: "werktage" }, grund: "Regler · Fristen", von_profil: "master", am: "2026-12-12T15:00:00Z" },
    { quelle: "kette", art: "soll", ziel: "glied:5", vorher: { wert: 0.95, art: "ersetzt", aktiv: true }, nachher: { geste: "zuruecksetzen", wert: null, einheit: null }, von_profil: "chefin", am: "2026-12-11T10:00:00Z" },
  ] };
  it("une liste, deux sources, valeurs lisibles", async () => {
    const { RJ } = await lade(true);
    const t = text(r(h(RJ.Dossier, { start: START })));
    expect(t).toContain("Soll · Glied 3");
    expect(t).toContain("97 % → 93 %");
    expect(t).toMatch(/Frist 3 Werktage/);
    expect(t).toContain("95 % → abgeleiteter Wert");
    expect(t.indexOf("Glied 3")).toBeLessThan(t.indexOf("Werktage"));
    expect(t).toContain("Kette der Stunde");
    expect(t).toContain("Regler");
    expect(t).not.toMatch(/\b(42501|55000|undefined|null|NaN)\b/);
  });
  it("lecture tombée : la liste d'hier, et c'est dit", async () => {
    const { RJ } = await lade(true);
    const t = text(r(h(RJ.Dossier, { start: { fehler: true, code: "42501" }, ersatz: [START.eintraege[1]] })));
    expect(t).toContain("nur der Regler");
    expect(t).toContain("3 Werktage");
  });
  it("dossierLesen : clé éteinte, aucun appel ; allumée, la porte zwilling_dossier_lesen", async () => {
    const rpc = vi.fn(async () => ({ eintraege: START.eintraege, gelesen_am: "x" }));
    const { RR: aus } = await lade(false);
    expect(await aus.dossierLesen({ rpc })).toBeNull();
    expect(rpc).not.toHaveBeenCalled();
    const { RR } = await lade(true);
    expect((await RR.dossierLesen({ rpc })).eintraege).toHaveLength(3);
    expect(rpc).toHaveBeenCalledWith("zwilling_dossier_lesen", {});
    expect(await RR.dossierLesen({ rpc: async () => { throw Object.assign(new Error("x"), { code: "42501" }); } })).toEqual({ fehler: true, code: "42501" });
  });
});

describe("R10 — le titulaire", () => {
  const LISTE = [{ profil: "lnb", titulare: [{ name: "Konto A (erfunden)", abwesend: false }, { name: "Konto B (erfunden)", abwesend: true }] }, { profil: "qm", titulare: [] }];
  it("noms, absence marquée, profil sans titulaire dit", async () => {
    const { RJ } = await lade(true);
    const t = text(r(h(RJ.Titulare, { profil: "lnb", konten: 2, liste: LISTE })));
    expect(t).toContain("Konto A (erfunden)");
    expect(t).toContain("Konto B (erfunden) · abwesend");
    expect(text(r(h(RJ.Titulare, { profil: "qm", konten: 0, liste: LISTE })))).toContain("Niemand trägt dieses Profil");
    expect(text(r(h(RJ.Titulare, { profil: "lnb", konten: 2, liste: { fehler: true, code: "42501" } })))).toContain("2 Konten · Namen nicht gelesen");
  });
  it("dans la matrice du Regler : « Getragen von » à la place de « Konten »", async () => {
    const { RR } = await lade(true);
    RR._titulareSetzen(LISTE);
    const { ReglerPanel } = await import("../etape7/ReglerSeite.jsx");
    const html = r(h(ReglerPanel, { porten: {}, tabStart: "uebersicht", start: { ziele: [], matrix: [{ profil: "lnb", konten: 2, abwesend: false, vertretung: "teamleiter", fristen: 1, zeilen: 111, stufen: { 1: 100 } }], fristen: [], szenarien: [], verlauf: [], darf_regeln: true, darf_autonomie: true } }));
    expect(text(html)).toContain("Getragen von");
    expect(text(html)).toContain("Konto A (erfunden)");
    expect(text(html)).not.toMatch(/\bKonten\b 2/);
    expect(text(html)).toContain("Dossier");
  });
});

describe("R8, R1, R4, R5 — déjà en place (preuve sur le code)", () => {
  it("R8 : le catalogue est relu toutes les 5 min et au retour sur l'onglet", async () => {
    const L = await import("../laden.js");
    expect(L.NEU_LESEN_MS).toBe(5 * 60 * 1000);
    const s = src("zwillingRegler/laden.js");
    expect(s).toMatch(/setInterval\(lies, NEU_LESEN_MS\)/);
    expect(s).toMatch(/visibilitychange|focus/);
  });
  it("R1 : les Fristen se règlent ; les maillons 2 à 7 ont leurs paramètres (GLIED_PARAMETER, fix2), le maillon 1 aucun ; R4 : Vorwoche rejouée ; R5 : Übung", async () => {
    expect(src("zwillingRegler/leitstand/ReglerVoll.jsx")).toContain("P.fristSetzen(");
    const { GLIED_PARAMETER } = await import("../leitstand/ReglerVoll.jsx");   // correction 13.12 (Q1, z1/c-reste-1213) : l'ancienne assertion « aucun paramètre » était fausse (regex sensible à la casse)
    expect(Object.keys(GLIED_PARAMETER).map(Number).sort()).toEqual([2, 3, 4, 5, 6, 7]);
    expect(GLIED_PARAMETER[1]).toBeUndefined();
    expect(src("zwillingRegler/leitstand/Leitstand.jsx")).toMatch(/Vorwoche \(rejouée\)/);
    expect(src("zwillingRegler/etape7/ReglerSeite.jsx")).toContain('speichern("training")');
  });
});

describe("R3 — un seul état : Mein Zwilling et le Netz-Cockpit lisent aussi la file unique", () => {
  const STAND = { ich: ["einsatzleiter"], fakten: [
    { id: "netz:1", quelle: "netz", titel: "Schritt 2 von Ablauf X", schwere: "orange" },
    { id: "kompass:ln_fehlt", quelle: "kompass", titel: "Leistungsnachweis fehlt", schwere: "orange", frist: "2026-12-15", daten: { baustelle: "Baustelle Nord (erfunden)" } },
    { id: "ereignis:sperrpause:schicht:x", quelle: "ereignis", titel: "Sperrpause entfällt — Einsatz, Fahrt und Unterkunft prüfen", schwere: "orange" },
    { id: "unterkunft:abc", quelle: "assistent", titel: "Unterkunft fehlt", schwere: "rot", frist: "2026-12-14" },
  ] };
  it("la file hors Netz, rouge d'abord ; non lue : rien affirmé", async () => {
    await lade(true);
    const E = await import("../conceptReste/EinZustand.jsx");
    const l = E.gemeinsamOffen(STAND);
    expect(l.map((x) => x.id)).toEqual(["unterkunft:abc", "kompass:ln_fehlt", "ereignis:sperrpause:schicht:x"]);
    expect(E.gemeinsamOffen(null)).toBeNull();
    const t = text(r(h(E.GemeinsameListe, { stand: STAND })));
    expect(t).toContain("Auch in deiner Liste");
    expect(t).toContain("3 Punkte aus der gemeinsamen Liste");
    expect(t).toContain("Frist 14.12.");
    expect(t).not.toContain("Schritt 2 von Ablauf X");
    expect(r(h(E.GemeinsameListe, { stand: null }))).toBe("");
  });
  it("Mein Zwilling : clé éteinte ou intégrée à la Lage, l'écran d'hier ; seule, la liste en plus", async () => {
    const Schirm = (p) => h("div", { "data-schirm": p.eingebettet ? "lage" : "seul" }, "Mein Zwilling");
    const { RR } = await lade(false);
    void RR;
    const E0 = await import("../conceptReste/EinZustand.jsx");
    const W0 = E0.mitGemeinsamerListe(Schirm);
    expect(r(h(W0, {}))).toBe(r(h(Schirm, {})));
    await lade(true);
    const E = await import("../conceptReste/EinZustand.jsx");
    const W = E.mitGemeinsamerListe(Schirm);
    expect(r(h(W, { eingebettet: true }))).toBe(r(h(Schirm, { eingebettet: true })));
    const T = await import("../../tagesbericht/index.js");
    // 15.12 · concept:planspiel_1215 (montage accepté par REPRISE) : mitPlanspiel enveloppe MeinZwillingEinZustand ; clé AUS,
    //  l'écran est celui d'hier à l'octet (banc O6 planspiel-1215-aus). L'enveloppe nomme ce qu'elle enveloppe.
    expect(T.MeinZwilling.name).toBe("MeinZwillingMitLoeschResten");   // 23.12 : la ligne « Nicht fertig gelöscht » (vide : rien) enveloppe le Planspiel
    expect(src("tagesbericht/index.js")).toMatch(/export const MeinZwilling = mitLoeschResten\(mitPlanspiel\(mitZwillingNeu\(mitGemeinsamerListe\(/);
  });
  it("Netz-Cockpit : « rien n'attend » seulement si la file unique est vide aussi", async () => {
    await lade(true);
    const E = await import("../conceptReste/EinZustand.jsx");
    const ruhig = { zahlen: { warten: 0, probleme: 0 } };
    expect(r(h(E.NetzLeerWahr, { sicht: ruhig, leer: "LEER", stand: STAND }))).toBe("Im Netz wartet nichts auf dich — in deiner Liste stehen noch 3 Punkte.");
    expect(r(h(E.NetzLeerWahr, { sicht: ruhig, leer: "LEER", stand: { ich: [], fakten: [STAND.fakten[0]] } }))).toBe("LEER");
    expect(r(h(E.NetzLeerWahr, { sicht: ruhig, leer: "LEER", stand: null }))).toBe("LEER");
    expect(r(h(E.NetzLeerWahr, { sicht: { zahlen: { warten: 0, probleme: 2 } }, leer: "LEER", stand: STAND }))).toContain("nicht alles ist erledigt");
  });
});

describe("R7 — les objets de la file : véhicule, position LV", () => {
  it("sous la clé, l'objet de la règle (haché) ; éteinte, comme hier", async () => {
    const { RR } = await lade(true);
    void RR;
    const O = await import("../conceptReste/objekte.js");
    const tuev = O.objektFuerFakt({ regel: "fahrzeug_tuev_laeuft_ab", objekte: ["B-XY 123"] });
    expect(tuev.objekt_art).toBe("fahrzeug");
    expect(tuev.objekt_ref).toMatch(/^[0-9a-f]{16}$/);
    expect(JSON.stringify(tuev)).not.toContain("XY");
    expect(O.objektFuerFakt({ regel: "lv_alarm", objekte: ["Pos. 01.02"] }).objekt_art).toBe("lv_position");
    expect(O.objektFuerFakt({ regel: "ln_fehlt", sid: "s1" })).toEqual({ objekt_art: "schicht", objekt_ref: "s1" });
    expect(O.objektFuerFakt({ regel: "fahrzeug_bedarf", objekte: [] })).toEqual({ objekt_art: null, objekt_ref: null });
    const Z = await import("../../zwillingZustand/zustand.js");
    const regeln = [{ regel: "fahrzeug_tuev_laeuft_ab", quellen: ["q"] }];
    const alle = [{ id: "fahrzeug_tuev_laeuft_ab:1", regel: "fahrzeug_tuev_laeuft_ab", text: "TÜV", objekte: ["B-XY 123"], schwere: "orange" }];
    const an = Z.messungAus(alle, { q: [] }, regeln, () => ({ art: "gelesen" }), () => ["fuhrpark"]);
    expect(an.fakten[0].objekt_art).toBe("fahrzeug");
    await lade(false);
    const Z0 = await import("../../zwillingZustand/zustand.js");
    const aus = Z0.messungAus(alle, { q: [] }, regeln, () => ({ art: "gelesen" }), () => ["fuhrpark"]);
    expect(aus.fakten[0]).toMatchObject({ objekt_art: null, objekt_ref: null });
    expect(Object.keys(aus.fakten[0])).toEqual(Object.keys(an.fakten[0]));
  });
});

describe("R9 — vérification profil par profil (locale)", () => {
  it("chaque profil du bureau : un maillon ou une condition, ses objectifs, chacun avec sa source ou « noch nicht messbar »", async () => {
    const { BUERO_PROFILE } = await import("../stand.js");
    const { reglerZielZeile } = await import("../conceptReste/reglerZiele.js");
    const { PROFIL_REGELKREISE } = await import("../etape4/profilRegelkreis.js");
    const zeilen = BUERO_PROFILE.map((p) => [p, reglerZielZeile(p)]);
    const mit = zeilen.filter(([, z]) => z);
    expect(mit.map(([p]) => p).sort()).toEqual(Object.keys(PROFIL_REGELKREISE).filter((p) => BUERO_PROFILE.includes(p)).sort());
    for (const [p, z] of mit) {
      expect(z.glied, p).toBeTruthy();
      expect(z.ziele.length, p).toBeGreaterThan(0);
      for (const x of z.ziele) expect(x.messbar ? x.quellen.length > 0 : true, `${p}/${x.id}`).toBe(true);
    }
  });
});
