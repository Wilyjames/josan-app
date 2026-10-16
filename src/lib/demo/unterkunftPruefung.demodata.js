// ============================================================
//  DÉMONSTRATION · l'Unterkunft et sa vérification automatique.
//  (Wortlaut 345 et 346, fenêtre 2.)
//
//  CE QUE LE VISITEUR DOIT TROUVER sur l'écran « Unterkunft → Entscheidung »,
//  pour le comprendre sans mode d'emploi :
//   ① un cas À DÉCIDER posé par le TOUR AUTOMATIQUE (clause 322) — sa
//      pastille dit « Automatische Prüfung », donc on voit que la machine a
//      travaillé sans que personne ouvre l'écran ;
//   ② un cas DÉCIDÉ, avec sa raison, son offre, son budget de Tank et une de
//      nos maisons : c'est lui qui donne sa MÉMOIRE au logement, et le prix
//      payé se relit ensuite sur un chantier voisin ;
//   ③ un cas À RÉÉVALUER, dont le motif n'est PAS écrit ici : il naît du Tank
//      payé au pas ④, comme dans la vraie vie ;
//   ④ deux demandes de Tankgeld, une SOUS le budget et une AU-DESSUS, pour
//      que la différence se voie — une demande conforme ne relance rien ;
//   ⑤ deux distances, une RELEVÉE et une ESTIMÉE, pour que la différence
//      entre « gemessen » et « geschätzt » se voie : une devinette s'affiche
//      et ne décide pas (clause 341).
//
//  PAR LES PORTES du module, jamais une forme devinée : chaque champ écrit
//  ici a été lu chez son producteur. Rien ne s'écrit si la liste du module
//  porte déjà quelque chose — rejoué, ce semis ne double rien, et les portes
//  refusent en plus leurs propres doublons. Aucune date en dur : tout suit
//  les semaines de la démo. Aucun géocodage.
//
//  ────────────────────────────────────────────────────────────────────
//  CE QU'IL NE PEUT PAS POSER, ET POURQUOI IL LE DIT PLUTÔT QUE D'INVENTER.
//
//  `demoData()` ne donne AUCUNE adresse de chantier : ni carnet
//  (`stammdaten.baustellenAdr`), ni adresse de Kasten (`block.addr`). Or une
//  case de la matrice se range sous le couple (domicile, adresse du
//  chantier) : sans le second terme il n'y a pas de clé, donc pas de case, et
//  l'écran ne sait dire que « fehlt: Entfernung ».
//
//  Le carnet n'est pas une porte de ce module, et un semis qui écrit chez le
//  voisin est un semis que personne ne sait plus nettoyer. Le pas ⑤ LIT donc
//  le carnet par sa seule porte autorisée — celle qui ne se replie jamais sur
//  le nom du chantier — et, s'il est vide, il ne pose rien et le NOMME dans
//  son compte rendu. Une ligne d'adresses dans `demoData()` suffira pour
//  qu'il se mette à poser les deux distances.
// ============================================================
import { isoDay, dayDate } from "../dates.js";
import { baustellenAdresse } from "../baustellen-adresse.js";
import { unterkunftRepository, unterkunftEntscheidungRepository }
  from "../../modules/unterkunft/repository.js";
import { PRUEFUNG_AKTEUR } from "../../modules/unterkunft/pruefung.js";
import { kraftstoffRepository } from "../../modules/kraftstoff/repository.js";
import { distanzRepository } from "../../modules/einsatzsteuerung/repository.js";
import { MATRIX_ART, DISTANZ_QUELLE, DISTANZ_LAGE }
  from "../../modules/einsatzsteuerung/logic.js";

const AKTEUR = "Demo";

/** Les Einsätze d'une semaine, lus comme l'écran les lit : le titre du jour,
 *  et la personne annoncée (`abgerechnet` sinon `gemeldet`). */
function einsaetzeVon(week) {
  const out = [];
  if (!week || !Array.isArray(week.blocks)) return out;
  week.blocks.forEach((b, bi) => {
    (b.pers || []).forEach((row, pi) => {
      Object.entries((row && row.perDay) || {}).forEach(([t, c]) => {
        const name = c && (c.abgerechnet || c.gemeldet);
        const titel = (b.titles && b.titles[t]) || "";
        if (!name || !titel) return;
        const d = dayDate(week.monday, Number(t));
        // BUGS-947 L13 — ET SES COORDONNÉES, pour que la demande de Tank
        // puisse NOMMER sa Schicht au lieu de se raccrocher à une date.
        // Forme lue chez `schichtKoordinaten` (kraftstoff/logic.js) : les
        // trois derniers segments séparés par « _ » sont le bloc, le jour
        // et la ligne ; tout ce qui précède est le `tag` de la semaine.
        if (d) out.push({ datum: isoDay(d), name, baustelle: titel,
          schichtId: `${week.tag}_${bi}_${Number(t)}_${pi}` });
      });
    });
  });
  return out.sort((x, y) => (x.datum < y.datum ? -1 : 1));
}

