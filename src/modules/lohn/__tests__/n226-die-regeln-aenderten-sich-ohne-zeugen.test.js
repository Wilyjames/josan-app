// ============================================================
//  17.08 · DÉFAUT n°226 — LES RÈGLES DE PAIE CHANGEAIENT SANS TÉMOIN.
//
//  Mesuré au TEST 46, en production. La grille n°104 (Lohn → Konditionen)
//  portait « urlaub:false » sur les SEPT Vertragsarten non-Vollzeit :
//
//      geringfuegig_36 · geringfuegig_40 · teilzeit_80 · teilzeit_80_oz ·
//      teilzeit_100 · teilzeit_100_oz · werkstudent_80 — {urlaub: false}
//
//  Sept contrats dont l'Urlaub n'est PAS payé — une déviation du standard
//  n°64 (« Urlaub/Feiertag/UP/Büro payés pour tous »). Décidée par qui ?
//  Relevé du Verlauf, 17.08 : recherche « absenz » sur TOUS les domaines,
//  TOUTE la période → 0 Einträge. « urlaub » domaine Lohn → 0. Le tick
//  T45 lui-même avait manœuvré cette grille (Krank OFF → ON → Standard) :
//  aucune trace non plus. L'écran du journal promet pourtant :
//
//      « Jede Entscheidung der App steht hier: wer, wann, was —
//        vorher und nachher, mit Grund. »
//
//  Pendant ce temps, le MÊME geste sur l'écran legacy trace depuis le
//  n°134 (mesuré le même jour : « Lohnsteuerklasse geaendert — → 3 »,
//  auteur, heure, Mitarbeiter). Troisième forme du déclencheur manquant :
//  la machine (logEreignis) existe, l'écran module ne l'appelait pas.
//
//  ET PAS SEULEMENT LA GRILLE. Sur le même onglet Konditionen écrivaient
//  en silence : les %-Sätze ÜZ/NZ/SZ/FZ (les règles que la paie applique),
//  les Stundensätze je MA & Funktion (le duplicata module de l'écran n°134),
//  les Zuschlag-Regeln, la Pausenregel (les NETTO-Stunden de tous), et la
//  Konfig du Lohn automatique. Côté legacy : ZuschlagConfig (Regeln + la
//  liste des FEIERTAGE du n°223) et l'éditeur Pausenregel des Stammdaten.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../../lib/storage.js";
import { logEreignis, verlaufListe } from "../../../lib/verlauf.js";

const LB = readFileSync(new URL("../components/LohnBereich.jsx", import.meta.url), "utf8");
const KOND = LB.slice(LB.indexOf("function KonditionenTab("), LB.indexOf("export default function LohnBereich"));
const APP = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");
const ZUS = APP.slice(APP.indexOf("function ZuschlagConfig("), APP.indexOf("function printEinsatzplan("));
const STAMM = APP.slice(APP.indexOf("function Stammdaten("), APP.indexOf("function MaGrosseWarnung("));

