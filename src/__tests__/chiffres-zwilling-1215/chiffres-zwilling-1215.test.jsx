// ============================================================
//  REPRISE 15.12.2026 — hotfix:chiffres_zwilling_1215 : les chiffres du jumeau (zone « zwilling », ids Z-01 … Z-10).
//  Fiche : docs/schalter/hotfix-chiffres-zwilling-1215.md. MONDES INVENTÉS « (erfunden) » : aucun nom réel, aucun montant.
//   ① clé AUS (absente, « aus », « ein », clé illisible) : chaque écran touché est celui de la prod cea39e9d30 À L'OCTET.
//      Le relevé `fixtures/aus-cea39e9d30.json` a été écrit par CE fichier exécuté sur les fichiers de cea39e9d30
//      (CZ_DUMP=<fichier>) ; ici, l'égalité est exigée octet pour octet.
//   ② clé AN : la valeur d'or de chaque correction, calculée à la main sur le monde inventé.
//  Carte : celle de la prod au 15.12.2026 (fixtures/karte-prod-cea39e9d30.json, clés seules, aucune donnée).
//  Lancé en UTC et en Europe/Berlin (banc.sh).
// ============================================================
import { describe, it, expect, vi, beforeAll, afterAll } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import process from "node:process";

// Vorhersage : la liste des Schichten datées vient du monde inventé (l'extraction du plan a son propre banc).
vi.mock("../../modules/zwillingRegler/verhalten/periodeZwilling.js", async (orig) => ({ ...(await orig()), datierteSchichten: (w) => (Array.isArray(w) ? w : []) }));
// Stimme : la file de décisions vient du monde inventé (welt.alle / welt.mein).
vi.mock("../../lib/entscheidungen.js", async (orig) => ({ ...(await orig()),
  entscheidungen: (w) => (w && w.alle) || [], entscheidungenFuerOhneVeroeffentlichung: (p, w) => (w && w.mein) || [] }));

// Mein Zwilling → Fokus : le banc note le compte d'étapes en titre seul que la vue complète passe au Fokus (Z-05).
const FANG = [];
vi.mock("../../modules/tagesbericht/components/MeinZwillingFokus.jsx", async (orig) => {
  const o = await orig();
  return { ...o, default: function FokusGefangen(p) { FANG.push(p.nurTitelAnzahl); return o.default(p); } };
});

const KEY = "hotfix:chiffres_zwilling_1215";
const PROD = JSON.parse(readFileSync(new URL("./fixtures/karte-prod-cea39e9d30.json", import.meta.url), "utf8"));
const R = (C, p) => renderToStaticMarkup(h(C, p));
let M = {};

async function karte(k, bank = k) {
  (await import("../../data/backendFlag.js"))._readFromFuerBank(bank);
  (await import("../../lib/schalterKarte.js")).schalterLeserSetzen(() => k);
}

beforeAll(async () => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2026-12-15T09:00:00.000Z"));   // mardi 15.12.2026, 10:00 Berlin
  M = {
    L: await import("../../modules/tagesbericht/digzwLage.js"),
    F: await import("../../modules/tagesbericht/meinZwillingFokus.js"),
    Fokus: (await import("../../modules/tagesbericht/components/MeinZwillingFokus.jsx")).default,
    MZ: (await import("../../modules/tagesbericht/components/MeinZwilling.jsx")).default,
    NurTitel: (await import("../../modules/tagesbericht/components/AutopilotNurTitel.jsx")).default,
    MA: (await import("../../modules/zwillingMa/ZwillingMaAnsicht.jsx")).ZwillingMaDarstellung,
    kette: (await import("../../modules/zwillingMa/kette.js")).ketteBauen,
    V: await import("../../modules/zwillingRegler/verhalten/vorhersageZwilling.js"),
    P: await import("../../modules/zwillingRegler/etape4/profilRegelkreis.js"),
    S: await import("../../modules/zwillingRegler/raccord7/stimme.js"),
    PI: await import("../../modules/zwillingRegler/q2rest/prognoseIst.js"),
    PIK: (await import("../../modules/zwillingRegler/q2rest/PrognoseIstKarte.jsx")).default,
  };
}, 120000);   // 22.12 : douze modules lourds à charger, plus de 20 s quand la suite entière tourne ; le délai, pas la mesure
afterAll(() => { vi.useRealTimers(); });

