// ============================================================
//  HOTFIX 15.12.2026 — correction 10 (R21) : « Hebel starten » n'est plus crédité sans preuve (clé hotfix:hebel_beleg_1215).
//   ① clé AUS par défaut ; AUS : la boucle du Leitstand d'aujourd'hui, À L'OCTET (empreintes du rendu de la base 2cfbe7e8a3,
//      sept états de la boucle) ;
//   ② R21 : levier lancé, aucune action, l'écart baisse (confirmations spontanées) → « Vorgeschlagen », jamais « Wirkt »,
//      la baisse n'est pas attribuée au levier ;
//   ③ les trois états : vorgeschlagen / ausgeführt (trace au Verlauf, après l'ouverture, dans le module du levier) /
//      geprüft (mesure prise après la trace : avant / après en Std.) ;
//   ④ la trace : jamais avant l'ouverture, jamais un autre module, jamais santé ou paie ; paie et absences jamais lues ;
//   ⑤ fichiers : aucune ligne ajoutée à RegelSchleife.jsx (72), regelschleife.js intouché.
//  Rendu serveur (react-dom/server) : les effets ne tournent pas — la lecture du Verlauf est au banc -verlauf.
//  DONNÉES INVENTÉES. Aucune donnée de paie.
// ============================================================
import fs from "node:fs";
import crypto from "node:crypto";
import { describe, it, expect, vi, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";

const Q1 = "zwilling:q1_konzept_1213";
const HB = "hotfix:hebel_beleg_1215";
vi.setConfig({ testTimeout: 180000 });

let LS = new Map();
async function lade(karte = {}) {
  vi.resetModules();
  LS = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (LS.has(k) ? LS.get(k) : null), setItem: (k, v) => LS.set(k, String(v)), removeItem: (k) => LS.delete(k), key: (i) => [...LS.keys()][i] ?? null, get length() { return LS.size; }, clear: () => LS.clear() });
  const F = await import("../../../data/backendFlag.js");
  F._readFromFuerBank(karte);
  const S = await import("../../../lib/schalterKarte.js");
  S.schalterLeserSetzen(() => karte);
}
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

const fall = (regel, view) => ({ id: `f-${regel}`, regel, text: regel, aktion: { view } });
const T0 = new Date("2026-12-14T08:00:00.000Z");
const plus = (std) => new Date(T0.getTime() + std * 3600000);
const LN = (luecke) => ({ engpass: 5, engpassLuecke: luecke, sollLuecke: luecke ? { 5: luecke } : {} });
const md5 = (s) => crypto.createHash("md5").update(s).digest("hex");

/** Les sept états de la boucle : { name: () => markup } — le même scénario sous les deux clés. */
async function szenen() {
  const { ausnahmen } = await import("../leitstand/ausnahmen.js");
  const S = await import("../q1Konzept/regelschleife.js");
  const { RegelSchleife } = await import("../q1Konzept/RegelSchleife.jsx");
  const aus = ausnahmen([fall("ln_fehlt", "ailleurs"), fall("schicht_problem", "ailleurs")], { kette: LN(40) });
  const gestartet = () => S.schleifeStarten(S.schleifeSchritt(null, { kette: LN(40), aus, jetzt: T0 }), T0);
  const mit = (vorher, props) => { LS.clear(); if (vorher) LS.set(S.SCHLEIFE_SPEICHER, JSON.stringify(vorher)); return r(h(RegelSchleife, { aus, onGehZu: () => {}, ...props })); };
  const nurK = ausnahmen([fall("kraftstoff_offen", "ailleurs")], { kette: LN(10) });
  const { HEBEL } = await import("../leitstand/ziele.js");
  const alle = HEBEL.lnb.map((x) => `glied:5|${x.text}`);
  return {
    vorschlag: () => mit(null, { kette: LN(40), jetzt: T0 }),
    ohne_ziel: () => { LS.clear(); return r(h(RegelSchleife, { aus, onGehZu: null, kette: LN(40), jetzt: T0 })); },
    laeuft: () => mit(gestartet(), { kette: LN(40), jetzt: plus(1) }),
    wirkt: () => mit(gestartet(), { kette: LN(25), jetzt: plus(24) }),
    wirkt_nicht: () => mit({ stand: "wirkt_nicht", glied: 5, luecke: 41, start_luecke: 41, hebel: { regel: "ln_fehlt", text: "Sakra erinnern", view: "ln", anker: null, katalog: "x", gewicht: 1 },
      vorheriger: { text: "LN vorbereiten" }, gestartet: null, versucht: ["ln_fehlt|LN vorbereiten"], messungen: [] }, { kette: LN(41), jetzt: plus(49) }),
    geschlossen: () => mit(gestartet(), { kette: { engpass: null, engpassLuecke: null }, jetzt: plus(96) }),
    ohne_hebel: () => { LS.clear(); LS.set(S.SCHLEIFE_SPEICHER, JSON.stringify({ stand: "wirkt_nicht", glied: 5, versucht: alle })); return r(h(RegelSchleife, { aus: nurK, onGehZu: () => {}, kette: LN(10), jetzt: T0 })); },
  };
}

