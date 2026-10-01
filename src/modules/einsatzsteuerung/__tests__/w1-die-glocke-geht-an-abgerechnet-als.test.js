// ============================================================
//  W1 · UNIT — LA CLOCHE D'UNE SCHICHT VA À L'« ABGERECHNET ALS ».
//
//  Wortlaut (clause 241) : « attention ce n est que les mitarbeiter qui sont
//  sur abgerechnet als qui doivent recevoir la notification du schicht. En ce
//  moment ce soit les mitarbeiter qui sont a gemeldet als qui recoivent les
//  notifications du systeme et c est falsch. »
//
//  CE QUE CE BANC MESURE, ET CE QU'IL NE MESURE PAS.
//  Il mesure les trois fonctions pures posées par W1 — `effektiveZelle`
//  (lib/woche.js), `effektivePerson` et `empfaengerWechsel`
//  (einsatzsteuerung/personen.js) — et le fait que `zellenEntscheidung` rende
//  désormais les DEUX états de la cellule. Il ne mesure pas l'émission : elle
//  vit dans une fermeture de composant React (App.jsx `melde`), et c'est le
//  banc de chaîne qui la joue par la même composition que W5 y écrira.
//
//  LE CAS QUI A FAIT CE BANC, écrit ici pour qu'il ne puisse plus revenir :
//  une ligne « gemeldet X · abgerechnet Y ». Y va sur le chantier. Corriger X
//  — une faute de frappe, une casse, un homonyme choisi dans la liste —
//  envoyait « Neue Schicht zugewiesen » à X, qui n'y va pas, et laissait Y
//  sans un mot. Aucune valeur n'est affirmée à la main : la personne
//  effective est relue par `effektivePerson`, la même autorité que l'écran.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";

// Le journal est la seule dépendance impure de `personen.js`. On le remplace
// par un carnet, pour LIRE la ligne écrite plutôt que de croire qu'elle l'est.
// Ni `logic.js` ni `woche.js` n'importent `verlauf.js` : le remplacement ne
// touche donc rien d'autre que ce qu'on mesure.
const carnet = vi.hoisted(() => ({ eintraege: [] }));
vi.mock("../../../lib/verlauf.js", () => ({
  logEreignis: (e) => { carnet.eintraege.push(e); return Promise.resolve(e); },
}));

import { effektiveZelle, weekEinsaetze } from "../../../lib/woche.js";
import { effektivePerson, empfaengerWechsel, empfaengerSpur, entzugGrund,
  ENTZUG_GRUND, AKTION_EMPFAENGER_GEAENDERT } from "../personen.js";
import { zellenEntscheidung, leereZelle, leereZeile, namensListe, personDerZelle } from "../logic.js";
import { AKTION_LABEL } from "../../verlauf/aktionen.js";
import i18n from "../../../i18n.auto.js";

// Fixtures inventées, aucune donnée personnelle : trois hommes, dont DEUX
// homonymes exacts (le cas du n°152, toujours vivant dans les Stammdaten).
const SD = {
  mitarbeiter: [
    { id: "W1-X", name: "Xaver Prüfer", start: "Musterweg 1, 10000 Musterstadt" },
    { id: "W1-Y", name: "Yvonne Probst", start: "Musterweg 2, 10000 Musterstadt" },
    { id: "W1-Z", name: "Zeno Muster", start: "Musterweg 3, 10000 Musterstadt" },
    { id: "W1-H1", name: "Hanna Doppel", start: "Musterweg 4, 20000 Zweitstadt" },
    { id: "W1-H2", name: "Hanna Doppel", start: "Musterweg 5, 30000 Drittstadt" },
  ],
};

const PORTE_OUVERTE = () => ({ erlaubt: true, gruende: [] });

const zelle = (o) => ({ ...leereZelle(), ...o });

