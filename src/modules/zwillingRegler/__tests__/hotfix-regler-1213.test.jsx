// ============================================================
//  Z1 · HOTFIX 3 (13.12.2026) — « REGLER & SIMULATION » : les chiffres de la capture de la prod, et l'écran premium.
//  Capture (1440 px, clair) : Kette der Stunde — Geplant 98,1 % · Bestätigt 91,7 % · Durchgeführt 0 % « Engpass » ·
//  Nachgewiesen 0 % · Freigegeben / Bilanz nicht gemessen ; puis une grille de cartes « Keine Schritte in den letzten 4 Wochen ».
//   ① la chaîne (mesure commune ketteBerechnen, HF1) : jamais « 0 % » ni « Engpass » sur un maillon non mesuré / pas saisi
//   ② les objectifs d'Ablauf : triés par écart, les 23 sans activité repliés en UNE ligne, levier et tendance
//   ③ l'écran : clé AUS = l'écran d'aujourd'hui ; AN = premium, sans grille vide, sans <select>, sans champ date
//   ④ Selbstständigkeit, Szenarien, Verlauf : ce qui manque pour monter, avant/après, mots sans identifiant technique
// ============================================================
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh); const fs = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import path from "node:path";
import { describe, it, expect, vi, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";

const ROOT = process.cwd();
async function lade(karte) {
  vi.resetModules();
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; }, clear: () => ls.clear() });
  const F = await import("../../../data/backendFlag.js");
  F._readFromFuerBank(karte);
  const S = await import("../../../lib/schalterKarte.js");
  S.schalterLeserSetzen(() => karte);
}
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

/** La chaîne de la capture, mesurée par la source commune (monde de la prod reproduit par HF1). */
async function ketteDerCapture({ wahr = false } = {}) {
  await lade({ "zwilling:stundenkette_1213": "an", ...(wahr ? { "fix:stundenkette_wahrheit_1213": "an" } : {}) });
  const W = await import("./hotfix-kette-1213.welt.js");
  const woche = await import("../../../lib/woche.js");
  woche.setBestaetigungsTor(W.bestaetigungsTor()); woche.setDurchfuehrung({});   // comme en prod : un état de Durchführung VIDE
  const { ketteBerechnen } = await import("../kettePremium/wahrheit.js");
  const { sollJeGlieder } = await import("../components/StundenKette.jsx");
  const M = await import("../reglerPremium/modell.js");
  const daten = { weeks: W.wochen(), lnState: W.lnState(), soll: { soll: [] }, stand: W.JETZT, durch: {}, ist: {}, anwesen: {}, zukunft: W.zukunft() };
  const rechnung = ketteBerechnen(daten, W.faelle(), W.HEUTE);
  return { rechnung, km: M.ketteZiele(rechnung, sollJeGlieder([])), M };
}
const nr = (km, n) => km.ziele.find((z) => z.nr === n);

