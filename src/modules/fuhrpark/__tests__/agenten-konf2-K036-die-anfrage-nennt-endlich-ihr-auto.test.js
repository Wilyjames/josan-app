// ============================================================
//  K036 — « S46 : LA DEMANDE PEUT NOMMER SA VOITURE ».
//  LA PORTE LE POUVAIT DEPUIS S46 ; L'ÉCRAN, LUI, NE LE POUVAIT PAS.
//
//  LE ROUGE DE CONFIRMATION (KONF2, voie 2, deux passages) :
//    « La boîte "Fahrzeug anfragen" ne porte AUCUN select de véhicule. […]
//      L'UNIQUE appelant réel (App.jsx) envoie {maId,maName,grund} SANS
//      fahrzeugId — vérifié exhaustivement en source. Confirmé à l'écran deux
//      fois. » → `ecran_manquant: true`.
//
//  ET LE ROUGE ÉTAIT JUSTE. Le registre K036 promet : « `fahrzeugAnfrage-
//  Stellen({…, fahrzeugId})` optionnel (+ `kennzeichen` figé à la création) ;
//  un id inconnu du parc est ignoré, pas refusé ». Tout cela EXISTE dans
//  `repository.js` et se mesure ici (bloc ①). Mais un champ que personne ne
//  remplit jamais n'est pas une promesse tenue : `frage()` — la boîte de la
//  maison — ne sait porter qu'UN texte libre, jamais une liste. Le seul geste
//  d'homme qui ouvrait cette porte partait donc TOUJOURS sans véhicule, et la
//  cascade de S46 (« 1 offene Fahrzeug-Anfrage » au tableau d'impact, fermée
//  avec « Fahrzeug entfernt ») ne pouvait JAMAIS se déclencher en vrai : elle
//  n'était vraie qu'au banc, sur des demandes fabriquées par les tests.
//
//  LE GESTE DE CETTE PASSE : la boîte n'est plus un `frage()`. Elle est rendue
//  dans `MaFahrzeugPanel` avec SON select — le véhicule d'abord, le motif
//  ensuite — et sa valeur descend jusqu'à la porte sous le nom `fahrzeugId`.
//  Le vide reste le défaut : on n'accroche pas la demande d'un homme à une
//  voiture qu'il n'a pas nommée (`""` → `null`, mesuré au bloc ①).
//
//  RIEN N'A ÉTÉ TOUCHÉ DANS `repository.js` : la porte était bonne. On répare
//  à la porte d'abord — ici il n'y avait rien à y réparer, et ce banc le PROUVE
//  avant de regarder l'écran, au lieu de l'affirmer.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo, sSet } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { fuhrparkRepository, FUHRPARK_KEY } from "../repository.js";
import { _resetDemo } from "../../notifications/repository.js";

const ETAT = {
  fahrzeuge: [
    { id: "FZ-412", kennzeichen: "P-FZ-HAN-JS-412", typ: "auto", name: "P-VW Crafter", status: "werkstatt" },
    { id: "FZ-88", kennzeichen: "P-FZ-HAN-JS-88", typ: "auto", name: "P-Ersatzwagen", status: "verfuegbar" },
  ],
  protokolle: [], dokumente: [], ereignisse: [], zuordnungen: [], kfzKosten: [],
  versicherungen: [], einstellungen: {}, fuehrerscheine: {}, fahrzeugAnfragen: [],
};

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
  setVerlaufAkteur({ name: "Wilfrid", rolle: "Administrator" });
  await sSet(FUHRPARK_KEY, JSON.parse(JSON.stringify(ETAT)));
});