// ---------------------------------------------------------------- les mondes inventés
const HEUTE = "2026-12-15";
const P4 = [["p-a", true], ["p-b", true], ["p-c", true], ["p-d", false]].map(([id, ab], i) => ({ profil_id: id, name: `Testperson ${"ABCD"[i]} (erfunden)`, abgegeben: ab }));
const P3 = P4.slice(0, 3);
// Z-01/Z-02 : 16 personnes × 11 jours dus = 176 ; 53 Berichte, 16 sans Zeit, 279,25 Std. saisies (37 jours avec Zeit).
const G_MIX = Object.freeze({ soll: 176, erfasst: 53, offen: 123, heuteOffen: 13, faellig: 110, quote: 53 / 176, stunden: 279.25, tageMitZeit: 37, ohneZeit: 16 });
const G_NULL = Object.freeze({ soll: 40, erfasst: 4, offen: 36, heuteOffen: 2, faellig: 34, quote: 0.1, stunden: 0, tageMitZeit: 0, ohneZeit: 4 });
const G_VOLL = Object.freeze({ soll: 10, erfasst: 10, offen: 0, heuteOffen: 0, faellig: 0, quote: 1, stunden: 1234.5, tageMitZeit: 10, ohneZeit: 0 });
// Z-04 : 1 überfällig, 1 heute, 2 diese Woche, 1 später.
const EINTRAEGE = ["ueberfaellig", "heute", "woche", "woche", "spaeter"].map((status, i) => ({ id: `e${i}`, status }));
// Z-05/Z-06 : Mein Zwilling d'une fonction inventée.
const FUNKTIONEN = [{ funktion_id: "fx", name: "Funktion X (erfunden)", als: "haupt" }];
const SCHRITT = { kette_id: "funktion_folge:x:a1", aufgabe_id: "kette:funktion_folge:x:a1:folge_1", ablauf_id: "x", name: "Ablauf X (erfunden)", nr: 1, anzahl: 2,
  titel: "Schritt X prüfen", funktion_id: "fx", funktion: "Funktion X (erfunden)", frist: "2026-12-17" };
const DATEN = { heute: HEUTE, funktionen: FUNKTIONEN, schritte: [SCHRITT], schritte_gelesen: true, auftraege: [], signale: [], vertretung: { ich_vertrete: [], mich_vertreten: [] } };
const TITEL1 = [{ schluessel: "0123456789abcdef", name: "Lohnlauf (erfunden)", nr: 1, anzahl: 1, titel: "Lohn prüfen", klasse: "paie" }];
const TITEL2 = [...TITEL1, { schluessel: "fedcba9876543210", name: "Ablauf Y (erfunden)", nr: 2, anzahl: 3, titel: "Kosten freigeben", klasse: "geld" }];
const RUHIG = (titel) => ({ ...DATEN, schritte: [], schritte_nur_titel: titel, autopilot: true });
// Z-07 : un Mitarbeiter inventé dont aucune source n'est encore lue.
const MA = { id: "ma-x", name: "Person X (erfunden)" };
// Z-08 : semaine du lundi 14.12. : 3 Schichten passées sans statut (lundi), 1 passée « Erfolgreich » (480 min), 4 à venir (4 × 480 min).
const SCHICHTEN = [
  ...[1, 2, 3].map((i) => ({ id: `s${i}`, datum: "2026-12-14", status: "", net: 480 })),
  { id: "s4", datum: "2026-12-14", status: "Erfolgreich", net: 480 },
  ...[16, 17, 18, 19].map((d) => ({ id: `s${d}`, datum: `2026-12-${d}`, status: "", net: 480 })),
];
// Z-09/Z-10 : deux faits de la file « einsatzleiter » : l'un porte 8 Std., l'autre aucune (wahrheit : pas de forfait).
const F_8 = { id: "f1", regel: "schicht_problem", stunden: 8, titel: "Schicht ohne Person (erfunden)" };
const F_LEER = { id: "f2", regel: "ma_nicht_planbar", titel: "Person nicht planbar (erfunden)" };
const F_4 = { id: "f2", regel: "ma_nicht_planbar", stunden: 4, titel: "Person nicht planbar (erfunden)" };
const F_FREMD = { id: "f3", regel: "schicht_problem", stunden: 4, titel: "Andere Schicht (erfunden)" };

