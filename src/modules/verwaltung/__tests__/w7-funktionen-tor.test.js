// ============================================================
//  BANC W7 · LA PORTE DE LA CLASSIFICATION — KETTE (Wortlaut 259, clause 232)
//
//  LE WORTLAUT (259, Wilfrid, 30.09.2026) : « oui mais les noms ne sont pas
//  encore classé..il va falloir une liste de tout les mitarbeiter classée
//  avec leur fonction..c est pas encore le cas ». Et la clause 372 : « les
//  nom des mitarbeiter qui sont proposer doivent etre ceux qui match avec la
//  fonction voulu..par exemple dans la planification ».
//
//  CLASSER, C'EST ÉCRIRE. Tout ce qui s'écrit ici passe par une porte qui a
//  un droit EN CLAIR, une trace, une cloche et un chemin de retour — les
//  onze contrôles du Gate Sweep (clause 232). Ce banc ne relit pas la
//  SOURCE de la porte (c'est le travail du balayage, `--tor`) : il la fait
//  TOURNER contre un magasin réel en mémoire et lit ce qui reste derrière.
//  Un balayage dit ce qui est écrit ; seul un banc dit ce qui se produit.
//
//  LA CHAÎNE VA JUSQU'AU BOUT, et c'est là son intérêt : après la porte, la
//  liste de la clause 259 (`funktionslisteBauen`) est reconstruite depuis le
//  magasin, et ce qui était une PROPOSITION doit y être devenu une
//  CONFIRMATION — sans quoi le bouton de l'écran ne changerait rien de ce
//  que l'œil regarde.
//
//  Fixtures inventées, aucune donnée personnelle.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { STAMMDATEN_KEY } from "../../../lib/lohnsaetze.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { notificationsRepository } from "../../notifications/repository.js";
import { verwaltungRepository, VERWALTUNG_KEY } from "../repository.js";
import { funktionenRepository, funktionenGlockeId } from "../funktionenRepository.js";
import { funktionslisteBauen } from "../../../lib/funktionsliste.js";
import { funktionenVon } from "../logic.js";
import { AKTION_LABEL } from "../../verlauf/aktionen.js";
import { ttFor } from "../../../i18n.js";
import AUTO from "../../../i18n.auto.js";

const LANGS5 = ["fr", "en", "tr", "pl", "ro"];

/** CE QUE LE DICTIONNAIRE DÉCLARE, et non ce qu'il rend : `ttFor` retombe sur
 *  l'allemand quand la clé manque, donc « la valeur diffère » confondrait une
 *  clé absente avec un mot de la maison gardé tel quel. */
const deklariert = (lang, de) => {
  const d = AUTO[lang];
  return d && Object.prototype.hasOwnProperty.call(d, de) ? d[de] : null;
};

const MA = { id: "ma-w7-1", name: "Nord Alma" };
const ANDERER = { id: "ma-w7-2", name: "Ost Bruno" };

const stammdatenSetzen = () => sSet(STAMMDATEN_KEY, {
  mitarbeiter: [
    { id: MA.id, name: MA.name },
    { id: ANDERER.id, name: ANDERER.name, funktionen: ["100 SI"] },
  ],
});

const ficheAus = async (id) => {
  const blob = await sGet(STAMMDATEN_KEY, null);
  return (blob.mitarbeiter || []).find((m) => m.id === id);
};

const spuren = async (aktion) =>
  (await verlaufListe("verwaltung")).filter((e) => e.aktion === aktion);

const glocken = async (id) =>
  (await notificationsRepository.list({ art: "ma", id }))
    .filter((n) => n.typ === "funktionen_bestaetigt");

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  // Celui qui pousse la porte : la Verwaltung, l'un des trois profils que
  // `SCHREIB_BEREICHE.verwaltung` nomme (master · chefin · verwaltung).
  setVerlaufAkteur({ name: "P-W7 Verwalterin", rolle: "Verwaltung", drole: "verwaltung" });
  await stammdatenSetzen();
  await notificationsRepository.zurueckziehen(funktionenGlockeId(MA.id));
  await notificationsRepository.zurueckziehen(funktionenGlockeId(ANDERER.id));
});

