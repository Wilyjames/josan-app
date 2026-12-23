// ============================================================
//  I167c (COMPTE 2, 19.12.2026) — R58 « Covoiturage du lendemain, conducteur changé » sur VRAIES DONNÉES.
//  Tête : reprise/pose-1218-n-essai. Lecteur réel simulé comme vsk-b-echt : appStandMelden(echtStand() + ce que le patch
//  besoins/I167c/r58-fg dépose) + setRechteZeilen(standardZeilen()) ; clés concept:v2_echte_daten_1217 ET fix:v2_sans_kopie_1219 AN.
//  Source : state:fahrgemeinschaft_vorschlaege (vorschlaege + staende = heure de la dernière analyse par jour × Baustelle) et
//  fuhrpark.zuordnungen (le conducteur actuel du véhicule). Moteur : wirkung.js fgStand (inchangé).
//  Contre-épreuves : clé AUS → { aus: true } (rien lu) ; champ absent → « nicht gelesen », jamais la Kopie ; MA → rien.
//  Ce banc n'ouvre ni n'importe aucun fichier de paie. Données inventées (aucune personne réelle).
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";
// Paie : chargement transitif coupé (recette BUEHNE-KERN.md, noms d'export relevés chez les importeurs, fichiers jamais ouverts).
vi.mock("../../lib/lohnKontoProfile.js", () => ({ kontoProfile: (d) => [String(d == null ? "" : d)], istLohnRecht: () => false }));
vi.mock("../../lib/lohnEntscheide1111.js", () => ({ lohnEntscheidAn: () => false, LOHN_ENTSCHEIDE_SCHALTER: "", lohnEntscheideQuelle: () => {} }));
vi.mock("../../modules/lohn/lohnGruppeQuelle.js", () => ({ lohnGruppeQuelleSetzen: () => {} }));
import { execFileSync } from "node:child_process";
import { resolve } from "node:path";
import { PAIE_AUSSCHLUSS } from "../../../docs/ablaeufe-1216/dissection/d2-alt-spuren.mjs";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { akteurLeserSetzen } from "../../lib/akteurKarte.js";
import { setRechteZeilen } from "../../lib/rechteSpeicher.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { appStandMelden, appStandTeilMelden, appStand, _appStandLeeren } from "../../modules/v2/anschluss/appStand.js";
import { echtStand } from "../../modules/v2/anschluss/__tests__/_echtWelt.js";
import { standardZeilen } from "../../modules/v2/anschluss/__tests__/_rechte.js";
import { fgEchtLesen, fgZeilen, zeitDe, V2_FG_ECHT, NICHT_GELESEN, KEIN_RECHT, AUSLOESER, FAHRER_UNGEMESSEN } from "../../modules/v2/ansicht/fahrgemeinschaft/fgEcht.js";

const W = resolve(__dirname, "../../..");
const ECHT = "concept:v2_echte_daten_1217", SANS_KOPIE = "fix:v2_sans_kopie_1219";
const KARTE = { [ECHT]: "an", [SANS_KOPIE]: "an", [V2_FG_ECHT]: "an" };
const karte = (k) => { schalterLeserSetzen(() => k); _readFromFuerBank(k); return k; };
const ICH = { chefin: { name: "", rolle: "chefin", drole: "chefin" }, ma: { name: "Person MA-01", kuerzel: "MA-01", maId: "e01", rolle: "mitarbeiter", drole: "mitarbeiter" } };
afterEach(() => { _readFromFuerBank(null); schalterLeserSetzen(null); akteurLeserSetzen(null); setRechteZeilen(null); _appStandLeeren(); });

