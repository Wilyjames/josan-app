// ============================================================
//  20.08 · DÉFAUT n°294 — « ZULETZT BEI » NOMMAIT UN HOMME QUI AVAIT TOUT
//  RENDU, ET C'EST LUI QUE L'ÉCRAN PROPOSAIT D'ÉCRIRE.
//
//  MESURÉ EN PRODUCTION le 20.08 à 11:53 puis rejoué à 13:13 (chunk
//  `index-DNwK51yk.js`), écran `Material-QR ▸ RÜCKGABEN OFFEN (1)` :
//
//      📦 P-TEST40-Kegel · 🚧 T12-C · 6 draußen · seit 20.08.2026
//      👤 zuletzt bei **T4-MA-STORNO**
//
//  Or T4-MA-STORNO ne portait plus rien sur T12-C : son unité `M-DAFD86-003`
//  était rentrée au Lager à 10:45 (reprise au comptoir, `wer` = l'opérateur),
//  et l'aperçu juste au-dessus le disait déjà — « 6 · Alex Nguefack ». Les six
//  pièces étaient chez Alex, servi à 07:45, 08:24 et 08:40 ; T4-MA-STORNO
//  n'était que le DERNIER SERVI (10:41), pas un porteur.
//
//  CE N'EST PAS UNE ÉTIQUETTE. La consigne du bloc, juste au-dessus de la
//  liste, ordonne « Bei Nichtrückgabe direkt den Träger anschreiben », et le
//  nom affiché est exactement celui que `MaterialVerfolgung.jsx` résout en
//  contact (`maByName`) pour armer WhatsApp / e-mail. On écrivait donc à qui
//  avait rendu pendant que celui qui détenait n'était pas nommé — et, comme
//  T4-MA-STORNO n'a ni téléphone ni e-mail, l'écran répondait « 📵 Keine
//  Kontaktdaten hinterlegt » en CACHANT un porteur joignable d'un clic.
//
//  CAUSE, famille (ii) — UNE VALEUR QUE PERSONNE NE LIT. `letzterEmpfaenger`
//  filtrait `typ !== "rueckgabe"` : aucun retour ne pouvait, par construction,
//  lui faire changer d'avis. Il ne lisait ni `storniert` ni `fehlgeschlagen`,
//  les deux exclusions que le module écrit partout ailleurs. `einheitNr` était
//  écrit sur le mouvement et jamais lu. Cinquième lecteur du même fait métier,
//  seul à ignorer ce qui est rentré.
//
//  SOURCE DU SOLL — jamais l'implémentation mesurée :
//    · ANFORDERUNGEN-WORTLAUT l. 137 : « il doit pouvoir suivre tt ces
//      materiel en temps reel » — qui détient quoi MAINTENANT, pas qui a été
//      servi en dernier ;
//    · la convention déjà établie du module (n°264 puis n°265) : `traegerAnteile`
//      est L'AUTORITÉ de « qui porte quoi sur une position », déjà lue par
//      l'aperçu `echtzeitUebersicht` et par la relance « Rückgabe fällig » ;
//    · les nombres LUS À L'ÉCRAN le 20.08 (6 dehors sur T12-C, `6 · Alex
//      Nguefack` à l'aperçu, unité 3 rentrée à 10:45) ;
//    · l'invariant IDENTITY : un même homme garde une même vérité d'un module
//      à l'autre — celui que la ligne nomme doit être celui que « Noch bei
//      mir » charge, et celui que la cloche relance ;
//    · l'invariant MATERIAL : parts nommées + reste anonyme = ce que la ligne
//      affiche elle-même — ni une pièce inventée, ni une pièce oubliée ;
//    · l'invariant SINGLE_SOURCE : un fait critique a UNE autorité, et ses
//      lecteurs la lisent. `letzterEmpfaenger` disparaît plutôt que de rester
//      sous la main d'un cinquième.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { materialRepository, MATERIAL_KEY } from "../repository.js";
import {
  positionsTraeger, traegerAnteile, offeneRueckgaben, materialVorschlaege,
  meinMaterial, echtzeitUebersicht,
} from "../logic.js";
import { rueckgabeFaelligNotifikationen } from "../../notifications/ereignisse.js";
import { notificationsRepository, _resetDemo as resetNotifications } from "../../notifications/repository.js";

