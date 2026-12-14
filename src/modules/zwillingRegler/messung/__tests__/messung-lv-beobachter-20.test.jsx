// ============================================================
//  MESURE · ligne 20 (Q1 § 2 ; clé zwilling:messung_alles_1213) — « Observateur : enveloppe LV estimée dès le plan
//  confirmé ». La chaîne du Zwilling ne voyait l'enveloppe LV que depuis les Abrufe (LN) ; ici elle est estimée dès les
//  Schichten confirmées, avec l'observateur de HF3 (q6/beobachter.js, l.168) pour les heures encore en route, et marquée
//  « geschätzt » — jamais une mesure.
//   ① AUS : l'objet d'hier, projets fournis ou non ; aucun champ `lvBeobachter`.
//   ② AN (monde de HF1) : maillon 7 porte l'observateur ; la chaîne mesurée (Lücke, pertes, goulot, maillon 7 de la
//      ligne 32) est identique à l'octet : l'estimation n'y entre pas.
//   ③ la règle : abgerufen (mesuré) + vergangen (LN reçu + en route × quote du temps mort, en retard = manquant ;
//      moins les Abrufe de la fenêtre) + geplant confirmé ; non confirmé montré, jamais compté ; avant la fenêtre : appelé ;
//      sans LN lus : le plan seul ; sans position en heures : rien.
//   ④ à l'écran : « geschätzt » sur chaque chiffre, la source nommée, aucun montant, aucun texte technique.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import * as W from "../../__tests__/hotfix-kette-1213.welt.js";
import { lvBeobachtenSchichten, lvHuelle, lvZeileText, LV_BEOBACHTER_QUELLE } from "../../kettePremium/lvBeobachter.js";

vi.setConfig({ testTimeout: 120000 });
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });
const WAHR = { "zwilling:stundenkette_1213": "an", "fix:stundenkette_wahrheit_1213": "an" };
const MESS = { ...WAHR, "zwilling:messung_alles_1213": "an" };

async function lade(karte) {
  vi.resetModules();
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; }, clear: () => ls.clear() });
  (await import("../../../../data/backendFlag.js"))._readFromFuerBank(karte);
  (await import("../../../../lib/schalterKarte.js")).schalterLeserSetzen(() => karte);
  const woche = await import("../../../../lib/woche.js");
  woche.setBestaetigungsTor(W.bestaetigungsTor());
  woche.setDurchfuehrung({});
  return { ...(await import("../../kettePremium/KettePremium.jsx")), ...(await import("../../kettePremium/wahrheit.js")) };
}
const projekte = (lv = 400) => [
  { id: "p1", titel: "Projekt Nord", baustellen: [W.BAUSTELLEN.A], lose: [{ positionen: [{ nr: "1", einheit: "h", preis: 4711.5, mengeLV: lv, mengeNT: lv ? 20 : 0 }, { nr: "2", einheit: "m", preis: 99, mengeLV: 900 }],
    abrufe: [{ datum: "2026-12-03", mengen: { "1": 60, "2": 999 } }, { datum: "2026-12-20", mengen: { "1": 500 } }] }] },
  { id: "p2", titel: "Projekt Süd", baustellen: [W.BAUSTELLEN.B], lose: [{ positionen: [{ nr: "1", einheit: "Std", preis: 1234.25, mengeLV: lv ? 50 : 0 }], abrufe: [] }] },
];
const daten = (extra = {}) => ({ weeks: W.wochen(), lnState: W.lnState(), soll: null, stand: W.JETZT, ...W.erfasst(), zukunft: W.zukunft(), ...extra });
const g = (k, nr) => k.kette.glieder.find((x) => x.nr === nr);
const ohneLv = (k) => ({ ...k, kette: { ...k.kette, glieder: k.kette.glieder.map(({ lvBeobachter, ...x }) => x) } });   // eslint-disable-line no-unused-vars

describe("① AUS : l'objet d'hier", () => {
  it("projets fournis ou non : identique, aucun observateur LV", async () => {
    const M = await lade(WAHR);
    const a = M.ketteBerechnen(daten(), W.faelle(), W.HEUTE);
    const b = M.ketteBerechnen(daten({ projekte: projekte() }), W.faelle(), W.HEUTE);
    expect(b).toEqual(a);
    expect(b.kette.glieder.some((x) => "lvBeobachter" in x)).toBe(false);
  });
});

