// ============================================================
//  TAGESBERICHT · G2 — LE CODE `funktion_folge` DANS LE MOTEUR DE CHAÎNES (state:ketten), la vraie porte
//  (kettenRepository), les vraies tâches (todoRepository, state:koordination), magasin de démo en mémoire.
//  Le porteur du jour est résolu par un double (_bancEmpfaengerSetzen) à la place de la RPC (stub D).
//   Ⓐ CLÉ AUS = LES CHAÎNES D'HIER AU BIT PRÈS :
//     · `funktion_folge` n'existe pas (définition null, id d'hier, vorbereiten → unbekannte_kette, rien écrit) ;
//     · chaque définition existante est le MÊME objet, sans `folge` ;
//     · le verdict schrittAusfuehrbar de toute étape existante, dans tous les états, est identique avec ou sans
//       `vorgaenger` (le refus `vorgaenger_offen` n'a aucun chemin vers elles) — clé AUS et clé AN ;
//     · une chaîne existante jouée de bout en bout donne le même dossier et les mêmes tâches, clé AUS et clé AN.
//   Ⓑ CLÉ AN : définition (folge_1…n, ≤ 8, étape 1 = noyau, « ohne Tür ») ; départ (SAMMEL_JA_ERLAUBT = false :
//     le oui ne couvre que l'étape 1) ; copie figée ; relais sans geste = attente ; refus vorgaenger_offen (l'étape
//     n ne part pas avant n − 1, relu sur la tâche) ; relais PAR GESTE (une tâche faite + la suivante, sans écrire
//     state:ketten) ; « Weitergaben eintragen » (le oui de qui a relayé) ; refus · pas son étape, non couverte,
//     ambiguë, chaîne interrompue ; rejeu idempotent ; P5 ; clé éteinte après coup = la chaîne se fige.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { _resetDemo } from "../../notifications/repository.js";
import { todoRepository } from "../../todo/repository.js";
import { kettenRepository as KR, ketteId, definitionVon, KETTEN_DEFINITIONEN } from "../../../lib/ketten/repository.js";
import { schrittAusfuehrbar, freigabe, SAMMEL_JA_ERLAUBT, OHNE_TUER } from "../../../lib/ketten/kette.js";
import { KETTE_NEUER_AUFTRAG } from "../../../lib/ketten/neuerAuftrag.js";
import { _bancEmpfaengerSetzen, folgeDefinition } from "../ablaufKette.js";
import { ablaufGesten as G, ablaufRepository, _bancClientSetzen } from "../ablaufRepository.js";
import { KONFLIKT_CODE } from "../repository.js";
import { ablaufKopie, folgeAufgabeId, folgeLage, werktagePlus, FOLGE_KETTE } from "../ablauf.js";
import { berlinTag } from "../../../lib/dates.js";

const F = [{ id: "tank", name: "Tank" }, { id: "ln", name: "Leistungsnachweise" }, { id: "lohn", name: "Lohn" }];
const s = (nr, funktion_id, titel, frist_werktage = 2) => ({ nr, funktion_id, titel, frist_werktage });
const MODELL = { id: "monatsabschluss", name: "Monatsabschluss", version: 1, archiviert: false,
  schritte: [s(1, "tank", "Tankbelege abschließen"), s(2, "ln", "LN prüfen", 1), s(3, "lohn", "Unterlagen an Lohn", 3)] };
const GF = { name: "Gabi Gerlach", drole: "chefin", kontoId: "u-gf" };
const BEA = { name: "Bea Berg", drole: "verwaltung", kontoId: "u-bea" };
const CARL = { name: "Carl Conrad", drole: "verwaltung", kontoId: "u-carl" };
const DORA = { name: "Dora Dorn", drole: "lohn", kontoId: "u-dora" };
const AN = { "tagesbericht:modul": "an", "tagesbericht:ablauf": "an" };
let EMPF;
const sitzung = (p) => setVerlaufAkteur({ name: p.name, drole: p.drole });
const karte = (k) => schalterLeserSetzen(() => k);
const todos = async () => (await todoRepository.uebersicht()).todos;
const todo = async (id) => (await todos()).find((t) => t.id === id) || null;
const kettenRoh = () => JSON.stringify(MEM["state:ketten"] ?? null);
const heute = () => berlinTag(new Date());
const kontext = (anlass = "KW 48", m = MODELL) => ({ folge: ablaufKopie(m, F), anlass });

