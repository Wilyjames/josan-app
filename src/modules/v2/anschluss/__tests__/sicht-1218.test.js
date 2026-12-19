// ============================================================
//  V2-RACCORD LOT 4e — LE FILTRE DE DROITS DES ÉCRANS V2 (ÉTUDE-V2-1 E1-278, E1-054, E1-377 ; ÉTUDE-V2-2).
//  Un cas par profil (Mitarbeiter, Teamleiter, Einsatzleiter, Verwaltung, Lohn, GF, Statistiker) : ce qu'il voit et ce
//  qu'il ne voit pas, sur la semaine réelle inventée (_echtWelt.js) par les MÊMES fonctions que les écrans, Josan et
//  Meine Signale. Les droits : la table standard du code (rechteKatalog.js) posée dans rechteSpeicher, l'acteur dans
//  akteurKarte — les portes de l'app. Même règle que le Verlauf : verlauf_domaene_recht (migration 20261029180400).
// ============================================================
import { describe, it, expect, beforeEach, afterAll, vi } from "vitest";
import fs, { readdirSync, statSync } from "node:fs";   // fs.readFileSync : espionnable (contre-épreuve PAIE)
import { PAIE_NAME } from "../../../../../docs/ablaeufe-1216/dissection/d2-alt-spuren.mjs";   // PAIE (COORD 19.12) : la liste complète + tout chemin contenant « lohn » (casse ignorée : LohnAusgleichHinweis.jsx), AVANT toute lecture
const readFileSync = (...a) => fs.readFileSync(...a);
import { join, resolve, basename } from "node:path";
import { echtStand } from "./_echtWelt.js";
import { alsProfil, rechteLeeren, standardZeilen } from "./_rechte.js";
import { reinheit } from "../../kern/__tests__/reinheit.js";
import {
  VERLAUF_RECHT, leserAus, aktuellerLeser, textFuer, verdiktFuerLeser, verdikteSicht, planSicht, doppeltSicht, vergleichSicht,
  kriseSicht, lageSicht, quellenSicht, signalZeileSicht, KEIN_RECHT, RECHTE_NICHT_GELESEN, LAUF_LESER, AUSGAENGE,
} from "../sicht.js";
import { echteVerdikte, echterPlan, echteDoppelbelegungen, echterVergleich, echteKrise, _laufLeeren } from "../echt.js";
import { v2Lage } from "../lage.js";
import { v2Antworten } from "../assistent.js";
import { v2MeineSignale } from "../signaleTor.js";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { appStandMelden, _appStandLeeren } from "../appStand.js";
import { EchtWochenplan, EchtDossier, EchtVergleich, EchtKrise } from "../EchtAnsicht.jsx";

const ANSCHLUSS = resolve(__dirname, "..");
const SRC = resolve(__dirname, "../../../..");
// PAIE : RECETTE (PAIE_NAME importée de C + « lohn » insensible à la casse, AVANT toute lecture) ; migrations : tout nom contenant « lohn ».
const istPaieMigration = (f) => /lohn/i.test(f);
const istPaie = (p) => { const r = (p.startsWith("/") ? `src/${p.slice(SRC.length + 1)}` : p).split("\\").join("/"); return /lohn/i.test(r) || PAIE_NAME.test(r) || PAIE_NAME.test(`${r}/`); };
const HEUTE = "2026-12-16";
const STAND = echtStand();
const NAMEN = STAND.sd.mitarbeiter.flatMap((m) => [m.name, m.kuerzel]);
const welt = (leser) => ({ data: { weeks: STAND.weeks, stammdaten: STAND.sd }, verfuegbarkeit: STAND.verf, antraege: STAND.antraege, qualis: STAND.qualis, jetzt: Date.UTC(2026, 11, 16, 8), leser });

beforeEach(() => { _laufLeeren(); });
afterAll(() => rechteLeeren());