// Z-11 : une semaine de 1.239 Std. (1239 × 60 min) et 7 Schichten de 7,5 Std. la semaine suivante : 52,5 Std.
const SCHICHTEN_TAUSEND = [{ id: "t1", datum: "2026-12-16", status: "", net: 1239 * 60 }, ...[21, 22, 23, 24, 25, 26, 27].map((d) => ({ id: `t${d}`, datum: `2026-12-${d}`, status: "", net: 450 }))];
// Z-12 : la photographie de la KW 50 (Mo 07.12.) : Bedarf 12 Schichten, 3 manquent ; l'Ist : Bedarf 13, 2 manquent ; KW 49 : Bedarf 1, gedeckt.
const PI_ZEILEN = [
  { art: "abdeckung", iso_jahr: 2026, kw: 50, genommen_am: "2026-11-30", montag: "2026-12-07", werte: { bedarf: 12, kapazitaet: 9, defizit: 3 } },
  { art: "abdeckung", iso_jahr: 2026, kw: 49, genommen_am: "2026-11-23", montag: "2026-11-30", werte: { bedarf: 1, kapazitaet: 1, defizit: 0 } },
];
const PI_IST = (art, mo) => (art !== "abdeckung" ? null : mo === "2026-12-07" ? { bedarf: 13, kapazitaet: 11, defizit: 2 } : { bedarf: 1, kapazitaet: 1, defizit: 0 });