describe("① la chaîne : les chiffres de la capture", () => {
  it("mesure d'hier (clé de vérité AUS) : la source dit encore « Durchgeführt 0 h · Engpass » — l'écran premium ne le croit pas", async () => {
    const { rechnung, km } = await ketteDerCapture();
    expect(rechnung.kette.engpass).toBe(4);                      // le défaut de la capture, dans la source d'hier
    expect(rechnung.kette.glieder[3].wirksam).toBe(0);
    expect(km.basis).toBe(1052);
    expect(nr(km, 2).istAnteil).toBe(0.981);                     // « Geplant Ist 98,1 % »
    expect(nr(km, 3).istAnteil).toBe(0.9171);                    // « Bestätigt 91,7 % »
    expect(nr(km, 4).status).toBe("nicht_erfasst");              // jamais « Durchgeführt 0 % »
    expect(nr(km, 4).istAnteil).toBeNull();
    expect(nr(km, 5).status).toBe("nicht_erfasst");              // jamais « Nachgewiesen 0 % »
    expect(nr(km, 6).status).toBe("nicht_gemessen");
    expect(nr(km, 7).status).toBe("nicht_gemessen");
    expect(km.engpass).toBe(3);                                  // le vrai goulot : 67,2 h non confirmées
    expect(nr(km, 3).verlustH).toBe(67.2);
    expect(nr(km, 4).engpass || nr(km, 5).engpass).toBe(false);
    expect(km.korrigiert).toBe(true);
  });
  it("l'écart au Soll en heures et le chiffre fort : 91,7 % sans perte, −55,6 h sous le Soll (97 % de 1.052 h)", async () => {
    const { km, M } = await ketteDerCapture();
    expect(nr(km, 2).deltaH).toBe(-20);
    expect(nr(km, 3).sollH).toBe(1020.4);
    expect(nr(km, 3).deltaH).toBe(-55.6);
    expect(km.luecke).toBe(87.2);
    expect(km.ohneVerlust).toBe(0.9171);
    expect(km.sollDeltaH).toBe(-55.6);
    const g = M.gesamtziel(km, null);
    expect(g.art).toBe("kette");
    expect(g.zahl).toBe(0.9171);
    expect(g.engpass.label).toBe("Bestätigt");
  });
  it("sous fix:stundenkette_wahrheit_1213 (HF1) : la même mesure, consommée telle quelle — l'offen ne creuse pas l'écart", async () => {
    const { rechnung, km } = await ketteDerCapture({ wahr: true });
    expect(rechnung.wahr).toBe(true);
    expect(km.korrigiert).toBe(false);
    expect(km.engpass).toBe(3);
    expect(nr(km, 4).offenH).toBeGreaterThan(0);
    expect(nr(km, 4).deltaH).toBe(-55.6);                        // Ist + offen − Soll : seule l'heure perdue compte
    expect(km.luecke).toBe(87.2);
    for (const z of km.ziele) if (z.status !== "gemessen") { expect(z.engpass).toBe(false); expect(z.deltaH).toBeNull(); }
  });
  it("garde pure : un maillon à 0 h derrière des heures n'est ni une perte ni un goulot (et ses suivants non plus)", async () => {
    const M = await import("../reglerPremium/modell.js");
    const g = (n, wirksam, verlust) => ({ nr: n, key: `g${n}`, label: `G${n}`, profil: "x", modul: "y", gemessen: wirksam != null, wirksam, stunden: wirksam, verlust });
    const k = M.ketteZiele({ kette: { glieder: [g(1, 100, 0), g(2, 98.1, 1.9), g(3, 91.7, 6.4), g(4, 0, 91.7), g(5, 0, 0), g(6, null, 0), g(7, null, 0)], engpass: 4 } }, { 3: { wert: 0.97, quelle: "start" } });
    expect(k.engpass).toBe(3);
    expect(nr(k, 4).status).toBe("nicht_erfasst");
    expect(nr(k, 4).offenH).toBe(91.7);
    expect(nr(k, 5).status).toBe("nicht_erfasst");
    expect(nr(k, 3).deltaH).toBe(-5.3);
  });
});

describe("② les objectifs d'Ablauf", () => {
  it("26 modèles : 3 actifs triés par écart (le pire d'abord), 23 repliés en une ligne", async () => {
    const M = await import("../reglerPremium/modell.js");
    const R = await import("./hotfix-regler-1213.welt.js");
    const ab = M.ablaufZiele(R.ZIELE, { tankkontrolle: R.detail("tankkontrolle"), abwesenheit_ersatz: R.detail("abwesenheit_ersatz"), fahrzeug: R.detail("fahrzeug") });
    expect(R.ZIELE).toHaveLength(26);
    expect(ab.aktiv.map((z) => z.modell)).toEqual(["tankkontrolle", "abwesenheit_ersatz", "fahrzeug"]);
    expect(ab.aktiv[0].gap).toBe(-28.3);                           // 66,7 % gegen Soll 95 % (Leitung)
    expect(ab.aktiv[1].soll).toBe(90);                             // Ausgangswert, nicht « (abgeleitet) » wiederholt
    expect(ab.ruhig).toHaveLength(23);
    expect(M.ruhigText(ab.ruhig.length)).toBe("23 Abläufe ohne Schritte in den letzten 4 Wochen");
    expect(ab.unterSoll).toBe(2);
    expect(ab.aktiv[0].hebel.text).toBe("Frist für „Belege abgleichen“ auf 5 Werktage statt 3 Werktage: 88,9 % fristgerecht (+22,2 Pkt.)");
    expect(ab.aktiv[0].trend.delta).toBe(-3.5);
  });
  it("sans détail lu : ni levier ni tendance inventés", async () => {
    const M = await import("../reglerPremium/modell.js");
    const R = await import("./hotfix-regler-1213.welt.js");
    const ab = M.ablaufZiele(R.ZIELE, {});
    expect(ab.aktiv.every((z) => z.hebel === null && z.trend === null)).toBe(true);
    expect(M.trendAus([{ quote: 80 }, { quote: 90 }])).toBeNull();
  });
});

const CLE = { "zwilling:regler_1213": "an" };
const PREMIUM = { ...CLE, "zwilling:regler_premium_1213": "an" };
async function panel(karte, props = {}) {
  await lade(karte);
  const R = await import("./hotfix-regler-1213.welt.js");
  const { ReglerPanel } = await import("../etape7/ReglerSeite.jsx");
  return r(h(ReglerPanel, { porten: {}, start: R.lesen(props.darf !== false, props.leer === true), ...props }));
}

