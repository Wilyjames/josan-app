// ============================================================
//  REPRISE 15.12.2026 — hotfix:meine_schritte_v2_1215 (lot H3 du Planspiel) : « Meine Schritte » et le Leitstand des Netzes
//  comptent par PROFIL selon la répartition v2 (profilVerteilungV2.json), plus par fonction → Abteilung.
//  Fiche : docs/schalter/hotfix-meine-schritte-v2-1215.md. MONDES INVENTÉS « (erfunden) » : aucun nom réel, aucune paie.
//   ① clé AUS (absente, « aus », « ein », « AN », clé illisible) : Mein Zwilling (Fokus, Premium, D1, l'écran simple) et le
//      Leitstand sont ceux de 6346443653 À L'OCTET. Le relevé `fixtures/aus-6346443653.json` a été écrit par CE fichier
//      exécuté sur les fichiers de 6346443653 (MS2_DUMP=<fichier>).
//   ② clé AN : contre-calcul par profil, refait ici à la main sur profilVerteilungV2.json (Kraftstoff 13 Schritte / 10
//      Abläufe ; les 9 nicht_anwendbar à part, sans profil fixe : Lohn 15, Einsatzleitung 43, Verwaltung 36, LN 23) ; l'écran AN moins le bloc ajouté = l'écran AUS.
//  Carte : celle de la prod au 15.12.2026 (../chiffres-zwilling-1215/fixtures/karte-prod-cea39e9d30.json, clés seules).
//  Lancé en UTC et en Europe/Berlin (banc.sh).
// ============================================================
import { describe, it, expect, beforeAll } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import process from "node:process";

const KEY = "hotfix:meine_schritte_v2_1215";
const PROD = JSON.parse(readFileSync(new URL("../chiffres-zwilling-1215/fixtures/karte-prod-cea39e9d30.json", import.meta.url), "utf8"));
const V2 = JSON.parse(readFileSync(new URL("../../modules/tagesbericht/profilVerteilungV2.json", import.meta.url), "utf8"));
const R = (C, p) => renderToStaticMarkup(h(C, p));
let M = {};

async function karte(k, bank = k) {
  (await import("../../data/backendFlag.js"))._readFromFuerBank(bank);
  (await import("../../lib/schalterKarte.js")).schalterLeserSetzen(() => k);
}
beforeAll(async () => {
  M = {
    MZ: (await import("../../modules/tagesbericht/components/MeinZwilling.jsx")).default,
    LS: (await import("../../modules/tagesbericht/components/NetzLeitstand.jsx")).default,
    sicht: (await import("../../modules/tagesbericht/netzLeitstand.js")).leitstandSicht,
  };
});

// ---------------------------------------------------------------- les mondes inventés
const HEUTE = "2026-12-15";
const FUNKTIONEN = [{ funktion_id: "fx", name: "Funktion X (erfunden)", als: "haupt" }];
const SCHRITT = { kette_id: "funktion_folge:x:a1", aufgabe_id: "kette:funktion_folge:x:a1:folge_1", ablauf_id: "x", name: "Ablauf X (erfunden)", nr: 1, anzahl: 2,
  titel: "Schritt X prüfen", funktion_id: "fx", funktion: "Funktion X (erfunden)", frist: "2026-12-17" };
