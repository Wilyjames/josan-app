// ============================================================
//  S29 · CONFIRMATION KONF2 — « Der Tausch, den die Sonde nie anlegte ».
//  Banc du correcteur, 05.09.2026 (soir), après le ROUGE de la voie 5.
//
//  CE QUE LA CONFIRMATION A RENDU (S29.confirm.json, ROUGE) :
//   · ligne repariert (1) de 29.fix.json — « Grund (Pflicht) » sur le storno
//     d'une Schicht — CONFIRMÉE VRAIE À L'ÉCRAN (label lu, bouton désarmé à
//     vide puis armé, storno abouti). Rien à refaire ici ;
//   · ligne repariert (2) — la cascade « Tausch ouvert → storno de la Chefin
//     → entfallen + motif + badge + deux cloches » — NON CONFIRMÉE. Motif
//     rendu : « elle exige un Antrag Tausch déposé depuis la propre session
//     d'un Mitarbeiter » et « le témoin dédié P-KETTE-MA2-V5 n'a pas pu
//     recevoir de compte : Einladen refusé 400 puis 401 par admin-accounts »
//     (décision 28 — geste réservé à le propriétaire).
//
//  CE BANC NE REJOUE PAS LA LIGNE (1). Il mord sur la (2), et sur la RAISON
//  pour laquelle elle n'a pas pu être lue. Les trois causes sont
//  INSTRUMENTALES — aucune n'est un défaut du code — et chacune, à elle
//  seule, rendait la mesure impossible :
//
//   (a) LE SECOND HOMME N'EST PAS REQUIS. La poignée de main à deux (S28,
//       S36, S97) appartient au Tausch qui NOMME un collègue. S29(2) ne
//       demande qu'une chose : UNE demande OUVERTE portant la case annulée.
//       Un Tausch « — egal — » (`zielMitarbeiterId` vide, l'option par
//       défaut du <select> « Tausch mit ») naît `beantragt` — un état
//       OUVERT — et la cascade prend TOUTES les ouvertes. Bloc ①.
//
//   (b) LA SONDE N'A JAMAIS NOMMÉ LA CASE. Elle tape le motif dans le
//       <textarea> et clique « Antrag senden » sans toucher au <select>
//       « Welche Schicht » (s29-30-31-konf2-voie5.schirm.mjs, l. 380-392) :
//       `gewaehlt` reste null, l'Antrag part avec `schichtRef: null`, et
//       AUCUN storno ne peut le faire tomber — la clé d'une case n'est
//       jamais `null`. Le lauf aurait lu « pas d'entfallen » et accusé le
//       code. Bloc ③ : c'est le faux rouge du second genre, désamorcé.
//
//   (c) LA CASE ÉTAIT DANS UNE AUTRE SEMAINE. L'écran d'Antrag du
//       Mitarbeiter ne connaît QUE la semaine qui contient AUJOURD'HUI
//       (`App.jsx` l.13432 : `weekIndexForDate(data, today0())`), et la
//       sonde a semé son Kasten trois semaines plus loin (« Avance de
//       quelques semaines », l. 285). Le <select> de l'homme serait resté
//       vide — « Diese Woche keine eingeplanten Schichten. ». Bloc ④.
//
//   (d) ET LE COMPTE EXISTAIT DÉJÀ. `maStartZiel` relie un compte à une
//       fiche par `mitarbeiter_id` OU PAR E-MAIL : une fiche P-KETTE portant
//       l'adresse du compte de rôle `p-rolle-mitarbeiter` ouvre le portail
//       du Mitarbeiter SANS aucune invitation — admin-accounts n'est jamais
//       appelé. Bloc ⑤.
//
//  TOUT PAR LES PORTES RÉELLES : magasin en mémoire (MEM/DEMO), vrai plan
//  (`planungRepository`), vrai journal (`lib/verlauf.js`), et les DEUX
//  références construites comme les DEUX ÉCRANS les construisent — jamais à
//  la main. Seules les cloches sont enveloppées, pour les COMPTER.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { emptyBlock, weekEinsaetze, weekIndexForDate } from "../../../lib/woche.js";
import { dayDate, isoDay, dateLabel } from "../../../lib/dates.js";
import { gleicherName } from "../../../lib/format.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { maStartZiel } from "../../../lib/profil-laden.js";
import { tauschKollegeFehler, tauschUmsetzbarFehler } from "../timeline.js";