describe("③ l'écran", () => {
  it("clé AUS : l'onglet d'aujourd'hui (la grille, les 23 cartes vides), rien de premium", async () => {
    const html = await panel(CLE);
    expect(html).toContain('class="zrg-raster"');
    expect(html.split("Keine Schritte in den letzten 4 Wochen").length - 1).toBe(23);
    expect(html).not.toMatch(/class="zpl[ "-]/);
    expect(html).not.toContain("Gesamtziel");
  });
  it("clé AN : objectif général, liste triée, UNE ligne repliée, aucune carte vide, ni <select> ni champ date", async () => {
    const html = await panel(PREMIUM);
    expect(html).toContain("Gesamtziel");
    expect(html).not.toContain('class="zrg-raster"');
    expect(html).not.toContain("Keine Schritte in den letzten 4 Wochen<");
    expect(html.split("23 Abläufe ohne Schritte in den letzten 4 Wochen").length - 1).toBe(1);
    expect(html).not.toContain("(abgeleitet)");
    expect(html.indexOf('data-ziel="tankkontrolle"')).toBeLessThan(html.indexOf('data-ziel="abwesenheit_ersatz"'));
    expect(html.match(/.{60}(<select|type="date").{20}/g)).toBeNull();
  });
  it("le flux de la chaîne : « noch nicht erfasst » au lieu de 0 %, Engpass sur Bestätigt seulement", async () => {
    const { km } = await ketteDerCapture();
    const Band = (await import("../reglerPremium/KettenZielBand.jsx")).default;
    const html = r(h(Band, { modell: km, darf: true, setzen: async () => ({}) }));
    expect(html).toContain("98,1 %");
    expect(html).toContain("91,7 %");
    expect(html).toContain("−55,6 Std.");
    expect(html).not.toMatch(/>0 %</);
    expect(html.split(">Engpass<").length - 1).toBe(1);
    expect(html.match(/<button[^>]*data-engpass[^>]*>/)[0]).toContain('data-kettenziel="bestaetigt"');
    expect(html.match(/data-kettenziel="durchgefuehrt"[^>]*/)[0]).toContain('data-status="nicht_erfasst"');
  });
  it("les cinq onglets AN se rendent, avec leurs états vides élégants", async () => {
    for (const tabStart of ["szenarien", "uebersicht", "verlauf"]) {
      const html = await panel(PREMIUM, { tabStart });
      expect(html).toContain('class="zpl"');
      expect(html.match(/.{60}(<select|type="date").{20}/g), tabStart).toBeNull();
    }
    expect(await panel(PREMIUM, { tabStart: "verlauf", leer: true })).toContain("Noch keine Einstellung");
    expect(await panel(PREMIUM, { tabStart: "szenarien", leer: true })).toContain("Noch kein Szenario gespeichert");
    const R = await import("./hotfix-regler-1213.welt.js");
    const auto = await panel(PREMIUM, { tabStart: "autonomie", autonomieStart: { zeilen: [], darf_autonomie: true } });
    expect(auto).toContain("Keine Zeile passt");
    const ziel = await panel(PREMIUM, { zielStart: R.detail("tankkontrolle") });
    expect(ziel).toContain("Stellschrauben");
    expect(ziel).toContain("Was hilft?");
  });
  it("sans droit : aucun geste de réglage (ni Soll, ni Übernehmen)", async () => {
    const R = await import("./hotfix-regler-1213.welt.js");
    const html = await panel(PREMIUM, { darf: false, zielStart: R.detail("tankkontrolle") });
    expect(html).not.toContain("Soll setzen");
    expect(html).not.toContain("Übernehmen");
  });
});

