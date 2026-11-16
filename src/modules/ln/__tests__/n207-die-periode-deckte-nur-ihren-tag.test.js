// ============================================================
//  n°207 — LA PÉRIODE ÉTAIT SAISIE, STOCKÉE, AFFICHÉE… ET LUE PAR PERSONNE.
//
//  RÉFÉRENCE 1 — spec TEST 33 (`TEST-ULTIME-COMPLET.md:649`), verbatim :
//    « Vérifie : la période proposée et sa modification · L'APPLICATION À
//      TOUTES LES SCHICHTEN DE LA PÉRIODE · les stornierten qui n'en ont pas
//      besoin · les Ausfallschichten qui en ont besoin · le document produit. »
//
//  RÉFÉRENCE 2 — le code se l'était déjà promis (`ln/repository.js`) :
//    « le sakra upload un LN met le zeitraum » — la période couverte par CE
//      Nachweis ; à l'acceptation, le haken couvre tout.
//  La promesse n'était tenue nulle part : ni `lnEintraege` (écran du Sakra),
//  ni le constructeur de journées du LN-Management, ni `akzeptieren`.
//
//  MESURÉ EN PRODUCTION le 17.08.2026, aux deux bouts :
//    · écran  : `P-TEST22-JAHRESWECHSEL ⏳ EINGEREICHT Mi 30.12.26` ET
//               `P-TEST22-JAHRESWECHSEL 📄 ANGEFORDERT Fr 01.01.27`
//    · magasin: clé `28.12-03.01.27|0|2` (le JOUR 2), avec
//               `zeitraum {von:"2026-12-30", bis:"2027-01-01"}`,
//               et AUCUNE clé pour le jour 4.
//
//  FAMILLE (ii) — UNE VALEUR QUE PERSONNE NE LIT, sous son déguisement le
//  plus efficace : `zeitraum` est proposé, modifiable, enregistré ET
//  réaffiché (« eingereicht : 30.12 → 01.01 »). Le voir à l'écran prouve
//  qu'il a été ÉCRIT, jamais qu'il est LU.
//
//  LE CORRECTIF DÉRIVE LA COUVERTURE, IL NE LA RECOPIE PAS : une règle pure
//  (`deckenderLn`), lue par les DEUX écrans. Aucun enregistrement dupliqué,
//  donc aucune migration — les Nachweise déjà stockés deviennent couvrants —
//  et retirer un Nachweis rend aussitôt leur dû aux journées qu'il couvrait.
// ============================================================
import { describe, it, expect } from "vitest";
import { deckenderLn, lnEintraege, lnKey } from "../logic.js";
import { lnManagementListe } from "../management.js";

// --- Données de référence : une Baustellenbox, trois journées ---------------
const TAG = "28.12-03.01.27";
const MONDAY = new Date(2026, 11, 28);            // lundi 28.12.2026
const jour = (d) => new Date(2026, 11, 28 + d);   // d = index du jour (0 = lundi)
// AUD-D08-418 (04.11.2026) : un LN n'est demandé que pour une Schicht passée — le banc se lit après sa semaine.
const NACH_DER_WOCHE = new Date(2027, 0, 10);

const nachweis = (zvon, zbis, st = "hochgeladen") => ({
  st, quelle: "sakra", fileId: "f1", fname: "LN.png", wer: "MA-1",
  zeitraum: { von: zvon, bis: zbis }, ts: "2026-12-30T08:00:00.000Z",
});

// ---------------------------------------------------------------
//  ÉTAGE 1 — UNIT : la règle de couverture, seule.
// ---------------------------------------------------------------
describe("n207 · UNIT — un Nachweis couvre sa période", () => {
  const etat = { [lnKey(TAG, 0, 2)]: nachweis("2026-12-30", "2027-01-01") };

  it("le vendredi de la période est couvert par le Nachweis du mercredi", () => {
    const d = deckenderLn(etat, { tag: TAG, bi: 0, dd: jour(4), key: lnKey(TAG, 0, 4) });
    expect(d, "c'est tout le defaut : ce jour se croyait du").toBeTruthy();
    expect(d.key).toBe(lnKey(TAG, 0, 2));
  });

  it("les deux bornes sont INCLUSES — une période ferme ses deux bouts", () => {
    for (const d of [2, 4])
      expect(deckenderLn(etat, { tag: TAG, bi: 0, dd: jour(d), key: lnKey(TAG, 0, 99) })).toBeTruthy();
  });

  it("un jour HORS période n'est pas couvert", () => {
    expect(deckenderLn(etat, { tag: TAG, bi: 0, dd: jour(5), key: lnKey(TAG, 0, 5) })).toBeNull();
  });

  it("un Nachweis ne se couvre jamais LUI-MÊME", () => {
    expect(deckenderLn(etat, { tag: TAG, bi: 0, dd: jour(2), key: lnKey(TAG, 0, 2) })).toBeNull();
  });

  // PORTÉE : la Baustellenbox, jamais au-delà. C'est la doctrine que la
  // maison écrit déjà cote Disposition : « Ein LN je Baustellenbox über den
  // ganzen Zeitraum ». Deux chantiers le même jour = deux Nachweise.
  it("une AUTRE Baustellenbox n'est pas couverte", () => {
    expect(deckenderLn(etat, { tag: TAG, bi: 1, dd: jour(4), key: lnKey(TAG, 1, 4) })).toBeNull();
  });

  it("une autre SEMAINE n'est pas couverte", () => {
    expect(deckenderLn(etat, { tag: "04.01-10.01.27", bi: 0, dd: jour(4), key: "x" })).toBeNull();
  });

  // Un refus ne couvre rien : sinon un Nachweis rejeté éteindrait ses
  // voisins, exactement l'inverse du but.
  it("un Nachweis REFUSÉ ne couvre personne", () => {
    const rej = { [lnKey(TAG, 0, 2)]: nachweis("2026-12-30", "2027-01-01", "abgelehnt") };
    expect(deckenderLn(rej, { tag: TAG, bi: 0, dd: jour(4), key: lnKey(TAG, 0, 4) })).toBeNull();
  });

  it("un Nachweis sans période ne couvre que son jour", () => {
    const sans = { [lnKey(TAG, 0, 2)]: { st: "hochgeladen", fileId: "f", ts: "x" } };
    expect(deckenderLn(sans, { tag: TAG, bi: 0, dd: jour(4), key: lnKey(TAG, 0, 4) })).toBeNull();
  });

  // Le Zeitraum de la Disposition (`…|box`) a sa propre mécanique
  // (`boxRec.tage`) — on ne la double pas, on ne la casse pas.
  it("la ligne `|box` de la Disposition n'est pas confondue avec une journée", () => {
    const box = { [`${TAG}|0|box`]: { st: "hochgeladen", zeitraum: { von: "2026-12-28", bis: "2027-01-03" } } };
    expect(deckenderLn(box, { tag: TAG, bi: 0, dd: jour(4), key: lnKey(TAG, 0, 4) })).toBeNull();
  });
});