const HEUTE = "2026-12-16";
// la valeur brute de state:fahrgemeinschaft_vorschlaege (forme de repository.js speichern/vorschlagWert)
const FG = () => ({
  stand: "2026-11-01T08:00:00.000Z",
  staende: { "2026-12-17|baustelle-nord": "2026-12-16T14:30:00.000Z", "2026-12-15|baustelle-nord": "2026-12-14T10:00:00.000Z" },
  vorschlaege: [
    { id: "fgv:2026-12-17:baustelle-nord:e02", datum: "2026-12-17", baustelle: "Baustelle Nord", status: "Vorschlag", ts: "2026-12-16T14:30:00.000Z",
      fahrer: { maId: "e02", name: "Person MA-02" }, mitfahrer: [{ maId: "e03", name: "Person MA-03" }], fahrzeugId: "fz1", plaetze: 4, kmErsparnis: 42 },
    { id: "fgv:2026-12-15:baustelle-nord:e02", datum: "2026-12-15", baustelle: "Baustelle Nord", status: "Vorschlag",
      fahrer: { maId: "e02", name: "Person MA-02" }, fahrzeugId: "fz1" },   // hier : pas « à venir »
  ],
});
const FP = (wer = "e02") => ({ fahrzeuge: [{ id: "fz1" }], zuordnungen: [{ fahrzeugId: "fz1", mitarbeiterId: wer, von: "2026-12-01", bis: "" }] });
// Le relais réel : appStandMelden (semaine) + appStandTeilMelden (ce que zusatz.js dépose). Sur la tête, TEIL_FELDER ne connaît pas
// `fgVorschlaege` (patch besoins/I167c/r58-fg non posé) : `lies()` le rajoute, comme le ferait appStand() une fois le patch posé.
const welt = (wer, extra = {}) => { akteurLeserSetzen(() => ICH[wer]); setRechteZeilen(standardZeilen()); _appStandLeeren(); appStandMelden(echtStand()); appStandTeilMelden(extra); };
const lies = (profil, fg = FG()) => fgEchtLesen({ profil, heute: HEUTE, stand: { ...appStand(), fgVorschlaege: fg || undefined } });
const NAMEN = /Person MA-0\d|\be0\d\b|\bkm\b|42/;

