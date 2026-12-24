// ============================================================
//  C · FERMETURE (19.12) — orphelines A46, A48, A49, A50 sous UNE clé AUS : fix:v2_fermeture_1219.
//  ① AUS (absente, « aus », « AN », « true », « », « ein ») : chaque fichier touché rend exactement ce que rendait sa version
//    d'avant (la tête moins le lot, copiée à côté et importée) — Lage, Vergleich, choix, préférences, deckungUndMachbarkeit, Karte.
//  ② AN · A49 : quatre groupes blockiert · zu prüfen · fragil · bereit ; « fragil » non mesuré → « nicht gemessen ».
//  ③ AN · A50 : « gemeinsame Besetzung noch offen » seulement si le contrôle commun n'a pas tourné (paar === false).
//  ④ AN · A46 : « Preis: nicht gelesen » (postes, total, choix) ; aucun montant.
//  ⑤ AN · A48 : préférences Fahrzeug / Material / Projekt / Büro « nicht gelesen », jamais utilisées pour classer.
//  ⑥ gardes : V2LageVoll.jsx sans ligne ajoutée ; pas de <select>, pas de px hors 1px, pas de paie.
//  Données : copie de référence 17.2 (inventée) + données INVENTÉES (X, Y).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { V2_ECRAN_VERGLEICH } from "../schalter.js";
import { V2_FERMETURE, fermetureAn } from "../fermeture.js";
import { LageVollAnsicht } from "../lage/V2LageVoll.jsx";
import { einsatzListe, GRUPPEN } from "../lage/modell.js";
import { kopieVerdikte, KOPIE_JETZT } from "../lage/kopie.js";
import { ortKarte } from "../karte/modell.js";
import { vergleichRechnen, varianteRechnen } from "../vergleich.js";
import { V2Vergleich } from "../V2Vergleich.jsx";
import { kostenText } from "../choix/choixWelt.js";
import { praeferenzen, PRAEFERENZ_REIHE } from "../../modell/ressourcen.js";
import { deckungUndMachbarkeit } from "../../zeit/lage.js";

const WURZEL = path.resolve(__dirname, "../../../../..");
const BASIS = "712e099b4b";   // origin/reprise/pose-1218-n-essai, départ du lot
const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");
// 19.12 (C, COORD, 3ᵉ rouge par une pose de prod) : la version « d'avant » n'est PLUS épinglée sur une prod. C'est la TÊTE moins le
// LOT, ligne à ligne : le lot (BASIS → LOT_ENDE, deux commits) ne fait que REMPLACER des lignes (0 ligne nette) ; chaque ligne qu'il a
// écrite doit se trouver UNE fois dans la tête et y reprend son texte d'avant. Toute pose ultérieure (prod #160, hotfix4, hotfix6…, autres
// lots) est donc dans la référence sans y toucher. Une ligne du lot réécrite depuis par un autre ou dédoublée → le banc lève (jamais vert).
const LOT_ENDE = "4c66524113";
function lotPaare(p) {
  const diff = execFileSync("git", ["diff", "-U0", BASIS, LOT_ENDE, "--", p], { cwd: WURZEL, maxBuffer: 16 * 1024 * 1024 }).toString("utf8").split("\n");
  const paare = []; let alt = [], neu = [];
  const fertig = () => { if (alt.length !== neu.length) throw new Error(`${p} : le lot n'est pas ligne pour ligne (${alt.length} → ${neu.length})`); neu.forEach((n, i) => paare.push([n, alt[i]])); alt = []; neu = []; };
  for (const z of diff) {
    if (z.startsWith("@@")) fertig();
    else if (z.startsWith("-") && !z.startsWith("---")) alt.push(z.slice(1));
    else if (z.startsWith("+") && !z.startsWith("+++")) neu.push(z.slice(1));
  }
  fertig(); return paare;
}
const basis = (p) => {
  const zeilen = lies(p).split("\n");
  for (const [n, a] of lotPaare(p)) {
    const wo = zeilen.flatMap((z, i) => (z === n ? [i] : []));
    if (wo.length === 1) { zeilen[wo[0]] = a; continue; }
    // ligne réécrite depuis par un AUTRE lot (ex. choixWelt.js l. import, C2-ABWAEGUNG-RANG puis C2-SEUL-CHOIXWELT-REPLI) : seul le
    // MORCEAU écrit par le lot (hors préfixe et suffixe communs, ≥ 20 caractères) est retiré, s'il est sur UNE seule ligne, UNE fois
    let vorn = 0; while (vorn < a.length && vorn < n.length && a[vorn] === n[vorn]) vorn += 1;
    let hinten = 0; while (hinten < a.length - vorn && hinten < n.length - vorn && a[a.length - 1 - hinten] === n[n.length - 1 - hinten]) hinten += 1;
    const stueckNeu = n.slice(vorn, n.length - hinten), stueckAlt = a.slice(vorn, a.length - hinten);
    const treffer = zeilen.flatMap((z, i) => (z.includes(stueckNeu) ? [i] : []));
    if (wo.length !== 0 || stueckNeu.length < 20 || treffer.length !== 1 || zeilen[treffer[0]].split(stueckNeu).length !== 2)
      throw new Error(`${p} : la ligne du lot « ${n.slice(0, 70)} » est ${wo.length} fois dans la tête, son morceau « ${stueckNeu.slice(0, 50)} » sur ${treffer.length} ligne(s) (attendu 1)`);
    zeilen[treffer[0]] = zeilen[treffer[0]].replace(stueckNeu, stueckAlt);
  }
  return zeilen.join("\n");
};
const karte = (k) => schalterLeserSetzen(() => k);
const AN = () => karte({ [V2_FERMETURE]: "an" });
afterEach(() => schalterLeserSetzen(null));
const AUS_WERTE = [undefined, "aus", "AN", "true", "", "ein"];
const J = (x) => JSON.stringify(x);

