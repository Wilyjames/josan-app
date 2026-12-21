// ============================================================
//  C2-REPLI-22 (I166, compte 2, 19.12.2026) — quatre exigences « REPLI KOPIE » sur les VRAIES sources (rapport
//  docs/plan-1217/compte2/audit/REPLI-22.md). Lecteurs : src/modules/v2/gedaechtnis/lesen/repli22/ ; écran : ansicht/repli22/.
//   R15 fahrzeugWegEcht (state:fuhrpark) · R16 einheitDoppeltEcht (state:fuhrpark + state:unterkunft)
//   R17 teilDossierEcht (state:fuhrpark + state:unterkunft) · R35 serverUhrEcht (waechter_uhr_stand(), lecture existante)
//  Le client supabase est simulé : app_state (select().eq().maybeSingle()) et rpc(). Données INVENTÉES au format de l'app
//  (fuhrparkRein.js : { fahrzeuge, zuordnungen } ; unterkunft : { unterkuenfte: [{ name, adresse, belegungen }] }).
//  Banc : A61 · ECHT · FEHLT (« nicht gelesen », 0 data-v2-kopie) · KOPIE forcée → rouge · AUS (client jamais appelé, rien
//  rendu, personne n'importe) · MA (rien lu ; nulle part : €, motif, ville) · graphe d'import sans paie (jamais ouverte).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { describe, it, expect, afterEach, vi } from "vitest";
// I172c (COORD 2, 09:30Z, voie a) : DOUBLURE par nom du module de paie que src/lib/roles.js importe à sa l.1 — la fabrique
// remplace le module, le fichier de paie n'est jamais ouvert (le surveillant refusait le chargement). Aucun profil de paie
// pour personne, aucun droit de paie : le banc ne teste pas la paie.
vi.mock("../../lib/lohnKontoProfile.js", () => ({ kontoProfile: () => [], istLohnRecht: () => false }));
// idem pour les deux modules de paie que src/data/backendFlag.js l.413 importe et appelle à l'import (recette BUEHNE-KERN) :
vi.mock("../../lib/lohnEntscheide1111.js", () => ({ LOHN_ENTSCHEIDE_SCHALTER: "lohn:entscheide_1111", lohnEntscheidAn: () => false, lohnEntscheidSetzen: () => {}, lohnEntscheideQuelle: () => {} }));
vi.mock("../../modules/lohn/lohnGruppeQuelle.js", () => ({ lohnGruppeQuelleSetzen: () => {} }));
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { alsProfil } from "../../modules/v2/anschluss/__tests__/_rechte.js";
import { A61, faulImTor, text, kopieMarken } from "../c2-echt-r-serie-1219/_buehne.jsx";
import { LOHN } from "../c2-sans-kopie-1219/schluessel.js";
import { PAIE_AUSSCHLUSS, PAIE_NAME } from "../../../docs/ablaeufe-1216/dissection/d2-alt-spuren.mjs";   // règle C1 07:44Z : la paie écartée AVANT toute lecture
import { fahrzeugWegEchtLesen, V2_FAHRZEUG_WEG_ECHT } from "../../modules/v2/gedaechtnis/lesen/repli22/fahrzeugWegEcht.js";
import { einheitDoppeltEchtLesen, V2_EINHEIT_DOPPELT_ECHT } from "../../modules/v2/gedaechtnis/lesen/repli22/einheitDoppeltEcht.js";
import { teilDossierEchtLesen, V2_TEIL_DOSSIER_ECHT } from "../../modules/v2/gedaechtnis/lesen/repli22/teilDossierEcht.js";
import { serverUhrEchtLesen, V2_SERVER_UHR_ECHT } from "../../modules/v2/gedaechtnis/lesen/repli22/serverUhrEcht.js";
import { KEIN_RECHT } from "../../modules/v2/gedaechtnis/lesen/repli22/gemeinsam.js";
import { Repli22Echt } from "../../modules/v2/ansicht/repli22/Repli22Echt.jsx";