// ------------------------------------------------------------
describe("W1 ① — `effektiveZelle` : la règle « abgerechnet prime », en UN seul endroit", () => {
  it("la colonne « abgerechnet als » remplie désigne la personne effective", () => {
    const e = effektiveZelle(zelle({ gemeldet: "Xaver Prüfer", maId: "W1-X",
      abgerechnet: "Yvonne Probst", abMaId: "W1-Y" }));
    expect(e).toEqual({ name: "Yvonne Probst", maId: "W1-Y", quelle: "abgerechnet" });
  });

  it("la colonne vide vaut « wie gemeldet » — et le DIT (`quelle:\"gemeldet\"`)", () => {
    const e = effektiveZelle(zelle({ gemeldet: "Xaver Prüfer", maId: "W1-X" }));
    expect(e).toEqual({ name: "Xaver Prüfer", maId: "W1-X", quelle: "gemeldet" });
  });

  it("une ligne sans personne rend `quelle: null` — jamais une chaîne vide déguisée", () => {
    expect(effektiveZelle(zelle({ funktion: "100 SI" })).quelle).toBe(null);
    // `null` ≠ `[]` ≠ `""` : une ligne vide est une ligne vide, elle ne se
    // confond pas avec « on ne sait pas ».
    expect(effektiveZelle(null).quelle).toBe(null);
    expect(effektiveZelle(undefined).name).toBe("");
  });

  it("des espaces surnuméraires ne créent pas une personne (n°320)", () => {
    expect(effektiveZelle(zelle({ abgerechnet: "   ", gemeldet: "Zeno Muster" })).quelle).toBe("gemeldet");
  });

  it("`weekEinsaetze` et `effektiveZelle` disent le MÊME nom — une seule règle", () => {
    const w = woche([{ gemeldet: "Xaver Prüfer", maId: "W1-X", abgerechnet: "Yvonne Probst",
      abMaId: "W1-Y", funktion: "100 SI" }]);
    const eins = weekEinsaetze(w);
    expect(eins).toHaveLength(1);
    expect(eins[0].name).toBe("Yvonne Probst");
    // L'identifiant EFFECTIF voyage désormais avec l'Einsatz : `ereignisse.js`
    // le lisait (`e.maId`) et personne ne le posait.
    expect(eins[0].maId).toBe("W1-Y");
    expect(eins[0].personQuelle).toBe("abgerechnet");
  });
});

// ------------------------------------------------------------
describe("W1 ② — `effektivePerson` : l'identifiant d'abord, le nom en recours", () => {
  it("l'identifiant enregistré prime, et la fiche suit", () => {
    const p = effektivePerson(zelle({ gemeldet: "Xaver Prüfer", maId: "W1-X" }), SD);
    expect(p.maId).toBe("W1-X");
    expect(p.quelle).toBe("gemeldet");
    expect(p.ma.id).toBe("W1-X");
    expect(p.eindeutig).toBe(true);
  });

  it("sans identifiant — semaine ancienne — le nom résout, s'il ne désigne qu'une personne", () => {
    const p = effektivePerson(zelle({ gemeldet: "Zeno Muster" }), SD);
    expect(p.maId).toBe("W1-Z");
    expect(p.aufloesung).toBe("name");
    expect(p.eindeutig).toBe(true);
  });

  it("un nom porté par DEUX personnes ne pose AUCUN identifiant — et le dit", () => {
    const p = effektivePerson(zelle({ gemeldet: "Hanna Doppel" }), SD);
    // Poser « le premier des deux » enverrait la cloche à quelqu'un d'autre
    // avec l'assurance d'un enregistrement : n°152 retourné contre nous.
    expect(p.maId).toBe("");
    expect(p.eindeutig).toBe(false);
    expect(p.grund).toBe("Mehrere Mitarbeiter mit diesem Namen");
    // Le motif est une chaîne QUI EXISTE DÉJÀ : aucun libellé neuf n'entre
    // par W1 pour ce cas, et les cinq langues la portent depuis U0.1.
    expect(i18n.fr[p.grund]).toBeTruthy();
  });

  it("un identifiant qui ne désigne plus personne ne retombe PAS sur le nom", () => {
    const p = effektivePerson(zelle({ gemeldet: "Xaver Prüfer", maId: "W1-WEG" }), SD);
    expect(p.ma).toBe(null);
    expect(p.eindeutig).toBe(false);
    expect(p.grund).toBe("Mitarbeiter nicht mehr vorhanden");
  });

  it("la ligne vide rend une personne vide, jamais `null` à la place d'un objet", () => {
    const p = effektivePerson(zelle({}), SD);
    expect(p).toMatchObject({ name: "", maId: "", quelle: null, ma: null, eindeutig: true });
  });

  it("`effektivePerson` et `personDerZelle` choisissent la MÊME colonne", () => {
    const z = zelle({ gemeldet: "Xaver Prüfer", maId: "W1-X", abgerechnet: "Yvonne Probst", abMaId: "W1-Y" });
    expect(effektivePerson(z, SD).maId).toBe(personDerZelle(SD, z).maId);
    expect(personDerZelle(SD, z).feld).toBe("abgerechnet");
  });
});

