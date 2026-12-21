// V2 · R-C vague 2 — LE BANC DE RECETTE COMMUN. Rejoue sur les vrais moteurs V2 les cas dont R-C est responsable
// (et ceux de propagation/droits), puis dresse l'état de TOUS les cas du concept (§3.3, §3.4, §18.1–18.5).
// Données fictives (sites A/B/C, personnes P-…, profils). À lancer en TZ=UTC ET TZ=Europe/Berlin.
import { describe, it, expect, afterAll, vi } from "vitest";
import fs, { existsSync, readdirSync, readFileSync } from "node:fs";   // fs.readFileSync : espionnable (contre-épreuve PAIE)
import { PAIE_NAME } from "../../../../../docs/ablaeufe-1216/dissection/d2-alt-spuren.mjs";   // PAIE (COORD 19.12 06:55) : la liste complète, appliquée AVANT toute lecture
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { ALLE, FAELLE, SECHS_VERSUCHE, HISTORISCH, LIEFERUNG, stand, lieferNachweis } from "../katalog.js";
import { fahrzeugePruefen, bettenPruefen, materialPruefen, bueroPruefen, v2RessourcenAn } from "../../ressourcen/index.js";
import { berlinMinuten, aufenthaltNaechte, tagSegment } from "../../kern/index.js";
import {
  dossiersBilden, ereignisseAusVerdikten, signaleBilden, meinZwillingStand,
  verdiktFuer, fuerKanal, zugriff, aggregat, auditEintrag, v2PropagationAn,
} from "../../propagation/index.js";

const WURZEL = join(dirname(fileURLToPath(import.meta.url)), "../../../../..");
const vorhanden = (p) => existsSync(join(WURZEL, p));
const AUSGEFUEHRT = new Set();
const fall = (id, name, fn) => it(`${id} · ${name}`, () => { fn(); AUSGEFUEHRT.add(id); });

const NACHT = { von: berlinMinuten("2026-12-14", "22:00"), bis: berlinMinuten("2026-12-15", "06:00") };
const fz = (id, eig = {}) => ({ typ: "fahrzeug", id, verfuegbar: [{ von: 0, bis: 9e12 }], eigenschaften: { kennzeichen: id, status: "verfuegbar", sitze: 2, ...eig } });
const fahrer = (id, fs = "gueltig") => [{ personId: id, fuehrerschein: fs }];
const Q = { fuehrerscheine: "gelesen" };
const haus = (belegungen, plaetze = 1) => [{ id: "H1", name: "Haus 1", baustelle: "A", plaetze, status: "Aktiv", belegungen }];
const funk = (imLager, jeBaustelle = {}) => [{ id: "F", name: "Funkgerät", imLager, jeBaustelle }];


