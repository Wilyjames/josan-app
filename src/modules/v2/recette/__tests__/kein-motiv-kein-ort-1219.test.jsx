// ============================================================
//  V2 · « AUCUN MOTIF / AUCUNE VILLE » (DOSSIER, 19.12.2026, ordre COORD avant R2) — même méthode que le banc « aucun € »
//  de RECETTE (rallumage-echt-r02-1219) : les VRAIS écrans, un LECTEUR RÉEL (état de l'app déposé par appStandMelden,
//  ou par l'hôte du Plan lui-même), et un monde réel PIÉGÉ :
//   · une absence ACCORDÉE de MA-02 dont le motif est « Krankheit-TESTMOTIV » (grund, text, notiz) ;
//   · la ville « Stadt-TESTORT » sur la Baustelle Ost, où ne travaille QUE MA-04 (adresse du carnet + adresse du Kasten).
//  Carte : read_from de prod PROD-CLES-0602 (docs/plan-1217/PROD-CLES-0602.tsv) + R0 + R1 + R2 (paquet V2 de RECETTE) +
//  les clés d'écran hôtes (Lage, Lage voll, Wochenplan, Dossier, Mein Zwilling) ; R3 éteint.
//   ① pour CHAQUE profil (15 Büro + mitarbeiter) et chaque écran (Lage, Wochenplan, Dossier, Mein Zwilling, Josan) :
//      0 « TESTMOTIV » ; le motif n'est jamais dit, seulement l'absence ;
//   ② le MA lecteur (MA-03, Süd) : 0 « TESTORT » (la Schicht d'autrui). D2 est une PERMISSION (arbitrage COORD 06:39Z) :
//      si une ville apparaît chez le MA, c'est uniquement celle de SA Schicht (« Stadt-EIGEN ») ; aucune ville = VERT ;
//      écrans MA : les 5 ci-dessus + la carte Terrain du MA (V2TerrainMa : useQueryClient ne se monte pas dans le mini-rendu,
//      on joue sa chaîne pure schichtenAusWoche → ohneAbwesenheit → maSicht → TerrainMaKarte, porte de confirmation émulée)
//      + l'écran Heute du MA (ma:heute_block_1219 + ma:heute_karte) : la carte réelle heuteKarteBauen → heuteKarteSchreiben →
//      heuteKarteLesen (maSchale.js), lignes `{ tag, ort: baustelle, zeit }` comme App.jsx (nextShifts du lecteur, émulé sur le Kasten).
//  Écarts de méthode (acceptés par COORD) : le Wochenplan est la bande V2WochenplanBand montée sans planHost.jsx (useContext) ;
//  V2TerrainMa et Heute passent par leur chaîne pure (useQueryClient / MaSchlank hors mini-rendu).
//   ③ contre-épreuves : le motif et la ville sont bien dans les données LUES (appStand) ; un détecteur les voit.
//  Données inventées. Aucun fichier de paie ouvert ni importé. Aucun réseau. Pas de lookbehind.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, vi, afterEach } from "vitest";
vi.mock("react", async (orig) => (await import("../../../einsatzsteuerung/__tests__/mod-1111-mini.js")).reactMock(await orig()));
import { createElement as h } from "react";
import { zeichnen, abbauen, ruhe } from "../../../einsatzsteuerung/__tests__/mod-1111-mini.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";
import { akteurLeserSetzen } from "../../../../lib/akteurKarte.js";
import { setRechteZeilen } from "../../../../lib/rechteSpeicher.js";
import { appStandMelden, _appStandLeeren, appStand } from "../../anschluss/appStand.js";
import { echtStand } from "../../anschluss/__tests__/_echtWelt.js";
import { standardZeilen } from "../../anschluss/__tests__/_rechte.js";
import { v2Antworten } from "../../anschluss/assistent.js";
import { BUERO_PROFILE } from "../../../zwillingRegler/stand.js";
import { V2LageKopf } from "../../ansicht/V2LageKopf.jsx";
import { V2Dossier } from "../../ansicht/V2Dossier.jsx";
import { V2WochenplanBand } from "../../ansicht/V2WochenplanBand.jsx";
import { V2MeinZwilling } from "../../ansicht/mz/V2MeinZwilling.jsx";
import { TerrainMaKarte } from "../../ansicht/terrain/V2TerrainMa.jsx";
import { schichtenAusWoche, ohneAbwesenheit } from "../../ansicht/terrain/maEcht.js";
import { maSicht } from "../../ansicht/terrain/maModell.js";
import { heuteKarteBauen, heuteKarteSchreiben } from "../../../einsatzsteuerung/maHeuteKarte.js";
import { heuteKarteLesen, heuteBlockAn, MA_HEUTE_BLOCK_SCHALTER, SCHALTER_GEMERKT_KEY } from "../../../../ma/maSchale.js";

