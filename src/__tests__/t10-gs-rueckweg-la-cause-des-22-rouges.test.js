// ============================================================
//  T10 · GS③ — LE BANC DU LOT RÜCKWEG : LA CAUSE DES 22 ROUGES.
//
//  CE QUI L'A FAIT NAÎTRE. Le gate sweep du 24.10 (docs/RENDUS/gate-sweep-
//  24-10.md, groupe ③) compte 22 cellules `RÜCKWEG` à `banc.stand=FAIL` sur
//  18 portes, et recommande « un correctif produit immédiat (restaurer l'état
//  antérieur dans la fonction d'annulation) » pour SIX d'entre elles. Ce banc
//  a été écrit pour poser ce correctif. Il mesure d'abord, comme la règle le
//  demande (un banc ROUGE, puis la correction) — et la mesure dit autre chose :
//  les six portes RESTITUENT l'état d'avant dès que le geste inverse est joué
//  avec l'entrée de l'inverse. Ce que le banc du LAUF rejoue, lui, n'est pas
//  le geste aller : c'est l'entrée du RETOUR, deux fois.
//
//  LA MESURE QUI TRANCHE (clause ⓪, sur les artefacts committés) : des 349
//  gestes `ohne-r*` qui portent `kontrollParameter.RÜCKWEG`, 127 nomment une
//  entrée d'inverse (`kontrollParameter.RÜCKWEG.eingabe`) — et pour les 127,
//  l'entrée du geste ALLER est EXACTEMENT celle de l'inverse. 127 sur 127.
//  La ligne qui le fait : scripts/v10/lauf4/kontrollen.mjs:1120
//  (`eingabe: o.eingabe ? o.eingabe : …`) — `o.eingabe` est, par la
//  définition du générateur lui-même (l.1098 : « `o.eingabe` […] est la
//  valeur d'avant que l'essai rejoue pour vérifier le retour »), la valeur
//  d'AVANT. Posée comme entrée de l'aller, elle fait jouer deux fois le
//  retour : l'état d'avant n'est jamais quitté, donc jamais retrouvé.
//
//  CE BANC NE CORRIGE RIEN DANS LE PRODUIT, ET C'EST SON RÉSULTAT. Chaque
//  clause joue les VRAIES portes de l'app, sur le magasin en mémoire :
//    (a) le retour TEL QUE LE LAUF LE REJOUE — l'état n'est pas remis ;
//    (b) le retour avec l'entrée de l'inverse — l'état EST remis.
//  (a) reproduit le rouge, (b) montre où il naît. Les gardes mises en cause
//  par le rapport (`prioritaet_unveraendert`, `version`, `zeiger_geschlossen`)
//  sont jugées sur pièces : elles refusent un rejeu, pas un retour.
//
//  LA COMPOSITION (11 clauses, 24 essais) :
//    ⓪ l'instrument, mesuré sur les 16 fichiers `*.kontrolle.json` : 127/127.
//    ① unterkunftVertragRepository.aendern — src/modules/unterkunft/repository.js:1372
//    ② aktenRepository.setzen — src/modules/projekte/repository.js:155
//    ③ fuhrparkRepository.zuordnungPeriodeSpeichern — src/modules/fuhrpark/repository.js:1612
//    ④ koordinationRepository.entscheidungZuruecknehmen / .entscheidungSchliessen — :1950 / :1949
//    ⑤ nichtkonformitaetenRepository.bewerten — src/lib/audit/nichtkonformitaeten.js:554
//    ⑥ lnPostfachRepository.prioritaetSetzen — src/modules/ln/postfachRepository.js:451
//    ⑦ dossier : la garde `version` — src/lib/smart/dossierBestand.js:306
//    ⑧ Zeiger : la garde `zeiger_geschlossen` — src/lib/dokument/register.js:500
//    ⑨ notificationsRepository.erinnern — la ligne de journal, mesurée
//    ⑩ la cloche « aucun avis de ce geste » que le banc ne sait pas lire
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { execSync } from "node:child_process";
import { FAKTEN } from "../../scripts/v10/lauf4/kontrollen.mjs";
import { MEM, setDemo, setGlobalDemo } from "../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../lib/verlauf.js";
import { _resetDemo } from "../modules/notifications/repository.js";

const DREHBUCH = "docs/AUTOPILOT/VT2609/LAUF-4/drehbuch";
const AKTEUR = "T10-GS3-Rueckweg";

//  LE DREHBUCH SE LIT À DEUX ENDROITS, ET C'EST LA SEULE FAÇON DE MESURER UN
//  CORRECTIF (24.10.2026, soir). Les sorties engendrées ne se commettent pas
//  (règle du lot) : un banc qui ne lirait que l'arbre de travail mesurerait
//  « le dernier qui a lancé le générateur », et ses chiffres déclarés
//  tomberaient à la première régénération — c'est ce qui est arrivé à quatre
//  clauses de ce fichier. L'ÉTAT D'AVANT se lit donc dans le SOCLE, par son
//  empreinte (immuable, committée), et l'ÉTAT D'APRÈS dans l'arbre, qui porte
//  le générateur corrigé. Le même geste, deux fois, avant et après.
const SOCLE = "71d168f3";
const fichiersDrehbuch = () => readdirSync(DREHBUCH).filter((x) => x.endsWith(".kontrolle.json")).sort();
const lireDrehbuch = (f, ref) => ref
  ? execSync(`git show ${ref}:${DREHBUCH}/${f}`, { encoding: "utf8", maxBuffer: 1 << 28 })
  : readFileSync(`${DREHBUCH}/${f}`, "utf8");

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  _resetDemo();
});