function releve() {
  const { L, F, Fokus, MZ, NurTitel, MA: Darst, kette, V, P, S, PI, PIK } = M;
  const o = {};
  // Z-02, Z-03 · Übersicht
  o["uebersicht-ungelesen"] = JSON.stringify(L.uebersichtLage({ heute: P4, gesehen: new Set(), gesamt: G_MIX, periode: "Dezember 2026", ungedeckt: null, fristen: 3 }));
  o["uebersicht-gelesen"] = JSON.stringify(L.uebersichtLage({ heute: P3, gesehen: new Set(["p-a", "p-b", "p-c"]), gesamt: G_VOLL, periode: "Dezember 2026", ungedeckt: null, fristen: 0 }));
  o["uebersicht-leer"] = JSON.stringify(L.uebersichtLage({ heute: [], gesehen: new Set(), gesamt: null, periode: "Dezember 2026", ungedeckt: null, fristen: null }));
  // Z-01 · Kalender
  for (const [n, g] of [["mix", G_MIX], ["null", G_NULL], ["voll", G_VOLL], ["ohne", null]]) o[`kalender-${n}`] = JSON.stringify(L.kalenderLage({ gesamt: g, personen: 16, periode: "Dezember 2026" }));
  // Z-03 · Berichte
  o["berichte-ungelesen"] = JSON.stringify(L.berichteLage({ heute: P4, gesehen: new Set(["p-a"]), personen: 4 }));
  o["berichte-alle-da"] = JSON.stringify(L.berichteLage({ heute: P3, gesehen: new Set(["p-a"]), personen: 3 }));
  o["berichte-gelesen"] = JSON.stringify(L.berichteLage({ heute: P3, gesehen: new Set(["p-a", "p-b", "p-c"]), personen: 3 }));
  // Z-04 · Fokus, compteurs
  o["fokus-zahlen"] = JSON.stringify(F.fokusZahlen(EINTRAEGE));
  // Z-06 · Fokus, tuile « Offen »
  o["fokus-netz-offen"] = R(Fokus, { daten: DATEN, heute: HEUTE, titel: "Mein digitaler Zwilling", satz: "", leerText: "", netzLesen: async () => ({ schritte: [] }) });
  o["fokus-netz-gelesen"] = R(Fokus, { daten: DATEN, heute: HEUTE, titel: "Mein digitaler Zwilling", satz: "", leerText: "", netzStart: [] });
  o["fokus-katalog-laedt"] = R(Fokus, { daten: DATEN, heute: HEUTE, titel: "Mein digitaler Zwilling", satz: "", leerText: "", netzStart: [], katalogStand: "laedt" });
  // Z-05 · Fokus calme avec des étapes paie/geld en titre seul (la vue complète, comme en prod)
  for (const [n, t] of [["0", []], ["1", TITEL1], ["2", TITEL2]]) o[`mz-ruhe-${n}`] = R(MZ, { start: RUHIG(t), heute: HEUTE, ich: { kontoId: "k-x", name: "", drole: "master" }, netzLesen: async () => ({ schritte: [] }) });
  for (const [n, t] of [["1", TITEL1], ["2", TITEL2]]) o[`nur-titel-${n}`] = R(NurTitel, { schritte: t });
  for (const p of [true, false]) for (const [n, t] of [["1", TITEL1], ["2", TITEL2]]) {
    o[`fokus-ruhe-${n}-premium-${p}`] = R(Fokus, { daten: RUHIG(t), heute: HEUTE, titel: "Mein digitaler Zwilling", satz: "", leerText: "", netzStart: [], premium: p, nurTitelAnzahl: t.length });
  }
  // Z-07 · Mitarbeiter, pastilles
  o["ma-laedt"] = R(Darst, { kette: kette({ ma: MA, heute: HEUTE, sicht: "ma", quellen: {} }), sicht: "ma", titel: "Mein Stand" });
  o["ma-buero-laedt"] = R(Darst, { kette: kette({ ma: MA, heute: HEUTE, sicht: "buero", quellen: {} }), sicht: "buero", titel: "Zwilling" });
  // Z-08 · Vorhersage gegen Ist
  o["vorhersage"] = JSON.stringify(V.vorhersageIstBefund({ vorhersagen: [], weeks: SCHICHTEN, heute: HEUTE, festhalten: async () => {} }), (k, v) => (typeof v === "function" ? "fn" : v));
  o["vorhersage-sauber"] = JSON.stringify(V.vorhersageIstBefund({ vorhersagen: [], weeks: SCHICHTEN.filter((s) => s.status || s.datum > HEUTE), heute: HEUTE, festhalten: async () => {} }), (k, v) => (typeof v === "function" ? "fn" : v));
  // Z-11 · Vorhersage, séparateur de milliers
  o["vorhersage-tausend"] = JSON.stringify(V.vorhersageIstBefund({ vorhersagen: [], weeks: SCHICHTEN_TAUSEND, heute: HEUTE, festhalten: async () => {} }), (k, v) => (typeof v === "function" ? "fn" : v));
  // Z-12 · Prognose gegen Ist, l'unité du Bedarf
  o["prognose-ist"] = R(PIK, { v: PI.prognoseGegenIst({ zeilen: PI_ZEILEN, ist: PI_IST, heute: HEUTE }) });
  // Z-10 · Regelkreis
  o["regelkreis-teil"] = JSON.stringify(P.profilRegelkreis("einsatzleiter", { gelesen: true, aufgaben: [F_8, F_LEER], stumm: [] }));
  o["regelkreis-voll"] = JSON.stringify(P.profilRegelkreis("einsatzleiter", { gelesen: true, aufgaben: [F_8, F_4], stumm: [] }));
  // Z-09 · Stimme
  o["stimme-teil"] = JSON.stringify(S.stimmeGesamt({ profil: "einsatzleiter", welt: { alle: [F_8, F_LEER, F_FREMD], mein: [F_8, F_LEER] }, jetzt: new Date("2026-12-15T09:00:00Z") }));
  o["stimme-voll"] = JSON.stringify(S.stimmeGesamt({ profil: "einsatzleiter", welt: { alle: [F_8, F_4, F_FREMD], mein: [F_8, F_4] }, jetzt: new Date("2026-12-15T09:00:00Z") }));
  return o;
}

