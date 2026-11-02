// ============================================================
//  SIM5 · ABW-S010 — « ＋ Typ », Name, Speichern : AUCUNE LIGNE.
//
//  CE QUE L'ECRAN A MONTRE (SIM5-2026-10-21, profil Verwaltung, /dokumente,
//  build index-DDW1eYaE.js, reproduit deux fois par la ligne de mesure S1,
//  dossier RUN/ist/kapitel-03.json instance S010.P02) : le formulaire bleu du
//  registre des Dokumenttypen, un Name saisi, le bouton « Speichern » actif,
//  cliqué — et apres 30 s : aucune ligne neuve, le formulaire toujours ouvert,
//  aucune ecriture `state:verwaltung` au journal reseau, et — selon la sonde —
//  aucun toast.
//
//  CE BANC REJOUE LE CHEMIN DU COMPOSANT, pas une idee de ce chemin : l'objet
//  `form` est construit EXACTEMENT comme `VerwaltungBereich.jsx` le batit au
//  clic sur « ＋ Typ » (l.751-753), puis rempli comme la sonde le remplit, et
//  il part par la porte que `speichern` (l.678-684) appelle, c'est-a-dire
//  `verwaltungRepository.dokumentTypSpeichern`. La session porte le profil de
//  la mesure (`drole: "verwaltung"`), parce que la porte est gardee par
//  `torWache("verwaltung")` (repository.js l.3561) et qu'une garde ne se juge
//  pas hors session.
//
//  RESULTAT DE LA REPRODUCTION : ① est VERTE. Au niveau test, cette porte
//  ecrit sa ligne et le registre la relit. L'ecart ne vient donc ni de la
//  validation, ni de la normalisation de categorie, ni de l'ecriture au
//  magasin, ni de la garde sous les droits STANDARD.
//
//  CE QUE LES CLAUSES ② A ⑤ POSENT, et pourquoi elles valent mieux qu'une
//  correction devinee : cette porte n'a QUE TROIS facons d'echouer avant le
//  reseau, et chacune porte un mot exact. Le prochain releve d'ecran n'aura
//  donc plus a deviner : il lit le toast et il sait laquelle des trois. ⑤
//  epingle l'asymetrie qui explique le journal reseau du staging — une
//  session dont le droit `verwaltung` est retire continue d'ecrire
//  `state:verwaltung` par `dokumentAblaufMelden`, qui est juge sous le
//  domaine `meldungen`, ouvert a TOUS les profils.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { FUNKTIONS_KATALOG } from "../../../lib/funktionen.js";
import {
  SCHREIB_BEREICHE, darfSchreiben, setSchreibRechteAktuell, schreibRechteAktuell,
} from "../../../lib/roles.js";
import { torWache } from "../../../lib/torwache.js";
import { warnungTageText } from "../logic.js";
import { verwaltungRepository, DOKUMENT_TYPEN_BASIS } from "../repository.js";

const NAME = "SIM5 — Pièce de jeu (exercice S010)";

/** L'objet que l'ecran batit au clic sur « ＋ Typ », puis rempli par la main :
 *  Name saisi, une Funktion cochee (la premiere de la liste, comme la sonde).
 *  Les trois autres champs sont ceux du formulaire neuf. */
function formularDesSchirms(ueberschreiben = {}) {
  return {
    name: NAME,
    kategorie: "schein",
    pflicht: false,
    voraussetzungFuerFunktionen: [FUNKTIONS_KATALOG[0].code],
    warnungTage: warnungTageText(null),
    ...ueberschreiben,
  };
}

