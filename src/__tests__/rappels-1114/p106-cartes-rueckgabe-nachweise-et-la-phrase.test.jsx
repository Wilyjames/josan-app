// ============================================================
//  P106 (train 42, couloir C-KOMM) — RAPPELS, 14.11.2026. FEU de CTRL 18:01Z.
//
//  L'ITEM (TRAIN-42.txt l.74, PLAN-3 l.131, source « preuves-ma-v22-k5 ») :
//  « Tâches MA : cartes Rückgabe / Nachweise ; phrase Sakra-Kanal (GF, Admin,
//  Teamleitung écrivent aussi) ».
//
//  CE QUE LA MESURE AVAIT DONNÉ, avant d'écrire une ligne :
//   · `rueckgabeKarte` (todoKarten.js:104) et `nachweisKarte` (:118) existent
//     depuis le 07.11 et PERSONNE ne les appelait (grep hors bancs : 0) ;
//   · un `dokument_anfordern` produit déjà une carte (HEIM_ABTEILUNG le porte,
//     F08 du 11.11) mais SANS AUCUN BOUTON : il n'a pas d'entrée dans
//     ANFORDERUNG_TYP, donc `t.fluss` est null, donc `tab` est null, donc la
//     dernière branche de `anforderungKarte` ne pose rien. Le Mitarbeiter
//     lisait « envoie ce document » sans rien pour le faire. C'est le TÉMOIN
//     du défaut, clause ② ci-dessous ;
//   · la phrase du Sakra-Kanal ne nomme que « LN-Management », alors que le
//     canal a quatre membres permanents (PLAN-V2.md l.68).
//
//  ARBITRAGES DE CTRL (18:01Z), suivis à la lettre :
//   · UNE clé AUS pour tout l'item (`chat:ma_todo_rueckgabe_nachweise_sakra`) ;
//     AUS = l'écran d'aujourd'hui, octet pour octet ;
//   · l'Abteilung d'un `dokument_anfordern` reste « einsatzleitung » — aucun
//     déplacement de fil sans décision ;
//   · la phrase vient MOT POUR MOT de PLAN-V2.md l.68, rien d'inventé : la
//     clause ① le vérifie en LISANT ce fichier, pour que le texte de l'écran
//     reste attaché à sa source.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { SAKRA_KANAL_TEXT, SAKRA_KANAL_HINWEIS_ERWEITERT, sakraKanalHinweis } from "../../modules/chat/maKanaele/kanaele.js";
import { anforderungKarte, rueckgabeKartenAus, KARTEN_TEXT } from "../../modules/chat/maKanaele/todoKarten.js";
import { P106_SCHALTER } from "../../modules/chat/maKanaele/p106Schalter.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import MaTodoKarten from "../../modules/chat/maKanaele/MaTodoKarten.jsx";

const PLAN = readFileSync(new URL("../../../PLAN-V2.md", import.meta.url), "utf8").split("\n");
const labels = (k) => (k.knoepfe || []).map((b) => b.label);
afterEach(() => { _readFromFuerBank(null); });

describe("P106 ① — la phrase du Sakra-Kanal nomme qui écrit vraiment", () => {
  it("la source est dans le dépôt, pas dans ma tête : PLAN-V2.md l.68", () => {
    expect(PLAN[67], "la ligne 68 du plan").toContain("membres permanents : Chefin/GF, Admin, Teamleiter, LN-Manager");
  });

  it("AUS (le Standard) : la phrase d'aujourd'hui, au signe près", () => {
    expect(sakraKanalHinweis({ an: false })).toBe(SAKRA_KANAL_TEXT.hinweis);
    expect(sakraKanalHinweis({ an: false }), "elle ne nomme personne d'autre").not.toMatch(/GF|Admin|Teamleiter/);
  });

  it("AN : les quatre membres permanents, écrits comme le plan les écrit", () => {
    const h = sakraKanalHinweis({ an: true });
    expect(h).toBe(SAKRA_KANAL_HINWEIS_ERWEITERT);
    for (const wer of ["LN-Management", "Chefin/GF", "Admin", "Teamleiter"]) expect(h, wer).toContain(wer);
    // la seconde phrase ne bouge pas d'un signe : c'est le Wortlaut de la maquette
    expect(h).toContain("Du bist Sakra und für den Leistungsnachweis der Schicht verantwortlich.");
    // et les trois noms ajoutés sont ceux du plan, pas des synonymes
    for (const wer of ["Chefin/GF", "Admin", "Teamleiter"]) expect(PLAN[67], wer).toContain(wer);
  });

  it("la VRAIE porte est la clé : sans surcharge, c'est `read_from` qui décide", () => {
    _readFromFuerBank(null);
    expect(sakraKanalHinweis(), "clé absente = AUS").toBe(SAKRA_KANAL_TEXT.hinweis);
    _readFromFuerBank({ [P106_SCHALTER]: "aus" });
    expect(sakraKanalHinweis(), "toute autre valeur = AUS").toBe(SAKRA_KANAL_TEXT.hinweis);
    _readFromFuerBank({ [P106_SCHALTER]: "an" });
    expect(sakraKanalHinweis(), "EIN = « an »").toBe(SAKRA_KANAL_HINWEIS_ERWEITERT);
    expect(P106_SCHALTER, "le nom de la clé est déclaré, pas deviné").toBe("chat:ma_todo_rueckgabe_nachweise_sakra");
  });
});