// ------------------------------------------------------------
describe("W1 ③ — `empfaengerWechsel` : QUI reçoit la cloche, et qui n'en reçoit plus", () => {
  it("LE DÉFAUT DE LA CLAUSE 241 : corriger « gemeldet » sur une ligne substituée n'émet RIEN", () => {
    const avant = zelle({ gemeldet: "Xaver Prüfer", maId: "W1-X", abgerechnet: "Yvonne Probst", abMaId: "W1-Y" });
    const apres = zelle({ gemeldet: "Zeno Muster", maId: "W1-Z", abgerechnet: "Yvonne Probst", abMaId: "W1-Y" });
    const w = empfaengerWechsel(avant, apres, SD);
    // Yvonne y allait, Yvonne y va : personne à prévenir, dans aucun sens.
    expect(w.neu).toEqual([]);
    expect(w.entfallen).toEqual([]);
    expect(w.wegen).toBe("");
  });

  it("poser un « abgerechnet als » DÉPLACE le destinataire : Y prévenu, X retiré", () => {
    const avant = zelle({ gemeldet: "Xaver Prüfer", maId: "W1-X" });
    const apres = zelle({ gemeldet: "Xaver Prüfer", maId: "W1-X", abgerechnet: "Yvonne Probst", abMaId: "W1-Y" });
    const w = empfaengerWechsel(avant, apres, SD);
    expect(w.neu.map((p) => p.maId)).toEqual(["W1-Y"]);
    expect(w.entfallen.map((p) => p.maId)).toEqual(["W1-X"]);
    // Le motif du retrait : celui qui reçoit « tu n'es plus planifié » a le
    // droit de savoir POURQUOI (« un refus exige son motif » — un retrait aussi).
    expect(w.wegen).toBe("abgerechnet");
  });

  it("changer l'« abgerechnet als » de Y vers Z : Z prévenu, Y retiré, X jamais touché", () => {
    const avant = zelle({ gemeldet: "Xaver Prüfer", maId: "W1-X", abgerechnet: "Yvonne Probst", abMaId: "W1-Y" });
    const apres = zelle({ gemeldet: "Xaver Prüfer", maId: "W1-X", abgerechnet: "Zeno Muster", abMaId: "W1-Z" });
    const w = empfaengerWechsel(avant, apres, SD);
    expect(w.neu.map((p) => p.maId)).toEqual(["W1-Z"]);
    expect(w.entfallen.map((p) => p.maId)).toEqual(["W1-Y"]);
    expect(w.entfallen.map((p) => p.maId)).not.toContain("W1-X");
  });

  it("vider l'« abgerechnet als » rend la Schicht au « gemeldet » — wie gemeldet", () => {
    const avant = zelle({ gemeldet: "Xaver Prüfer", maId: "W1-X", abgerechnet: "Yvonne Probst", abMaId: "W1-Y" });
    const apres = zelle({ gemeldet: "Xaver Prüfer", maId: "W1-X", abgerechnet: "", abMaId: "" });
    const w = empfaengerWechsel(avant, apres, SD);
    expect(w.neu.map((p) => p.maId)).toEqual(["W1-X"]);
    expect(w.entfallen.map((p) => p.maId)).toEqual(["W1-Y"]);
    expect(w.wegen).toBe("gemeldet");
  });

  it("poser un nom sur une ligne vide prévient cette personne, et retire personne", () => {
    const w = empfaengerWechsel(zelle({}), zelle({ gemeldet: "Xaver Prüfer", maId: "W1-X" }), SD);
    expect(w.neu.map((p) => p.maId)).toEqual(["W1-X"]);
    expect(w.entfallen).toEqual([]);
  });

  it("vider la ligne retire le destinataire, et n'en désigne aucun", () => {
    const w = empfaengerWechsel(zelle({ gemeldet: "Xaver Prüfer", maId: "W1-X" }), zelle({}), SD);
    expect(w.neu).toEqual([]);
    expect(w.entfallen.map((p) => p.maId)).toEqual(["W1-X"]);
    expect(w.wegen).toBe("gemeldet");
  });

  it("DEUX HOMONYMES qui s'échangent la ligne ne sont PAS « la même personne »", () => {
    const avant = zelle({ abgerechnet: "Hanna Doppel", abMaId: "W1-H1" });
    const apres = zelle({ abgerechnet: "Hanna Doppel", abMaId: "W1-H2" });
    const w = empfaengerWechsel(avant, apres, SD);
    // Même nom, autre personne : celle qui reste sur le carreau doit le savoir.
    expect(w.neu.map((p) => p.maId)).toEqual(["W1-H2"]);
    expect(w.entfallen.map((p) => p.maId)).toEqual(["W1-H1"]);
  });

  it("recopier le gemeldet dans l'abgerechnet ne change PAS le destinataire", () => {
    const avant = zelle({ gemeldet: "Xaver Prüfer", maId: "W1-X" });
    const apres = zelle({ gemeldet: "Xaver Prüfer", maId: "W1-X", abgerechnet: "Xaver Prüfer", abMaId: "W1-X" });
    expect(empfaengerWechsel(avant, apres, SD)).toEqual({ neu: [], entfallen: [], wegen: "" });
  });

  it("une casse corrigée sur une semaine ANCIENNE (sans identifiants) n'émet rien", () => {
    const avant = zelle({ gemeldet: "zeno muster" });
    const apres = zelle({ gemeldet: "Zeno Muster" });
    expect(empfaengerWechsel(avant, apres, SD).neu).toEqual([]);
  });
});