// Un verdict d'écran qui porte tout ce qu'un profil ne doit pas toujours voir.
const PROBE = Object.freeze({
  id: "v2-probe", kurz: "v2·prob", zustand: "nicht_moeglich", baustelle: "Nord", engagementId: "E1", segment: null, tag: "Di 15.12., 06–14 Uhr", team: "Team SIPO",
  gruende: [
    "MA-05 steht im Plan auf SIPO, ist aber nicht mehr zulässig (laut Personalakte für SIPO nicht einsetzbar, in diesem Zeitraum nicht einsetzbar). Der Posten wurde neu geprüft.",
    "MA-07: Krankmeldung bis Freitag",
    "MA-08 im Urlaub",
    "Stundenlohn 14,50 € je Std.",
    "SIPO fehlt (8 Std. betroffen).",
  ],
  fehlend: ["1 × SIPO"], quellen: { Wochenplan: "gelesen", Lohnsätze: "gelesen" }, zeile: "nicht möglich", betrag: 1234, stundensatz: 14.5,
});
const GRUND0 = {
  akte: "MA-05 steht im Plan auf SIPO, ist aber nicht mehr zulässig (laut Personalakte für SIPO nicht einsetzbar, in diesem Zeitraum nicht einsetzbar). Der Posten wurde neu geprüft.",
  abwesend: "MA-05 steht im Plan auf SIPO, ist aber nicht mehr zulässig (nicht einsetzbar, in diesem Zeitraum nicht einsetzbar). Der Posten wurde neu geprüft.",
  keins: "MA-05 steht im Plan auf SIPO, ist aber nicht mehr zulässig (nicht einsetzbar, nicht einsetzbar). Der Posten wurde neu geprüft.",
};

// Ce que chaque profil peut, d'après la table standard (mêmes domaines que le Verlauf).
const FAELLE = [
  { profil: "mitarbeiter", plan: false, antraege: false, akte: false },
  { profil: "teamleiter", plan: true, antraege: true, akte: false },
  { profil: "einsatzleiter", plan: true, antraege: true, akte: false },
  { profil: "verwaltung", plan: true, antraege: true, akte: true },
  { profil: "lohn", plan: true, antraege: true, akte: true },
  { profil: "chefin", plan: true, antraege: true, akte: true },
  { profil: "statistiker", plan: true, antraege: false, akte: false },
];

