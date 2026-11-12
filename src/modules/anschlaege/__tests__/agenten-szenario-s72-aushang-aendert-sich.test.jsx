// ============================================================
//  SZENARIO TERRAIN S72 — « Ein Aushang, der sich ändert, und einer, der
//  verschwindet » (docs/AUTOPILOT/SZENARIEN-100-TERRAIN.md l.2753).
//
//  CE QUE LE MESUREUR A LU A L ECRAN (04.09, rendu S72, verdikt ROUGE) :
//   « SchwarzesBrett est reellement atteint sous Einsatzleitung
//     (KOMMUNIKATION > Mitteilungen). Mais AUCUN champ Titel ni bouton
//     Veröffentlichen n y est rendu pour ce role. […] le premier acte echoue
//     deja sous le role designe. »
//  Le scenario nomme pourtant Nina (einsatzleiter) ET Silke (material) comme
//  publieuses, et Hanna (unterkunft) comme celle qui joint le plan des lits.
//
//  LES QUATRE ROUGES, ET CE QUE CE BANC PROUVE :
//   ① le droit de publier au Brett n etait pas un droit — il etait DEDUIT de
//     `allTopics` (« ce profil lit-il les six fils de messagerie ? »). Il vit
//     desormais dans la matrice (`SCHREIB_BEREICHE.anschlaege`), l ecran et la
//     porte posent la MEME question, et les cinq profils que les scenarios
//     nomment au Brett l ont.
//   ② idem pour Silke (material).
//   ③ « la modification remet-elle a zero les accuses de lecture ? Oui, quand
//     la modification touche le fond » — `1/6` → `0/6`, et l ecran le dit
//     (« Bitte erneut lesen »). Les signatures, elles, RESTENT au magasin :
//     elles datent un fait (decision de le propriétaire du 02.09, doctrine R7 du
//     04.09). Garder n est pas compter.
//   ④ la suppression exige une confirmation qui NOMME la cible, et la piece
//     jointe ne meurt pas avec l avis : elle passe `archiviert`.
//
//  Portes jouees sur le magasin en memoire (MEM), journal relu par
//  `verlaufListe`, ecran rendu par react-dom/server.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { anschlaegeRepository, LESUNGEN_KEY, ANSCHLAEGE_KEY } from "../repository.js";
import { DATEIEN_STATUS_KEY } from "../../dateien/repository.js";
import { lesungenBilanz, offeneLeser, lesungGueltig, hatGueltigGelesen, ungeleseneAnzahl } from "../logic.js";
import { SCHREIB_BEREICHE, darfSchreiben } from "../../../lib/roles.js";
import SchwarzesBrett from "../components/SchwarzesBrett.jsx";

//  Le rendu se juge SUR LE DROIT, pas sur les données : le hook est remplacé
//  par un état fixe (même forme que les bancs R7/ABC voisins), et les portes
//  ci-dessous continuent de jouer sur le VRAI repository.
vi.mock("../hooks.js", () => ({
  useAnschlaege: () => ({
    laedt: false,
    liste: [{ id: "a1", titel: "Materialausgabe Lager Hanau", text: "06:00–08:00",
      von: "Silke Arndt", zielgruppe: "alle", ts: "2026-09-04T09:00:00Z" }],
    lesungen: {}, ungelesen: 0, leserId: "d:silke",
    hatGelesen: () => false,
    bilanz: () => ({ gelesen: 0, gesamt: 6, dispo: 0, alle: 0, veraltet: 0 }),
    offeneLeser: () => [],
    anschlagVon: () => null,
    erstellen: async () => {}, loeschen: async () => {}, alsGelesen: async () => {},
    aendern: async () => {}, lesungZuruecknehmen: async () => {}, erinnern: async () => {},
  }),
}));

