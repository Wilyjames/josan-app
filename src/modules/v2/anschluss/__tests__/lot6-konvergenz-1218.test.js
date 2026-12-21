// V2-RACCORD LOT 6 (plan 1217) — 16.1–16.2, 16.7 : écrans, Mein Zwilling (Terrain compris), Josan lisent UN calcul.
import { describe, it, expect, beforeEach, vi } from "vitest";
import fs, { readdirSync, statSync } from "node:fs";   // fs.readFileSync : espionnable (contre-épreuve PAIE)
import { PAIE_NAME } from "../../../../../docs/ablaeufe-1216/dissection/d2-alt-spuren.mjs";   // PAIE (COORD 19.12) : la liste complète, appliquée AVANT toute lecture
const readFileSync = (f, enc) => fs.readFileSync(f, enc);
import { join } from "node:path"; import { istPaie } from "../../../../../scripts/paie-garde.mjs";   // garde de paie (C 19.12, COORD) : union avec PAIE_NAME ci-dessous
import { echtStand } from "./_echtWelt.js";
import { lauf, _laufZaehler, _laufLeeren, echteVerdikte, echterPlan, echteDoppelbelegungen, echterVergleich, echteKrise } from "../echt.js";
import { v2Lage, fuerBaustelle, VERBRAUCHER } from "../lage.js";
import { v2Signale, meineV2Signale } from "../signale.js";
import { v2Antworten } from "../assistent.js";
import { ergebnisGilt } from "../neuberechnen.js";
import { alsProfil } from "./_rechte.js";
alsProfil("chefin");   // LOT 4e : les écrans, Josan et Meine Signale passent par le filtre de droits du profil courant (GF)

beforeEach(() => _laufLeeren());
const MITTWOCH_NEIN = () => { const s = echtStand(); for (const [id, t] of Object.entries(s.verf)) if (id !== "e04") t["2026-12-16"] = "nein"; return s; };
const HEUTE = "2026-12-15";
const JETZT = Math.floor(Date.parse("2026-12-15T11:00:00Z") / 60000);
const welt = (s) => ({ data: { weeks: s.weeks, stammdaten: s.sd }, verfuegbarkeit: s.verf, antraege: s.antraege, qualis: s.qualis, jetzt: new Date(JETZT * 60000) });

describe("① un seul calcul pour tous les consommateurs (16.4, 16.7)", () => {
  it("écrans + Meine Signale + Josan sur le même état et le même jour : UN calcul personal", () => {
    const s = MITTWOCH_NEIN();
    const o = { heute: HEUTE };
    echteVerdikte(s, o); echterPlan(s, o); echteDoppelbelegungen(s, o); echterVergleich(s, o); echteKrise(s, o);
    v2Signale(s, { jetzt: JETZT, heute: HEUTE });
    v2Antworten({ text: "verdikte" }, welt(s));
    v2Lage(s, o);
    expect(_laufZaehler()).toBe(1);
  });
  it("les MÊMES ids de verdict partout : Lage, Wochenplan, Vergleich P0, Josan", () => {
    const s = MITTWOCH_NEIN(), o = { heute: HEUTE };
    const ids = v2Lage(s, o).verdikte.map((v) => v.id);
    expect(ids).toHaveLength(5);
    expect(echteVerdikte(s, o).map((v) => v.id)).toEqual(ids);
    expect(echterPlan(s, o).zeilen.map((z) => z.verdikt.id).sort()).toEqual([...ids].sort());
    expect(echterVergleich(s, o).varianten[0].verdikte.map((v) => v.id).sort()).toEqual([...ids].sort());
    const a = v2Antworten({ text: "verdikte" }, welt(s));
    expect(a.lage.rechnungsId).toBe(v2Lage(s, o).kopf.rechnungsId);
  });
  it("Meine Signale : le dossier signalé est la Schicht « nicht möglich » de la Lage", () => {
    const s = MITTWOCH_NEIN();
    const lage = v2Lage(s, { heute: HEUTE });
    const nm = lage.verdikte.filter((v) => v.zustand === "nicht_moeglich").map((v) => v.engagementId);
    const { dossiers } = v2Signale(s, { jetzt: JETZT, heute: HEUTE });
    expect(dossiers.flatMap((d) => d.engagements.filter((e) => nm.includes(e)))).toEqual(nm);
    // Terrain (Mitarbeiter) : jamais visé, aucun nom
    expect(meineV2Signale(v2Signale(s, { jetzt: JETZT, heute: HEUTE }), "mitarbeiter")).toEqual([]);
  });
});

