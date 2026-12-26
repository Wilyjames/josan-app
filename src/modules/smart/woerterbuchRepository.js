// ============================================================
//  SMART v2 · LOT H · 07.10.2026 — LE MAGASIN DU WÖRTERBUCH DE LA MAISON.
//  (Concept V2 §3.4 et §9.4 ; clause 384 réponse 9 ; clause 392 : la migration
//   20261007050000_woerterbuch_der_maison_nur_administrator.sql pose la porte
//   SQL : seul l'Administrator écrit, tous lisent.)
//
//  UNE SEULE CLÉ, UNE SEULE FILE. La liste vit dans app_state sous
//  « state:woerterbuch », lue par `sGet` et écrite par `sSet` comme les autres
//  magasins de la maison ; chaque écriture passe par `seriellesRepository`
//  (une file par clé, tous les écrivains, mémoire « une file par clé »).
//
//  LA RÈGLE VIT DANS `lib/smart/woerterbuch.js`, pas ici : ce fichier LIT la
//  liste, applique la fonction pure, et ÉCRIT ce qu'elle rend. Un refus de la
//  règle ({ refus }) est rendu tel quel, rien n'est écrit.
//
//  LE DROIT EST JUGÉ ICI, AVANT D'ÉCRIRE, ET PAS SEULEMENT PAR LA BASE.
//  07.10.2026, gate-sweep de la bascule (huit rouges sur ce fichier : W1, P1,
//  G1, N1) : la porte écrivait sans vérifier le rôle, sans ligne au Verlauf,
//  recevait un motif sans l'exiger et décidait sans prévenir personne. La
//  porte SQL refusait bien un non-Administrator, mais un refus qui ne vient
//  que du serveur arrive après le geste, sans trace et sans mot pour l'écran.
//  La règle des droits, tranchée avec la migration : SEUL L'ADMINISTRATOR
//  ÉCRIT (`woerterbuchDarf`, plus bas), proposer compris, parce que proposer est une
//  écriture dans la même clé et que la porte SQL n'en admet pas d'autre.
//  L'en-tête d'avant disait « tous peuvent proposer » : c'était faux, et
//  l'écran le disait aussi ; les deux sont alignés sur la base.
//
//  CHAQUE GESTE LAISSE SA LIGNE AU VERLAUF (règle n°158), UN REFUS DE DROIT
//  AUSSI (`zugriffVerweigert`, dé-doublonné à la minute). Une ablehnung exige
//  son motif à la porte même, pas seulement dans la règle. Une décision
//  prévient la Disposition (la cloche du Cockpit) en nommant le proposant :
//  les proposants sont des Administrators, et leur cloche est celle-là.
//
//  TROIS ÉTATS À LA LECTURE : `null` quand le magasin n'a pas répondu, `[]`
//  lu et vide, liste lue.
// ============================================================
import { sGet, sSet, seriellesRepository } from "../../lib/storage.js";
import { logEreignis, zugriffVerweigert } from "../../lib/verlauf.js";
import { rechtOderStandard } from "../../lib/rechteSpeicher.js";
import { clean } from "../../lib/format.js";
import { notificationsRepository } from "../notifications/repository.js";
import { vorschlagen, annehmen, ablehnen, WB_REFUS } from "../../lib/smart/woerterbuch.js";

export const WOERTERBUCH_KEY = "state:woerterbuch";
export const WOERTERBUCH_QK = ["smart", "woerterbuch"];
export const WOERTERBUCH_DOMAENE = "woerterbuch";

/** Le mot du refus de droit : une clé allemande, l'écran la traduit. */
export const WB_RECHT_TEXT = "Nur die Administration schreibt im Wörterbuch.";

const nurListe = (v) => (Array.isArray(v) ? v : null);

/** Qui écrit dans le Wörterbuch : le droit `woerterbuch.write` de la base, sinon l'Administrator seul (réponse écrite du Chef, 07.10.2026).
 *  26.12 : `istAdmin` laissait aussi la Geschäftsführung, l'écran lui montrait deux boutons que la base refusait. */
export const woerterbuchDarf = (rolle) => rechtOderStandard("woerterbuch.write", rolle, ["master"]);

/** Le droit, jugé AVANT d'écrire : un rôle absent ou non-Administrator est
 *  refusé, et le refus laisse sa trace. Rend le texte du refus, ou null. */
const rolleFehler = async (rolle, porte) => {
  if (woerterbuchDarf(rolle)) return null;
  await zugriffVerweigert({ domaene: WOERTERBUCH_DOMAENE, porte, rolle: rolle || null, grund: WB_RECHT_TEXT });
  return WB_RECHT_TEXT;
};
const rechtRefus = (text) => ({ refus: { code: "kein_recht", text } });

/** Une cloche ne doit jamais faire échouer le geste métier. */
async function melde(n) {
  try { await notificationsRepository.sende(n); }
  catch (e) { console.warn("[woerterbuch] notification", e); }
}