const GESENDET = [];
const ZURUECK = [];
vi.mock("../../notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository,
    sende: async (n) => { GESENDET.push(n); return n; },
    zurueckziehen: async (id) => { ZURUECK.push(id); } } };
});

const { MEM, setDemo } = await import("../../../lib/storage.js");
const { sonstigeAntraegeRepository: repo } = await import("../repository.js");
const { planungRepository } = await import("../../../data/repositories/planung.js");
const { antragOffen, offeneAnzahl, schichtFindetStatt } = await import("../logic.js");

// La semaine COURANTE — celle que l'écran du Mitarbeiter est seul à connaître.
const heute = new Date();
const montag = new Date(heute);
montag.setHours(0, 0, 0, 0);
montag.setDate(montag.getDate() - ((montag.getDay() + 6) % 7));   // lundi de la semaine d'aujourd'hui
const TAG = "P-KETTE-S29-K2-WOCHE";
const DO = 3;                                    // le jour de la case témoin
const MA_ID = "p-kette-s29-k2";
const MA_NAME = "P-KETTE-S29-K2";
const GRUND_CHEFIN = "Kundenabsage Fwd — Konf2";
const BLOCK = 0;

function woche(tag = TAG, mondayDate = montag, status = "") {
  const b = emptyBlock();
  b.titles = Array(7).fill("");
  b.titles[DO] = "P-KETTE-S29";
  b.days[DO].uhrzeit = "08:00-16:00";
  b.days[DO].kunde = "Fwd";
  b.days[DO].status = status;
  b.pers = [{ perDay: Array(7).fill(null).map(() => ({ funktion: "SI", gemeldet: "", abgerechnet: "" })) }];
  b.pers[0].perDay[DO].gemeldet = MA_NAME;
  return { tag, monday: isoDay(mondayDate), blocks: [b] };
}

/** LA RÉFÉRENCE DE L'ÉCRAN DU MITARBEITER, copiée geste pour geste sur
 *  `MaSonstigeAntraege.jsx#meineSchichten` (l. 138-155) : même relevé
 *  (`weekEinsaetze` filtré sur le nom + `schichtFindetStatt`), mêmes champs,
 *  y compris ceux qui ne servent qu'à l'affichage (`key`, `pi`, `label`,
 *  `datum`, `baustelle`, `uhrzeit`). C'est CET objet-là que `stellen()`
 *  envoie au magasin : `schichtRef: gewaehlt ? { ...gewaehlt } : null`. */
function refWieDerBildschirm(week, meName = MA_NAME) {
  const liste = weekEinsaetze(week)
    .filter((e) => gleicherName(e.name, meName) && schichtFindetStatt(e))
    .map((e) => {
      const dd = dayDate(week.monday, e.tag);
      return {
        key: `${e.block}:${e.tag}:${e.pi}`,
        weekTag: week.tag, block: e.block, tag: e.tag, pi: e.pi,
        datum: dd ? isoDay(dd) : null,
        baustelle: e.baustelle || "",
        uhrzeit: e.uhrzeit || (e.von ? `${e.von}${e.bis ? "-" + e.bis : ""}` : ""),
        label: `${dd ? dateLabel(dd) : "—"} · ${e.baustelle || "—"}${e.von ? ` · ${e.von}` : ""}`,
      };
    })
    .sort((a, b) => a.tag - b.tag);
  return liste;
}

/** LA RÉFÉRENCE DU WOCHENPLAN, copiée sur `App.jsx#setDay` (l. 4706-4708),
 *  le seul appelant d'écran de la cascade : trois champs, pas un de plus. */
const refWieDerWochenplan = (week, bi, d) => ({ weekTag: week.tag, block: bi, tag: d });

beforeEach(async () => {
  setDemo(true); GESENDET.length = 0; ZURUECK.length = 0;
  for (const k of Object.keys(MEM)) delete MEM[k];
  await planungRepository.writeWeek(TAG, woche());
});

const cloches = (an) => GESENDET.filter((n) => n.an === an);
const spuren = async (aktion) =>
  (await verlaufListe("antraege")).filter((e) => e.aktion === aktion);

/** L'homme que le <select> « Tausch mit » propose maintenant : depuis la
 *  décision 37 du 06.09, il n'y a plus d'option vide à ne pas toucher. */
const KOLLEGE_ID = "p-kette-s29-k2-kollege";

