// ============================================================
//  n°473 — LE MIROIR SQL NE CONNAÎT PAS LES ANCIENNES GRAPHIES, ET DEUX
//  PORTES LUI EN ENVOYAIENT.
//
//  Trouvé le 12.10.2026 en contrôlant l'héritage du lot K8 (constat VT2609
//  n°56 du 11.09.2026 : « funktions_code normalise "375 HIB" en 375 et "100"
//  en 100 mais rend "HIBA" tel quel, alors que le catalogue de l'application
//  ramène HIBA sur 375 »).
//
//  CE QUI SE PASSAIT. Le serveur juge lui aussi le blocage par fonction
//  (`ma_gesperrte_funktionen`, `ma_voraussetzung_offen`) et compare les deux
//  côtés par `funktions_code` : le code à trois chiffres en tête, sinon
//  l'écriture nue en majuscules. Son commentaire dit en toutes lettres
//  pourquoi il n'embarque PAS la table des anciennes graphies : « normFunktion
//  les a déjà réécrites avant l'envoi au miroir ».
//
//  Or ce n'était vrai que par CONVENTION ENTRE APPELANTS. Les deux portes qui
//  écrivent ce que le miroir compare prenaient leur liste BRUTE :
//    · `dokumentTypSpeichern` — `voraussetzungFuerFunktionen` tel quel ;
//    · `funktionenSetzen`     — la Zuordnung telle quelle.
//  Leurs appelants d'aujourd'hui normalisent (l'écran, `funktionenBestaetigen`),
//  et c'est la seule raison pour laquelle le défaut dormait. Un « HIBA » entré
//  par un autre chemin serait resté « HIBA » au miroir : le serveur ne l'aurait
//  rapproché d'AUCUNE fonction, pendant que l'application le lit « 375 HIB ».
//  Deux juges, deux verdicts, sur qui peut travailler.
//
//  LE CORRECTIF ne touche pas au serveur (une migration est la main de
//  le propriétaire) et n'invente aucune règle : il rend VRAIE la phrase sur laquelle
//  le serveur compte déjà, en la faisant tenir par les portes plutôt que par
//  leurs appelants. `normCodes` ramène chaque graphie sur le libellé du
//  catalogue, sans doublon, triée par numéro.
//
//  CE BANC NE RETAPE PAS LA RÈGLE DU SERVEUR, IL LA LIT. Le motif de
//  `funktions_code` est extrait de la migration elle-même : si le serveur
//  change, ce banc change de sol tout seul.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { verwaltungRepository as V, VERWALTUNG_KEY } from "../repository.js";
import { FUNKTIONS_KATALOG, funktionsCode, normFunktion } from "../../../lib/funktionen.js";

const RACINE = join(import.meta.dirname, "..", "..", "..", "..");
const MIGRATION = "supabase/migrations/20260911100000_pruefungsschein_pro_funktion.sql";

// ------------------------------------------------------------
//  LA RÈGLE DU SERVEUR, LUE DANS LA MIGRATION.
//
//  `substring(btrim(p) from '<motif>')` rend le premier groupe ; à défaut,
//  `regexp_replace(upper(btrim(p)), '\s+', ' ', 'g')` rend l'écriture nue.
// ------------------------------------------------------------
const sql = readFileSync(join(RACINE, MIGRATION), "utf8");
const motiv = (() => {
  const m = /substring\(btrim\(coalesce\(p, ''\)\) from '([^']+)'\)/.exec(sql);
  if (!m) throw new Error("le motif de funktions_code n'est plus là où ce banc le lit");
  return new RegExp(m[1]);
})();
/** `public.funktions_code(p)`, joué sur la règle lue au serveur. */
const serverCode = (p) => {
  const s = String(p == null ? "" : p).trim();
  const m = motiv.exec(s);
  return m ? m[1] : s.toUpperCase().replace(/\s+/g, " ");
};

const typLegen = (funktionen) => V.dokumentTypSpeichern({
  name: "Prüfschein n473", kategorie: "pruefung", voraussetzungFuerFunktionen: funktionen });
const typLesen = async () => ((await sGet(VERWALTUNG_KEY, {})).dokumentTypen || [])
  .find((t) => t.name === "Prüfschein n473");