describe("① la règle est celle du Verlauf, sur des lecteurs sans paie", () => {
  it("chaque ligne recopiée existe dans verlauf_domaene_recht (20261029180400), et rien n'y manque pour ces domaines", () => {
    const sql = readFileSync(resolve(SRC, "../supabase/migrations/20261029180400_r35_verlauf_je_domaene.sql"), "utf8");
    const paare = [...sql.matchAll(/\('([a-z_]+)', '([a-z_.]+)'\)/g)].map((m) => `${m[1]}|${m[2]}`);
    const kopie = Object.entries(VERLAUF_RECHT).flatMap(([d, l]) => l.map((r) => `${d}|${r}`));
    for (const p of kopie) expect(paare).toContain(p);
    for (const d of Object.keys(VERLAUF_RECHT)) expect(kopie.filter((p) => p.startsWith(`${d}|`)).sort()).toEqual([...new Set(paare.filter((p) => p.startsWith(`${d}|`)))].sort());
    // seule cette migration écrit la table
    const schreiber = readdirSync(resolve(SRC, "../supabase/migrations")).filter((f) => !istPaieMigration(f)).filter((f) => /insert into public\.verlauf_domaene_recht/i.test(readFileSync(resolve(SRC, "../supabase/migrations", f), "utf8")));
    expect(schreiber).toEqual(["20261029180400_r35_verlauf_je_domaene.sql"]);
  });
  it("sicht.js ne tire ni la paie ni un écran : deux feuilles de lib (acteur, table des droits)", () => {
    const d = reinheit(resolve(ANSCHLUSS, "sicht.js")).dateien.map((x) => x.slice(SRC.length + 1)).sort();
    expect(d).toEqual(["lib/akteurKarte.js", "lib/rechteModulKarte.js", "lib/rechteSpeicher.js", "lib/schalterKarte.js", "modules/v2/anschluss/sicht.js"]);   // + schalterKarte (feuille sans import) : clé fix:v2_geld_sicht_1218   // QUELLEN 19.12 (anschluss-lesen 16.7, COORD) : la suppléance A56 n°29 passe par la PORTE vertretungPorteSetzen (vertretungSicht1219 s'y pose, chargé par src/supabase.js) — sicht.js n'atteint plus ni vertretungSicht1219, ni kern/appTor (le client), ni propagation/sichtbarkeit
    // DOSSIER (19.12) : + lib/rollenRecht1219.js (fix:rollen_recht_1219, b2872c8f52, par propagation/sichtbarkeit.js) — une feuille :
    // elle n'importe que rechteSpeicher.js et schalterKarte.js, déjà dans la liste ; aucune paie
    expect(readFileSync(resolve(SRC, "lib/rollenRecht1219.js"), "utf8").match(/from\s+"[^"]+"/g)).toEqual(['from "./rechteSpeicher.js"', 'from "./schalterKarte.js"']);
  });
  it("sans profil, ou table des droits pas lue : rien n'est ouvert (jamais le standard du code)", () => {
    rechteLeeren();
    expect(aktuellerLeser()).toMatchObject({ profil: null, gelesen: false });
    expect(Object.values(aktuellerLeser().darf).some(Boolean)).toBe(false);
    alsProfil("chefin", []);   // table vide = pas de table
    expect(aktuellerLeser().gelesen).toBe(false);
    expect(Object.values(aktuellerLeser().darf).some(Boolean)).toBe(false);
    expect(lageSicht(v2Lage(STAND, { heute: HEUTE }), aktuellerLeser())).toMatchObject({ verweigert: true, text: RECHTE_NICHT_GELESEN, verdikte: [] });
    akteurOhneTabelle();
  });
  it("un droit retiré à un profil dans la table (sans ligne) le retire aussi ici", () => {
    alsProfil("teamleiter", standardZeilen().filter((z) => !(z.rolle === "teamleiter" && z.permission === "ansicht.plan")));
    expect(aktuellerLeser().darf.plan).toBe(false);
  });
});
function akteurOhneTabelle() { rechteLeeren(); }

describe("② un cas par profil : ce qu'il voit, ce qu'il ne voit pas", () => {
  for (const f of FAELLE) {
    it(`${f.profil} : plan ${f.plan ? "oui" : "non"} · Abwesenheit ${f.antraege ? "ob (nie warum)" : "nein"} · Personalakte ${f.akte ? "ja" : "nein"} · nie Lohn, nie Grund`, () => {
      alsProfil(f.profil);
      const L = aktuellerLeser();
      expect(L).toMatchObject({ profil: f.profil, gelesen: true });
      expect(L.darf.plan).toBe(f.plan);
      expect(L.darf.antraege).toBe(f.antraege);
      expect(L.darf.verwaltung || L.darf.personalakte).toBe(f.akte);

      // le verdict sonde
      const v = verdiktFuerLeser(PROBE, L);
      if (!f.plan) { expect(v).toBeNull(); } else {
        expect(v.id).toBe(PROBE.id);   // même id que partout
        expect(v.gruende).toEqual([f.akte ? GRUND0.akte : f.antraege ? GRUND0.abwesend : GRUND0.keins, "SIPO fehlt (8 Std. betroffen)."]);
        expect(JSON.stringify(v)).not.toMatch(/Krank|Urlaub|Stundenlohn|€|14,50|1234/);
        expect(v).not.toHaveProperty("betrag");
        expect(v).not.toHaveProperty("stundensatz");
        expect(v.quellen).toEqual({ Wochenplan: "gelesen" });
      }

      // la semaine réelle, par les fonctions des écrans
      const roh = { verdikte: echteVerdikte(STAND, { heute: HEUTE }), plan: echterPlan(STAND, { heute: HEUTE }), doppelt: echteDoppelbelegungen(STAND, { heute: HEUTE }),
        vergleich: echterVergleich(STAND, { heute: HEUTE }), krise: echteKrise(STAND, { heute: HEUTE }), lage: v2Lage(STAND, { heute: HEUTE }) };
      const sicht = { verdikte: verdikteSicht(roh.verdikte, L), plan: planSicht(roh.plan, L), doppelt: doppeltSicht(roh.doppelt, L),
        vergleich: vergleichSicht(roh.vergleich, L), krise: kriseSicht(roh.krise, L), lage: lageSicht(roh.lage, L), quellen: quellenSicht(roh.plan.quellen, L) };
      const josan = v2Antworten({ text: "Welche Schichten sind diese Woche nicht möglich?" }, welt(L));
      const alles = JSON.stringify({ sicht, josan });
      expect(alles).not.toMatch(/Krank|Urlaub|Lohn|Gehalt|€/);
      if (!f.plan) {
        for (const k of ["plan", "doppelt", "vergleich", "krise", "lage"]) expect(sicht[k]).toMatchObject({ verweigert: true, text: KEIN_RECHT });
        expect(sicht.verdikte).toEqual([]);
        expect(sicht.quellen).toEqual({});
        expect(sicht.plan.zeilen).toEqual([]);
        expect(sicht.doppelt.faelle).toEqual([]);
        expect(sicht.vergleich.varianten).toEqual([]);
        expect(sicht.krise.ereignisse).toEqual([]);
        for (const n of NAMEN) expect(alles).not.toContain(n);   // ni personne, ni lieu, ni chiffre
        for (const b of new Set(roh.verdikte.map((x) => x.baustelle))) expect(alles).not.toContain(`"${b}"`);
        expect(josan).toMatchObject({ gemessen: false, kopf: KEIN_RECHT, zeilen: [], verweigert: true });
      } else {
        // le droit plan : tout le plan, mêmes ids, mêmes états ; personnes nommées (comme au Wochenplan)
        expect(sicht.verdikte.map((x) => [x.id, x.zustand])).toEqual(roh.verdikte.map((x) => [x.id, x.zustand]));
        expect(sicht.lage.verdikte.map((x) => x.id)).toEqual(roh.lage.verdikte.map((x) => x.id));
        expect(sicht.plan.zeilen.map((z) => z.posten)).toEqual(roh.plan.zeilen.map((z) => z.posten));
        expect(sicht.doppelt.faelle.map((x) => x.person)).toEqual(roh.doppelt.faelle.map((x) => x.person));
        expect(sicht.vergleich.varianten.map((x) => x.verdikte.map((y) => y.id))).toEqual(roh.vergleich.varianten.map((x) => x.verdikte.map((y) => y.id)));
        expect(sicht.krise.ereignisse.length).toBe(roh.krise.ereignisse.length);
        expect(sicht.quellen).toEqual(roh.plan.quellen);
        expect(josan.gemessen).toBe(true);
        expect(josan.kopf).toBe(v2Antworten({ text: "Welche Schichten sind diese Woche nicht möglich?" }, welt(leserAus({ profil: "chefin" }))).kopf);
      }
    });
  }
});

describe("③ Meine Signale et le texte", () => {
  const zeile = { typ: "v2:s1", signalName: "Schicht ohne Besetzung · Nord · Di 15.12., 06–14 Uhr", kanal: "still", ablauf: null, v2: true, funktion: "ohne Ton · du handelst · bis Di 15.12., 6 Uhr" };
  it("adressé à un profil sans droit plan : le signal reste, sans lieu ; avec le droit : le lieu", () => {
    alsProfil("mitarbeiter");
    expect(signalZeileSicht(zeile, aktuellerLeser()).signalName).toBe("Schicht ohne Besetzung");
    alsProfil("einsatzleiter");
    expect(signalZeileSicht(zeile, aktuellerLeser()).signalName).toBe(zeile.signalName);
  });
  it("la porte de Meine Signale filtre (le profil de la porte, la table de l'app) ; clé AUS : []", () => {
    alsProfil("einsatzleiter");
    const an = v2MeineSignale("einsatzleiter", { an: () => true, stand: () => STAND, jetzt: () => Math.floor(Date.UTC(2026, 11, 14, 6) / 60000) });
    const ma = v2MeineSignale("einsatzleiter", { an: () => true, stand: () => STAND, jetzt: () => Math.floor(Date.UTC(2026, 11, 14, 6) / 60000), leser: leserAus({ profil: "mitarbeiter" }) });
    expect(ma.length).toBe(an.length);
    for (const z of ma) expect(z.signalName).not.toContain(" · ");
    expect(v2MeineSignale("einsatzleiter", { an: () => false, stand: () => STAND })).toEqual([]);
  });
  it("jamais, pour personne : motif d'absence, montant de paie ; un hôpital reste un lieu", () => {
    alsProfil("chefin");
    const L = aktuellerLeser();
    for (const s of ["arbeitsunfähig bis 18.12.", "Attest liegt vor", "Elternzeit", "Lohnabrechnung offen", "12 € Zuschlag", "Gehalt", "erkrankt"]) expect(textFuer(s, L)).toBeNull();
    expect(textFuer("Krankenhaus Nord · SIPO fehlt", L)).toBe("Krankenhaus Nord · SIPO fehlt");
    expect(textFuer("Kosten: nicht gemessen", L)).toBe("Kosten: nicht gemessen");
  });
});

describe("④ une seule porte : nul ne lit le calcul sans le filtre", () => {
  const dateien = (d) => readdirSync(d).flatMap((n) => { const p = join(d, n); if (istPaie(p)) return [];   /* PAIE : exclu par son NOM, AVANT stat et lecture */ if (statSync(p).isDirectory()) return n === "__tests__" || n === "node_modules" ? [] : dateien(p); return /\.(m?js|jsx)$/.test(n) ? [p] : []; });
  const alle = dateien(SRC);
  it("PAIE : le parcours de src/ n'ouvre aucun fichier de paie (fs espionné, même lecture que les tests de ④)", () => {
    const spion = vi.spyOn(fs, "readFileSync");
    let gelesen;
    try {
      alle.filter((p) => /from\s+"[^"]*anschluss/.test(readFileSync(p, "utf8")));
      gelesen = spion.mock.calls.map(([f]) => `src/${String(f).slice(SRC.length + 1)}`);
    } finally { spion.mockRestore(); }
    expect(gelesen.length).toBeGreaterThan(100);
    expect(gelesen.filter((f) => PAIE_NAME.test(f) || /lohn/i.test(f))).toEqual([]);
    for (const f of ["src/lib/woche.js", "src/modules/abwesenheit/components/AbwesenheitenView.jsx", "src/modules/tagesbericht/vertretungQuelle.js", "src/modules/zeitbefund/maLohnSicht.js", "src/components/LohnAusgleichHinweis.jsx", "src/__tests__/app-audit-lohn-1128/x.test.js"]) expect(istPaie(f), f).toBe(true);
  });
  it("les lecteurs de echt.js / lage.js sont la liste LAUF_LESER (anschluss), aucun autre", () => {
    const leser = alle.filter((p) => /from\s+"[^"]*(anschluss\/|\.\/)(echt|lage)\.js"/.test(readFileSync(p, "utf8")) && p.startsWith(ANSCHLUSS));
    // dehors : ni echt.js / lage.js, ni la porte index.js qui les ré-exporte
    // DOSSIER (19.12) : un lecteur HORS anschluss n'est admis que nommé dans LAUF_LESER par son chemin relatif à anschluss/ (« ../… »)
    const benannt = new Set(LAUF_LESER.filter((n) => n.startsWith("../")).map((n) => resolve(ANSCHLUSS, n)));
    const draussen = alle.filter((p) => !p.startsWith(ANSCHLUSS) && /from\s+"[^"]*anschluss(\/(echt|lage|index)\.js)?"/.test(readFileSync(p, "utf8")));
    expect(draussen.filter((p) => !benannt.has(p))).toEqual([]);
    expect([...benannt].filter((p) => !draussen.includes(p))).toEqual([]);   // aucun nom périmé : chaque « ../ » nommé lit vraiment
    expect(leser.map((p) => basename(p)).sort()).toEqual([...LAUF_LESER].filter((n) => n !== "echt.js" && !n.startsWith("../")).sort());
  });
  it("chaque sortie vers un humain (écrans, Josan, Meine Signale) importe le filtre", () => {
    for (const n of AUSGAENGE) expect(readFileSync(join(ANSCHLUSS, n), "utf8")).toMatch(/from "\.\/sicht\.js"/);
  });
});