/** Le geste MINIMAL de S29(2), tel que l'écran du Mitarbeiter le produit.
 *
 *  06.09.2026 · DÉCISION 37 — « Le dépôt exige Grund ET Schicht ; les deux
 *  <select> refusent le vide. » Ce geste-ci nommait sa case et laissait le
 *  collègue à « — egal — » ; le second champ est désormais servi lui aussi.
 *  Ce que le bloc ① mesurait reste vrai et se mesure toujours : la cascade du
 *  storno n'a besoin d'AUCUNE seconde session — le collègue est nommé, il
 *  n'a rien à répondre pour que la demande tombe. */
async function tauschWieDerBildschirm(week) {
  const [meine] = refWieDerBildschirm(week);
  expect(meine, "l'écran du Mitarbeiter doit offrir sa case dans « Welche Schicht »").toBeTruthy();
  return repo.antragStellen({ mitarbeiterId: MA_ID, name: MA_NAME, typ: "tausch",
    zielMitarbeiterId: KOLLEGE_ID, grund: "Tausch KONF2 — S29(2)",
    schichtRef: { ...meine } });
}

// ============================================================
//  ① UN SEUL HOMME SUFFIT — ce que la sonde a cru impossible.
// ============================================================
describe("S29(2) ① — la cascade ne demande pas de second Mitarbeiter", () => {
  it("le Tausch naît OUVERT et compté au badge — sans qu'aucune seconde session ait à s'ouvrir", async () => {
    const week = await planungRepository.readWeek(TAG);
    const a = await tauschWieDerBildschirm(week);
    // 06.09.2026 · décision 37 — le collègue est nommé : la demande attend sa
    // Zusage. Ce qui ne change PAS, et qui est le sujet du bloc : elle est
    // OUVERTE et comptée dès cet instant, sans que personne réponde.
    expect(a.zielMitarbeiterId).toBe(KOLLEGE_ID);
    expect(a.status).toBe("kollege");
    expect(antragOffen(a.status)).toBe(true);
    const { antraege } = await repo.uebersicht();
    expect(offeneAnzahl(antraege, "einsatzleiter")).toBe(1);
    // La cloche part CHEZ LE COLLÈGUE — et elle reste sans réponse : rien
    // dans le reste du bloc n'attend qu'on l'ouvre.
    expect(a.kollegeAntwort).toBeNull();
  });

  it("et le geste que la sonde jouait — « — egal — » — ne se dépose plus du tout (décision 37)", async () => {
    const week = await planungRepository.readWeek(TAG);
    const [meine] = refWieDerBildschirm(week);
    await expect(repo.antragStellen({ mitarbeiterId: MA_ID, name: MA_NAME, typ: "tausch",
      zielMitarbeiterId: "", grund: "Tausch KONF2 — S29(2)", schichtRef: { ...meine } }))
      .rejects.toThrow(/Ohne benannten Kollegen/);
    expect((await repo.uebersicht()).antraege).toHaveLength(0);
  });

  it("le storno de la Chefin le fait tomber AVEC SON MOTIF : entfallen, trace n°158, deux cloches, badge 1 → 0", async () => {
    const week = await planungRepository.readWeek(TAG);
    const a = await tauschWieDerBildschirm(week);
    GESENDET.length = 0; ZURUECK.length = 0;
    const gefallen = await repo.schichtStorniert({ tag: week.tag,
      schichtRef: refWieDerWochenplan(week, BLOCK, DO),
      akteur: "P-KETTE-CHEFIN", grund: GRUND_CHEFIN });
    expect(gefallen.map((x) => x.id)).toEqual([a.id]);
    const { antraege } = await repo.uebersicht();
    const nach = antraege.find((x) => x.id === a.id);
    expect(nach.status).toBe("entfallen");
    expect(nach.entfallenGrund).toBe(GRUND_CHEFIN);
    expect(nach.entfallenVon).toBe("P-KETTE-CHEFIN");
    expect(offeneAnzahl(antraege, "einsatzleiter")).toBe(0);
    const spur = await spuren("antrag_entfallen");
    expect(spur.length).toBe(1);
    // 06.09.2026 · décision 37 — l'état d'AVANT est celui du dépôt complet :
    // la demande attendait la Zusage du collègue quand la case est tombée.
    expect(spur[0].vorher).toBe("kollege");
    expect(spur[0].nachher).toBe("entfallen");
    expect(spur[0].grund).toBe(GRUND_CHEFIN);
    const auMa = cloches("ma:" + MA_ID);
    expect(auMa.length).toBe(1);
    expect(auMa[0].text).toBe(GRUND_CHEFIN);
    const auDispo = cloches("dispo:einsatzleiter");
    expect(auDispo.length).toBe(1);
    expect(auDispo[0].text).toContain(GRUND_CHEFIN);
    // §11.1 — le travail sans objet cesse de sonner.
    expect(ZURUECK).toContain("antrag:" + a.id);
  });

  it("depuis « pruefung » — l'état exact du scénario — le résultat est le même, sans que le collègue ait répondu", async () => {
    const week = await planungRepository.readWeek(TAG);
    const a = await tauschWieDerBildschirm(week);
    const inPruefung = await repo.antragBearbeiten({ id: a.id, status: "pruefung",
      bearbeitetVon: "P-KETTE-EL", darfEntscheiden: true });
    expect(inPruefung.status).toBe("pruefung");
    const { antraege: avant } = await repo.uebersicht();
    expect(offeneAnzahl(avant, "einsatzleiter")).toBe(1);
    const gefallen = await repo.schichtStorniert({ tag: week.tag,
      schichtRef: refWieDerWochenplan(week, BLOCK, DO),
      akteur: "P-KETTE-CHEFIN", grund: GRUND_CHEFIN });
    expect(gefallen.map((x) => x.id)).toEqual([a.id]);
    const spur = await spuren("antrag_entfallen");
    expect(spur[0].vorher).toBe("pruefung");
    const { antraege } = await repo.uebersicht();
    expect(offeneAnzahl(antraege, "einsatzleiter")).toBe(0);
  });

  it("la règle du collègue ne mord QUE sur « genehmigen » d'un Tausch qui nomme quelqu'un — jamais sur le chemin de S29(2)", () => {
    const ohne = { typ: "tausch", zielMitarbeiterId: "", kollegeAntwort: null };
    const mit = { typ: "tausch", zielMitarbeiterId: "p-kette-ma2", kollegeAntwort: null };
    expect(tauschKollegeFehler(ohne, "genehmigt")).toBeNull();
    expect(tauschKollegeFehler(mit, "genehmigt")).toBeTruthy();
    // Les deux pas que S29(2) emprunte réellement :
    expect(tauschKollegeFehler(mit, "pruefung")).toBeNull();
    expect(tauschKollegeFehler(mit, "entfallen")).toBeNull();
  });
});