// ------------------------------------------------------------
//  ⓪ L'INSTRUMENT. Rien d'écrit, rien de joué : on relit les gestes que le
//  générateur a posés et on compare l'entrée de l'aller à celle du retour.
// ------------------------------------------------------------
describe("⓪ GS③ · l'instrument — le geste aller rejoue l'entrée du retour", () => {
  const gestenRueckweg = (ref) => {
    const out = [];
    for (const f of fichiersDrehbuch()) {
      const j = JSON.parse(lireDrehbuch(f, ref));
      for (const g of j.gesten || []) {
        const kp = g.kontrollParameter && g.kontrollParameter["RÜCKWEG"];
        if (kp) out.push({ id: g.id, tor: g.tor, familie: (g.id || "").split("|")[2], eingabe: g.eingabe, kp });
      }
    }
    return out;
  };
  const chiffres = (ref) => {
    const alle = gestenRueckweg(ref);
    const mitEingabe = alle.filter((g) => g.kp.eingabe);
    return {
      alle: alle.length,
      mitEingabe: mitEingabe.length,
      identisch: mitEingabe.filter((g) => JSON.stringify(g.eingabe) === JSON.stringify(g.kp.eingabe)).length,
    };
  };

  it("DANS LE SOCLE, l'aller joue l'entrée du retour : 127 sur 127", () => {
    // Les chiffres sont DÉCLARÉS : s'ils bougent, ce banc le dit. Le socle est
    // committé, donc ces trois nombres ne bougeront plus jamais.
    const c = chiffres(SOCLE);
    expect(c.alle).toBe(349);
    expect(c.mitEingabe).toBe(127);
    expect(c.identisch, "127 sur 127 : c'est LA mesure qui a tranché le lot").toBe(127);
  });

  // ------------------------------------------------------------
  //  CÔTÉ ARBRE, ON MESURE UNE PROPRIÉTÉ — JAMAIS UN NOMBRE
  // ------------------------------------------------------------
  //  24.10.2026, soir — remarque de la coordination (d2), vérifiée et juste :
  //  quatre affirmations de ce banc étaient des COMPTES FIGÉS contre l'arbre de
  //  travail (`alle` = 352, `mitEingabe` = 130, deux relevés de cloche, et le
  //  couple {passage, mitEingabe} de la clause ⑪). Un compte figé contre l'arbre
  //  rougit au premier changement du générateur — par ce lot, par un autre, ou
  //  par la fonte — et il rougit SANS RIEN DIRE du défaut qu'il surveille. Les
  //  comptes figés contre le SOCLE restent, eux : le socle est un commit, ses
  //  nombres sont des relevés datés et ils ne bougeront jamais.
  //
  //  Les trois propriétés ci-dessous sont celles que les correctifs du lot ont
  //  établies. Elles tiennent quel que soit le nombre de portes au registre :
  //    ① aucun geste ne rejoue l'entrée de son retour comme entrée de l'aller ;
  //    ② aucune recette NOMMÉE par une fiche n'est perdue en route ;
  //    ③ une fiche qui déclare `keinInverse` n'engendre aucune recette.
  it("PROPRIÉTÉ ① — plus un seul geste ne rejoue l'entrée de son retour comme aller", () => {
    const c = chiffres(null);
    expect(c.alle, "plus aucun geste ne porte de recette de retour").toBeGreaterThan(0);
    expect(c.mitEingabe, "plus aucune recette de retour n'est nommée").toBeGreaterThan(0);
    expect(c.identisch, "un geste rejoue encore son aller comme retour").toBe(0);
  });

  it("PROPRIÉTÉ ② — aucune recette NOMMÉE par une fiche n'est perdue en route", () => {
    // La fiche est la source : si elle nomme un `tor` de retour et une entrée,
    // le geste engendré doit les porter. C'est tout l'objet du correctif ② (sept
    // recettes de `f.rueckweg` dormaient sans partir au banc) et sa seule
    // formulation qui ne dépende d'aucun nombre.
    const parPorte = new Map();
    for (const g of gestenRueckweg(null)) if (!parPorte.has(g.tor)) parPorte.set(g.tor, g);
    const perdues = [];
    for (const [porte, f] of Object.entries(FAKTEN)) {
      const o = (f.ohne || {})["RÜCKWEG"];
      if (!o || o.keinInverse === true) continue;
      const rw = f.rueckweg && f.rueckweg.tor && !o.tor ? f.rueckweg : null;
      const attendu = o.eingabe || (rw && rw.eingabe) || null;
      if (!attendu) continue;
      const g = parPorte.get(porte);
      // Une porte dont AUCUN geste n'est engendré ce LAUF-ci (hors sweep, hors
      // jour joué) ne compte pas comme une recette perdue : on ne mesure que ce
      // que le Drehbuch porte réellement.
      if (!g) continue;
      if (!g.kp.eingabe) perdues.push(porte);
    }
    expect(perdues, `des recettes nommées ne partent pas au banc : ${perdues.join(", ")}`).toEqual([]);
  });

  it("PROPRIÉTÉ ③ — une fiche qui déclare `keinInverse` n'engendre aucune recette", () => {
    // Le mécanisme posé le 24.10 au soir, après le relevé des VERTS CREUX :
    // retirer une recette mensongère faisait rejouer la porte avec l'entrée de
    // l'aller, et le banc rendait « remet l'état d'avant » sur un essai qui
    // n'avait rien défait. Une fiche doit pouvoir DIRE qu'aucun inverse
    // n'existe, et alors rien ne doit être engendré.
    const declarees = Object.entries(FAKTEN)
      .filter(([, f]) => ((f.ohne || {})["RÜCKWEG"] || {}).keinInverse === true)
      .map(([porte]) => porte);
    expect(declarees.length, "aucune fiche ne déclare `keinInverse` : le mécanisme est mort").toBeGreaterThan(0);
    const engendrees = gestenRueckweg(null).filter((g) => declarees.includes(g.tor)).map((g) => g.tor);
    expect([...new Set(engendrees)], "une fiche déclare `keinInverse` et porte pourtant une recette").toEqual([]);
  });

  it("les cinq portes du groupe ③ que le rapport donnait pour des défauts produit en sont", () => {
    const socle = gestenRueckweg(SOCLE); const arbre = gestenRueckweg(null);
    const cherche = (a, tor) => a.find((g) => g.id.endsWith(`|${tor}#kontrolle`));
    for (const tor of ["unterkunftVertragRepository.aendern", "aktenRepository.setzen",
      "fuhrparkRepository.zuordnungPeriodeSpeichern", "lnPostfachRepository.prioritaetSetzen",
      "dossierRepository.loesungBestaetigen"]) {
      const g = cherche(socle, tor);
      expect(g, `geste RÜCKWEG de ${tor} introuvable au socle`).toBeTruthy();
      expect(JSON.stringify(g.eingabe), `${tor} : au socle, l'aller joue l'entrée du retour`)
        .toBe(JSON.stringify(g.kp.eingabe));
      // Et après : l'aller joue l'aller. Trois de ces cinq n'ont même plus
      // d'entrée d'inverse — la fiche mensongère a été retirée, c'est
      // l'injouable honnête.
      const h = cherche(arbre, tor);
      if (h && h.kp.eingabe) {
        expect(JSON.stringify(h.eingabe), `${tor} : l'aller rejoue encore l'entrée du retour`)
          .not.toBe(JSON.stringify(h.kp.eingabe));
      }
    }
  });
});