// ------------------------------------------------------------
describe("W1 ④ — `zellenEntscheidung` rend les deux états, et garde ses anciens champs", () => {
  it("écrire « gemeldet » rend `zelleVorher` / `zelleNachher`, et le wechsel est VIDE", () => {
    const z = zelle({ gemeldet: "Xaver Prüfer", maId: "W1-X", abgerechnet: "Yvonne Probst",
      abMaId: "W1-Y", funktion: "100 SI" });
    const e = zellenEntscheidung({ zelle: z, feld: "gemeldet", wert: "Zeno Muster",
      stammdaten: SD, tuer: PORTE_OUVERTE, funktion: "100 SI" });
    expect(e.erlaubt).toBe(true);
    // Les anciens champs ne bougent PAS : ils disent la COLONNE, pour le
    // Verlauf — et c'est toujours vrai (Xaver a bien cédé sa colonne).
    expect(e.zugewiesen).toBe("W1-Z");
    expect(e.entfernt).toBe("Xaver Prüfer");
    // Et le destinataire, lui, n'a pas bougé d'un pouce.
    expect(empfaengerWechsel(e.zelleVorher, e.zelleNachher, SD))
      .toEqual({ neu: [], entfallen: [], wegen: "" });
  });

  it("`zelleNachher` est bien la cellule PATCHÉE, pas la cellule d'avant", () => {
    const z = zelle({ gemeldet: "Xaver Prüfer", maId: "W1-X", funktion: "100 SI" });
    const e = zellenEntscheidung({ zelle: z, feld: "abgerechnet", wert: "Yvonne Probst",
      stammdaten: SD, tuer: PORTE_OUVERTE, funktion: "100 SI" });
    expect(e.zelleNachher.abgerechnet).toBe("Yvonne Probst");
    expect(e.zelleNachher.abMaId).toBe("W1-Y");
    expect(e.zelleVorher.abgerechnet).toBe("");
    expect(empfaengerWechsel(e.zelleVorher, e.zelleNachher, SD).neu.map((p) => p.maId)).toEqual(["W1-Y"]);
  });

  it("UN REFUS DE LA PORTE ne projette RIEN : les deux états sont identiques", () => {
    const z = zelle({ gemeldet: "Xaver Prüfer", maId: "W1-X", funktion: "100 SI" });
    const e = zellenEntscheidung({ zelle: z, feld: "abgerechnet", wert: "Yvonne Probst",
      stammdaten: SD, tuer: () => ({ erlaubt: false, gruende: [{ art: "abwesend" }] }),
      funktion: "100 SI" });
    expect(e.erlaubt).toBe(false);
    // Une cloche partie sur une écriture refusée ne se rattrape pas.
    expect(empfaengerWechsel(e.zelleVorher, e.zelleNachher, SD))
      .toEqual({ neu: [], entfallen: [], wegen: "" });
  });

  it("écrire une FONCTION ne déplace aucun destinataire", () => {
    const z = zelle({ gemeldet: "Xaver Prüfer", maId: "W1-X", funktion: "100 SI" });
    const e = zellenEntscheidung({ zelle: z, feld: "funktion", wert: "150 SA",
      stammdaten: SD, tuer: PORTE_OUVERTE });
    expect(e.erlaubt).toBe(true);
    expect(empfaengerWechsel(e.zelleVorher, e.zelleNachher, SD).neu).toEqual([]);
  });

  it("choisir un HOMONYME dans la liste déroulante déplace bien le destinataire", () => {
    const wertH2 = namensListe(SD).find((x) => x.maId === "W1-H2").wert;
    const z = zelle({ gemeldet: "Hanna Doppel", maId: "W1-H1", funktion: "100 SI" });
    const e = zellenEntscheidung({ zelle: z, feld: "gemeldet", wert: wertH2,
      stammdaten: SD, tuer: PORTE_OUVERTE, funktion: "100 SI" });
    const w = empfaengerWechsel(e.zelleVorher, e.zelleNachher, SD);
    expect(w.neu.map((p) => p.maId)).toEqual(["W1-H2"]);
    expect(w.entfallen.map((p) => p.maId)).toEqual(["W1-H1"]);
  });
});