/** La version d'avant d'un fichier, copiée à côté (mêmes imports relatifs), importée puis effacée. */
async function vorher(datei, fn) {
  const tmp = path.join(WURZEL, datei.replace(/\.(jsx?)$/, ".basis-fermeture-1219.tmp.$1"));
  fs.writeFileSync(tmp, basis(datei));
  try { return await fn(await import(/* @vite-ignore */ tmp)); } finally { fs.rmSync(tmp, { force: true }); }
}

const KETTE = { glieder: [1, 2, 3, 4, 5, 6, 7].map((nr) => ({ nr, gemessen: false })) };
const PROPS = () => ({ quelle: { verdikte: kopieVerdikte(), kopie: true, jetzt: KOPIE_JETZT, bis: null, stand: "Mo 14.12.2026, 18:00", kopf: null, quellen: {} },
  kette: KETTE, einsaetze: null, heute: "2026-12-14", onGehZu: () => {}, dossierAn: true });
const V = [
  { id: "1", zustand: "nicht_moeglich", baustelle: "X" }, { id: "2", zustand: "zu_bestaetigen", baustelle: "X" },
  { id: "3", zustand: "bereit", baustelle: "Y", einzelpunkte: ["Fahrzeug nicht bestätigt"] }, { id: "4", zustand: "bereit", baustelle: "Y", einzelpunkte: [] },
];
const DM = { deckung: { personentageFehlen: 53, kw: 51 }, machbarkeit: { offen: 6, machbar: 4 } };
const LOESUNG = { zuteilungen: [{ ressourceId: "R1", engagementId: "E1", rolle: "SI", segment: { von: 0, bis: 60 } }], km: 12 };
const KOSTEN_LEER = { posten: [], fehlt: [{ id: "V-L" }], vollstaendig: false, text: "" };

describe("fix:v2_fermeture_1219 · ① clé AUS = fichiers d'avant, à l'octet", () => {
  it("clé lue : seulement « an »", () => {
    for (const w of AUS_WERTE) { karte(w === undefined ? {} : { [V2_FERMETURE]: w }); expect(fermetureAn(), String(w)).toBe(false); }
    AN(); expect(fermetureAn()).toBe(true);
    schalterLeserSetzen(() => { throw new Error("carte illisible"); }); expect(fermetureAn()).toBe(false);
  });
  it("Lage (V2LageVoll.jsx + modell.js) : même rendu, mêmes groupes", async () => {
    for (const w of AUS_WERTE) {
      karte(w === undefined ? {} : { [V2_FERMETURE]: w });
      const jetzt = r(h(LageVollAnsicht, PROPS()));
      const alt = await vorher("src/modules/v2/ansicht/lage/V2LageVoll.jsx", (m) => r(h(m.LageVollAnsicht, PROPS())));
      expect(jetzt, String(w)).toBe(alt);
      expect(J(einsatzListe(V, { jetzt: 0 }))).toBe(await vorher("src/modules/v2/ansicht/lage/modell.js", (m) => J(m.einsatzListe(V, { jetzt: 0 }))));
    }
    expect(GRUPPEN.map((g) => g.key)).toEqual(["blockiert", "fragil", "bereit"]);
  });
  it("Vergleich, choix, préférences, deckungUndMachbarkeit, Karte : même sortie", async () => {
    karte({ [V2_FERMETURE]: "aus", [V2_ECRAN_VERGLEICH]: "an" });
    expect(J(vergleichRechnen())).toBe(await vorher("src/modules/v2/ansicht/vergleich.js", (m) => J(m.vergleichRechnen())));
    expect(r(h(V2Vergleich))).toBe(await vorher("src/modules/v2/ansicht/V2Vergleich.jsx", (m) => r(h(m.V2Vergleich))));
    expect(kostenText(KOSTEN_LEER)).toBe(await vorher("src/modules/v2/ansicht/choix/choixWelt.js", (m) => m.kostenText(KOSTEN_LEER)));
    for (const rf of [undefined, {}, { "fix:v2_fermeture_1219": "aus" }, { "fix:v2_fermeture_1219": "AN" }]) {
      expect(J(praeferenzen(LOESUNG, { readFrom: rf }))).toBe(await vorher("src/modules/v2/modell/ressourcen.js", (m) => J(m.praeferenzen(LOESUNG, { readFrom: rf }))));
      for (const paar of [undefined, true, false])
        expect(J(deckungUndMachbarkeit({ ...DM, paar, readFrom: rf }))).toBe(await vorher("src/modules/v2/zeit/lage.js", (m) => J(m.deckungUndMachbarkeit({ ...DM }))));
    }
    const l = einsatzListe(V, { jetzt: 0 });
    expect(J(ortKarte(l))).toBe(await vorher("src/modules/v2/ansicht/karte/modell.js", (m) => J(m.ortKarte(l))));
  });
});