// ============================================================
describe("① le droit, EN CLAIR et devant le magasin (Gate Sweep, contrôles 1 à 3)", () => {
  it("la Verwaltung écrit — et la fiche porte ce qu'on lui a donné", async () => {
    const r = await funktionenRepository.funktionenBestaetigen({ maId: MA.id, codes: ["150 SA"] });
    expect(r.geaendert).toBe(true);
    expect(r.funktionen).toEqual(["150 SA"]);
    expect((await ficheAus(MA.id)).funktionen).toEqual(["150 SA"]);
  });

  it("un profil SANS le domaine est refusé, il apprend POURQUOI, et le magasin ne bouge pas", async () => {
    setVerlaufAkteur({ name: "P-W7 Dispo", rolle: "Einsatzleitung", drole: "einsatzleiter" });
    await expect(funktionenRepository.funktionenBestaetigen({ maId: MA.id, codes: ["150 SA"] }))
      .rejects.toThrow(/Personalakte|Verwaltung|Berechtigung|darf/i);
    expect((await ficheAus(MA.id)).funktionen, "la fiche a bougé malgré le refus").toBe(undefined);
    expect(await spuren("funktionen_bestaetigt")).toEqual([]);
  });

  it("le retour est gardé par la MÊME porte, avec le même domaine", async () => {
    await funktionenRepository.funktionenBestaetigen({ maId: MA.id, codes: ["150 SA"] });
    setVerlaufAkteur({ name: "P-W7 Dispo", rolle: "Einsatzleitung", drole: "einsatzleiter" });
    await expect(funktionenRepository.funktionenZuruecknehmen({
      maId: MA.id, grund: "Versehen" })).rejects.toThrow();
    expect((await ficheAus(MA.id)).funktionen).toEqual(["150 SA"]);
  });

  it("hors session (banc, semis, rejeu serveur) la garde se TAIT — elle ne retire rien à personne", async () => {
    setVerlaufAkteur(null);
    await funktionenRepository.funktionenBestaetigen({ maId: MA.id, codes: ["150 SA"] });
    expect((await ficheAus(MA.id)).funktionen).toEqual(["150 SA"]);
  });
});

// ============================================================
describe("② les refus DISENT pourquoi — jamais un « nicht möglich » nu", () => {
  it("sans homme, sans liste, sans fiche : trois refus, trois phrases différentes", async () => {
    await expect(funktionenRepository.funktionenBestaetigen({ codes: ["150 SA"] }))
      .rejects.toThrow("Mitarbeiter wählen");
    await expect(funktionenRepository.funktionenBestaetigen({ maId: MA.id }))
      .rejects.toThrow("Funktionen fehlen");
    await expect(funktionenRepository.funktionenBestaetigen({ maId: "gibt-es-nicht", codes: [] }))
      .rejects.toThrow("Diese Personalakte gibt es nicht mehr");
  });

  it("« pas de fonction sans code » : une liste que le catalogue ignore est REFUSÉE, pas raccourcie en silence", async () => {
    await expect(funktionenRepository.funktionenBestaetigen({ maId: MA.id, codes: ["Kaffeekochen"] }))
      .rejects.toThrow("Keine dieser Funktionen steht im Katalog");
    expect((await ficheAus(MA.id)).funktionen).toBe(undefined);
    // mais une liste MIXTE garde ce qui a un code — et seulement cela
    await funktionenRepository.funktionenBestaetigen({ maId: MA.id, codes: ["Kaffeekochen", "150 SA"] });
    expect((await ficheAus(MA.id)).funktionen).toEqual(["150 SA"]);
  });

  it("chaque phrase de refus est déclarée dans les cinq langues, et servie", async () => {
    for (const de of ["Mitarbeiter wählen", "Funktionen fehlen",
      "Diese Personalakte gibt es nicht mehr", "Keine dieser Funktionen steht im Katalog",
      "Grund ist Pflicht"]) {
      for (const lang of LANGS5) {
        const v = deklariert(lang, de);
        expect(v, `« ${de} » n'est pas déclaré en ${lang}`).toBeTruthy();
        expect(ttFor(lang, de), `« ${de} » déclaré mais pas servi en ${lang}`).toBe(v);
        expect(v, `un refus qui revient identique en ${lang}`).not.toBe(de);
      }
    }
  });
});