const LEER = { heute: HEUTE, funktionen: [], schritte: [], schritte_gelesen: true, auftraege: [], signale: [], vertretung: { ich_vertrete: [], mich_vertreten: [] } };
const VOLL = { ...LEER, funktionen: FUNKTIONEN, schritte: [SCHRITT] };
const VARIANTEN = {
  fokus: {},   // la prod : zwilling:mein_fokus_1208 an
  d1: { "zwilling:mein_fokus_1208": "aus" },
  premium: { "zwilling:mein_fokus_1208": "aus", "zwilling:premium_ueberall_1213": "aus" },
  einfach: { "zwilling:mein_fokus_1208": "aus", "zwilling:premium_ueberall_1213": "aus", "ui:mein_zwilling_premium_1205": "aus" },
};
const PROFILE = ["kraftstoff", "chefin", "lnb", ""];
const z = (laufend, m = {}) => ({ laufend, verspaetet: 0, kein_traeger: 0, wartet_mensch: 0, wartet_fakt: 0, ...m });
// Une réponse de netz_leitstand pour la GF (même forme que 20261201002000), sur des étapes RÉELLES de la v2 et une inventée.
const LAEUFE = [
  { dossier: "d1", ablauf_id: "austritt", nr: 6, funktion_id: "tank_ln", abteilung: "lnb", motiv: "verspaetet", farbe: "orange", frist: "2026-12-14" },   // v2 → Kraftstoff
  { dossier: "d2", ablauf_id: "austritt", nr: 5, funktion_id: "rechnung_unterkunft", abteilung: "lnb", motiv: null, farbe: "gruen", frist: null },        // v2 → Unterkunft
  { dossier: "d3", ablauf_id: "arbeitsunfall", nr: 1, funktion_id: "einsatzleitung", abteilung: "einsatzleiter", motiv: "wartet_mensch", farbe: "rot", frist: null },   // teile TL + EL
  { dossier: "d4", ablauf_id: "tank_beleg_fehlt", nr: 3, funktion_id: "tank_ln", abteilung: "lnb", motiv: null, farbe: "gruen", frist: null },          // Lohn : sans profil fixe (ueber_funktion)
  { dossier: "d5", ablauf_id: "ablauf_erfunden", nr: 1, funktion_id: "verwaltung", abteilung: "verwaltung", motiv: null, farbe: "gruen", frist: null },  // hors v2 : sans profil fixe
];
const LS = {
  stichtag: HEUTE, profil: "gf", abteilungen: [], gelesen: { dossiers: true, aufgaben: true },
  netz: { gruen: 3, orange: 1, rot: 1, funktionen: [], laeufe: LAEUFE },
  blockaden: { schritte: [], ablaeufe: [{ ablauf_id: "austritt", ...z(2, { verspaetet: 1 }) }], funktionen: [],
    abteilungen: [{ abteilung: "einsatzleiter", ...z(1, { wartet_mensch: 1 }) }, { abteilung: "lnb", ...z(3, { verspaetet: 1 }) }, { abteilung: "verwaltung", ...z(1) }],
    betrieb: z(5, { verspaetet: 1, wartet_mensch: 1 }) },
  masse: { fenster_tage: 90, schritte: [], funktionen: [], im_soll_anteil: null, engpaesse: [], signale: { offen: 0, angenommen: 0, verworfen: 0, automatisch_geschlossen: 0 } },
};

function releve(v) {
  const o = {};
  for (const p of PROFILE) for (const [dn, d] of [["voll", VOLL], ["leer", LEER]]) {
    o[`mz-${v}-${p || "ohne"}-${dn}`] = R(M.MZ, { start: d, heute: HEUTE, ich: { kontoId: "k-x", name: "", drole: p }, netzLesen: async () => ({ schritte: [] }) });
  }
  return o;
}
function releveLs() {
  return { "leitstand": R(M.LS, { start: LS, modelle: [], funktionen: [] }), "leitstand-sicht": JSON.stringify(M.sicht(LS, {})) };
}

// la carte d'une variante (la clé du lot gardée telle que donnée, illisible compris)
const mit = (k, extra) => new Proxy({ ...PROD, ...extra }, { get: (t, p) => (p === KEY ? k[KEY] : t[p]), has: (t, p) => p in t });
async function relevePour(k) {
  const o = {};
  for (const [v, extra] of Object.entries(VARIANTEN)) {
    await karte(mit(k, extra), { ...PROD, ...extra });
    Object.assign(o, releve(v));
  }
  await karte(mit(k, {}), PROD);
  Object.assign(o, releveLs());
  return o;
}

const ILLISIBLE = new Proxy({}, { get: (t, p) => { if (p === KEY) throw new Error("kaputt"); return undefined; } });
const AUS = [["absente", {}], ["aus", { [KEY]: "aus" }], ["ein", { [KEY]: "ein" }], ["AN (majuscules)", { [KEY]: "AN" }], ["clé illisible", ILLISIBLE]];