// ============================================================
//  ② LES DEUX ÉCRANS DÉSIGNENT LA MÊME CASE.
// ============================================================
describe("S29(2) ② — la référence du portail MA et celle du Wochenplan tombent sur la même clé", () => {
  it("l'objet riche de l'écran (key, pi, label, datum…) est frappé par les trois champs du Wochenplan", async () => {
    const week = await planungRepository.readWeek(TAG);
    const [duBildschirm] = refWieDerBildschirm(week);
    // L'écran envoie BEAUCOUP plus que trois champs — c'est le piège classique
    // d'une comparaison d'objets ; ici la clé seule décide.
    expect(Object.keys(duBildschirm).sort()).toEqual(
      ["baustelle", "block", "datum", "key", "label", "pi", "tag", "uhrzeit", "weekTag"]);
    expect(duBildschirm.pi).toBe(0);
    // Les deux objets ne sont PAS égaux — une cascade qui comparerait des
    // objets bruts (ou qui rangerait `pi` dans la clé) manquerait la case.
    // C'est `schichtOrt` (n°245) qui les réconcilie, et rien d'autre.
    expect(duBildschirm).not.toEqual(refWieDerWochenplan(week, BLOCK, DO));
    const a = await repo.antragStellen({ mitarbeiterId: MA_ID, name: MA_NAME, typ: "tausch",
      zielMitarbeiterId: KOLLEGE_ID, grund: "clé d'écran", schichtRef: { ...duBildschirm } });
    const gefallen = await repo.schichtStorniert({ tag: week.tag,
      schichtRef: refWieDerWochenplan(week, BLOCK, DO), akteur: "P-KETTE-CHEFIN", grund: GRUND_CHEFIN });
    expect(gefallen.map((x) => x.id)).toEqual([a.id]);
  });

  it("le doute ne détruit jamais : le storno du jour VOISIN et celui d'une AUTRE semaine ne touchent à rien", async () => {
    const week = await planungRepository.readWeek(TAG);
    const a = await tauschWieDerBildschirm(week);
    expect(await repo.schichtStorniert({ tag: week.tag,
      schichtRef: refWieDerWochenplan(week, BLOCK, DO + 1), akteur: "X", grund: "voisin" })).toEqual([]);
    expect(await repo.schichtStorniert({ tag: "UNE-AUTRE-SEMAINE",
      schichtRef: { weekTag: "UNE-AUTRE-SEMAINE", block: BLOCK, tag: DO },
      akteur: "X", grund: "autre semaine" })).toEqual([]);
    // …et une cascade appelée SANS adresse lisible ne ferme rien du tout :
    // une sonde qui storne la mauvaise semaine mesure le vide, pas un défaut.
    expect(await repo.schichtStorniert({})).toEqual([]);
    expect(await repo.schichtStorniert({ schichtRef: null, schichtKey: null })).toEqual([]);
    const { antraege } = await repo.uebersicht();
    expect(antraege.find((x) => x.id === a.id).status).toBe("kollege");
    expect(offeneAnzahl(antraege, "einsatzleiter")).toBe(1);
  });
});