beforeEach(() => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  _resetDemo();
  EMPF = { tank: ["u-bea"], ln: ["u-carl"], lohn: ["u-dora"] };
  _bancEmpfaengerSetzen(async (f) => ({ funktion_id: f, besetzt: (EMPF[f] || []).length > 0, empfaenger: EMPF[f] || [] }));
  sitzung(GF);
  karte(AN);
});
afterEach(() => { setVerlaufAkteur(null); setDemo(false); schalterLeserSetzen(null); _bancEmpfaengerSetzen(null); });

/** Une chaîne existante jouée de bout en bout, horloge fixée : le dossier et ses tâches. */
async function bestehendeKetteSpielen() {
  const jetzt = "2026-11-20T08:00:00.000Z";
  const v = await KR.vorbereiten({ kette: KETTE_NEUER_AUFTRAG, kontext: { auftragId: "auf-1", anr: "A-1" }, von: GF.name, drole: GF.drole, jetzt });
  await KR.starten({ ketteId: v.kette.id, von: GF.name, drole: GF.drole, jetzt });
  const r1 = await KR.schrittAusfuehren({ ketteId: v.kette.id, schritt: "baustelle_anlegen", von: GF.name, drole: GF.drole, jetzt });
  const r2 = await KR.schrittAusfuehren({ ketteId: v.kette.id, schritt: "material_planen", von: GF.name, drole: GF.drole, jetzt });
  await KR.freigeben({ ketteId: v.kette.id, schritte: ["material_planen"], von: GF.name, drole: GF.drole, jetzt });
  const r3 = await KR.schrittAusfuehren({ ketteId: v.kette.id, schritt: "material_planen", von: GF.name, drole: GF.drole, jetzt });
  const d = await KR.holen(v.kette.id);
  const ts = (await todos()).map((t) => ({ id: t.id, titel: t.titel, besitzerRolle: t.besitzerRolle, besitzerId: t.besitzerId ?? null, status: t.status, refId: t.refId }));
  return JSON.stringify({ d, ts, codes: [r1.art, r2.refus && r2.refus.code, r3.art] });
}