describe("② l'en-tête commun : date, fenêtre, sources manquantes, variante, identifiant de calcul", () => {
  it("kopf", () => {
    const k = v2Lage(MITTWOCH_NEIN(), { heute: HEUTE }).kopf;
    expect(k).toMatchObject({ datum: HEUTE, von: "2026-12-14", bis: "2026-12-20", variante: "P0" });
    expect(k.fehlend).toEqual(["Mitarbeiter-Dokumente", "Schulungen"]);   // LOT 4b : Qualifikationen/Abwesenheiten lues par les juges sans paie
    expect(k.rechnungsId).toMatch(/^rechnung-[0-9a-f]+$/);
    expect(Object.isFrozen(k)).toBe(true);
  });
  it("nouvelle version de l'état : nouveau calcul ; même contenu = même identifiant ; contenu changé : l'ancien résultat ne vaut plus", () => {
    const s1 = echtStand(), s2 = echtStand(), s3 = MITTWOCH_NEIN();
    const k1 = v2Lage(s1, { heute: HEUTE }).kopf, k2 = v2Lage(s2, { heute: HEUTE }).kopf;
    expect(_laufZaehler()).toBe(2);
    expect(k2.rechnungsId).toBe(k1.rechnungsId);
    const k3 = v2Lage(s3, { heute: HEUTE }).kopf;
    expect(k3.rechnungsId).not.toBe(k1.rechnungsId);
    expect(ergebnisGilt({ rechnungsId: k1.rechnungsId }, k3.basis)).toBe(false);
    expect(ergebnisGilt({ rechnungsId: k3.rechnungsId }, k3.basis)).toBe(true);
  });
  it("le cache est borné (4) : rien ne s'accumule", () => {
    const st = Array.from({ length: 6 }, () => echtStand());
    for (const s of st) lauf(s, { heute: HEUTE });
    expect(_laufZaehler()).toBe(6);
    lauf(st[5], { heute: HEUTE }); expect(_laufZaehler()).toBe(6);
    lauf(st[0], { heute: HEUTE }); expect(_laufZaehler()).toBe(7);
  });
});

describe("③ un filtre d'affichage ne libère rien (16.7)", () => {
  it("filtrer sur une Baustelle : kopf, summe et Doppelbelegungen inchangés", () => {
    const s = MITTWOCH_NEIN();
    const lage = v2Lage(s, { heute: HEUTE });
    const nord = fuerBaustelle(lage, "Nord");
    expect(nord.verdikte.every((v) => v.baustelle === "Nord")).toBe(true);
    expect(nord.verdikte.length).toBeLessThan(lage.verdikte.length);
    expect(nord.kopf).toBe(lage.kopf);
    expect(nord.summe).toEqual(lage.summe);
    expect(echteDoppelbelegungen(s, { heute: HEUTE }).faelle[0].baustellen).toEqual(["Nord", "Süd"]);   // MA-01 sur Süd reste compté
    expect(fuerBaustelle(lage, "")).toMatchObject({ gefiltert: false, verdikte: lage.verdikte });
  });
});

