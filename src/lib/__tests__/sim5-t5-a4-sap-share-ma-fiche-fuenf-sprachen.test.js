// ============================================================
//  TRAIN 5 · A4 (#3) — LA SAP-NUMMER ET LA SHARE-ID, DEUX CHAMPS
//  D'INFORMATION DE LA FICHE DU MITARBEITER.
//
//  Mot de Wilfrid (22.10, 23 h 55) : « le sap nummer et le share id doivent se
//  retrouver sur la fiche d info de chaque mitarbeiter ». Le train 3 a posé la
//  lecture « Schicht » (0e2592a2d, banc `sim5-a4-sap-share-ma-karte` : les
//  numéros du JOUR sur la carte de Schicht — inchangé ici). L'ordre du train 5
//  pose la fiche elle-même : deux champs, SUR LE MODÈLE DES AUTRES CHAMPS
//  STAMMDATEN — qui écrit (la Disposition, par `upd`, comme l'e-mail), comment
//  ça se sauvegarde (la fiche ; en tables, la colonne `weitere`), qui lit (le
//  Mitarbeiter, sur SA fiche, en lecture seule).
//
//  REPRIS D'UN BANC LAISSÉ PAR UN AGENT PRÉCÉDENT (non suivi,
//  `sim5-t5-a4-sap-share-whatsapp-und-fuenf-sprachen.test.js`) : sa partie
//  « cinq langues » était juste et reste (⑤) — « Share-ID » sortait un VERBE
//  (fr « Partager l'identifiant », pl « Udostępnij identyfikator », ro
//  « Partajați ID-ul » : « partagez ! »), et « SAP-Nr. (FWD) » sortait
//  « SAP hayır. (İLERİ) » (tr : « SAP non. (EN AVANT) ») ou « nr SAP (do
//  przodu) » (pl : « en avant »). Sa partie WhatsApp et son compte de lignes
//  de `planNachricht.js` ne sont PAS repris : ils prolongeaient la lecture
//  « Schicht », que l'ordre du train 5 ne demande pas.
//
//  DONNÉES INVENTÉES : « Sam Sakra », « SAP-4711 », « SH-99 ».
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import auto from "../../i18n.auto.js";
import { MA_KENNUNGEN, maKennungen, kennungWert } from "../maKennungen.js";
import { stammdatenTeilen, maZeileBauen, ficheAusZeile } from "../../data/repositories/stammdatenTabellen.js";

const APP = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");
const L = ["fr", "en", "tr", "pl", "ro"];

describe("T5 · A4 ① deux champs nommés de la fiche — jamais inventés", () => {
  it("les deux champs, dans l'ordre, avec leurs libellés du dictionnaire", () => {
    expect(MA_KENNUNGEN.map((k) => k.feld)).toEqual(["sapNr", "shareId"]);
    expect(MA_KENNUNGEN.map((k) => k.label)).toEqual(["SAP-Nr.", "Share-ID"]);
  });
  it("une fiche qui les porte les rend ; une fiche qui ne les porte pas rend du VIDE (l'écran dit « — »)", () => {
    const voll = maKennungen({ id: "m1", name: "Sam Sakra", sapNr: "  SAP-4711 ", shareId: "SH-99" });
    expect(voll.map((k) => k.wert)).toEqual(["SAP-4711", "SH-99"]);
    const leer = maKennungen({ id: "m2", name: "Hugo Helfer" });
    expect(leer.map((k) => k.wert)).toEqual(["", ""]);
    expect(maKennungen(null).map((k) => k.wert)).toEqual(["", ""]);
  });
  it("jamais l'un pour l'autre : une Share-ID absente ne se remplit pas du SAP", () => {
    const k = maKennungen({ sapNr: "SAP-4711" });
    expect(k[0].wert).toBe("SAP-4711");
    expect(k[1].wert).toBe("");
  });
  it("la saisie se nettoie sans se « corriger » : bords et blancs doublés, rien d'autre", () => {
    expect(kennungWert("  SH  99 ")).toBe("SH 99");
    expect(kennungWert(undefined)).toBe("");
  });
});

