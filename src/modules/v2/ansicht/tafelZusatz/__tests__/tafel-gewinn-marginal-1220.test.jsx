// ============================================================
//  K-CONCEPT-TAFEL T5 (compte 3, 20.12.2026) — concept 6.3 : l.212 (recalcul avant/après), l.402 (gain marginal : avec et
//  sans, pertes déplacées, réserves consommées, lendemain), l.404-413 (gain combiné, dernière condition à lever) ;
//  clé concept:v2_gewinn_marginal_1220 (AUS).
//  ① AUS = octet, référence calculée À L'EXÉCUTION (consigne C3 03:01Z, aucune empreinte figée, aucun git show) : pour
//    4 cartes × 4 profils, le HTML du composant COMPLET V2Tafel avec la clé ABSENTE est la référence ; « aus », « AN », true,
//    carte illisible pour cette clé, et « an » sans droit « plan » donnent le MÊME HTML ; identité : useTafelZusatz rend
//    null (bild n'est pas recopié) ; la clé ne se lit « an » que pour « an ».
//  ② AN, monde FICTIF des bancs (ziel/__tests__/_welt4wochen.js, générateur pur) : une mesure seule ; une COMBINAISON
//    (chaque mesure seule 0 Std., ensemble +24 Std.) avec la dernière condition ; recherche injectée (fausse, déterministe)
//    pour les pertes déplacées, le refus quand des heures FERMES sont perdues et l'effet sur le lendemain.
//  ③ aucun nom, id, Baustelle ni montant ; « nicht gelesen » ; règles d'écran.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { akteurLeserSetzen } from "../../../../../lib/akteurKarte.js";
import { V2Tafel, TafelAnsicht } from "../../tafel/V2Tafel.jsx";
import { useTafelZusatz } from "../TafelZusatz.jsx";
import { tafelBild } from "../../tafel/tafelWelt.js";
import { V2_GEWINN_MARGINAL, gewinnMarginalAn, gewinnTafel, NICHT_GELADEN_GEWINN } from "../gewinnTafel.js";
import { realZustand } from "../../../ziel/lesen/realZustand.js";
import { plusTage, berlinTeile } from "../../../kern/index.js";
import { welt4Wochen } from "../../../ziel/__tests__/_welt4wochen.js";

const WURZEL = path.resolve(__dirname, "../../../../../..");
const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");
afterEach(() => { schalterLeserSetzen(null); akteurLeserSetzen(null); });

const KARTEN = {
  leer: {},
  tafel: { "concept:v2_ecran_tafel_1219": "an", "concept:v2_chiffres_1219": "an" },
  tafelEcht: { "concept:v2_ecran_tafel_1219": "an", "concept:v2_chiffres_1219": "an", "concept:v2_echte_daten_1217": "an" },
  alle: { "concept:v2_ecran_tafel_1219": "an", "concept:v2_chiffres_1219": "an", "concept:v2_wahrheit06_1219": "an", "concept:v2_audit54_1219": "an", "fix:v2_tafel_quellen_frische_1219": "an", "fix:datum_anzeige_1219": "an" },
};
const PROFILE = ["chefin", "disposition", "mitarbeiter", null];
const zeige = (karte, d) => { schalterLeserSetzen(() => karte); akteurLeserSetzen(() => (d ? { drole: d } : null)); return r(h(V2Tafel)); };