describe("Ⓐ clé AUS = les chaînes d'hier au bit près", () => {
  for (const [n, k] of [["clé absente", { "tagesbericht:modul": "an" }], ["clé « aus »", { "tagesbericht:modul": "an", "tagesbericht:ablauf": "aus" }],
    ["module absent", { "tagesbericht:ablauf": "an" }], ["carte vide", {}]]) {
    it(`${n} : funktion_folge n'existe pas — définition null, id d'hier, vorbereiten refusé, rien écrit`, async () => {
      karte(k);
      expect(definitionVon(FOLGE_KETTE, kontext())).toBeNull();
      expect(folgeDefinition(FOLGE_KETTE, kontext())).toBeNull();
      expect(ketteId(FOLGE_KETTE, kontext()), "la formule d'hier (Schicht + abwesender)").toBe("funktion_folge:___:");
      const r = await KR.vorbereiten({ kette: FOLGE_KETTE, kontext: kontext(), von: GF.name, drole: GF.drole });
      expect(r.refus.code).toBe("unbekannte_kette");
      const g = await G.starten({ modell: MODELL, funktionen: F, anlass: "KW 48", ich: GF });
      expect(g.refus.code).toBe("unbekannte_kette");
      expect(MEM["state:ketten"], "rien écrit").toBeUndefined();
      expect(await todos()).toEqual([]);
    });
  }

  it("chaque définition existante est le MÊME objet, sans `folge` (clé AUS et clé AN)", () => {
    for (const k of [{}, AN]) {
      karte(k);
      for (const [code, def] of Object.entries(KETTEN_DEFINITIONEN)) {
        expect(definitionVon(code), code).toBe(def);
        expect(Object.prototype.hasOwnProperty.call(def, "folge"), code).toBe(false);
      }
    }
  });

  it("le verdict de toute étape existante, dans tous les états, est le même avec ou sans `vorgaenger` (aucun chemin vers le refus)", () => {
    const ja = freigabe({ von: "Person A", rolle: "chefin", rang: 1 });
    let n = 0;
    for (const def of Object.values(KETTEN_DEFINITIONEN)) {
      for (const d of def.schritte) {
        for (const st of ["offen", "zu_genehmigen", "erledigt", "fehlgeschlagen", "blockiert"]) {
          for (const mitJa of [false, true]) {
            for (const abgebrochen of [null, { grund: "x" }]) {
              const kette = { abgebrochen, basis: null, schritte: def.schritte.map((x) => ({ code: x.code, stand: x.code === d.code ? st : "offen", freigabe: x.code === d.code && mitJa ? ja : null })) };
              const vb = Object.fromEntries(d.vorbedingungen.map((v) => [v, true]));
              for (const opt of [{}, { vorbedingungen: vb }, { darfBereich: () => false }]) {
                const ohne = schrittAusfuehrbar(def, kette, d.code, opt);
                for (const v of [true, false, null, undefined]) {
                  expect(schrittAusfuehrbar(def, kette, d.code, { ...opt, vorgaenger: v }), `${def.code}/${d.code}/${st}`).toEqual(ohne);
                  n += 1;
                }
                expect(JSON.stringify(ohne)).not.toContain("vorgaenger_offen");
              }
            }
          }
        }
      }
    }
    expect(n).toBeGreaterThan(1000);
  });

  it("une chaîne existante (neuer_auftrag) jouée de bout en bout : même dossier, mêmes tâches, clé AUS et clé AN", async () => {
    karte({});
    const aus = await bestehendeKetteSpielen();
    for (const k of Object.keys(MEM)) delete MEM[k];
    _resetDemo();
    karte(AN);
    const an = await bestehendeKetteSpielen();
    expect(an).toBe(aus);
    expect(aus).toContain("baustelle_anlegen");
  });
});

