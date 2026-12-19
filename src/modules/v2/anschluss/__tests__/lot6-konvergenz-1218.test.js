// V2-RACCORD LOT 6 (plan 1217) — 16.1–16.2, 16.7 : écrans, Mein Zwilling (Terrain compris), Josan lisent UN calcul.
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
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
  const PAIE_NAME = /(^|\/)lohn[^/]*$|(^|\/)lohnsaetze[^/]*$|(^|\/)src\/modules\/lohn(\/|$)|(^|\/)src\/lib\/lohn|(^|\/)(AbwesenheitenView\.jsx|woche\.js|vertretungQuelle\.js|lohnPruefung\.js|maLohnSicht\.js)$/i;
  const paie = (p) => PAIE_NAME.test(p) || /(^|\/)lohn/i.test(p);
  const dateien = (d) => readdirSync(d).flatMap((n) => { const p = join(d, n); if (paie(p)) return []; return statSync(p).isDirectory() ? (n === "__tests__" || n === "node_modules" ? [] : dateien(p)) : /\.(jsx?|mjs)$/.test(n) ? [p] : []; });
  // Exceptions NOMMÉES : un lecteur pur qui importe une aide pure de v2 sans lire le modèle V2 (même liste que zeit.test V2_HOSTS).
  //  · planspiel1215/lesen/quartiere.js → v2/kern/zeit.js : berlinTeile seul (jour et heure de Berlin) ; aucun modèle V2 lu.
  const PUR_NAMENTLICH = Object.freeze({ "/modules/planspiel1215/lesen/quartiere.js": "kern", "/modules/bestaetigung/repository.js": "kern" });   // I161b (19.12) : repository.js DÉPOSE « porte de confirmation chargée » dans kern/appTor.js (porte sans import, aucune lecture de V2)
  it("hors de v2/, le modèle V2 n'est lu QUE par anschluss ou les écrans v2/ansicht", () => {
    const fremd = dateien(R).filter((f) => !f.includes("/modules/v2/"))
      .flatMap((f) => (readFileSync(f, "utf8").match(/from\s+"[^"]*\/v2\/[a-z]+\//g) || []).map((m) => `${f.slice(R.length)} ${m}`))
      .filter((m) => !/\/v2\/(anschluss|ansicht)\//.test(m))
      .filter((m) => !Object.entries(PUR_NAMENTLICH).some(([datei, ziel]) => m.startsWith(`${datei} `) && m.endsWith(`/v2/${ziel}/`)));
    expect(fremd).toEqual([]);
    // l'exception reste étroite : quartiere.js n'importe de v2 que kern/zeit.js
    expect(readFileSync(join(R, "modules/planspiel1215/lesen/quartiere.js"), "utf8").match(/from\s+"[^"]*\/v2\/[^"]*"/g)).toEqual(['from "../../v2/kern/zeit.js"']);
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
