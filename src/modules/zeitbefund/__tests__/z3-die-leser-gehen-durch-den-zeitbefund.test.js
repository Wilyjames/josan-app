// ============================================================
//  Z3 — LES LECTEURS PASSENT PAR LE ZEITBEFUND.
//  29.09.2026 · update 17, Wortlaut 226 ; phase C bis du concept (Wortlaut 219).
//
//  CE QUE CE BANC MESURE, ET POURQUOI.
//
//  ÉTAGE UNITÉ — la carte de lecture (`leser.js`) :
//   ① UN MAGASIN ABSENT N'EST PAS UN MAGASIN VIDE. `karte.magazine` le dit,
//     et `wirkungFuer` rend `null` — « pas mesuré » — plutôt qu'une Wirkung
//     qui aurait l'air d'un feu vert ([[ein-unbekanntes-als-tatsache-zeigen]],
//     [[le-garde-fou-qui-cache-le-manque]]).
//   ② LA CLÉ NE SE FABRIQUE PLUS À LA MAIN. `eKey` est l'autorité (n°323), et
//     une ligne SANS personne garde quand même ses heures — c'est la clôture
//     qui pose cette question, et la lui refuser éteignait son Ampel.
//   ③ DEUX GRAPHIES, UNE MARQUE. `st` (magasin) et `abgleich` (Zeitbefund)
//     désignent le même champ ; `istEinsatz` accepte les deux et ne prend le
//     réel que sur « ok », comme avant.
//   ④ UNE SEULE RÈGLE DE COUVERTURE. `periodenStatus(...) === "aktiv"` et
//     `antragDecktTag(...)` ne peuvent plus diverger : la seconde EST la
//     première.
//
//  ÉTAGE CHAÎNE — « paie, LN et Abwesenheit rendent la même vérité » :
//   ⑤ POUR LE MÊME `sid`, LA MÊME PERSONNE, LA MÊME HEURE, les trois lecteurs
//     partent du MÊME Zeitbefund. Nora a un relevé TRANCHÉ (07:00–15:30,
//     « ok ») qui remplace son plan : la paie compte 8:30 h, le Stundenzettel
//     imprime 07:00–15:30, la feuille LNW écrit les mêmes bornes, et la
//     Präsenz-Kontrolle du LN-Management montre le même relevé. C'est le
//     n°275 (77,00 € d'écart entre la feuille signée et la ligne payée) qui a
//     appris à la maison qu'un seul de ces quatre suffisait à se tromper.
//   ⑥ UN RELEVÉ NON TRANCHÉ NE DÉPLACE RIEN. Tomasz a des heures « offen » :
//     les quatre lecteurs restent sur le plan, ensemble.
//   ⑦ L'ABSENCE EST LA MÊME DES DEUX CÔTÉS. L'Urlaub approuvé de Selin est vu
//     par le Zeitbefund ET par le bandeau des absences pour le MÊME jour —
//     c'est la moitié du n°111 que Z3 referme.
//
//  LES DONNÉES SONT INVENTÉES ET DITES TELLES : noms de fantaisie, chantier
//  « Z3-PRÜFSTAND », semaine du 21.09.2026. Aucune donnée personnelle.
// ============================================================
import { describe, it, expect } from "vitest";
import { emptyBlock, weekEinsaetze, setDurchfuehrung, NICHT_DURCHGEFUEHRT } from "../../../lib/woche.js";
import { dayDate, isoDay } from "../../../lib/dates.js";
import { istEinsatz, netMinutes } from "../../../lib/lohn.js";
import { lnwZeile } from "../../../lib/lnw.js";
import { dwKey, dsKey } from "../../durchfuehrung/logic.js";
import { abschlussDatenJeSchicht } from "../../durchfuehrung/abschluss.js";
import { praesenzVergleich } from "../../ln/klaerung.js";
import { berechneLohnMonat, maMonatDetail } from "../../lohn/logic.js";
import { nachweisMonat } from "../../lohn/nachweis.js";
import { abwesenheitsListe, heuteAbwesend, periodenStatus } from "../../abwesenheit/logic.js";
import { befundKarte } from "../leser.js";
import { eKey, antragDecktTag, antragInKraft, istBrancheVon } from "../adapter.js";
import { zeitbefundId } from "../logic.js";

