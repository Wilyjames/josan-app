// ============================================================
//  SIM5 · A15 — LE PLAN DECIDE, LE MANAGER CHERCHE, LE MA LE SAIT.
//
//  Wilfrid, 22.10 a 20 h 58 : « le unterkunft doit etre decider egalement ds
//  le wochenplannung ». Et a 21 h 00, le complement qui fait la chaine :
//  « et quand c est fait le unterkunft manager voit qu il doit chercher le
//  logement,, et la personne concerner voit sur ces info q un unterkunft a
//  ete freigegeben ».
//
//  CE QUE LA MESURE A TROUVE, ET QUI N'EST PAS CE QUE JE CROYAIS.
//  La porte du plan EXISTE (App.jsx:10923 : un JosanWahl sur le Kasten
//  appelle `unterkunftRepository.tagSetzen`) et elle passe par le MEME
//  magasin, la MEME porte (`torWache("unterkunft")`, sans exemption) et le
//  MEME Verlauf que l'ecran Unterkunft. « Une source, deux portes » est donc
//  DEJA VRAI pour la donnee — ce lot n'a rien a y reparer.
//
//  Ce qui manque est ailleurs, et c'est une contradiction interne de la
//  maison : le dossier de decision porte des PAS (`UNTERKUNFT_SCHRITTE`) qui
//  commencent a « bedarf_bestaetigt » — le besoin est confirme, l'offre
//  reste a trouver — mais `entscheidungFehler` exige `angebotName`, `quelle`
//  et `kostenEuro` des que `wahl === "unterkunft"`. ON NE PEUT DONC PAS
//  ATTEINDRE LE PREMIER PAS : il faut deja avoir trouve l'offre pour avoir
//  le droit de dire qu'on la cherche. Le pas n°1 est inaccessible.
//
//  Or c'est EXACTEMENT l'etat que l'ordre de Wilfrid demande : le manager
//  « voit qu il doit chercher ». Sans cet etat, ni sa tache ni l'avis au MA
//  ne peuvent exister — et c'est pourquoi aucun des deux n'existe.
//
//  CE QUE CE LOT NE FAIT PAS. Il ne cree pas de magasin : la tache du
//  manager et l'avis au MA se DEDUISENT du dossier qui existe deja, qui
//  porte deja qui (`mitarbeiterName`), quelles nuits (`von`/`bis`), quel
//  chantier (`baustelle`) et la reservation (`gebucht`). Une seule source,
//  deux lectures. Les cloches sont a O7, l'ecran du MA et le Kasten a O1.
//
//  ET IL NE SURCHARGE AUCUN MOT. `wahl: "offen"` veut deja dire « pas encore
//  tranche entre logement et route » (WAHL_TEXT, UnterkunftEntscheidung.jsx
//  l.154) ; s'en servir pour « logement accorde, offre a trouver » mettrait
//  deux faits sur un mot (n°326). Le logement accorde est
//  `wahl: "unterkunft"` au pas `bedarf_bestaetigt`, et rien d'autre.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { entscheidungFehler, UNTERKUNFT_SCHRITTE, schrittVon } from "../entscheidung.js";
import { PLAN_FREIGABE_SCHRITT, sucheOffen, sucheAufgabe, freigabeHinweis,
  planFreigaben, UK_SUCHE_TYP, UK_SUCHE_LESER, UK_FREIGABE_TYP } from "../planFreigabe.js";
import { unterkunftEntscheidungRepository } from "../repository.js";
import { ttFor } from "../../../i18n.js";

beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); });

// Le dossier tel que le PLAN le pose : qui, quelles nuits, quel chantier,
// qui a decide — et AUCUNE offre, puisque personne ne l'a cherchee encore.
const vomPlan = (p = {}) => ({
  baustelle: "Speyer Bf", mitarbeiterName: "Milan Alder", mitarbeiterId: "milan-alder",
  wahl: "unterkunft", von: "2026-11-02", bis: "2026-11-06",
  schritt: PLAN_FREIGABE_SCHRITT, entschiedenVon: "Einsatzplanung", ...p });