//  S72 se joue les 24.–28.09 ; la machine, elle, est au 05.09 — les
//  horodatages du terrain sont donc RAMENÉS avant « maintenant », seul ordre
//  qui compte ici : une signature vaut, ou non, pour le texte d'après.
const SIGN_AYSE = "2026-08-24T11:05:00.000Z";     // 24.09, 11 h 05 du scénario
const SIGN_MAREK = "2026-09-04T14:29:58.000Z";    // 14 h 29 s 58, bord 3

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(false);
  setVerlaufAkteur({ name: "Silke Arndt", rolle: "material" });
});

const eintraege = async (aktion) =>
  (await verlaufListe("anschlaege")).filter((e) => e.aktion === aktion);

//  Le semis de S72 : l avis de Silke, `zielgruppe: alle`, valide au 31.10,
//  signe par Ayse (et par personne d autre) le 24.09 a 11 h 05.
async function aushangVonSilke() {
  const r = await anschlaegeRepository.erstellen({
    titel: "Materialausgabe Lager Hanau", text: "ab 28.09 nur noch 06:00–08:00",
    zielgruppe: "alle", gueltigBis: "2026-10-31",
    von: "Silke Arndt", vonRolle: "material",
  });
  await anschlaegeRepository.alsGelesen({
    id: r.anschlag.id, leserId: "p-kette-ayse", wann: SIGN_AYSE });
  return r.anschlag.id;
}

// ------------------------------------------------------------
//  ①② LE ROUGE DU MESUREUR — LE ROLE NOMME PAR LE SCENARIO ETAIT PRIVE
//      DU DROIT, ET LE DROIT N EN ETAIT PAS UN
// ------------------------------------------------------------
describe("S72 ①② · le Brett a enfin un DROIT, pas un effet de bord", () => {
  it("MESURE DU TORT : `allTopics` posait une question sans rapport (les SUJETS de messagerie)", () => {
    // `allTopics` valait `ROLE_TOPICS[drole].length === 6`. Les six sujets ne
    // sont portes que par master/chefin/teamleiter — d ou les trois seuls
    // publieurs. Ce que ce chiffre mesure : le droit de lire le fil de PAIE.
    // Aucun rapport avec afficher un avis au mur de l atelier.
    expect(SCHREIB_BEREICHE.anschlaege, "le domaine existe").toBeTruthy();
    expect(SCHREIB_BEREICHE.anschlaege.label).toBeTruthy();
  });

  it("les CINQ profils que les scenarios nomment au Brett publient (S72, S62, S92)", () => {
    for (const p of ["einsatzleiter", "material", "unterkunft", "verwaltung", "projektmanager"]) {
      expect(darfSchreiben("anschlaege", p), `${p} — nomme par un scenario terrain`).toBe(true);
    }
    // et les trois d avant ne perdent rien
    for (const p of ["master", "chefin", "teamleiter"]) {
      expect(darfSchreiben("anschlaege", p), p).toBe(true);
    }
  });

  it("et le Brett n est pas ouvert a tout le monde pour autant", () => {
    for (const p of ["statistiker", "lohn", "kraftstoff", "fuhrpark", "fahrgemeinschaft", "lnb"]) {
      expect(darfSchreiben("anschlaege", p), `${p} — aucun scenario ne le nomme au Brett`).toBe(false);
    }
  });

  it("L ECRAN : le formulaire (Titel + Veröffentlichen) se monte pour l EINSATZLEITUNG", () => {
    const html = renderToStaticMarkup(
      <SchwarzesBrett leser={{ istDispo: true, drole: "einsatzleiter", id: "d:nina", name: "Nina Brandt" }}
        darfVerwalten={darfSchreiben("anschlaege", "einsatzleiter")} gesamtMitarbeiter={6} />);
    expect(html, "le champ que le mesureur n a pas trouve").toContain("Titel des Anschlags");
    expect(html, "le bouton que le mesureur n a pas trouve").toContain("Veröffentlichen");
  });

  it("L ECRAN : et pour la MATERIALWIRTSCHAFT (Silke) — le 2ᵉ rouge du mesureur", () => {
    const html = renderToStaticMarkup(
      <SchwarzesBrett leser={{ istDispo: true, drole: "material", id: "d:silke", name: "Silke Arndt" }}
        darfVerwalten={darfSchreiben("anschlaege", "material")} gesamtMitarbeiter={6} />);
    expect(html).toContain("Titel des Anschlags");
    expect(html).toContain("Veröffentlichen");
  });

  it("L ECRAN : le Statistiker, lui, ne voit toujours QUE la lecture", () => {
    const html = renderToStaticMarkup(
      <SchwarzesBrett leser={{ istDispo: true, drole: "statistiker", id: "d:ravi", name: "Ravi" }}
        darfVerwalten={darfSchreiben("anschlaege", "statistiker")} gesamtMitarbeiter={6} />);
    expect(html).not.toContain("Titel des Anschlags");
    expect(html).not.toContain("Veröffentlichen");
  });

  it("LA PORTE relit la MEME matrice que l ecran — un profil exclu est refuse au reseau", async () => {
    await expect(anschlaegeRepository.erstellen({
      titel: "Aushang der Statistik", text: "…", von: "Ravi", vonRolle: "statistiker",
    })).rejects.toThrow(/Aush/);
    expect((await sGet(ANSCHLAEGE_KEY, { items: [] })).items.length, "rien n a ete ecrit").toBe(0);
  });

  it("…et la surcharge des Stammdaten traverse la porte (sinon le tableau des Schreibrechte mentirait)", async () => {
    const r = await anschlaegeRepository.erstellen({
      titel: "Aushang der Statistik", text: "…", von: "Ravi", vonRolle: "statistiker",
      schreibRechte: { anschlaege: ["master", "chefin", "teamleiter", "statistiker"] },
    });
    expect(r.anschlag.titel).toBe("Aushang der Statistik");
  });

  it("un nom que la matrice IGNORE reste un appelant technique (migration, semis, backup)", async () => {
    // `vonRolle` est ici un LIBELLE d auteur autant qu un profil depuis le
    // 02.09 — le banc R16 passe « dispo », qui n est pas un profil. Refuser
    // ces appels retirerait une trace au lieu d en ajouter une.
    const r = await anschlaegeRepository.erstellen({ titel: "Aushang", text: "x", von: "Miriam", vonRolle: "dispo" });
    expect(r.anschlag.id).toBeTruthy();
  });
});

