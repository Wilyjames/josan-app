// V2 · C2-EINSTELLEN-B (lot 23, compte 2) · §2bis « tout eingestellt » sur propagation, dossier, ausfuehrung, zeit.
// Chaque valeur par défaut est sourcée ; un réglage donné par l'appelant n'est jamais remplacé (même sortie qu'avant) ;
// les moteurs aktiviert ne changent pas : aucun fichier hors de la V2 n'importe les voreinstellung (clé AUS = app identique).
import { describe, it, expect, vi } from "vitest";
import fs, { readdirSync, statSync } from "node:fs";   // fs.readFileSync : espionnable (contre-épreuve PAIE)
import { PAIE_NAME } from "../../../../docs/ablaeufe-1216/dissection/d2-alt-spuren.mjs";   // PAIE (COORD 19.12) : la liste complète + tout chemin contenant « lohn » (casse ignorée : LohnAusgleichHinweis.jsx), AVANT toute lecture
const readFileSync = (...a) => fs.readFileSync(...a);
import { join, relative } from "node:path";
import { reinheit } from "../kern/__tests__/reinheit.js";
import { berlinMinuten } from "../kern/zeit.js";
import { ereignisNormalisieren } from "../propagation/ereignisse.js";
import { dossiersBilden } from "../propagation/dossier.js";
import { signaleBilden } from "../propagation/benachrichtigung.js";
import { EREIGNIS_SIGNAL, MANUELL, standardFrist, ereignisseEingestellt } from "../propagation/voreinstellung.js";
import { dossierOeffnen, varianteHinzufuegen, waehlen, pruefungSetzen } from "../dossier/entscheidung.js";
import { VOREINSTELLUNG as DV, waehlenEingestellt, pruefungSetzenEingestellt } from "../dossier/voreinstellung.js";
import { torPruefen, autopilotLage, AUTOPILOT_DOMAENEN } from "../ausfuehrung/tore.js";
import { stufenEingestellt, autopilotLageEingestellt, torPruefenEingestellt } from "../ausfuehrung/voreinstellung.js";
import { naechsteWoche } from "../zeit/zeitachse.js";
import { naechsteWocheEingestellt, VOREINSTELLUNG as ZV } from "../zeit/voreinstellung.js";
import { EREIGNISSE } from "../propagation/ereignisse.js";
import { signalVon } from "../../signale1216/signalPlan.js";

const T0 = berlinMinuten("2026-12-14", "06:00");
const DATEIEN = ["propagation", "dossier", "ausfuehrung", "zeit"].map((m) => `src/modules/v2/${m}/voreinstellung.js`);
const WURZEL = new URL("../../../../", import.meta.url).pathname;
const istPaie = (p) => { const r = (p.startsWith("/") ? relative(WURZEL, p) : p).split("\\").join("/"); return /lohn/i.test(r) || PAIE_NAME.test(r) || PAIE_NAME.test(`${r}/`); };