const roh = {
  /** Lecture pure, hors file. UNE CLÉ ABSENTE EST UN WÖRTERBUCH VIDE, pas un
   *  magasin muet : avant la première proposition, la base n'a aucune ligne
   *  sous « state:woerterbuch », et `sGet` rend son défaut. L'écran disait
   *  alors « nicht gelesen » pour toujours (vu au navigateur le 07.10 à 17 h,
   *  Administrator de la démo). Le silence du magasin, lui, LÈVE : react-query
   *  le porte dans `fehler`, et l'écran le dit par ce chemin-là. */
  async liste() {
    const v = await sGet(WOERTERBUCH_KEY, null);
    return nurListe(v) || [];
  },

  /** Une proposition. Seul l'Administrator écrit, proposer compris (la porte
   *  SQL n'admet pas d'autre écrivain dans cette clé). */
  async vorschlagen({ wort, bedeutung, von, rolle = null, zeit = null } = {}) {
    const fehler = await rolleFehler(rolle, "woerterbuchRepository.vorschlagen");
    if (fehler) return rechtRefus(fehler);
    const alt = (await roh.liste()) || [];
    const r = vorschlagen(alt, { wort, bedeutung, von, zeit });
    if (r && r.refus) return r;
    await sSet(WOERTERBUCH_KEY, r.liste);
    await logEreignis({ domaene: WOERTERBUCH_DOMAENE, aktion: "woerterbuch_vorgeschlagen",
      akteur: von, rolle, ref: r.eintrag ? r.eintrag.id : null,
      nachher: `${clean(wort)} = ${clean(bedeutung && bedeutung.name) || clean(bedeutung)}`,
      details: { wort: clean(wort), bedeutung: bedeutung || null } });
    return r;
  },

  async annehmen({ id, wer, rolle = null, zeit = null } = {}) {
    const fehler = await rolleFehler(rolle, "woerterbuchRepository.annehmen");
    if (fehler) return rechtRefus(fehler);
    const alt = await roh.liste();
    if (alt === null) return { refus: { code: "nicht_gelesen", text: "Das Wörterbuch wurde nicht gelesen." } };
    const vorher = alt.find((e) => e && e.id === id) || null;
    const r = annehmen(alt, id, wer, zeit);
    if (r && r.refus) return r;
    await sSet(WOERTERBUCH_KEY, r.liste);
    await logEreignis({ domaene: WOERTERBUCH_DOMAENE, aktion: "woerterbuch_angenommen",
      akteur: wer, rolle, ref: id, vorher: vorher ? vorher.stand : null, nachher: "angenommen",
      details: { wort: vorher ? vorher.wort : null, von: vorher ? vorher.von : null } });
    await melde({ id: `wb-angenommen:${id}`, an: "dispo", typ: "woerterbuch_entschieden", prioritaet: "info",
      titel: `Wörterbuch: „${vorher ? vorher.wort : id}“ angenommen`,
      text: `Vorschlag von ${vorher && vorher.von ? vorher.von : "—"}, angenommen von ${clean(wer) || "—"}.`,
      ziel: { view: "assistent", anker: "woerterbuch.tor" } });
    return r;
  },

  /** Un refus exige son motif, à la porte même : sans lui, rien n'est écrit. */
  async ablehnen({ id, wer, grund, rolle = null, zeit = null } = {}) {
    const fehler = await rolleFehler(rolle, "woerterbuchRepository.ablehnen");
    if (fehler) return rechtRefus(fehler);
    if (!clean(grund)) return { refus: { code: "grund_fehlt", text: WB_REFUS.grund_fehlt } };
    const alt = await roh.liste();
    if (alt === null) return { refus: { code: "nicht_gelesen", text: "Das Wörterbuch wurde nicht gelesen." } };
    const vorher = alt.find((e) => e && e.id === id) || null;
    const r = ablehnen(alt, id, wer, grund, zeit);
    if (r && r.refus) return r;
    await sSet(WOERTERBUCH_KEY, r.liste);
    await logEreignis({ domaene: WOERTERBUCH_DOMAENE, aktion: "woerterbuch_abgelehnt",
      akteur: wer, rolle, ref: id, grund: clean(grund),
      vorher: vorher ? vorher.stand : null, nachher: "abgelehnt",
      details: { wort: vorher ? vorher.wort : null, von: vorher ? vorher.von : null } });
    await melde({ id: `wb-abgelehnt:${id}`, an: "dispo", typ: "woerterbuch_entschieden", prioritaet: "info",
      titel: `Wörterbuch: „${vorher ? vorher.wort : id}“ abgelehnt`,
      text: `Vorschlag von ${vorher && vorher.von ? vorher.von : "—"}, abgelehnt von ${clean(wer) || "—"}: ${clean(grund)}`,
      ziel: { view: "assistent", anker: "woerterbuch.tor" } });
    return r;
  },
};

export const _woerterbuchRepositoryRoh = roh;
export const woerterbuchRepository = seriellesRepository(WOERTERBUCH_KEY, roh, { nurLesen: ["liste"] });