describe("② AN : l'observateur au maillon 7, la chaîne mesurée intacte", () => {
  it("maillon 7 porte l'estimation ; sans elle, l'objet est celui de la ligne 32 à l'octet", async () => {
    const M = await lade(MESS);
    const mit = M.ketteBerechnen(daten({ projekte: projekte() }), W.faelle(), W.HEUTE);
    const ohne = M.ketteBerechnen(daten({ projekte: projekte(0) }), W.faelle(), W.HEUTE);   // mêmes Abrufe, aucune enveloppe en heures
    expect(g(ohne, 7).lvBeobachter).toBeUndefined();
    const lv = g(mit, 7).lvBeobachter;
    expect(lv.geschaetzt).toBe(true);
    expect(lv.quelle).toBe(LV_BEOBACHTER_QUELLE);
    expect(ohneLv(mit)).toEqual(ohne);   // Lücke, pertes, goulot, maillon 7 mesuré : rien ne bouge
    const nord = lv.projekte.find((z) => z.id === "p1");
    expect(nord.lvH).toBe(420);   // LV + NT des positions en heures ; la position en mètres ne compte pas
    expect(nord.abgerufenH).toBe(60);   // l'Abruf du 20.12 est à venir : pas encore mesuré
    expect(nord.letzterAbruf).toBe("2026-12-03");
    expect(nord.schaetzungH).toBeCloseTo(nord.abgerufenH + nord.vergangenErwartetH + nord.geplantH, 5);
    expect(nord.spanne[0]).toBeLessThanOrEqual(nord.schaetzungH);
    expect(nord.spanne[1]).toBeGreaterThanOrEqual(nord.schaetzungH);
    expect(nord.restH).toBeCloseTo(nord.lvH - nord.schaetzungH, 5);
    // dans la fenêtre de la chaîne, « pas encore appelé » est la même grandeur que le reste du maillon 7 (ligne 32)
    const t7 = Object.fromEntries(g(mit, 7).teile.map((x) => [x.projekt, x]));
    expect(nord.vergangenH).toBe(t7[W.BAUSTELLEN.A].offen);
    expect(lv.planVon).toBe(mit.zeitraum.von);
    const sued = lv.projekte.find((z) => z.id === "p2");
    expect(sued.letzterAbruf).toBe(null);
    expect(sued.abgerufenH).toBe(0);
    expect(lv.projekte[0].restH / lv.projekte[0].lvH).toBeLessThanOrEqual(lv.projekte[1].restH / lv.projekte[1].lvH);   // le plus serré d'abord
  });
});

// ---- ③ le cœur, sur des Schichten construites (même forme que planSchichten) ----
const JETZT = "2026-12-13T12:00:00.000Z";
const vor = (stunden) => new Date(Date.parse(JETZT) - stunden * 3600000).toISOString();
let nr = 0;
const s = (alterH, { ln = false, lnNach = 10, iso = "2026-12-10", bestaetigt = true, projekt = "P" } = {}) => {
  nr += 1;
  const ende = vor(alterH);
  return { id: `s${nr}`, iso, ende, stunden: 8, geplant: true, bestaetigt, weekTag: "KW50", block: nr, tag: 0, durchgefuehrt: false, durchTs: null, projekt,
    ln: ln ? { st: "eingegangen", ts: new Date(Date.parse(ende) + lnNach * 3600000).toISOString(), pruefTs: null } : null };
};
const PRJ = { id: "P", titel: "Projekt Test", lose: [{ positionen: [{ nr: "1", einheit: "h", mengeLV: 200 }], abrufe: [{ datum: "2026-12-01", mengen: { "1": 50 } }] }] };
const welt = () => [
  ...Array.from({ length: 8 }, () => s(200, { ln: true })),   // mûres, LN reçu après 10 Std.
  s(200),                                                       // mûre, sans LN : en retard, manquante
  s(1), s(1),                                                   // jeunes, en route
  s(2000, { iso: "2026-11-30", ln: true }),                     // avant la fenêtre de la chaîne : réputée appelée, pas recomptée
  s(-48, { iso: "2026-12-15" }),                                // à venir, confirmée : comptée
  s(-72, { iso: "2026-12-16", bestaetigt: false }),             // à venir, non confirmée : montrée, pas comptée
  s(1, { projekt: "X" }),                                       // autre projet
];
const von = (s) => (s.projekt === "P" ? PRJ : null);