describe("④ Selbstständigkeit, Szenarien, Verlauf", () => {
  it("ce qui manque pour monter d'un niveau (règles du serveur)", async () => {
    const M = await import("../reglerPremium/modell.js");
    const z = (stufe, grenze, a, k, f, erlaubt) => ({ stufe, grenze, verlauf: { ausgefuehrt: a, korrigiert: k, fehler: f, erlaubt } });
    expect(M.naechsteStufe(z(2, 4, 2, 0, 0, 2)).text).toBe("Für Stufe 3: noch 8 Läufe.");
    expect(M.naechsteStufe(z(3, 4, 34, 1, 0, 4)).zustand).toBe("bereit");
    expect(M.naechsteStufe(z(3, 4, 20, 2, 1, 3)).text).toBe("Für Stufe 4: noch 10 Läufe, höchstens 5 % korrigiert (jetzt 13 %), kein Fehler in 4 Wochen (jetzt 1).");
    expect(M.naechsteStufe(z(1, 1, 0, 0, 0, 2)).text).toBe("Bleibt bei Stufe 1: Obergrenze dieser Zeile.");
    expect(M.naechsteStufe(z(1, 4, 0, 0, 0, 2)).zustand).toBe("bereit");
    expect(M.naechsteStufe(z(4, 4, 40, 0, 0, 4)).text).toBe("Stufe 5 kommt später.");
  });
  it("Ersatz-Simulation en avant / après, trié par effet", async () => {
    const M = await import("../reglerPremium/modell.js");
    const R = await import("./hotfix-regler-1213.welt.js");
    const v = M.ersatzVergleich(R.vorschau("vertretung", { abwesend: ["fuhrpark"], vertretung: { fuhrpark: "einsatzleiter" } }), R.PROFILE);
    expect(v.ohne).toEqual({ vorher: 6, nachher: 0, delta: -6 });
    expect(v.besser).toBe(true);
    expect(v.zeilen.map((x) => x.profil)).toEqual(["einsatzleiter", "fuhrpark"]);
  });
  it("Verlauf : par jour de Berlin, en mots, jamais l'identifiant technique ; une part en %", async () => {
    const M = await import("../reglerPremium/modell.js");
    const R = await import("./hotfix-regler-1213.welt.js");
    const v = M.verlaufGruppen(R.VERLAUF, { heute: "2026-12-13", namen: { abwesenheit_ersatz: "Abwesenheit: Ersatz finden", tankkontrolle: "Monatliche Tankkontrolle" } });
    expect(v.gruppen.map((g) => g.label)).toEqual(["Heute", "Freitag, 11.12.", "Donnerstag, 10.12.", "Mittwoch, 09.12."]);
    const alle = v.gruppen.flatMap((g) => g.zeilen);
    expect(alle[0].nachherText).toBe("97 %");
    expect(alle.find((z) => z.art === "frist").was).toBe("Abwesenheit: Ersatz finden · Schritt 2");
    expect(alle.map((z) => z.was).join(" ")).not.toMatch(/[#@:_]firma|schritt:|ablauf_fristgerecht/);
    expect(M.verlaufGruppen(R.VERLAUF, { heute: "2026-12-13", filter: "soll" }).gruppen.flatMap((g) => g.zeilen)).toHaveLength(2);
  });
});

describe("⑤ les règles de la maison", () => {
  const DATEIEN = fs.readdirSync(path.join(ROOT, "src/modules/zwillingRegler/reglerPremium")).map((f) => `src/modules/zwillingRegler/reglerPremium/${f}`)
    .concat(["leitstandStil.js", "leitstandBausteine.jsx", "zahlen.js"].map((f) => `src/modules/zwillingRegler/premium/${f}`));   // les pièces de HF3 ; le kit commun (stil.js, Teile.jsx, schalter.js) a ses propres bancs chez D1/HF4
  it("ni <select>, ni champ date, ni message brut ; seulement les jetons de la maison (aucune couleur en dur sauf #fff sur rouge)", () => {
    for (const f of DATEIEN) {
      const s = fs.readFileSync(path.join(ROOT, f), "utf8").split("\n").filter((l) => !/^\s*(\/\/|\/\*\*|\*)/.test(l)).join("\n");   // le code, pas les commentaires
      expect(s, f).not.toMatch(/<select|type="date"|\.message\b/);
      expect((s.match(/#[0-9a-fA-F]{3,6}\b/g) || []).filter((c) => c.toLowerCase() !== "#fff"), f).toEqual([]);
    }
  });
  it("une seule ligne par onglet dans ReglerSeite.jsx, la clé citée en clair, sa fiche existe", () => {
    const s = fs.readFileSync(path.join(ROOT, "src/modules/zwillingRegler/etape7/ReglerSeite.jsx"), "utf8");
    for (const t of ["ziele", "szenarien", "autonomie", "uebersicht", "verlauf"]) expect(s.split("\n").filter((l) => l.includes(`tab === "${t}"`) && l.includes("<Wahl"))).toHaveLength(1);
    expect(fs.readFileSync(path.join(ROOT, "src/modules/zwillingRegler/reglerPremium/schalter.js"), "utf8")).toContain('"zwilling:regler_premium_1213"');
    expect(fs.readFileSync(path.join(ROOT, "docs/schalter/zwilling-regler-premium-1213.md"), "utf8")).toContain("zwilling:regler_premium_1213");
  });
});
