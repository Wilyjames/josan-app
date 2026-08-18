// ============================================================
//  n°243 — LA SCHICHT NON CONFIRMÉE DISPARAISSAIT EN SILENCE
//
//  Bloc 17 : « Une Tank-Anfrage ne peut être créée que pour une Schicht
//  CONFIRMÉE. » — et TEST 56 : « l'application bloque, DIT POURQUOI, RAMÈNE
//  À L'ÉTAPE MANQUANTE, et [on vérifie] quelles Schichten sont proposées ou
//  volontairement exclues (Storniert, Ausfall). »
//
//  Mesuré à l'écran le 18.08 sur `T14-MA-C`, dont le plan affiche UNE Schicht
//  — So 23.08.26, T18-BAU-NACH-KRANK, 09:00-17:00, « NICHT BESTÄTIGT · offen »,
//  ni stornierte ni Ausfall. L'étape ① de la Tank-Anfrage répondait :
//
//      « Keine anstehende Schicht gefunden — wähle Besonderheit und
//        beschreibe die Fahrt.
//        Angezeigt werden Schichten der letzten 3 Wochen und alle kommenden
//        — außer Storniert und Ausfallschicht … »
//
//  Trois défauts dans une seule phrase : la Schicht n'est PAS montrée ; le
//  motif donné est FAUX (elle n'est ni stornierte ni Ausfall) ; et la seule
//  issue proposée est la Besonderheit — la porte qui se passe justement de
//  confirmation. Le refus du Bloc 17 devenait une invitation à le contourner.
//
//  CAUSE : `useMeineSchichten` filtrait sur `!e.wirk.fuel`. Or woche.js
//  (l. 306) remplace `wirk` par NICHT_BESTAETIGT — donc `fuel:false` — quand
//  la confirmation manque. Le même faux répond à deux questions distinctes.
//  Toute la machinerie du Bloc 17 en aval (puce « ⛔ nicht bestätigt »,
//  blocage au clic, blocage à l'envoi, bouton « Zur Bestätigung ») ne pouvait
//  donc JAMAIS s'exécuter : la Schicht n'arrivait pas jusqu'à elle.
//
//  FAMILLE (iii) — LE DÉCLENCHEUR MANQUANT. La règle est écrite, juste, et
//  personne ne l'appelle au moment où le fait arrive.
//
//  DEUX ÉTAGES :
//    UNIT  — `schichtWaehlbar`, la règle propre du module par sa surface
//            exportée : ce qui n'ouvre aucun droit sort, ce qui attend une
//            confirmation reste.
//    KETTE — les VRAIS modules voisins, dans les deux sens :
//            AMONT  planung (plan réel) + bestaetigung (state:conf/conf2, la
//                   porte `setBestaetigungsTor`) + lib/woche `weekEinsaetze`
//                   → la sélection du Kraftstoff ;
//            AVAL   la sélection → `kraftstoffRepository.einreichen` : ce que
//                   le blocage empêche d'atteindre le magasin, et ce qu'une
//                   confirmation réelle y fait entrer.
//
//  Les valeurs attendues viennent du Wortlaut (Bloc 17), du plan joué en
//  production et des statuts de `lib/lohn.js` — jamais de l'implémentation.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { weekEinsaetze, setBestaetigungsTor, emptyBlock } from "../../../lib/woche.js";
import { planungRepository } from "../../../data/repositories/planung.js";
import { bestaetigungRepository, CONF_KEY, CONF2_KEY } from "../../bestaetigung/repository.js";
import { schichtWaehlbar } from "../logic.js";
import { kraftstoffRepository } from "../repository.js";

const TAG = "17.08-23.08.26";
const MONDAY = "2026-08-17";
const MA = "T14-MA-C";
// Les quatre jours de la semaine jouée, un statut chacun. Le Sonntag (index 6)
// porte le cas du TEST 56 : Schicht normale, NON confirmée.
const MI = 2, DO = 3, FR = 4, SO = 6;

/** La semaine RÉELLE, dans la forme dépliée que `planungRepository` écrit. */
function woche() {
  const b = emptyBlock();
  b.titles = Array(7).fill("");
  b.titles[MI] = "P-N243-BAU";
  b.titles[DO] = "P-N243-BAU";
  b.titles[FR] = "P-N243-BAU";
  b.titles[SO] = "P-N243-BAU";
  b.addr = "Bahnhofstr. 5, 67346 Speyer";
  for (const d of [MI, DO, FR, SO]) b.days[d].uhrzeit = "09:00-17:00";
  // Wortlaut §508/509 : ces deux-là ne déclenchent aucun frais de route.
  b.days[MI].status = "Storniert";
  b.days[FR].status = "Ausfallschicht bezahlt";
  b.pers = [{ perDay: Array(7).fill(null).map(() => ({ funktion: "SI", gemeldet: "", abgerechnet: "" })) }];
  for (const d of [MI, DO, FR, SO]) b.pers[0].perDay[d].gemeldet = MA;
  return { tag: TAG, monday: MONDAY, blocks: [b] };
}