const TAG = "21.09-27.09.26";
const MONTAG = new Date(2026, 8, 21).toISOString();   // lundi 21.09.2026
const MONTAG_ISO = "2026-09-21";
const DIENSTAG_ISO = "2026-09-22";
const MONAT = "2026-09";

const ERFUNDEN = ["Nora Falkenbach", "Tomasz Wierzbicki", "Selin Aydemir"];

/** Une semaine inventée : un Kasten, lundi et mardi, trois personnes.
 *  Le plan dit 07:00–15:00 ; le réel dira autre chose pour Nora. */
function woche() {
  const b = emptyBlock();
  b.titles[0] = "Z3-PRÜFSTAND Gleis 7";
  b.titles[1] = "Z3-PRÜFSTAND Gleis 7";
  b.days[0] = { ...b.days[0], uhrzeit: "07:00-15:00", kunde: "Prüfkunde", anr: "A-0003" };
  b.days[1] = { ...b.days[1], uhrzeit: "07:00-15:00", kunde: "Prüfkunde", anr: "A-0003" };
  b.pers = ERFUNDEN.map((nom) => ({
    perDay: Array(7).fill(null).map((_, d) => ({
      funktion: d <= 1 ? "150 SA" : "",
      gemeldet: d <= 1 ? nom : "", abgerechnet: "", auto: "" })),
  }));
  return { tag: TAG, monday: MONTAG, blocks: [b] };
}

const W = woche();

/** Les cinq magasins, remplis à la main.
 *  · Nora  : présente, relevé TRANCHÉ 07:00–15:30 (`st: "ok"`) — 8:30 h.
 *  · Tomasz: présent, relevé encore « offen » — le plan tient.
 *  · Selin : rien du tout ; son Urlaub approuvé couvre le MARDI. */
function magazine() {
  return {
    anwesen: {
      [eKey(TAG, 0, 0, 0)]: { st: "anwesend", ts: "2026-09-21T07:03:00.000Z", name: ERFUNDEN[0] },
      [eKey(TAG, 0, 0, 1)]: { st: "anwesend", ts: "2026-09-21T07:05:00.000Z", name: ERFUNDEN[1] },
    },
    ist: {
      [eKey(TAG, 0, 0, 0)]: { von: "07:00", bis: "15:30", st: "ok",
        ts: "2026-09-21T15:35:00.000Z", plan: 480 },
      [eKey(TAG, 0, 0, 1)]: { von: "07:00", bis: "12:00", st: "offen",
        ts: "2026-09-21T12:05:00.000Z", plan: 480 },
    },
    durchfuehrung: {
      [dwKey(TAG, ERFUNDEN[0])]: { ts: "2026-09-21T18:00:00.000Z", schichten: {
        [dsKey({ block: 0, tag: 0, pi: 0 })]: { st: "durchgefuehrt",
          ts: "2026-09-21T18:00:00.000Z", akteur: "Einsatzleitung (erfunden)",
          grundId: "", notiz: "", maId: "ma-erfunden-1" } } },
    },
    conf: {},
    antraege: [
      { id: "antrag-z3-1", name: ERFUNDEN[2], typ: "urlaub",
        von: DIENSTAG_ISO, bis: "2026-09-24", status: "genehmigt" },
      // Non approuvé : il n'agit nulle part, ni ici ni au bandeau.
      { id: "antrag-z3-2", name: ERFUNDEN[0], typ: "krank",
        von: "2026-09-23", bis: "2026-09-23", status: "eingereicht" },
    ],
  };
}

/** Les Einsätze du mois, tels que l'app les déplie : la date et le lundi
 *  voyagent avec, parce que la paie compte par mois et le Nachweis par
 *  personne. On ne fabrique rien — `weekEinsaetze` reste l'autorité. */