// ---------------------------------------------------------------
//  ÉTAGE 2 — KETTE : les DEUX écrans lisent la même règle.
//    module -> ecran Sakra      (`lnEintraege`)
//    module -> ecran Management (`lnKaesten` → `needsLn`)
//  Aucun mock : ce sont les vrais voisins, sur des données de plan réelles.
// ---------------------------------------------------------------
// Un vrai gabarit de semaine : `weekEinsaetze` lit `blocks[bi].pers[pi]
// .perDay[d].gemeldet` et n'emet une journee que si elle a un horaire ou un
// titre. Un gabarit trop maigre ne produit AUCUNE entree — et le banc passe
// alors sans rien mesurer. Paye une fois, ecrit ici.
const TRAVAILLE = [2, 4];                       // mercredi et vendredi
const semaine = () => ({
  tag: TAG, monday: MONDAY,
  blocks: [{
    titles: Array(7).fill("P-TEST22-JAHRESWECHSEL"),
    days: Array.from({ length: 7 }, (_, d) => ({
      status: "", ln: "", re: "", kunde: "", anr: "",
      uhrzeit: TRAVAILLE.includes(d) ? "07:00-15:00" : "",
    })),
    pers: [{
      perDay: Array.from({ length: 7 }, (_, d) => (TRAVAILLE.includes(d)
        ? { gemeldet: "MA-1", funktion: "325 BUEP" } : {})),
    }],
  }],
});

const daten = () => ({
  weeks: [semaine()],
  stammdaten: { mitarbeiter: [{ id: "m1", name: "MA-1" }] },
});

describe("n207 · KETTE — l'écran du Sakra et celui du Management s'accordent", () => {

  it("SANS période, le vendredi reste dû — c'est l'état d'avant", () => {
    const etat = { [lnKey(TAG, 0, 2)]: { st: "hochgeladen", fileId: "f", ts: "x" } };
    const e = lnEintraege(daten(), "MA-1", etat, { heute: NACH_DER_WOCHE }).find((x) => x.d === 4);
    expect(e, "sans entree le test ne mesurerait rien").toBeTruthy();
    expect(e.status).toBe("angefordert");
  });

  it("AVEC la période, le vendredi n'est plus réclamé — et il dit par quoi", () => {
    const etat = { [lnKey(TAG, 0, 2)]: nachweis("2026-12-30", "2027-01-01") };
    const e = lnEintraege(daten(), "MA-1", etat, { heute: NACH_DER_WOCHE }).find((x) => x.d === 4);
    expect(e, "sans entree le test ne mesurerait rien").toBeTruthy();
    expect(e.status, "il etait `angefordert` avant le correctif").toBe("eingereicht");
    expect(e.gedecktVon, "sans cela il croit a un oubli de l app").toBe(lnKey(TAG, 0, 2));
    expect(e.rec.zeitraum.bis).toBe("2027-01-01");
  });

  // LE CŒUR : les deux bouts doivent dire LA MÊME CHOSE du même jour.
  // C'est la contradiction mesurée en production qui a ouvert ce défaut.
  it("le LN-Management ne compte plus ce jour comme manquant", () => {
    const jourSeul = { [lnKey(TAG, 0, 2)]: { st: "hochgeladen", fileId: "f", ts: "x" } };
    const avecZr = { [lnKey(TAG, 0, 2)]: nachweis("2026-12-30", "2027-01-01") };
    // Une seule variable entre les deux mesures : la présence de la période
    // sur le MÊME Nachweis, du MÊME jour (P5).
    // La bonne sonde est `lnStatus`, pas `needsLn` : cote Management un
    // Nachweis DEPOSE reste « a traiter » tant qu il n est pas accepte, et
    // c est juste. Ce que le correctif change, c est que le vendredi cesse
    // d etre RECLAME au Sakra — donc son statut, pas la file du controleur.
    const statut = (etat, d) => (lnManagementListe(semaine(), etat)
      .find((e) => e.d === d) || {}).lnStatus;
    expect(statut(jourSeul, 4), "le vendredi se disait reclame").toBe("angefordert");
    expect(statut(avecZr, 4), "la periode du mercredi le couvre").toBe("eingereicht");
    expect(statut(avecZr, 2), "et le mercredi reste ce qu il etait").toBe("eingereicht");
  });
});