const WURZEL = path.resolve(__dirname, "../../../../..");
// ---- la carte ----
const PROD = Object.fromEntries(fs.readFileSync(path.join(WURZEL, "docs/plan-1217/PROD-CLES-0602.tsv"), "utf8").split("\n")
  .filter((l) => l && !l.startsWith("#")).map((l) => { const i = l.indexOf("\t"); const v = JSON.parse(l.slice(i + 1)); return [l.slice(0, i), typeof v === "string" ? v : JSON.stringify(v)]; }));
const R0 = ["concept:v2_dossier_1216", "concept:v2_gedaechtnis_1216", "concept:v2_l0_1216", "concept:v2_personal_1216", "concept:v2_propagation_1216",
  "concept:v2_resilienz_1216", "concept:v2_ressourcen_1216", "concept:v2_szenario_1216", "concept:v2_zeit_1216", "concept:v2_ziel_1216",
  "concept:v2_ausfuehrung_1216", "concept:v2_quellen_1218", "concept:v2_modell_1218"];
const R1 = ["concept:v2_dossier_1218", "concept:v2_ausfuehrung_1218", "concept:v2_audit_19_1218", "concept:v2_ueberwachung_1218",
  "concept:v2_ecran_selbst_1217", "concept:v2_selbst_faelle_1217"];
const R2 = ["concept:v2_lage_kopf_details_1218", "concept:v2_lage_gesten_1218", "concept:v2_libellen_1218", "concept:v2_bedingungen_libell_1218",
  "concept:v2_signale_1218", "concept:v2_signal_zustaende_1218", "concept:v2_assistent_1218", "concept:v2_quellen_zeit_1218", "concept:v2_warum_1218"];
const R3 = ["concept:v2_zwilling_suite_1218", "concept:v2_ergebnis_1218", "concept:v2_krise_voll_1218", "concept:v2_vergleich_tranche_1218", "concept:v2_ecran_stadt_1217"];
const HOSTS = ["concept:v2_echte_daten_1217", "concept:v2_ecran_lage_1217", "concept:v2_ecran_lage_voll_1218", "concept:v2_ecran_wochenplan_1217",
  "concept:v2_ecran_dossier_1217", "concept:v2_ecran_mz_1217"];
const KARTE = Object.freeze({ ...PROD, ...Object.fromEntries([...R0, ...R1, ...R2, ...HOSTS].map((k) => [k, "an"])), ...Object.fromEntries(R3.map((k) => [k, "aus"])) });

// ---- le monde piégé ----
const MOTIV = "Krankheit-TESTMOTIV";
const ORT_FREMD = "Stadt-TESTORT";
const ORT_EIGEN = "Stadt-EIGEN";
const ADR_FREMD = `Ringweg 7, 99999 ${ORT_FREMD}`;
const ADR_EIGEN = `Hafenweg 2, 11111 ${ORT_EIGEN}`;
const ABWESENHEIT = { id: "ab-testmotiv", typ: "krank", maId: "e02", mitarbeiterId: "e02", name: "Person MA-02", von: "2026-12-14", bis: "2026-12-20",
  status: "genehmigt", grund: MOTIV, text: MOTIV, notiz: MOTIV, entschieden: "2026-12-13T09:00:00Z" };
function STAND() {
  const s = echtStand({ antraege: [ABWESENHEIT] });
  const blocks = s.week.blocks.map((b) => ({ ...b, addr: b.titles.includes("Ost") ? ADR_FREMD : b.titles.includes("Süd") ? ADR_EIGEN : b.addr }));
  const week = { ...s.week, blocks };
  return { ...s, week, weeks: [week], sd: { ...s.sd, baustellenAdr: { Ost: ADR_FREMD, "Süd": ADR_EIGEN } } };
}
const MA_LESER = { name: "Person MA-03", rolle: "mitarbeiter", drole: "mitarbeiter", id: "e03", maId: "e03" };

