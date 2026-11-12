// ============================================================
//  DÉCISION n°11 DE LE PROPRIÉTAIRE — 05.09.2026, ENTSCHEIDUNGEN-26 (§A, ligne 11) :
//
//    « Kraftstoff-Anfrage sur véhicule sans TÜV (S44/S50) → REFUSER la
//      demande à la porte, avec motif. ≠ reco — Q27 (“signaler sans refuser”)
//      reste vraie pour les surfaces comptables, mais une Anfrage de
//      carburant sur un véhicule sans TÜV est rejetée. »
//
//  LE TERRAIN QUE CETTE DÉCISION FERME (S44, « Der abgelaufene TÜV sagt nein
//  bis an die Tanksäule ») : « Lun. 07.09, 08:02 — Kowalski dépose une
//  KraftstoffAnfrage en désignant P-FZ-HAN-JS-207 comme véhicule du trajet.
//  LA PORTE REFUSE et nomme le manque : le véhicule n'a pas de TÜV valable.
//  Il recommence avec -412 : accepté, KA-2026-0413. »
//  Tableau d'impact : « refus visible avant le formulaire, motif nommé ».
//  Signature d'échec : « la Kraftstoff-Anfrage passe sur un véhicule sans
//  TÜV ». Colonne Verlauf : « refus tracé pour -207 ».
//  Notifications : « au Fuhrpark + Direction, PAS au Mitarbeiter ».
//
//  CE QUI ÉTAIT MESURÉ AVANT (44.fix.json, `offen` ①, remonté à le propriétaire) :
//  `einreichen` n'avait AUCUNE garde TÜV — l'écran avertissait deux fois sur
//  la même ligne (« ⛔ TÜV abgelaufen — bitte melden »), le véhicule restait
//  choisissable, et la demande partait.
//
//  CE BANC MESURE LA PORTE, pas l'écran (le banc voisin
//  `messung-r12-l238-tuev-warnung-bedingung` tient l'écran, resserré le même
//  jour). Et il mesure les TROIS conséquences que la consigne nomme : le
//  motif AVEC SA DATE, la trace, la cloche.
//
//  RIEN N'EST FIGÉ (bord ④ du scénario : « les dates du TÜV ne sont jamais
//  figées ») : les fiches portent des dates, les verdicts viennent de
//  l'horloge — ici celle du système, comme la porte elle-même.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sSet } from "../../../lib/storage.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { kraftstoffRepository } from "../repository.js";
import { FUHRPARK_KEY } from "../../fuhrpark/repository.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";
import { tuevAnfrageSperre, tuevAnfrageSperrText, TUEV_ANFRAGE_HINWEIS } from "../../fuhrpark/logic.js";
import { berlinTag } from "../../../lib/dates.js";

/** Une date relative à AUJOURD'HUI, en ISO — jamais un littéral figé.
 *
 *  BUGS-947 (16.10.2026) — ET « AUJOURD HUI » EST CELUI DE L ENTREPRISE. Les
 *  trois accesseurs `getFullYear`/`getMonth`/`getDate` lisent l horloge DU
 *  POSTE : sous TZ=America/Los_Angeles, `tag(0)` nommait le jour d HIER a
 *  Berlin, et la clause ② reprochait a la serrure d avoir refuse un TUV
 *  « du jour » qui, a Berlin, etait celui de la veille. La serrure lit le
 *  jour de Berlin, nomme (etalon n°252) : la fixture le nomme aussi. La
 *  promesse mesuree ne bouge pas — elle vaut sous n importe quel fuseau. */
const tag = (versatz) => berlinTag(new Date(Date.now() + versatz * 86400000));
/** La même date, telle que l'homme la LIT (n°26c-date). */
const tagDe = (versatz) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(tag(versatz));
  return `${m[3]}.${m[2]}.${m[1]}`;
};

/** Le parc de S44 : le fourgon dont le TÜV est tombé il y a une semaine, et
 *  celui avec lequel Kowalski repart. */
const TUEV_WEG = tag(-7);
const parkplatz = () => ({
  fahrzeuge: [
    { id: "FZ-207", kennzeichen: "P-FZ-HAN-JS-207", typ: "auto", name: "VW Crafter",
      tuevBis: TUEV_WEG, status: "verfuegbar" },
    { id: "FZ-412", kennzeichen: "P-FZ-HAN-JS-412", typ: "auto", name: "VW Crafter",
      tuevBis: tag(23), status: "verfuegbar" },
    // Le troisième cas de la maison : aucune date au dossier. `tuevInfo` rend
    // null — on ne REFUSE pas sur une case vide (ce serait punir un manque de
    // saisie du Fuhrpark, pas un fait), c'est la doctrine du 289.
    { id: "FZ-88", kennzeichen: "P-FZ-HAN-JS-88", typ: "auto", tuevBis: null, status: "verfuegbar" },
  ],
  zuordnungen: [], einstellungen: {}, ereignisse: [], kfzKosten: [], versicherungen: [],
  fuehrerscheine: {}, protokolle: [], dokumente: [], fahrzeugAnfragen: [],
});