describe("⑤ à l'écran (clé AN) : le même filtre, rendu", () => {
  it("Mitarbeiter : chaque vue réelle dit le refus, sans personne, sans lieu ; Einsatzleiter : le plan", () => {
    schalterLeserSetzen(() => ({ "concept:v2_echte_daten_1217": "an" }));
    try {
      appStandMelden(STAND, { an: () => true });
      const vues = [EchtWochenplan, EchtDossier, EchtVergleich, EchtKrise];
      alsProfil("mitarbeiter");
      for (const V of vues) {
        const html = renderToStaticMarkup(h(V, null));
        expect(html).toContain(KEIN_RECHT);
        for (const n of NAMEN) expect(html).not.toContain(n);
        for (const b of new Set(echteVerdikte(STAND, { heute: HEUTE }).map((x) => x.baustelle))) expect(html).not.toContain(b);
      }
      rechteLeeren();
      expect(renderToStaticMarkup(h(EchtWochenplan, null))).toContain(RECHTE_NICHT_GELESEN);
      alsProfil("einsatzleiter");
      const plan = renderToStaticMarkup(h(EchtWochenplan, null));
      expect(plan).not.toContain(KEIN_RECHT);
      expect(plan).toContain("data-tabelle=\"wochenplan-v2-echt\"");
    } finally { schalterLeserSetzen(null); _appStandLeeren(); }
  });
});