// Empreintes du rendu de la base 2cfbe7e8a3 (clé absente), relevées avant toute modification.
const BASIS = Object.freeze({
  vorschlag: "6a3f4ae2ca72f383c3c337a484e18135", ohne_ziel: "9fa1f8de6afb91d25375c7589cdadd00", laeuft: "d2b04e0edee86cb0ff0d4d76fb1efdb2",
  wirkt: "af00f12e95bde7942556cba0a0c8944c", wirkt_nicht: "c07778e6baba622f3324ec006ce0caa1", geschlossen: "277087ec43b74b8b41c0577388c77b24",
  ohne_hebel: "f5c49cddeb6bd9199639da7c9c6cdd10",
});

describe("① clé AUS : la boucle d'aujourd'hui, à l'octet", () => {
  it("la clé est éteinte par défaut, et sur toute autre valeur que « an »", async () => {
    for (const karte of [{}, { [HB]: "aus" }, { [HB]: "AN" }, { [HB]: true }]) {
      await lade({ [Q1]: "an", ...karte });
      const M = await import("../../../lib/hotfixHebelBeleg1215.js");
      expect(M.hebelBelegAn(), JSON.stringify(karte)).toBe(false);
    }
  });
  it("sept états de la boucle, rendus clé absente et clé « aus » : les empreintes de la base", async () => {
    for (const karte of [{ [Q1]: "an" }, { [Q1]: "an", [HB]: "aus" }]) {
      await lade(karte);
      const sz = await szenen();
      const ist = Object.fromEntries(Object.entries(sz).map(([k, f]) => [k, md5(f())]));
      expect(ist, JSON.stringify(karte)).toEqual(BASIS);
    }
  });
  it("AUS : aucune lecture du Verlauf (le lecteur du banc n'est jamais appelé)", async () => {
    await lade({ [Q1]: "an" });
    const L = await import("../q1Konzept/hebelBelegLesen1215.js");
    const spion = vi.fn(async () => []);
    L._hebelBelegLeserFuerBank(spion);
    const sz = await szenen();
    for (const f of Object.values(sz)) f();
    expect(spion).not.toHaveBeenCalled();
    L._hebelBelegLeserFuerBank(null);
  });
});

describe("② R21 : « Hebel starten » sans action, l'écart baisse tout seul", () => {
  it("clé AN : « Vorgeschlagen », jamais « Wirkt » ; la baisse n'est pas attribuée au levier", async () => {
    await lade({ [Q1]: "an", [HB]: "an" });
    const sz = await szenen();
    const html = sz.wirkt();
    expect(html).toContain('class="zq1s" data-stand="laeuft"');
    expect(html).toContain('data-hebel="vorgeschlagen"');
    expect(html).toContain('role="status">Vorgeschlagen</span>');
    expect(html).not.toMatch(/>Wirkt</);
    expect(html).not.toContain('class="zq1s" data-stand="wirkt"');
    expect(html).toContain("Geöffnet am 14.12. bei 40 Std. · jetzt 25 Std.");
    expect(html).toContain("Dass jetzt weniger Stunden fehlen, wird dem Hebel nicht als Gewinn angerechnet.");
    expect(html).toContain("„Hebel starten“ öffnet nur das Fenster. Ausgeführt zählt erst mit einer Spur im Verlauf, geprüft erst mit der Messung danach.");
    // juste après le clic : rien ne « läuft » — le levier est seulement ouvert
    const l = sz.laeuft();
    expect(l).toContain('role="status">Vorgeschlagen</span>');
    expect(l).not.toContain("Läuft");
    expect(l).toContain("Ausführung noch nicht belegt: der Verlauf wird gelesen.");
    // l'écart fermé sans trace : le fait est dit, le levier reste « vorgeschlagen »
    const g = sz.geschlossen();
    expect(g).toContain("hat sein Soll wieder erreicht.");
    expect(g).toContain('data-hebel="vorgeschlagen"');
    expect(g).toContain("wird dem Hebel nicht als Gewinn angerechnet");
  });
  it("le calcul de la boucle ne change pas : même état, mêmes mesures, même levier suivant", async () => {
    await lade({ [Q1]: "an", [HB]: "an" });
    const sz = await szenen();
    const h1 = sz.wirkt_nicht();
    expect(h1).toContain("Hebel: Sakra erinnern");
    expect(h1).toContain("Nach „LN vorbereiten“ fehlen in zwei Messungen nicht weniger Stunden — nächster Hebel.");
    expect(h1).not.toContain("hat die Lücke nach zwei Messungen nicht verkleinert");
    expect(sz.ohne_hebel()).toContain('data-hebel="kein"');
    expect(sz.vorschlag()).toContain('role="status">Vorgeschlagen</span>');
    expect(sz.vorschlag()).toContain(">Hebel starten</button>");
  });
});