// ------------------------------------------------------------
//  ① LE CONTRAT D'UNE UNTERKUNFT. Le rouge : « ne remet pas l'état d'avant :
//  state:unterkunft_vertraege.vertraege[1].betrag : 1000 → 700 ». La fiche
//  (kontrollen.mjs:1873) dit « poser betrag 720, reposer l'ancien 700 » : 700
//  EST la valeur d'avant. Le geste aller a donc posé 700, et l'inverse 700.
// ------------------------------------------------------------
describe("① unterkunftVertragRepository.aendern (src/modules/unterkunft/repository.js:1372)", () => {
  const monde = async () => {
    const { unterkunftRepository: U, unterkunftVertragRepository: V } = await import("../modules/unterkunft/repository.js");
    setVerlaufAkteur({ name: AKTEUR, rolle: "Unterkunft" });
    const h = await U.anlegen({ name: "VT2609-UK-03", adresse: "Teststr. 3", plaetze: 4, kostenMonat: 0 }, AKTEUR);
    const v = await V.anlegen({ unterkunftId: h.id, partner: "Rita Falk GmbH",
      von: "2026-11-30", bis: "", betrag: 1000, nebenkosten: 0 }, AKTEUR);
    return { V, v };
  };

  it("(a) le retour tel que le LAUF le rejoue — 700 posé deux fois : l'état d'avant (1000) ne revient pas", async () => {
    const { V, v } = await monde();
    await V.aendern(v.id, { betrag: 700 }, "Rita Falk");          // l'« aller » du banc
    await V.aendern(v.id, { betrag: 700 }, "Rita Falk");          // l'inverse, même entrée
    const relu = (await V.liste()).find((x) => x.id === v.id);
    expect(relu.betrag).toBe(700);
    expect(relu.betrag, "le rouge du registre est bien reproduit").not.toBe(1000);
  });

  it("(b) le retour avec l'entrée de l'inverse — 720 à l'aller, 1000 au retour : l'état est remis", async () => {
    const { V, v } = await monde();
    await V.aendern(v.id, { betrag: 720 }, "Rita Falk");
    expect((await V.liste()).find((x) => x.id === v.id).betrag).toBe(720);
    await V.aendern(v.id, { betrag: 1000 }, "Rita Falk");
    expect((await V.liste()).find((x) => x.id === v.id).betrag, "la porte ne restitue pas le montant d'avant").toBe(1000);
  });
});

// ------------------------------------------------------------
//  ② LE REGISTRE DES AKTE. Le rouge : « ne remet pas l'état d'avant :
//  state:akten.eintraege : [{…}] ». La fiche (kontrollen.mjs:1441) : l'aller
//  pose un registre d'UNE entrée, le retour repose « l'ancien registre »,
//  c'est-à-dire le registre VIDE. Le geste a posé le vide deux fois.
// ------------------------------------------------------------
describe("② aktenRepository.setzen (src/modules/projekte/repository.js:155)", () => {
  const EINTRAG = {
    nummer: "AKTE-2026-0001", schluessel: ["a:a9001001", "n:vt2609-b01 frankfurt"],
    baustelle: "VT2609-B01 Frankfurt", kunde: "DB InfraGO · RB Mitte",
    angelegtAm: "2026-11-28T10:00:00.000Z", geaendertAm: "2026-11-28T10:00:00.000Z", ausgegangen: false,
  };
  const opt = { drole: "projektmanager", akteur: "Ruben Alt", grund: "LAUF 4, essai R2" };

  const monde = async () => {
    const { aktenRepository: A } = await import("../modules/projekte/repository.js");
    setVerlaufAkteur({ name: AKTEUR, rolle: "Projektmanager", drole: "projektmanager" });
    // L'état d'AVANT : le registre porte déjà son entrée (le monde du 28.11).
    await A.setzen({ eintraege: [EINTRAG], zaehler: { "akte|2026": 1 } }, opt);
    return A;
  };

  it("(a) le retour tel que le LAUF le rejoue — le registre VIDE posé deux fois : l'entrée d'avant ne revient pas", async () => {
    const A = await monde();
    await A.setzen({ eintraege: [], zaehler: {} }, opt);           // l'« aller » du banc
    await A.setzen({ eintraege: [], zaehler: {} }, opt);           // l'inverse, même entrée
    expect((await A.lesen()).eintraege).toHaveLength(0);
  });

  it("(b) le retour avec l'entrée de l'inverse — l'ancien registre reposé : les entrées d'avant sont revenues", async () => {
    const A = await monde();
    const avant = (await A.lesen()).eintraege;
    await A.setzen({ eintraege: [], zaehler: {} }, opt);
    expect((await A.lesen()).eintraege).toHaveLength(0);
    await A.setzen({ eintraege: avant, zaehler: { "akte|2026": 1 } }, opt);
    expect((await A.lesen()).eintraege, "la porte ne restitue pas le registre d'avant").toEqual(avant);
    // Le compteur, lui, ne recule jamais : c'est la doctrine de la porte
    // (akteZaehlerSchreiben, repository.js:96 « le plus haut l'emporte »),
    // pas un défaut de retour.
    expect((await A.lesen()).zaehler["akte|2026"]).toBe(1);
  });
});

// ------------------------------------------------------------
//  ③ LA PÉRIODE DE ZUORDNUNG. Le rouge : « ne remet pas ce que l'écran
//  relit : fzzuord null avant, "aktiv" après ». La fiche le DIT elle-même
//  (kontrollen.mjs:1609, `zweifel`) : « le code R2 laisse l'entrée de m08
//  dans l'historique » et « la retirer demande zuordnungPeriodeLoeschen ».
//  L'inverse de cette porte n'est pas elle-même : c'est `…Loeschen`.
// ------------------------------------------------------------
describe("③ fuhrparkRepository.zuordnungPeriodeSpeichern (src/modules/fuhrpark/repository.js:1612)", () => {
  const monde = async () => {
    const { fuhrparkRepository: F } = await import("../modules/fuhrpark/repository.js");
    setVerlaufAkteur({ name: AKTEUR, rolle: "Fuhrpark", drole: "fuhrpark" });
    const fz = await F.speichern({ kennzeichen: "VT-2609-03", typ: "auto", bezeichnung: "Sprinter 03" });
    // Le permis est le VERROU du module (logic.js:909) : sans lui la porte
    // refuse avant toute question de retour, et on ne mesurerait rien.
    for (const ma of ["m08", "m11"])
      await F.fuehrerscheinSetzen(ma, { nummer: `FS-${ma}`, klassen: "B", gueltigBis: "2030-01-01", rolle: "fuhrpark" });
    return { F, fz };
  };
  const perioden = async (F, fzId) => (await F.uebersicht()).zuordnungen
    ? (await F.uebersicht()).zuordnungen.filter((z) => z.fahrzeugId === fzId)
    : [];

  it("(a) le retour tel que le LAUF le rejoue — une seconde Zuordnung ne défait pas la première", async () => {
    const { F, fz } = await monde();
    const vor = await perioden(F, fz.id);
    await F.zuordnungPeriodeSpeichern({ fahrzeugId: fz.id, mitarbeiterId: "m11",
      mitarbeiterName: "Sarah Collins", von: "2026-11-30", bis: null, akteur: "Dennis Baum", rolle: "fuhrpark" });
    await F.zuordnungPeriodeSpeichern({ fahrzeugId: fz.id, mitarbeiterId: "m11",
      mitarbeiterName: "Sarah Collins", von: "2026-11-30", bis: null, akteur: "Dennis Baum",
      rolle: "fuhrpark", grund: "LAUF 4, essai R2 : même période rejouée" });
    const nach = await perioden(F, fz.id);
    expect(nach.length).toBeGreaterThan(vor.length);
    const relu = (await F.uebersicht()).fahrzeuge.find((x) => x.id === fz.id);
    expect(relu.mitarbeiterId, "l'écran relit un conducteur là où il n'y en avait aucun").toBe("m11");
  });

  it("(b) le retour par la porte qui défait — zuordnungPeriodeLoeschen : l'historique et l'écran sont remis", async () => {
    const { F, fz } = await monde();
    const vor = await perioden(F, fz.id);
    await F.zuordnungPeriodeSpeichern({ fahrzeugId: fz.id, mitarbeiterId: "m08",
      mitarbeiterName: "Léa Martin", von: "2026-11-30", bis: null, akteur: "Dennis Baum", rolle: "fuhrpark" });
    const neu = (await perioden(F, fz.id)).find((z) => !vor.some((v) => v.id === z.id));
    expect(neu, "la période n'a pas été posée").toBeTruthy();
    await F.zuordnungPeriodeLoeschen({ id: neu.id, rolle: "fuhrpark", grund: "LAUF 4, Rückweg" });
    expect(await perioden(F, fz.id), "la porte ne retire pas la période posée").toHaveLength(vor.length);
    const relu = (await F.uebersicht()).fahrzeuge.find((x) => x.id === fz.id);
    expect(relu.mitarbeiterId ?? null, "l'écran garde un conducteur après le retrait").toBe(null);
  });
});