describe("fix:v2_fermeture_1219 · ② A49 quatre groupes", () => {
  it("blockiert · zu prüfen · fragil · bereit, chacun avec ses Einsätze", () => {
    const l = einsatzListe(V, { jetzt: 0, fermeture: true });
    expect(l.gruppen.map((g) => g.text)).toEqual(["nicht möglich", "zu prüfen", "fragil", "bereit"]);
    expect(l.zaehler).toEqual({ blockiert: 1, zu_pruefen: 1, fragil: 1, bereit: 1 });
    expect(l.gruppen.every((g) => g.gemessen === true)).toBe(true);
    expect(l.gesamt).toBe(4);
  });
  it("sans aucune mesure des points isolés : « fragil » n'est pas mesuré (jamais 0 inventé)", () => {
    const l = einsatzListe(V.map(({ einzelpunkte, ...v }) => v), { jetzt: 0, fermeture: true });
    expect(l.gruppen.map((g) => g.key)).toEqual(["blockiert", "zu_pruefen", "bereit"]);   // LAGE KLAR 23.12 : pas de mesure, pas de groupe
    AN();
    const html = r(h(LageVollAnsicht, PROPS()));
    expect(html).toContain("zu prüfen");
    expect(html).not.toMatch(/data-v2l-zaehler="fragil"/);
  });
  it("Karte : un Einsatz « zu prüfen » reste une tuile fragile (rien ne disparaît)", () => {
    const t = ortKarte(einsatzListe(V, { jetzt: 0, fermeture: true }));
    expect(t.reduce((s, x) => s + x.gesamt, 0)).toBe(4);
    expect(t.find((x) => x.ort === "X").zaehler).toEqual({ blockiert: 1, fragil: 1, bereit: 0 });
  });
});

describe("fix:v2_fermeture_1219 · ③ A50 gemeinsame Prüfung", () => {
  const rf = { "fix:v2_fermeture_1219": "an" };
  const satz = (o) => deckungUndMachbarkeit({ ...DM, readFrom: rf, ...o }).zeilen[1].satz;
  it("« noch offen » seulement si le contrôle commun n'a pas tourné", () => {
    expect(satz({ paar: false })).toBe("6 offene Stellen einzeln geprüft · gemeinsame Besetzung noch offen");
    expect(satz({ paar: true })).toBe("6 offene Stellen einzeln geprüft · Ergebnis der gemeinsamen Prüfung nicht gelesen");
    expect(satz({})).toBe("6 offene Stellen einzeln geprüft · gemeinsame Prüfung nicht gelesen");
    expect(satz({ gemeinsam: { gedeckt: 5, posten: 6, fehlen: 1, vollstaendig: true } })).toBe("6 offene Stellen einzeln geprüft");
  });
});

describe("fix:v2_fermeture_1219 · ④ A46 Preis: nicht gelesen", () => {
  it("postes et total sans montant ; écran Vergleich et choix le disent", () => {
    AN();
    for (const v of vergleichRechnen().varianten) {
      for (const k of v.kosten) expect(k.betrag).toBe("Preis: nicht gelesen");
      expect(v.total).toEqual({ gemessen: false, text: "Preis: nicht gelesen", hinweis: "keine Preisquelle gelesen" });
    }
    expect(J({ ...varianteRechnen("P1"), bild: null })).not.toMatch(/\d €/);   // `bild` = sortie interne du moteur krise.js, non affichée
    karte({ [V2_FERMETURE]: "an", [V2_ECRAN_VERGLEICH]: "an" });
    const html = r(h(V2Vergleich));
    expect(html).toContain("Preis: nicht gelesen");
    expect(html).not.toMatch(/\d(,\d+)? €/);
    expect(kostenText(KOSTEN_LEER)).toBe("Preis: nicht gelesen (V-L)");
  });
});