describe("③ les trois états, en mots (règle pure)", () => {
  const hebel = { regel: "ln_fehlt", text: "LN vorbereiten", view: "ln", katalog: "f4cbdba847" };
  const s0 = { stand: "laeuft", glied: 5, luecke: 40, start_luecke: 40, hebel, gestartet: T0.toISOString(), versucht: [], messungen: [{ zeit: T0.toISOString(), luecke: 40 }] };
  const beleg = { art: "beleg", beleg: { ts: plus(2).toISOString(), domaene: "ln", aktion: "ln_vorbereitet", text: "LN vorbereitet" } };
  it("vorgeschlagen : pas de trace (ou Verlauf illisible, ou domaine non lu) → jamais « ausgeführt »", async () => {
    await lade({ [HB]: "an" });
    const M = await import("../../../lib/hotfixHebelBeleg1215.js");
    expect(M.hebelStand(s0, undefined)).toBe("vorgeschlagen");
    expect(M.hebelStand(s0, { art: "keine" })).toBe("vorgeschlagen");
    expect(M.hebelStand(s0, { art: "nicht_gelesen" })).toBe("vorgeschlagen");
    expect(M.hebelStand({ ...s0, gestartet: null }, beleg)).toBe("vorgeschlagen");   // pas ouvert : une trace ne vaut rien
    expect(M.hebelTexte(s0, { art: "keine" }, { glied: "Nachgewiesen" }).zeilen).toContain("Ausführung nicht belegt: im Verlauf steht seit dem Öffnen keine Aktion dazu.");
    expect(M.hebelTexte(s0, { art: "nicht_gelesen" }, { glied: "Nachgewiesen" }).zeilen).toContain("Ausführung nicht belegt: der Verlauf ist nicht gelesen.");
    expect(M.hebelTexte(s0, { art: "nicht_pruefbar" }, { glied: "Nachgewiesen" }).zeilen).toContain("Ausführung nicht belegt: für diesen Bereich liest der Zwilling keinen Verlauf.");
  });
  it("ausgeführt : une trace après l'ouverture ; geprüft : une mesure après la trace", async () => {
    await lade({ [HB]: "an" });
    const M = await import("../../../lib/hotfixHebelBeleg1215.js");
    expect(M.hebelStand(s0, beleg)).toBe("ausgefuehrt");
    const a = M.hebelTexte(s0, beleg, { glied: "Nachgewiesen" });
    expect(a).toMatchObject({ marke: "Ausgeführt", hebel: "ausgefuehrt", stand: "laeuft", titel: "„Nachgewiesen“ liegt 40 Std. unter seinem Soll." });
    expect(a.zeilen).toContain("Ausgeführt am 14.12. um 11:00 · im Verlauf: „LN vorbereitet“ (Leistungsnachweise)");
    expect(a.zeilen).toContain("Geprüft wird mit der nächsten Messung.");
    const s1 = { ...s0, stand: "wirkt", luecke: 25, messungen: [...s0.messungen, { zeit: plus(26).toISOString(), luecke: 25 }] };
    expect(M.hebelStand(s1, beleg)).toBe("geprueft");
    const g = M.hebelTexte(s1, beleg, { glied: "Nachgewiesen" });
    expect(g).toMatchObject({ marke: "Geprüft", hebel: "geprueft", stand: "wirkt" });
    expect(g.zeilen).toContain("Geprüft am 15.12.: vor der Ausführung 40 Std., danach 25 Std. — weniger als vorher.");
    const s2 = { ...s0, luecke: 41, messungen: [...s0.messungen, { zeit: plus(26).toISOString(), luecke: 41 }] };
    const n = M.hebelTexte(s2, beleg, { glied: "Nachgewiesen" });
    expect(n).toMatchObject({ marke: "Geprüft", stand: "laeuft" });
    expect(n.zeilen).toContain("Geprüft am 15.12.: vor der Ausführung 40 Std., danach 41 Std. — nicht weniger als vorher.");
    // une mesure prise AVANT la trace ne la vérifie pas
    const s3 = { ...s0, messungen: [...s0.messungen, { zeit: plus(1).toISOString(), luecke: 30 }] };
    expect(M.hebelStand(s3, beleg)).toBe("ausgefuehrt");
    expect(M.vorNach(s1, beleg.beleg)).toEqual({ vor: 40, nach: 25, am: plus(26).toISOString() });
  });
});