// ------------------------------------------------------------
//  ④ LA DÉCISION NOMMÉE (R0). Le rouge : « entscheidungSchliessen ne remet
//  pas ce que l'écran relit : entscheidungen "entscheidung" avant,
//  "entscheidung" après ». Ici le geste joué EST le retour
//  (`entscheidungZuruecknehmen`) et l'inverse est l'ALLER
//  (`entscheidungSchliessen`, fiche `hin`). Le générateur ne donne JAMAIS
//  d'entrée à l'inverse (kontrollen.mjs:957 pour un contrôle posé sur le
//  passage, :1103 pour un essai `ohne` — 0 sur 146 dans la famille
//  `passage`, clause ⑪) : la clôture est donc
//  rejouée avec l'entrée de la RÉOUVERTURE, qui ne porte ni `text`, ni
//  `besitzer`, ni `regel`, ni `sid` — et son motif est celui du retour.
// ------------------------------------------------------------
describe("④ koordinationRepository.entscheidungZuruecknehmen / .entscheidungSchliessen (:1950 / :1949)", () => {
  const FERMETURE = {
    id: "beleg_fehlt:VT2609-B03", grund: "Beleg liegt beim Kraftstoff-Ordner, Fall geschlossen",
    wer: "Bettina Rau", regel: "beleg_fehlt", sid: "VT2609-B03",
    baustelle: "VT2609-B03", besitzer: "kraftstoff", text: "Beleg fehlt zur Betankung B03",
  };
  const RETOUR = { id: "beleg_fehlt:VT2609-B03",
    grund: "der Beleg gehört zu einer anderen Betankung, Fall wieder offen", wer: "le propriétaire" };

  const monde = async () => {
    const { koordinationRepository: K } = await import("../modules/koordination/repository.js");
    setVerlaufAkteur({ name: AKTEUR, rolle: "Administrator", drole: "master" });
    await K.entscheidungSchliessen(FERMETURE);                     // l'état d'AVANT
    return K;
  };
  const akte = async (K) => (await K.uebersicht({ drole: "master" })).entscheidungen
    .find((x) => x && x.id === FERMETURE.id) || null;

  it("(a) le retour tel que le LAUF le rejoue — la clôture refaite avec l'entrée de la réouverture perd l'acte d'avant", async () => {
    const K = await monde();
    const avant = await akte(K);
    expect(avant.text).toBe(FERMETURE.text);
    await K.entscheidungZuruecknehmen(RETOUR);
    await K.entscheidungSchliessen(RETOUR);                        // l'inverse, entrée du retour
    const apres = await akte(K);
    expect(apres, "la décision n'est pas revenue au registre").toBeTruthy();
    expect(apres.text, "le libellé de l'acte d'avant est perdu").toBe(null);
    expect(apres.besitzer).toBe(null);
    expect(apres.grund).toBe(RETOUR.grund);
    expect(apres.grund).not.toBe(avant.grund);
  });

  it("(b) le retour avec l'entrée de l'aller — la clôture refaite telle qu'elle était : l'acte est remis", async () => {
    const K = await monde();
    const avant = await akte(K);
    await K.entscheidungZuruecknehmen(RETOUR);
    expect(await akte(K), "la réouverture n'a pas retiré la décision").toBe(null);
    await K.entscheidungSchliessen(FERMETURE);                     // l'inverse, entrée de l'aller
    const apres = await akte(K);
    for (const champ of ["id", "grund", "wer", "regel", "sid", "baustelle", "besitzer", "text"]) {
      expect(apres[champ], `la porte ne restitue pas « ${champ} »`).toBe(avant[champ]);
    }
    // `zeit` est la seule différence, et c'est un fait daté, pas un état
    // perdu : la décision d'aujourd'hui n'est pas celle d'hier.
    expect(apres.zeit).toBeTruthy();
  });

  it("(c) et le motif d'hier reste lisible au journal, comme la porte le promet", async () => {
    const K = await monde();
    await K.entscheidungZuruecknehmen(RETOUR);
    const log = await verlaufListe("koordination");
    const e = log.find((x) => x.aktion === "entscheidung_wieder_geoeffnet" && x.ref === FERMETURE.id);
    expect(e, "la réouverture n'atteint pas le journal").toBeTruthy();
    expect(e.details.frueherGrund, "le motif de la clôture d'hier n'est pas gardé").toBe(FERMETURE.grund);
    expect(e.details.frueherWer).toBe(FERMETURE.wer);
  });
});