// A61 (QUELLEN, 19.12) · R33 : les modules de l'app qui se DÉPOSENT dans la porte V2 (kern/appTor.js, aucun import, aucun calcul).
// Exception NOMMÉE, chemins exacts ; leur SEUL import V2 doit être exactement « { appTorSetzen } » de kern/appTor.js (même règle que
// DEPOSANTS de lot6-konvergenz, DOSSIER). Clés AUS : le dépôt écrit une entrée dans un objet que personne ne lit → aucun geste V2.
const R33_DEPOSANTS = ["src/supabase.js", "src/components/FaulerBildschirm.jsx", "src/lib/rechte.js", "src/lib/fixProfileSicht1216.js", "src/lib/vernetzung/ausfuehren.js"];   // ausfuehren.js : DOSSIER (#218, vernetzungGesten)
const r33NurTor = (t, zeilen) => { const z = zeilen(t); const alle = t.match(/from\s+["'][^"']*\/v2\/[^"']*["']/g) || [];
  return z.length === 1 && alle.length === 1 && /^import\s*\{\s*appTorSetzen\s*\}\s*from\s+["'](\.\/|(\.\.\/)+)modules\/v2\/kern\/appTor\.js["']$/.test(z[0]); };
const r33Deposant = (p) => R33_DEPOSANTS.some((d) => p === join(WURZEL, d)) &&
  r33NurTor(readFileSync(p, "utf8"), (t) => t.match(/import\s*\{[^}]*\}\s*from\s+["'][^"']*\/v2\/[^"']*["']/g) || []);

describe("§3.3 · essais du lot R-C rejoués", () => {
  fall("E3", "une nuit réservée ne valide pas le séjour", () => {
    const v = bettenPruefen({ bedarfe: [{ engagementId: "A", baustelle: "A", anreise: "2026-12-14", abreise: "2026-12-19", personen: ["P1", "P2", "P3", "P4"].map((personId) => ({ personId })) }],
      unterkuenfte: haus([{ id: "b", maId: "P1", von: "2026-12-14", bis: "2026-12-14" }], 1) }).verdikte[0];
    expect(v.personenNaechte).toMatchObject({ soll: 20, nachgewiesen: 1, offen: 19 });
    expect(v.zustand).toBe("zu_bestaetigen");
  });
  fall("E6", "deux lignes, un stock", () => {
    const v = materialPruefen({ bedarfe: [{ engagementId: "A", baustelle: "A", segment: NACHT, posten: [{ name: "Funkgerät", menge: 2 }, { name: "Funkgerät", menge: 2 }] }], artikel: funk(2) }).verdikte[0];
    expect(v.fehlend[0].anzahl).toBe(2);
    expect(v.gruende.map((g) => g.code)).toContain("MAT_DOPPELT");
  });
});

describe("§3.4 · essai historique rejoué", () => {
  fall("H2", "90 nuits demandées : toutes vérifiées, aucune coupe à 62", () => {
    const anreise = "2027-01-04", abreise = "2027-04-04";
    expect(aufenthaltNaechte(anreise, abreise)).toHaveLength(90);
    const v = bettenPruefen({ bedarfe: [{ engagementId: "A", baustelle: "A", anreise, abreise, personen: [{ personId: "P1" }] }], unterkuenfte: haus([], 0) }).verdikte[0];
    expect(v.naechte).toHaveLength(90);
    expect(v.personenNaechte).toMatchObject({ soll: 90, nachgewiesen: 0, fehlt: 90 });
    expect(JSON.stringify(v)).not.toMatch(/€|euro|preis/i);   // R07 : aucun prix dans l'app → aucun montant inventé
  });
});

describe("§18.1 · ressources", () => {
  fall("R02", "ordre inversé, même résultat (véhicules)", () => {
    const b = [{ engagementId: "A", baustelle: "A", segment: NACHT, personen: 2, fahrer: fahrer("P1"), geschuetzt: true },
      { engagementId: "B", baustelle: "B", segment: NACHT, personen: 2, fahrer: fahrer("P2") }];
    const r1 = fahrzeugePruefen({ bedarfe: b, fahrzeuge: [fz("V1"), fz("V2", { status: "werkstatt" })], quellen: Q }).verdikte.map((v) => [v.engagementId, v.zustand]).sort();
    const r2 = fahrzeugePruefen({ bedarfe: [...b].reverse(), fahrzeuge: [fz("V2", { status: "werkstatt" }), fz("V1")], quellen: Q }).verdikte.map((v) => [v.engagementId, v.zustand]).sort();
    expect(r2).toEqual(r1);
    expect(r1).toEqual([["A", "bereit"], ["B", "nicht_moeglich"]]);
  });
  fall("R06", "4 × 5 nuits, 1 prouvée", () => {
    const v = bettenPruefen({ bedarfe: [{ engagementId: "A", baustelle: "A", anreise: "2026-12-14", abreise: "2026-12-19", personen: ["P1", "P2", "P3", "P4"].map((personId) => ({ personId })) }],
      unterkuenfte: haus([{ id: "b", maId: "P1", von: "2026-12-14", bis: "2026-12-14" }]) }).verdikte[0];
    expect(v.personenNaechte.offen).toBe(19);
  });
  fall("R07", "90 nuits pour une personne : période entière calculée, pas de prix inventé", () => {
    const v = bettenPruefen({ bedarfe: [{ engagementId: "A", baustelle: "A", anreise: "2027-01-04", abreise: "2027-04-04", personen: [{ personId: "P1" }] }],
      unterkuenfte: haus([{ id: "b", maId: "P1", von: "2027-01-04", bis: "2027-04-03" }]) }).verdikte[0];
    expect(v.zustand).toBe("bereit");
    expect(v.personenNaechte.nachgewiesen).toBe(90);
  });
  fall("R08", "même véhicule / même article sur deux sites : usage simultané refusé", () => {
    const fzR = fahrzeugePruefen({ bedarfe: [{ engagementId: "A", baustelle: "A", segment: NACHT, personen: 2, fahrer: fahrer("P1") },
      { engagementId: "B", baustelle: "B", segment: NACHT, personen: 2, fahrer: fahrer("P2") }], fahrzeuge: [fz("V1")], quellen: Q });
    expect(fzR.zuteilungen).toHaveLength(1);
    const mat = materialPruefen({ bedarfe: [{ engagementId: "A", baustelle: "A", segment: NACHT, posten: [{ name: "Funkgerät", menge: 1 }] },
      { engagementId: "B", baustelle: "B", segment: NACHT, posten: [{ name: "Funkgerät", menge: 1 }] }], artikel: funk(1) });
    expect(mat.verdikte.map((v) => v.zustand).sort()).toEqual(["bereit", "nicht_moeglich"]);
  });
  fall("R09", "le conducteur quitte le groupe : tous les passagers concernés", () => {
    const v = fahrzeugePruefen({ bedarfe: [{ engagementId: "A", baustelle: "A", segment: NACHT, personen: 3, fahrer: fahrer("P1", "ungueltig") }], fahrzeuge: [fz("V1", { sitze: 5 })], quellen: Q }).verdikte[0];
    expect(v.zustand).toBe("nicht_moeglich");
    expect(v.betroffenePersonen).toBe(3);
    expect(ereignisseAusVerdikten([v]).map((e) => e.def)).toEqual(["fahrer_fehlt"]);
  });
});

describe("§18.2 · propagation", () => {
  fall("R22", "un incident → un dossier, notifications dédupliquées", () => {
    const e = { typ: "panne", objektRef: "fz|v1", engagementIds: ["A"], frist: NACHT.von };
    const { dossiers } = dossiersBilden({ ereignisse: [{ ...e, kanal: "formular" }, { ...e, kanal: "chat" }, { ...e, kanal: "kette" }],
      zuteilungen: [{ ressourceId: "V1", engagementId: "A" }, { ressourceId: "V1", engagementId: "B" }], ressourceVon: { "fz|v1": "V1" },
      segmenteJeEngagement: { A: [NACHT], B: [NACHT] } });
    expect(dossiers).toHaveLength(1);
    expect(dossiers[0].ursachen[0]).toMatchObject({ meldungen: 3, kanaele: ["formular", "chat", "kette"] });
    expect(dossiers[0].engagements).toEqual(["A", "B"]);
    expect(dossiers[0].minuten).toBe(480);   // A et B aux mêmes heures : union, jamais 960
    const s = signaleBilden(dossiers, { jetzt: NACHT.von - 600 });
    expect(new Set(s.map((x) => x.an.profil)).size).toBe(s.length);   // un signal par profil
  });
});

describe("§18.3 · expérience et droits", () => {
  const v = bueroPruefen({ funktionId: "fuhrpark", datum: "2026-12-15", plan: { funktionen: [{ funktion_id: "fuhrpark", zellen: { "2026-12-15": { art: "ungedeckt", konflikt: false, traeger: [] } } }], raenge: [], fenster: [{ profil_id: "prof-1", von: "2026-12-14", bis: "2026-12-16" }] } });
  fall("R26", "aucune tâche directe, surveillance ouverte : état précis", () => {
    const signale = [{ an: { profil: "fuhrpark" }, handeln: "einsatzleiter", zustand: "neu" }];
    expect(meinZwillingStand(signale, "fuhrpark").text).toBe("Keine eigene Aufgabe offen · 1 im Blick behalten");
    expect(meinZwillingStand([], "fuhrpark", { vollstaendigGelesen: false }).text).toBe("Noch nicht vollständig geprüft");
  });
  fall("R29", "absence d'un titulaire sans relais : tâche sans destinataire, motif jamais lu", () => {
    expect(v.zustand).toBe("nicht_moeglich");
    expect(v.abwesend).toEqual(["prof-1"]);
    expect(JSON.stringify(v)).not.toMatch(/krank|urlaub/i);
  });
  fall("R30", "délégation expirée : accès retiré, y compris par lien, export, assistant", () => {
    const deleg = { profil: "teamleiter", von: 0, bis: NACHT.von };
    expect(zugriff({ profil: "teamleiter", vertretung: deleg }, NACHT.von - 1).ok).toBe(true);
    const nachher = zugriff({ profil: "teamleiter", vertretung: deleg }, NACHT.von);
    expect(nachher).toEqual({ ok: false, weg: "vertretung_abgelaufen" });
    for (const k of ["ansicht", "export", "assistent"]) expect(fuerKanal(v, { profil: "teamleiter", zugriff: nachher }, {}, k)).toBe(null);
  });
  fall("R31", "motif d'absence demandé par l'assistant ou l'export : seule la conséquence", () => {
    const fake = { ...v, gruende: [...v.gruende, { code: "X", text: "krank gemeldet", quelle: "verwaltung" }] };
    const a = fuerKanal(fake, { profil: "fuhrpark" }, {}, "assistent");
    expect(JSON.stringify(a)).not.toMatch(/krank|prof-1/);
    expect(a.zustand).toBe("nicht_moeglich");
    expect(fuerKanal(fake, { profil: "chefin" }, { art: "krankmeldung" }, "export")).toBe(null);   // liste protégée : pas même l'existence
  });
  fall("R32", "variantes différant d'une donnée individuelle : aucun montant reconstituable", () => {
    expect(aggregat([3100, 2900], "chefin")).toEqual({ wert: null, text: "nicht freigegeben" });
    expect(aggregat([10, 20, 30], "chefin")).toEqual({ wert: 60, anzahl: 3 });
    expect(aggregat([10, 20, 30], "fuhrpark").wert).toBe(null);
    const a = auditEintrag({ profil: "chefin", verdiktId: v.id, geste: "export", jetzt: NACHT.von });
    expect(Object.keys(a)).toEqual(["wer", "was", "geste", "wann"]);
    expect(JSON.stringify(a)).not.toContain(v.id);
  });
  fall("R33", "clés AUS : aucun fichier de l'app n'importe la V2", () => {
    expect(v2RessourcenAn()).toBe(false);
    expect(v2PropagationAn()).toBe(false);
    const treffer = [];
    const lauf = (d) => { for (const e of readdirSync(d, { withFileTypes: true })) {
      const p = join(d, e.name), relp = p.slice(WURZEL.length + 1).split("\\").join("/");
      if (/^lohn/i.test(e.name) || PAIE_NAME.test(relp) || PAIE_NAME.test(`${relp}/`) || /(^|\/)lohn[^/]*$|(^|\/)lohnsaetze[^/]*$|(^|\/)src\/modules\/lohn(\/|$)|(^|\/)src\/lib\/lohn|(^|\/)(AbwesenheitenView\.jsx|woche\.js|vertretungQuelle\.js|lohnPruefung\.js|maLohnSicht\.js)$/i.test(p) || /(^|\/)lohn/i.test(p)) continue;   // PAIE : jamais ouvert (exclu AVANT toute lecture) — fusion prod : union des deux gardes (COORD2, 19.12)
      if (e.isDirectory()) { if (!["node_modules", "v2", "__tests__"].includes(e.name)) lauf(p); }
      else if (/\.(jsx?|mjs)$/.test(e.name) && /from\s+["'][^"']*\/v2\/(kern|ressourcen|propagation|recette)/.test(fs.readFileSync(p, "utf8"))) treffer.push(p);
    } };
    const spion = vi.spyOn(fs, "readFileSync");   // PAIE : contre-épreuve — le parcours n'ouvre AUCUN fichier de paie
    let gelesen;
    try { lauf(join(WURZEL, "src")); gelesen = spion.mock.calls.map(([f]) => String(f).slice(WURZEL.length + 1)); } finally { spion.mockRestore(); }
    expect(gelesen.length).toBeGreaterThan(100);
    expect(gelesen.filter((f) => PAIE_NAME.test(f) || /(^|\/)lohn/i.test(f))).toEqual([]);
    for (const f of ["src/lib/woche.js", "src/a/AbwesenheitenView.jsx", "src/a/vertretungQuelle.js", "src/a/maLohnSicht.js", "src/lib/lohnPruefung.js", "src/modules/lohn/a.js"]) expect(PAIE_NAME.test(f), f).toBe(true);
    // A61 (QUELLEN/DOSSIER, 19.12) : la PORTE kern/appTor.js (aucun import, 35 lignes) est remplie par l'app. Ces hôtes n'en
    //  importent QUE `appTorSetzen` (ils déposent ; seule la V2 lit) : liste EXACTE, mot pour mot — un hôte de plus, un autre
    //  symbole, un autre fichier de kern/ressourcen/propagation/recette → rouge (vérité établie par V2-RECETTE, COORD 05:52Z).
    const APP_TOR = ["src/components/FaulerBildschirm.jsx", "src/lib/fixProfileSicht1216.js", "src/lib/rechte.js", "src/lib/vernetzung/ausfuehren.js", "src/supabase.js"];
    const v2Von = (p) => (readFileSync(p, "utf8").match(/import\s*(?:\{[^}]*\}|[\w$*\s,]+)\s*from\s+["'][^"']*\/v2\/(?:kern|ressourcen|propagation|recette)[^"']*["']/g) || []).map((x) => x.replace(/\s+/g, " ").replace(/from "[^"]*\/v2\//, 'from "…/v2/'));
    const rel = (p) => p.slice(join(WURZEL, "src").length - "src".length);
    const torHost = (p) => APP_TOR.includes(rel(p)) && JSON.stringify(v2Von(p)) === JSON.stringify(['import { appTorSetzen } from "…/v2/kern/appTor.js"']);
    expect(readFileSync(join(WURZEL, "src/modules/v2/kern/appTor.js"), "utf8")).not.toMatch(/^\s*import\s|\bimport\s*\(|\brequire\(/m);   // la porte reste sans import
    const repoTor = (p) => p.endsWith("/modules/bestaetigung/repository.js") && JSON.stringify(readFileSync(p, "utf8").match(/from\s+["'][^"']*\/v2\/[^"']*["']/g)) === JSON.stringify(['from "../../modules/v2/kern/appTor.js"']);   // fusion prod : exception NOMMÉE I161b (= zeit V2_HOSTS, lot6 PUR_NAMENTLICH)
    expect(treffer.filter(torHost).map(rel).sort()).toEqual(APP_TOR);   // chaque hôte est là, et seulement par la porte
    expect(treffer.filter((p) => !torHost(p) && !repoTor(p) && !(/\/modules\/(planspiel1215\/lesen\/quartiere|zwillingRegler\/q6\/q6Korrelation)\.js$/.test(p) && JSON.stringify(readFileSync(p, "utf8").match(/from\s+["'][^"']*\/v2\/[^"']*["']/g)) === JSON.stringify(['from "../../v2/kern/zeit.js"'])))).toEqual([]);   // exception NOMMÉE (= zeit V2_HOSTS, lot6 PUR_NAMENTLICH) : quartiere.js (PLANSPIEL-2 E5) et q6Korrelation.js (K-Q6 f05f4bc6e68, isoWoche) n'importent de v2 que kern/zeit.js (pur) ; toute autre importation reste rouge
    expect(treffer.filter((p) => !r33Deposant(p)).filter((p) => !repoTor(p) && !(/\/modules\/(planspiel1215\/lesen\/quartiere|zwillingRegler\/q6\/q6Korrelation)\.js$/.test(p) && JSON.stringify(readFileSync(p, "utf8").match(/from\s+["'][^"']*\/v2\/[^"']*["']/g)) === JSON.stringify(['from "../../v2/kern/zeit.js"'])))).toEqual([]);   // exception NOMMÉE (= zeit V2_HOSTS, lot6 PUR_NAMENTLICH) : quartiere.js (PLANSPIEL-2 E5) et q6Korrelation.js (K-Q6 f05f4bc6e68, isoWoche) n'importent de v2 que kern/zeit.js (pur) ; toute autre importation reste rouge
  });
  it("R33 · témoin de l'exception DEPOSANTS (A61) : chemin exact ET seul import V2 = { appTorSetzen } de kern/appTor.js", () => {
    expect(R33_DEPOSANTS.map((d) => existsSync(join(WURZEL, d)))).toEqual(R33_DEPOSANTS.map(() => true));
    const zeilen = (t) => t.match(/import\s*\{[^}]*\}\s*from\s+["'][^"']*\/v2\/[^"']*["']/g) || [];
    expect(r33NurTor('import { appTorSetzen } from "../modules/v2/kern/appTor.js"; appTorSetzen({ x });', zeilen)).toBe(true);
    expect(r33NurTor('import { appTorSetzen } from "./modules/v2/kern/appTor.js";', zeilen)).toBe(true);   // forme de src/supabase.js
    expect(r33NurTor('import { appTorSetzen } from "/modules/v2/kern/appTor.js";', zeilen)).toBe(false);
    for (const falsch of ['import { appTorTeil } from "../modules/v2/kern/appTor.js";', 'import { appTorSetzen, appTorTeil } from "../modules/v2/kern/appTor.js";',
      'import { appTorSetzen } from "../modules/v2/kern/appTor.js"; import { berlinTeile } from "../modules/v2/kern/zeit.js";', 'import { appTorSetzen } from "../modules/v2/kern/appTorX.js";'])
      expect(r33NurTor(falsch, zeilen), falsch).toBe(false);
    expect(r33Deposant(join(WURZEL, "src/lib/rechteNeu.js"))).toBe(false);   // autre chemin : jamais exempté, même avec la bonne ligne
  });
  it("site invisible : « nicht verfügbar », sans site ni personne", () => {
    const r = fahrzeugePruefen({ bedarfe: [{ engagementId: "B", baustelle: "B", segment: NACHT, personen: 2, fahrer: fahrer("P2"), personIds: ["P2"] }], fahrzeuge: [fz("V1")], quellen: Q }).verdikte[0];
    const s = verdiktFuer(r, { profil: "fuhrpark", sichtbareBaustellen: ["A"] }, { baustelle: "B" });
    expect(s.gruende).toEqual([{ code: "NICHT_SICHTBAR", text: "Auf diesem Zeitfenster nicht verfügbar", quelle: null }]);
    expect(JSON.stringify(s)).not.toMatch(/"B"|P2|V1/);
  });
});

describe("§18.4 · cas du 15.12 du lot R-C", () => {
  fall("R42", "1 nuit sur 5 ; séjour finissant à l'arrivée = rien", () => {
    const b = [{ engagementId: "A", baustelle: "A", anreise: "2026-12-14", abreise: "2026-12-19", personen: [{ personId: "P1" }] }];
    expect(bettenPruefen({ bedarfe: b, unterkuenfte: haus([{ id: "b", maId: "P1", von: "2026-12-14", bis: "2026-12-14" }]) }).verdikte[0].personenNaechte.nachgewiesen).toBe(1);
    expect(bettenPruefen({ bedarfe: b, unterkuenfte: haus([{ id: "b", maId: "P1", von: "2026-12-10", bis: "2026-12-13" }]) }).verdikte[0].personenNaechte.nachgewiesen).toBe(0);
  });
  fall("R43", "aucun lit deux fois ; annulation exclue ; capacité ≠ preuve", () => {
    const v = bettenPruefen({ bedarfe: [{ engagementId: "A", baustelle: "A", naechte: ["2026-12-15"], personen: [{ personId: "P1" }, { personId: "P2" }, { personId: "P3" }] }],
      unterkuenfte: haus([{ id: "1", maId: "P1", von: "2026-12-15", bis: "2026-12-15", bett: "B1" }, { id: "2", maId: "P2", von: "2026-12-15", bis: "2026-12-15", bett: "B1" },
        { id: "3", maId: "P3", von: "2026-12-15", bis: "2026-12-15", storniert: true }, { id: "4", baustelle: "A", von: "2026-12-15", bis: "2026-12-15" }], 4) }).verdikte[0];
    expect(v.personenNaechte.nachgewiesen).toBe(0);
    expect(v.personenNaechte).toMatchObject({ kapazitaet: 2, fehlt: 1 });   // 4 lits : P1, P2 (même lit) et la réservation sans nom les occupent
  });
  fall("R48", "deux lignes : manque 2 ; retransmission : aucun manque", () => {
    expect(materialPruefen({ bedarfe: [{ engagementId: "A", baustelle: "A", segment: NACHT, posten: [{ name: "Funkgerät", menge: 2 }, { name: "Funkgerät", menge: 2 }] }], artikel: funk(2) }).verdikte[0].fehlend[0].anzahl).toBe(2);
    expect(materialPruefen({ bedarfe: [{ engagementId: "A", baustelle: "A", segment: NACHT, posten: [{ zeilenId: "1", name: "Funkgerät", menge: 2 }, { zeilenId: "1", name: "Funkgerät", menge: 2 }] }], artikel: funk(2) }).verdikte[0].zustand).toBe("bereit");
  });
  fall("R49", "lendemain, autre site : réemploi seulement si déjà sur place ; sinon à confirmer", () => {
    const morgen = tagSegment("2026-12-16");
    expect(materialPruefen({ bedarfe: [{ engagementId: "C", baustelle: "C", segment: morgen, posten: [{ name: "Funkgerät", menge: 2 }] }], artikel: funk(0, { A: 2 }) }).verdikte[0].zustand).toBe("zu_bestaetigen");
    expect(materialPruefen({ bedarfe: [{ engagementId: "C", baustelle: "C", segment: morgen, posten: [{ name: "Funkgerät", menge: 2 }] }], artikel: funk(0, { C: 2 }) }).verdikte[0].zustand).toBe("bereit");
  });
});

describe("§3.3, §3.4, §18.1–18.5 · état de tous les cas", () => {
  it("le catalogue est complet : 6 essais, 2 historiques, R01 à R60, chacun avec son moteur", () => {
    expect(SECHS_VERSUCHE.map((x) => x.id)).toEqual(["E1", "E2", "E3", "E4", "E5", "E6"]);
    expect(HISTORISCH.map((x) => x.id)).toEqual(["H1", "H2"]);
    expect(FAELLE.map((x) => x.id)).toEqual(Array.from({ length: 60 }, (_, i) => `R${String(i + 1).padStart(2, "0")}`));
    for (const x of ALLE) { expect(x.motor.agent).toBeTruthy(); expect(x.motor.modul).toMatch(/^(src|supabase|docs\/v2-1216\/maquette$)/); expect(x.erwartet).toBeTruthy(); }
  });
  it("§18.5 : chaque livraison renvoie à des cas existants et nomme ses pièces", () => {
    for (const lot of Object.keys(LIEFERUNG)) {
      const n = lieferNachweis(lot, { vorhanden });
      expect(n.faelle.length).toBe(LIEFERUNG[lot].ids.length);
      expect(n.belege.length).toBeGreaterThan(0);
    }
  });
  afterAll(() => {
    // la table d'état est imprimée (agrégats seulement) ; aucun cas n'est retiré
    const zeilen = ALLE.map((x) => `${x.id}\t${x.motor.agent}\t${stand(x, { vorhanden, ausgefuehrt: AUSGEFUEHRT })}`);
    const z = {};
    for (const l of zeilen) { const s = l.split("\t")[2].replace(/ (R|T)-[A-D]$|REPRISE$/, " <agent>"); z[s] = (z[s] || 0) + 1; }
    console.log(`[recette V2] ${ALLE.length} cas — ${Object.entries(z).map(([k, n]) => `${k}: ${n}`).join(" · ")}`);
  });
  it("chaque cas du lot R-C est exécuté ici ; aucun autre n'est retiré (en attente, belegt ou à rejouer)", () => {
    for (const x of ALLE.filter((y) => y.motor.agent === "R-C")) expect(x.test).toBe("src/modules/v2/recette/__tests__/recette.test.js");
    for (const x of ALLE) expect(stand(x, { vorhanden })).toMatch(/^(belegt|moteur livré — à rejouer|en attente (R-[A-D]|T-[A-D]|REPRISE))$/);
  });
});