// ------------------------------------------------------------
//  ① LA PORTE — elle tenait déjà, et on le mesure AVANT de toucher l'écran.
// ------------------------------------------------------------
describe("K036 · ① la porte savait déjà nommer la voiture — ce n'est pas elle qui manquait", () => {
  it("① le `fahrzeugId` que l'écran envoie est reçu, et le Kennzeichen se fige à la création", async () => {
    const a = await fuhrparkRepository.fahrzeugAnfrageStellen({
      maId: "P-KETTE-MA2", maName: "P-Kette Zwei", grund: "Ersatz für den Crafter", fahrzeugId: "FZ-412" });
    expect(a.fahrzeugId).toBe("FZ-412");
    expect(a.kennzeichen, "figé : la demande se relit même après la mort du véhicule")
      .toBe("P-FZ-HAN-JS-412");
    expect(a.status).toBe("offen");
  });

  it("② LE CAS DU SELECT LAISSÉ VIDE : `\"\"` devient `null`, jamais un lien mort", async () => {
    // C'est EXACTEMENT ce que l'écran envoie quand l'homme ne choisit rien :
    // `anfrage.fahrzeugId || null`. La demande générale ne change pas d'un
    // cheveu — c'est la garantie que ce geste n'abîme pas l'existant.
    const vide = await fuhrparkRepository.fahrzeugAnfrageStellen({
      maId: "P-KETTE-MA2", maName: "P-Kette Zwei", grund: "Brauche ein Auto für Montag",
      fahrzeugId: null });   // = ce que `anfrage.fahrzeugId || null` rend pour un select vide (P1, 10.09 : expression constante interdite par eslint)
    expect(vide.fahrzeugId).toBe(null);
    expect(vide.kennzeichen).toBe(null);
  });

  it("③ un id inconnu du parc est ignoré, pas refusé — le cri de l'homme ne se perd pas", async () => {
    const a = await fuhrparkRepository.fahrzeugAnfrageStellen({
      maId: "P-KETTE-MA2", maName: "P-Kette Zwei", grund: "Irgendein Auto", fahrzeugId: "FZ-GIBTS-NICHT" });
    expect(a.fahrzeugId, "aucun lien mort").toBe(null);
    expect((await fuhrparkRepository.uebersicht()).fahrzeugAnfragen,
      "mais la demande est bel et bien enregistrée").toHaveLength(1);
  });

  it("④ le motif reste Pflicht à la porte — le bouton grisé de l'écran ne fait que le redire", async () => {
    await expect(fuhrparkRepository.fahrzeugAnfrageStellen({
      maId: "P-KETTE-MA2", maName: "P-Kette Zwei", grund: "   ", fahrzeugId: "FZ-412" }))
      .rejects.toThrow("Grund ist Pflicht");
  });

  it("⑤ le véhicule visé se relit au Verlauf — la ligne que la cascade lira plus tard", async () => {
    await fuhrparkRepository.fahrzeugAnfrageStellen({
      maId: "P-KETTE-MA2", maName: "P-Kette Zwei", grund: "Ersatz für den Crafter", fahrzeugId: "FZ-412" });
    const zeile = (await verlaufListe()).find((l) => l.aktion === "fahrzeug_anfrage_gestellt");
    expect(zeile.details.fahrzeugId).toBe("FZ-412");
    expect(zeile.details.kennzeichen).toBe("P-FZ-HAN-JS-412");
  });
});

// ------------------------------------------------------------
//  ② L'ÉCRAN — la cellule que le mesureur a lue vide deux fois.
//
//  La fenêtre de lecture est BORNÉE PAR LE LANGAGE, jamais par un nombre de
//  signes : la leçon de S46 (une fenêtre `slice(i, i+3200)` est passée à 508
//  signes d'un rouge muet quand le code a grossi). Une clause de SANTÉ vérifie
//  d'abord que la fenêtre est bien le composant — sinon ce banc pourrait
//  rendre vert en lisant le vide.
// ------------------------------------------------------------
const QUELLE = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");
const ANFANG = QUELLE.indexOf("function MaFahrzeugPanel(");
const REST = ANFANG < 0 ? "" : QUELLE.slice(ANFANG + 24);
const ENDE = REST.search(/\r?\nfunction /);
const PANEL = ANFANG < 0 || ENDE < 0 ? "" : QUELLE.slice(ANFANG, ANFANG + 24 + ENDE);
// La BOÎTE elle-même : de son ouverture conditionnelle au sheet qui la suit.
const BOX_A = PANEL.indexOf("{anfrage&&<div className=\"modal-bg\"");
const BOX_B = PANEL.indexOf("{sheetFz&&<FahrzeugProtokollSheet");
const BOX = BOX_A < 0 || BOX_B < 0 || BOX_B < BOX_A ? "" : PANEL.slice(BOX_A, BOX_B);