function einsaetzeDesMonats() {
  return weekEinsaetze(W).map((e) => ({
    ...e, monday: MONTAG, date: dayDate(MONTAG, e.tag),
  }));
}

/** Des Stammdaten inventées : un taux rond, pour que l'euro se lise. */
const SD = {
  mitarbeiter: [
    { id: "ma-erfunden-1", name: ERFUNDEN[0], funktionen: ["150 SA"], aktiv: true },
    { id: "ma-erfunden-2", name: ERFUNDEN[1], funktionen: ["150 SA"], aktiv: true },
    { id: "ma-erfunden-3", name: ERFUNDEN[2], funktionen: ["150 SA"], aktiv: true },
  ],
  saetze: { "ma-erfunden-1": { std: 20 }, "ma-erfunden-2": { std: 20 },
    "ma-erfunden-3": { std: 20 } },
};

const KARTE = () => befundKarte(magazine());
const EINS = () => einsaetzeDesMonats();
const nora = (liste) => liste.find((e) => e.name === ERFUNDEN[0] && e.tag === 0);
const tomasz = (liste) => liste.find((e) => e.name === ERFUNDEN[1] && e.tag === 0);

// ------------------------------------------------------------
//  ÉTAGE UNITÉ
// ------------------------------------------------------------
describe("Z3 ① un magasin absent n'est pas un magasin vide", () => {
  it("`magazine` nomme ce qu'on a reçu, magasin par magasin", () => {
    const seul = befundKarte({ ist: {} });
    expect(seul.magazine).toEqual({ anwesen: false, ist: true,
      durchfuehrung: false, antraege: false, conf: false });
    expect(KARTE().magazine).toEqual({ anwesen: true, ist: true,
      durchfuehrung: true, antraege: true, conf: true });
  });

  it("sans le magasin du constat, la Wirkung vaut `null` — jamais un feu vert", () => {
    const e = nora(EINS());
    // La carte qui n'a QUE les heures ne sait rien du constat : elle le dit.
    expect(befundKarte({ ist: magazine().ist }).wirkungFuer(e)).toBeNull();
    // Celle qui l'a répond, et répond juste.
    expect(KARTE().wirkungFuer(e).zaehlt).toBe(true);
  });

  it("un constat `nicht_durchgefuehrt` rend la MÊME Wirkung que `weekEinsaetze`", () => {
    const mag = magazine();
    mag.durchfuehrung[dwKey(TAG, ERFUNDEN[0])]
      .schichten[dsKey({ block: 0, tag: 0, pi: 0 })].st = "nicht_durchgefuehrt";
    const w = befundKarte(mag).wirkungFuer(nora(EINS()));
    // L'objet EST celui de `lib/woche.js` — importé, jamais recopié (S-072).
    expect(w).toBe(NICHT_DURCHGEFUEHRT);
    expect(w.lohn).toBe(false);
  });

  it("une présence muette reste `offen`, et `gemessen` dit qu'on a regardé", () => {
    const selin = EINS().find((e) => e.name === ERFUNDEN[2] && e.tag === 0);
    expect(KARTE().praesenzFuer(selin).status).toBe("offen");
    expect(KARTE().praesenzFuer(selin).gemessen).toBe(true);
    // Sans le magasin : le même mot, mais l'aveu change.
    expect(befundKarte({ ist: {} }).praesenzFuer(selin).gemessen).toBe(false);
  });
});