/** Le premier couple (homme, chantier) d'une semaine qui ne soit pas déjà
 *  pris. `null` quand la semaine ne porte personne : on ne fabrique pas un
 *  couple qui n'est pas au plan. */
function erstesPaar(week, genommen = []) {
  const alle = einsaetzeVon(week);
  for (const x of alle) {
    const schluessel = `${x.name}\u0000${x.baustelle}`;
    if (genommen.includes(schluessel)) continue;
    const tage = alle.filter((e) => e.name === x.name && e.baustelle === x.baustelle)
      .map((e) => e.datum).sort();
    if (!tage.length) continue;
    // La Schicht du PREMIER jour de la mission : c'est à elle que les
    // demandes de Tank du pas ④ se rattachent, et c'est elle qui leur donne
    // un jour qui tombe dans la période de la décision — par construction,
    // et non par la grâce du calendrier du jour où l'on sème.
    const premier = alle.find((e) => e.name === x.name
      && e.baustelle === x.baustelle && e.datum === tage[0]);
    return { name: x.name, baustelle: x.baustelle, schluessel,
      von: tage[0], bis: tage[tage.length - 1], tage: tage.length,
      schichtId: (premier && premier.schichtId) || null };
  }
  return null;
}

const maIdVon = (ma, name) => {
  const m = (ma || []).find((x) => x && x.name === name);
  return (m && m.id) || "";
};

/** Une décision tenue : son offre, son budget de Tank, et la maison de la
 *  maison quand il y en a une. La forme est celle de la porte
 *  (`entscheidungFesthalten`), champ par champ. */
const entscheidung = (ma, paar, haus, { preis, budget, notiz }) => ({
  mitarbeiterId: maIdVon(ma, paar.name), mitarbeiterName: paar.name,
  baustelle: paar.baustelle, von: paar.von, bis: paar.bis,
  wahl: "unterkunft",
  angebotName: (haus && haus.name) || "Pension Bahnblick",
  unterkunftId: (haus && haus.id) || null,
  quelle: "Demo-Angebot",
  naechte: Math.max(1, paar.tage - 1),
  kostenEuro: preis * Math.max(1, paar.tage - 1),
  formel: "Nächte × Preis pro Nacht",
  annahmen: [`Preis pro Nacht ${preis},00 €`],
  gebucht: true,
  tankBudget: budget,
  entschiedenVon: AKTEUR, entschiedenAm: paar.von,
  notiz,
});