describe("① clé AUS : Mein Zwilling et le Leitstand sont ceux de 6346443653, à l'octet", () => {
  for (const [name, k] of AUS) {
    it(`clé ${name}`, async () => {
      const r = await relevePour(k);
      if (process.env.MS2_DUMP) { if (name === "absente") writeFileSync(process.env.MS2_DUMP, JSON.stringify(r, null, 1)); return; }
      const ref = new URL("./fixtures/aus-6346443653.json", import.meta.url);
      expect(existsSync(ref)).toBe(true);
      const base = JSON.parse(readFileSync(ref, "utf8"));
      expect(Object.keys(r).sort()).toEqual(Object.keys(base).sort());
      for (const key of Object.keys(base)) expect(r[key], key).toBe(base[key]);
    });
  }
});

// ---------------------------------------------------------------- ② le contre-calcul, à la main, sur les deux fichiers
function gegenrechnung() {
  const S = {}; const A = {};
  const add = (p, a, nr) => { (S[p] ||= new Set()).add(`${a}#${nr}`); (A[p] ||= new Set()).add(a); };
  for (const a of V2.ablaeufe) for (const s of a.schritte) for (const p of s.profil ? [s.profil] : s.teile.map((t) => t.profil)) add(p, a.id, s.nr);
  return Object.fromEntries(Object.keys(S).map((p) => [p, [S[p].size, A[p].size]]));
}
// la table attendue (v2 ; les 9 nicht_anwendbar hors de tout profil — comme la fiche O7 recalculée sur la prod)
const NACHHER = { master: [23, 21], teamleiter: [4, 3], einsatzleiter: [43, 32], statistiker: [4, 3], kraftstoff: [13, 10], fuhrpark: [26, 16],
  verwaltung: [36, 25], lohn: [15, 13], material: [17, 8], lnb: [23, 10], projektmanager: [25, 12], unterkunft: [18, 10], fahrgemeinschaft: [4, 4], qm: [22, 12] };

