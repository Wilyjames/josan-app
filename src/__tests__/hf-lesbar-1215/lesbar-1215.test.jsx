// ============================================================
//  HOTFIX 15.12.2026 (hotfix:lesbar_1215, revue externe vérifiée par DOK, section 2) — CE QUE LES CHIFFRES MONTRENT.
//  Affichage seul : aucun calcul ne change. Le banc rend les VRAIS composants côté serveur (données inventées des mondes
//  hotfix-kette-1213 / hotfix-regler-1213, projet « erfunden ») :
//   (a) chaque % de la Lage, de la Kette (KettePremium) et des Ziele (KettenZielBand) montre « x von y Std » et sa période
//       (« KW 50 ») ; « Beauftragt » dit « aus Wochenplan » (44-bis) ; une base < 20 Std : « wenig Daten » ;
//   (b) (c) hors Leitstand : à AUTO-KOMM (son banc src/__tests__/hotfix-lesbar-1215/) — rien ici ;
//   (d) Kraftstoff : « teilweise erfasst · x von n Fahrten mit Betrag », jamais un total donné pour complet ;
//   (e) niveau d'autonomie : « eingestellt » ; le compteur du Cockpit : « ausgeführt (laut Protokoll) ».
//  Clé AUS (absente, « aus », autre valeur) : le HTML est le même sous les trois formes, sans aucun mot de la clé (et le même
//  qu'à la base ce5534b662 : vérifié à la livraison, voir travail/HF-TEXTE/lesbar-1215.md).
//  TZ=UTC et TZ=Europe/Berlin.
// ============================================================
import { describe, it, expect, vi, afterEach, beforeEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";

vi.setConfig({ testTimeout: 60000 });
const ZR = "../../modules/zwillingRegler";
const TB = "../../modules/tagesbericht";
const BASIS = {
  "zwilling:leitstand_voll_1213": "an", "zwilling:leitstand_premium_1213": "an", "zwilling:q1_konzept_1213": "an",
  "zwilling:stundenkette_1213": "an", "fix:stundenkette_wahrheit_1213": "an", "zwilling:messung_alles_1213": "an", "n3:q2_reste_1213": "an",
  "concept:leitstand_kette_reste_1214": "an", "zwilling:leitstand_reste_1214": "an", "zwilling:concept_reste_1213": "an", "zwilling:q6_konzept_1213": "an",
  "hotfix:texte_1214": "an", "tagesbericht:modul": "an", "tagesbericht:design": "an", "zwilling:mein_zwilling_1205": "an", "zwilling:mein_profil_schritte_1208": "an",
};
const LB = "hotfix:lesbar_1215";
const AUS_FORMEN = [["absente", {}], ["« aus »", { [LB]: "aus" }], ["autre valeur", { [LB]: "AN" }]];
const JETZT = "2026-12-15T07:14:00.000Z";   // 08:14 à Berlin
const text = (html) => html.replace(/<style[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, "\"").replace(/&#x27;/g, "'").replace(/\s+/g, " ");

async function karteSetzen(karte) {
  vi.resetModules();
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; }, clear: () => ls.clear() });
  (await import("../../data/backendFlag.js"))._readFromFuerBank(karte);
  (await import("../../lib/schalterKarte.js")).schalterLeserSetzen(() => karte);
}

/** Lage (vraie vue, avec sa vraie KetteResteKarte), Ziele (KettenZielBand), Kette (KettePremium) : le monde de la Kette. */
async function ketteSeiten(extra) {
  await karteSetzen({ ...BASIS, ...extra });
  const KW = await import(`${ZR}/__tests__/hotfix-kette-1213.welt.js`);
  const RW = await import(`${ZR}/__tests__/hotfix-regler-1213.welt.js`);
  const { LeitstandPremiumAnsicht } = await import(`${ZR}/leitstandPremium/LeitstandPremium.jsx`);
  const daten = RW.leitstand(KW.HEUTE);
  const jetzt = new Date(KW.JETZT);
  const lage = r(h(LeitstandPremiumAnsicht, { daten, faelle: [], heute: KW.HEUTE, jetzt, darf: true, porten: { autonomieMelden: () => {} } }));
  const woche = await import("../../lib/woche.js");
  woche.setBestaetigungsTor(KW.bestaetigungsTor()); woche.setDurchfuehrung({});
  const sk = { weeks: KW.wochen(), lnState: KW.lnState(), soll: null, stand: KW.JETZT, ...KW.erfasst(), zukunft: KW.zukunft(), projekte: [], lnStufen: { sids: {}, dokumente: 4, stand: "2026-12-13T07:00:00.000Z" } };
  const { ketteBerechnen } = await import(`${ZR}/kettePremium/wahrheit.js`);
  const { ketteZiele } = await import(`${ZR}/reglerPremium/modell.js`);
  const { default: KettenZielBand } = await import(`${ZR}/reglerPremium/KettenZielBand.jsx`);
  const { default: KettePremium } = await import(`${ZR}/kettePremium/KettePremium.jsx`);
  const modell = ketteZiele(ketteBerechnen(sk, [], KW.HEUTE), {});
  const ziele = r(h(KettenZielBand, { modell, darf: false, setzen: async () => ({}) }));
  const kette = r(h(KettePremium, { daten: sk, heute: KW.HEUTE, jetzt }));
  vi.unstubAllGlobals();
  return { lage, ziele, kette, modell };
}