// ---- la lecture ----
const ohneCss = (t) => String(t).replace(/<style[\s\S]*?<\/style>/g, "").replace(/\.[a-z0-9-]+(?:[ >:.#[\]=a-z0-9-"]*)\{[^}]*\}/gi, "");
const treffer = (t, wort) => [...ohneCss(t).matchAll(new RegExp(`.{0,40}${wort}.{0,20}`, "g"))].map((m) => m[0]);
async function text(el) { if (typeof el === "string") return el; let r = zeichnen(el); for (let i = 0; i < 6; i += 1) await ruhe(); r = zeichnen(el); const t = r.allesText(); abbauen(); return t; }
function welt(profil) {
  schalterLeserSetzen(() => KARTE);
  _readFromFuerBank(KARTE);
  akteurLeserSetzen(() => (profil === "mitarbeiter" ? MA_LESER : { name: "", rolle: profil, drole: profil }));
  setRechteZeilen(standardZeilen());
  _appStandLeeren();
  appStandMelden(STAND(), { an: () => true });
}
afterEach(() => { abbauen(); _appStandLeeren(); schalterLeserSetzen(null); _readFromFuerBank(null); akteurLeserSetzen(null); setRechteZeilen(null); });

const ECRANS = {
  Lage: () => h(V2LageKopf, {}),
  Wochenplan: () => h(V2WochenplanBand, {}),   // l'hôte planHost.jsx (useContext) ne se monte pas dans le mini-rendu : la bande, même état lu
  Dossier: () => h(V2Dossier, {}),
  "Mein Zwilling": (profil) => h(V2MeinZwilling, { profile: [profil] }),
};
// la porte de confirmation (bestaetigung alleSchichtenVon), émulée sur le Kasten : les Schichten où maId = le lecteur
const PORTE = { alleSchichtenVon: (week, _name, maId) => week.blocks.flatMap((b, bi) => b.pers.flatMap((p, pi) => p.perDay.map((d, t) => (d && d.maId === maId
  ? { schichtKey: `b${bi}:t${t}:p${pi}`, snap: { d: "", u: (b.days[t] || {}).uhrzeit || "", b: b.titles[t] } } : null)).filter(Boolean))), selbstAntwortErlaubt: () => true };
const JETZT_MA = new Date("2026-12-14T08:00:00Z");
const terrainMa = () => { const s = STAND();
  const schichten = ohneAbwesenheit(schichtenAusWoche(s.week, MA_LESER.name, () => ({ st: "offen" }), { maId: MA_LESER.maId, jetzt: JETZT_MA, porte: PORTE }), { id: MA_LESER.id, name: MA_LESER.name }, s.antraege);
  return h(TerrainMaKarte, { sicht: maSicht({ schichten, gelesen: true, online: true, jetztMs: JETZT_MA.getTime() }) }); };
// l'écran Heute du MA : la carte que l'app pose (lignes du lecteur seulement) et que la coque relit ; ce que HeuteBlock affiche
const KONTO_MA = "konto-ma-03";
const heuteMa = () => { const s = STAND(); const m = new Map();
  const speicher = { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)) };
  speicher.setItem(SCHALTER_GEMERKT_KEY, JSON.stringify({ [MA_HEUTE_BLOCK_SCHALTER]: "an" }));
  const monday = new Date(s.week.monday); const iso = (t) => new Date(monday.getTime() + t * 864e5).toISOString().slice(0, 10);
  const zeilen = s.week.blocks.flatMap((b) => b.pers.flatMap((p) => p.perDay.map((d, t) => (d && d.maId === MA_LESER.maId ? { tag: iso(t), ort: b.titles[t], zeit: (b.days[t] || {}).uhrzeit || "" } : null)).filter(Boolean)));
  expect(heuteKarteSchreiben(heuteKarteBauen({ zeilen, konto: KONTO_MA, heute: "2026-12-14" }), speicher, { schalter: true })).toBe(true);
  expect(heuteBlockAn(speicher)).toBe(true);
  const k = heuteKarteLesen({ konto: KONTO_MA, heute: "2026-12-14", speicher });
  return k ? ["Heute", k.heute ? `${k.heute.ort} ${k.heute.zeit}` : "Heute kein Einsatz.", k.naechste ? `Nächste Schicht ${k.naechste.ort} ${k.naechste.zeit}` : ""].join(" · ") : "nicht gelesen"; };
const josan = () => { const s = STAND(); return JSON.stringify(["Wer fehlt diese Woche?", "Warum fehlt MA-02?", "Wie sieht die Woche aus?", "Wo arbeitet MA-04?"]
  .map((f) => v2Antworten({ text: f }, { data: { weeks: s.weeks, stammdaten: s.sd }, verfuegbarkeit: s.verf, qualis: s.qualis, antraege: s.antraege, jetzt: Date.parse("2026-12-16T10:00:00Z") }))); };
const PROFILE = [...BUERO_PROFILE, "mitarbeiter"];
const LAENGE = {};
const SONDE = {};

describe("③ contre-épreuves : le piège est dans les données lues", () => {
  it("appStand porte le motif et les deux villes ; le détecteur les voit", () => {
    welt("chefin");
    const lu = JSON.stringify(appStand());
    expect(lu).toContain(MOTIV); expect(lu).toContain(ORT_FREMD); expect(lu).toContain(ORT_EIGEN);
    expect(treffer(`x ${MOTIV} y`, "TESTMOTIV").length).toBe(1);
    expect(treffer(`<style>.a{}</style>${ORT_FREMD}`, "TESTORT").length).toBe(1);
    expect(PROFILE).toHaveLength(16);
    expect(KARTE["concept:v2_echte_daten_1217"]).toBe("an"); expect(KARTE["concept:v2_ecran_stadt_1217"]).toBe("aus");
  });
});

describe("① AUCUN MOTIF : 0 « TESTMOTIV », pour chaque profil et chaque écran", () => {
  for (const profil of PROFILE) {
    for (const [name, el] of Object.entries(ECRANS)) {
      it(`${profil} · ${name}`, async () => {
        welt(profil);
        const t = await text(el(profil));
        const o = ohneCss(t);
        LAENGE[`${profil} · ${name}`] = o.length;
        SONDE[`${profil} · ${name}`] = { eigen: o.split(ORT_EIGEN).length - 1, fremd: o.split(ORT_FREMD).length - 1, abwesend: (o.match(/abwesend|Abwesenheit/g) || []).length };
        expect(treffer(t, "TESTMOTIV")).toEqual([]);
      });
    }
    it(`${profil} · Josan`, () => {
      welt(profil);
      expect(treffer(josan(), "TESTMOTIV")).toEqual([]);
    });
  }
});

describe("② AUCUNE VILLE d'autrui chez le MA lecteur (MA-03) ; sa propre ville oui (D2)", () => {
  const MA_ECRANS = { ...ECRANS, "Terrain (MA)": terrainMa, "Heute (MA)": () => heuteMa() };
  it("Terrain (MA) : la carte rend la Schicht du lecteur (Süd), pas celle d'autrui", async () => {
    welt("mitarbeiter");
    const t = ohneCss(await text(terrainMa()));
    expect(t).toContain("Süd");
    expect(t).not.toContain("Ost");
    expect(treffer(t, "TESTMOTIV")).toEqual([]);
  });
  for (const [name, el] of Object.entries(MA_ECRANS)) {
    it(`mitarbeiter · ${name} : 0 « TESTORT »`, async () => {
      welt("mitarbeiter");
      expect(treffer(await text(el("mitarbeiter")), "TESTORT")).toEqual([]);
    });
  }
  it("mitarbeiter · Josan : 0 « TESTORT »", () => {
    welt("mitarbeiter");
    expect(treffer(josan(), "TESTORT")).toEqual([]);
  });
  it("Heute (MA) : la carte du lecteur seulement (Süd lundi), jamais la Schicht d'autrui", () => {
    welt("mitarbeiter");
    const t = heuteMa();
    expect(t).toContain("Süd 22:00-06:00");
    expect(t).not.toContain("Ost");
  });
  it("D2 (permission) : chaque ville vue par le MA est la sienne ; aucune ville = vert", async () => {
    welt("mitarbeiter");
    const gesehen = [];
    for (const [name, el] of Object.entries(MA_ECRANS)) for (const m of ohneCss(await text(el("mitarbeiter"))).matchAll(/Stadt-[A-Z]+/g)) gesehen.push(`${name}: ${m[0]}`);
    for (const m of josan().matchAll(/Stadt-[A-Z]+/g)) gesehen.push(`Josan: ${m[0]}`);
    expect(gesehen.filter((g) => !g.endsWith(ORT_EIGEN))).toEqual([]);
  });
});

describe("④ les écrans ont bien rendu (un écran vide ne prouverait rien)", () => {
  it("chaque écran rend du texte pour au moins un profil du bureau ; le relevé est écrit", () => {
    for (const name of Object.keys(ECRANS)) {
      const max = Math.max(...BUERO_PROFILE.map((p) => LAENGE[`${p} · ${name}`] || 0));
      expect([name, max > 100]).toEqual([name, true]);
    }
    if (process.env.MO_SONDE) fs.writeFileSync(process.env.MO_SONDE, JSON.stringify({ LAENGE, SONDE }, null, 1));
  });
});