describe("PAIE (COORD 08:00Z) : les deux parcours de ce banc n'ouvrent aucun fichier de paie", () => {
  it("PAIE_NAME = celle de C (concordance) ; le parcours de src et la liste des migrations écartent la paie par le NOM ; contre-épreuve sur les noms", () => {
    expect(readFileSync(resolve(SRC, "../docs/ablaeufe-1216/dissection/d2-alt-spuren.mjs"), "utf8")).toContain(`export const PAIE_NAME = ${PAIE_NAME.toString()};`);
    // noms seulement (readdir, jamais readFile) : la paie existe bien dans src et dans les migrations…
    const namen = (d) => readdirSync(d).flatMap((n) => { const p = join(d, n); return statSync(p).isDirectory() ? (n === "node_modules" ? [] : namen(p)) : [p]; });
    expect(namen(SRC).filter(istPaie).length).toBeGreaterThan(5);
    expect(readdirSync(resolve(SRC, "../supabase/migrations")).filter(istPaieMigration).length).toBeGreaterThan(5);
    // …et le filtre de ce banc l'écarte avant toute lecture
    const dateien = (d) => readdirSync(d).flatMap((n) => { const p = join(d, n); if (statSync(p).isDirectory()) return n === "__tests__" || n === "node_modules" ? [] : dateien(p); return /\.(m?js|jsx)$/.test(n) && !istPaie(p) ? [p] : []; });
    expect(dateien(SRC).filter(istPaie)).toEqual([]);
    expect(dateien(SRC).some((p) => /(^|\/)lohn[^/]*$/.test(p.slice(SRC.length)))).toBe(false);
  });
});