const ECHT = "concept:v2_echte_daten_1217";
const JETZT = new Date("2026-12-19T10:00:00Z");
afterEach(() => { schalterLeserSetzen(null); });

const FUHRPARK = {
  fahrzeuge: [
    { id: "fz1", kennzeichen: "B-JS 101", tuevBis: "2027-06-30" },
    { id: "fz2", kennzeichen: "B-JS 202", tuevBis: "2026-12-21" },            // TÜV endet am 21.12.
    { id: "fz3", kennzeichen: "B-JS 303", tuevBis: "2027-03" },
  ],
  zuordnungen: [
    { id: "z1", fahrzeugId: "fz1", mitarbeiterId: "ma1", mitarbeiterName: "Anna Muster", von: "2026-12-18T07:00:00Z", bis: "2026-12-23T18:00:00Z" },
    { id: "z2", fahrzeugId: "fz1", mitarbeiterId: "ma2", mitarbeiterName: "Ben Beispiel", von: "2026-12-22T07:00:00Z", bis: null, grund: "Krankheit Vertretung" },
    { id: "z3", fahrzeugId: "fz2", mitarbeiterId: "ma3", mitarbeiterName: "Cem Probe", von: "2026-12-20T07:00:00Z", bis: "2026-12-24T18:00:00Z" },
    { id: "z4", fahrzeugId: "fz9", mitarbeiterId: "ma4", mitarbeiterName: "Dora Test", von: "2026-12-21T07:00:00Z", bis: "2026-12-22T18:00:00Z" },   // Fahrzeug entfernt
    { id: "z5", fahrzeugId: "fz3", mitarbeiterId: "ma1", mitarbeiterName: "Anna Muster", von: "2026-12-20T07:00:00Z", bis: "2026-12-21T18:00:00Z" },  // Anna : 2 Fahrzeuge
    { id: "z6", fahrzeugId: "fz3", mitarbeiterId: "ma5", mitarbeiterName: "Emil Alt", von: "2026-11-01T07:00:00Z", bis: "2026-11-30T18:00:00Z" },     // passé : ignoré
  ],
};
const UNTERKUNFT = { unterkuenfte: [
  { id: "u1", name: "Pension Linde", adresse: "Hauptstr. 1, 12345 Musterstadt", belegungen: [
    { id: "b1", maId: "ma1", name: "Anna Muster", bett: "B1", von: "2026-12-18", bis: "2026-12-23" },
    { id: "b2", maId: "ma6", name: "Fritz Neu", bett: "b1", von: "2026-12-21", bis: "2026-12-22" },   // même lit (casse)
    { id: "b3", maId: "ma3", name: "Cem Probe", bett: "", von: "2026-12-10", bis: "2026-12-15" },     // passé : Cem sans lit
  ] },
] };
const UHR = { aktiv: true, uebernommen: ["uk-bedarf", "ks-beleg-mahnung"], letzter_tick_alter_s: 180, letzter_lauf_alter_s: 240, letzter_lauf_ok: true, letzter_grund: null, letzte_zahlen: { n: 3 } };

/** Le client de l'hôte, simulé. `kv[key]` = valeur | "fehler" ; `rpc[name]` = valeur | "fehler". Compte les appels. */
function client({ kv = {}, rpc = {} } = {}) {
  const c = { aufrufe: [] };
  c.from = (t) => ({ select: (sp) => ({ eq: (col, key) => ({ maybeSingle: async () => {
    c.aufrufe.push(`${t}(${sp}).${col}=${key}`);
    if (t !== "app_state") return { data: null, error: { message: "nein" } };
    const d = kv[key]; return d === "fehler" ? { data: null, error: { message: "nein" } } : { data: d === undefined ? null : { value: d }, error: null };
  } }) }) });
  c.rpc = async (name) => { c.aufrufe.push(`rpc:${name}`); const d = rpc[name]; return d === "fehler" ? { data: null, error: { message: "nein" } } : { data: d ?? null, error: null }; };
  return c;
}
const QUELLEN = { kv: { "state:fuhrpark": FUHRPARK, "state:unterkunft": UNTERKUNFT }, rpc: { waechter_uhr_stand: UHR } };