// ============================================================
describe("③ le second clic ne décide rien (contrôles 7 et 8 : DOUBLE CLICK, IDEMPOTENCE)", () => {
  it("reposer la MÊME liste n'écrit pas, ne trace pas, ne sonne pas", async () => {
    await funktionenRepository.funktionenBestaetigen({ maId: MA.id, codes: ["150 SA"] });
    const r = await funktionenRepository.funktionenBestaetigen({ maId: MA.id, codes: ["150 SA"] });
    expect(r.geaendert).toBe(false);
    expect((await spuren("funktionen_bestaetigt")).length,
      "un doigt qui glisse ne laisse pas deux lignes au Verlauf").toBe(1);
    expect((await glocken(MA.id)).length, "ni deux cloches").toBe(1);
  });

  it("l'ORDRE d'écriture n'est pas une décision : « 150, 100 » est la même liste que « 100, 150 »", async () => {
    await funktionenRepository.funktionenBestaetigen({ maId: MA.id, codes: ["150 SA", "100 SI"] });
    const r = await funktionenRepository.funktionenBestaetigen({ maId: MA.id, codes: ["100 SI", "150 SA"] });
    expect(r.geaendert).toBe(false);
    expect((await ficheAus(MA.id)).funktionen).toEqual(["100 SI", "150 SA"]);
  });

  it("une fiche SANS champ n'est pas une fiche à liste vide : la première écriture vide compte", async () => {
    // `funktionen: undefined` → poser `[]` EST un acte (le champ naît) ;
    // reposer `[]` derrière n'en est plus un.
    const premier = await funktionenRepository.funktionenBestaetigen({ maId: MA.id, codes: [] });
    expect(premier.geaendert).toBe(true);
    expect((await ficheAus(MA.id)).funktionen).toEqual([]);
    expect((await funktionenRepository.funktionenBestaetigen({ maId: MA.id, codes: [] })).geaendert).toBe(false);
  });

  it("un homme n'hérite pas de la classification d'un autre", async () => {
    await funktionenRepository.funktionenBestaetigen({ maId: MA.id, codes: ["150 SA"] });
    expect((await ficheAus(ANDERER.id)).funktionen).toEqual(["100 SI"]);
    expect((await glocken(ANDERER.id)).length).toBe(0);
  });
});