// ============================================================
//  ③ LE PIÈGE QUI AURAIT FAIT UN FAUX ROUGE SUR LE CODE.
// ============================================================
describe("S29(2) ③ — un Tausch déposé sans nommer la case ne tombe pas, et c'est ce que la sonde a déposé", () => {
  // 06.09.2026 · DÉCISION 37 — LE PIÈGE EST FERMÉ À LA SOURCE. Le geste de la
  // sonde (un motif dans le <textarea>, « Antrag senden », le <select> jamais
  // touché) ne PRODUIT plus rien : « Le dépôt exige Grund ET Schicht ». Ce que
  // ce bloc garde de son sens, et qui reste vrai pour les lignes déposées
  // AVANT la décision : une demande sans case ne tombe pas au storno, et rien
  // dans la maison ne prétend le contraire.
  it("le geste de la sonde est REFUSÉ au dépôt — et une ligne d'avant la décision ne tombe toujours pas au storno", async () => {
    const week = await planungRepository.readWeek(TAG);
    await expect(repo.antragStellen({ mitarbeiterId: MA_ID, name: MA_NAME, typ: "tausch",
      zielMitarbeiterId: "", grund: "P-KETTE — confirmation KONF2, ligne repariert S29(2)",
      schichtRef: null }))
      .rejects.toThrow(/Grund und Schicht/);
    // La ligne d'AVANT la décision, posée telle quelle au magasin : c'est ce
    // qu'une base plus ancienne porte encore, et la cascade doit la laisser.
    const a = await tauschWieDerBildschirm(week);
    const S = MEM["state:sonstige_antraege"];
    S.antraege = S.antraege.map((x) => (x.id === a.id
      ? { ...x, status: "beantragt", zielMitarbeiterId: null, schichtRef: null } : x));
    expect(antragOffen("beantragt")).toBe(true);
    GESENDET.length = 0;
    const gefallen = await repo.schichtStorniert({ tag: week.tag,
      schichtRef: refWieDerWochenplan(week, BLOCK, DO), akteur: "P-KETTE-CHEFIN", grund: GRUND_CHEFIN });
    expect(gefallen).toEqual([]);
    const { antraege } = await repo.uebersicht();
    expect(antraege.find((x) => x.id === a.id).status).toBe("beantragt");
    expect(await spuren("antrag_entfallen")).toEqual([]);
    expect(GESENDET.filter((n) => n.typ === "antrag_entfallen")).toEqual([]);
  });

  it("et cet Antrag-là, même genehmigt, ne s'écrit jamais au plan — la maison ne le dit qu'à la DERNIÈRE porte", () => {
    expect(tauschUmsetzbarFehler({ typ: "tausch", status: "genehmigt", schichtRef: null,
      zielMitarbeiterId: "p-kette-ma2" }))
      .toBe("Ohne benannte Schicht lässt sich der Tausch nicht eintragen");
    expect(tauschUmsetzbarFehler({ typ: "tausch", status: "genehmigt",
      schichtRef: { weekTag: TAG, block: 0, tag: DO }, zielMitarbeiterId: "" }))
      .toBe("Ohne benannten Kollegen lässt sich der Tausch nicht eintragen");
  });
});