describe("R58 · covoiturage du lendemain, conducteur changé — lecteur réel (I167c)", () => {
  it("clé AUS (absente, « aus », « AN », true) ou echte_daten AUS → { aus: true }, rien lu", () => {
    welt("chefin", { fuhrpark: FP() });
    for (const v of [undefined, "aus", "AN", true]) { karte({ [ECHT]: "an", [SANS_KOPIE]: "an", ...(v === undefined ? {} : { [V2_FG_ECHT]: v }) }); expect(lies("chefin")).toEqual({ aus: true }); }
    karte({ [SANS_KOPIE]: "an", [V2_FG_ECHT]: "an" });
    expect(lies("chefin")).toEqual({ aus: true });
  });
  it("conducteur inchangé : « Vorschlag berechnet, nichts bestätigt » + dernière analyse (heure de Berlin) + « Auslöser: nicht gespeichert »", () => {
    karte(KARTE); welt("chefin", { fuhrpark: FP("e02") });
    const r = lies("chefin");
    expect(r.gelesen).toBe(true);
    expect(r.zeilen).toEqual([{ tag: "17.12.2026", baustelle: "Baustelle Nord", stand: "vorschlag", bestaetigt: false,
      text: `Vorschlag berechnet, nichts bestätigt. · Letzte Analyse: 16.12.2026 15:30 Uhr · ${AUSLOESER}` }]);
    expect(r.text).toBe("1 Vorschlag · 0 neu zu berechnen · 0 bestätigt (ein Vorschlag ist keine Bestätigung)");
    expect(JSON.stringify(r)).not.toMatch(NAMEN);
  });
  it("conducteur changé dans le Fuhrpark (ou véhicule sans conducteur) : « Neu berechnen: fahrer geändert. », jamais une confirmation", () => {
    karte(KARTE);
    for (const fp of [FP("e05"), { fahrzeuge: [], zuordnungen: [] }]) {
      welt("chefin", { fuhrpark: fp });
      const r = lies("chefin");
      expect(r.zeilen.map((z) => [z.stand, z.bestaetigt])).toEqual([["neu_berechnen", false]]);
      expect(r.zeilen[0].text).toMatch(/^Neu berechnen: fahrer geändert\. · Letzte Analyse: 16\.12\.2026 15:30 Uhr · Auslöser: nicht gespeichert$/);
      expect(r.text).toMatch(/1 neu zu berechnen · 0 bestätigt/);
      expect(JSON.stringify(r)).not.toMatch(NAMEN);
    }
  });
  it("Fuhrpark non lu : le changement de conducteur est « nicht gemessen », jamais « unverändert » ni « ok »", () => {
    karte(KARTE);
    const z = fgZeilen(FG(), { fuhrpark: null, heute: HEUTE });
    expect(z[0].text).toContain(FAHRER_UNGEMESSEN);
    expect(z[0].stand).toBe("vorschlag");
  });
  it("champ absent (tête sans le patch anschluss : appStandTeilMelden ignore fgVorschlaege) → « Fahrgemeinschaft: nicht gelesen », jamais la Kopie ni 0", () => {
    karte(KARTE); welt("chefin", { fuhrpark: FP(), fgVorschlaege: FG() });
    const mitPatch = appStand().fgVorschlaege !== undefined;
    expect(fgEchtLesen({ profil: "chefin", heute: HEUTE }).gelesen).toBe(mitPatch);
    expect(lies("chefin", null)).toEqual({ aus: false, recht: true, gelesen: false, text: NICHT_GELESEN });
    for (const kaputt of [null, {}, { vorschlaege: "x" }, []]) expect(fgZeilen(kaputt, { heute: HEUTE })).toBeNull();
  });
  it("profils : fuhrpark, fahrgemeinschaft, einsatzleiter, chefin lisent ; mitarbeiter, teamleiter : rien", () => {
    karte(KARTE); welt("ma", { fuhrpark: FP() });
    for (const p of ["fuhrpark", "fahrgemeinschaft", "einsatzleiter", "chefin"]) expect(lies(p).gelesen).toBe(true);
    for (const p of ["mitarbeiter", "teamleiter", ""]) expect(lies(p)).toEqual({ aus: false, recht: false, text: KEIN_RECHT });
  });
  it("dates TT.MM.JJJJ, heure de Berlin (heure d'hiver et d'été), « Uhr » jamais « h »", () => {
    expect(zeitDe("2026-12-16T23:30:00.000Z")).toBe("17.12.2026 00:30 Uhr");
    expect(zeitDe("2026-07-01T22:15:00.000Z")).toBe("02.07.2026 00:15 Uhr");
    expect(zeitDe("kaputt")).toBeNull();
  });
  it("app identique à l'octet : hors du Planspiel, l'hôte nommé du patch I167c/03 est seul à ouvrir le lecteur fgEcht.js, un fichier nommé d'A4 en prend une fonction pure (AUS : fgEchtLesen rend { aus: true }, FgEcht rend null) ; dans le Planspiel, deux fichiers nommés", () => {
    let out = "";
    try { out = execFileSync("git", ["grep", "-lE", "from ['\"][./]*.*fahrgemeinschaft/fgEcht", "--", "src", ...PAIE_AUSSCHLUSS, ":(exclude,glob)**/__tests__/**"], { cwd: W }).toString(); } catch (e) { if (e.status !== 1) throw e; }
    expect(out.trim().split("\n")).toEqual(["src/modules/fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx",
      // A4 23.12 (ressourcen:platz_1223, AUS) : fgZeilen, fonction pure, seulement après une lecture faite par l'hôte sous la clé V2 ; il n'ouvre pas le lecteur
      "src/modules/fahrgemeinschaft/components/FgEchtPlatz1223.jsx",
      // 22.12 : le Planspiel (derrière ses clés) n'en prend que des fonctions pures — zeitDe pour l'heure, fahrerAmTag et fgZeilen pour les lignes ; il n'ouvre pas le lecteur
      "src/modules/planspiel1215/host/FahrtAnalyse1222.jsx", "src/modules/planspiel1215/host/plan1222/ville-passation/fach.js"]);   // B pose n (19.12) : hôte posé par besoins/I167c/r58-fg/03 (I167d/I167e)
  });
});