// ------------------------------------------------------------
//  ⑤ L'ÉVALUATION D'UNE NON-CONFORMITÉ. Le rouge : « abweichungen "erfasst"
//  avant, "bewertet" après ». La fiche (kontrollen.mjs:1764) donne R2 sans
//  entrée d'inverse : le banc rejoue donc `bewerten` avec la même évaluation.
//  MAIS l'état d'avant est « JAMAIS ÉVALUÉ », et AUCUNE porte du fichier ne
//  retire une évaluation (les 14 portes relues une à une) : ni R2, ni aucune
//  entrée de `bewerten` ne peut rendre un dossier à « erfasst ».
//  CE QUE LA PORTE FAIT, ELLE LE DÉFAIT : une évaluation se corrige par une
//  autre évaluation, et c'est ce que ce banc mesure.
// ------------------------------------------------------------
describe("⑤ nichtkonformitaetenRepository.bewerten (src/lib/audit/nichtkonformitaeten.js:554)", () => {
  const monde = async () => {
    const { nichtkonformitaetenRepository: N } = await import("../lib/audit/nichtkonformitaeten.js");
    setVerlaufAkteur({ name: AKTEUR, rolle: "QM", drole: "qm" });
    const r = await N.erfassen({ herkunft: "kontrolle", titel: "PSA-Pflicht nicht beachtet",
      ziel: { art: "baustelle", id: "VT2609-B01" }, von: "QM", drole: "qm" });
    return { N, id: r.nichtkonformitaet.id };
  };
  const dossier = async (N, id) => (await N.liste()).find((x) => x.id === id);

  it("(a) le retour tel que le LAUF le rejoue — la même évaluation reposée laisse le dossier « bewertet »", async () => {
    const { N, id } = await monde();
    const { nkStatus } = await import("../lib/audit/nichtkonformitaeten.js");
    expect(nkStatus(await dossier(N, id))).toBe("erfasst");
    const e = { id, schwere: "mittel", wesentlich: true, begruendung: "Verstoß gegen Auftraggeber-Vorgabe", von: "QM", drole: "qm" };
    await N.bewerten(e);
    await N.bewerten(e);                                           // l'inverse, même entrée
    expect(nkStatus(await dossier(N, id)), "le rouge du registre est bien reproduit").toBe("bewertet");
  });

  it("(b) ce que la porte défait, elle le défait : une évaluation se reprend par une autre, valeur pour valeur", async () => {
    const { N, id } = await monde();
    await N.bewerten({ id, schwere: "gering", wesentlich: false, begruendung: "erste Einschätzung", von: "QM", drole: "qm" });
    const avant = (await dossier(N, id)).bewertung;
    await N.bewerten({ id, schwere: "hoch", wesentlich: true, begruendung: "nach Rücksprache", von: "QM", drole: "qm" });
    expect((await dossier(N, id)).bewertung.schwere).toBe("hoch");
    await N.bewerten({ id, schwere: avant.schwere, wesentlich: avant.wesentlich,
      begruendung: avant.begruendung, von: "QM", drole: "qm" });
    const apres = (await dossier(N, id)).bewertung;
    expect(apres.schwere, "la porte ne restitue pas la gravité d'avant").toBe(avant.schwere);
    expect(apres.wesentlich).toBe(avant.wesentlich);
    expect(apres.begruendung).toBe(avant.begruendung);
  });

  it("(c) et aucune porte du fichier ne RETIRE une évaluation : l'état « jamais évalué » n'a pas de retour", async () => {
    const mod = await import("../lib/audit/nichtkonformitaeten.js");
    const portes = Object.keys(mod.nichtkonformitaetenRepository)
      .filter((k) => typeof mod.nichtkonformitaetenRepository[k] === "function");
    // Le constat est NOMMÉ, pas deviné : aucune porte « bewertung … zurück ».
    expect(portes.filter((k) => /bewert/i.test(k))).toEqual(["bewerten"]);
  });
});

// ------------------------------------------------------------
//  ⑥ LA PRIORITÉ D'UNE TÂCHE LN. Le rouge : « refuse : Diese Priorität ist
//  bereits gesetzt · prioritaet_unveraendert ». La fiche (kontrollen.mjs,
//  prioritaetSetzen) : aller « niedrig », retour « normal ». Le geste a posé
//  « normal » (le retour), puis « normal » de nouveau — et la garde a fait
//  ce qu'elle doit : refuser une écriture qui n'écrit rien.
// ------------------------------------------------------------
describe("⑥ lnPostfachRepository.prioritaetSetzen (src/modules/ln/postfachRepository.js:451)", () => {
  const ID = "beleg_fehlt:VT2609-B07";
  const monde = async () => {
    const { lnPostfachRepository: L } = await import("../modules/ln/postfachRepository.js");
    setVerlaufAkteur({ name: AKTEUR, rolle: "LN-Management", drole: "lnb" });
    return L;
  };

  it("(a) le retour tel que le LAUF le rejoue — « normal » posé deux fois : la garde refuse le second", async () => {
    const L = await monde();
    const un = await L.prioritaetSetzen({ aufgabeId: ID, stufe: "normal", von: "Carla Ihde", grund: "LAUF 4, essai R2" });
    expect(un.refus ?? null, "le premier appel a été refusé").toBe(null);
    const deux = await L.prioritaetSetzen({ aufgabeId: ID, stufe: "normal", von: "Carla Ihde", grund: "LAUF 4, essai R2" });
    expect(deux.refus.code, "le rouge du registre est bien reproduit").toBe("prioritaet_unveraendert");
  });

  it("(b) le retour avec l'entrée de l'inverse — « niedrig » à l'aller, « normal » au retour : la garde ne s'en mêle pas", async () => {
    const L = await monde();
    const aller = await L.prioritaetSetzen({ aufgabeId: ID, stufe: "niedrig", von: "Carla Ihde",
      grund: "Der Kunde hat den Nachweis für nächste Woche angekündigt" });
    expect(aller.refus ?? null).toBe(null);
    const retour = await L.prioritaetSetzen({ aufgabeId: ID, stufe: "normal", von: "Carla Ihde",
      grund: "LAUF 4, essai R2 : retour à la priorité calculée" });
    expect(retour.refus ?? null, "la garde bloque un retour légitime").toBe(null);
    expect(retour.prioritaet.stufe, "la priorité d'avant n'est pas revenue").toBe("normal");
  });
});