const FAELLE = {
  R15: { key: V2_FAHRZEUG_WEG_ECHT, lesen: fahrzeugWegEchtLesen, titel: "R15 · Fahrzeug weg",
    MUSS: [/Zuordnungen ab 19\.12\.2026: 2 ungültig \(Fahrzeug entfernt oder gesperrt\) · 3 bleiben gültig/,
      /Zuordnung Dora Test \(21\.12\.2026–22\.12\.2026\): das Fahrzeug ist nicht mehr in der Liste\. Abhängige Zuordnung ungültig/,
      /B-JS 202 · Zuordnung Cem Probe \(20\.12\.2026–24\.12\.2026\): TÜV bis 21\.12\.2026, danach darf es nicht fahren/],
    NICHT: [/Anna Muster \(/, /Emil Alt/],
    FEHLT: [{}, { kv: { "state:fuhrpark": "fehler" } }, { kv: { "state:fuhrpark": "{kaputt" } }, { kv: { "state:fuhrpark": [] } }],
    fehltText: /Fahrzeuge: nicht gelesen/ },
  R16: { key: V2_EINHEIT_DOPPELT_ECHT, lesen: einheitDoppeltEchtLesen, titel: "R16 · gleiche Einheit",
    MUSS: [/Fahrzeuge: 1 Doppelbelegung\(en\) · Betten: 1 Doppelbelegung\(en\)/,
      /B-JS 101: zwei Zuordnungen am selben Fahrzeug 22\.12\.2026–23\.12\.2026 \(Anna Muster · Ben Beispiel\)\. Nur eine kann gelten/,
      /Pension Linde · Bett B1: zwei Belegungen 21\.12\.2026–22\.12\.2026 \(Anna Muster · Fritz Neu\)\. Nur eine kann gelten/],
    NICHT: [/Emil Alt/],
    FEHLT: [{}, { kv: { "state:fuhrpark": "fehler", "state:unterkunft": "fehler" } }],
    fehltText: /Fahrzeuge und Unterkünfte: nicht gelesen/ },
  R17: { key: V2_TEIL_DOSSIER_ECHT, lesen: teilDossierEchtLesen, titel: "R17 · Teil-Dossier",
    MUSS: [/Fahrzeug und Bett 19\.12\.2026–25\.12\.2026: 1 vollständig · 3 Teil-Dossier\(s\) · 1 doppelte Miete\(n\)/,
      /Cem Probe: Fahrzeug B-JS 202 gehalten 20\.12\.2026–24\.12\.2026, kein Bett belegt\. Teil-Dossier: das Fahrzeug bleibt, das Bett ist offen \(Bettbedarf: nicht gelesen\)/,
      /Anna Muster: zwei Fahrzeuge zugleich 20\.12\.2026–21\.12\.2026 \(B-JS 101 · B-JS 303\): doppelte Miete/],
    NICHT: [/Anna Muster: Fahrzeug/, /Emil Alt/],
    FEHLT: [{}, { kv: { "state:fuhrpark": FUHRPARK } }, { kv: { "state:unterkunft": UNTERKUNFT } }, { kv: { "state:fuhrpark": "fehler", "state:unterkunft": UNTERKUNFT } }],
    fehltText: /Fahrzeug und Bett: nicht gelesen/ },
  R35: { key: V2_SERVER_UHR_ECHT, lesen: serverUhrEchtLesen, titel: "R35 · Server-Kontrollen",
    MUSS: [/Serverseitige Kontrollen: laufen weiter, auch ohne Browser \(letzter Takt vor 3 Min\., letzter Lauf vor 4 Min\.\)/,
      /2 Familie\(n\) serverseitig: Unterkunftsbedarf, Mahnung fehlender Tankbelege/, /Doppelte Meldung nach Wiederverbindung: nicht gemessen/],
    NICHT: [/unterbrochen/],
    FEHLT: [{}, { rpc: { waechter_uhr_stand: "fehler" } }, { rpc: { waechter_uhr_stand: { kaputt: 1 } } }],
    fehltText: /Serverseitige Kontrollen: nicht gelesen/ },
};
const AN = (key) => ({ [key]: "an", [ECHT]: "an" });
async function szene(fall, quellen, { k = AN(fall.key), profil = "chefin" } = {}) {
  alsProfil(profil); schalterLeserSetzen(() => k);
  const c = client(quellen);
  const r = await fall.lesen(c, { profil, jetzt: JETZT });
  const html = renderToStaticMarkup(h(Repli22Echt, { r, titel: fall.titel }));
  return { r, c, html, text: text(html) };
}
const fehlt = (fall, t) => fall.MUSS.filter((m) => !m.test(t)).map(String);
const VERBOTEN = /€|Krankheit|Vertretung|Musterstadt|Hauptstr|12345/;

describe("I166 · porte A61", () => {
  it("faul est une fonction ; écran monté non vide", async () => {
    expect(A61.faul).toBe("function"); expect(faulImTor()).toBe("function");
    expect((await szene(FAELLE.R16, QUELLEN)).text.length).toBeGreaterThan(100);
  });
});

for (const [nr, fall] of Object.entries(FAELLE)) {
  describe(`I166 · ${nr} sur les vraies sources`, () => {
    it("ECHT : la vraie valeur à l'écran, 0 marque de Kopie, ni €, ni motif, ni ville", async () => {
      const s = await szene(fall, QUELLEN);
      expect(fehlt(fall, s.text), s.text).toEqual([]);
      for (const n of fall.NICHT) expect(s.text).not.toMatch(n);
      expect(kopieMarken(s.html)).toEqual([]);
      expect(s.text).not.toMatch(VERBOTEN);
      expect(s.c.aufrufe.every((a) => a.startsWith("app_state(value).key=state:") || a === "rpc:waechter_uhr_stand"), s.c.aufrufe.join()).toBe(true);
    });
    it("FEHLT : source absente, illisible, JSON cassé ou vide → « nicht gelesen », 0 [data-v2-kopie], aucune valeur inventée", async () => {
      for (const q of fall.FEHLT) {
        const s = await szene(fall, q);
        expect(s.text, JSON.stringify(q)).toMatch(fall.fehltText);
        expect(s.html.includes("data-v2-kopie")).toBe(false);
        expect(s.html).toContain("data-v2-nicht-gelesen");
        expect(fehlt(fall, s.text).length).toBe(fall.MUSS.length);
      }
    });
    it("KOPIE forcée (echte_daten absente) → rien lu, rien rendu : le contrôle est ROUGE", async () => {
      const s = await szene(fall, QUELLEN, { k: { [fall.key]: "an" } });
      expect(s.r).toEqual({ aus: true }); expect(s.c.aufrufe).toEqual([]);
      expect(fehlt(fall, s.text).length).toBe(fall.MUSS.length);
    });
    it("AUS (clé absente, « aus », « AN », true) → client jamais appelé, rien rendu", async () => {
      for (const k of [{ [ECHT]: "an" }, { [ECHT]: "an", [fall.key]: "aus" }, { [ECHT]: "an", [fall.key]: "AN" }, { [ECHT]: "an", [fall.key]: true }]) {
        const s = await szene(fall, QUELLEN, { k });
        expect(s.r).toEqual({ aus: true }); expect(s.c.aufrufe).toEqual([]); expect(s.html).toBe("");
      }
    });
    it("MA (et profils sans droit) : rien lu, rien d'autrui, aucun €, aucun motif, aucune ville", async () => {
      for (const profil of ["mitarbeiter", "lohn", ""]) {
        const s = await szene(fall, QUELLEN, { profil });
        expect(s.c.aufrufe, profil).toEqual([]);
        expect(s.text, profil).toContain(KEIN_RECHT);
        expect(s.text, profil).not.toMatch(/Anna|Ben |Cem|Dora|Fritz|B-JS|Pension|Familie/);
        expect(s.text, profil).not.toMatch(VERBOTEN);
      }
    });
  });
}

describe("I166 · R35 : indisponibilité signalée", () => {
  it("Uhr aus → « nur, solange ein Browser offen ist » ; Takt vieux de 40 Min. → « unterbrochen » ; tous deux en Hinweis", async () => {
    const aus = await szene(FAELLE.R35, { rpc: { waechter_uhr_stand: { ...UHR, aktiv: false } } });
    expect(aus.text).toMatch(/Serverseitige Kontrollen: aus\. Sie laufen nur, solange ein Browser offen ist/);
    expect(aus.html).toContain('data-hinweis="KONTROLLEN_NUR_IM_BROWSER"');
    const alt = await szene(FAELLE.R35, { rpc: { waechter_uhr_stand: { ...UHR, letzter_tick_alter_s: 2400 } } });
    expect(alt.text).toMatch(/Serverseitige Kontrollen: unterbrochen \(letzter Takt vor 40 Min\., erwartet alle 5 Min\.\)/);
    expect(alt.html).toContain('data-hinweis="KONTROLLEN_UNTERBROCHEN"');
    expect(alt.text).not.toMatch(/laufen weiter/);
  });
});

describe("I166 · personne n'importe ; graphe d'import sans paie", () => {
  it("aucun fichier de l'app n'importe les lecteurs ni l'écran (app identique à l'octet)", () => {
    let roh = ""; try { roh = execFileSync("git", ["grep", "--untracked", "-lE", "(from|import\\()\\s*[\"'][^\"']*repli22/", "--", "src", ":!*__tests__*", ":!*lohn*", ...PAIE_AUSSCHLUSS,
      ":(exclude,icase,glob)**/lohn*", ":(exclude,icase,glob)**/*lohn*", ":(exclude,icase,glob)**/*lohn*/**", ":(exclude)src/modules/lohn", ":!src/lib/woche.js"], { encoding: "utf8" }); } catch (e) { if (e.status !== 1) throw e; }   // git grep : 1 = aucun fichier trouvé ; n°66 (C3 NP-1220) : + pathspec 12:06Z complète (personne n'importe)
    const importeure = roh.trim() ? roh.trim().split("\n").sort() : [];
    expect(importeure.every((f) => /\/repli22\//.test(f)), importeure.join()).toBe(true);
  });
  it("graphe d'import des quatre lecteurs et de l'écran : aucun fichier de paie atteint (jamais ouvert)", () => {
    const wurzel = process.cwd(), gesehen = new Set(), lohn = [];
    const loesen = (von, spec) => {
      const b = path.resolve(path.dirname(von), spec);
      for (const k of [b, `${b}.js`, `${b}.jsx`, path.join(b, "index.js")]) if (fs.existsSync(k) && fs.statSync(k).isFile()) return k;
      return null;
    };
    const gehen = (f) => {
      const rel = path.relative(wurzel, f).split(path.sep).join("/");
      if (gesehen.has(rel)) return;
      gesehen.add(rel);
      if (LOHN.test(rel) || PAIE_NAME.test(rel)) { lohn.push(rel); return; }   // le nom AVANT la lecture : un fichier de paie n'est jamais ouvert
      if (!/\.(m?js|jsx)$/.test(f)) return;
      for (const m of fs.readFileSync(f, "utf8").matchAll(/(?:^|\n)\s*(?:import|export)[^"'\n;]*?from\s*["']([^"']+)["']|import\(\s*["']([^"']+)["']\s*\)/g)) {
        const spec = m[1] || m[2];
        if (!spec || !spec.startsWith(".")) continue;
        const z = loesen(f, spec); if (z) gehen(z);
      }
    };
    for (const f of ["fahrzeugWegEcht.js", "einheitDoppeltEcht.js", "teilDossierEcht.js", "serverUhrEcht.js"]) gehen(path.join(wurzel, "src/modules/v2/gedaechtnis/lesen/repli22", f));
    gehen(path.join(wurzel, "src/modules/v2/ansicht/repli22/Repli22Echt.jsx"));
    expect(gesehen.size).toBeGreaterThan(6);
    expect(lohn).toEqual([]);
  });
});