describe("A15 ① — le contrat d'aujourd'hui, ce qui ne doit PAS bouger", () => {
  it("① une offre CHOISIE sans son nom reste refusee", () => {
    expect(entscheidungFehler(vomPlan({ schritt: "gewaehlt" })))
      .toContain("Angebot");
  });

  it("② un dossier qui ne DIT PAS son pas se juge comme avant (defaut « gewaehlt »)", () => {
    // LE PIEGE DE CE LOT. Si le defaut partait a « bedarf_bestaetigt », tout
    // dossier existant sans offre deviendrait valable du jour au lendemain :
    // un allegement SILENCIEUX du contrat, invisible au banc. Le defaut de
    // `entscheidungFehler` doit etre CELUI DE LA PORTE (repository.js : sans
    // pas dit, « gewaehlt »), pas un defaut a moi.
    const ohneSchritt = vomPlan();
    delete ohneSchritt.schritt;
    expect(schrittVon(ohneSchritt)).toBe("gewaehlt");
    expect(entscheidungFehler(ohneSchritt)).toContain("Angebot");
  });

  it("③ un pas inconnu ne devient pas « bedarf_bestaetigt » par accident", () => {
    expect(schrittVon({ schritt: "irgendwas" })).toBe("gewaehlt");
    expect(entscheidungFehler(vomPlan({ schritt: "irgendwas" }))).toContain("Angebot");
  });
});

describe("A15 ② — le pas n°1 devient atteignable", () => {
  it("④ besoin confirme, logement accorde, offre a trouver : ACCEPTE", () => {
    expect(entscheidungFehler(vomPlan())).toBe(null);
  });

  it("⑤ le verrou est DEPLACE, pas retire : des « angebot_gefunden », l'offre est exigee", () => {
    expect(entscheidungFehler(vomPlan({ schritt: "angebot_gefunden" }))).toContain("Angebot");
    expect(entscheidungFehler(vomPlan({ schritt: "angebot_gefunden", angebotName: "Pension Bahnblick" })))
      .toContain("Quelle");
    expect(entscheidungFehler(vomPlan({ schritt: "angebot_gefunden",
      angebotName: "Pension Bahnblick", quelle: "berechnet" }))).toContain("Kosten");
    expect(entscheidungFehler(vomPlan({ schritt: "angebot_gefunden",
      angebotName: "Pension Bahnblick", quelle: "berechnet", kostenEuro: 240 }))).toBe(null);
  });

  it("⑥ et le pas du plan est le PREMIER de la liste de la maison, pas un mot neuf", () => {
    expect(PLAN_FREIGABE_SCHRITT).toBe(UNTERKUNFT_SCHRITTE[0]);
    expect(PLAN_FREIGABE_SCHRITT).toBe("bedarf_bestaetigt");
  });

  it("⑦ la porte accepte ce dossier et le Verlauf le garde", async () => {
    const e = await unterkunftEntscheidungRepository.entscheidungFesthalten(
      vomPlan(), "Einsatzplanung");
    expect(e.schritt).toBe("bedarf_bestaetigt");
    expect(e.wahl).toBe("unterkunft");
    expect(e.gebucht).toBe(null);   // « null n'est pas false » : non dit, pas refuse
  });
});

describe("A15 ③ — la tache NOMMEE du Unterkunft-Manager", () => {
  it("⑧ elle nomme QUI, QUELLES NUITS et QUEL CHANTIER", () => {
    const a = sucheAufgabe(vomPlan({ id: "e1" }));
    expect(a.typ).toBe(UK_SUCHE_TYP);
    expect(UK_SUCHE_LESER).toContain("unterkunft");
    expect(a.text).toContain("Milan Alder");
    expect(a.text).toContain("Speyer Bf");
    expect(a.text).toContain("2026-11-02");
    expect(a.text).toContain("2026-11-06");
    expect(a.naechte).toBe(4);      // du 02 au 06 : quatre nuits
  });

  it("⑨ elle RESTE tant que la reservation n'est pas dite (null) ou refusee (false)", () => {
    expect(sucheOffen(vomPlan({ gebucht: null }))).toBe(true);
    expect(sucheOffen(vomPlan({ gebucht: false }))).toBe(true);
  });

  it("⑩ elle ne disparait QUE quand le logement est reserve", () => {
    expect(sucheOffen(vomPlan({ gebucht: true }))).toBe(false);
    expect(sucheOffen(vomPlan({ schritt: "gebucht", gebucht: true }))).toBe(false);
    expect(sucheAufgabe(vomPlan({ id: "e1", gebucht: true }))).toBe(null);
  });

  it("⑪ un dossier REPRIS ne laisse ni tache ni avis", () => {
    const z = vomPlan({ id: "e1", zurueckgenommen: true });
    expect(sucheOffen(z)).toBe(false);
    expect(sucheAufgabe(z)).toBe(null);
    expect(freigabeHinweis(z)).toBe(null);
  });

  it("⑫ et une decision de ROUTE n'est pas une recherche de logement", () => {
    expect(sucheOffen(vomPlan({ wahl: "fahrt" }))).toBe(false);
  });
});

