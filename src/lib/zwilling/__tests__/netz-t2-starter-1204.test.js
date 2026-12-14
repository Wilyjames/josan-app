// ============================================================
//  LOT T2 (M10, 04.12) — LES DÉMARREURS VISIBLES AU SERVEUR : banc de CONCORDANCE et passage pur.
//  · le registre (T2_STARTER → signalRegister.serverStarter → netzKern.gen.json) : le fichier généré = le code ;
//  · chaque départ : un lien existant (même source, même Ablauf), décidé « ja » en D1, valide pour le noyau sur les modèles
//    du catalogue (ni source ni Ablauf inconnus), une migration qui porte SA clé ;
//  · AUS : catalogue et passage d'hier (même objet, même sortie) ; AN : sorte seule, niveau ≤ 1, B05 clôt, règle sans
//    « melden » dérivé ; « Was wäre » ne voit les Ketten que sous sa clé.
//  DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, afterEach } from "vitest";
import {
  DRAHT_VORSCHLAEGE, drahtKatalog, T2_STARTER, T2_SCHALTER, T2_ANTRAG_DRAEHTE, T2_ANTRAG_ARTEN, T2_KETTEN, T2_REGELN, t2Schalter,
} from "../drahtVorschlaege.js";
import { netzLauf, LAUF_VERSION, t2Gruppen, antragIdsAus, antragArtAnwenden, urlaubStornoBezug, t2FaktenAufteilen } from "../netzLauf.js";
import { verdrahten } from "../verdrahtungKern.js";
import { serverStarter } from "../signalRegister.js";
import { schalterLeserSetzen } from "../../schalterKarte.js";
import MODELLE from "../katalogModelle.gen.json";
import KERN from "../netzKern.gen.json";
import ENTSCHEIDUNGEN from "../draht-entscheidungen-20261128.json";
import { ereignisListe, simNetz, ereignisSzenario } from "../../../modules/tagesbericht/wasWaere.js";
import { netzKetteStartAn } from "../../../modules/tagesbericht/netzVorschlaege.js";

const ROOT = process.cwd();
const lies = (p) => fs.readFileSync(path.join(ROOT, p), "utf8");
const MIGS = fs.readdirSync(path.join(ROOT, "supabase/migrations"));
const ENT = Object.entries(ENTSCHEIDUNGEN.entscheidungen).map(([draht_id, e]) => ({ draht_id, ...e }));
const PAIE_1 = ENT.map((e) => (["S05", "S08", "S09", "B05"].includes(e.draht_id) ? { ...e, stufe: 1 } : e));   // la Leitung a passé ces liens à 1
const ABL = MODELLE.modelle.map((m) => ({ id: m.id, name: m.id, schritte: [{ nr: 1, funktion_id: "f", titel: `${m.id} 1`, frist_werktage: 1 }] }));
const ALLE = Object.fromEntries(Object.values(T2_SCHALTER).map((k) => [k, "an"]));
const T2_AN = t2Schalter(ALLE);
const lage = (over = {}) => ({ heute: "2026-12-04", feiertage: [], funktionen: [{ id: "f", name: "f" }], aufgaben: [], ablaeufe: ABL,
  entscheidungen: PAIE_1, glocken: [], dossiers: [], ...over });
const lauf = (l, t2 = null) => netzLauf({ lage: l, register: KERN.register, vorschlaege: drahtKatalog(false, t2), t2 });
const kurz = (r) => r.zeilen.filter((z) => !z.quelle.startsWith("kalender:")).map((z) => `${z.tun}:${z.draht_id}:${z.ablauf_id}:${z.anlass}:${z.stufe}`).sort();
const GLOCKEN = [{ typ: "antrag_neu", objekt: "antrag:a1" }, { typ: "antrag_neu", objekt: "antrag:a1:lohn" }, { typ: "antrag_neu", objekt: "antrag:a1:p:buero" },
  { typ: "antrag_neu", objekt: "antrag:a2" }, { typ: "antrag_neu", objekt: "antrag:a3:gf" }, { typ: "antrag_neu", objekt: "antrag:a4" },
  { typ: "antrag_neu", objekt: "antrag:a5" }, { typ: "urlaub_storniert", objekt: "urlaub-storno:a9" }];
const ARTEN = { a1: "urlaub", a2: "krank", a3: "vorschuss", a4: "gespraech", a5: "geheim-erfunden" };

afterEach(() => schalterLeserSetzen(null));