// ------------------------------------------------------------
describe("W1 ④bis — la trace : `empfaengerSpur` écrit la ligne, et elle seule", () => {
  beforeEach(() => { carnet.eintraege.length = 0; });

  const ORT = { woche: "2026-W40", block: 0, tag: 0, baustelle: "P-W1-MUSTER" };

  it("un destinataire déplacé laisse UNE ligne, avec les noms ET les identifiants", async () => {
    const w = empfaengerWechsel(
      zelle({ gemeldet: "Xaver Prüfer", maId: "W1-X" }),
      zelle({ gemeldet: "Xaver Prüfer", maId: "W1-X", abgerechnet: "Yvonne Probst", abMaId: "W1-Y" }), SD);
    await empfaengerSpur(w, ORT);

    expect(carnet.eintraege).toHaveLength(1);
    expect(carnet.eintraege[0]).toMatchObject({
      domaene: "plan", aktion: AKTION_EMPFAENGER_GEAENDERT, ref: "2026-W40",
      vorher: "Xaver Prüfer", nachher: "Yvonne Probst",
    });
    expect(carnet.eintraege[0].details).toMatchObject({
      woche: "2026-W40", block: 0, tag: 0, baustelle: "P-W1-MUSTER", wegen: "abgerechnet",
      neu: ["W1-Y"], entfallen: ["W1-X"],
    });
  });

  it("un destinataire INCHANGÉ n'écrit RIEN — le journal ne raconte pas de non-événement", async () => {
    const w = empfaengerWechsel(
      zelle({ gemeldet: "Xaver Prüfer", maId: "W1-X", abgerechnet: "Yvonne Probst", abMaId: "W1-Y" }),
      zelle({ gemeldet: "Zeno Muster", maId: "W1-Z", abgerechnet: "Yvonne Probst", abMaId: "W1-Y" }), SD);
    await empfaengerSpur(w, ORT);
    expect(carnet.eintraege).toEqual([]);
  });

  it("« aucun » s'écrit `null`, jamais une chaîne vide (null ≠ \"\")", async () => {
    const w = empfaengerWechsel(zelle({ gemeldet: "Xaver Prüfer", maId: "W1-X" }), zelle({}), SD);
    await empfaengerSpur(w, ORT);
    expect(carnet.eintraege[0].nachher).toBe(null);
    expect(carnet.eintraege[0].vorher).toBe("Xaver Prüfer");
  });

  it("le motif du retrait vient de la colonne qui a fait basculer le destinataire", () => {
    expect(entzugGrund({ wegen: "abgerechnet" })).toBe(ENTZUG_GRUND.abgerechnet);
    expect(entzugGrund({ wegen: "gemeldet" })).toBe(ENTZUG_GRUND.gemeldet);
    // Jamais un motif vide : un retrait sans motif est un retrait muet.
    expect(entzugGrund({})).toBeTruthy();
    expect(entzugGrund(null)).toBeTruthy();
  });
});