const DOK = { id: "anf-dok-1", typ: "dokument_anfordern", titel: "G25 erneuern",
  von_name: "Vera Verwaltung", details: { dokument: "G25", text: "Bitte bis Freitag hochladen" },
  faelligkeit: { gruppe: "diese_woche", etikett: "Diese Woche" } };

describe("P106 ② — une demande de document a enfin sa porte (et le témoin du défaut)", () => {
  it("AUS : la carte EXISTE et n'a AUCUN bouton — c'est le défaut, mesuré", () => {
    const k = anforderungKarte(DOK, { an: false });
    expect(k, "la carte est bien peinte aujourd'hui").not.toBeNull();
    expect(k.titel, "le titre vient du serveur").toBe("G25 erneuern");
    expect(k.knoepfe, "aucune porte : le Mitarbeiter ne peut rien faire").toEqual([]);
    expect(k.abteilung).toBe("einsatzleitung");
  });

  it("AN : un seul bouton, vers Profil (Meine Nachweise) — la cible tranchée en D1", () => {
    const k = anforderungKarte(DOK, { an: true });
    expect(labels(k)).toEqual([KARTEN_TEXT.nachweise]);
    expect(labels(k)).toEqual(["Nachweise hochladen"]);
    expect(k.knoepfe[0].ziel, "TRANCHÉ D1 : Dokument senden → Profil").toBe("profil");
    expect(k.knoepfe[0].antwort, "aucune réponse serveur directe : on va à l'écran").toBeUndefined();
    expect(k.abteilung, "le fil ne bouge pas (arbitrage CTRL)").toBe("einsatzleitung");
    expect(k.zeilen, "le document demandé est nommé").toContain("Dokument: G25");
  });

  it("aucun autre type ne change, dans AUCUN des deux états", () => {
    const roh = (typ) => ({ id: "a-" + typ, typ, von_name: "Eva Einsatz", details: { text: "x" }, faelligkeit: {} });
    for (const an of [false, true]) {
      expect(labels(anforderungKarte(roh("schicht_bestaetigen"), { an })), `an=${an}`).toEqual(["Bestätigen", "Ablehnen"]);
      expect(labels(anforderungKarte(roh("tankbeleg_anfordern"), { an })), `an=${an}`).toEqual(["Beleg jetzt senden"]);
      expect(labels(anforderungKarte(roh("ln_anfordern"), { an })), `an=${an}`).toEqual(["LN jetzt senden"]);
      expect(anforderungKarte({ id: "x", typ: "inconnu" }, { an }), `an=${an}`).toBeNull();
    }
  });

  it("un `dokument_anfordern` qui porte DÉJÀ un fluss garde sa cible, sous AN comme sous AUS", () => {
    const mitFluss = { ...DOK, fluss: "kraftstoff" };   // FLUSS_ZIEL.kraftstoff = "tank"
    for (const an of [false, true]) {
      expect(anforderungKarte(mitFluss, { an }).knoepfe[0].ziel, `an=${an}`).toBe("tank");
    }
  });
});