describe("① le registre des démarreurs : code = généré = liens D1", () => {
  it("netzKern.gen.json porte les huit démarreurs, à l'identique du code", () => {
    expect(KERN.starter).toEqual(serverStarter().map((x) => ({ ...x })));
    expect(serverStarter()).toBe(T2_STARTER);
    expect(T2_STARTER.map((s) => s.draht).sort()).toEqual(["B05", "S02", "S05", "S08", "S09", "S10", "S12", "S17"]);
    expect(Object.isFrozen(T2_STARTER) && T2_STARTER.every(Object.isFrozen)).toBe(true);
  });
  it("chaque départ : un lien existant, même source, même Ablauf, même effet ; décidé « ja » en D1 ; Ablauf du catalogue", () => {
    const ids = new Set(MODELLE.modelle.map((m) => m.id));
    for (const s of T2_STARTER) {
      const d = DRAHT_VORSCHLAEGE.find((x) => x.id === s.draht);
      expect(d, s.draht).toBeTruthy();
      expect([d.von, d.nach, d.wirkung], s.draht).toEqual([s.quelle, s.ablauf, s.wirkung]);
      expect(ENTSCHEIDUNGEN.entscheidungen[s.draht]?.entscheidung, s.draht).toBe("ja");
      expect(ids.has(s.ablauf), s.ablauf).toBe(true);
      expect(Object.values(T2_SCHALTER)).toContain(s.schalter);
      if (s.art) expect(T2_ANTRAG_DRAEHTE[s.draht]).toBe(s.art);
    }
  });
  it("les huit Abläufe visés ont désormais un démarreur au serveur (sauf ln_anforderung, tankbeleg : plan, non programmés)", () => {
    const vises = new Set(T2_STARTER.filter((s) => s.wirkung === "startet").map((s) => s.ablauf));
    for (const a of ["schicht_tausch", "urlaub_antrag", "vorschuss", "mitarbeitergespraech", "neueinstellung", "nachweis_ablauf"]) expect(vises.has(a), a).toBe(true);
    expect(T2_STARTER.some((s) => ["ln_anforderung", "tankbeleg"].includes(s.ablauf))).toBe(false);
    expect(T2_REGELN).toEqual(["tausch_offen", "nk_frist_ueberschritten", "nk_wirksamkeit_offen"]);   // AUTO-1214 (14.12, DOK) : + les deux files NK d'AUTO-VERW (liens S110/S111 hors T2_STARTER, drahtNkVerw1214.js)
  });
  it("le noyau accepte chaque lien sur les modèles réels : ni source ni Ablauf inconnus (catalogue T2 AN)", () => {
    const v = verdrahten({ funktionen: MODELLE.funktionen, aufgaben: [], ablaeufe: MODELLE.modelle, draehte: drahtKatalog(false, T2_AN),
      stichtag: "2026-12-04", register: KERN.register });
    const t2Ids = new Set(T2_STARTER.map((s) => s.draht));
    const falsch = v.befunde.filter((b) => ["draht_quelle_unbekannt", "draht_ziel_unbekannt"].includes(b.code) && t2Ids.has(b.draht));
    expect(falsch).toEqual([]);
    expect(KERN.register.some((r) => r.typ === "tausch_offen")).toBe(true);
  });
  it("chaque migration nommée existe et porte SA clé ; le moteur (200230) porte les deux clés D2", () => {
    for (const s of T2_STARTER.filter((x) => x.migration)) {
      const f = MIGS.find((m) => m.startsWith(s.migration));
      expect(f, s.migration).toBeTruthy();
      expect(lies(`supabase/migrations/${f}`), s.migration).toContain(`'${s.schalter}'`);
      expect(fs.existsSync(path.join(ROOT, "supabase/rollback", f.replace(".sql", "_inverse.sql"))), f).toBe(true);
    }
    const motor = lies(`supabase/migrations/${MIGS.find((m) => m.startsWith("20261204200230"))}`);
    expect(motor).toContain("'netz:kette_start_d2_1204'");
    expect(motor).toContain("'netz:regel_server_1204'");
    for (const k of Object.values(T2_SCHALTER)) expect(fs.existsSync(path.join(ROOT, "docs/schalter", `${k.replace(":", "-").replace(/_/g, "-")}.md`)), k).toBe(true);
  });
});