describe("Z3 ② la clé ne se fabrique plus à la main", () => {
  it("`eKey` rend exactement ce que `weekEinsaetze` pose dans `e.id`", () => {
    for (const e of EINS()) expect(e.id).toBe(eKey(TAG, e.block, e.tag, e.pi));
  });

  // 29.09.2026 · Z3 — CE QUE CETTE CLAUSE ÉPINGLE EST UN MANQUE MESURÉ, PAS
  // UNE RÉUSSITE. Le `sid` (identité F1) vit dans la CELLULE du plan et ne
  // voyage pas avec l'Einsatz ; un lecteur qui n'a que l'Einsatz identifie
  // donc son Zeitbefund par le JOUR (`t:`) et non par la Schicht (`s:`).
  // Tant que c'est vrai, la provenance rangée sous une clé `s:` ne se retrouve
  // pas par cette porte. L'y ajouter n'est PAS une ligne de plus : `unpackWeek`
  // dérive un `sid` pour les semaines d'avant F1, si bien que la même semaine
  // n'a pas le même `sid` avant et après le magasin — vingt bancs d'aller-
  // retour le prouvent. Le manque est donc ÉCRIT ici pour qu'il se voie, au
  // lieu d'être corrigé de travers.
  it("sans `sid` sur l'Einsatz, le Zeitbefund s'identifie par le JOUR — et le dit", () => {
    const sidCellule = W.blocks[0].days[0].sid;
    expect(sidCellule, "la cellule, elle, porte bien son identité").toBeTruthy();
    expect(nora(EINS()).sid, "mais l'Einsatz ne la porte pas").toBeUndefined();
    // L'identifiant se DEMANDE à `zeitbefundId` — le recopier ici en ferait
    // une seconde écriture, et ce banc cesserait de mesurer la vraie.
    const id = KARTE().fuerEinsatz(nora(EINS())).id;
    expect(id.startsWith("t:")).toBe(true);
    expect(id).toBe(zeitbefundId({ tag: MONTAG_ISO, person: { name: ERFUNDEN[0] } }));
    // …et quand un appelant DONNE le sid, la porte s'en sert aussitôt — même
    // carte, même case : le cache ne rend pas le premier à la place du second.
    const karte = KARTE();
    expect(karte.fuerEinsatz(nora(EINS())).id).toBe(id);
    expect(karte.fuerEinsatz({ ...nora(EINS()), sid: sidCellule }).id)
      .toBe(zeitbefundId({ sid: sidCellule, person: { name: ERFUNDEN[0] } }));
  });

  it("une ligne SANS personne garde ses heures — c'est la clôture qui demande", () => {
    // Une ligne de clôture n'a pas toujours de nom ; sa CASE, elle, existe.
    const sansNom = { id: eKey(TAG, 0, 0, 0), block: 0, tag: 0, pi: 0 };
    expect(KARTE().fuerEinsatz(sansNom)).toBeNull();          // pas d'identité…
    expect(KARTE().istFuer(sansNom).bis).toBe("15:30");        // …mais ses heures
    // et la clôture les compte, comme avant Z3.
    const [d] = abschlussDatenJeSchicht(
      [{ id: eKey(TAG, 0, 0, 0), block: 0, tag: 0, status: "durchgefuehrt",
        datum: new Date(2026, 8, 21) }],
      () => "Erfolgreich", magazine().ist);
    expect(d.zeitenErfasst).toBe(true);
  });

  it("`istBrancheVon` distingue « pas de relevé » d'un relevé vide", () => {
    expect(istBrancheVon(null)).toBeNull();
    expect(istBrancheVon(undefined)).toBeNull();
    // Un relevé qui existe mais ne dit rien N'EST PAS `null` : il est là.
    expect(istBrancheVon({})).toEqual({ von: null, bis: null, pause: null,
      abgleich: null, planNetto: null, ts: null, quelle: null });
  });
});