async function kleine(extra) {
  await karteSetzen({ ...BASIS, ...extra });
  const { kraftstoffKachel } = await import(`${ZR}/q3/vorausO2.js`);
  const { Schaetzung } = await import("../../modules/kraftstoff/components/VerbrauchWoche.jsx");
  const { vorschauSatz } = await import(`${ZR}/selbst/selbst.js`);
  const { default: AutopilotKarte } = await import(`${TB}/components/AutopilotKarte.jsx`);
  const o = {
    kachel: kraftstoffKachel({ gemessen: true, fahrten: 7, km: 120, liter: 10, eur: 0, offen: 7, geschaetzt: 0, preisFehlt: false }),
    kachelVoll: kraftstoffKachel({ gemessen: true, fahrten: 7, km: 120, liter: 10, eur: 21.5, offen: 0, geschaetzt: 0, preisFehlt: false }),
    schaetzung: r(h(Schaetzung, { s: { fahrten: 5, offen: 2, vollstaendig: false, eur: 12.4, km: 80, liter: 6, grund: null } })),
    vorschau: vorschauSatz({ allein: 661, bleiben: 104, warum: { lohn: 3, projekte: 1 } }),
    autopilot: r(h(AutopilotKarte, { autopilot: { automatisch: 12, warten: 2, einspruch: 1, stunden: 24 } })),
  };
  vi.unstubAllGlobals();
  return o;
}

beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date(JETZT)); });
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

describe("hotfix:lesbar_1215 · les outils (purs)", () => {
  it("basisText, wenig Daten, kwText, teilweiseText, beauftragtQuelle", async () => {
    const L = await import("../../lib/hotfixLesbar1215.js");
    expect(L.basisText(312, 351, "KW 50")).toBe("312 von 351 Std · KW 50");
    expect(L.basisText(12, 18.5, "KW 50")).toBe("12 von 18,5 Std · KW 50 · wenig Daten");
    expect(L.basisText(20, 20)).toBe("20 von 20 Std");
    expect(L.basisText(5, null)).toBe("");
    expect(L.kwText("2026-12-07")).toBe("KW 50");
    expect(L.kwText("2026-11-30", "2026-12-13")).toBe("KW 49–50");
    expect(L.kwText("2026-12-28")).toBe("KW 53");
    expect(L.kwText("kaputt")).toBe("");
    expect(L.teilweiseText(3, 10)).toBe("teilweise erfasst · 3 von 10 Belegen mit Betrag");
    expect(L.teilweiseText(10, 10)).toBe("");
    expect(L.beauftragtQuelle({ quelle: "Wochenplan (alle Schichten, auch Ausfälle)" })).toBe("aus Wochenplan");
    expect(L.beauftragtQuelle({ quelle: "LV-Hülle, anteilig je Woche", vertrag: true })).toBe("aus LV-Hülle");
  });
});