describe("② AUS : le catalogue et le passage d'hier", () => {
  it("t2Schalter : seul « an » allume ; drahtKatalog sans antragArt rend l'objet d'hier", () => {
    for (const k of [null, undefined, [], "an", { [T2_SCHALTER.antragArt]: "ja" }, { [T2_SCHALTER.antragArt]: true }]) {
      expect(Object.values(t2Schalter(k)).every((x) => x === false)).toBe(true);
      expect(drahtKatalog(false, t2Schalter(k))).toBe(DRAHT_VORSCHLAEGE);
    }
    expect(drahtKatalog(false, null)).toBe(DRAHT_VORSCHLAEGE);
    expect(drahtKatalog()).toBe(DRAHT_VORSCHLAEGE);
    expect(drahtKatalog(false, t2Schalter({ [T2_SCHALTER.ketteStart]: "an", [T2_SCHALTER.regelServer]: "an" }))).toBe(DRAHT_VORSCHLAEGE);
    expect(t2Gruppen(null)).toEqual([]);
    expect(t2Gruppen(T2_AN)).toEqual(["kette", "regel"]);
  });
  it("le catalogue AN : S05, S08, S09, S10 sans la marque G1 et avec leur sorte ; tout le reste = les mêmes objets", () => {
    const k = drahtKatalog(false, T2_AN);
    expect(k).toBe(drahtKatalog(false, T2_AN));   // mémoïsé
    expect(k).toHaveLength(DRAHT_VORSCHLAEGE.length);
    k.forEach((d, i) => {
      const alt = DRAHT_VORSCHLAEGE[i];
      if (T2_ANTRAG_DRAEHTE[d.id]) {
        expect(d.serverPruefbar, d.id).toBeUndefined();
        expect(d.art, d.id).toBe(T2_ANTRAG_DRAEHTE[d.id]);
        expect({ ...d, serverPruefbar: undefined, art: undefined }).toEqual({ ...alt, serverPruefbar: undefined, art: undefined });
      } else expect(d, d.id).toBe(alt);
    });
  });
  it("la lage d'hier (sans art, sans ketten, sans regeln) : la MÊME sortie que l'appel sans t2, clés AUS ou AN", () => {
    const l = lage({ glocken: GLOCKEN, dossiers: [{ id: "d", modell: "urlaub_antrag", anlass: "antrag_a9", schritte: [{ nr: 1, stand: "offen" }] }] });
    const hier = netzLauf({ lage: l, register: KERN.register, vorschlaege: DRAHT_VORSCHLAEGE });
    expect(JSON.stringify(lauf(l, t2Schalter({})))).toBe(JSON.stringify(hier));
    expect(JSON.stringify(lauf(l, null))).toBe(JSON.stringify(hier));
    expect(hier.zeilen.some((z) => ["S05", "S08", "S09", "S10", "B05", "S02", "S12", "S17"].includes(z.draht_id))).toBe(false);
    expect(LAUF_VERSION).toBe("netz-vorschlaege 2026-12-08.1")   /* M3-LN (08.12) : témoin du redéploiement (R39 + S109) (hier : 2026-12-06.1) */;   // M40-P8 (06.12) lot T15-bis : témoin du redéploiement (accroches S104–S108) ; le reste du passage est le même (lignes ci-dessus)
  });
  it("antragArtAnwenden(null) rend les Glocken telles quelles ; t2FaktenAufteilen clés AUS : {}", () => {
    expect(antragArtAnwenden(GLOCKEN, null)).toEqual(GLOCKEN);
    expect(antragArtAnwenden(GLOCKEN, null)[0]).toBe(GLOCKEN[0]);
    expect(t2FaktenAufteilen([{ typ: "kette:aufnahme", objekt: "k1" }, { typ: "regel:tausch_offen", objekt: "t1" }], t2Schalter({}))).toEqual({});
  });
});