// ------------------------------------------------------------
//  ⑦ LA GARDE `version` DU DOSSIER. Le rouge : « wiederOeffnen refuse : Das
//  Dossier wurde inzwischen geändert · version ». La fiche nomme
//  `version: 3` pour l'inverse — et le générateur la donne AUSSI à l'aller.
//  L'aller écrit, la version passe à 4, et l'inverse arrive avec 3.
//  La garde (dossierBestand.js:306) est un verrou optimiste : elle juge
//  « deux mains, une seule vérité », pas le retour. Elle se juge AVANT tout
//  le reste du geste, pour les six gestes du fichier : c'est la même
//  fonction `geste()` que `dossierLoesungBestaetigen` (:534) et
//  `dossierWiederOeffnen` (:555) appellent en première ligne — les deux
//  portes des deux cellules rouges.
//
//  L'ALLER JOUÉ ICI EST `dossierEntscheiden` et non `…LoesungBestaetigen` :
//  la seconde exige une résolution CONSTATÉE par la file
//  (`refus("keine_loesung")`, :538), que le monde du banc apporte et qu'on
//  ne fabrique pas ici. Les deux écrivent le dossier et avancent sa version
//  de la même main (`fortschreiben`, :256) ; la clause (d) montre que la
//  porte du rouge, elle aussi, refuse la version périmée AVANT de regarder
//  quoi que ce soit d'autre.
// ------------------------------------------------------------
describe("⑦ dossier : la garde `version` (src/lib/smart/dossierBestand.js:306)", () => {
  const monde = async () => {
    const B = await import("../lib/smart/dossierBestand.js");
    const a = B.dossierAnlegen([], { fakt: { id: "beleg_fehlt:VT2609-B04", text: "Beleg fehlt B04",
      art: "beleg_fehlt", ziel: { art: "baustelle", id: "VT2609-B04" } },
      profil: "master", wer: "le propriétaire", rolle: "master", jetzt: "2026-11-28T09:00:00.000Z" });
    const aller = B.dossierEntscheiden(a.liste, a.dossier.id, { text: "Beleg geklärt, Fall entschieden",
      wer: "le propriétaire", rolle: "master", jetzt: "2026-11-28T10:00:00.000Z", version: Number(a.dossier.version) });
    return { B, d: a.dossier, aller };
  };

  it("(a) l'aller avance la version du dossier : 1 → 2, et le dossier est fermé", async () => {
    const { d, aller } = await monde();
    expect(aller.refus ?? null, "l'aller a été refusé").toBe(null);
    expect(Number(d.version)).toBe(1);
    expect(Number(aller.dossier.version)).toBe(2);
    expect(aller.dossier.stand).toBe("erledigt");
  });

  it("(b) le retour tel que le LAUF le rejoue — la même version aux deux jambes : l'inverse est refusé", async () => {
    const { B, d, aller } = await monde();
    const retour = B.dossierWiederOeffnen(aller.liste, d.id, { grund: "LAUF 4, essai R2 : confirmation reprise",
      wer: "le propriétaire", rolle: "master", jetzt: "2026-11-28T10:05:00.000Z", version: Number(d.version) });
    expect(retour.refus.code, "le rouge du registre est bien reproduit").toBe("version");
  });

  it("(c) le retour avec la version fraîche — l'inverse passe, et le dossier est rouvert", async () => {
    const { B, d, aller } = await monde();
    const frais = aller.liste.find((x) => x.id === d.id);
    const retour = B.dossierWiederOeffnen(aller.liste, d.id, { grund: "LAUF 4, essai R2 : confirmation reprise",
      wer: "le propriétaire", rolle: "master", jetzt: "2026-11-28T10:05:00.000Z", version: Number(frais.version) });
    expect(retour.refus ?? null, "la garde bloque un retour qui porte la bonne version").toBe(null);
    expect(retour.dossier.stand, "le dossier n'est pas rouvert").toBe("offen");
  });

  it("(d) la porte du rouge jumeau, `dossierLoesungBestaetigen`, refuse la version périmée par la MÊME garde", async () => {
    const { B, d, aller } = await monde();
    const r = B.dossierLoesungBestaetigen(aller.liste, d.id, { wer: "le propriétaire", rolle: "master",
      jetzt: "2026-11-28T10:05:00.000Z", version: Number(d.version) });
    // La garde passe AVANT `erledigt` et avant `keine_loesung` : c'est elle
    // qui parle, et c'est bien le code du rouge.
    expect(r.refus.code).toBe("version");
  });

  it("(e) et sans version, le geste passe : la garde ne juge que ce qu'on lui donne", async () => {
    const { B, d, aller } = await monde();
    const retour = B.dossierWiederOeffnen(aller.liste, d.id, { grund: "sans version",
      wer: "le propriétaire", rolle: "master", jetzt: "2026-11-28T10:05:00.000Z" });
    expect(retour.refus ?? null).toBe(null);
  });
});

// ------------------------------------------------------------
//  ⑧ LA GARDE `zeiger_geschlossen`. Le rouge : « zeigerSchliessen refuse :
//  Dieser Zeiger ist geschlossen ». La fiche donne à l'inverse l'entrée de
//  `zeigerSchliessen` (`{id, von, jetzt, grund}`) — et le générateur la donne
//  aussi à l'aller, qui n'est donc PAS la pose du Zeiger que la fiche décrit
//  (`{eingabe:{wurzel, ziel, rolle, herkunft}}`). Sur un Zeiger OUVERT, la
//  paire pose/clôt se joue sans refus ; sur un Zeiger déjà clos, le refus est
//  la doctrine ÉCRITE de register.js:500 (« un Zeiger fermé ne se réouvre pas
//  par un semis »).
// ------------------------------------------------------------
describe("⑧ Zeiger : la garde `zeiger_geschlossen` (src/lib/dokument/register.js:500)", () => {
  const ZEIGER = { wurzel: "dr:q:re:RE-VT2609-9001", ziel: { art: "kasten", id: "VT2609-B01" },
    rolle: "weistNach", herkunft: "vorschlag" };

  it("(a) sur un Zeiger OUVERT, poser puis clore se joue sans refus : le retour n'est pas bloqué", async () => {
    const R = await import("../lib/dokument/register.js");
    const pose = R.zeigerVereinen(null, ZEIGER);
    expect(pose.neu).toBe(true);
    const clos = R.zeigerSchliessen(pose.zeiger, { jetzt: "2026-12-04T09:40:00.000Z",
      von: "le propriétaire", grund: "LAUF 4, essai R2 : proposition retirée" });
    expect(clos.refus ?? null, "la garde bloque la clôture d'un Zeiger ouvert").toBe(null);
    expect(R.zeigerOffen(clos.zeiger)).toBe(false);
  });

  it("(b) sur un Zeiger DÉJÀ CLOS, le semis ne le réouvre pas et la clôture refuse — la doctrine écrite", async () => {
    const R = await import("../lib/dokument/register.js");
    const clos = R.zeigerSchliessen(R.zeigerVereinen(null, ZEIGER).zeiger,
      { jetzt: "2026-12-04T09:00:00.000Z", von: "le propriétaire", grund: "clos la veille" }).zeiger;
    // Le « semis » (l'aller du banc) : la pose rejouée sur un Zeiger clos.
    const wieder = R.zeigerVereinen(clos, ZEIGER);
    expect(wieder.neu).toBe(false);
    expect(wieder.geaendert, "un semis réouvre un Zeiger clos").toBe(false);
    // Puis l'inverse, qui ne peut que refuser : il est déjà clos.
    expect(R.zeigerSchliessen(wieder.zeiger, { jetzt: "2026-12-04T09:40:00.000Z",
      von: "le propriétaire", grund: "LAUF 4, essai R2" }).refus.code,
    "le rouge du registre est bien reproduit").toBe("zeiger_geschlossen");
  });
});