describe("Z3 ③ deux graphies, une seule marque tranchée", () => {
  const plan = { von: "07:00", bis: "15:00", net: 480 };

  it("`st` (magasin) et `abgleich` (Zeitbefund) décident pareil", () => {
    const roh = { von: "07:00", bis: "15:30", st: "ok" };
    const zb = istBrancheVon(roh);
    expect(zb.abgleich).toBe("ok");
    expect(istEinsatz(plan, roh)).toEqual(istEinsatz(plan, zb));
    expect(istEinsatz(plan, zb).ist).toBe(true);
    expect(istEinsatz(plan, zb).e.net).toBe(netMinutes("07:00", "15:30"));
  });

  it("une marque qui n'est pas « ok » laisse le PLAN, sous les deux graphies", () => {
    for (const marke of ["offen", "streitig", "", null]) {
      const roh = { von: "07:00", bis: "12:00", st: marke };
      expect(istEinsatz(plan, roh).ist, `st=${marke}`).toBe(false);
      expect(istEinsatz(plan, istBrancheVon(roh)).ist, `abgleich=${marke}`).toBe(false);
      expect(istEinsatz(plan, istBrancheVon(roh)).e.net).toBe(480);
    }
  });

  it("aucun relevé du tout : le plan, et rien d'inventé", () => {
    expect(istEinsatz(plan, null).ist).toBe(false);
    expect(istEinsatz(plan, null).e).toBe(plan);
  });
});

describe("Z3 ④ une seule règle dit qu'une période couvre un jour", () => {
  const jours = ["2026-09-20", "2026-09-21", "2026-09-22", "2026-09-24",
    "2026-09-25", "2026-10-01"];

  it("`periodenStatus === \"aktiv\"` et `antragDecktTag` ne peuvent plus diverger", () => {
    const a = { von: DIENSTAG_ISO, bis: "2026-09-24" };
    for (const j of jours) {
      expect(periodenStatus(a.von, a.bis, j) === "aktiv", j)
        .toBe(antragDecktTag(a, j));
    }
  });

  it("un `bis` absent vaut le jour de `von` — des DEUX côtés", () => {
    const un = { von: DIENSTAG_ISO, bis: "" };
    expect(antragDecktTag(un, DIENSTAG_ISO)).toBe(true);
    expect(periodenStatus(un.von, un.bis, DIENSTAG_ISO)).toBe("aktiv");
    expect(antragDecktTag(un, "2026-09-23")).toBe(false);
    expect(periodenStatus(un.von, un.bis, "2026-09-23")).toBe("vorbei");
  });

  it("« en vigueur » est UN mot, et il ne s'écrit plus deux fois", () => {
    expect(antragInKraft({ status: "genehmigt" })).toBe(true);
    for (const s of ["eingereicht", "abgelehnt", "storniert", "", null])
      expect(antragInKraft({ status: s }), String(s)).toBe(false);
    expect(antragInKraft(null)).toBe(false);
  });
});