describe("fix:v2_fermeture_1219 · ⑤ A48 préférences non lues", () => {
  it("Fahrzeug, Material, Projekt, Büro « nicht gelesen » ; le classement n'en tient pas compte", () => {
    const p = praeferenzen(LOESUNG, { readFrom: { "fix:v2_fermeture_1219": "an" } });
    expect(p.nichtGelesen).toEqual({ fahrzeug: "nicht gelesen", material: "nicht gelesen", projekt: "nicht gelesen", buero: "nicht gelesen" });
    expect(Object.isFrozen(p.nichtGelesen)).toBe(true);
    const { nichtGelesen, ...rest } = p;
    expect(rest).toEqual(praeferenzen(LOESUNG, {}));
    expect(PRAEFERENZ_REIHE).toEqual(["wechsel", "seltenVerbraucht", "leereNaechte", "km", "lastSpanne"]);
  });
});

describe("fix:v2_fermeture_1219 · ⑥ gardes", () => {
  const DATEIEN = ["src/modules/v2/ansicht/lage/V2LageVoll.jsx", "src/modules/v2/ansicht/lage/modell.js", "src/modules/v2/zeit/lage.js",
    "src/modules/v2/ansicht/vergleich.js", "src/modules/v2/ansicht/V2Vergleich.jsx", "src/modules/v2/ansicht/choix/choixWelt.js",
    "src/modules/v2/modell/ressourcen.js", "src/modules/v2/ansicht/karte/modell.js"];
  it("V2LageVoll.jsx, lage/modell.js, V2Vergleich.jsx, vergleich.js, choixWelt.js, ressourcen.js, zeit/lage.js, karte : aucune ligne ajoutée", () => {
    // le LOT lui-même (BASIS → 4c66524113, ses deux commits) : chaque fichier autant de lignes retirées qu'ajoutées
    for (const d of DATEIEN) { const [plus, minus] = execFileSync("git", ["diff", "--numstat", BASIS, "4c66524113", "--", d], { cwd: WURZEL }).toString("utf8").trim().split(/\s+/).map(Number); expect(plus, `${d} : le lot`).toBe(minus); }
    // la tête moins le lot (basis) : chaque ligne du lot retrouvée une fois ; même nombre de lignes, par construction ligne pour ligne
    for (const d of DATEIEN) { expect(lotPaare(d).length, `${d} : le lot y écrit`).toBeGreaterThan(0); expect(lies(d).split("\n").length, d).toBe(basis(d).split("\n").length); }
  });
  it("nouveaux fichiers (fermeture.js, lage/gruppen4.js) : pas de <select>, pas de px, pas de paie, aucune écriture ; gruppen4 sans import", () => {
    for (const d of ["src/modules/v2/ansicht/fermeture.js", "src/modules/v2/ansicht/lage/gruppen4.js"]) {
      const s = lies(d);
      expect(s, d).not.toMatch(/<select|\d+(\.\d+)?px\b|lohn|AbwesenheitenView|vertretungQuelle|woche\.js|supabase|\b(sSet|sDel|\.rpc\(|\.insert\(|\.upsert\(|fetch\()/i);
    }
    expect(lies("src/modules/v2/ansicht/lage/gruppen4.js")).not.toMatch(/^import /m);
  });
  it("pas de <select>, pas de px hors 1px, pas de paie, aucune écriture", () => {
    for (const d of DATEIEN) {
      const s = lies(d), alt = basis(d);
      expect(s, d).not.toMatch(/<select/);
      expect((s.match(/\d+(\.\d+)?px\b/g) || []).filter((x) => x !== "1px").length, d).toBe((alt.match(/\d+(\.\d+)?px\b/g) || []).filter((x) => x !== "1px").length);
      expect((s.match(/lohn|AbwesenheitenView|vertretungQuelle|woche\.js/gi) || []).length, d).toBe((alt.match(/lohn|AbwesenheitenView|vertretungQuelle|woche\.js/gi) || []).length);
      expect((s.match(/\b(sSet|sDel|\.rpc\(|\.insert\(|\.upsert\(|fetch\()/g) || []).length, d).toBe((alt.match(/\b(sSet|sDel|\.rpc\(|\.insert\(|\.upsert\(|fetch\()/g) || []).length);
    }
  });
});