describe("① clé AUS = à l'octet (référence calculée à l'exécution)", () => {
  for (const [k, karte] of Object.entries(KARTEN)) {
    it(`V2Tafel complet, carte « ${k} » : clé absente = référence ; « aus », « AN », true, « an » sans droit « plan » = même HTML`, () => {
      for (const d of PROFILE) {
        const ref = zeige(karte, d);
        expect(ref).not.toMatch(/data-v2t-gewinn/);
        for (const w of ["aus", "AN", true, "an"]) expect(zeige({ ...karte, [V2_GEWINN_MARGINAL]: w }, d), `${k}/${d}/${w}`).toBe(ref);
      }
    });
  }
  it("identité : clé AUS → useTafelZusatz rend null, le bild de l'hôte n'est pas recopié", () => {
    let wert = "pas appelé";
    const Sonde = () => { wert = useTafelZusatz({ quelle: { verdikte: [], kopie: false }, stand: null, an: true, leser: { darf: { plan: true } } }); return null; };
    for (const karte of [{}, { [V2_GEWINN_MARGINAL]: "aus" }, { [V2_GEWINN_MARGINAL]: "AN" }]) { schalterLeserSetzen(() => karte); wert = "pas appelé"; r(h(Sonde)); expect(wert).toBe(null); }
    schalterLeserSetzen(() => { throw new Error("Karte kaputt"); }); wert = "pas appelé"; r(h(Sonde)); expect(wert).toBe(null);
    schalterLeserSetzen(() => ({ [V2_GEWINN_MARGINAL]: "an" })); r(h(Sonde)); expect(wert).toEqual({ gewinn: { gelesen: false, grund: NICHT_GELADEN_GEWINN } });   // contre-épreuve
  });
  it("la clé ne se lit « an » que pour la chaîne exacte « an »", () => {
    expect(V2_GEWINN_MARGINAL).toBe("concept:v2_gewinn_marginal_1220");
    expect(gewinnMarginalAn()).toBe(false);
    for (const w of [undefined, "aus", "AN", "true", true, 1, ""]) { schalterLeserSetzen(() => ({ [V2_GEWINN_MARGINAL]: w })); expect(gewinnMarginalAn()).toBe(false); }
    schalterLeserSetzen(() => ({ [V2_GEWINN_MARGINAL]: "an" }));
    expect(gewinnMarginalAn()).toBe(true);
    schalterLeserSetzen(() => { throw new Error("Karte kaputt"); });
    expect(gewinnMarginalAn()).toBe(false);
  });
  it("TafelZusatz.jsx : calcul seulement clé AN + droit « plan » + données réelles ; V2Tafel.jsx sans ligne de T5 ; tafelWelt.js : 1 ligne complétée", () => {
    const z = lies("src/modules/v2/ansicht/tafelZusatz/TafelZusatz.jsx");
    expect(z).toMatch(/const gewinn = useMemo\(\(\) => \(gewinnAn && darfPlan && an \? gewinnTafel\(standG, \{ heute: heuteIso\(\) \}\) : null\), \[gewinnAn, darfPlan, an, standG\]\);/);   // C2-VITESSE (perf:app_tempo_1223) : standG = useSpaeter(stand, 1), AUS : stand
    expect(z).toMatch(/standG = useSpaeter\(stand, 1\)/);
    expect(z).toMatch(/\{b\.gewinn \? <GewinnTeil g=\{b\.gewinn\} \/> : null\}/);
    expect(lies("src/modules/v2/ansicht/tafel/V2Tafel.jsx")).not.toMatch(/gewinn/i);
    expect(lies("src/modules/v2/ansicht/tafel/tafelWelt.js")).toMatch(/^import \{ bedarfsDeckungLuecke \} from "\.\.\/\.\.\/modell\/wahrheit06\.js"; export \{ gewinnMarginalVoll \} from "\.\.\/\.\.\/modell\/wahrheit06\.js";/m);
  });
});

const HEUTE = "2026-11-23";
const standVon = (o) => { const w = welt4Wochen(o); return { weeks: w.wochen, sd: w.stammdaten, verf: null }; };