describe("③ AN : sorte seule, niveau ≤ 1, B05 clôt, Kette et règle", () => {
  it("antragIdsAus : l'id de la demande seulement, sans doublon, profils inclus ; un objet hors forme est ignoré", () => {
    expect(antragIdsAus([...GLOCKEN, { typ: "antrag_neu", objekt: "antrag:böse id" }, { typ: "x", objekt: "antrag:z" }])).toEqual(["a1", "a2", "a3", "a4", "a5"]);
  });
  it("antragArtAnwenden : la sorte (liste fermée) et l'objet « antrag:<id> » ; une sorte inconnue n'est pas transmise", () => {
    const g = antragArtAnwenden(GLOCKEN, ARTEN);
    expect(g.filter((x) => x.typ === "antrag_neu")).toEqual([
      { typ: "antrag_neu", objekt: "antrag:a1", art: "urlaub" }, { typ: "antrag_neu", objekt: "antrag:a1", art: "urlaub" },
      { typ: "antrag_neu", objekt: "antrag:a1", art: "urlaub" }, { typ: "antrag_neu", objekt: "antrag:a2", art: "krank" },
      { typ: "antrag_neu", objekt: "antrag:a3", art: "vorschuss" }, { typ: "antrag_neu", objekt: "antrag:a4", art: "gespraech" },
      { typ: "antrag_neu", objekt: "antrag:a5" }]);
    expect(g[7]).toBe(GLOCKEN[7]);
    for (const x of g) expect(Object.keys(x).every((k) => ["typ", "objekt", "art"].includes(k))).toBe(true);
    expect(T2_ANTRAG_ARTEN).not.toContain("geheim-erfunden");
  });
  it("passage AN : une proposition par demande et par sorte ; stufe 1 ; jamais au-dessus, même décidé 2", () => {
    const l = (ent) => lage({ entscheidungen: ent, glocken: antragArtAnwenden(GLOCKEN, ARTEN) });
    expect(kurz(lauf(l(PAIE_1), T2_AN))).toEqual([
      "starten:S05:abwesenheit_ersatz:antrag_neu:antrag:a2:1",
      "starten:S08:urlaub_antrag:antrag_neu:antrag:a1:1",
      "starten:S09:vorschuss:antrag_neu:antrag:a3:1",
      "starten:S10:mitarbeitergespraech:antrag_neu:antrag:a4:1",
    ]);
    const zwei = PAIE_1.map((e) => (T2_ANTRAG_DRAEHTE[e.draht_id] ? { ...e, stufe: 2 } : e));
    expect(lauf(l(zwei), T2_AN).zeilen.every((z) => z.stufe <= 1)).toBe(true);
    // D1 d'origine (S05, S08, S09 au niveau 0) : rien n'est écrit pour eux — la Leitung décide de passer à 1
    expect(kurz(lauf(l(ENT), T2_AN))).toEqual(["starten:S10:mitarbeitergespraech:antrag_neu:antrag:a4:1"]);
  });
  it("sans sorte lue (fonction en panne → null) : aucune demande ne démarre (pas de sorte devinée)", () => {
    expect(kurz(lauf(lage({ glocken: antragArtAnwenden(GLOCKEN, null) }), T2_AN))).toEqual([]);
  });
  it("B05 : « urlaub-storno:<id> » clôt l'Urlaubsantrag ouvert sous « antrag:<id> » — seulement sous sa clé", () => {
    expect(urlaubStornoBezug("urlaub-storno:a9")).toBe("antrag:a9");
    expect(urlaubStornoBezug("urlaub-storno:böse id")).toBeNull();
    const d = [{ id: "d1", modell: "urlaub_antrag", anlass: "antrag_a9", schritte: [{ nr: 1, stand: "offen" }] }];
    const l = lage({ glocken: [{ typ: "urlaub_storniert", objekt: "urlaub-storno:a9" }], dossiers: d });
    expect(kurz(lauf(l, t2Schalter({ [T2_SCHALTER.urlaubStornoEnde]: "an" })))).toEqual(["beenden:B05:urlaub_antrag:urlaub_storniert:urlaub-storno:a9:1"]);
    expect(kurz(lauf(l, t2Schalter({})))).toEqual([]);
    // une autre demande, ou aucun dossier : rien
    expect(kurz(lauf(lage({ glocken: [{ typ: "urlaub_storniert", objekt: "urlaub-storno:a8" }], dossiers: d }), T2_AN))).toEqual([]);
    expect(kurz(lauf(lage({ glocken: [{ typ: "urlaub_storniert", objekt: "urlaub-storno:a9" }] }), T2_AN))).toEqual([]);
  });
  it("Kette et règle : S12, S17, S02 au niveau 1 ; un cas hors liste fermée écarté ; la règle sans « melden » dérivé", () => {
    const fakten = [{ typ: "kette:aufnahme", objekt: "k0000000000000000001" }, { typ: "kette:erneuerung_nachweis", objekt: "k0000000000000000002" },
      { typ: "kette:abwesenheit", objekt: "k3" }, { typ: "regel:tausch_offen", objekt: "t-1" }, { typ: "regel:ln_fehlt", objekt: "x" }];
    const aufgeteilt = t2FaktenAufteilen(fakten, T2_AN);
    expect(aufgeteilt).toEqual({ ketten: [{ typ: "aufnahme", objekt: "k0000000000000000001" }, { typ: "erneuerung_nachweis", objekt: "k0000000000000000002" }],
      regeln: [{ typ: "tausch_offen", objekt: "t-1" }] });
    // une étape ancrée à l'Aufgabe du signal tausch_offen : le noyau en dériverait un « melden » ; le passage serveur l'écarte
    const funktionen = [{ id: "f", name: "f" }, { id: "einsatzleitung", name: "e" }];
    const aufgaben = [{ id: "aufg", funktion_id: "einsatzleitung", titel: "Abwesenheiten und Ersatz einplanen" }];
    const ablaeufe = [...ABL, { id: "anker_t2", name: "anker", schritte: [{ nr: 1, funktion_id: "einsatzleitung", titel: "Abwesenheiten und Ersatz einplanen", aufgabe_id: "aufg", frist_werktage: 1 }] }];
    const v = verdrahten({ funktionen, aufgaben, ablaeufe, draehte: [], stichtag: "2026-12-04", register: KERN.register });
    expect(v.meldet.some((m) => m.signal === "tausch_offen" && m.ablauf === "anker_t2")).toBe(true);
    const r = lauf(lage({ funktionen, aufgaben, ablaeufe, ...aufgeteilt }), T2_AN);
    expect(r.zeilen.some((z) => z.tun === "melden")).toBe(false);
    expect(kurz(r)).toEqual([
      "starten:S02:schicht_tausch:tausch_offen:t-1:1",
      "starten:S12:neueinstellung:aufnahme:k0000000000000000001:1",
      "starten:S17:nachweis_ablauf:erneuerung_nachweis:k0000000000000000002:1",
    ]);
    expect(r.zaehler).toMatchObject({ ketten: 2, regeln: 1 });
    // la lage ne transporte que la clé de la Kette : une liste fausse est relue et écartée
    expect(kurz(lauf(lage({ ketten: [{ typ: "abwesenheit", objekt: "k" }, { typ: "aufnahme", objekt: "böse id" }], regeln: [{ typ: "ln_fehlt", objekt: "x" }] }), T2_AN))).toEqual([]);
    // un dossier déjà en cours pour cet objet : pas de second départ
    expect(kurz(lauf(lage({ ...aufgeteilt, dossiers: [{ id: "d", modell: "schicht_tausch", anlass: "t_1", schritte: [{ nr: 1, stand: "offen" }] }] }), T2_AN))
      .some((z) => z.includes(":S02:"))).toBe(false);
  });
});