describe("② clé AN : par profil selon la v2", () => {
  let MS; let an; let aus;
  beforeAll(async () => {
    MS = await import("../../modules/tagesbericht/meineSchritteV2.js");
    an = await relevePour({ [KEY]: "an" });
    aus = await relevePour({});
  });
  const ohneBlock = (s) => s.replace(/<section class="tb-ablauf" data-anker="mein-zwilling\.schritte-v2"[\s\S]*?<\/section>/g, "");

  it("contre-calcul : la table du module = le calcul à la main = la table attendue (Kraftstoff 13 Schritte / 10 Abläufe)", async () => {
    await karte({ ...PROD, [KEY]: "an" });
    const t = MS.profilTabelle();
    const modul = Object.fromEntries(t.zeilen.map((z0) => [z0.profil, [z0.schritte, z0.ablaeufe]]));
    expect(modul).toEqual(gegenrechnung());
    expect(modul).toEqual(NACHHER);
    expect(modul.kraftstoff).toEqual([13, 10]);
    expect(t.gesamt).toBe(251);
    expect(modul.chefin).toBeUndefined();   // la GF n'exécute aucune partie
    expect(new Set(t.zeilen.flatMap((z0) => MS.profilSchritte(z0.profil).eintraege.map((e) => `${e.ablauf_id}#${e.nr}`))).size).toBe(242);   // 251 − 9
  });
  it("les 9 nicht_anwendbar : aucun profil fixe, comptés à part (7 Lohn, 2 Vier-Augen) — jamais dans le total d'un profil", () => {
    expect(V2.nicht_anwendbar.length).toBe(9);
    for (const e of V2.nicht_anwendbar) expect(MS.schrittProfile(e.ablauf_id, e.nr), `${e.ablauf_id}#${e.nr}`).toEqual([]);
    expect(MS.ueberFunktion()).toEqual({ gesamt: 9, lohn: 7, vier_augen: 2, sonst: 0 });
    expect(MS.ueberFunktionSatz()).toBe("9 Schritte gehen an die Person, die die Funktion heute trägt (7 Lohn, 2 Vier-Augen)");
    for (const p of Object.keys(NACHHER)) for (const e of MS.profilSchritte(p).eintraege) expect(V2.nicht_anwendbar.some((n) => n.ablauf_id === e.ablauf_id && n.nr === e.nr)).toBe(false);
    expect(MS.schrittProfile("arbeitsunfall", 1)).toEqual(["teamleiter", "einsatzleiter"]);
    expect(MS.schrittProfile("austritt", 6)).toEqual(["kraftstoff"]);
    expect(MS.schrittProfile("ablauf_erfunden", 1)).toEqual([]);   // hors v2 : servie à la fonction, sans profil fixe
  });
  it("Mein Zwilling, chaque variante : Kraftstoff voit « 13 Schritte in 10 Abläufen », même sans fonction ce jour", () => {
    for (const v of Object.keys(VARIANTEN)) for (const d of ["voll", "leer"]) {
      const s = an[`mz-${v}-kraftstoff-${d}`];
      expect(s, `${v}/${d}`).toContain("Als Kraftstoff trägst du 13 Schritte in 10 Abläufen.");
      expect(s).toContain('data-anker="mein-zwilling.schritte-v2"');
      expect(an[`mz-${v}-lnb-${d}`]).toContain("Als LN-Management trägst du 23 Schritte in 10 Abläufen.");
      expect(an[`mz-${v}-chefin-${d}`]).toContain("Die Geschäftsführung trägt selbst keinen Schritt. Im Netz: 251 Schritte, davon 242 auf 14 Profile verteilt.");
      expect(an[`mz-${v}-ohne-${d}`]).not.toContain("mein-zwilling.schritte-v2");   // sans profil (Mitarbeiter) : rien
    }
  });
  it("Mein Zwilling : l'écran AN moins le bloc ajouté = l'écran AUS, octet pour octet (rien d'autre ne bouge)", () => {
    for (const k of Object.keys(aus).filter((x) => x.startsWith("mz-"))) expect(ohneBlock(an[k]), k).toBe(aus[k]);
  });
  it("Leitstand : les lignes « Abteilungen » deviennent « Profile (Verteilung v2) », recomptées par profil", () => {
    const sicht = JSON.parse(an["leitstand-sicht"]);
    expect(sicht.abteilungen).toEqual([
      { key: "teamleiter", text: "Teamleiter: 1 laufend · 1 wartet auf einen Menschen", farbe: "rot" },
      { key: "einsatzleiter", text: "Einsatzleitung: 1 laufend · 1 wartet auf einen Menschen", farbe: "rot" },
      { key: "kraftstoff", text: "Kraftstoff: 1 laufend · 1 verspätet", farbe: "orange" },
      { key: "unterkunft", text: "Unterkunft: 1 laufend", farbe: "gruen" },
      { key: "-", text: "Über die Funktion (wer sie heute trägt): 2 laufend", farbe: "gruen" },
    ]);
    const ausSicht = JSON.parse(aus["leitstand-sicht"]);
    expect(ausSicht.abteilungen.map((x) => x.text)).toEqual(["Einsatzleitung: 1 laufend · 1 wartet auf einen Menschen", "LN-Management: 3 laufend · 1 verspätet", "Verwaltung: 1 laufend"]);
    expect({ ...sicht, abteilungen: null }).toEqual({ ...ausSicht, abteilungen: null });   // le reste de la vue ne bouge pas
    expect(an.leitstand).toContain("Profile (Verteilung v2)");
    expect(an.leitstand).toContain("Schritte je Profil (Verteilung v2)");
    expect(an.leitstand).toContain("Kraftstoff: 13 Schritte in 10 Abläufen");
    expect(an.leitstand).toContain("LN-Management: 23 Schritte in 10 Abläufen");
    expect(an.leitstand).toContain("Lohnbuchhaltung: 15 Schritte in 13 Abläufen");
    expect(an.leitstand).toContain("9 Schritte gehen an die Person, die die Funktion heute trägt (7 Lohn, 2 Vier-Augen)");
    expect(an.leitstand).not.toContain("Geschäftsführung:");
  });
  it("aucun mot interdit : pas de « h » pour Stunden, pas de nom de personne, pas de <select>", () => {
    for (const s of Object.values(an)) { expect(s).not.toMatch(/<select/); expect(s).not.toMatch(/\d h\b/); }
  });
});