describe("SIM5 · ABW-S010 — le Dokumenttyp neuf de la Verwaltung", () => {
  beforeEach(async () => {
    for (const k of Object.keys(MEM)) delete MEM[k];
    setDemo(true);
    setSchreibRechteAktuell(null);
    setVerlaufAkteur(null);
    await verwaltungRepository.standardTypenSicherstellen();
    // Puis la session de la mesure : le profil Verwaltung.
    setVerlaufAkteur({ name: "Verwaltung SIM5", rolle: "Verwaltung", drole: "verwaltung" });
  });
  afterEach(() => { setVerlaufAkteur(null); setSchreibRechteAktuell(null); setDemo(false); });

  it("⓪ le banc part du MEME catalogue que l'ecran : les quatre pieces de base et un Schein par fonction", async () => {
    // Un critere, pas un chiffre : le staging en portait 23 (dont des graphies
    // anciennes, « Prüfungsschein 200 ARB Arbeiter » apres la clause 552), le
    // catalogue neuf en pose 15. Ce qui doit tenir, c'est la FORME du sol.
    const noms = (await verwaltungRepository.uebersicht()).dokumentTypen.map((t) => t.name);
    for (const b of DOKUMENT_TYPEN_BASIS) expect(noms).toContain(b.name);
    // Un Prüfungsschein par fonction qui en porte un — toutes n'en ont pas, la
    // version 4 du semis faisant partager leur Schein a SA/SA W et ARB/ARB W.
    const mitSchein = FUNKTIONS_KATALOG.filter((f) => noms.some((n) => n.startsWith("Prüfungsschein " + f.code + " ")));
    expect(mitSchein.length).toBeGreaterThan(FUNKTIONS_KATALOG.length / 2);
    expect(new Set(noms).size).toBe(noms.length);   // aucun doublon au depart
  });

  it("① le formulaire du registre ecrit une ligne, et le tableau la relit", async () => {
    const vorher = (await verwaltungRepository.uebersicht()).dokumentTypen.length;
    await verwaltungRepository.dokumentTypSpeichern(formularDesSchirms());
    const nachher = (await verwaltungRepository.uebersicht()).dokumentTypen;
    expect(nachher.length).toBe(vorher + 1);
    const neu = nachher.find((t) => t && t.name === NAME);
    expect(neu).toBeTruthy();
    // `normCodes` ramene le code coche sur l'ecriture du catalogue (« 100 SI »).
    expect(neu.voraussetzungFuerFunktionen.some((x) => String(x).startsWith(FUNKTIONS_KATALOG[0].code))).toBe(true);
    expect(neu.warnungTage).toEqual([30, 7]);
  });

  it("② refus n°1 — un Name vide : « Name ist Pflicht », AVANT toute ecriture", async () => {
    const vorher = (await verwaltungRepository.uebersicht()).dokumentTypen.length;
    await expect(verwaltungRepository.dokumentTypSpeichern(formularDesSchirms({ name: "" })))
      .rejects.toThrow("Name ist Pflicht");
    expect((await verwaltungRepository.uebersicht()).dokumentTypen.length).toBe(vorher);
  });

  it("③ refus n°2 — un nom deja porte : « Dokumenttyp bereits vorhanden », AVANT toute ecriture", async () => {
    const vorher = (await verwaltungRepository.uebersicht()).dokumentTypen;
    await expect(verwaltungRepository.dokumentTypSpeichern(
      formularDesSchirms({ name: vorher[0].name.toLowerCase() })))
      .rejects.toThrow("bereits vorhanden");
    expect((await verwaltungRepository.uebersicht()).dokumentTypen.length).toBe(vorher.length);
  });

  it("④ refus n°3 — le DROIT retire au profil Verwaltung : la porte refuse avec son mot entier", async () => {
    // La surcharge des Stammdaten (`setSchreibRechteAktuell`, pose par l'hote)
    // peut retirer le profil `verwaltung` du domaine `verwaltung` : seuls
    // master et chefin y sont indecochables. C'est une donnee de production,
    // qu'aucun banc ne voit — et le refus qui en sort n'ecrit rien et ne part
    // pas au reseau, exactement comme la mesure d'ecran le decrit.
    setSchreibRechteAktuell({ verwaltung: ["master", "chefin"] });
    expect(darfSchreiben("verwaltung", "verwaltung", schreibRechteAktuell())).toBe(false);
    const vorher = (await verwaltungRepository.uebersicht()).dokumentTypen.length;
    await expect(verwaltungRepository.dokumentTypSpeichern(formularDesSchirms()))
      .rejects.toThrow(/Keine Berechtigung.*Verwaltung.*nicht schreiben/);
    expect((await verwaltungRepository.uebersicht()).dokumentTypen.length).toBe(vorher);
  });

  it("⑤ l'asymetrie que montre le journal reseau : le MEME magasin reste ecrit par la cloche d'echeance", () => {
    // `dokumentAblaufMelden` est juge sous `meldungen` (repository.js l.3562),
    // et `meldungen` est ouvert a TOUS les profils : une session a qui le
    // domaine `verwaltung` est retire continue donc d'ecrire `state:verwaltung`
    // par cette porte-la. Un releve qui voit passer des ecritures de cette clef
    // n'a donc PAS prouve que le registre est ecrivable.
    setSchreibRechteAktuell({ verwaltung: ["master", "chefin"] });
    const wache = torWache("verwaltung", {
      je: { dokumentAblaufMelden: "meldungen" },
      ohneWache: ["standardTypenSicherstellen", "dokumentTypenDublettenZusammenfuehren",
        "einsatzFreigaben", "personalakteTrennen"],
    });
    expect(wache("dokumentTypSpeichern")).toMatch(/Keine Berechtigung/);
    expect(wache("dokumentAblaufMelden")).toBe(null);
    expect(wache("personalakteTrennen")).toBe(null);
    // Et la raison, lue chez elle : le domaine des cloches porte tous les profils.
    expect(SCHREIB_BEREICHE.meldungen.standard).toContain("verwaltung");
    expect(SCHREIB_BEREICHE.verwaltung.standard).toEqual(["master", "chefin", "verwaltung"]);
  });
});