describe("concept 12.1 / 12.3 · propagation : délai par défaut de chaque événement (signalPlan)", () => {
  it("chaque événement V2 est classé : signal avec frist, manuel (Projekte/Geld) ou sans défaut — aucun oublié", () => {
    for (const e of EREIGNISSE) expect(e.id in EREIGNIS_SIGNAL || MANUELL.includes(e.id)).toBe(true);
  });
  it("Panne → fuhrpark, 4 Std. ; Notfall → 1 Std. ; LN abgelehnt → 2 Werktage (laissés au système des signaux)", () => {
    expect(standardFrist("panne")).toMatchObject({ typ: "fz_panne", an: ["fuhrpark"], std: 4, minuten: 240 });
    expect(standardFrist("terrain_alarm")).toMatchObject({ typ: "ma_notfall", minuten: 60 });
    expect(standardFrist("ln_abgelehnt")).toMatchObject({ typ: "ln_klaerung", wt: 2, minuten: null, text: "Frist 2 Werktage (RP), gezählt vom Signalsystem" });
    expect(standardFrist("aufnahme")).toBeNull();
  });
  it("Projekte/Geld : aucun délai posé (manuell, auf Wunsch des Chefs)", () => {
    for (const id of MANUELL) expect(standardFrist(id)).toMatchObject({ minuten: null, text: "Lohn/Projekte: manuell, auf Wunsch des Chefs" });
    const [e] = ereignisseEingestellt([{ typ: "rechnung", objektRef: "p1", zeit: T0 }]);
    expect(e.frist).toBeNull();
    expect(e.voreingestellt).toEqual([]);
  });
  it("frist = zeit + délai ; une frist donnée par l'appelant reste la sienne ; sans zeit rien n'est inventé", () => {
    const [a, b, c] = ereignisseEingestellt([
      { typ: "panne", objektRef: "fz1", zeit: T0 },
      { typ: "panne", objektRef: "fz2", zeit: T0, frist: T0 + 30 },
      { typ: "panne", objektRef: "fz3" },
    ]);
    expect([a.frist, a.voreingestellt]).toEqual([T0 + 240, ["frist"]]);
    expect([b.frist, b.voreingestellt, b.fristQuelle]).toEqual([T0 + 30, [], "Aufrufer"]);
    expect([c.frist, c.voreingestellt]).toEqual([null, []]);
  });
  it("avec le délai par défaut, l'escalade à la GF part à l'échéance ; sans, jamais (comportement d'avant)", () => {
    const roh = [{ typ: "panne", objektRef: "fz1", zeit: T0, engagementIds: ["e1"] }];
    const avant = signaleBilden(dossiersBilden({ ereignisse: roh }).dossiers, { jetzt: T0 + 300 });
    const apres = signaleBilden(dossiersBilden({ ereignisse: ereignisseEingestellt(roh) }).dossiers, { jetzt: T0 + 300 });
    expect(avant.every((s) => s.eskalation === null)).toBe(true);
    const fuhrpark = apres.find((s) => s.an.profil === "fuhrpark");
    expect(fuhrpark.eskalation).toMatchObject({ an: { profil: "chefin" }, ab: T0 + 240 });
  });
  it("même sortie qu'avant : un événement déjà normalisé avec frist passe à l'identique dans dossiersBilden", () => {
    const roh = [{ typ: "panne", objektRef: "fz1", zeit: T0, frist: T0 + 99, engagementIds: ["e1"] }];
    const strip = (r) => r.dossiers.map((d) => ({ ...d, ursachen: d.ursachen.map((u) => ({ ...u })) }));
    expect(strip(dossiersBilden({ ereignisse: ereignisseEingestellt(roh) }))).toEqual(strip(dossiersBilden({ ereignisse: roh.map(ereignisNormalisieren) })));
  });
});

describe("concept 14.1 / 14.6 · dossier : délai d'opposition 24 Std. et horizon de contrôle 24 Std.", () => {
  const basis = () => varianteHinzufuegen(dossierOeffnen({ mandat: { objekt: "KW51", verantwortlich: "einsatzleiter" }, ausgang: { stichtag: T0 } }), { name: "A" });
  it("valeurs et sources", () => {
    expect(DV.widerspruchMinuten.wert).toBe(1440);
    expect(DV.pruefHorizont).toMatchObject({ wert: "24h", minuten: 1440 });
  });
  it("waehlen : défaut jetzt + 24 Std. ; donné → identique à waehlen ; sans jetzt → null, rien d'inventé", () => {
    const d = basis(), vid = d.varianten[0].id;
    const r = waehlenEingestellt(d, { varianteId: vid, autor: "einsatzleiter" }, { jetzt: T0 });
    expect(r.dossier.wahl.widerspruchBis).toBe(T0 + 1440);
    expect(r.voreingestellt).toEqual(["widerspruchBis"]);
    const g = waehlenEingestellt(d, { varianteId: vid, autor: "x", widerspruchBis: T0 + 5 }, { jetzt: T0 });
    const { voreingestellt, ...ohne } = g;
    expect(voreingestellt).toEqual([]);
    expect(ohne).toEqual(waehlen(d, { varianteId: vid, autor: "x", widerspruchBis: T0 + 5 }));
    expect(waehlenEingestellt(d, { varianteId: vid, autor: "x" }).dossier.wahl.widerspruchBis).toBeNull();
  });
  it("kostenGrenze : aucun défaut (Geld bleibt beim Menschen)", () => {
    const d = basis();
    expect(waehlenEingestellt(d, { varianteId: d.varianten[0].id, autor: "x" }, { jetzt: T0 }).dossier.wahl.kostenGrenze).toBeNull();
  });
  it("pruefungSetzen : horizon 24 Std. par défaut ; donné → identique", () => {
    const d = basis();
    const r = pruefungSetzenEingestellt(d, { erwartet: "Posten besetzt" }, { jetzt: T0 });
    expect(r.dossier.pruefung.horizont).toEqual({ key: "24h", minuten: 1440, bis: T0 + 1440 });
    expect(r.voreingestellt).toEqual(["horizont"]);
    expect(pruefungSetzenEingestellt(d, { horizont: "7t" }).dossier).toEqual(pruefungSetzen(d, { horizont: "7t" }));
  });
});

