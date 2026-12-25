// ============================================================
//  Z1 · F5b tour 2 (13.12.2026) — LE MAGASIN DES VORHERSAGEN FIGÉES (Diagnose « Vorhersage gegen Ist »). Clé de
//  comportement zwilling:modul_verhalten_1213 (AUS : rien n'est lu ni écrit — les deux appelants sont le panneau
//  Diagnose allumé et son bouton).
//
//  UNE CLÉ, UNE FILE — l'idiome de smart/bilanzRepository.js mot pour mot : « state:zwilling-vorhersage » dans
//  app_state, lue par `sGet`, écrite par `sSet` (la version voyage avec), chaque écriture par `seriellesRepository`.
//  Le serveur la ferme (20261213710000_zwilling_vorhersage_schliessen.sql) : écriture sonder.vollzugriff, lecture
//  ansicht.diagnose ou sonder.vollzugriff, et une semaine figée n'y est jamais réécrite (trg_19v, 42501).
//
//  QUI ÉCRIT : le geste « Vorhersage festhalten » du panneau Diagnose (un clic), et depuis le 25.12. le Zwilling lui-même (leitstand/tagesLauf1225.js), pour les
//  profils à plein accès (droit `sonder.vollzugriff`, standard Administration et Geschäftsführung — la Diagnose
//  n'est ouverte qu'à eux). Un autre profil est refusé avec son motif, et le refus laisse sa trace.
//  CE QU'ELLE NE FAIT PAS : elle ne réécrit jamais une semaine déjà figée (la première gagne), n'efface rien,
//  ne prévient personne. Des heures de plan seulement : aucun montant, aucun nom de Mitarbeiter.
// ============================================================
import { sGet, sSet, seriellesRepository } from "../../../lib/storage.js";
import { logEreignis, zugriffVerweigert } from "../../../lib/verlauf.js";
import { hatRecht } from "../../../lib/rechte.js";
import { vorhersagenLesen, vorhersagenEintragen } from "./vorhersageZwilling.js";

export const VORHERSAGE_KEY = "state:zwilling-vorhersage";
export const VORHERSAGE_DOMAENE = "system";
export const VORHERSAGE_RECHT_TEXT = "Nur Administration und Geschäftsführung halten eine Vorhersage fest.";

/** Le miroir du droit (la porte le redit). */
export const darfVorhersageFesthalten = (rolle) => hatRecht("sonder.vollzugriff", String(rolle || ""), ["master", "chefin"]);

const roh = {
  /** Lecture pure, hors file. Une clé absente est un magasin VIDE (aucune semaine figée). */
  async liste() {
    return vorhersagenLesen(await sGet(VORHERSAGE_KEY, null));
  },

  /** Fige les Vorhersagen données (semaines pas encore figées). Refus nommés : droit, déjà figé. */
  async festhalten({ eintraege, jetzt = null, wer = null, rolle = null } = {}) {
    if (!darfVorhersageFesthalten(rolle)) {
      await zugriffVerweigert({ domaene: VORHERSAGE_DOMAENE, porte: "vorhersageRepository.festhalten", rolle: rolle || null, grund: VORHERSAGE_RECHT_TEXT });
      return { refus: { code: "kein_recht", text: VORHERSAGE_RECHT_TEXT } };
    }
    const r = vorhersagenEintragen(await sGet(VORHERSAGE_KEY, null), eintraege, { jetzt, wer });
    if (r.refus) return r;
    await sSet(VORHERSAGE_KEY, { v: 1, wochen: r.liste });
    await logEreignis({ domaene: VORHERSAGE_DOMAENE, aktion: "zwilling_vorhersage_festgehalten", akteur: wer, rolle,
      ref: r.neu.map((x) => x.montag).join(","), nachher: r.neu.map((x) => `${x.montag}: ${x.stunden} Std.`).join(" · "),
      details: { wochen: r.neu.map((x) => ({ montag: x.montag, stunden: x.stunden, schichten: x.schichten })) } });
    return r;
  },
};

export const _vorhersageRepositoryRoh = roh;
export const vorhersageRepository = seriellesRepository(VORHERSAGE_KEY, roh, { nurLesen: ["liste"] });
