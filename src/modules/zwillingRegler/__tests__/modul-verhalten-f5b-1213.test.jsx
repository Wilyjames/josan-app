// ============================================================
//  Z1 · F5b (13.12.2026) — BANC « LES COMPORTEMENTS DU CHAPITRE 6, SUITE » (clé zwilling:modul_verhalten_1213).
//  Un bloc par module, dans l'ordre de la chaîne. Pour chacun : la règle (pure), AUS = hier (rien rendu, rien lu),
//  le montage sur une ligne existante de l'écran hôte, le registre (« geplant » clé éteinte, fait clé allumée).
//  Données INVENTÉES, aucune personne réelle. Aucun montant hors de l'écran Kraftstoff, aucune donnée de santé.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const KARTE = { an: new Set() };
vi.mock("../../../data/backendFlag.js", async (orig) => {
  const echt = await orig();
  return { ...echt, schalterAn: (k) => KARTE.an.has(k) };
});
const GELESEN = { keys: [] };
vi.mock("../../../lib/storage.js", async (orig) => {
  const echt = await orig();
  return { ...echt, sGet: async (k, d) => { GELESEN.keys.push(k); return d; } };
});

import { VERHALTEN, VERHALTEN_JE_VIEW, satzStand } from "../verhalten/register.js";
import ZwillingBefund from "../verhalten/ZwillingBefund.jsx";
import { erinnerungsZeitpunkt, erinnerungBefund, antwortStunden } from "../verhalten/erinnerungZeitpunkt.js";
import WaErinnerung from "../verhalten/WaErinnerung.jsx";
import { zeitbefundAbgleich, checkinIndex, lnFuerZeile } from "../verhalten/planIstAbgleich.js";
import { ZeitbefundAbgleichPanel } from "../verhalten/PlanIstAbgleich.jsx";