// ------------------------------------------------------------
//  ⑨ LE RAPPEL D'UNE CLOCHE. Le rouge : « relecture en échec : verlauf (472
//  lignes au journal, aucune ne porte « notification_erinnerung ») ». Ce
//  rouge-là n'est pas un défaut du Rückweg : c'est la relecture du GESTE qui
//  échoue, et la cellule RÜCKWEG en hérite. On mesure donc la ligne — et la
//  mesure nomme un TROISIÈME monde, ni le produit ni la recette :
//
//  LE BANC JOUE LE BACKEND `demo`. `sandkasten.mjs:134` pose `setDemo(true)`,
//  et `notificationsBackend()` (repository.js:37) rend alors « demo » pour
//  TOUTE la cloche. Des trois `erinnern` du fichier, deux laissent leur ligne
//  (`kv` :765, `tables` :1248) et le troisième, `demo` (:226), n'écrit RIEN
//  au journal. La fiche du LAUF, elle, nomme la ligne de `kv`
//  (kontrollen.mjs : « audit.quelle = …/notifications/repository.js:745 »).
//  Le banc mesure donc une porte que la fiche ne décrit pas.
//
//  CE FICHIER N'EST PAS CELUI DE CE LOT : `src/modules/notifications/` est le
//  domaine de D1 (LANCEMENT §3 : « plan, Schicht, Kraftstoff, notifications »).
//  Rien n'est corrigé ici ; l'écart est MESURÉ et rendu à D1, avec sa ligne.
// ------------------------------------------------------------
describe("⑨ notificationsRepository.erinnern — la ligne de journal, mesurée", () => {
  const cloche = async (demo) => {
    for (const k of Object.keys(MEM)) delete MEM[k];
    setDemo(demo); setGlobalDemo(false);
    const mod = await import("../modules/notifications/repository.js");
    mod._resetDemo();
    setVerlaufAkteur({ name: AKTEUR, rolle: "Einsatzleiter", drole: "einsatzleiter" });
    const who = { art: "dispo", drole: "einsatzleiter" };
    await mod.notificationsRepository.sende({ an: "dispo:einsatzleiter", typ: "chat_neu",
      titel: "Neue Nachricht", text: "c-lauf4-k4-m07-01", prioritaet: "info" });
    const liste = await mod.notificationsRepository.list(who);
    expect(liste.length, "aucune cloche à repousser").toBeGreaterThan(0);
    await mod.notificationsRepository.erinnern(who, liste[0].id, 3);
    const log = await verlaufListe(null);
    return { backend: mod.notificationsBackend(), ligne: log.find((x) => x.aktion === "notification_erinnerung") || null };
  };

  it("(a) sous le backend du banc (`demo`) — aucune ligne : le rouge du registre est reproduit", async () => {
    const r = await cloche(true);
    expect(r.backend).toBe("demo");
    expect(r.ligne, "la démo écrit désormais sa ligne : ce rouge n'a plus la cause mesurée ici").toBe(null);
  });

  it("(b) sous le backend que la fiche nomme (`kv`) — la ligne est là, et elle se relit", async () => {
    const r = await cloche(false);
    expect(r.backend).toBe("kv");
    expect(r.ligne, "la ligne du rappel n'atteint pas le journal").toBeTruthy();
    expect(r.ligne.domaene).toBe("notifications");
  });

  it("(c) et le banc du LAUF joue bien `demo` : la ligne qui le décide", () => {
    const sk = readFileSync("scripts/v10/lauf4/banc/sandkasten.mjs", "utf8");
    expect(sk.includes("setDemo(true)")).toBe(true);
  });
});

// ------------------------------------------------------------
//  ⑩ LA CLOCHE QUE LE BANC NE SAIT PAS LIRE — CORRIGÉE LE 24.10.
//  Deux des trois rouges de la quatrième sous-cause
//  (`materialRepository.verbrauchsartSetzen`, `notationRepository.
//  stellungnahmeStatus`) disaient : « aucune ne porte "aucun avis de ce
//  geste" ». Le mot que le banc comprend comme une absence est `absent`
//  (leser.mjs:1406, pruefer.mjs:822) ; le générateur en écrivait un autre
//  (kontrollen.mjs:899 et :910), donc la relecture cherchait un état qui
//  n'existe dans aucun lecteur et échouait toujours.
//
//  MESURÉ APRÈS CORRECTION, sur le rejeu réel des 7 jours qui portent les 22
//  rouges : relectures en échec sur cette phrase **168 → 0**, gestes FAIL
//  1 342 → 1 223, gestes PASS 2 047 → 2 187. C'est le gain du lot, et il ne
//  se voyait pas dans un relevé qui ne regarde que la colonne RÜCKWEG.
//
//  LE JUMEAU EST LAISSÉ EXPRÈS, AVEC SON CHIFFRE : `kontrollen.mjs:923` écrit
//  `zustand: "aucune ligne de ce geste"` pour le lecteur du journal — même
//  cause, même remède, **6 relectures en échec** sur ces 7 jours. Il appartient
//  à la colonne AUDIT (groupe ④ du rapport), pas à ce lot, et la correction du
//  jumeau de la cloche a coûté une cellule (un `ohneLeser` vidé fait passer un
//  verdict jugé au magasin de NS à FAIL) : on ne le touche donc pas sans que
//  son propriétaire le mesure. Il est nommé ici pour qu'il ne se perde pas.
// ------------------------------------------------------------
describe("⑩ la cloche « aucun avis de ce geste » (kontrollen.mjs:899 et :910)", () => {
  it("le générateur écrit désormais le mot que le lecteur et le juge du banc lisent", () => {
    const gen = readFileSync("scripts/v10/lauf4/kontrollen.mjs", "utf8");
    const leser = readFileSync("scripts/v10/lauf4/banc/leser.mjs", "utf8");
    const pruefer = readFileSync("scripts/v10/lauf4/banc/pruefer.mjs", "utf8");
    // Plus un seul relevé de cloche ne pose la phrase que personne ne lit.
    // On compte la forme POSÉE (`anker: "glocke", … zustand:`), pas le mot
    // dans le commentaire qui explique la correction.
    const poses = gen.match(/anker: "glocke", [^}]*zustand: "aucun avis de ce geste"/g) || [];
    expect(poses.length, "un relevé de cloche repose la phrase que le banc ne lit pas").toBe(0);
    // Et les deux relevés de cloche posent `absent`.
    // Le mot que les lecteurs du banc connaissent est posé ; COMBIEN de fois
    // dépend du registre, et ce nombre-là ne surveille rien que le zéro
    // ci-dessus ne surveille déjà (remarque de d2, 24.10 au soir).
    expect((gen.match(/schirm: "glocke", anker: "glocke"[^}]*zustand: "absent"/g) || []).length,
      "le générateur ne pose plus `absent` sur aucun relevé de cloche").toBeGreaterThan(0);
    // Ce que le banc sait lire comme une absence, inchangé.
    expect(leser.includes('l.zustand === "absent"')).toBe(true);
    expect(pruefer.includes('l.zustand !== "absent"')).toBe(true);
    expect(leser.includes("aucun avis de ce geste")).toBe(false);
    expect(pruefer.includes("aucun avis de ce geste")).toBe(false);
  });

  it("et le JUMEAU du journal est encore là, nommé avec son chiffre : 6 relectures en échec", () => {
    const gen = readFileSync("scripts/v10/lauf4/kontrollen.mjs", "utf8");
    // Même cause, même remède, autre colonne (AUDIT) et autre propriétaire.
    expect(gen.includes('zustand: "aucune ligne de ce geste"')).toBe(true);
    const leser = readFileSync("scripts/v10/lauf4/banc/leser.mjs", "utf8");
    expect(leser.includes("aucune ligne de ce geste")).toBe(false);
  });

  it("et le relevé se compte des deux côtés : 287 gestes au socle, 0 après", () => {
    const compte = (ref) => {
      let n = 0;
      for (const f of fichiersDrehbuch()) {
        for (const g of JSON.parse(lireDrehbuch(f, ref)).gesten || []) {
          if ((g.lesen || []).some((l) => l.zustand === "aucun avis de ce geste")) n++;
        }
      }
      return n;
    };
    // Le mot qu'aucun lecteur du banc ne connaît : `absent` est le seul lu
    // (leser.mjs:1406). 79 gestes le posaient, dont les deux du groupe ③
    // (`materialRepository.verbrauchsartSetzen`, `notationRepository
    // .stellungnahmeStatus`) ; sur les 7 jours mesurés cela faisait 168
    // relectures en échec, ramenées à 0. Les deux unités sont différentes et
    // c'est voulu : 287 GESTES portent la phrase sur les 16 jours du Drehbuch,
    // 168 RELECTURES échouaient dessus sur les 7 jours rejoués.
    expect(compte(SOCLE)).toBe(287);
    expect(compte(null), "un geste repose la phrase que le banc ne lit pas").toBe(0);
  });
});