describe("hotfix:lesbar_1215 · (a) la base de chaque pourcentage", () => {
  it("AN · Leitstand › Lage : héros, Beauftragt, Gewicht, Schritte, tous avec « x von y Std » et la KW", async () => {
    const { lage } = await ketteSeiten({ [LB]: "an" });
    const t = text(lage);
    expect(t).toContain("bis zum Ende der Kette 0 von 200 Std · KW 50 · Stand");
    expect(t).toMatch(/Beauftragt Projektmanager 200 Std\. aus Wochenplan /);
    expect(t).not.toMatch(/Beauftragt Projektmanager 200 Std\. 100 %/);
    expect(t).toContain("LN-Management 100 % 200 von 200 Std Lücke · KW 50 ");
    expect(t).toContain("Jeder Schritt im Vergleich zum Ziel ");
    expect(t).toMatch(/2\. Geplant 100 % \(Ziel 100 %\) · 200 von 200 Std /);
    // chaque pastille de Schritt porte sa base
    const pastilles = [...lage.matchAll(/<li class="zkr4-feu"[\s\S]*?<\/li>/g)].map((m) => text(m[0]));
    expect(pastilles.length).toBeGreaterThan(3);
    for (const p of pastilles) expect(p, p).toMatch(/ % \(Ziel [\d,]+ %\) · [\d.,]+ von [\d.,]+ Std/);
  });

  it("AN · Ziele (KettenZielBand) : maillon 1 « aus Wochenplan · KW », chaque maillon mesuré « x von y Std »", async () => {
    const { ziele, modell } = await ketteSeiten({ [LB]: "an" });
    const t = text(ziele);
    expect(modell.zeitraum.kw).toMatch(/^KW \d+/);
    expect(t).toMatch(new RegExp(`aus Wochenplan · ${modell.zeitraum.kw}`));
    expect(t).not.toMatch(/ 100 % Basis/);
    const gemessen = modell.ziele.filter((z) => z.status === "gemessen");
    expect(gemessen.length).toBeGreaterThan(0);
    expect((ziele.match(/data-lesbar="basis"/g) || []).length).toBe(gemessen.length);
  });

  it("AN · Kette (KettePremium) : Beauftragt avec sa source, Angekommen et Lücke avec leur base", async () => {
    const { kette } = await ketteSeiten({ [LB]: "an" });
    const t = text(kette);
    expect(t).toMatch(/Beauftragt [\d.,]+ Std\. KW [\d–]+, bis heute · aus Wochenplan/);
    expect(t).toMatch(/Angekommen [\d.,]+ Std\. bis „[^“]+“ · [\d,]+ % · [\d.,]+ von [\d.,]+ Std · KW [\d–]+/);
    expect(t).toMatch(/Ausgangsmenge · aus Wochenplan · KW [\d–]+/);
    expect(t).not.toContain("100 % · Ausgangsmenge");
  });

  it.each(AUS_FORMEN)("AUS (%s) : Lage, Ziele et Kette identiques à la clé absente, aucun mot de la clé", async (_n, k) => {
    const ref = await ketteSeiten({});
    const x = await ketteSeiten(k);
    expect(x.lage).toBe(ref.lage);
    expect(x.ziele).toBe(ref.ziele);
    expect(x.kette).toBe(ref.kette);
    for (const html of [x.lage, x.ziele, x.kette]) {
      expect(html).not.toContain("data-lesbar");
      expect(html).not.toContain("aus Wochenplan");
      expect(text(html)).not.toMatch(/\d von [\d,]+ Std/);
    }
    expect(text(x.lage)).toContain("bis zum Ende der Kette Stand");
  });
});

describe("hotfix:lesbar_1215 · (d) (e)", () => {
  it("AN · (d) Kraftstoff : « teilweise erfasst » et le nombre de Fahrten comptées ; complet : comme hier", async () => {
    const o = await kleine({ [LB]: "an" });
    expect(o.kachel.fuss).toContain("teilweise erfasst · 0 von 7 Fahrten mit Betrag");
    expect(o.kachel.fuss).not.toContain("ohne Betrag");
    expect(o.kachelVoll.fuss).not.toContain("teilweise");
    expect(text(o.schaetzung)).toContain("teilweise erfasst · 2 × ");
  });
  it("AN · (e) Selbstständigkeit « eingestellt » ; Autopilot « ausgeführt (laut Protokoll) », jamais « Alles läuft von allein »", async () => {
    const o = await kleine({ [LB]: "an" });
    expect(o.vorschau).toMatch(/^661 Aktionen dürfen von allein laufen \(eingestellt\) · 104 bleiben bei dir/);
    const t = text(o.autopilot);
    expect(t).toContain("Heute automatisch ausgeführt (laut Protokoll)");
    expect(t).toContain("Eingestellt: Das Netz darf von allein handeln");
    expect(t).not.toContain("Alles läuft von allein");
    expect(t).not.toContain("automatisch erledigt");
  });
  it.each(AUS_FORMEN)("AUS (%s) : (d) (e) d'hier", async (_n, k) => {
    const o = await kleine(k);
    expect(o.kachel.fuss).toContain("7 ohne Betrag");
    expect(text(o.schaetzung)).not.toContain("teilweise");
    expect(o.vorschau).toMatch(/^661 Aktionen laufen von allein/);
    expect(text(o.autopilot)).toContain("automatisch erledigt");
  });
  it("garde-fous : ni <select>, ni input date/heure, ni #000 dans les rendus AN", async () => {
    const { lage, ziele, kette } = await ketteSeiten({ [LB]: "an" });
    for (const html of [lage, ziele, kette]) {
      expect(html).not.toMatch(/<select/);
      expect(html).not.toMatch(/type="(date|time|datetime-local)"/);
      expect(html).not.toMatch(/#000\b/);
    }
  });
});