describe("K036 · ② l'écran — la boîte « Fahrzeug anfragen » porte enfin son select", () => {
  it("⓪ SANTÉ DE L'INSTRUMENT : la fenêtre lue EST le composant, et la boîte EST dedans", () => {
    expect(ANFANG, "MaFahrzeugPanel introuvable — la fenêtre serait vide").toBeGreaterThan(0);
    expect(ENDE, "la borne de fin (prochaine fonction de tête) est introuvable").toBeGreaterThan(0);
    expect(PANEL).toContain("MEIN FAHRZEUG");
    expect(PANEL).toContain("Fahrzeug anfragen");
    expect(PANEL.length, "une fenêtre qui déborderait sur tout le fichier ne prouverait rien")
      .toBeLessThan(20000);
    expect(BOX.length, "la boîte doit être un bloc réel, pas une chaîne vide").toBeGreaterThan(400);
  });

  it("① LE CŒUR DU ROUGE : un `<select>` de véhicules vit DANS la boîte", () => {
    expect(BOX, "c'est la cellule que le mesureur a lue vide deux fois").toContain("<select");
    expect(BOX).toContain("id=\"ma-anfrage-fz\"");
    expect(BOX, "et il est nourri par le parc, pas par une liste écrite en dur")
      .toContain("(fp.fahrzeuge||[])");
    expect(BOX, "chaque voiture porte sa plaque").toContain("f.kennzeichen");
  });

  it("② le choix DESCEND jusqu'à la porte sous le nom `fahrzeugId` — sinon le select serait un décor", () => {
    expect(PANEL).toContain("fp.fahrzeugAnfrageStellen({maId:me?.id,maName:me?.name,grund:g,");
    expect(PANEL).toContain("fahrzeugId:anfrage.fahrzeugId||null");
    expect(BOX, "et le select écrit bien CE champ-là")
      .toContain("setAnfrage(a=>a&&{...a,fahrzeugId:e.target.value})");
  });

  it("③ le vide est le DÉFAUT et la PREMIÈRE option — on n'accroche personne à une voiture non nommée", () => {
    expect(PANEL, "l'état neuf de la boîte part sans véhicule")
      .toContain("setAnfrage({fahrzeugId:\"\",grund:\"\",busy:false})");
    expect(BOX).toContain("<option value=\"\">");
    expect(BOX.indexOf("<option value=\"\">"), "et elle vient AVANT les voitures")
      .toBeLessThan(BOX.indexOf(".map(f=><option"));
  });

  it("④ le motif reste obligatoire À L'ÉCRAN aussi — le bouton refuse de partir sans lui", () => {
    expect(BOX).toContain("Wofür brauchst du ein Fahrzeug? (Zeitraum, Baustelle, Grund — Pflicht)");
    expect(BOX).toContain("disabled={anfrage.busy||!anfrage.grund.trim()}");
    expect(PANEL, "et la fonction d'envoi ne part pas non plus sur un motif blanc")
      .toContain("if(!g)return;");
  });

  it("⑤ LA PREUVE PAR L'ABSENCE : la demande de véhicule ne passe PLUS par `frage()`", () => {
    // `frage()` ne sait pas porter de liste : tant que la demande passait par
    // elle, le select était structurellement impossible. Il n'en reste qu'UN
    // dans ce composant — celui de « Panne melden », qui n'a rien à choisir.
    const restants = PANEL.split("await frage({").length - 1;
    expect(restants, "un seul `frage()` doit subsister dans le panneau").toBe(1);
    expect(PANEL.slice(PANEL.indexOf("await frage({")), "et c'est celui de la panne")
      .toContain("Panne melden");
    expect(BOX, "la boîte de la demande, elle, n'en contient aucun").not.toContain("frage({");
  });

  it("⑥ la boîte ne se referme pas sous les doigts pendant l'envoi (S46 : pas de bouton mort non plus)", () => {
    expect(PANEL).toContain("const anfrageSchliessen=()=>setAnfrage(a=>(a&&a.busy?a:null));");
    expect(BOX, "le fond ne ferme qu'en passant par cette porte").toContain("&&anfrageSchliessen()");
    expect(BOX, "et l'envoi dit qu'il travaille").toContain("Wird gesendet");
  });
});