const AUS = [["absente", PROD], ["aus", { ...PROD, [KEY]: "aus" }], ["ein", { ...PROD, [KEY]: "ein" }], ["AN (majuscules)", { ...PROD, [KEY]: "AN" }],
  ["clé illisible", new Proxy(PROD, { get: (t, p) => { if (p === KEY) throw new Error("kaputt"); return t[p]; } })]];

describe("① clé AUS : les écrans touchés sont ceux de la prod cea39e9d30, à l'octet", () => {
  for (const [name, k] of AUS) {
    it(`clé ${name}`, async () => {
      await karte(k, name === "clé illisible" ? PROD : k);   // illisible : seule la lecture de la clé lève
      const r = releve();
      if (process.env.CZ_DUMP) { if (name === "absente") writeFileSync(process.env.CZ_DUMP, JSON.stringify(r, null, 1)); return; }
      const ref = new URL("./fixtures/aus-cea39e9d30.json", import.meta.url);
      expect(existsSync(ref)).toBe(true);
      const base = JSON.parse(readFileSync(ref, "utf8"));
      expect(Object.keys(r).sort()).toEqual(Object.keys(base).sort());
      // seul écart voulu, mot pour mot (CSS 23.12) : le nom d'un Ablauf passe à la ligne au lieu d'être coupé
      const ABLAUF = [".tb-wbl-ablauf{min-width:0;max-width:100%;font-size:var(--tbd-t-sm);font-weight:600;color:var(--tbd-body);overflow-wrap:break-word}", ".tb-wbl-ablauf{min-width:0;max-width:100%;font-size:var(--tbd-t-sm);font-weight:600;color:var(--tbd-body);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}"];
      const TITEL = /\.tb-wbl-titel\{[^}]*-webkit-line-clamp:3;overflow:hidden\}/;   // et le titre d'un Schritt : trois lignes au lieu de deux
      // écart voulu, mot pour mot (0abee84ec80, 25.12.) : le serveur garde la prévision avant la semaine, plus besoin d'un clic
      const VORHER = [" wird vor der Woche festgehalten und nach dem Sonntag ", " wird mit einem Klick festgehalten und nach dem Sonntag "];
      for (const key of Object.keys(base).filter((k) => k.startsWith("vorhersage"))) expect(r[key].split(VORHER[0]).length - 1, key).toBe(1);
      for (const key of Object.keys(base)) expect(r[key].replace(VORHER[0], VORHER[1]).replace(ABLAUF[0], ABLAUF[1]).replace(TITEL, (x) => x.replace("clamp:3", "clamp:2")).replace("wird vor der Woche festgehalten", "wird mit einem Klick festgehalten")   /* 25.12. (0abee84ec80) : der Server hält sie selbst fest */, key).toBe(base[key]);
    });
  }
});