describe("Ⓑ clé AN : la chaîne de fonctions", () => {
  it("définition : folge_1…n, étape 1 noyau, séquentielle, tâche « ohne Tür » (P5), aucun code partagé ; refus · > 8 étapes, contexte incomplet", () => {
    const def = folgeDefinition(FOLGE_KETTE, kontext());
    expect(def.schritte.map((x) => x.code)).toEqual(["folge_1", "folge_2", "folge_3"]);
    expect(def.kern).toBe("folge_1");
    expect(def.folge).toBe(true);
    for (const x of def.schritte) expect([x.zielTor, x.bereich, x.zugewiesen, x.umkehrbar, x.bedingungCode]).toEqual([OHNE_TUER, "koordination", true, true, x.code + "_fertig"]);
    const alle = Object.values(KETTEN_DEFINITIONEN).flatMap((d) => d.schritte.map((x) => x.code));
    expect(alle.filter((c) => /^folge_/.test(c))).toEqual([]);
    const neun = { ...MODELL, schritte: Array.from({ length: 9 }, (_, i) => s(i + 1, "tank", "T")) };
    expect(folgeDefinition(FOLGE_KETTE, kontext("KW 48", neun))).toBeNull();
    expect(folgeDefinition(FOLGE_KETTE, { folge: ablaufKopie(MODELL, F) })).toBeNull();
    expect(definitionVon("autre_code", kontext())).toBeNull();
  });

  it("départ : le oui ne couvre que l'étape 1 (SAMMEL_JA_ERLAUBT = false) ; sa tâche chez qui porte la fonction, Frist en jours ouvrés", async () => {
    expect(SAMMEL_JA_ERLAUBT).toBe(false);
    const r = await G.starten({ modell: MODELL, funktionen: F, anlass: "KW 48", ich: GF });
    expect(r.art).toBe("erledigt");
    const k = r.kette;
    expect(k.id).toBe("funktion_folge:monatsabschluss:kw_48");
    expect(k.schritte.map((x) => [x.code, x.stand, !!x.freigabe])).toEqual([["folge_1", "erledigt", true], ["folge_2", "offen", false], ["folge_3", "offen", false]]);
    expect(k.schritte[0].freigabe).toMatchObject({ von: GF.name, rolle: "chefin", sammel: true });
    const t1 = await todo(folgeAufgabeId(k.id, 1));
    expect(t1).toMatchObject({ titel: "Tankbelege abschließen", besitzerId: "u-bea", status: "zugewiesen", refTabelle: "ketten", refId: k.id,
      deadline: werktagePlus(heute(), 2), gesetztVon: GF.name });
    expect(JSON.stringify(t1)).not.toMatch(/"(link|view|zielTor|href|url)"/);
  });

  it("rejeu idempotent : relancer le même modèle avec le même anlass ne double ni le dossier ni la tâche", async () => {
    await G.starten({ modell: MODELL, funktionen: F, anlass: "KW 48", ich: GF });
    const avant = (await todos()).length;
    const r = await G.starten({ modell: MODELL, funktionen: F, anlass: "kw-48", ich: GF });
    expect(r.refus.code).toBe("schon_erledigt");
    expect((await todos()).length).toBe(avant);
    expect(MEM["state:ketten"]).toHaveLength(1);
  });

  it("copie figée : le modèle change après le départ, le dossier garde ses étapes", async () => {
    await G.starten({ modell: MODELL, funktionen: F, anlass: "KW 48", ich: GF });
    const neu = { ...MODELL, version: 2, schritte: [s(1, "tank", "Anders"), s(2, "lohn", "Direkt an Lohn")] };
    const v = await KR.vorbereiten({ kette: FOLGE_KETTE, kontext: kontext("KW 48", neu), von: GF.name, drole: GF.drole });
    expect(v.neu).toBe(false);
    const k = await KR.holen("funktion_folge:monatsabschluss:kw_48");
    expect(k.kontext.folge.modell.version).toBe(1);
    expect(k.kontext.folge.schritte.map((x) => x.titel)).toEqual(["Tankbelege abschließen", "LN prüfen", "Unterlagen an Lohn"]);
  });

  it("relais sans geste = attente : « Erledigt melden » seul ne pose pas l'étape suivante (« wartet »)", async () => {
    await G.starten({ modell: MODELL, funktionen: F, anlass: "KW 48", ich: GF });
    sitzung(BEA);
    const r = await G.weitergeben({ aufgabeId: folgeAufgabeId("funktion_folge:monatsabschluss:kw_48", 1), ich: BEA, heute: heute(), mitWeitergabe: false });
    expect(r).toMatchObject({ erledigt: folgeAufgabeId("funktion_folge:monatsabschluss:kw_48", 1), weitergegeben: null });
    const k = await KR.holen("funktion_folge:monatsabschluss:kw_48");
    expect(await todo(folgeAufgabeId(k.id, 2))).toBeNull();
    expect(folgeLage(k, await todos()).map((z) => z.stand)).toEqual(["erledigt", "wartet", "spaeter"]);
  });

  it("refus · vorgaenger_offen : la GF ne peut pas lancer l'étape 2 avant que l'étape 1 soit faite (relu sur la tâche) ; puis elle passe", async () => {
    const id = "funktion_folge:monatsabschluss:kw_49";
    await G.starten({ modell: MODELL, funktionen: F, anlass: "KW 49", ich: GF });
    const r = await G.leitungWeitergeben({ ketteId: id, nr: 2, ich: GF });
    expect(r.refus).toMatchObject({ code: "vorgaenger_offen", vorgaenger: 1, ungelesen: false });
    expect((await KR.holen(id)).schritte[1].stand).toBe("blockiert");
    expect(await todo(folgeAufgabeId(id, 2)), "rien posé").toBeNull();
    sitzung(BEA);
    await G.weitergeben({ aufgabeId: folgeAufgabeId(id, 1), ich: BEA, heute: heute(), mitWeitergabe: false });
    sitzung(GF);
    const w = await KR.schrittWiederholen({ ketteId: id, schritt: "folge_2", von: GF.name, drole: GF.drole });
    expect(w.art).toBe("wiederholt");
    expect(await todo(folgeAufgabeId(id, 2))).toMatchObject({ besitzerId: "u-carl", abhaengigVon: folgeAufgabeId(id, 1) });
    // l'étape 3 attend toujours l'étape 2
    const r3 = await G.leitungWeitergeben({ ketteId: id, nr: 3, ich: GF });
    expect(r3.refus.code).toBe("vorgaenger_offen");
  });

  it("relais PAR GESTE : une tâche faite + la suivante chez qui porte la fonction, sans écrire state:ketten ; rejeu = rien de neuf ; « Weitergaben eintragen » garde le oui de qui a relayé", async () => {
    const id = "funktion_folge:monatsabschluss:kw_50";
    await G.starten({ modell: MODELL, funktionen: F, anlass: "KW 50", ich: GF });
    const dossierVorher = kettenRoh();
    sitzung(BEA);
    const r = await G.weitergeben({ aufgabeId: folgeAufgabeId(id, 1), ich: BEA, heute: "2026-11-20" });
    // en démo, pas de serveur : le relais n'est pas inscrit au dossier (eingetragen false) — la GF le rattrape
    expect(r).toEqual({ erledigt: folgeAufgabeId(id, 1), weitergegeben: folgeAufgabeId(id, 2), eingetragen: false });
    expect(kettenRoh(), "le client du porteur n'écrit pas state:ketten (pas de droit kette ; c'est le serveur qui inscrit)").toBe(dossierVorher);
    expect((await todo(folgeAufgabeId(id, 1))).status).toBe("erledigt");
    const t2 = await todo(folgeAufgabeId(id, 2));
    expect(t2).toMatchObject({ besitzerId: "u-carl", status: "zugewiesen", gesetztVon: "Bea Berg", zugewiesenVon: "verwaltung",
      abhaengigVon: folgeAufgabeId(id, 1), deadline: "2026-11-23", titel: "LN prüfen" });
    const anzahl = (await todos()).length;
    expect(await G.weitergeben({ aufgabeId: folgeAufgabeId(id, 1), ich: BEA, heute: "2026-11-20" }), "rejeu").toMatchObject({ unveraendert: true });
    expect((await todos()).length).toBe(anzahl);
    // la GF inscrit le relais au dossier
    sitzung(GF);
    const n = await G.nachziehen({ ketteId: id });
    expect(n).toEqual({ eingetragen: [2], blieb: [] });
    const k = await KR.holen(id);
    expect(k.schritte[1]).toMatchObject({ stand: "erledigt", freigabe: { von: "Bea Berg", rolle: "verwaltung", sammel: false } });
    expect((await todo(folgeAufgabeId(id, 2))).status, "la tâche posée n'est jamais réécrite").toBe("zugewiesen");
    expect(await G.nachziehen({ ketteId: id }), "rejeu : rien à inscrire").toEqual({ eingetragen: [], blieb: [] });
    // Carl relaie vers Lohn : un TEXTE de tâche (P5)
    sitzung(CARL);
    await G.weitergeben({ aufgabeId: folgeAufgabeId(id, 2), ich: CARL, heute: "2026-11-20" });
    const t3 = await todo(folgeAufgabeId(id, 3));
    expect(t3).toMatchObject({ besitzerId: "u-dora", titel: "Unterlagen an Lohn", deadline: "2026-11-25" });
    expect(JSON.stringify(t3)).not.toMatch(/"(link|view|ansicht|zielTor|ziel|href|url|route)"/);
    // dernière étape : seulement « Erledigt melden »
    sitzung(DORA);
    expect(await G.weitergeben({ aufgabeId: folgeAufgabeId(id, 3), ich: DORA, heute: "2026-11-20" })).toEqual({ erledigt: folgeAufgabeId(id, 3), weitergegeben: null });
    sitzung(GF);
    await G.nachziehen({ ketteId: id });
    const st = await KR.dossierStand({ ketteId: id });
    expect(st.abschluss.fertig).toBe(true);
  });

  it("refus · pas son étape, non couverte, ambiguë : rien n'est écrit (la tâche reste ouverte)", async () => {
    const id = "funktion_folge:monatsabschluss:kw_51";
    await G.starten({ modell: MODELL, funktionen: F, anlass: "KW 51", ich: GF });
    const vorher = JSON.stringify(await todos());
    sitzung(CARL);
    expect((await G.weitergeben({ aufgabeId: folgeAufgabeId(id, 1), ich: CARL, heute: heute() })).refus.code).toBe("nicht_dein_schritt");
    sitzung(BEA);
    EMPF.ln = [];
    expect((await G.weitergeben({ aufgabeId: folgeAufgabeId(id, 1), ich: BEA, heute: heute() })).refus.code).toBe("nicht_besetzt");
    EMPF.ln = ["u-carl", "u-x"];
    expect((await G.weitergeben({ aufgabeId: folgeAufgabeId(id, 1), ich: BEA, heute: heute() })).refus.code).toBe("mehrdeutig");
    expect(JSON.stringify(await todos()), "rien écrit").toBe(vorher);
    // par le moteur : la fonction non couverte fait échouer l'étape, nommée ; elle se reprend quand la fonction est couverte
    await G.weitergeben({ aufgabeId: folgeAufgabeId(id, 1), ich: BEA, heute: heute(), mitWeitergabe: false });
    sitzung(GF);
    EMPF.ln = [];
    const f = await G.leitungWeitergeben({ ketteId: id, nr: 2, ich: GF });
    expect(f).toMatchObject({ art: "fehlgeschlagen", fehler: { code: "nicht_besetzt" } });
    expect(await todo(folgeAufgabeId(id, 2))).toBeNull();
    EMPF.ln = ["u-carl"];
    expect((await KR.schrittWiederholen({ ketteId: id, schritt: "folge_2", von: GF.name, drole: GF.drole })).art).toBe("wiederholt");
    expect((await todo(folgeAufgabeId(id, 2))).besitzerId).toBe("u-carl");
  });

  it("refus · chaîne interrompue : plus de relais ; refus · récursion : une tâche de chaîne ne démarre pas une chaîne", async () => {
    const id = "funktion_folge:monatsabschluss:kw_52";
    await G.starten({ modell: MODELL, funktionen: F, anlass: "KW 52", ich: GF });
    expect((await G.abbrechen({ ketteId: id, grund: "Monat verschoben", ich: GF })).art).toBe("abgebrochen");
    sitzung(BEA);
    expect((await G.weitergeben({ aufgabeId: folgeAufgabeId(id, 1), ich: BEA, heute: heute() })).refus.code).toBe("kette_abgebrochen");
    sitzung(GF);
    const rek = await KR.vorbereiten({ kette: FOLGE_KETTE, kontext: { ...kontext("KW 53"), ausloeser: { refTabelle: "ketten", refId: id } }, von: GF.name, drole: GF.drole });
    expect(rek.refus.code).toBe("unbekannte_kette");
  });

  it("la clé s'éteint après le départ : la chaîne se fige (refus nommé), rien n'est écrit", async () => {
    const id = "funktion_folge:monatsabschluss:kw_48";
    await G.starten({ modell: MODELL, funktionen: F, anlass: "KW 48", ich: GF });
    karte({ "tagesbericht:modul": "an" });
    const vorher = kettenRoh();
    const r = await KR.schrittAusfuehren({ ketteId: id, schritt: "folge_2", von: GF.name, drole: GF.drole });
    expect(r.refus.code).toBe("unbekannte_kette");
    expect(kettenRoh()).toBe(vorher);
  });
});