// ============================================================
describe("④ la trace — avant, après, l'acteur, et le libellé en cinq langues (contrôle 9 : AUDIT)", () => {
  it("la ligne dit d'où l'on vient et où l'on va", async () => {
    await funktionenRepository.funktionenBestaetigen({ maId: ANDERER.id, codes: ["100 SI", "300 SAS"] });
    const [spur] = await spuren("funktionen_bestaetigt");
    expect(spur).toBeTruthy();
    expect(spur.vorher).toBe("100 SI");
    expect(spur.nachher).toBe("100 SI, 300 SAS");
    expect(spur.details.mitarbeiterId).toBe(ANDERER.id);
    expect(spur.details.nachher).toEqual(["100 SI", "300 SAS"]);
  });

  it("l'acteur est une PERSONNE, jamais un rôle nu — et l'auteur passé en argument l'emporte", async () => {
    await funktionenRepository.funktionenBestaetigen({ maId: MA.id, codes: ["150 SA"] });
    expect((await spuren("funktionen_bestaetigt"))[0].akteur).toContain("Verwalterin");
    await funktionenRepository.funktionenBestaetigen({
      maId: MA.id, codes: ["150 SA", "250 BAE"], von: "P-W7 Chefin" });
    expect((await spuren("funktionen_bestaetigt"))[0].akteur).toBe("P-W7 Chefin");
  });

  it("les deux actes ont leur libellé, et il se lit dans les cinq langues (K-1676)", async () => {
    for (const code of ["funktionen_bestaetigt", "funktionen_zurueckgenommen"]) {
      const de = AKTION_LABEL[code];
      expect(de, `${code} n'a pas de libellé`).toBeTruthy();
      expect(de, "un libellé n'est pas le code lui-même").not.toBe(code);
      for (const lang of LANGS5) {
        const v = deklariert(lang, de);
        expect(v, `« ${de} » n'est pas déclaré en ${lang}`).toBeTruthy();
        expect(ttFor(lang, de), `« ${de} » déclaré mais pas servi en ${lang}`).toBe(v);
      }
    }
  });

  it("le libellé de la confirmation ne se confond pas avec celui de la Zuordnung de la Verwaltung", async () => {
    // Deux actes distincts : `funktionen_gesetzt` écrit la Zuordnung,
    // `funktionen_bestaetigt` écrit la FICHE. Un libellé partagé ferait lire
    // deux décisions comme une seule.
    expect(AKTION_LABEL.funktionen_bestaetigt).not.toBe(AKTION_LABEL.funktionen_gesetzt);
  });
});

// ============================================================
describe("⑤ la cloche — celui que ça concerne l'apprend (contrôle 10 : NOTIFICATION)", () => {
  it("l'homme classé reçoit sa cloche, avec un id DÉTERMINISTE", async () => {
    await funktionenRepository.funktionenBestaetigen({ maId: MA.id, codes: ["150 SA"] });
    const [g] = await glocken(MA.id);
    expect(g).toBeTruthy();
    expect(g.id).toBe(funktionenGlockeId(MA.id));
    expect(g.text).toBe("150 SA");
    expect(g.ziel).toEqual({ tab: "profil" });
  });

  it("le titre de la cloche reste allemand — l'écran du destinataire le traduit", async () => {
    await funktionenRepository.funktionenBestaetigen({ maId: MA.id, codes: ["150 SA"] });
    const [g] = await glocken(MA.id);
    expect(g.titel).toBe("Funktionen bestätigt");
    for (const lang of LANGS5)
      expect(deklariert(lang, g.titel), `le titre de la cloche en ${lang}`).toBeTruthy();
  });

  it("§11.1 — la classification tombée à rien RETIRE la cloche, elle ne la laisse pas mentir", async () => {
    await funktionenRepository.funktionenBestaetigen({ maId: MA.id, codes: ["150 SA"] });
    expect((await glocken(MA.id)).length).toBe(1);
    await funktionenRepository.funktionenZuruecknehmen({ maId: MA.id, grund: "Schein abgelaufen" });
    expect((await glocken(MA.id)).length, "la cloche annonce encore une fonction qui n'existe plus").toBe(0);
  });

  it("un retrait PARTIEL laisse la cloche, avec ce qui reste", async () => {
    await funktionenRepository.funktionenBestaetigen({ maId: MA.id, codes: ["150 SA", "250 BAE"] });
    await funktionenRepository.funktionenZuruecknehmen({
      maId: MA.id, codes: ["250 BAE"], grund: "nie in dieser Funktion gefahren" });
    const [g] = await glocken(MA.id);
    expect(g.text).toBe("150 SA");
  });
});