describe("③ la règle", () => {
  it("abgerufen + LN reçu + en route × quote + confirmé à venir ; en retard manquant ; Spanne", () => {
    const b = lvBeobachtenSchichten([PRJ], welt(), von, { von: "2026-12-07", heute: "2026-12-13", jetzt: JETZT, gelesen: { ln: true, durch: false } });
    const z = b.projekte[0];
    expect(b.beobachter.methode).toBe("totzeit");
    expect(z.abgerufenH).toBe(50);
    expect(z.vergangenH).toBe(88);   // 11 Schichten échues dans la fenêtre (celle du 30.11 n'est pas recomptée)
    expect(z.vergangenMethode).toBe("totzeit");
    expect(z.vergangenErwartetH).toBe(78.2);   // 64 reçues + 16 en route × 64/72
    expect(z.geplantH).toBe(8);
    expect(z.unbestaetigtH).toBe(8);
    expect(z.schaetzungH).toBe(136.2);
    expect(z.spanne).toEqual([122, 146]);
    expect(z.restH).toBe(63.8);
    expect(z.ton).toBe("ok");
    expect(z.geschaetzt).toBe(true);
    // un Abruf DANS la fenêtre couvre d'abord ses heures : le total estimé ne bouge pas, rien n'est compté deux fois
    const mitAbruf = { ...PRJ, lose: [{ ...PRJ.lose[0], abrufe: [...PRJ.lose[0].abrufe, { datum: "2026-12-10", mengen: { "1": 30 } }] }] };
    const z2 = lvBeobachtenSchichten([mitAbruf], welt(), (x) => (x.projekt === "P" ? mitAbruf : null), { von: "2026-12-07", heute: "2026-12-13", jetzt: JETZT, gelesen: { ln: true, durch: false } }).projekte[0];
    expect(z2).toMatchObject({ abgerufenH: 80, vergangenH: 58, vergangenErwartetH: 48.2, schaetzungH: 136.2, spanne: [122, 146], letzterAbruf: "2026-12-10" });
  });
  it("LN non lus : le plan seul (dit comme tel) ; dépassement : ton « ueber »", () => {
    const b = lvBeobachtenSchichten([PRJ], welt(), von, { von: "2026-12-07", heute: "2026-12-13", jetzt: JETZT, gelesen: { ln: false, durch: false } });
    expect(b.projekte[0]).toMatchObject({ vergangenMethode: "plan", vergangenErwartetH: 88, schaetzungH: 146, spanne: [146, 146] });
    const eng = { ...PRJ, lose: [{ ...PRJ.lose[0], positionen: [{ nr: "1", einheit: "h", mengeLV: 120 }] }] };
    const u = lvBeobachtenSchichten([eng], welt(), (x) => (x.projekt === "P" ? eng : null), { von: "2026-12-07", heute: "2026-12-13", jetzt: JETZT, gelesen: { ln: true, durch: false } });
    expect(u.projekte[0].ton).toBe("ueber");
    expect(u.projekte[0].restH).toBe(-16.2);
  });
  it("sans position en heures, sans projet, sans plan : rien", () => {
    expect(lvHuelle({ lose: [{ positionen: [{ nr: "1", einheit: "m", mengeLV: 5 }] }] }, "2026-12-13")).toBe(null);
    expect(lvBeobachtenSchichten([], welt(), von, { heute: "2026-12-13", jetzt: JETZT })).toBe(null);
    expect(lvBeobachtenSchichten([PRJ], null, von, { heute: "2026-12-13", jetzt: JETZT })).toBe(null);
    expect(lvBeobachtenSchichten([{ ...PRJ, archiviert: true }], welt(), von, { heute: "2026-12-13", jetzt: JETZT })).toBe(null);
  });
});

describe("④ à l'écran", () => {
  it("chaque chiffre « geschätzt », la source nommée, aucun montant, aucun texte technique", async () => {
    const M = await lade(MESS);
    const lv = g(M.ketteBerechnen(daten({ projekte: projekte() }), W.faelle(), W.HEUTE), 7).lvBeobachter;
    const html = r(h(M.LvBeobachter, { lv }));
    const txt = html.replace(/<style>[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, " ");
    expect(html).toMatch(/data-anker="zwilling.stundenkette.lv_beobachter"/);
    expect((html.match(/data-lv-projekt=/g) || []).length).toBe(lv.projekte.length);
    expect((txt.match(/geschätzt/g) || []).length).toBe(lv.projekte.length);
    expect(txt).toMatch(/Wochenplan \(bestätigte Schichten\)/);
    expect(txt).toMatch(/Eine Schätzung ist keine Messung/);
    expect(txt).toMatch(/ältere Schichten gelten als abgerufen/);
    expect(txt).not.toMatch(/€|4711|4\.711|1234|1\.234|NaN|undefined|null|totzeit_kette|vollstaendig/);
    const t = lvZeileText(lvBeobachtenSchichten([PRJ], welt(), von, { von: "2026-12-07", heute: "2026-12-13", jetzt: JETZT, gelesen: { ln: true, durch: false } }).projekte[0]);
    expect(t).toMatch(/abgerufen \(gemessen\) 50 Std\. bis 01\.12\./);
    expect(t).toMatch(/davon erwartet 78,2 Std\. \(Beobachter\)/);
    expect(t).toMatch(/noch nicht bestätigt \(nicht gezählt\)/);
    expect(t).toMatch(/Rest ≈ 63,8 Std\./);
  });
});