describe("concept 14.6 · ausführung : niveau par défaut 2, jamais plus d'autonomie", () => {
  const karte = { "concept:v2_ausfuehrung_1216": "an", "zwilling:autopilot_1214": "an", "autopilot:verw_1214": "an" };
  const op = { geste: "dokument_anfordern" };
  it("niveaux non lus → 2 pour chaque domaine ; niveaux lus gardés", () => {
    expect(Object.values(stufenEingestellt(null))).toEqual(AUTOPILOT_DOMAENEN.map(() => 2));
    expect(stufenEingestellt({ verw: 4 }).verw).toBe(4);
  });
  it("non lu : même mode qu'avant (vorschlag), la raison dit « Stufe 2 »", () => {
    const vorher = torPruefen(op, { karte }, { recht: true });
    const r = torPruefenEingestellt(op, { karte }, { recht: true });
    expect(vorher.modus).toBe("vorschlag");
    expect(r).toMatchObject({ modus: "vorschlag", grund: "Stufe 2: Josan schlägt vor.", stufe: 2, voreingestellt: ["stufen"] });
  });
  it("même sortie qu'avant quand les niveaux sont lus ; paie toujours verboten", () => {
    const lage = { karte, stufen: { verw: 4 }, jetzt: T0 };
    const { voreingestellt, ...ohne } = torPruefenEingestellt(op, lage, { recht: true });
    expect(voreingestellt).toEqual([]);
    expect(ohne).toEqual(torPruefen(op, { ...lage, stufen: stufenEingestellt(lage.stufen) }, { recht: true }));
    expect(ohne.modus).toBe(torPruefen(op, lage, { recht: true }).modus);
    expect(torPruefenEingestellt({ geste: "lohn_export" }, { karte }, { recht: true }).modus).toBe("verboten");
    expect(autopilotLageEingestellt({ karte }).stufe("verw")).toBe(2);
    expect(autopilotLage({ karte }).stufe("verw")).toBeNull();
  });
});

describe("concept 13.6 · zeit : service responsable de la semaine illisible", () => {
  it("défaut : Einsatzleitung (profil einsatzleiter, signalPlan zuweisung_status)", () => {
    expect(ZV.zustaendig).toMatchObject({ wert: "einsatzleiter", text: "Einsatzleitung" });
    expect(signalVon(ZV.zustaendig.signal).an).toEqual([ZV.zustaendig.wert]);
    const r = naechsteWocheEingestellt({ stand: "nicht_veroeffentlicht" }, T0);
    expect(r.text.endsWith("zuständig: Einsatzleitung")).toBe(true);
    expect(r.voreingestellt).toEqual(["zustaendig"]);
  });
  it("donné → identique à naechsteWoche", () => {
    const o = { stand: "fehler", zustaendig: "Disposition" };
    const { voreingestellt, ...ohne } = naechsteWocheEingestellt(o, T0);
    expect(voreingestellt).toEqual([]);
    expect(ohne).toEqual(naechsteWoche(o, T0));
  });
});

describe("concept 16.6 · clé AUS = app identique : pureté et aucun import hors V2", () => {
  for (const f of DATEIEN) {
    it(`pur : ${f}`, () => {
      const r = reinheit(join(WURZEL, f));
      expect(r.verboten).toEqual([]);
      expect(r.dateien.map((x) => relative(WURZEL, x)).filter((x) => /lohn|AbwesenheitenView|(^|\/)woche\.js$|feiertag/i.test(x))).toEqual([]);
    });
  }
  it("aucun fichier hors de src/modules/v2 n'importe un voreinstellung de ce lot", () => {
    const SRC = join(WURZEL, "src");
    const alle = (d) => readdirSync(d).flatMap((n) => { const p = join(d, n); if (istPaie(p)) return [];   /* PAIE : exclu par son NOM, AVANT stat et lecture */ return statSync(p).isDirectory() ? (n === "node_modules" ? [] : alle(p)) : /\.(js|jsx)$/.test(n) ? [p] : []; });
    const spion = vi.spyOn(fs, "readFileSync");   // PAIE : contre-épreuve — le parcours n'ouvre AUCUN fichier de paie
    let treffer, gelesen;
    try {
      treffer = alle(SRC).filter((p) => !p.includes("/modules/v2/"))
        .filter((p) => /(propagation|dossier|ausfuehrung|zeit)\/voreinstellung/.test(readFileSync(p, "utf8")));
      gelesen = spion.mock.calls.map(([f]) => relative(WURZEL, String(f)).split("\\").join("/"));
    } finally { spion.mockRestore(); }
    expect(gelesen.length).toBeGreaterThan(100);
    expect(gelesen.filter((f) => PAIE_NAME.test(f) || /lohn/i.test(f))).toEqual([]);
    for (const f of ["src/lib/woche.js", "src/modules/abwesenheit/components/AbwesenheitenView.jsx", "src/modules/tagesbericht/vertretungQuelle.js", "src/modules/zeitbefund/maLohnSicht.js", "src/components/LohnAusgleichHinweis.jsx", "src/__tests__/app-audit-lohn-1128/x.test.js"]) expect(istPaie(f), f).toBe(true);
    expect(treffer).toEqual([]);
  });
});
