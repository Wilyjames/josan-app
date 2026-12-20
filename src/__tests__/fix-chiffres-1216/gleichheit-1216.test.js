// ============================================================
//  FIX-CHIFFRES 16.12.2026 — LE BANC D'ÉGALITÉ ENTRE LES ÉCRANS (audit 4 point 4 ; audit 1 G4, G7, G8 ; B2 pour le Planspiel).
//  Clé hotfix:eine_quelle_1216 AN (+ hotfix:kette_historie_1216 pour l'historique) sur le monde INVENTÉ de HF1 / AUTO-RES
//  (kette-im-leitstand-1214.welt.js). Pour LA MÊME semaine (KW 50, rejouée le lundi 14.12) :
//   ① Leitstand (leitstandRechnen) = Lage (même modèle) = la source unique (wocheQuelle, que le Planspiel branche) :
//      même Ist prouvé, même offen, même Lücke, même goulot, mêmes poids ;
//   ② la ligne écrite dans l'historique (vorwocheSichern → Nachtrag) porte les mêmes heures que la source pour chaque
//      maillon sans offen, null (« nicht gemessen ») pour un maillon encore offen — jamais 0 ;
//   ③ Regler › Glieder (G7) lit UNE semaine, la même, avec sa KW ; le Tempo du mois lit la même ligne ;
//   ④ le goulot de la Kette der Stunde (KettePremium) = celui de la source pour la même chaîne et le même Soll (G8) ;
//   ⑤ le poids d'un profil (Mein Regelkreis) = celui du Leitstand, au même format (G4).
// ============================================================
import { describe, it, expect, vi, afterEach, beforeAll } from "vitest";
import * as W from "../../modules/zwillingRegler/__tests__/hotfix-kette-1213.welt.js";
import { daten as weltDaten, PROJEKTE } from "../../modules/zwillingRegler/__tests__/kette-im-leitstand-1214.welt.js";

vi.setConfig({ testTimeout: 120000 });
const HEUTE = "2026-12-14";
const KARTE = { "zwilling:leitstand_voll_1213": "an", "zwilling:leitstand_premium_1213": "an", "zwilling:stundenkette_1213": "an",
  "fix:stundenkette_wahrheit_1213": "an", "zwilling:messung_alles_1213": "an", "zwilling:q1_konzept_1213": "an", "zwilling:q6_konzept_1213": "an",
  "hotfix:chiffres_lage_1215": "an", "hotfix:eine_quelle_1216": "an", "hotfix:kette_historie_1216": "an" };
const SOLL = { soll: [{ ziel: "glied:3", wert: 0.95, einheit: "anteil", art: "bestaetigt", stand: "2026-12-01" }, { ziel: "glied:4", wert: 0.9, einheit: "anteil", art: "bestaetigt", stand: "2026-12-01" }] };

let M;
async function lade() {
  vi.resetModules();
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; }, clear: () => ls.clear() });
  (await import("../../data/backendFlag.js"))._readFromFuerBank(KARTE);
  (await import("../../lib/schalterKarte.js")).schalterLeserSetzen(() => KARTE);
  const woche = await import("../../lib/woche.js");
  woche.setBestaetigungsTor(W.bestaetigungsTor());
  woche.setDurchfuehrung({});
  (await import("../../modules/zwillingRegler/q3/SchichtLv.jsx")).schichtLvLeserSetzen(async () => ({ projekte: PROJEKTE(), sd: null }));
  return {
    modell: await import("../../modules/zwillingRegler/leitstandPremium/modell.js"),
    quelle: await import("../../modules/zwillingRegler/quelle/zahlenQuelle1216.js"),
    laden: await import("../../modules/zwillingRegler/leitstand/laden.js"),
    voll: await import("../../modules/zwillingRegler/reglerPremium/modellVoll.js"),
    kette: await import("../../modules/zwillingRegler/leitstand/kette.js"),
    tempo: await import("../../modules/zwillingRegler/q5t7/tempo.js"),
  };
}
const d = () => ({ ...weltDaten(), soll: SOLL });
beforeAll(async () => { M = await lade(); });
afterEach(() => { vi.unstubAllGlobals(); });

describe("① Leitstand = Lage = source unique (Planspiel)", () => {
  it("sans Soll de la Leitung : le Leitstand nomme le même goulot que la source", () => {
    const ohne = () => ({ ...weltDaten(), soll: { soll: [] } });
    const L = M.modell.leitstandRechnen(ohne(), [], HEUTE, "vorwoche");
    const Q = M.quelle.wocheQuelle(ohne(), [], HEUTE, "vorwoche");
    expect(Q.engpass ? Q.engpass.nr : null).toBe(L.kette.engpass);
    if (Q.engpass && Q.engpass.regel === "verlust") expect("engpassLuecke" in L.kette).toBe(false);   // les Startwerte donnent un Soll : ici « unter_soll »
  });
  it("même semaine, mêmes chiffres, maillon par maillon", () => {
    const L = M.modell.leitstandRechnen(d(), [], HEUTE, "vorwoche");
    const Q = M.quelle.wocheQuelle(d(), [], HEUTE, "vorwoche");
    expect(Q.kw).toBe(50); expect(Q.text).toBe("KW 50 · 07.12.–13.12.");
    expect(Q.basis).toBe(L.kette.glieder[0].wirksam);
    expect(Q.luecke).toBe(L.kette.luecke);
    for (const g of L.kette.glieder) {
      const q = Q.glieder[g.nr - 1];
      expect(q.gemessen).toBe(!!g.gemessen);
      if (!g.gemessen) { expect(q.ist).toBe(null); continue; }
      expect(q.ist).toBe(g.offen > 0 ? g.ist : g.wirksam);   // l'Ist PROUVÉ (B2 : jamais les heures encore offen)
      expect(q.offen).toBe(g.offen > 0 ? g.offen : 0);
    }
    expect(Q.engpass ? Q.engpass.nr : null).toBe(L.kette.engpass);   // le goulot du Leitstand (Soll, décision Z1)
    expect(Q.gewichte).toEqual(L.gewichte);
  });
  it("la Lage monte le même modèle : deux appels, mêmes nombres (aucun état caché)", () => {
    const a = M.quelle.wocheQuelle(d(), [], HEUTE, "vorwoche"), b = M.quelle.wocheQuelle(d(), [], HEUTE, "vorwoche");
    expect(JSON.stringify(a.glieder)).toBe(JSON.stringify(b.glieder));
  });
});

