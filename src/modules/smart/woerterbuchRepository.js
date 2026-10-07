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
//  règle ({ refus }) est rendu tel quel, rien n'est écrit. Le droit est jugé
//  par la base (la porte SQL) : un refus du serveur remonte comme une erreur,
//  et l'écran le dit.
//
//  TROIS ÉTATS À LA LECTURE : `null` quand le magasin n'a pas répondu, `[]`
//  lu et vide, liste lue.
// ============================================================
import { sGet, sSet, seriellesRepository } from "../../lib/storage.js";
import { vorschlagen, annehmen, ablehnen } from "../../lib/smart/woerterbuch.js";

export const WOERTERBUCH_KEY = "state:woerterbuch";
export const WOERTERBUCH_QK = ["smart", "woerterbuch"];

const nurListe = (v) => (Array.isArray(v) ? v : null);

const roh = {
  /** Lecture pure, hors file : `null` si le magasin n'a pas répondu. */
  async liste() {
    const v = await sGet(WOERTERBUCH_KEY, null);
    return v === null || v === undefined ? null : (nurListe(v) || []);
  },

  /** Une proposition : tous peuvent en formuler une ; l'écriture, elle, est
   *  jugée par la porte SQL (seul l'Administrator). */
  async vorschlagen({ wort, bedeutung, von, zeit = null } = {}) {
    const alt = (await roh.liste()) || [];
    const r = vorschlagen(alt, { wort, bedeutung, von, zeit });
    if (r && r.refus) return r;
    await sSet(WOERTERBUCH_KEY, r.liste);
    return r;
  },

  async annehmen({ id, wer, zeit = null } = {}) {
    const alt = await roh.liste();
    if (alt === null) return { refus: { code: "nicht_gelesen", text: "Das Wörterbuch wurde nicht gelesen." } };
    const r = annehmen(alt, id, wer, zeit);
    if (r && r.refus) return r;
    await sSet(WOERTERBUCH_KEY, r.liste);
    return r;
  },

  async ablehnen({ id, wer, grund, zeit = null } = {}) {
    const alt = await roh.liste();
    if (alt === null) return { refus: { code: "nicht_gelesen", text: "Das Wörterbuch wurde nicht gelesen." } };
    const r = ablehnen(alt, id, wer, grund, zeit);
    if (r && r.refus) return r;
    await sSet(WOERTERBUCH_KEY, r.liste);
    return r;
  },
};

export const _woerterbuchRepositoryRoh = roh;
export const woerterbuchRepository = seriellesRepository(WOERTERBUCH_KEY, roh, { nurLesen: ["liste"] });