export async function seede(l = {}) {
  const ma = Array.isArray(l.ma) ? l.ma : [];
  const data = l.data || {};
  if (!ma.length || !l.w1) return "keine Mitarbeiter oder keine Woche: nichts gesät";

  const aus = [];
  const genommen = [];
  const haus = (await unterkunftRepository.liste())[0] || null;

  const paarA = erstesPaar(l.w0 || l.w1, genommen);
  if (paarA) genommen.push(paarA.schluessel);
  const paarB = erstesPaar(l.w1, genommen);
  if (paarB) genommen.push(paarB.schluessel);
  const paarC = erstesPaar(l.w2 || l.w1, genommen);
  if (paarC) genommen.push(paarC.schluessel);

  // ---------- ② et ③ : les décisions ----------
  const schonEntschieden = await unterkunftEntscheidungRepository.liste();
  let gelegtA = false;
  let gelegtB = false;
  if (schonEntschieden == null) {
    aus.push("Entscheidungen nicht gelesen");
  } else if (schonEntschieden.length) {
    aus.push("Entscheidungen schon da");
  } else {
    if (paarA) {
      await unterkunftEntscheidungRepository.entscheidungFesthalten(
        entscheidung(ma, paarA, haus, { preis: 62,
          budget: { anreiseEuro: 40, lokaleFahrtenEuro: 30, abreiseEuro: 40 },
          notiz: "Demo: Unterkunft gewählt, täglich hin und zurück wäre teurer." }), AKTEUR);
      gelegtA = true;
      aus.push("entscheidung");
    }
    if (paarB) {
      await unterkunftEntscheidungRepository.entscheidungFesthalten(
        entscheidung(ma, paarB, haus, { preis: 58,
          budget: { anreiseEuro: 20, lokaleFahrtenEuro: 20, abreiseEuro: 20 },
          notiz: "Demo: Unterkunft gewählt; der Tank wurde knapp budgetiert." }), AKTEUR);
      gelegtB = true;
      aus.push("zu-neubewerten");
    }
  }

  // ---------- ① le candidat posé par le tour automatique ----------
  const schonKandidaten = await unterkunftEntscheidungRepository.kandidatenListe();
  if (schonKandidaten == null) aus.push("Kandidaten nicht gelesen");
  else if (schonKandidaten.length) aus.push("Kandidaten schon da");
  else if (paarC) {
    await unterkunftEntscheidungRepository.kandidatHinzufuegen({
      mitarbeiterId: maIdVon(ma, paarC.name), mitarbeiterName: paarC.name,
      baustelle: paarC.baustelle, von: paarC.von, bis: paarC.bis,
      grund: `${paarC.tage} Tage in Folge täglich hin und zurück: Ruhe des Mitarbeiters prüfen`,
      quelle: "automatisch",
    }, PRUEFUNG_AKTEUR);
    aus.push("kandidat");
  }

  // ---------- ④ le Tank : une demande sous le budget, une au-dessus ----------
  // Seul l'argent ENGAGÉ compte pour le budget d'une décision : c'est la porte
  // qui l'engage (`annehmen`), pas moi en écrivant un statut.
  if (gelegtA || gelegtB) {
    const stand = await kraftstoffRepository.leitstand();
    const schonAnfragen = stand && Array.isArray(stand.anfragen) ? stand.anfragen : null;
    if (schonAnfragen == null) aus.push("Tank-Anfragen nicht gelesen");
    else if (schonAnfragen.length) aus.push("Tank-Anfragen schon da");
    else {
      const demande = async (paar, betrag, notiz) => {
        if (!paar) return false;
        // ============================================================
        //  BUGS-947 L13 — UNE DEMANDE PORTE SA SCHICHT, PAS UNE DATE
        //  QU'ELLE S'EST CHOISIE.
        //
        //  Ce pas posait `schichtId: null` et une `createdAt` RECULÉE sur
        //  le premier jour de la mission. Il vivait donc de deux choses :
        //  que le jour d'une demande sans Schicht se lise de `createdAt`
        //  (`tankTagIso`, `monatDerAnfrage`), et que la porte laisse
        //  l'appelant choisir ce `createdAt`.
        //
        //  LA MAISON A REFERMÉ LA SECONDE, ET ELLE A RAISON : S152-8
        //  (« la maison pose l'identité, pas le client ») fait passer `id`,
        //  `status` et `createdAt` APRÈS l'étalement, précisément parce que
        //  `createdAt` désigne le mois d'une demande sans Schicht — donc le
        //  mois dont la clôture la protège. Une demande pouvait naître déjà
        //  « angenommen », avec un id choisi et une date reculée DANS un
        //  mois clos. Rendre ce pouvoir à l'appelant pour faire passer un
        //  semis reviendrait à rouvrir un verrou de clôture : non.
        //
        //  Le semis dit donc ce qu'il devait dire depuis le début : QUELLE
        //  SCHICHT. Le jour et le mois se lisent d'elle, `createdAt` reste
        //  celle de la maison, et le dépassement de budget se voit sur
        //  n'importe quel calendrier — y compris le jour où l'on sème un
        //  vendredi une mission qui courait du lundi au mercredi.
        // ============================================================
        const a = await kraftstoffRepository.einreichen({
          maId: maIdVon(ma, paar.name), name: paar.name,
          schichtId: paar.schichtId,
          schichtInfo: { datum: paar.von, baustelle: paar.baustelle },
          baustellen: [{ baustelle: paar.baustelle, primaer: true }],
          betragVorschlag: betrag,
          zweck: "Tankgeld", notiz: "Demo",
        });
        await kraftstoffRepository.annehmen({ anfrageId: a.id, betragFreigegeben: betrag,
          notiz, bearbeiter: AKTEUR });
        return true;
      };
      // 45 € pour 110 € budgétés : la décision ② reste tenue, et le visiteur
      // voit qu'une demande conforme NE relance rien.
      const unter = gelegtA && await demande(paarA, 45, "Demo: im Budget der Entscheidung");
      // 180 € pour 60 € budgétés : la décision ③ devient « à réévaluer », et
      // son motif est un fait, pas une étiquette.
      const ueber = gelegtB && await demande(paarB, 180, "Demo: über dem Budget der Entscheidung");
      if (unter || ueber) aus.push("tank");
    }
  }

  // ---------- ⑤ les deux distances, relevée et estimée ----------
  const buch = (data.stammdaten && data.stammdaten.baustellenAdr) || null;
  const heimVon = (name) => {
    const m = ((data.stammdaten && data.stammdaten.mitarbeiter) || [])
      .find((x) => x && x.name === name);
    return (m && m.start) || "";
  };
  const strecke = async (paar, km, quelle) => {
    if (!paar) return false;
    const von = heimVon(paar.name);
    const nach = baustellenAdresse(buch, paar.baustelle);
    if (!von || !nach) return false;
    await distanzRepository.setzen(
      { art: MATRIX_ART.MA_BAU, von, nach },
      { km, quelle, lage: DISTANZ_LAGE[quelle], am: paar.von },
      AKTEUR, { grund: "Demo-Strecke" });
    return true;
  };
  const gemessen = await strecke(paarC, 412.5, DISTANZ_QUELLE.ROUTE);
  const geschaetzt = await strecke(paarB, 268.4, DISTANZ_QUELLE.LUFTLINIE);
  if (gemessen || geschaetzt) aus.push("strecken");
  else aus.push("keine Strecke: demoData hat keine Baustellen-Adresse");

  return aus.length ? aus.join(" + ") : "schon da";
}

export default seede;