describe("Ⓓ le geste du porteur demande au serveur d'inscrire le relais de SON étape", () => {
  afterEach(() => { _bancClientSetzen(null); });
  it("« … weitergeben » : la tâche posée, puis UNE demande au serveur pour l'étape n (jamais n + 1) ; refus du serveur → eingetragen false, la tâche reste", async () => {
    const id = "funktion_folge:monatsabschluss:kw_49";
    await G.starten({ modell: MODELL, funktionen: F, anlass: "KW 49", ich: GF });
    sitzung(BEA);
    const appels = [];
    _bancClientSetzen({ rpc: async (n, a) => { appels.push([n, a]); return { data: { kette_id: a.p_kette_id, nr: a.p_nr, eingetragen: a.p_nr + 1, unveraendert: false }, error: null }; } });
    const r = await G.weitergeben({ aufgabeId: folgeAufgabeId(id, 1), ich: BEA, heute: "2026-11-20" });
    expect(r).toEqual({ erledigt: folgeAufgabeId(id, 1), weitergegeben: folgeAufgabeId(id, 2), eingetragen: true });
    expect(appels).toEqual([["tagesbericht_ablauf_weitergabe_eintragen", { p_kette_id: id, p_nr: 1 }]]);
    // « Erledigt melden » seul : aucune demande
    appels.length = 0;
    sitzung(CARL);
    await G.weitergeben({ aufgabeId: folgeAufgabeId(id, 2), ich: CARL, heute: "2026-11-20", mitWeitergabe: false });
    expect(appels).toEqual([]);
    // refus du serveur (pas son étape ce jour-là) : la tâche est posée, le dossier attend la GF
    const id2 = "funktion_folge:monatsabschluss:kw_52";
    sitzung(GF);
    await G.starten({ modell: MODELL, funktionen: F, anlass: "KW 52", ich: GF });
    sitzung(BEA);
    _bancClientSetzen({ rpc: async () => ({ data: null, error: { code: "42501", message: "Keine Berechtigung — Sie tragen diesen Schritt heute nicht" } }) });
    const r2 = await G.weitergeben({ aufgabeId: folgeAufgabeId(id2, 1), ich: BEA, heute: "2026-11-20" });
    expect(r2).toEqual({ erledigt: folgeAufgabeId(id2, 1), weitergegeben: folgeAufgabeId(id2, 2), eingetragen: false });
    expect(await todo(folgeAufgabeId(id2, 2))).toMatchObject({ besitzerId: "u-carl", status: "zugewiesen" });
  });
});

describe("Ⓒ porte client : version périmée", () => {
  afterEach(() => { _bancClientSetzen(null); });
  it("refus · le serveur dit PT409 (jamais 40001, règle 20261021225500) → KONFLIKT_CODE, message du serveur, rien d'autre", async () => {
    const appels = [];
    _bancClientSetzen({ rpc: async (n, a) => { appels.push([n, a]); return { data: null, error: { code: "PT409", message: "Ein anderes Gerät war schneller — bitte neu laden" } }; } });
    const r = await ablaufRepository.schreiben({ ...MODELL, name: "Monatsabschluss neu" });
    expect(r).toEqual({ fehler: "Ein anderes Gerät war schneller — bitte neu laden", code: KONFLIKT_CODE });
    expect(appels.map((x) => x[0])).toEqual(["tagesbericht_ablauf_schreiben"]);
  });
});