// ============================================================
describe("⑥ le chemin de retour, et il EXIGE son motif (contrôles 5 et 11)", () => {
  it("sans motif, rien n'est repris — et la porte dit pourquoi", async () => {
    await funktionenRepository.funktionenBestaetigen({ maId: MA.id, codes: ["150 SA"] });
    await expect(funktionenRepository.funktionenZuruecknehmen({ maId: MA.id }))
      .rejects.toThrow("Grund ist Pflicht");
    await expect(funktionenRepository.funktionenZuruecknehmen({ maId: MA.id, grund: "   " }))
      .rejects.toThrow("Grund ist Pflicht");
    expect((await ficheAus(MA.id)).funktionen).toEqual(["150 SA"]);
  });

  it("`codes: null` reprend TOUT ; une liste ne reprend QUE ces codes-là", async () => {
    await funktionenRepository.funktionenBestaetigen({ maId: MA.id, codes: ["150 SA", "250 BAE", "300 SAS"] });
    await funktionenRepository.funktionenZuruecknehmen({
      maId: MA.id, codes: ["250 BAE"], grund: "eine Zeile war falsch" });
    expect((await ficheAus(MA.id)).funktionen, "corriger une ligne a effacé les autres")
      .toEqual(["150 SA", "300 SAS"]);
    await funktionenRepository.funktionenZuruecknehmen({ maId: MA.id, grund: "Akte neu aufgesetzt" });
    expect((await ficheAus(MA.id)).funktionen).toEqual([]);
  });

  it("le motif VOYAGE jusqu'au journal — un retrait sans mot ne se relit pas six mois après", async () => {
    await funktionenRepository.funktionenBestaetigen({ maId: MA.id, codes: ["150 SA", "250 BAE"] });
    await funktionenRepository.funktionenZuruecknehmen({
      maId: MA.id, codes: ["250 BAE"], grund: "Schein abgelaufen" });
    const [spur] = await spuren("funktionen_zurueckgenommen");
    expect(spur.grund).toBe("Schein abgelaufen");
    expect(spur.details.entfernt).toEqual(["250 BAE"]);
    expect(spur.vorher).toBe("150 SA, 250 BAE");
    expect(spur.nachher).toBe("150 SA");
  });

  it("reprendre ce qui n'a jamais été posé n'est pas un acte", async () => {
    const r = await funktionenRepository.funktionenZuruecknehmen({ maId: MA.id, grund: "sicherheitshalber" });
    expect(r.geaendert).toBe(false);
    expect(await spuren("funktionen_zurueckgenommen")).toEqual([]);
  });
});

// ============================================================
describe("⑦ la cascade — la Zuordnung de la Verwaltung est remise en phase", () => {
  it("après la porte, `funktionenVon` rend CE QUI VIENT D'ÊTRE ÉCRIT", async () => {
    // Le piège mesuré : `funktionenVon` lit la Zuordnung EN PREMIER. Une
    // porte qui n'écrirait que la fiche serait COUVERTE par une Zuordnung
    // ancienne — l'écran dirait « bestätigt » et la planification lirait
    // encore l'autre.
    await verwaltungRepository.funktionenSetzen(MA.id, ["100 SI"], "P-W7 Altbestand");
    await funktionenRepository.funktionenBestaetigen({ maId: MA.id, codes: ["150 SA"] });
    const S = await sGet(VERWALTUNG_KEY, null);
    expect(S.maFunktionen[MA.id]).toEqual(["150 SA"]);
    expect(funktionenVon({ id: MA.id, funktionen: ["150 SA"] }, S.maFunktionen)).toEqual(["150 SA"]);
  });

  it("la trace le DIT : la Zuordnung a été rattrapée, ou elle ne l'a pas été", async () => {
    await funktionenRepository.funktionenBestaetigen({ maId: MA.id, codes: ["150 SA"] });
    expect((await spuren("funktionen_bestaetigt"))[0].details.zuordnungNachgezogen).toBe(true);
  });

  it("le retrait la remet en phase aussi — sinon l'homme resterait planifiable", async () => {
    await funktionenRepository.funktionenBestaetigen({ maId: MA.id, codes: ["150 SA"] });
    await funktionenRepository.funktionenZuruecknehmen({ maId: MA.id, grund: "Schein abgelaufen" });
    expect((await sGet(VERWALTUNG_KEY, null)).maFunktionen[MA.id]).toEqual([]);
  });
});