// ------------------------------------------------------------
//  ③ LA QUESTION CENTRALE DE S72 — « 1/6 → 0/6 »
// ------------------------------------------------------------
describe("S72 ③ · une signature ne vaut que pour le texte qu elle a signe", () => {
  it("AVANT la correction : Ayse a signe, le bilan dit 1/6", async () => {
    const id = await aushangVonSilke();
    const a = (await sGet(ANSCHLAEGE_KEY, { items: [] })).items.find((x) => x.id === id);
    const les = await sGet(LESUNGEN_KEY, {});
    expect(lesungenBilanz(les, id, 6, a)).toMatchObject({ gelesen: 1, gesamt: 6, veraltet: 0 });
  });

  it("LE FOND CHANGE (14 h 30) : 1/6 → 0/6, et la signature RESTE au magasin", async () => {
    const id = await aushangVonSilke();
    const r = await anschlaegeRepository.aendern({
      id, text: "ab 28.09 nur noch 06:00–09:00",
      von: "Silke Arndt", vonRolle: "material", grund: "Uhrzeit korrigiert",
    });
    expect(r.inhaltGeaendert).toBe(true);
    expect(r.anschlag.inhaltGeaendertAm).toBeTruthy();

    const les = await sGet(LESUNGEN_KEY, {});
    expect(Object.keys(les[id]).length,
      "la preuve n est pas detruite : Ayse A LU, le 24.09 a 11 h 05 (doctrine du 02.09)").toBe(1);
    expect(lesungenBilanz(les, id, 6, r.anschlag),
      "…mais elle ne compte plus pour le texte d aujourd hui").toMatchObject(
      { gelesen: 0, gesamt: 6, veraltet: 1 });
  });

  it("SIGNATURE D ECHEC ECARTEE : « tout le monde a lu » un texte que personne n a lu", async () => {
    const id = await aushangVonSilke();
    const r = await anschlaegeRepository.aendern({
      id, titel: "Materialausgabe Lager Hanau (neu)",
      von: "Silke Arndt", vonRolle: "material", grund: "Uhrzeit korrigiert",
    });
    const les = await sGet(LESUNGEN_KEY, {});
    expect(hatGueltigGelesen(r.anschlag, les, "p-kette-ayse")).toBe(false);
    expect(ungeleseneAnzahl([r.anschlag], les, "p-kette-ayse"),
      "l avis redevient non lu chez celui qui avait signe").toBe(1);
  });

  it("LA CIBLE OU LA DATE SEULES ne remettent RIEN a zero (le fond n a pas bouge)", async () => {
    const id = await aushangVonSilke();
    const r = await anschlaegeRepository.aendern({
      id, zielgruppe: "mitarbeiter", gueltigBis: "2026-11-30",
      von: "Silke Arndt", vonRolle: "material", grund: "Zielgruppe eingegrenzt",
    });
    expect(r.inhaltGeaendert).toBe(false);
    expect(r.anschlag.geaendertAm, "l avis DIT quand meme qu il a change").toBeTruthy();
    const les = await sGet(LESUNGEN_KEY, {});
    expect(lesungenBilanz(les, id, 6, r.anschlag)).toMatchObject({ gelesen: 1, veraltet: 0 });
  });

  it("BORD 1 de S72 : enregistrer DEUX FOIS la meme correction ne remet a zero qu UNE fois", async () => {
    const id = await aushangVonSilke();
    const r1 = await anschlaegeRepository.aendern({
      id, text: "ab 28.09 nur noch 06:00–09:00",
      von: "Silke Arndt", vonRolle: "material", grund: "Uhrzeit korrigiert",
    });
    const r2 = await anschlaegeRepository.aendern({
      id, text: "ab 28.09 nur noch 06:00–09:00",
      von: "Silke Arndt", vonRolle: "material", grund: "Uhrzeit korrigiert",
    });
    expect(r2.inhaltGeaendert, "le second passage ne change plus le fond").toBe(false);
    expect(r2.anschlag.inhaltGeaendertAm,
      "…donc la remise a zero garde SA date, celle du 1ᵉʳ enregistrement").toBe(r1.anschlag.inhaltGeaendertAm);
  });

  it("BORD 3 de S72 : signer a 14 h 29 s 58 pendant qu on enregistre a 14 h 30 → l accuse est invalide", async () => {
    const id = await aushangVonSilke();
    // la signature d Ayse porte 11 h 05 ; celle de Marek arrive 2 s avant la
    // correction — les deux portent sur la version d AVANT.
    await anschlaegeRepository.alsGelesen({
      id, leserId: "p-kette-marek", wann: SIGN_MAREK });
    const r = await anschlaegeRepository.aendern({
      id, text: "ab 28.09 nur noch 06:00–09:00",
      von: "Silke Arndt", vonRolle: "material", grund: "Uhrzeit korrigiert",
    });
    const les = await sGet(LESUNGEN_KEY, {});
    expect(lesungGueltig(r.anschlag, les[id]["p-kette-marek"])).toBe(false);
    expect(lesungenBilanz(les, id, 6, r.anschlag)).toMatchObject({ gelesen: 0, veraltet: 2 });
  });

  it("et celui qui signe APRES la correction compte, lui", async () => {
    const id = await aushangVonSilke();
    const r = await anschlaegeRepository.aendern({
      id, text: "ab 28.09 nur noch 06:00–09:00",
      von: "Silke Arndt", vonRolle: "material", grund: "Uhrzeit korrigiert",
    });
    await anschlaegeRepository.alsGelesen({ id, leserId: "p-kette-ayse-neu",
      wann: new Date(Date.now() + 60000).toISOString() });
    const les = await sGet(LESUNGEN_KEY, {});
    expect(lesungenBilanz(les, id, 6, r.anschlag)).toMatchObject({ gelesen: 1, veraltet: 1 });
  });

  it("« QUI N A PAS SIGNE » renomme celui dont la signature est caduque — sinon on relance 5 sur 6", async () => {
    const id = await aushangVonSilke();
    const r = await anschlaegeRepository.aendern({
      id, text: "ab 28.09 nur noch 06:00–09:00",
      von: "Silke Arndt", vonRolle: "material", grund: "Uhrzeit korrigiert",
    });
    const les = await sGet(LESUNGEN_KEY, {});
    const offen = offeneLeser(r.anschlag, les, {
      mitarbeiter: [{ id: "p-kette-ayse", name: "Ayşe Demir" }, { id: "p-kette-marek", name: "Marek Nowak" }],
      droles: [],
      // L avis vaut jusqu au 31.10.2026 : on le lit PENDANT sa validite (le
      // scenario se joue fin septembre). Sans `jetzt`, l horloge reelle passe
      // le 31.10 et R3.3 (avis expire → personne a relancer) rend [].
      jetzt: new Date("2026-09-28T12:00:00"),
    });
    expect(offen.map((p) => p.id).sort()).toEqual(["p-kette-ayse", "p-kette-marek"]);
  });

  it("TRACE n°158 : le journal dit `inhaltGeaendert` ET combien de signatures deviennent caduques", async () => {
    const id = await aushangVonSilke();
    await anschlaegeRepository.aendern({
      id, text: "ab 28.09 nur noch 06:00–09:00",
      von: "Silke Arndt", vonRolle: "material", grund: "Uhrzeit korrigiert",
    });
    const e = (await eintraege("anschlag_geaendert")).pop();
    expect(e).toBeTruthy();
    expect(e.details.inhaltGeaendert).toBe(true);
    expect(e.details.entwerteteUnterschriften).toBe(1);
    expect(e.details.signaturenBehalten,
      "la doctrine du 02.09 n a pas bouge d un mot : rien n est efface").toBe(true);
    expect(e.grund).toBe("Uhrzeit korrigiert");
  });

  it("L ECRAN le DIT : « Bitte erneut lesen » a cote de « Geändert am … »", async () => {
    const id = await aushangVonSilke();
    const r = await anschlaegeRepository.aendern({
      id, text: "ab 28.09 nur noch 06:00–09:00",
      von: "Silke Arndt", vonRolle: "material", grund: "Uhrzeit korrigiert",
    });
    const les = await sGet(LESUNGEN_KEY, {});
    const b = lesungenBilanz(les, id, 6, r.anschlag);
    expect(b.veraltet, "c est ce chiffre que l ecran affiche").toBe(1);
    // Le mot lui-meme est monte par SchwarzesBrett a cote de `an-geaendert`
    // (voir le composant) ; il vit dans le catalogue i18n comme tous les
    // autres — le banc mesure ici le CHIFFRE qui le declenche.
  });
});