describe("④ la trace d'exécution", () => {
  it("dans un domaine du levier, à l'ouverture ou après ; jamais avant, jamais ailleurs, jamais santé ni paie", async () => {
    await lade({ [HB]: "an" });
    const M = await import("../../../lib/hotfixHebelBeleg1215.js");
    const g = T0.toISOString();
    const e = (domaene, aktion, std) => ({ domaene, aktion, ts: plus(std).toISOString(), akteur: "Erfunden Eins", details: { x: 1 } });
    expect(M.belegFinden([e("ln", "ln_vorbereitet", -1)], { gestartet: g, domaenen: ["ln"] })).toBe(null);
    expect(M.belegFinden([e("plan", "plan_gespeichert", 1)], { gestartet: g, domaenen: ["ln"] })).toBe(null);
    expect(M.belegFinden([e("ln", "ln_lohn_export", 1), e("ln", "krank_gemeldet", 2)], { gestartet: g, domaenen: ["ln"] })).toBe(null);
    const b = M.belegFinden([e("ln", "ln_spaeter", 5), e("ln", "ln_vorbereitet", 2), e("ln", "", 1)], { gestartet: g, domaenen: ["ln"] });
    expect(b).toEqual({ ts: plus(2).toISOString(), domaene: "ln", aktion: "ln_vorbereitet" });   // ni auteur, ni détail
    expect(M.belegFinden([e("ln", "x", 1)], { gestartet: "kaputt", domaenen: ["ln"] })).toBe(null);
  });
  it("paie et absences : aucun domaine lu ; chaque vue de levier de la boucle a ses domaines", async () => {
    await lade({ [HB]: "an" });
    const M = await import("../../../lib/hotfixHebelBeleg1215.js");
    expect(M.hebelDomaenen({ view: "lohnmonat" })).toEqual([]);
    expect(M.hebelDomaenen({ view: "abwesenheiten" })).toEqual([]);
    for (const d of Object.values(M.HEBEL_DOMAENEN).flat()) expect(d).not.toMatch(/lohn|abwesen|zeitbefund|personalakte|arbeitsunfall|gesund/);
    const { OPTIONEN } = await import("../leitstand/ausnahmen.js");
    const { GLIED_VIEW } = await import("../q1Konzept/regelschleife.js");
    const views = new Set([...Object.values(OPTIONEN).flat().map((o) => o[1]), ...Object.values(GLIED_VIEW)]);
    for (const v of views) if (v !== "lohnmonat" && v !== "abwesenheiten") expect(M.hebelDomaenen({ view: v }).length, v).toBeGreaterThan(0);
  });
});

describe("⑤ fichiers", () => {
  it("RegelSchleife.jsx garde ses 72 lignes ; regelschleife.js (le calcul) n'est pas touché par la clé", () => {
    const src = fs.readFileSync("src/modules/zwillingRegler/q1Konzept/RegelSchleife.jsx", "utf8");
    expect(src.trimEnd().split("\n").length).toBe(72);
    for (const l of src.split("\n")) { const i = l.indexOf("//"); if (i >= 0) expect(l.slice(i)).not.toMatch(/hebelBeleg|hebelTexte|useHebelBeleg/); }
    expect(fs.readFileSync("src/modules/zwillingRegler/q1Konzept/regelschleife.js", "utf8")).not.toMatch(/hebel_beleg|hebelBeleg/);
    expect(fs.readFileSync("src/legacy/App.jsx", "utf8")).not.toMatch(/hebel_beleg/);
  });
});