const einsaetzeMitTor = async () => {
  // La porte se charge par le VRAI chemin : bestaetigungRepository.list()
  // appelle setBestaetigungsTor — un seul point de passage (repository l. 101).
  await bestaetigungRepository.list(TAG);
  return weekEinsaetze(await planungRepository.readWeek(TAG));
};

const vonMa = (E) => E.filter((e) => e.name === MA);
const amTag = (E, d) => vonMa(E).find((e) => e.tag === d);

beforeEach(async () => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  setBestaetigungsTor(null);
  await planungRepository.writeWeek(TAG, woche());
  MEM[CONF_KEY] = {};
  MEM[CONF2_KEY] = {};
});

// ------------------------------------------------------------
//  UNIT — la règle propre du module, par sa surface exportée
// ------------------------------------------------------------
describe("n°243 · UNIT — schichtWaehlbar sépare « aucun droit » de « pas encore confirmée »", () => {
  it("① une Schicht qui ouvre des frais de route est proposée", () => {
    expect(schichtWaehlbar({ wirk: { fuel: true }, unbestaetigt: false })).toBe(true);
  });

  it("② Storniert / Ausfall : aucun droit, aucune promesse en attente → EXCLUE", () => {
    // C'est le cas §508/509 : `unbestaetigt` n'est pas posé, la Schicht sort.
    expect(schichtWaehlbar({ wirk: { fuel: false }, unbestaetigt: false })).toBe(false);
  });

  it("③ NON CONFIRMÉE : fuel est faux AUSSI — mais elle doit être MONTRÉE", () => {
    // Le cœur du défaut : avant, ce cas et le précédent étaient indiscernables.
    expect(schichtWaehlbar({ wirk: { fuel: false }, unbestaetigt: true })).toBe(true);
  });

  it("④ un Einsatz sans wirk ne se devine pas — il sort", () => {
    expect(schichtWaehlbar(null)).toBe(false);
    expect(schichtWaehlbar({})).toBe(false);
  });
});

// ------------------------------------------------------------
//  KETTE — AMONT : plan réel + porte de confirmation réelle
// ------------------------------------------------------------
describe("n°243 · KETTE amont — planung + bestaetigung → la sélection du Kraftstoff", () => {
  it("⑤ le plan réel produit bien les quatre Schichten du Mitarbeiter", async () => {
    const E = await einsaetzeMitTor();
    expect(vonMa(E).map((e) => e.tag).sort()).toEqual([MI, DO, FR, SO]);
  });

  it("⑥ AUCUNE confirmation : les deux Schichten normales portent unbestaetigt", async () => {
    const E = await einsaetzeMitTor();
    // La porte n'exige la promesse que de ce qui compterait autrement.
    expect(amTag(E, DO).unbestaetigt).toBe(true);
    expect(amTag(E, SO).unbestaetigt).toBe(true);
    expect(amTag(E, MI).unbestaetigt).toBeUndefined();   // Storniert
    expect(amTag(E, FR).unbestaetigt).toBeUndefined();   // Ausfall bezahlt
  });

  it("⑦ LE DÉFAUT — sur le seul wirk.fuel, la liste du MA est VIDE", async () => {
    const E = await einsaetzeMitTor();
    // L'ancien filtre, tel qu'il était écrit. Quatre Schichten au plan, zéro
    // à l'écran, et « Keine anstehende Schicht gefunden » pour tout motif.
    expect(vonMa(E).filter((e) => e.wirk.fuel)).toHaveLength(0);
  });

  it("⑧ LA RÈGLE — les deux normales sont proposées, Storniert et Ausfall NON", async () => {
    const E = await einsaetzeMitTor();
    const waehlbar = vonMa(E).filter(schichtWaehlbar);
    expect(waehlbar.map((e) => e.tag).sort()).toEqual([DO, SO]);
    // L'exclusion volontaire tient : elle n'est pas un effet de bord du fix.
    expect(waehlbar.some((e) => e.tag === MI)).toBe(false);
    expect(waehlbar.some((e) => e.tag === FR)).toBe(false);
  });

  it("⑨ une fois la Schicht CONFIRMÉE, elle passe de « bloquée » à « ouverte »", async () => {
    const avant = amTag(await einsaetzeMitTor(), SO);
    expect(avant.wirk.fuel).toBe(false);
    expect(schichtWaehlbar(avant)).toBe(true);           // montrée, mais bloquée

    // Le VRAI geste du Mitarbeiter, par le vrai repository.
    const e = amTag(await einsaetzeMitTor(), SO);
    await bestaetigungRepository.antwort({
      tag: TAG, name: MA, schichtKey: `b${e.block}:t${e.tag}:p${e.pi}`,
      status: "bestaetigt", snap: null, quelle: "app",
    });

    const apres = amTag(await einsaetzeMitTor(), SO);
    expect(apres.unbestaetigt).toBeUndefined();
    expect(apres.wirk.fuel).toBe(true);                  // la demande est ouverte
    expect(schichtWaehlbar(apres)).toBe(true);
  });

  it("⑩ un REFUS n'ouvre pas la demande — mais la Schicht reste visible", async () => {
    const e = amTag(await einsaetzeMitTor(), SO);
    await bestaetigungRepository.antwort({
      tag: TAG, name: MA, schichtKey: `b${e.block}:t${e.tag}:p${e.pi}`,
      status: "abgelehnt", grund: "P-n243 — kann nicht", quelle: "app",
    });
    const apres = amTag(await einsaetzeMitTor(), SO);
    expect(apres.wirk.fuel).toBe(false);
    // Wortlaut : « il gilt immer die ZULETZT getroffene Entscheidung » — le MA
    // peut revenir sur son refus. La faire disparaître le lui interdirait.
    expect(schichtWaehlbar(apres)).toBe(true);
  });
});