// ============================================================
//  ④ LA SEMAINE QUE L'ÉCRAN DU MITARBEITER CONNAÎT.
// ============================================================
describe("S29(2) ④ — le portail du Mitarbeiter ne connaît que la semaine d'aujourd'hui", () => {
  it("une case semée trois semaines plus loin n'est offerte à personne : le <select> reste vide", async () => {
    // 12.10.2026 — `heute`/`montag` de tête de fichier sont gelés À L'IMPORT
    // du module (commode : tout le fichier partage le même lundi). Mesuré :
    // `revDate` (dates.js) relit "AAAA-MM-JJ" en UTC minuit, alors que
    // `montag` pose ce même jour en minuit LOCAL (setHours) — l'écart (le
    // décalage CEST/CET) ouvre, chaque lundi, une fenêtre d'environ deux
    // heures après minuit heure de Berlin où `weekIndexForDate` ne retrouve
    // plus la semaine qu'il vient lui-même de construire. Un `heute` gelé À
    // L'IMPORT, dans une suite complète de plusieurs minutes, reporte ce
    // risque sur toute la durée du run (le fichier peut être chargé par un
    // worker vitest n'importe quand pendant la fenêtre, l'échec s'observant
    // parfois bien après que l'horloge murale ait dépassé deux heures). On
    // recalcule donc ici, à l'EXÉCUTION de ce test précis, pour que le seul
    // risque restant soit la vraie fenêtre de deux heures — pas la durée
    // d'une suite. Le bug lui-même (`revDate` vs `setHours`) reste latent
    // dans dates.js/woche.js ; il n'est pas touché ici.
    const heuteCeTest = new Date();
    const montagCeTest = new Date(heuteCeTest);
    montagCeTest.setHours(0, 0, 0, 0);
    montagCeTest.setDate(montagCeTest.getDate() - ((montagCeTest.getDay() + 6) % 7));
    const spaeterMontag = new Date(montagCeTest);
    spaeterMontag.setDate(spaeterMontag.getDate() + 21);
    const spaet = woche("P-KETTE-S29-K2-WOCHE+3", spaeterMontag);
    const data = { weeks: [woche(TAG, montagCeTest), spaet] };
    // App.jsx l.13432 : `weekIndexForDate(data, today0())` — une seule semaine.
    const twi = weekIndexForDate(data, heuteCeTest);
    expect(twi).toBe(0);
    // La semaine future PORTE bien la case (le semis a réussi)…
    expect(refWieDerBildschirm(spaet).length).toBe(1);
    // …mais l'homme ne la voit pas : son écran ne lui offre que la semaine 0,
    // et une semaine SANS sa case ne remplit pas le <select>.
    const leereWoche = { ...woche(TAG, montagCeTest) };
    leereWoche.blocks = [{ ...leereWoche.blocks[0],
      pers: [{ perDay: Array(7).fill(null).map(() => ({ funktion: "SI", gemeldet: "", abgerechnet: "" })) }] }];
    expect(refWieDerBildschirm(leereWoche).length).toBe(0);
  });

  it("une Schicht déjà annulée ne s'offre plus non plus (n°244) — l'ordre des gestes n'est pas libre", async () => {
    await planungRepository.writeWeek(TAG, woche(TAG, montag, "Storniert"));
    const week = await planungRepository.readWeek(TAG);
    expect(refWieDerBildschirm(week).length).toBe(0);
  });
});

// ============================================================
//  ⑤ LE COMPTE QUI EXISTAIT DÉJÀ — aucune invitation nécessaire.
// ============================================================
describe("S29(2) ⑤ — une fiche portant l'e-mail du compte de rôle ouvre le portail, sans admin-accounts", () => {
  const KONTO = { role: "mitarbeiter", mitarbeiterId: "orphelin-du-reset-du-04",
    email: "p-rolle-mitarbeiter@josan-test.invalid" };

  it("sans fiche : « keine_akte » — exactement l'écran que le mesureur a lu", () => {
    expect(maStartZiel({ ...KONTO, mitarbeiter: [] }))
      .toEqual({ ziel: "keine_akte", name: null });
  });

  it("avec une fiche P-KETTE portant cette adresse : « ma », même si l'identifiant du compte est orphelin — et la casse ne compte pas", () => {
    const fiche = { id: MA_ID, name: MA_NAME, email: "P-Rolle-Mitarbeiter@Josan-Test.invalid" };
    expect(maStartZiel({ ...KONTO, mitarbeiter: [fiche] }))
      .toEqual({ ziel: "ma", name: MA_NAME });
  });

  it("le nom de la fiche est celui que le plan doit porter : c'est par le NOM que l'écran retrouve ses Schichten", async () => {
    const week = await planungRepository.readWeek(TAG);
    expect(refWieDerBildschirm(week, MA_NAME).length).toBe(1);
    expect(refWieDerBildschirm(week, "UN AUTRE NOM").length).toBe(0);
  });
});