// ---------- UNIT — l'onglet Konditionen (module) a sa trace ----------
describe("n°226 · UNIT — le journal est branché sur l'écran Konditionen", () => {
  it("① le helper du n°134, à l'identique : a===b muet, vide = « — », jamais bloquant", () => {
    expect(KOND).toMatch(/const journal = \(aktion, ref, vorher, nachher\) =>/);
    expect(KOND).toMatch(/if \(a === b\) return;/);
    expect(KOND).toMatch(/vorher == null \|\| vorher === "" \? "—"/);
    expect(KOND).toMatch(/try \{ logEreignis\(\{ domaene: "lohn", aktion, ref, vorher: a, nachher: b \}\); \} catch/);
  });

  it("② la frappe libre passe par `spur` (focus→blur) — une entrée par changement réel", () => {
    expect(KOND).toMatch(/const spur = \(k, aktion, ref\) =>/);
    expect(KOND).toMatch(/onFocus: \(e\) => \{ spurVorher\[k\] = e\.target\.value; \}/);
    expect(KOND).toMatch(/delete spurVorher\[k\]/);
  });

  it("③ la grille n°104 : chaque case dit contrat, catégorie, avant → après", () => {
    expect(KOND).toContain('"absenz-regel geaendert"');
    expect(KOND).toMatch(/vertragsart: v\.label, kategorie: z\.name/);
    expect(KOND).toMatch(/"bezahlt" : "unbezahlt"/);
  });

  it("④ « Standard » se journalise aussi — effacer une déviation EST une décision", () => {
    expect(KOND).toContain('"absenz-regeln standard"');
    expect(KOND).toMatch(/"abweichend", "Standard"/);
  });

  it("⑤ toutes les autres portes de l'onglet sont couvertes", () => {
    for (const aktion of ["nachweis-satz geaendert", "zuschlag-regel geaendert",
      "pausenregel geaendert", "pausenregel stufe entfernt", "pausenregel stufe hinzugefuegt",
      "lohn-regel geaendert", "grundlohn geaendert", "fester stundensatz geaendert"])
      expect(KOND, `porte « ${aktion} »`).toContain(`"${aktion}"`);
  });

  it("⑥ le sujet part dans `ref` — le seul champ que l'afficheur rend (leçon n°129)", () => {
    expect(KOND).toMatch(/\{ mitarbeiter: m\.name/);
    expect(KOND).toMatch(/\{ regel: r\.name \|\| "—", feld: "aktiv" \}/);
    expect(KOND).toMatch(/\{ stufe: String\(i \+ 1\)/);
  });
});

// ---------- UNIT — les deux écrans legacy de la même famille ----------
describe("n°226 · UNIT — la famille legacy est balayée", () => {
  it("⑦ ZuschlagConfig : Regeln (aktiv/name/prozent/art/von/bis/tage) et FEIERTAGE tracent", () => {
    for (const aktion of ["zuschlag-regel geaendert", "zuschlag-regel hinzugefuegt",
      "zuschlag-regel geloescht", "feiertag hinzugefuegt", "feiertag entfernt"])
      expect(ZUS, `porte « ${aktion} »`).toContain(`"${aktion}"`);
    expect(ZUS).toMatch(/domaene:"lohn"/);
    expect(ZUS).toMatch(/if\(a===b\)return/);
  });

  it("⑧ un férié qui entre ou sort nomme sa date — c'est lui qui paie le 🎌 (n°223)", () => {
    expect(ZUS).toMatch(/journal\("feiertag hinzugefuegt",\{datum:d\},"—",d\)/);
    expect(ZUS).toMatch(/journal\("feiertag entfernt",\{datum:d\},d,"—"\)/);
  });

  it("⑨ la Pausenregel des Stammdaten trace stufe par stufe, et « Standard » aussi", () => {
    for (const aktion of ["pausenregel geaendert", "pausenregel stufe entfernt",
      "pausenregel stufe hinzugefuegt", "pausenregel standard"])
      expect(STAMM, `porte « ${aktion} »`).toContain(`"${aktion}"`);
    expect(STAMM).toMatch(/pauseJournal/);
    expect(STAMM).toMatch(/if\(a===b\)return/);
  });
});

// ---------- KETTE — l'entrée écrite par l'écran traverse le vrai Verlauf ----------
//  AMONT (écran → module verlauf) : la forme exacte qu'émet la grille passe
//  par le VRAI logEreignis et atterrit dans le journal.
//  AVAL (module verlauf → lecteur d'écran) : verlaufListe("lohn") — ce que
//  consomme l'écran VERLAUF — rend l'entrée avec son ref intact, dans SON
//  domaine et pas ailleurs. Seul le magasin (I/O) est en mémoire (MEM).
describe("n°226 · KETTE — de la case cochée à l'écran du journal", () => {
  beforeEach(() => {
    for (const k of Object.keys(MEM)) delete MEM[k];
    setDemo(true);
  });

  it("⑩ AMONT : la forme émise par la grille atterrit dans le journal — avec QUI et QUAND", async () => {
    // L'état mesuré le 17.08 : un journal SANS la moindre entrée absenz.
    expect(((await verlaufListe("lohn")) || []).filter((e) => /absenz/.test(e.aktion || "")).length).toBe(0);
    // Le geste du défaut réel : décocher Urlaub pour Teilzeit 80 h.
    await logEreignis({ domaene: "lohn", aktion: "absenz-regel geaendert",
      ref: { vertragsart: "Teilzeit 80 h", kategorie: "Urlaub" },
      vorher: "bezahlt", nachher: "unbezahlt" });
    const lohn = await verlaufListe("lohn");
    const e = lohn.find((x) => x.aktion === "absenz-regel geaendert");
    expect(e, "l'entrée existe dans le domaine lohn").toBeTruthy();
    expect(e.ts, "QUAND — jamais un nom seul (cahier §1)").toBeTruthy();
    expect(e.akteur, "QUI — même sans session : « System », pas le néant").toBeTruthy();
    expect(e.vorher).toBe("bezahlt");
    expect(e.nachher).toBe("unbezahlt");
  });

  it("⑪ AVAL : le lecteur de l'écran rend le SUJET — contrat et catégorie, pas un id", async () => {
    await logEreignis({ domaene: "lohn", aktion: "absenz-regel geaendert",
      ref: { vertragsart: "Werkstudent 80 h", kategorie: "Urlaub" },
      vorher: "bezahlt", nachher: "unbezahlt" });
    const e = (await verlaufListe("lohn")).find((x) => x.aktion === "absenz-regel geaendert");
    expect(e.ref.vertragsart).toBe("Werkstudent 80 h");
    expect(e.ref.kategorie).toBe("Urlaub");
    // Et l'entrée reste dans SON canal : le domaine Material ne la voit pas.
    const fremd = (await verlaufListe("material")) || [];
    expect(fremd.find((x) => x.aktion === "absenz-regel geaendert")).toBeUndefined();
  });

  it("⑫ AVAL : « Standard » redevient lisible — la fin d'une déviation a un témoin", async () => {
    await logEreignis({ domaene: "lohn", aktion: "absenz-regeln standard",
      ref: { vertragsart: "Teilzeit 80 h" }, vorher: "abweichend", nachher: "Standard" });
    const e = (await verlaufListe("lohn")).find((x) => x.aktion === "absenz-regeln standard");
    expect(e.nachher).toBe("Standard");
    expect(e.ref.vertragsart).toBe("Teilzeit 80 h");
  });
});