const A = "a-kegel";
const ART = { id: A, name: "P-TEST40-Kegel", bestand: 10, mindest: 2, standort: "Lager", kategorie: "absperrung" };
const BAU = "T12-C";
const ALEX = "Alex Nguefack";
const ID_ALEX = "alex-nguefack";
const STORNO = "T4-MA-STORNO";
const ID_STORNO = "t4-ma-storno";
const LAGER = "Geschäftsführung"; // l'opérateur du comptoir : il n'a jamais rien porté

/** La Baustelle telle qu'elle était au plan : dernier jour le 16.08.26, donc
 *  ÜBERFÄLLIG le 20.08 — c'est ce fait qui arme le Vorschlag « zurückholen ». */
const WEEKS = [{ tag: "10.08-16.08", monday: "2026-08-10", blocks: [{ titles: [BAU], days: [
  { uhrzeit: "07:00-15:00" }, {}, {}, {}, {}, {}, { uhrzeit: "07:00-15:00" }] }] }];
const JETZT = new Date("2026-08-20T11:53:00Z");

/** LES SIX PIÈCES D'ALEX — les trois sorties réellement jouées à l'écran. */
const ALEX_1 = { id: "a1", artikelId: A, typ: "ausgabe", menge: 2, baustelle: BAU,
  empfaenger: ALEX, empfaengerId: ID_ALEX, ts: "2026-08-20T07:45:00Z" };
const ALEX_2 = { id: "a2", artikelId: A, typ: "ausgabe", menge: 2, baustelle: BAU,
  empfaenger: ALEX, empfaengerId: ID_ALEX, ts: "2026-08-20T08:24:00Z" };
const ALEX_3 = { id: "a3", artikelId: A, typ: "ausgabe", menge: 2, baustelle: BAU,
  empfaenger: ALEX, empfaengerId: ID_ALEX, ts: "2026-08-20T08:40:00Z" };
/** L'UNITÉ 3 DE T4-MA-STORNO — servie en DERNIER (10:41), rendue à 10:45. */
const STORNO_AUS = { id: "s1", artikelId: A, typ: "ausgabe", menge: 1, baustelle: BAU,
  einheitNr: 3, empfaenger: STORNO, empfaengerId: ID_STORNO, ts: "2026-08-20T10:41:00Z" };
const STORNO_RUECK = { id: "s2", artikelId: A, typ: "rueckgabe", menge: 1, baustelle: BAU,
  einheitNr: 3, wer: LAGER, zustand: "einsatzbereit", ts: "2026-08-20T10:45:00Z" };

/** L'ÉTAT EXACT DE L'ÉCRAN LE 20.08 À 11:53. */
const PROD = [ALEX_1, ALEX_2, ALEX_3, STORNO_AUS, STORNO_RUECK];

const position = (bewegungen, weeks = WEEKS) =>
  offeneRueckgaben([ART], bewegungen, weeks, JETZT, []).find((o) => o.baustelle === BAU);
/** Ce que la ligne de `RÜCKGABEN OFFEN` demande au module, avec SON propre
 *  plafond : `o.menge`, le nombre que cette ligne affiche elle-même. */
const chip = (bewegungen, weeks = WEEKS) => {
  const o = position(bewegungen, weeks);
  return positionsTraeger(bewegungen, { artikelId: A, baustelle: BAU, menge: o ? o.menge : 0 });
};