/** La demande de Kowalski — sans Schicht (Besonderheit) : la porte des
 *  confirmations ne doit pas voler la vedette à celle du TÜV. */
const anfrage = (fahrzeugId, extra = {}) => ({
  maId: "P-MA-KOWALSKI", name: "P-Piotr Kowalski",
  besonderheit: true, besonderheitGrund: "P-Sonderfahrt KW37",
  schichtId: null, fahrzeugTyp: "auto", fahrzeugId,
  startAdresse: "Bahnhofstr. 5, 67346 Speyer", zielAdresse: "Lindenweg 7, 30159 Hannover",
  betragVorschlag: 120, ...extra,
});

const beimFuhrpark = async () => notificationsRepository.list({ art: "dispo", drole: "fuhrpark" });

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
  await sSet(FUHRPARK_KEY, parkplatz());
});

describe("n°11 · UNIT — la serrure et son mot", () => {
  it("① le véhicule sans TÜV valable est refusé, et le refus PORTE SA DATE", () => {
    const sp = tuevAnfrageSperre({ kennzeichen: "P-FZ-HAN-JS-207", tuevBis: TUEV_WEG });
    expect(sp, "un TÜV dépassé ferme la porte").toBeTruthy();
    expect(sp.datum, "n°26c-date : la date en clair, jamais l'ISO").toBe(tagDe(-7));
    expect(tuevAnfrageSperrText(sp))
      .toBe(`P-FZ-HAN-JS-207 · TÜV abgelaufen seit ${tagDe(-7)} — ${TUEV_ANFRAGE_HINWEIS}`);
    expect(tuevAnfrageSperrText(sp), "jamais la forme machine").not.toContain(tag(-7));
  });

  it("② le TÜV valable ne refuse rien — et le jour de l'échéance on roule encore", () => {
    expect(tuevAnfrageSperre({ kennzeichen: "X", tuevBis: tag(23) })).toBeNull();
    expect(tuevAnfrageSperre({ kennzeichen: "X", tuevBis: tag(0) }),
      "le TÜV vaut TOUT son dernier jour").toBeNull();
    expect(tuevAnfrageSperre({ kennzeichen: "X", tuevBis: tag(-1) }),
      "et le lendemain, non").toBeTruthy();
  });

  it("③ sans date au dossier, on ne fabrique pas un interdit (doctrine du 289)", () => {
    expect(tuevAnfrageSperre({ kennzeichen: "X", tuevBis: null })).toBeNull();
    expect(tuevAnfrageSperre(null)).toBeNull();
    expect(tuevAnfrageSperrText(null)).toBeNull();
  });

  it("④ le MOT passe par tt(), la DATE jamais — elle se cite", () => {
    const sp = tuevAnfrageSperre({ kennzeichen: "K-1", tuevBis: TUEV_WEG });
    const traduit = tuevAnfrageSperrText(sp, (s) => "[" + s + "]");
    expect(traduit).toBe(`K-1 · [TÜV abgelaufen seit] ${tagDe(-7)} — [${TUEV_ANFRAGE_HINWEIS}]`);
    expect(traduit, "la date n'est jamais entrée dans le traducteur")
      .not.toContain("[" + tagDe(-7) + "]");
  });
});