export const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const MONDAY = "2026-12-14";
const e = (id, tag, x = {}) => ({ id, tag, von: "07:00", bis: "15:00", uhrzeit: "07:00-15:00", baustelle: "Baustelle Nord (erfunden)", ...x });
const z = (name, x = {}) => ({ name, offen: [], pendeln: [], geaendert: [], abgelehnt: [], erinnerungen: [], ...x });
const antw = (name, liste) => Object.fromEntries(liste.map(([tag, ts]) => [`${tag}_${name.toLowerCase()}`, { schichten: { a: { st: "bestaetigt", ts } } }]));
function mitClient(el) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return r(h(QueryClientProvider, { client: qc }, el));
}
/** Un ajout sur une ligne existante : le morceau est là une fois, sur une ligne qui porte aussi du code d'hier. */
export function aufBestehenderZeile(datei, stueck) {
  const t = lies(datei);
  expect(t.split(stueck).length - 1, `${datei} : ${stueck}`).toBe(1);
  const l = t.split("\n").find((x) => x.includes(stueck));
  expect(l.replace(stueck, "").replace(/\/\*[^*]*\*\//g, "").trim().length, `${datei} : ligne neuve ?`).toBeGreaterThan(5);
}

beforeEach(() => { KARTE.an = new Set(); GELESEN.keys = []; });

describe("⓪ le panneau commun", () => {
  const b = () => ({ titel: "Zwei Dinge", zahlen: [{ n: 2, text: "offen" }], zeilen: [{ tag: "Mo", wer: "Person A (erfunden)", grund: "weil" }] });
  it("AUS : rien rendu, la règle n'est jamais appelée", () => {
    const rechne = vi.fn(b);
    expect(r(h(ZwillingBefund, { rechne, daten: {} }))).toBe("");
    expect(rechne).not.toHaveBeenCalled();
  });
  it("AN : titre, tuiles, lignes ; rien à dire → une ligne calme ; échec → une ligne sobre, aucun message technique", () => {
    const voll = r(h(ZwillingBefund, { an: true, rechne: b, daten: {}, ueber: "Zwilling · Test" }));
    expect(voll).toContain("Zwei Dinge"); expect(voll).toContain(`class="zvh-zahl"`); expect(voll).toContain("Person A (erfunden)");
    const ruhig = r(h(ZwillingBefund, { an: true, rechne: () => ({ titel: "Nichts", ruhig: true }), daten: {}, ueber: "Zwilling · Test" }));
    expect(ruhig).toContain("data-ruhig"); expect(ruhig).not.toContain(`class="zvh-zahl"`);
    const kaputt = r(h(ZwillingBefund, { an: true, rechne: () => { throw new TypeError("x is undefined"); }, daten: {}, ueber: "Zwilling · Test" }));
    expect(kaputt).toContain("Der Abgleich ist gerade nicht verfügbar."); expect(kaputt).not.toContain("undefined");
    for (const t of [voll, ruhig, kaputt]) { expect(t).not.toContain("<select"); expect(t).not.toContain('type="date"'); }
  });
});

describe("① Bestätigung · wa : la relance au bon moment", () => {
  const JETZT = new Date("2026-12-13T08:00:00Z");   // dimanche 09:00 à Berlin
  const conf2 = {
    ...antw("Person A (erfunden)", [["30.11-06.12.26", "2026-11-29T17:00:00Z"], ["23.11-29.11.26", "2026-11-22T17:00:00Z"], ["16.11-22.11.26", "2026-11-15T17:30:00Z"]]),
    ...antw("Person B (erfunden)", [["14.12-20.12.26", "2026-12-12T17:00:00Z"]]),   // semaine regardée : ne compte pas
  };
  it("l'heure habituelle se lit à Berlin, sur les semaines PASSÉES seulement", () => {
    const vor = new Date("2026-12-14T00:00:00Z").getTime();
    expect(antwortStunden({ conf2, name: "Person A (erfunden)", vorMs: vor }).sort()).toEqual([18, 18, 18.5]);
    expect(antwortStunden({ conf2, name: "Person B (erfunden)", vorMs: vor })).toEqual([]);
  });
  it("habitude → la prochaine heure habituelle ; Schicht dans < 24 h → jetzt ; relancée < 12 h → warten ; sans passé → aucun moment inventé", () => {
    const a = erinnerungsZeitpunkt(z("Person A (erfunden)", { offen: [e("a", 3)] }), { conf2, monday: MONDAY, jetzt: JETZT });
    expect(a.wann).toBe("spaeter");
    expect(new Date(a.am).toISOString()).toBe("2026-12-13T17:00:00.000Z");   // 18:00 Berlin, ce dimanche
    const dringend = erinnerungsZeitpunkt(z("Person A (erfunden)", { offen: [e("b", 0, { von: "06:00" })] }), { conf2, monday: MONDAY, jetzt: JETZT });
    expect(dringend.wann).toBe("jetzt");
    const warten = erinnerungsZeitpunkt(z("Person A (erfunden)", { offen: [e("c", 3)], erinnerungen: ["2026-12-13T06:00:00Z"] }), { conf2, monday: MONDAY, jetzt: JETZT });
    expect(warten.wann).toBe("warten"); expect(warten.gruende[0]).toMatch(/vor 2 h erinnert/);
    const ohne = erinnerungsZeitpunkt(z("Person C (erfunden)", { offen: [e("d", 4)] }), { conf2, monday: MONDAY, jetzt: JETZT });
    expect(ohne.wann).toBe("unbekannt"); expect(Number.isNaN(ohne.am)).toBe(true);
  });
  it("le Befund : « jetzt » d'abord ; l'action mène à l'écran qui relance ; personne en attente → calme", () => {
    const go = vi.fn();
    const zeilen = [z("Person A (erfunden)", { offen: [e("a", 3)] }), z("Person D (erfunden)", { offen: [e("b", 0, { von: "06:00" })] })];
    const b = erinnerungBefund({ zeilen, conf2, monday: MONDAY, jetzt: JETZT, waehlen: go });
    expect(b.zeilen[0].wer).toBe("Person D (erfunden)"); expect(b.titel).toBe("1 Person jetzt erinnern");
    b.aktion.los(); expect(go).toHaveBeenCalled();
    expect(erinnerungBefund({ zeilen: [z("Person E (erfunden)", { abgelehnt: [e("x", 1)] })], conf2, monday: MONDAY, jetzt: JETZT }).ruhig).toBe(true);
  });
  it("AUS : WaErinnerung ne rend rien et ne lit rien ; AN : le panneau se rend", () => {
    expect(mitClient(h(WaErinnerung, { week: { tag: "14.12-20.12.26", monday: MONDAY, blocks: [] }, waState: {}, go: () => {} }))).toBe("");
    expect(GELESEN.keys).toEqual([]);
    KARTE.an.add("zwilling:modul_verhalten_1213");
    expect(mitClient(h(WaErinnerung, { week: { tag: "14.12-20.12.26", monday: MONDAY, blocks: [] }, waState: {}, go: () => {}, conf2: {} }))).not.toBe(null);
  });
  it("monté sur l'écran wa (App.jsx, couche F5B, ligne existante) ; « geplant » clé éteinte, fait clé allumée", () => {
    aufBestehenderZeile("src/legacy/App.jsx", "<ZwVh.WaErinnerung week={week} waState={waState} go={go}/>");
    aufBestehenderZeile("src/legacy/App.jsx", 'import * as ZwVh from "../modules/zwillingRegler/verhalten/appHosts.js";');
    expect(lies("src/modules/zwillingRegler/verhalten/appHosts.js")).toContain("WaErinnerung");
    expect(satzStand("wa", { an: false })).toBe("geplant");
    expect(satzStand("wa", { an: true })).toBe("fait");
  });
});

describe("② Zeitbefund : check-in du téléphone et LN dans le rapprochement", () => {
  const ort = { weekTag: "14.12-20.12.26", bi: 0, d: 1 };
  const zl = (name, maId, x = {}) => ({ tag: "2026-12-15", ort, person: { name, maId }, baustelle: "Baustelle Nord (erfunden)", plan: { von: "07:00", bis: "15:00" }, praesenz: { status: "offen" }, durchfuehrung: { status: "offen" }, ist: { von: "07:00", bis: "15:00", abgleich: "offen" }, abwesenheit: null, ...x });
  const ci = (maId, am) => ({ zuweisungRef: `14.12-20.12.26:0:1:${maId}`, mitarbeiterId: maId, am });
  it("check-in = preuve ; check-in mais « abwesend » = contradiction ; Ist-Beginn bien avant le check-in = contradiction", () => {
    const a = zl("Person A (erfunden)", "m1");
    const b = zl("Person B (erfunden)", "m2", { praesenz: { status: "abwesend" } });
    const c = zl("Person C (erfunden)", "m3");
    const r = zeitbefundAbgleich({ zeilen: [a, b, c], checkins: [ci("m1", "2026-12-15T05:55:00Z"), ci("m2", "2026-12-15T06:00:00Z"), ci("m3", "2026-12-15T06:40:00Z")] });
    expect(r.freigeben).toEqual([a]);
    const g = Object.fromEntries(r.abweichungen.map((x) => [x.z.person.name, x.gruende.join(" | ")]));
    expect(g["Person B (erfunden)"]).toMatch(/Check-in per Telefon, aber abwesend gemeldet/);
    expect(g["Person C (erfunden)"]).toMatch(/Ist-Beginn 07:00 liegt vor dem Check-in \(07:40\)/);
  });
  it("LN déposé = preuve ; LN refusé = contradiction ; LN absent ≠ contradiction ; « digital » sans document ne couvre rien", () => {
    const ohne = zl("Person D (erfunden)", "m4", { ist: { von: "07:00", bis: "15:00", abgleich: "offen" }, praesenz: { status: "offen" } });
    expect(lnFuerZeile(ohne, { "14.12-20.12.26|0|1": { st: "hochgeladen" } })).toBe("deckt");
    expect(lnFuerZeile(ohne, { "14.12-20.12.26|0|1": { st: "digital" } })).toBe(null);
    expect(zeitbefundAbgleich({ zeilen: [ohne], ln: {} }).freigeben).toEqual([ohne]);   // Ist-Zeit seule = preuve d'hier
    const ab = zeitbefundAbgleich({ zeilen: [ohne], ln: { "14.12-20.12.26|0|1": { st: "abgelehnt" } } });
    expect(ab.abweichungen[0].gruende).toContain("Leistungsnachweis dieses Tages abgelehnt");
    expect(checkinIndex([ci("m1", "x"), ci("m1", "y")]).size).toBe(1);
  });
  it("AUS : ni check-in ni LN lus ; AN avec données données : le sous-titre nomme check-in et LN", () => {
    expect(mitClient(h(ZeitbefundAbgleichPanel, { zeilen: [zl("Person A (erfunden)", "m1")], darf: true, onFreigeben: () => {} }))).toBe("");
    expect(GELESEN.keys).toEqual([]);
    const html = r(h(ZeitbefundAbgleichPanel, { an: true, zeilen: [zl("Person A (erfunden)", "m1")], darf: true, onFreigeben: () => {}, checkins: [ci("m1", "2026-12-15T05:55:00Z")], ln: {} }));
    expect(html).toContain("Check-in per Telefon, Leistungsnachweis");
  });
});

describe("Ⓩ le registre", () => {
  it("chaque comportement codé a son fichier et est monté là où le registre le dit", () => {
    for (const [id, v] of Object.entries(VERHALTEN)) {
      if (!v.codiert || v.ohneSchalter) continue;
      expect(fs.existsSync(path.join(process.cwd(), v.datei)), id).toBe(true);
      for (const f of v.montiert) expect(lies(f), `${id} → ${f}`).toMatch(/zwillingRegler\/verhalten\/|\.\.\/\.\.\/zwillingRegler\/verhalten|ZwVh\./);
    }
    for (const ids of Object.values(VERHALTEN_JE_VIEW)) for (const id of ids) expect(VERHALTEN[id], id).toBeTruthy();
  });
  it("la liste engendrée est à jour (node scripts/zwilling/module-liste.mjs)", () => {
    const t = lies("docs/zwilling/MODULE-ETAPE5-1213.md");
    for (const [v, ids] of Object.entries(VERHALTEN_JE_VIEW)) {
      if (ids.includes("band")) continue;
      const l = t.split("\n").find((x) => x.startsWith(`| ${v} |`));
      expect(l, v).toContain("fait sous zwilling:modul_verhalten_1213");
    }
  });
});