// ============================================================
describe("⑧ la lecture de la fiche — `null` n'est pas `[]`", () => {
  it("« cet homme n'a pas de fiche ici » ne se dit pas comme « sa fiche ne porte rien »", async () => {
    expect(await funktionenRepository.fiche("gibt-es-nicht")).toBe(null);
    expect((await funktionenRepository.fiche(MA.id)).funktionen,
      "un champ absent rendu comme une liste vide").toBe(null);
    await funktionenRepository.funktionenBestaetigen({ maId: MA.id, codes: [] });
    expect((await funktionenRepository.fiche(MA.id)).funktionen).toEqual([]);
  });

  it("la lecture ne juge aucun droit : regarder n'est pas écrire", async () => {
    setVerlaufAkteur({ name: "P-W7 Dispo", rolle: "Einsatzleitung", drole: "einsatzleiter" });
    expect((await funktionenRepository.fiche(ANDERER.id)).funktionen).toEqual(["100 SI"]);
  });
});

// ============================================================
describe("⑨ LA CHAÎNE — la proposition devient une confirmation sous l'œil de la clause 259", () => {
  const wochen = [{
    tag: "KW37", monday: "2026-09-07",
    blocks: [{
      titles: ["Baustelle Muster", "", "", "", "", "", ""],
      days: [{ uhrzeit: "07:00-15:00", kunde: "Musterkunde", anr: "A-0001" }],
      pers: [{ perDay: [{ gemeldet: MA.name, funktion: "150 SA" }] }],
    }],
  }];

  const liste = async () => funktionslisteBauen({
    sd: await sGet(STAMMDATEN_KEY, null),
    maFunktionen: (await sGet(VERWALTUNG_KEY, null) || {}).maFunktionen || null,
    wochen, qualis: [], heute: "2026-09-30",
  });

  it("avant la porte : une PROPOSITION, et l'homme compté « nicht eingeordnet »", async () => {
    const r = await liste();
    const z = r.zeilen.find((x) => x.name === MA.name);
    expect(z.nichtEingeordnet).toBe(true);
    expect(z.bestaetigt).toEqual([]);
    expect(z.vorgeschlagen.map((v) => v.code)).toEqual(["150 SA"]);
    expect(z.vorgeschlagen[0].quelle).toBe("schicht");
  });

  it("après la porte : une CONFIRMATION, la proposition disparaît, le compte du manque baisse", async () => {
    const avant = (await liste()).zahl.nichtEingeordnet;
    await funktionenRepository.funktionenBestaetigen({ maId: MA.id, codes: ["150 SA"] });
    const r = await liste();
    const z = r.zeilen.find((x) => x.name === MA.name);
    expect(z.bestaetigt).toEqual(["150 SA"]);
    expect(z.nichtEingeordnet).toBe(false);
    expect(z.vorgeschlagen, "ce qui est acquis se propose encore").toEqual([]);
    expect(r.zahl.nichtEingeordnet).toBe(avant - 1);
    // et la provenance affichée est celle que la porte a réellement remise
    // en phase, pas celle qu'on espère
    expect(z.quelleBestaetigt).toBe("verwaltung");
  });

  it("après le retour : la proposition REVIENT, parce que la Schicht, elle, a bien eu lieu", async () => {
    await funktionenRepository.funktionenBestaetigen({ maId: MA.id, codes: ["150 SA"] });
    await funktionenRepository.funktionenZuruecknehmen({ maId: MA.id, grund: "Einordnung war falsch" });
    const z = (await liste()).zeilen.find((x) => x.name === MA.name);
    expect(z.bestaetigt).toEqual([]);
    expect(z.nichtEingeordnet).toBe(true);
    expect(z.vorgeschlagen.map((v) => v.code)).toEqual(["150 SA"]);
  });
});