// ============================================================
//  UNIT — la règle du module par sa surface exportée
// ============================================================
describe("n294 UNIT — la ligne nomme QUI PORTE, pas qui a été servi en dernier", () => {
  it("① L'ÉTAT DE PRODUCTION — la ligne nomme Alex Nguefack, jamais T4-MA-STORNO", () => {
    const { traeger, ohneTraeger } = chip(PROD);
    expect(traeger.map((t) => t.name),
      "l'écran écrivait « zuletzt bei T4-MA-STORNO » — il avait rendu à 10:45").toEqual([ALEX]);
    expect(traeger[0].menge, "les six pièces dehors sont les siennes").toBe(6);
    expect(ohneTraeger, "personne d'anonyme sur cette position").toBe(0);
  });

  it("② MATERIAL — parts nommées + reste anonyme = ce que la ligne affiche", () => {
    const o = position(PROD);
    const { traeger, ohneTraeger } = chip(PROD);
    expect(o.menge, "6 draußen, comme à l'écran").toBe(6);
    expect(traeger.reduce((s, t) => s + t.menge, 0) + ohneTraeger,
      "ni une pièce inventée, ni une pièce oubliée").toBe(o.menge);
  });

  it("③ UN RETOUR CHANGE L'AVIS DE LA LIGNE — c'est tout le défaut", () => {
    // AVANT le retour de 10:45, T4-MA-STORNO PORTAIT vraiment sa pièce : la
    // ligne devait le nommer. Après, non. `letzterEmpfaenger` disait le même
    // nom dans les deux états — il ne regardait jamais les `rueckgabe`.
    const avant = positionsTraeger([ALEX_1, ALEX_2, ALEX_3, STORNO_AUS],
      { artikelId: A, baustelle: BAU, menge: 7 });
    expect(avant.traeger.map((t) => [t.name, t.menge]),
      "le dernier servi d'abord, et il porte 1").toEqual([[STORNO, 1], [ALEX, 6]]);
    expect(chip(PROD).traeger.map((t) => t.name),
      "après le retour il disparaît — le même appel, un autre fait").toEqual([ALEX]);
  });

  it("④ le retour est booké par le LAGER, et décharge quand même le porteur", () => {
    // `wer` = l'opérateur du comptoir, qui n'a jamais rien porté. C'est
    // l'`einheitNr` du mouvement qui dit chez qui la pièce était (n°293).
    expect(STORNO_RUECK.wer, "la reprise porte le nom de l'opérateur").toBe(LAGER);
    const noms = chip(PROD).traeger.map((t) => t.name);
    expect(noms, "l'opérateur n'apparaît pas comme porteur").not.toContain(LAGER);
    expect(noms, "et le vrai porteur est déchargé").not.toContain(STORNO);
  });

  it("⑤ DEUX PORTEURS — deux noms, chacun SA part, du dernier servi au premier", () => {
    const { traeger, ohneTraeger } = positionsTraeger([ALEX_1, ALEX_2, ALEX_3, STORNO_AUS],
      { artikelId: A, baustelle: BAU, menge: 7 });
    expect(traeger.map((t) => [t.name, t.menge])).toEqual([[STORNO, 1], [ALEX, 6]]);
    expect(ohneTraeger).toBe(0);
  });

  it("⑥ un mouvement STORNIERT n'est chez personne — l'exclusion que l'ancien ignorait", () => {
    const annule = { id: "x1", artikelId: A, typ: "ausgabe", menge: 3, baustelle: BAU,
      empfaenger: STORNO, empfaengerId: ID_STORNO, storniert: true, ts: "2026-08-20T11:00:00Z" };
    expect(positionsTraeger([...PROD, annule], { artikelId: A, baustelle: BAU, menge: 6 })
      .traeger.map((t) => t.name),
    "le plus récent, mais annulé : il ne porte rien").toEqual([ALEX]);
  });

  it("⑦ un mouvement FEHLGESCHLAGEN n'est chez personne non plus", () => {
    const rate = { id: "x2", artikelId: A, typ: "ausgabe", menge: 3, baustelle: BAU,
      empfaenger: STORNO, empfaengerId: ID_STORNO, fehlgeschlagen: true, ts: "2026-08-20T11:10:00Z" };
    expect(positionsTraeger([...PROD, rate], { artikelId: A, baustelle: BAU, menge: 6 })
      .traeger.map((t) => t.name)).toEqual([ALEX]);
  });

  it("⑧ une sortie SANS destinataire tombe dans `ohneTraeger` — on ne devine personne", () => {
    const anonym = { id: "x3", artikelId: A, typ: "ausgabe", menge: 2, baustelle: BAU,
      ts: "2026-08-20T11:20:00Z" };
    const { traeger, ohneTraeger } = positionsTraeger([...PROD, anonym],
      { artikelId: A, baustelle: BAU, menge: 8 });
    expect(traeger.map((t) => [t.name, t.menge])).toEqual([[ALEX, 6]]);
    expect(ohneTraeger, "2 pièces dehors que personne ne réclame — l'écran le DIT").toBe(2);
  });

  it("⑨ l'id du destinataire voyage avec le nom — l'écran joint sans passer par le nom", () => {
    expect(chip(PROD).traeger[0].empfaengerId).toBe(ID_ALEX);
    const sansId = { ...ALEX_3, id: "a3b", empfaengerId: undefined };
    expect(positionsTraeger([ALEX_1, ALEX_2, sansId], { artikelId: A, baustelle: BAU, menge: 6 })
      .traeger[0].empfaengerId, "remise ancienne sans id : `null`, jamais une invention").toBe(null);
  });

  it("⑩ CONTRE-ÉPREUVE — tout est rentré : plus aucun nom, et plus rien à réclamer", () => {
    const alles = { id: "r-all", artikelId: A, typ: "rueckgabe", menge: 6, baustelle: BAU,
      wer: ALEX, zustand: "einsatzbereit", ts: "2026-08-20T12:00:00Z" };
    expect(position([...PROD, alles]), "la position quitte RÜCKGABEN OFFEN").toBeUndefined();
    expect(positionsTraeger([...PROD, alles], { artikelId: A, baustelle: BAU, menge: 0 })
      .traeger, "et personne n'est nommé").toEqual([]);
  });

  it("⑪ LE VORSCHLAG « zurückholen » nomme les porteurs, et son `empfaenger` en est un", () => {
    const v = materialVorschlaege([ART], PROD, WEEKS, { now: JETZT })
      .find((x) => x.typ === "rueckgabe_faellig");
    expect(v, "T12-C est terminée au plan : la position est überfällig").toBeTruthy();
    expect(v.traeger.map((t) => [t.name, t.menge])).toEqual([[ALEX, 6]]);
    expect(v.ohneTraeger).toBe(0);
    expect(v.empfaenger, "le nom écrit au journal de décision est un VRAI porteur").toBe(ALEX);
    expect(v.empfaenger, "et plus celui qui a rendu").not.toBe(STORNO);
  });

  it("⑫ MATERIAL sur le Vorschlag — la somme nommée vaut le dû, Prüfung déduite", () => {
    const v = materialVorschlaege([ART], PROD, WEEKS, { now: JETZT })
      .find((x) => x.typ === "rueckgabe_faellig");
    expect(v.traeger.reduce((s, t) => s + t.menge, 0) + v.ohneTraeger).toBe(v.menge);
    expect(v.menge).toBe(6);
  });

  // ------------------------------------------------------------------
  //  LE TÉMOIN DU DÉFAUT. `letzterEmpfaenger` a été SUPPRIMÉ — il ne reste
  //  donc rien dans le module qui puisse redevenir rouge. Sa règle est
  //  réécrite ici À L'IDENTIQUE (filtre `typ !== "rueckgabe"`, plus récent
  //  d'abord), sur les mouvements du 20.08, pour PINCER ce que l'écran
  //  répondait : c'est le seul moyen de garder la faute mesurable après la
  //  disparition de son porteur. Si un jour quelqu'un réintroduit ce
  //  raccourci, ce test dira exactement quel nom il fait revenir.
  // ------------------------------------------------------------------
  it("⑬ TÉMOIN — l'ancienne règle nommait bien T4-MA-STORNO sur ces mêmes données", () => {
    const alteRegel = (bewegungen, artikelId, baustelle) => {
      const ziel = String(baustelle || "").trim() || "—";
      const b = bewegungen
        .filter((x) => x && x.artikelId === artikelId && x.typ !== "rueckgabe"
          && (String(x.baustelle || "").trim() || "—") === ziel && x.ts)
        .sort((a, z) => String(z.ts).localeCompare(String(a.ts)))[0];
      return b ? (String(b.empfaenger || "").trim() || String(b.wer || "").trim() || "") : "";
    };
    expect(alteRegel(PROD, A, BAU),
      "c'est le nom lu à l'écran le 20.08 à 11:53, et il avait tout rendu").toBe(STORNO);
    expect(chip(PROD).traeger.map((t) => t.name),
      "la règle d'aujourd'hui, sur les mêmes mouvements").toEqual([ALEX]);
  });

  it("⑭ SINGLE_SOURCE — la ligne et l'autorité `traegerAnteile` ne peuvent plus diverger", () => {
    const soll = traegerAnteile(PROD, { artikelId: A, baustelle: BAU, menge: 6 });
    const gelesen = positionsTraeger(PROD, { artikelId: A, baustelle: BAU, menge: 6 });
    expect(gelesen.traeger.map((t) => [t.name, t.menge]),
      "un seul calcul, deux surfaces").toEqual(soll.anteile.map((t) => [t.name, t.menge]));
    expect(gelesen.ohneTraeger).toBe(soll.rest);
  });
});