describe("T5 · A4 ② QUI ÉCRIT : la Disposition, par la même porte que les autres champs Stammdaten", () => {
  it("la ligne du Mitarbeiter écrit les deux champs par `upd` (Verlauf `mitarbeiter_geaendert`, refus nommé)", () => {
    expect(APP).toMatch(/onSpeichern=\{v=>upd\(m\.id,"sapNr",kennungWert\(v\)\)\}/);
    expect(APP).toMatch(/onSpeichern=\{v=>upd\(m\.id,"shareId",kennungWert\(v\)\)\}/);
    expect(APP).toContain('data-testid="stammdaten-ma-sapnr"');
    expect(APP).toContain('data-testid="stammdaten-ma-shareid"');
  });
  it("l'en-tête les nomme APRÈS « Urlaub/J. » : la colonne Sprache reste la 6e (banc S21)", () => {
    expect(APP).toContain('<th>{tt("Sprache / Language")}</th><th>{tt("Urlaub/J.")}</th><th>{tt("SAP-Nr.")}</th><th>{tt("Share-ID")}</th>');
  });
  it("la cellule en carte porte son libellé (`data-lbl`), comme ses voisines", () => {
    expect(APP).toMatch(/<td data-lbl=\{tt\("SAP-Nr\."\)\}><StammTextFeld/);
    expect(APP).toMatch(/<td data-lbl=\{tt\("Share-ID"\)\}><StammTextFeld/);
  });
});

describe("T5 · A4 ③ COMMENT ÇA SE SAUVEGARDE : la fiche, et en tables la colonne `weitere`, à l'identique", () => {
  it("aller-retour fiche → ligne `mitarbeiter` → fiche : les deux numéros reviennent intacts, sans migration", () => {
    const sd = { mitarbeiter: [{ id: "m1", name: "Sam Sakra", sapNr: "SAP-4711", shareId: "SH-99" }] };
    const { satz } = stammdatenTeilen(sd);
    const row = maZeileBauen(satz.mitarbeiter[0]);
    expect(row.weitere).toEqual({ sapNr: "SAP-4711", shareId: "SH-99" });
    const fiche = ficheAusZeile(row);
    expect(fiche.sapNr).toBe("SAP-4711");
    expect(fiche.shareId).toBe("SH-99");
  });
});

describe("T5 · A4 ④ QUI LIT : le Mitarbeiter, sur SA fiche, en lecture seule", () => {
  it("« MEINE DATEN » peint les deux lignes nommées, « — » si vide, sans champ de saisie", () => {
    expect(APP).toContain('{maKennungen(me).map(k=><div key={k.feld} className="prof-row" data-testid={"ma-profil-"+k.anker}><span>{tt(k.label)}</span><b>{k.wert||"—"}</b></div>)}');
  });
  it("le 1:1 : App.jsx garde ses 22593 lignes (aucune citation par numéro ne se décale)", () => {
    expect(APP.split("\n").length).toBe(22594);
  });
});

describe("T5 · A4 ⑤ les libellés sont des NOMS dans les cinq langues, pas des verbes", () => {
  it("chaque libellé existe dans les cinq blocs", () => {
    for (const k of ["SAP-Nr.", "Share-ID", "SAP-Nr. (FWD)", "Share-ID (FWD)", "🔗 Share-ID:"])
      for (const l of L) expect(auto[l][k], `${l} · ${k}`).toBeTruthy();
  });
  it("« Share-ID » garde le nom du numéro — il n'ordonne pas de partager", () => {
    const verbe = /partag|udostępn|partaja|distribui/i;
    for (const l of L) {
      expect(auto[l]["Share-ID"], l).not.toMatch(verbe);
      expect(auto[l]["Share-ID (FWD)"], l).not.toMatch(verbe);
      expect(auto[l]["🔗 Share-ID:"], l).not.toMatch(verbe);
      expect(auto[l]["Share-ID"], `${l} : le nom du numéro reste lisible`).toMatch(/share/i);
    }
  });
  it("« SAP-Nr. (FWD) » dit le numéro et le sigle FWD — ni « non », ni « en avant »", () => {
    for (const l of L) {
      expect(auto[l]["SAP-Nr. (FWD)"], l).toMatch(/SAP/);
      expect(auto[l]["SAP-Nr. (FWD)"], l).toContain("(FWD)");
      expect(auto[l]["SAP-Nr. (FWD)"], l).not.toMatch(/hayır|İLERİ|do przodu|AVN/);
    }
  });
});