describe("n°473 · ce qui part au miroir porte le code que le miroir sait lire", () => {
  beforeEach(() => { setDemo(false); for (const k of Object.keys(MEM)) delete MEM[k]; setVerlaufAkteur(null); });

  it("① le motif du serveur est bien celui que ce banc croit lire", () => {
    expect(serverCode("375 HIB"), "le code en tête fait foi").toBe("375");
    expect(serverCode("375-HIB")).toBe("375");
    expect(serverCode("100")).toBe("100");
    expect(serverCode("3751"), "quatre chiffres n'est pas un code").toBe("3751");
    expect(sql, "et le serveur compte sur l'application pour les anciennes graphies")
      .toContain("normFunktion les a déjà réécrites avant");
  });

  it("② LE DÉFAUT, mesuré : une graphie brute est invisible au serveur", () => {
    for (const graphie of ["HIBA", "HELFER FA", "ASP", "BE", "SAKRA"]) {
      const app = funktionsCode(graphie);
      expect(app, `l'application sait lire ${graphie}`).toMatch(/^\d{3}$/);
      expect(serverCode(graphie), `le serveur ne sait PAS lire ${graphie}`).not.toBe(app);
    }
  });

  it("③ normalisée, la MÊME graphie se lit pareil des deux côtés — toutes", () => {
    const graphies = ["HIBA", "HELFER FA", "HELFER", "ASP", "BE", "ATWS B", "BUEP", "SAW",
      "SA-UV", "KOORDINATOR", "MOLF", "HFE", "sakra", " 150 SA ", "375-HIB"];
    for (const g of graphies) {
      const app = funktionsCode(g);
      expect(app, `${g} désigne une fonction`).toBeTruthy();
      expect(serverCode(normFunktion(g)), `${g} → ${normFunktion(g)}`).toBe(app);
    }
    // Et le catalogue entier, pour que l'ajout d'une treizième ligne le dise.
    for (const f of FUNKTIONS_KATALOG)
      expect(serverCode(normFunktion(f.code)), f.code).toBe(f.code);
  });

  it("④ la porte du catalogue écrit la graphie du catalogue, et ne perd rien", async () => {
    await typLegen(["HIBA", "helfer fa", "100 SI"]);
    const t = await typLesen();
    expect(t.voraussetzungFuerFunktionen, "la même fonction deux fois ne compte qu'une, et le tri est par numéro")
      .toEqual(["100 SI", "375 HIB"]);
    for (const f of t.voraussetzungFuerFunktionen)
      expect(serverCode(f), `le serveur lit ${f}`).toMatch(/^\d{3}$/);
  });

  it("⑤ ce que le catalogue ne reconnaît pas est NOMMÉ au Verlauf, et la fiche vit", async () => {
    setVerlaufAkteur({ name: "le propriétaire", rolle: "verwaltung" });
    await typLegen(["HIBA", "Kranführer"]);
    const t = await typLesen();
    expect(t, "une ligne illisible ne condamne pas la fiche").toBeTruthy();
    expect(t.voraussetzungFuerFunktionen).toEqual(["375 HIB"]);
    const e = (await verlaufListe()).find((x) => x.aktion === "dokumenttyp_angelegt");
    expect(e, "la création est tracée").toBeTruthy();
    expect(e.details.funktionenVerworfen, "ce qui tombe se lit, au lieu d'être tu").toEqual(["Kranführer"]);
    expect(e.details.funktionen).toEqual(["375 HIB"]);
  });

  it("⑥ la porte de la Zuordnung : la graphie du catalogue, le refus net, et le vide permis", async () => {
    const ecrit = await V.funktionenSetzen("m01", ["HIBA", "SAKRA"]);
    expect(ecrit, "ce qui est rendu est ce qui est ÉCRIT").toEqual(["150 SA", "375 HIB"]);
    expect(((await sGet(VERWALTUNG_KEY, {})).maFunktionen || {}).m01).toEqual(["150 SA", "375 HIB"]);
    await expect(V.funktionenSetzen("m01", ["Kranführer"]), "pas de fonction sans code")
      .rejects.toThrow(/Katalog/);
    expect(await V.funktionenSetzen("m01", []), "déclasser un homme reste un geste").toEqual([]);
    expect(((await sGet(VERWALTUNG_KEY, {})).maFunktionen || {}).m01).toEqual([]);
  });
});