// ============================================================
//  KETTE — les VRAIS modules voisins, dans les deux sens
//    AMONT : le magasin (repository) écrit les remises et la reprise
//            → la ligne de RÜCKGABEN OFFEN nomme le bon homme
//    AVAL  : la ligne → l'aperçu du suivi, « Noch bei mir » du Mitarbeiter,
//            et la cloche du module notifications — tous le même nom
// ============================================================
describe("n294 KETTE — magasin → ligne → aperçu, carte du MA et cloche", () => {
  beforeEach(() => {
    for (const k of Object.keys(MEM)) delete MEM[k];
    setDemo(true);
    resetNotifications();
    MEM[MATERIAL_KEY] = { inventar: [{ ...ART }], bewegungen: [], rueckgaben: [],
      vorschlagEntscheidungen: {}, audit: [] };
  });

  /** La séquence de production, jouée par la VRAIE porte du magasin.
   *  Le magasin horodate lui-même : deux `bewegungBuchen` du même tour
   *  d'événements peuvent partager un `ts` et rendre « le dernier servi »
   *  indécidable (leçon du n°265). Deux gestes humains sont séparés. */
  const alsGespielt = async () => {
    await materialRepository.bewegungBuchen({ artikelId: A, typ: "ausgabe", baustelle: BAU,
      menge: 6, wer: "Kampagne", empfaenger: ALEX, empfaengerId: ID_ALEX, empfaengerGeplant: true,
      zustand: "einsatzbereit", notiz: "P-n294 Traeger" });
    await new Promise((f) => setTimeout(f, 5));
    await materialRepository.bewegungBuchen({ artikelId: A, typ: "ausgabe", baustelle: BAU,
      menge: 1, einheitNr: 3, wer: "Kampagne", empfaenger: STORNO, empfaengerId: ID_STORNO,
      empfaengerGeplant: false, abweichungGrund: "P-n294 letzter Bedienter",
      zustand: "einsatzbereit" });
    return materialRepository.uebersicht();
  };

  /** La reprise au comptoir : c'est le LAGER qui écrit, pas le porteur. */
  const rueckgabeAmTresen = async () => {
    await new Promise((f) => setTimeout(f, 5));
    await materialRepository.bewegungBuchen({ artikelId: A, typ: "rueckgabe", baustelle: BAU,
      menge: 1, einheitNr: 3, wer: LAGER, zustand: "einsatzbereit", notiz: "P-n294 Ruecknahme" });
    return materialRepository.uebersicht();
  };

  it("⑮ AMONT — ce que le magasin a écrit à deux noms, la ligne le rend à deux", async () => {
    const u = await alsGespielt();
    const o = offeneRueckgaben(u.inventar, u.bewegungen, WEEKS, JETZT, u.rueckgaben)
      .find((x) => x.baustelle === BAU);
    expect(o.menge, "7 pièces dehors").toBe(7);
    expect(positionsTraeger(u.bewegungen, { artikelId: A, baustelle: BAU, menge: o.menge })
      .traeger.map((t) => [t.name, t.menge])).toEqual([[STORNO, 1], [ALEX, 6]]);
  });

  it("⑯ AMONT — la reprise passée par la VRAIE porte retire le nom de la ligne", async () => {
    await alsGespielt();
    const u = await rueckgabeAmTresen();
    const o = offeneRueckgaben(u.inventar, u.bewegungen, WEEKS, JETZT, u.rueckgaben)
      .find((x) => x.baustelle === BAU);
    expect(o.menge, "6 dehors, comme à l'écran").toBe(6);
    const noms = positionsTraeger(u.bewegungen, { artikelId: A, baustelle: BAU, menge: o.menge })
      .traeger.map((t) => t.name);
    expect(noms, "l'écran écrivait encore son nom après ce geste-là").toEqual([ALEX]);
  });

  it("⑰ AVAL / IDENTITY — la ligne et « Noch bei mir » chargent le même homme du même nombre", async () => {
    await alsGespielt();
    const u = await rueckgabeAmTresen();
    const { traeger } = positionsTraeger(u.bewegungen, { artikelId: A, baustelle: BAU, menge: 6 });
    const meinAlex = meinMaterial(u.inventar, u.bewegungen, ALEX).find((m) => m.artikelId === A);
    expect(traeger[0].menge, "« Noch bei mir » d'Alex dit " + meinAlex.menge).toBe(meinAlex.menge);
    expect(meinMaterial(u.inventar, u.bewegungen, STORNO),
      "et la carte de celui qui a rendu est vide — les deux modules d'accord").toEqual([]);
  });

  it("⑱ AVAL / SINGLE_SOURCE — l'aperçu du suivi et la ligne nomment les mêmes gens", async () => {
    await alsGespielt();
    const u = await rueckgabeAmTresen();
    const zeilen = echtzeitUebersicht({ inventar: u.inventar, bewegungen: u.bewegungen, weeks: WEEKS })
      .filter((r) => r.material === ART.name && r.status === "zugewiesen");
    const { traeger } = positionsTraeger(u.bewegungen, { artikelId: A, baustelle: BAU, menge: 6 });
    expect(zeilen.map((r) => [r.empfaenger, r.menge]),
      "l'aperçu disait déjà « 6 · Alex Nguefack » quand la ligne disait T4-MA-STORNO")
      .toEqual(traeger.map((t) => [t.name, t.menge]));
  });

  it("⑲ AVAL — la cloche relance CELUI QUE LA LIGNE NOMME, et personne d'autre", async () => {
    await alsGespielt();
    const u = await rueckgabeAmTresen();
    const offen = offeneRueckgaben(u.inventar, u.bewegungen, WEEKS, JETZT, u.rueckgaben);
    const traegerVon = (o) => traegerAnteile(u.bewegungen,
      { artikelId: o.artikelId, baustelle: o.baustelle, menge: o.menge })
      .anteile.map((t) => ({ id: t.bewegung && t.bewegung.empfaengerId, name: t.name, menge: t.menge }));
    await notificationsRepository.sendeAlle(rueckgabeFaelligNotifikationen(offen, traegerVon));
    const { traeger } = positionsTraeger(u.bewegungen, { artikelId: A, baustelle: BAU, menge: 6 });
    const seine = (await notificationsRepository.list({ art: "ma", id: ID_ALEX }))
      .filter((n) => n.typ === "material_rueckgabe_faellig");
    expect(seine.length, "le porteur que la ligne écrit est celui que la cloche relance").toBe(1);
    expect(seine[0].text).toContain("· " + traeger[0].menge + " ·");
    expect((await notificationsRepository.list({ art: "ma", id: ID_STORNO }))
      .filter((n) => n.typ === "material_rueckgabe_faellig").length,
    "et celui qui a rendu ne reçoit rien : la ligne et la cloche ne se contredisent plus").toBe(0);
  });

  it("⑳ AVAL — le Vorschlag construit sur les mouvements du VRAI magasin nomme Alex", async () => {
    await alsGespielt();
    const u = await rueckgabeAmTresen();
    const v = materialVorschlaege(u.inventar, u.bewegungen, WEEKS, { now: JETZT })
      .find((x) => x.typ === "rueckgabe_faellig");
    expect(v.traeger.map((t) => [t.name, t.menge])).toEqual([[ALEX, 6]]);
    expect(v.empfaenger).toBe(ALEX);
  });

  it("㉑ DIFFÉRENTIEL PAR LA VRAIE PORTE — Alex rend tout : plus un nom, et MATERIAL est fermé", async () => {
    await alsGespielt();
    await rueckgabeAmTresen();
    await new Promise((f) => setTimeout(f, 5));
    await materialRepository.bewegungBuchen({ artikelId: A, typ: "rueckgabe", baustelle: BAU,
      menge: 6, wer: ALEX, zustand: "einsatzbereit", notiz: "P-n294 Gegenprobe" });
    const u = await materialRepository.uebersicht();
    expect(offeneRueckgaben(u.inventar, u.bewegungen, WEEKS, JETZT, u.rueckgaben)
      .find((x) => x.baustelle === BAU), "la position quitte la liste").toBeUndefined();
    expect(positionsTraeger(u.bewegungen, { artikelId: A, baustelle: BAU, menge: 0 }).traeger)
      .toEqual([]);
    expect(meinMaterial(u.inventar, u.bewegungen, ALEX), "sa carte est vide").toEqual([]);
  });
});