// ------------------------------------------------------------
//  ⑪ « L'OBJET À DÉFAIRE EST INTROUVABLE » (6 rouges, la première
//  sous-cause du rapport, celle qu'il donnait pour « suspecte harnais »).
//  Elle l'est — et la mesure dit par où.
//
//  DEUX CELLULES ne sont même pas des mesures du Rückweg : le GESTE a été
//  refusé (« l'oracle attend ok, le banc obtient refus : Antrag nicht
//  gefunden » / « Rückgabe nicht gefunden »), et la cellule RÜCKWEG hérite du
//  rouge du geste. L'objet n'est pas dans le monde de l'essai : classe M du
//  §2 (« l'objet est mis dans le monde ou dans l'outil »).
//
//  QUATRE CELLULES viennent de l'entrée de l'inverse, jamais nommée : des 349
//  gestes qui portent `kontrollParameter.RÜCKWEG`, 146 (toute la famille
//  `passage`) ne donnent AUCUNE entrée à l'inverse — le banc rejoue donc sur
//  l'inverse l'entrée du geste aller (pruefer.mjs:785). Quand l'inverse ne lit
//  pas les mêmes champs, le monde est interrogé sur rien :
//  `fuhrparkRepository.mitarbeiterEntfernt` donne `{mitarbeiterId}` à un
//  constructeur qui lit `eingabe.mitarbeiter` et `eingabe.fahrzeug`
//  (aufrufer.mjs:1992-1996) — d'où le fameux Mitarbeiter « undefined ».
//
//  ET LE JUGE N'APPLIQUE PAS ICI SA PROPRE DOCTRINE. Le même fichier classe
//  NON STATUÉ une entrée qui ne se construit pas (:803, « une entrée qui ne
//  se construit pas ne juge personne ») et NON STATUÉ un refus de l'inverse
//  sans recette nommée (:849, « le refus juge l'essai, pas la porte ») — mais
//  il classe FAIL un objet introuvable (:793), qui est le même cas : l'essai,
//  pas la porte.
// ------------------------------------------------------------
describe("⑪ « l'objet à défaire est introuvable » — l'entrée de l'inverse, jamais nommée", () => {
  it("la famille `passage` ne nommait AUCUNE entrée d'inverse au socle (0 sur 146), et en nomme maintenant", () => {
    const compte = (ref) => {
      let passage = 0, mitEingabe = 0;
      for (const f of fichiersDrehbuch()) {
        for (const g of JSON.parse(lireDrehbuch(f, ref)).gesten || []) {
          const kp = g.kontrollParameter && g.kontrollParameter["RÜCKWEG"];
          if (!kp || (g.id || "").split("|")[2] !== "passage") continue;
          passage++;
          if (kp.eingabe) mitEingabe++;
        }
      }
      return { passage, mitEingabe };
    };
    expect(compte(SOCLE)).toEqual({ passage: 146, mitEingabe: 0 });
    // Côté arbre, la PROPRIÉTÉ et non le couple de nombres : les recettes que
    // `f.rueckweg` nommait déjà et que le générateur ne lisait pas partent
    // maintenant au banc. Combien il y en a dépend du registre et des fiches —
    // ce que ce banc doit tenir, c'est qu'il n'en reste AUCUNE à terre.
    const apres = compte(null);
    expect(apres.mitEingabe, "la famille `passage` ne nomme toujours aucune entrée d'inverse").toBeGreaterThan(0);
    expect(apres.passage, "la famille `passage` a perdu des porteurs du contrôle").toBeGreaterThanOrEqual(146);
    // QUELLES recettes, et qu'aucune ne reste à terre : c'est la PROPRIÉTÉ ②
    // de la clause ⓪, qui compare fiche par fiche au lieu de compter.
  });

  it("le constructeur de l'inverse de `fuhrparkRepository.mitarbeiterEntfernt` ne lit pas les champs que l'aller porte", () => {
    const auf = readFileSync("scripts/v10/lauf4/banc/aufrufer.mjs", "utf8");
    const bloc = auf.slice(auf.indexOf('"fuhrparkRepository.zuordnen": async'));
    const corps = bloc.slice(0, bloc.indexOf("},\n  \""));
    // Ce que l'inverse lit…
    expect(corps).toContain("eingabe.fahrzeug");
    expect(corps).toContain("eingabe.mitarbeiter");
    // …et ce que l'aller porte : `mitarbeiterId`, pas `mitarbeiter`.
    const gen = readFileSync("scripts/v10/lauf4/kontrollen.mjs", "utf8");
    const fiche = gen.slice(gen.indexOf('"fuhrparkRepository.mitarbeiterEntfernt":'));
    const tete = fiche.slice(0, fiche.indexOf('"wache"'));
    expect(tete).toContain('"eingabe":{"mitarbeiterId":"m15"');
    // Un champ `mitarbeiter` nu : la fiche n'en a pas.
    expect(/"eingabe":\{"mitarbeiter":/.test(tete)).toBe(false);
  });

  it("et le juge classe NON STATUÉ les deux voisins du même cas, FAIL celui-là seul", () => {
    const p = readFileSync("scripts/v10/lauf4/banc/pruefer.mjs", "utf8");
    const ligne = (motif) => p.split("\n").find((l) => l.includes(motif)) || "";
    expect(ligne("l'objet à défaire est introuvable")).toContain("FAIL");
    expect(ligne("l'entrée de l'inverse ne se construit pas")).toContain("NS");
    expect(ligne("sans recette d'inverse nommée")).toContain("NS");
  });
});