// ------------------------------------------------------------
//  KETTE — AVAL : la sélection → le magasin des demandes
// ------------------------------------------------------------
describe("n°243 · KETTE aval — la sélection → kraftstoffRepository.einreichen", () => {
  /** Ce que fait l'écran : il n'envoie QUE ce que le Bloc 17 laisse passer. */
  const alsAnfrage = (e) => ({
    maId: "ma-t14-c", name: MA, schichtId: e.id,
    baustellen: [{ schichtId: e.id, baustelle: e.baustelle, primaer: true }],
    betragVorschlag: 8.62,
  });

  it("⑪ la Schicht CONFIRMÉE arrive jusqu'au magasin, avec son id", async () => {
    const e0 = amTag(await einsaetzeMitTor(), SO);
    await bestaetigungRepository.antwort({
      tag: TAG, name: MA, schichtKey: `b${e0.block}:t${e0.tag}:p${e0.pi}`,
      status: "bestaetigt", snap: null, quelle: "app",
    });
    const e = amTag(await einsaetzeMitTor(), SO);
    expect(e.wirk.fuel).toBe(true);

    const neu = await kraftstoffRepository.einreichen(alsAnfrage(e));
    expect(neu.status).toBe("eingereicht");
    expect(neu.schichtId).toBe(e.id);

    const uebersicht = await kraftstoffRepository.uebersicht("ma-t14-c");
    expect(uebersicht.anfragen).toHaveLength(1);
    expect(uebersicht.anfragen[0].schichtId).toBe(e.id);
  });

  it("⑫ la NON CONFIRMÉE est proposée à l'écran et n'entre PAS dans le magasin", async () => {
    const e = amTag(await einsaetzeMitTor(), SO);
    // Elle est bien dans la liste — c'est tout l'objet du correctif …
    expect(schichtWaehlbar(e)).toBe(true);
    // … et c'est bien elle que le Bloc 17 refuse d'envoyer.
    expect(e.unbestaetigt).toBe(true);

    const uebersicht = await kraftstoffRepository.uebersicht("ma-t14-c");
    expect(uebersicht.anfragen).toHaveLength(0);
  });

  it("⑬ Storniert et Ausfall ne sont même pas proposés — rien à bloquer", async () => {
    const E = await einsaetzeMitTor();
    for (const d of [MI, FR]) {
      const e = amTag(E, d);
      expect(schichtWaehlbar(e)).toBe(false);
      expect(e.wirk.fuel).toBe(false);
    }
    const uebersicht = await kraftstoffRepository.uebersicht("ma-t14-c");
    expect(uebersicht.anfragen).toHaveLength(0);
  });

  it("⑭ le chemin vers l'étape manquante porte une ADRESSE, pas seulement un id", async () => {
    // « ramène à l'étape manquante » : le bouton doit savoir OÙ aller — la
    // semaine et le bloc du plan. Sans eux, il ne peut que « revenir ».
    const e = amTag(await einsaetzeMitTor(), SO);
    expect(e.weekTag).toBe(TAG);
    expect(e.block).toBe(0);
    expect(e.tag).toBe(SO);
  });
});