describe("② clé AN : les valeurs d'or", () => {
  let r;
  beforeAll(async () => { await karte({ ...PROD, [KEY]: "an" }); r = releve(); if (process.env.CZ_AN_DUMP) writeFileSync(process.env.CZ_AN_DUMP, JSON.stringify(r, null, 1)); });
  const J = (k) => JSON.parse(r[k]);
  const zahl = (lage, key) => lage.zahlen.find((z) => z.key === key);

  it("Z-01 · Kalender « Stunden » : la valeur du Cockpit (279,25 Std.), « mindestens » s'il manque des Zeiten ; aucune Zeit : nicht gemessen", () => {
    expect(zahl(J("kalender-mix"), "stunden").wert).toBe("mindestens 279,25 Std.");
    expect(zahl(J("kalender-null"), "stunden").wert).toBe(null);
    expect(zahl(J("kalender-voll"), "stunden").wert).toBe("1234,5 Std.");
    expect(zahl(J("kalender-ohne"), "stunden").wert).toBe(null);
  });
  it("Z-02 · Übersicht « Erfassungsquote » : avec sa base (53 von 176 Soll-Tagen), même % ", () => {
    const q = zahl(J("uebersicht-ungelesen"), "quote");
    expect(q.label).toBe("Erfassungsquote · 53 von 176 Soll-Tagen");
    expect(q.wert).toMatch(/^30\s?%$/);
    expect(zahl(J("uebersicht-leer"), "quote").label).toBe("Erfassungsquote");
  });
  it("Z-03 · « ungelesen » dit ce qu'il mesure : ouvert dans cette session", () => {
    expect(J("uebersicht-ungelesen").satz).toBe("3 Berichte von heute sind in dieser Sitzung noch nicht geöffnet. 3 Fristen diese Woche.");
    expect(J("uebersicht-gelesen").satz).toBe("Alle Berichte von heute sind in dieser Sitzung geöffnet.");
    const b = J("berichte-ungelesen");
    expect(zahl(b, "ungelesen")).toMatchObject({ label: "in dieser Sitzung nicht geöffnet", wert: "2" });   // 3 abgegeben, 1 geöffnet
    expect(b.titel).toBe("2 Berichte warten auf dich");
    expect(J("berichte-alle-da").status.text).toBe("Noch nicht geöffnet");
    expect(J("berichte-gelesen").titel).toBe("Alle Berichte von heute in dieser Sitzung geöffnet");
    expect(J("berichte-gelesen").status.text).toBe("Alles geöffnet");
  });
  it("Z-04 · Fokus « Diese Woche » = le groupe « Diese Woche » (2), plus heute + woche (3)", () => {
    expect(J("fokus-zahlen")).toEqual({ offen: 5, ueberfaellig: 1, heute: 1, woche: 2 });
  });
  it("Z-05 · Fokus calme : « 1 Schritt bleibt bei dir », jamais « nichts offen » au-dessus d'une étape qui attend ; « 1 Schritt »", () => {
    for (const p of [true, false]) {
      const h1 = r[`fokus-ruhe-1-premium-${p}`];
      expect(h1).toMatch(/1\sSchritt bleibt bei dir/);   // tt() met une espace insécable entre le nombre et le mot
      expect(h1).toMatch(/Lohn und Geld laufen nicht automatisch: 1\sSchritt wartet unten auf deine Entscheidung\. Sonst/);
      expect(h1).not.toMatch(/Alles erledigt|Heute keine eigenen Schritte|>Für deine Funktionen ist heute nichts offen/);
      expect(r[`fokus-ruhe-2-premium-${p}`]).toMatch(/2\sSchritte bleiben bei dir/);
      expect(r[`fokus-ruhe-2-premium-${p}`]).toMatch(/2\sSchritte warten unten/);
    }
    expect(r["nur-titel-1"]).toMatch(/>1<\/[^>]+>\s*<[^>]+>Schritt</);
    expect(r["nur-titel-2"]).toMatch(/>2<\/[^>]+>\s*<[^>]+>Schritte</);
    expect(r["mz-ruhe-1"]).toMatch(/>1<\/[^>]+>\s*<[^>]+>Schritt</);
  });
  it("Z-05 · la vue complète passe au Fokus le compte d'étapes en titre seul (0 sans étape)", async () => {
    FANG.length = 0;
    for (const [t, n] of [[[], undefined], [TITEL1, 1], [TITEL2, 2]]) {
      R(M.MZ, { start: RUHIG(t), heute: HEUTE, ich: { kontoId: "k-x", name: "", drole: "master" }, netzLesen: async () => ({ schritte: [] }) });
      expect(FANG.at(-1)).toBe(n);
    }
  });
  it("Z-06 · Fokus « Offen » : « mind. 1 » tant qu'une lecture manque ; 1 une fois tout lu", () => {
    expect(r["fokus-netz-offen"]).toMatch(/data-zahl="offen"><strong>mind\.\s1<\/strong>/);
    expect(r["fokus-katalog-laedt"]).toMatch(/data-zahl="offen"><strong>mind\.\s1<\/strong>/);
    expect(r["fokus-netz-gelesen"]).toMatch(/data-zahl="offen"><strong>1<\/strong>/);
  });
  it("Z-07 · Mitarbeiter : pendant la lecture, « bei dir: wird gelesen », jamais « 0 bei dir » ; le bureau ne change pas", () => {
    expect(r["ma-laedt"]).toContain("bei dir: wird gelesen");
    expect(r["ma-laedt"]).toContain("beim Büro: wird gelesen");
    expect(r["ma-laedt"]).not.toMatch(/>0 (<!-- -->)?bei dir</);
  });
  it("Z-08 · Vorhersage : les 3 Schichten passées sans statut sont dites hors des heures (8 Schichten, 40 Std.)", () => {
    const z = J("vorhersage").zeilen.find((x) => x.key === "f|2026-12-14");
    expect(z.wer).toBe("40 Std. vorhergesagt");   // 1 × 8 gemessen + 4 × 8 geplant
    expect(z.was).toBe("8 Schichten, davon 3 vergangen ohne Status — nicht in den Stunden");
    expect(J("vorhersage-sauber").zeilen.find((x) => x.key === "f|2026-12-14").was).toBe("5 Schichten");
  });
  it("Z-11 · Vorhersage : « 1.239 Std. », séparateur de milliers allemand ; « 52,5 Std. » inchangé", () => {
    const z = J("vorhersage-tausend").zeilen;
    expect(z.find((x) => x.key === "f|2026-12-14").wer).toBe("1.239 Std. vorhergesagt");
    expect(z.find((x) => x.key === "f|2026-12-14").was).toBe("1 Schicht");   // et plus « 1 Schichten »
    expect(z.find((x) => x.key === "f|2026-12-21").wer).toBe("52,5 Std. vorhergesagt");
  });
  it("Z-12 · Prognose gegen Ist : « Lücke · Bedarf 12 Schichten », « Bedarf 1 Schicht »", () => {
    const t = r["prognose-ist"].replace(/<style[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, " ").replace(/\u00a0/g, " ");
    expect(t).toMatch(/Lücke · Bedarf 12 Schichten/);
    expect(t).toMatch(/Lücke · Bedarf 13 Schichten/);
    expect(t).toMatch(/Bedarf 1 Schicht\b/);
    expect(t).not.toMatch(/Bedarf \d+ (?!Schicht)/);
  });
  it("Z-09 · Stimme : une somme partielle n'est pas un total (null) ; complète : 12 Std., Anteil 75 %", () => {
    const t = J("stimme-teil");
    expect(t.stunden).toBe(null);
    expect(t.gewicht.anteil).toBe(null);
    expect(t.anzahl).toBe(2);
    const v = J("stimme-voll");
    expect(v.stunden).toBe(12);
    expect(v.gewicht.anteil).toBe(75);
  });
  it("Z-10 · Regelkreis : « X Std. blockiert » seulement si chaque fait porte ses heures", () => {
    const t = J("regelkreis-teil");
    expect(t.stunden).toBe(null);
    expect(t.ziele.find((z) => z.id === "unbesetzt")).toMatchObject({ faelle: 2, stunden: null });
    const v = J("regelkreis-voll");
    expect(v.stunden).toBe(12);
    expect(v.ziele.find((z) => z.id === "unbesetzt")).toMatchObject({ faelle: 2, stunden: 12 });
  });
});