//  Le décor des positions : la date de retour est posée par la Materialwirtschaft
//  SUR LA SORTIE (bewegung ausgabe · rueckgabeBis), et l'écran Material du MA la
//  lit déjà ainsi (maB3/MaterialMa.jsx:57-59, MT-04). Mêmes formes ici.
const POS = [{ artikelId: "art-funk", name: "Funkgerät DP4400", baustelle: "BS-007", menge: 1 },
  { artikelId: "art-weste", name: "Warnweste", baustelle: "BS-007", menge: 2 }];
const BEW = [
  { typ: "ausgabe", artikelId: "art-funk", baustelle: "BS-007", empfaenger: "Anna Eins", rueckgabeBis: "2026-11-12T12:00:00Z", ts: "2026-11-02T08:00:00Z" },
  { typ: "ausgabe", artikelId: "art-weste", baustelle: "BS-007", empfaenger: "Anna Eins", ts: "2026-11-02T08:00:00Z" },   // sans date de retour
];

describe("P106 ③ — les cartes Rückgabe, depuis la lecture qui existe déjà", () => {
  it("AUS : aucune carte", () => {
    expect(rueckgabeKartenAus(POS, BEW, "Anna Eins", { an: false })).toEqual([]);
  });

  it("AN : une carte pour la position qui porte une date, et une seule", () => {
    const k = rueckgabeKartenAus(POS, BEW, "Anna Eins", { an: true });
    expect(k).toHaveLength(1);
    expect(k[0].titel).toBe("Funkgerät DP4400");
    expect(k[0].zeilen, "la vraie date de la sortie, lue, pas devinée").toEqual(["Zurück bis 12.11.2026"]);
    expect(labels(k[0])).toEqual(["Jetzt zurückbringen", "Bitte abholen"]);
    expect(k[0].abteilung, "la carte va au fil Material").toBe("material");
    expect(k[0].id, "l'id est la clef de la position : <artikelId>|<baustelle>").toBe("rk:art-funk|BS-007");
    expect(k[0].knoepfe[1].vorlage, "« Bitte abholen » reste un début de message, pas un envoi").toBe("Bitte abholen: Funkgerät DP4400");
  });

  it("la date d'un AUTRE porteur ne devient pas la mienne", () => {
    const bew = [{ ...BEW[0], empfaenger: "Bert Zwei" }];
    expect(rueckgabeKartenAus(POS, bew, "Anna Eins", { an: true })).toEqual([]);
  });

  it("une date posée sur une AUTRE Baustelle ne compte pas pour celle-ci", () => {
    const bew = [{ ...BEW[0], baustelle: "BS-999" }];
    expect(rueckgabeKartenAus(POS, bew, "Anna Eins", { an: true })).toEqual([]);
  });

  it("la DERNIÈRE sortie gagne, comme sur l'écran Material", () => {
    const bew = [BEW[0], { ...BEW[0], rueckgabeBis: "2026-11-20T12:00:00Z", ts: "2026-11-05T08:00:00Z" }];
    expect(rueckgabeKartenAus(POS, bew, "Anna Eins", { an: true })[0].zeilen).toEqual(["Zurück bis 20.11.2026"]);
  });

  it("sans nom, sans positions, sans mouvements : rien, et aucune exception", () => {
    for (const essai of [[POS, BEW, ""], [null, null, "Anna Eins"], [[{}], BEW, "Anna Eins"]])
      expect(rueckgabeKartenAus(essai[0], essai[1], essai[2], { an: true })).toEqual([]);
  });

  it("la carte se rend à l'écran, avec ses deux boutons — et rien sous Nur-Ansicht", () => {
    const k = rueckgabeKartenAus(POS, BEW, "Anna Eins", { an: true });
    const html = renderToStaticMarkup(<MaTodoKarten anfang={k} abteilung="material" />);
    expect(html).toContain('data-anker="team.ma.todo-karte"');
    expect(html).toContain("Funkgerät DP4400");
    expect(html).toContain("Jetzt zurückbringen</button>");
    expect(html).toContain("Bitte abholen</button>");
    expect(renderToStaticMarkup(<MaTodoKarten anfang={k} abteilung="material" nurLesen />), "au nom d'un autre : rien").toBe("");
    expect(renderToStaticMarkup(<MaTodoKarten anfang={k} abteilung="einsatzleitung" />), "pas dans un autre fil").toBe("");
  });
});