// ------------------------------------------------------------
describe("W1 ⑤ — le code de Verlauf est nommé, et parle cinq langues (k1676)", () => {
  it("le code a son libellé dans AKTION_LABEL", () => {
    expect(AKTION_EMPFAENGER_GEAENDERT).toBe("schicht_empfaenger_geaendert");
    expect(AKTION_LABEL[AKTION_EMPFAENGER_GEAENDERT]).toBe("Empfänger der Schicht geändert");
  });

  it("le libellé et le motif du retrait sont traduits dans les CINQ langues, avec leurs signes", () => {
    const textes = ["Empfänger der Schicht geändert", "Abgerechnet als geändert",
      "Jemand anderes ist als „abgerechnet als“ eingetragen."];
    for (const langue of ["fr", "en", "tr", "pl", "ro"]) {
      for (const t of textes) {
        const trad = i18n[langue] && i18n[langue][t];
        expect(trad, `${langue} · ${t}`).toBeTruthy();
        // Digue n°337 : une traduction qui recopie l'allemand n'est pas une
        // traduction — elle fait croire que la langue est couverte.
        expect(trad, `${langue} · ${t}`).not.toBe(t);
      }
    }
  });
});

// ------------------------------------------------------------
/** Une semaine inventée : un Kasten, le lundi, les lignes passées en argument. */
function woche(zeilen) {
  const blocks = [{
    addr: "Musterweg 9, 10000 Musterstadt", rechnr: "",
    titles: ["P-W1-MUSTER", "", "", "", "", "", ""],
    days: Array(7).fill(null).map(() => ({ uhrzeit: "", kunde: "", anr: "", status: "" })),
    pers: zeilen.map((z) => {
      const r = leereZeile();
      r.perDay[0] = { ...leereZelle(), ...z };
      return r;
    }),
    mat: [],
  }];
  blocks[0].days[0] = { uhrzeit: "07:00-15:00", kunde: "P-W1-KUNDE", anr: "", status: "" };
  return { tag: "2026-W40", monday: "28.09.2026", blocks };
}