describe("② clé AN = l'exigence 6.3", () => {
  it("une mesure seule : avec et sans, recalculés sur les mêmes Einsätze ; « Reserve: nicht gelesen » ; pas de combinaison", () => {
    const g = gewinnTafel(standVon({ wochen: 1, reserve: 0, offen: 0.3, standorte: 4 }), { heute: HEUTE });
    expect(g.gelesen).toBe(true);
    expect(g.fenster).toBe("heute und morgen (23.11.2026, 24.11.2026) · 16 Einsätze · 4 Orte");
    expect(g.ohne).toBe("ohne Maßnahme: 168 Std. heute bereit, 192 Std. morgen");
    expect(g.massnahmen.map((m) => m.text)).toEqual([
      "1 Person mehr (100 SI): ohne 168 Std. · mit 168 Std. bereit · heute 0 Std. · Reserve: nicht gelesen · Folgetag 0 Std. · zusammen 0 Std.",
      "1 Person mehr (150 SA): ohne 168 Std. · mit 168 Std. bereit · heute 0 Std. · Reserve: nicht gelesen · Folgetag 0 Std. · zusammen 0 Std.",
      "1 Person mehr (300 SAS): ohne 168 Std. · mit 192 Std. bereit · heute +24 Std. · Reserve: nicht gelesen · Folgetag 0 Std. · zusammen +24 Std.",
    ]);
    expect(g.kombi).toEqual({ empfehlung: "einzeln", text: "Keine Kombination nötig: beste einzelne Maßnahme +24 Std., alle zusammen +24 Std. heute", letzte: [] });
  });
  it("COMBINAISON : chaque mesure seule 0 Std., ensemble +24 Std. → recommandée, avec la dernière condition à lever", () => {
    const g = gewinnTafel(standVon({ wochen: 1, reserve: 0, offen: 0.5, standorte: 3, seed: 1 }), { heute: HEUTE });
    expect(g.massnahmen.every((m) => /heute 0 Std\./.test(m.text))).toBe(true);
    expect(g.kombi.empfehlung).toBe("kombination");
    expect(g.kombi.text).toBe("Empfehlung: zusammen 1 Person mehr (150 SA) + 1 Person mehr (300 SAS): +24 Std. heute · einzeln: 1 Person mehr (100 SI) 0 Std. · 1 Person mehr (150 SA) 0 Std. · 1 Person mehr (300 SAS) 0 Std.");
    expect(g.kombi.letzte).toEqual([
      "Sind die anderen erledigt, ist „1 Person mehr (150 SA)“ die letzte Bedingung: +24 Std.",
      "Sind die anderen erledigt, ist „1 Person mehr (300 SAS)“ die letzte Bedingung: +24 Std.",
    ]);
    const html = r(h(TafelAnsicht, { bild: { ...tafelBild({ verdikte: [], kopie: false, stand: null, quellen: {} }), gewinn: g } }));
    expect(html).toContain('data-v2t-kombi="kombination"');
    expect((html.match(/die letzte Bedingung/g) || []).length).toBe(2);
  });
  it("pertes déplacées, heures FERMES perdues (mesure écartée) et lendemain : recherche injectée, mêmes Einsätze", () => {
    const st = standVon({ wochen: 1, reserve: 0, offen: 0.3, standorte: 4 });
    const rz = realZustand({ wochen: st.weeks, stammdaten: st.sd, verf: null, von: HEUTE, bis: plusTage(HEUTE, 2) });
    const tag = (e) => berlinTeile(e.segment.von).tag;
    const zwei = rz.zustand.engagements.filter((e) => tag(e) === HEUTE || tag(e) === plusTage(HEUTE, 1));
    const orte = [...new Set(zwei.map((e) => e.baustelle))].sort();
    const ortName = (e) => `Ort ${orte.indexOf(e.baustelle) + 1}`;
    const heuteB = zwei.find((e) => tag(e) === HEUTE && rz.mandat.geschuetzt.includes(e.engagementId));   // un Einsatz FERME d'aujourd'hui
    const heuteA = zwei.find((e) => tag(e) === HEUTE && e.baustelle !== heuteB.baustelle);                // un autre site, aujourd'hui
    const morgenB = zwei.find((e) => tag(e) === plusTage(HEUTE, 1) && e.baustelle === heuteB.baustelle);   // demain, au site de heuteB
    expect([heuteA, heuteB, morgenB].every(Boolean)).toBe(true);
    const B = ortName(heuteB);
    const alle = rz.zustand.engagements.map((e) => e.engagementId);
    // sans mesure : tout sauf heuteA ; avec la 1re mesure : heuteA gagné, heuteB (ferme) et morgenB perdus (personne déplacée)
    const suche = (m, z) => {
      const mit1 = z.ressourcen.some((x) => x.id === "gewinn:1:1");
      const aus = mit1 ? [heuteB.engagementId, morgenB.engagementId] : [heuteA.engagementId];
      return { sparsam: { abgedeckt: alle.filter((id) => !aus.includes(id)) } };
    };
    const g = gewinnTafel(st, { heute: HEUTE, suche });
    const m = g.massnahmen[0];
    expect(m.verworfen).toBe(true);
    expect(m.verlagert).toEqual([`${B} −24 Std.`]);
    expect(m.text).toBe(`1 Person mehr (100 SI): ohne 168 Std. · mit 168 Std. bereit · heute 0 Std. · Reserve: nicht gelesen · Folgetag −24 Std. · zusammen −24 Std. · verworfen: Feste Stunden gehen verloren: ${B} 24 Std.`);
    const html = r(h(TafelAnsicht, { bild: { ...tafelBild({ verdikte: [], kopie: false, stand: null, quellen: {} }), gewinn: g } }));
    expect(html).toContain('data-verworfen="ja"');
    expect(html).toContain(`verlagerte Verluste: ${B} −24 Std.`);
  });
});