describe("④ le jumeau : « Was wäre » voit les départs de Kette sous la clé client seulement", () => {
  const modelle = MODELLE.modelle.map((m) => ({ ...m, name: m.id, schritte: m.schritte.map((x) => ({ ...x, titel: `${m.id} ${x.nr}` })) }));
  it("AUS : liste et réseau d'hier ; AN : + neueinstellung (S12), rien d'autre", () => {
    const hier = ereignisListe(modelle);
    expect(ereignisListe(modelle, undefined, { ketteStart: false })).toEqual(hier);
    expect(JSON.stringify(simNetz(modelle, undefined, {}))).toBe(JSON.stringify(simNetz(modelle)));
    const an = ereignisListe(modelle, undefined, { ketteStart: true });
    const neu = an.filter((e) => !hier.some((h) => h.id === e.id)).map((e) => e.id).sort();
    // un Ablauf = une entrée : nachweis_ablauf y est déjà (S14–S16, règles de l'app) ; neueinstellung arrive par S12
    expect(neu).toEqual(["S12"]);
    expect(hier.some((h) => h.text === "nachweis_ablauf") && an.some((h) => h.text === "nachweis_ablauf")).toBe(true);
    expect(an.filter((e) => e.id !== "S12")).toEqual(hier);
    const sz = ereignisSzenario({ modelle, funktionen: MODELLE.funktionen.map((f) => ({ ...f, name: f.id })), ereignisId: "S12", heute: "2026-12-04", ketteStart: true });
    expect(sz.gueltig).toBe(true);
    expect(sz.schritte).toBeGreaterThan(0);
    expect(ereignisSzenario({ modelle, funktionen: MODELLE.funktionen, ereignisId: "S12", heute: "2026-12-04" })).toEqual({ gueltig: false, grund: "eingabe" });
  });
  it("la clé client netz:kette_start_d2_1204 : seul « an » allume ; panne = AUS", () => {
    for (const k of [{}, { [T2_SCHALTER.ketteStart]: "aus" }, { [T2_SCHALTER.ketteStart]: true }]) {
      schalterLeserSetzen(() => k);
      expect(netzKetteStartAn()).toBe(false);
    }
    schalterLeserSetzen(() => { throw new Error("panne"); });
    expect(netzKetteStartAn()).toBe(false);
    schalterLeserSetzen(() => ({ [T2_SCHALTER.ketteStart]: "an" }));
    expect(netzKetteStartAn()).toBe(true);
  });
  it("T2_KETTEN : les deux Ketten seulement (les autres doubleraient un démarreur déjà au serveur)", () => {
    expect(T2_KETTEN).toEqual(["aufnahme", "erneuerung_nachweis"]);
  });
});