// ------------------------------------------------------------
//  ÉTAGE CHAÎNE — la même vérité chez les trois lecteurs.
// ------------------------------------------------------------
describe("Z3 ⑤ KETTE — paie, LN et Abwesenheit rendent la même vérité", () => {
  // Les lecteurs ne reçoivent PAS le même paramètre par hasard : c'est la même
  // carte, construite une fois, passée aux trois. C'est cela que l'update 17
  // appelle « une seule vérité ».
  const karte = KARTE();
  const eins = EINS();
  const mag = magazine();

  it("le relevé TRANCHÉ de Nora déplace les quatre lecteurs ENSEMBLE", () => {
    const attendu = { von: "07:00", bis: "15:30", min: netMinutes("07:00", "15:30") };

    // ① la paie. Nora a DEUX Schichten dans le mois : le lundi, dont le relevé
    //    est tranché (8:30 brutes → `attendu.min` nettes), et le mardi, sans
    //    relevé, qui reste au plan. La ligne du mois porte donc la somme —
    //    c'est cette somme qui part chez le Steuerberater.
    const planMin = netMinutes("07:00", "15:00");
    const paie = berechneLohnMonat({ einsaetze: eins, sd: SD, konfig: {},
      monat: MONAT, befund: karte });
    const ligneNora = paie.rows.find((r) => r.name === ERFUNDEN[0]);
    expect(ligneNora.netMin).toBe(attendu.min + planMin);
    // …et la journée tranchée pèse bien plus que la journée au plan : le
    // relevé a été PRIS, il n'a pas été poliment ignoré.
    expect(attendu.min).toBeGreaterThan(planMin);

    // ② le détail que le PDF de paie imprime
    const detail = maMonatDetail({ einsaetze: eins, sd: SD, konfig: {},
      name: ERFUNDEN[0], monat: MONAT, befund: karte });
    expect(detail[0].L.netMin).toBe(attendu.min);
    expect(detail[0].L.von).toBe(attendu.von);
    expect(detail[0].L.bis).toBe(attendu.bis);

    // ③ le Stundenzettel remis au Mitarbeiter (n°275 : c'est CE document qui
    //    s'écartait de la ligne payée, de 77,00 € sur une seule Schicht)
    const nw = nachweisMonat({ monat: MONAT, name: ERFUNDEN[0], sd: SD,
      einsaetze: eins, befund: karte });
    const zeile = nw.zeilen.find((z) => z.datum === MONTAG_ISO);
    expect(zeile.von).toBe(attendu.von);
    expect(zeile.bis).toBe(attendu.bis);

    // ④ la feuille LNW remise au client
    const lnw = lnwZeile(
      { ...nora(eins), datum: MONTAG_ISO },
      { kunde: { name: "Prüfkunde", lnwMitIstzeiten: true }, befund: karte });
    expect(lnw.zeile.von).toBe(attendu.von);
    expect(lnw.zeile.bis).toBe(attendu.bis);

    // ⑤ et la Präsenz-Kontrolle du LN-Management montre le MÊME relevé
    setDurchfuehrung(mag.durchfuehrung);
    const vergleich = praesenzVergleich(woche(), { ist: mag.ist, anwesen: mag.anwesen });
    setDurchfuehrung({});
    const pNora = vergleich[0].personen.find((p) => p.name === ERFUNDEN[0]);
    expect(pNora.real).toEqual({ von: attendu.von, bis: attendu.bis, st: "ok" });
    expect(pNora.anwesend).toBe("anwesend");
  });

  it("le relevé NON tranché de Tomasz ne déplace personne — les quatre restent au plan", () => {
    // 07:00–15:00, pause déduite par la règle de la maison (`pauseMinFor`) —
    // on ne réécrit pas le chiffre ici, on le DEMANDE : un nombre en dur
    // deviendrait faux au premier changement de la règle de pause.
    const planMin = netMinutes("07:00", "15:00");

    const detail = maMonatDetail({ einsaetze: eins, sd: SD, konfig: {},
      name: ERFUNDEN[1], monat: MONAT, befund: karte });
    expect(detail[0].L.netMin).toBe(planMin);
    expect(detail[0].L.von).toBe("07:00");
    expect(detail[0].L.bis).toBe("15:00");

    const nw = nachweisMonat({ monat: MONAT, name: ERFUNDEN[1], sd: SD,
      einsaetze: eins, befund: karte });
    expect(nw.zeilen.find((z) => z.datum === MONTAG_ISO).bis).toBe("15:00");

    const lnw = lnwZeile({ ...tomasz(eins), datum: MONTAG_ISO },
      { kunde: { name: "Prüfkunde", lnwMitIstzeiten: true }, befund: karte });
    expect(lnw.zeile.bis).toBe("15:00");

    // …et la Präsenz-Kontrolle montre quand même le relevé, avec sa marque :
    // « saisi mais pas tranché » est un fait, pas un vide.
    setDurchfuehrung(mag.durchfuehrung);
    const v = praesenzVergleich(woche(), { ist: mag.ist, anwesen: mag.anwesen });
    setDurchfuehrung({});
    const pT = v[0].personen.find((p) => p.name === ERFUNDEN[1]);
    expect(pT.real).toEqual({ von: "07:00", bis: "12:00", st: "offen" });
  });

  it("passer la carte ou passer le magasin brut donne le MÊME résultat", () => {
    // C'est la clause qui protège App.jsx, que Z3 ne touche pas : l'ancien
    // appel (`ist` seul) et le nouveau (`befund`) ne peuvent pas diverger.
    const avec = maMonatDetail({ einsaetze: eins, sd: SD, konfig: {},
      name: ERFUNDEN[0], monat: MONAT, befund: karte });
    const sans = maMonatDetail({ einsaetze: eins, sd: SD, konfig: {},
      name: ERFUNDEN[0], monat: MONAT, ist: mag.ist });
    expect(sans.map((r) => r.L)).toEqual(avec.map((r) => r.L));

    const nwA = nachweisMonat({ monat: MONAT, name: ERFUNDEN[0], sd: SD,
      einsaetze: eins, befund: karte });
    const nwB = nachweisMonat({ monat: MONAT, name: ERFUNDEN[0], sd: SD,
      einsaetze: eins, ist: mag.ist });
    expect(nwB.zeilen).toEqual(nwA.zeilen);
  });

  it("⑦ l'absence approuvée de Selin est la même pour le Zeitbefund et pour le bandeau", () => {
    const selinMardi = eins.find((e) => e.name === ERFUNDEN[2] && e.tag === 1);
    const zbAbw = karte.abwesenheitFuer(selinMardi);
    expect(zbAbw).not.toBeNull();
    expect(zbAbw.art).toBe("urlaub");
    expect(zbAbw.tag).toBe(DIENSTAG_ISO);

    // Le bandeau des absences, ce même jour, dit le MÊME mot pour le MÊME homme.
    const liste = abwesenheitsListe({ antraege: mag.antraege, verf: {},
      mitarbeiter: SD.mitarbeiter, heute: DIENSTAG_ISO });
    expect(liste.urlaub.map((u) => u.name)).toEqual([ERFUNDEN[2]]);
    expect(heuteAbwesend(liste)).toEqual([{ name: ERFUNDEN[2], art: "Urlaub" }]);

    // Le LUNDI, ni l'un ni l'autre : la période commence le mardi.
    const selinLundi = eins.find((e) => e.name === ERFUNDEN[2] && e.tag === 0);
    expect(karte.abwesenheitFuer(selinLundi)).toBeNull();
    expect(heuteAbwesend(abwesenheitsListe({ antraege: mag.antraege, verf: {},
      mitarbeiter: SD.mitarbeiter, heute: MONTAG_ISO }))).toEqual([]);

    // Et le Krank NON approuvé de Nora n'existe pour personne, nulle part.
    expect(karte.abwesenheitAmTag(ERFUNDEN[0], "2026-09-23")).toBeNull();
    expect(abwesenheitsListe({ antraege: mag.antraege, verf: {},
      mitarbeiter: SD.mitarbeiter, heute: "2026-09-23" }).krank).toEqual([]);
  });

  it("le jour ISO d'un Einsatz se lit sous ses trois formes, et JAMAIS sur du vide", () => {
    const e = nora(eins);
    // `date` (paie), `monday`+`tag` (Nachweis), `datum` (LNW) : même réponse.
    const parDate = befundKarte(mag).abwesenheitFuer(
      { ...e, name: ERFUNDEN[2], monday: null, datum: "" });
    const parMonday = befundKarte(mag).abwesenheitFuer(
      { ...e, name: ERFUNDEN[2], date: null, datum: "" });
    const parDatum = befundKarte(mag).abwesenheitFuer(
      { ...e, name: ERFUNDEN[2], date: null, monday: null, datum: MONTAG_ISO });
    expect(isoDay(dayDate(MONTAG, 0))).toBe(MONTAG_ISO);
    expect([parDate, parMonday, parDatum]).toEqual([null, null, null]);
    // Sans AUCUNE forme de date, la réponse est `null` — « pas mesuré » —
    // et surtout pas « aucune absence », qui serait un inconnu montré en fait.
    const sansDate = { ...e, name: ERFUNDEN[2], date: null, monday: null,
      tag: 1, datum: "" };
    expect(befundKarte(mag).abwesenheitFuer(sansDate)).toBeNull();
  });
});