describe("A15 ④ — l'avis « freigegeben » a la personne concernee", () => {
  it("⑬ il dit que c'est pour ELLE, et il porte les nuits", () => {
    const h = freigabeHinweis(vomPlan({ id: "e1" }));
    expect(h.typ).toBe(UK_FREIGABE_TYP);
    expect(h.an).toBe("ma:milan-alder");
    expect(h.naechte).toBe(4);
    expect(h.text).toContain("2026-11-02");
    expect(h.text).toContain("2026-11-06");
  });

  it("⑭ il ne nomme AUCUNE maison tant qu'aucune n'est choisie", () => {
    const h = freigabeHinweis(vomPlan({ id: "e1" }));
    expect(h.unterkunftName).toBe(null);
    expect(h.text).not.toContain("Pension");
    // et des que le manager a trouve, la maison se nomme.
    const h2 = freigabeHinweis(vomPlan({ id: "e1", schritt: "gebucht", gebucht: true,
      angebotName: "Pension Bahnblick", quelle: "berechnet", kostenEuro: 240 }));
    expect(h2.unterkunftName).toBe("Pension Bahnblick");
    expect(h2.text).toContain("Pension Bahnblick");
  });

  it("⑮ UNE SEULE SOURCE : la tache et l'avis sortent du MEME dossier", () => {
    const dossiers = [vomPlan({ id: "e1" }),
      vomPlan({ id: "e2", mitarbeiterId: "timon-neuber", mitarbeiterName: "Timon Neuber", gebucht: true }),
      vomPlan({ id: "e3", mitarbeiterId: "lea-horn", mitarbeiterName: "Lea Horn", zurueckgenommen: true })];
    const r = planFreigaben({ entscheidungen: dossiers });
    // e1 cherche encore ; e2 est reserve (plus de tache, l'avis reste) ; e3 est repris.
    expect(r.aufgaben.map((a) => a.ref)).toEqual(["e1"]);
    expect(r.hinweise.map((h) => h.ref)).toEqual(["e1", "e2"]);
    expect(new Set(r.sollIds).size).toBe(r.sollIds.length);  // aucune identite en double
  });

  it("⑯ l'identite d'une tache porte le dossier, JAMAIS le compte du jour", () => {
    // n°453 : une cloche dont l'identite bouge chaque matin se reecrit chaque
    // matin, et `meldungUnveraendert` repond « change » pour toujours.
    const a1 = sucheAufgabe(vomPlan({ id: "e1" }));
    const a2 = sucheAufgabe(vomPlan({ id: "e1", bis: "2026-11-09" }));
    expect(a2.id).toBe(a1.id);
    expect(a2.text).not.toBe(a1.text);  // le texte suit les nuits, l'identite non
  });
});

describe("A15 ⑤ — cinq langues", () => {
  it("⑰ les deux libelles sont traduits partout, et l'allemand n'est pas traduit", () => {
    // Je passe par `ttFor`, LA PORTE DE LA MAISON, et non par la table : une
    // clef presente dans le dictionnaire mais que le lecteur n'atteint pas
    // (le pli sur « · », les trois etages de preseance) serait un faux vert.
    // Et je mesure QU'ELLES SONT TRADUITES, jamais leur libelle : epingler
    // les mots ferait rougir ce banc a la premiere relecture d'un traducteur.
    const mots = ["Unterkunft suchen", "Unterkunft freigegeben", "Nächte"];
    for (const m of mots) {
      // l'allemand est la SOURCE et le repli : il ne se traduit pas.
      expect(ttFor("de", m)).toBe(m);
      for (const lg of ["fr", "en", "tr", "pl", "ro"]) {
        const t = ttFor(lg, m);
        expect(typeof t, `${lg} · ${m}`).toBe("string");
        expect(t.trim().length, `${lg} · ${m}`).toBeGreaterThan(0);
        expect(t, `${lg} · ${m} — non traduit`).not.toBe(m);
      }
    }
  });
});