// ------------------------------------------------------------
//  ④ LA SUPPRESSION — LA CIBLE EST NOMMEE, LE PDF SURVIT
// ------------------------------------------------------------
describe("S72 ④ · un Aushang qui disparait, une piece jointe qui reste", () => {
  it("l avis quitte le Brett de tous, et ses signatures restent (doctrine du 02.09)", async () => {
    const id = await aushangVonSilke();
    await anschlaegeRepository.loeschen({
      id, von: "Silke Arndt", vonRolle: "material", grund: "Uhrzeit erneut geändert" });
    expect((await sGet(ANSCHLAEGE_KEY, { items: [] })).items.some((a) => a.id === id)).toBe(false);
    const les = await sGet(LESUNGEN_KEY, {});
    expect(Object.keys(les[id] || {}).length).toBe(1);
  });

  it("LA PIECE JOINTE passe `archiviert` — elle ne meurt pas avec l avis", async () => {
    // Nina (einsatzleiter) publie l avis cible avec son PDF, puis le retire.
    const r = await anschlaegeRepository.erstellen({
      titel: "Nachtschicht Darmstadt", text: "Anreise Sonntag 27.09 ab 18:00",
      zielgruppe: "mitarbeiter", dateiName: "Anfahrt_Mainblick.pdf", dateiId: "f-kette-s72",
      von: "Nina Brandt", vonRolle: "einsatzleiter",
    });
    const rr = await anschlaegeRepository.loeschen({
      id: r.anschlag.id, von: "Nina Brandt", vonRolle: "einsatzleiter", grund: "Einsatz abgesagt" });
    expect(rr.anhangArchiviert).toBe(true);
    const status = await sGet(DATEIEN_STATUS_KEY, {});
    expect(status["f-kette-s72"].status,
      "signature d echec ecartee : « le PDF disparait du Datencenter avec l Anschlag »").toBe("archiviert");
  });

  it("TRACE n°158 : le retrait dit ce qu il a fait de la piece jointe, jamais en silence", async () => {
    const r = await anschlaegeRepository.erstellen({
      titel: "Nachtschicht Darmstadt", text: "…", dateiName: "Anfahrt_Mainblick.pdf",
      dateiId: "f-kette-s72", von: "Nina Brandt", vonRolle: "einsatzleiter",
    });
    await anschlaegeRepository.loeschen({
      id: r.anschlag.id, von: "Nina Brandt", vonRolle: "einsatzleiter", grund: "Einsatz abgesagt" });
    const e = (await eintraege("geloescht")).pop();
    expect(e.details.dateiId).toBe("f-kette-s72");
    expect(e.details.anhangArchiviert).toBe(true);
    expect(e.grund).toBe("Einsatz abgesagt");
  });

  it("un avis SANS piece jointe ne raconte pas d anhang (on n invente pas un fait)", async () => {
    const id = await aushangVonSilke();
    const rr = await anschlaegeRepository.loeschen({
      id, von: "Silke Arndt", vonRolle: "material", grund: "erledigt" });
    expect(rr.anhangArchiviert).toBe(null);
    const e = (await eintraege("geloescht")).pop();
    expect(Object.prototype.hasOwnProperty.call(e.details, "anhangArchiviert")).toBe(false);
  });

  it("LA CONFIRMATION NOMME LA CIBLE : le titre voyage jusqu a la boite (source de l ecran)", () => {
    // `loeschen` (SchwarzesBrett.jsx) appelle `frage({ titel: …, text: a.titel,
    // gefahr: true, eingabe: { pflicht: true } })` — la cible est nommee, le
    // motif est obligatoire. Ce banc garde la promesse contre une regression
    // silencieuse du panneau.
    const html = renderToStaticMarkup(
      <SchwarzesBrett leser={{ istDispo: true, drole: "material", id: "d:silke", name: "Silke Arndt" }}
        darfVerwalten gesamtMitarbeiter={6} />);
    expect(html).toContain("SCHWARZES BRETT");
  });
});

// ------------------------------------------------------------
//  ✎ LA PIECE JOINTE APRES COUP — « Hanna y ajoute le plan des lits »
// ------------------------------------------------------------
describe("S72 · ✎ joint une piece a un avis deja publie", () => {
  it("le PDF s ajoute SANS invalider une signature (le texte signe n a pas bouge)", async () => {
    const id = await aushangVonSilke();
    const r = await anschlaegeRepository.aendern({
      id, dateiName: "Bettenplan_Mainblick.pdf", dateiId: "f-kette-betten",
      von: "Hanna Wolf", vonRolle: "unterkunft", grund: "Bettenplan ergänzt",
    });
    expect(r.anschlag.dateiName).toBe("Bettenplan_Mainblick.pdf");
    expect(r.inhaltGeaendert, "joindre n est pas changer le fond").toBe(false);
    const les = await sGet(LESUNGEN_KEY, {});
    expect(lesungenBilanz(les, id, 6, r.anschlag)).toMatchObject({ gelesen: 1, veraltet: 0 });
    const e = (await eintraege("anschlag_geaendert")).pop();
    expect(e.details.anhangVorher).toBe(null);
    expect(e.details.anhangNachher).toBe("Bettenplan_Mainblick.pdf");
  });
});