describe("② ③ l'historique, Regler › Glieder et le Tempo lisent la même semaine", () => {
  it("la ligne de KW 50 = la source (maillons sans offen) ; null pour un maillon offen ; jamais un faux 0", async () => {
    const Q = M.quelle.wocheQuelle(d(), [], HEUTE, "vorwoche");
    const geschrieben = [];
    await M.laden.vorwocheSichern(d(), HEUTE, { porten: { historieSchreiben: async (m, g) => geschrieben.push([m, g]), historieKorrigieren: async () => null } });
    const kw50 = geschrieben.find(([m]) => m === "2026-12-07");
    expect(kw50).toBeTruthy();
    const g = kw50[1];
    for (const q of Q.glieder) {
      if (!q.gemessen || q.offen > 0) expect(g[q.nr]).toBe(null);
      else expect(g[q.nr]).toBe(q.ist);
    }
    // Glieder : une semaine, la même, avec sa KW
    const zeilen = Object.entries(g).map(([nr, stunden]) => ({ montag: "2026-12-07", glied: Number(nr), stunden }));
    const woche = M.quelle.letzteWocheAnteile(zeilen);
    expect(woche.text).toBe("KW 50");
    const gz = M.voll.gliederZiele(M.kette.anteileAusHistorie(zeilen), {}, woche);
    for (const z of gz.glieder) {
      const q = Q.glieder[z.nr - 1];
      if (g[z.nr] == null) expect(z.ist).toBe(null);
      else expect(z.ist).toBeCloseTo(q.ist / Q.basis, 10);
      expect(z.woche).toBe("KW 50");
    }
    // Tempo : le mois de KW 50 s'arrête au dernier maillon mesuré dans la ligne, sans 0 inventé
    const t = M.tempo.monatsTempo(zeilen, { heute: HEUTE })[0];
    const letzter = [7, 6, 5, 4, 3, 2].find((nr) => g[nr] != null);
    expect(t.bis).toBe(letzter);
  });
});

describe("④ ⑤ goulot et poids", () => {
  it("le goulot de la Kette der Stunde = celui de la source, avec la règle nommée", () => {
    const Q = M.quelle.wocheQuelle(d(), [], HEUTE, "vorwoche");
    const e = M.quelle.engpassEinheitlich(Q.modell.kette, Q.soll);
    expect(e && e.nr).toBe(Q.engpass && Q.engpass.nr);
    if (e) expect(Object.keys(M.quelle.ENGPASS_REGEL)).toContain(e.regel);
  });
  it("sans Soll mesurable : le maillon qui perd le plus, et la règle le dit", () => {
    const k = { glieder: [{ nr: 1, gemessen: true, wirksam: 100 }, { nr: 2, gemessen: true, wirksam: 90, verlust: 10 }, { nr: 3, gemessen: true, wirksam: 60, verlust: 30 }] };
    expect(M.quelle.engpassEinheitlich(k, {})).toMatchObject({ nr: 3, regel: "verlust", stunden: 30 });
    expect(M.quelle.engpassEinheitlich(k, { 3: { wert: 0.5 } })).toBe(null);   // un Soll existe et il est tenu : aucun goulot
    expect(M.quelle.engpassEinheitlich(k, { 3: { wert: 0.8 } })).toMatchObject({ nr: 3, regel: "unter_soll", stunden: 20 });
  });
  it("le poids : le même nombre et le même format qu'au Leitstand (1 décimale)", () => {
    const Q = M.quelle.wocheQuelle(d(), [], HEUTE, "vorwoche");
    for (const p of Object.keys(Q.gewichte)) {
      const a = M.quelle.gewichtAnzeige(Q.gewichte, p);
      if (!a) continue;
      expect(a.wert).toBe(Q.modell.gewichte[p].gewicht);
      expect(a.text).toMatch(/^\d{1,3}(,\d)? %$/);
    }
  });
});

describe("libellé de la semaine (source unique)", () => {
  it("semaine suivante : lundi–dimanche, « Vorschau » ; Vorwoche : lundi–dimanche", () => {
    const n = M.quelle.wocheQuelle(d(), [], HEUTE, "naechste");
    expect(n.text).toBe("KW 52 · 21.12.–27.12. · Vorschau");
    expect(M.quelle.wocheQuelle(d(), [], HEUTE, "vorwoche").text).toBe("KW 50 · 07.12.–13.12.");
  });
});