describe("③ écran : rien d'inventé, rien de privé", () => {
  it("aucun nom, aucun id, aucune Baustelle ni montant ; les sites sont « Ort n »", () => {
    const g = gewinnTafel(standVon({ wochen: 1, reserve: 0, offen: 0.5, standorte: 3, seed: 1 }), { heute: HEUTE });
    const html = r(h(TafelAnsicht, { bild: { ...tafelBild({ verdikte: [], kopie: false, stand: null, quellen: {} }), gewinn: g } }));
    const teil = html.slice(html.indexOf("data-v2t-gewinn"), html.indexOf("Wie belastbar"));
    expect(teil).toContain('data-v2t-gewinn="gelesen"');
    expect(teil).not.toMatch(/Testperson|TP\d|ma-\d|Baustelle|Kunde|gewinn:|extern:|erwerb:|m\d\b|€|\bEUR\b/);
    expect(teil).not.toMatch(/\d h\b/);
    expect(JSON.stringify(g)).not.toMatch(/Testperson|ma-\d{3}|Baustelle \d/);
  });
  it("sans plan, sans jour, sans Schicht aujourd'hui : « nicht gelesen »", () => {
    for (const s of [null, undefined, {}, { weeks: [] }]) expect(gewinnTafel(s, { heute: HEUTE })).toEqual({ gelesen: false, grund: NICHT_GELADEN_GEWINN });
    expect(gewinnTafel(standVon({ wochen: 1 }), { heute: "" })).toEqual({ gelesen: false, grund: NICHT_GELADEN_GEWINN });
    expect(gewinnTafel(standVon({ wochen: 1 }), { heute: "2026-11-28" })).toEqual({ gelesen: false, grund: "nicht gelesen: heute keine Schicht im geladenen Plan" });
    const html = r(h(TafelAnsicht, { bild: { ...tafelBild({ verdikte: [], kopie: false, stand: null, quellen: {} }), gewinn: gewinnTafel(null, { heute: HEUTE }) } }));
    expect(html).toContain('data-v2t-gewinn="nicht"');
  });
  it("pas de px (sauf 1px), pas de <select>, pas de lookbehind, pas de « h », aucune écriture", () => {
    for (const p of ["src/modules/v2/ansicht/tafelZusatz/gewinnTafel.js", "src/modules/v2/ansicht/tafelZusatz/TafelZusatz.jsx"]) {
      const s = lies(p);
      expect(s.replace(/\b1px\b/g, "")).not.toMatch(/\d+px\b/);
      expect(s).not.toMatch(/<select/i);
      expect(s).not.toMatch(/\(\?<[=!]/);
      expect(s).not.toMatch(/\d\s?h\b["'` <]/);
      expect(s).not.toMatch(/supabase|\b(sSet|sDel|\.rpc\(|\.insert\(|\.upsert\()/);
    }
  });
});