describe("④ registre des consommateurs et gardes", () => {
  const R = join(process.cwd(), "src");
  // PAIE (consigne COORD2, 19.12) : parcours de src → le nom de paie écarté AVANT toute lecture (PAIE_NAME /i || /(^|\/)lohn/i)
  const PAIE_NAME_I = /(^|\/)lohn[^/]*$|(^|\/)lohnsaetze[^/]*$|(^|\/)src\/modules\/lohn(\/|$)|(^|\/)src\/lib\/lohn|(^|\/)(AbwesenheitenView\.jsx|woche\.js|vertretungQuelle\.js|lohnPruefung\.js|maLohnSicht\.js)$/i;
  const paie = (p) => { const r = `src${p.slice(R.length)}`; return /^lohn/i.test(r.split("/").pop()) || PAIE_NAME.test(r) || PAIE_NAME.test(`${r}/`) || PAIE_NAME_I.test(p) || /(^|\/)lohn/i.test(p); };   // fusion prod (SELBST 19.12) : union des deux gardes, la plus stricte
  const dateien = (d) => readdirSync(d).flatMap((n) => { const p = join(d, n); if (paie(p) || istPaie(p)) return [];   /* PAIE : exclu par son NOM, AVANT stat et lecture */ return statSync(p).isDirectory() ? (n === "__tests__" || n === "node_modules" ? [] : dateien(p)) : /\.(jsx?|mjs)$/.test(n) ? [p] : []; });
  // Exceptions NOMMÉES : un lecteur pur qui importe une aide pure de v2 sans lire le modèle V2 (même liste que zeit.test V2_HOSTS).
  //  · planspiel1215/lesen/quartiere.js → v2/kern/zeit.js : berlinTeile seul (jour et heure de Berlin) ; aucun modèle V2 lu.
  //  · DOSSIER (19.12, grappe (d) RECETTE) : hooks/useC2Quellen.js → v2/kanal/ (F16 cc0e8ad3db, POSE-N fusion 25) : chatEreignis.js et
  //    einmal.js ne lisent que la carte des clés et kurzHash (pur) ; aucun modèle V2 lu (clé zwilling:chat_ereignis_1219 AUS : rien) ;
  //  · planspiel1215/host/innenMotor.jsx → v2/quellen/ (PLANSPIEL MONTAGES a90346db20, fusion 47) : le tampon « Stand · Quelle »
  //    (stempel.js : zeit/zeitachse quelleBewerten, kern, anschluss/quellenZeit) ; aucun calcul lu (concept:v2_quellen_1218 AUS : null).
  //  · bestaetigung/hooks.js → v2/quellen/bestaetigungVersion.js (QUELLEN A15, #107) : module PUR, AUCUN import ; il lit le statut de
  //    semaine déjà calculé par l'hôte ; la clé est lue côté hôte (lib/schalterKarte, fix:bestaetigung_version_1219 AUS : rien déposé).
  const DEPOSANTS = Object.freeze(["/supabase.js", "/components/FaulerBildschirm.jsx", "/lib/rechte.js", "/lib/fixProfileSicht1216.js", "/lib/vernetzung/ausfuehren.js"]);   // A61 : déposants de kern/appTor.js
  const PUR_NAMENTLICH = Object.freeze({ "/modules/planspiel1215/lesen/quartiere.js": "kern", "/modules/schale/erstesBild.js": "zeit", "/modules/assistent/wissen/useWissenQuellen.js": "gedaechtnis", "/modules/zwillingRegler/ablaeufeNeu/dossier.js": "bildschirme", "/modules/zwillingRegler/q2rest/prognoseBasen.js": "bildschirme", "/modules/zwillingRegler/q6/q6Korrelation.js": "kern", "/hooks/useC2Quellen.js": "kanal", "/modules/planspiel1215/host/innenMotor.jsx": "quellen", "/modules/bestaetigung/hooks.js": "quellen", "/modules/bestaetigung/repository.js": "kern", "/supabase.js": "kern", "/components/FaulerBildschirm.jsx": "kern", "/lib/rechte.js": "kern", "/lib/fixProfileSicht1216.js": "kern" });   // + A61 #121 / A61 (2) (QUELLEN 19.12, patch compte 2 rouges-tete/01 + P) — comme zeit.test : l'app DÉPOSE dans la porte kern/appTor.js (aucun import dans la porte), elle ne lit rien de la V2 ; étroit : une seule ligne v2 par fichier, vérifiée plus bas ; CORRIGÉ-BANC inter-lots train 6 : /modules/schale/erstesBild.js → v2/zeit/ (F10 6441f08add, concept:v2_erstes_bild_1219, AUS : ARBITRAGE.erstesBild lu dans le glossaire, aucun modèle V2 lu) ; CORRIGÉ-BANC inter-lots train 6 (2) : /modules/assistent/wissen/useWissenQuellen.js → v2/gedaechtnis/ (b960372cd1, concept:v2_assistent_dossier_1220, AUS) ; /modules/zwillingRegler/ablaeufeNeu/dossier.js → v2/bildschirme/ (3a505e149c, concept:v2_ablaeufe_dossier_1220, AUS) ; /modules/zwillingRegler/q2rest/prognoseBasen.js → v2/bildschirme/ (c0370a7d03, concept:v2_prognose_ist_1220, AUS)
  it("hors de v2/, le modèle V2 n'est lu QUE par anschluss ou les écrans v2/ansicht", () => {
    const spion = vi.spyOn(fs, "readFileSync");   // PAIE : contre-épreuve — le parcours de src/ n'ouvre AUCUN fichier de paie
    let roh, gelesen;
    try {
      roh = dateien(R).filter((f) => !f.includes("/modules/v2/"))
        .flatMap((f) => (readFileSync(f, "utf8").match(/from\s+"[^"]*\/v2\/[a-z]+\//g) || []).map((m) => `${f.slice(R.length)} ${m}`));
      gelesen = spion.mock.calls.map(([f]) => `src${String(f).slice(R.length)}`);
    } finally { spion.mockRestore(); }
    expect(gelesen.length).toBeGreaterThan(100);
    expect(gelesen.filter((f) => PAIE_NAME.test(f) || /(^|\/)lohn/i.test(f))).toEqual([]);
    for (const f of ["src/lib/woche.js", "src/a/AbwesenheitenView.jsx", "src/a/vertretungQuelle.js", "src/a/maLohnSicht.js", "src/lib/lohnPruefung.js", "src/modules/lohn/a.js", "src/x/lohnsaetze.js"]) expect(PAIE_NAME.test(f), f).toBe(true);
    const fremd = roh
      .filter((m) => !/\/v2\/(anschluss|ansicht)\//.test(m))
      .filter((m) => !Object.entries(PUR_NAMENTLICH).some(([datei, ziel]) => m.startsWith(`${datei} `) && m.endsWith(`/v2/${ziel}/`)))
      .filter((m) => !(DEPOSANTS.includes(m.split(" ")[0]) && m.endsWith("/v2/kern/")));
    expect(fremd).toEqual([]);
    // A61 (DOSSIER, 19.12) : les DÉPOSANTS de la porte commune kern/appTor.js — ils n'importent de v2 QUE `{ appTorSetzen }` de
    // kern/appTor.js (aucun modèle V2 lu : ils déposent, la V2 lit). Exception étroite, fichier par fichier.
    for (const d of DEPOSANTS) {
      const v2 = readFileSync(join(R, d.slice(1)), "utf8").match(/import\s*\{[^}]*\}\s*from\s+"[^"]*\/v2\/[^"]*"|import\(\s*"[^"]*\/v2\/[^"]*"/g) || [];
      expect(v2.map((m) => m.replace(/\s+/g, " ").replace(/"[^"]*\/v2\//, '"v2/')), d).toEqual(['import { appTorSetzen } from "v2/kern/appTor.js"', ...(d === "/supabase.js" ? ['import("v2/anschluss/vertretungSicht1219.js"'] : [])]);   // QUELLEN 19.12 (COORD, porte Vertretung) : supabase.js charge AUSSI, en import() dynamique, le lecteur de la suppléance qui se pose dans la porte de sicht.js — rien d'autre
    }
    // l'exception reste étroite : quartiere.js n'importe de v2 que kern/zeit.js
    expect(readFileSync(join(R, "modules/planspiel1215/lesen/quartiere.js"), "utf8").match(/from\s+"[^"]*\/v2\/[^"]*"/g)).toEqual(['from "../../v2/kern/zeit.js"']);
    for (const [f, z] of [["supabase.js", "./modules/v2/kern/appTor.js"], ["components/FaulerBildschirm.jsx", "../modules/v2/kern/appTor.js"], ["lib/rechte.js", "../modules/v2/kern/appTor.js"], ["lib/fixProfileSicht1216.js", "../modules/v2/kern/appTor.js"]]) expect(readFileSync(join(R, f), "utf8").match(/from\s+"[^"]*\/v2\/[^"]*"/g), f).toEqual([`from "${z}"`]); expect(readFileSync(join(R, "modules/v2/kern/appTor.js"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "")).not.toMatch(/^\s*import\b|\bfrom\s+"|\bimport\s*\(|\brequire\s*\(/m);   // A61 #121 / A61 (2) : la porte, et seulement elle ; la porte n'importe rien (ni paie ni modèle V2) · DOSSIER (19.12) : les exceptions restent étroites, fichier par fichier
    expect(readFileSync(join(R, "hooks/useC2Quellen.js"), "utf8").match(/from\s+"[^"]*\/v2\/[^"]*"/g)).toEqual(['from "../modules/v2/ansicht/kanal/chatHost.js"']);   // V2 F16 (comme zeit.test) : par le relais ansicht/kanal/chatHost.js, seul importeur de kanal/chatEreignis.js et kanal/einmal.js — une seule ligne v2
    expect(readFileSync(join(R, "modules/planspiel1215/host/innenMotor.jsx"), "utf8").match(/from\s+"[^"]*\/v2\/[^"]*"/g)).toEqual(['from "../../v2/quellen/stempel.js"', 'from "../../v2/quellen/QuellStempel.jsx"']);
    expect(readFileSync(join(R, "modules/bestaetigung/hooks.js"), "utf8").match(/from\s+"[^"]*\/v2\/[^"]*"/g)).toEqual(['from "../v2/quellen/bestaetigungVersion.js"']);
    const bvCode = readFileSync(join(R, "modules/v2/quellen/bestaetigungVersion.js"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
    expect(bvCode).not.toMatch(/^\s*import\b|\bfrom\s+"|\bimport\s*\(|\brequire\s*\(/m);   // aucun import : il ne lit rien
    expect(bvCode).not.toMatch(/anschluss\/(echt|lage|index)\.js|szenario\/|ziel\/|personal\//);   // (un commentaire cite personal/lesen, pas le code)
    for (const f of ["kanal/chatEreignis.js", "kanal/einmal.js", "quellen/stempel.js", "quellen/QuellStempel.jsx"]) expect(readFileSync(join(R, "modules/v2", f), "utf8"), f).not.toMatch(/anschluss\/(echt|lage|index)\.js|szenario\/|ziel\/|personal\//);
  });
  it("chaque consommateur du registre a sa porte réellement branchée", () => {
    expect(VERBRAUCHER.map((v) => v.id)).toEqual(["bildschirme", "mein_zwilling", "josan", "selbst"]);
    expect(readFileSync(join(R, "modules/signale1216/anbindung.js"), "utf8")).toMatch(/v2MeineSignale\(profil\)/);
    expect(readFileSync(join(R, "lib/assistent/wissen/stellen.js"), "utf8")).toMatch(/v2DomaeneDazu\(/);
    expect(readFileSync(join(R, "modules/v2/ansicht/planHost.jsx"), "utf8")).toMatch(/appStandMelden\(p\)/);
    for (const f of ["signale.js", "assistent.js", "lage.js"]) expect(readFileSync(join(R, "modules/v2/anschluss", f), "utf8")).not.toMatch(/personalPruefen\(/);
  });
  it("lage.js est pur : ni horloge ni réseau", () => {
    expect(readFileSync(join(R, "modules/v2/anschluss/lage.js"), "utf8")).not.toMatch(/Date\.now|new Date\(|fetch\(|supabase/);
  });
});