describe("n°11 · LA PORTE — `einreichen` refuse, et il ne reste rien derrière", () => {
  it("⑤ LE CŒUR : la demande citant P-FZ-HAN-JS-207 est REFUSÉE, avec son motif daté", async () => {
    await expect(kraftstoffRepository.einreichen(anfrage("FZ-207")))
      .rejects.toThrow(`P-FZ-HAN-JS-207 · TÜV abgelaufen seit ${tagDe(-7)} — ${TUEV_ANFRAGE_HINWEIS}`);
    const u = await kraftstoffRepository.uebersicht("P-MA-KOWALSKI");
    expect(u.anfragen, "signature d'échec du scénario : la demande ne passe pas").toHaveLength(0);
  });

  it("⑥ « Il recommence avec -412 : accepté » — la porte ne ferme QUE ce qu'elle doit fermer", async () => {
    const neu = await kraftstoffRepository.einreichen(anfrage("FZ-412"));
    expect(neu.status).toBe("eingereicht");
    expect(neu.betragVorschlag).toBe(120);
    const u = await kraftstoffRepository.uebersicht("P-MA-KOWALSKI");
    expect(u.anfragen).toHaveLength(1);
  });

  it("⑦ LE DOUTE NE REFUSE JAMAIS : sans véhicule nommé, ou sur un id inconnu, la demande passe", async () => {
    await kraftstoffRepository.einreichen(anfrage(null, { clientRequestId: "c-1" }));
    await kraftstoffRepository.einreichen(anfrage("FZ-INEXISTANT", { clientRequestId: "c-2" }));
    await kraftstoffRepository.einreichen(anfrage("FZ-88", { clientRequestId: "c-3" }));
    const u = await kraftstoffRepository.uebersicht("P-MA-KOWALSKI");
    expect(u.anfragen, "le type seul, l'id inconnu et la fiche sans date passent").toHaveLength(3);
  });

  it("⑧ BORD ① DU SCÉNARIO — deux dépôts du même véhicule interdit : deux refus, ZÉRO écriture", async () => {
    for (let i = 0; i < 2; i++)
      await expect(kraftstoffRepository.einreichen(anfrage("FZ-207"))).rejects.toThrow(/TÜV abgelaufen seit/);
    const u = await kraftstoffRepository.uebersicht("P-MA-KOWALSKI");
    expect(u.anfragen).toHaveLength(0);
    expect(u.bewegungen, "et pas un centime n'a bougé").toHaveLength(0);
  });

  it("⑨ BORD ③ — le rejeu d'outbox (même clientRequestId) rend la demande déjà là, il ne la re-juge pas", async () => {
    const a = await kraftstoffRepository.einreichen(anfrage("FZ-412", { clientRequestId: "outbox-1" }));
    // Le TÜV du -412 tombe pendant que la demande dort dans la file.
    const S = parkplatz();
    S.fahrzeuge = S.fahrzeuge.map((f) => (f.id === "FZ-412" ? { ...f, tuevBis: tag(-1) } : f));
    await sSet(FUHRPARK_KEY, S);
    const wieder = await kraftstoffRepository.einreichen(anfrage("FZ-412", { clientRequestId: "outbox-1" }));
    expect(wieder.id, "un rejeu n'est pas un geste neuf : il ne peut pas être refusé").toBe(a.id);
    const u = await kraftstoffRepository.uebersicht("P-MA-KOWALSKI");
    expect(u.anfragen, "et il n'en fabrique pas une seconde").toHaveLength(1);
  });
});

describe("n°11 · CE QUE LE REFUS LAISSE — la trace et la cloche", () => {
  it("⑩ « refus tracé pour -207 » (colonne Verlauf du tableau d'impact)", async () => {
    await expect(kraftstoffRepository.einreichen(anfrage("FZ-207"))).rejects.toThrow();
    const zeile = (await verlaufListe()).find((l) => l.aktion === "anfrage_tuev_abgelehnt");
    expect(zeile, "n°158 : un refus est un acte, il laisse sa ligne").toBeTruthy();
    expect(zeile.domaene).toBe("kraftstoff");
    expect(zeile.nachher).toBe("abgelehnt");
    const d = zeile.details || {};
    expect(d.fahrzeug, "la ligne NOMME la voiture (n°129)").toBe("P-FZ-HAN-JS-207");
    expect(d.mitarbeiter, "et l'homme").toBe("P-Piotr Kowalski");
    expect(d.tuevSeit, "et depuis quand").toBe(tagDe(-7));
    expect(d.betrag, "et de combien on parlait (Q7)").toContain("120");
    expect(zeile.grund, "le motif complet voyage avec").toContain("TÜV abgelaufen seit");
  });

  it("⑪ la cloche part au FUHRPARK — et JAMAIS au Mitarbeiter (ligne Notifications de S44)", async () => {
    await expect(kraftstoffRepository.einreichen(anfrage("FZ-207"))).rejects.toThrow();
    const meine = (await beimFuhrpark()).filter((n) => n.typ === "fahrzeug_tuev");
    expect(meine, "1 alerte au Fuhrpark : c'est lui qui range la voiture").toHaveLength(1);
    expect(meine[0].prioritaet).toBe("hoch");
    expect(meine[0].text).toContain("P-FZ-HAN-JS-207");
    expect(meine[0].text, "avec sa date, comme le refus").toContain(tagDe(-7));
    const beimMa = await notificationsRepository.list({ art: "ma", id: "P-MA-KOWALSKI" });
    expect(beimMa.filter((n) => n.typ === "fahrzeug_tuev"),
      "0 chez l'homme : il LIT le refus en face, on ne le sonne pas en plus").toHaveLength(0);
  });

  it("⑫ le titre de la cloche est ALLEMAND (il se traduit chez le lecteur, jamais à l'envoi)", async () => {
    await expect(kraftstoffRepository.einreichen(anfrage("FZ-207"))).rejects.toThrow();
    const [n] = (await beimFuhrpark()).filter((x) => x.typ === "fahrzeug_tuev");
    expect(n.titel).toBe("Kraftstoff-Anfrage abgelehnt: TÜV abgelaufen");
  });
});
