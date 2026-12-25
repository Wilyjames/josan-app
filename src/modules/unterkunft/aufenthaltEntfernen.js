// ============================================================
//  R34 · Unterkunft (Écran-Test, 27.10) — « un séjour À VENIR montre
//  „↺ Auszug zurücknehmen“ : trompeur ». Ce bouton rouvre la fin d'un séjour
//  commencé (`belegungWiederOeffnen`). Un séjour qui n'a pas commencé n'a pas
//  eu d'Auszug : ce qu'on veut, c'est le RETIRER — « Aufenthalt entfernen ».
//
//  Pourquoi un fichier à part : `repository.js` est cité par numéro de ligne.
//  Même magasin, même file sérielle (`seriellesRepository` sur la même clé),
//  même porte de rôle. Le geste est motivé, tracé, et l'homme l'apprend sur
//  la MÊME cloche que l'avis d'entrée (`uk-belegt:<maId>:<id>`). Il ne touche
//  aucun mois passé : seul un séjour dont la première nuit est après
//  aujourd'hui se retire ; sinon c'est une fin de séjour, avec ses portes.
// ============================================================
import { sGet, sSet, seriellesRepository } from "../../lib/storage.js";
import { torWache } from "../../lib/torwache.js";
import { clean } from "../../lib/format.js";
import { heuteIso } from "../../lib/dates.js";
import { queryClient } from "../../data/queryClient.js";
import { logEreignis } from "../../lib/verlauf.js";
import { notificationsRepository } from "../notifications/repository.js";
import { UNTERKUNFT_KEY, UNTERKUNFT_BELEGUNG_EMPFAENGER } from "./repository.js"; import { raeumeBettDoppelt } from "./bettGlocke.js"; import { datumDe, ukName } from "./logic.js"; import { imHintergrund, nachUnterwegs } from "./glockenReihe.js";   // NUIT 21.11 (n°212) : la file des cloches du module

/** Ce séjour peut-il être retiré (et non clôturé) ? */
export const aufenthaltKuenftig = (b, heute = heuteIso()) =>
  !!(b && clean(b.von) && clean(b.von).slice(0, 10) > clean(heute).slice(0, 10));

/** Commence aujourd'hui : personne n'y a encore passé une nuit. */
export const ohneNacht = (b, heute = heuteIso()) => !!(b && clean(b.von).slice(0, 10) === clean(heute).slice(0, 10));

const _roh = {
  async aufenthaltEntfernen(id, belegungId, grund, akteur, { heute = heuteIso(), rueckweg = false } = {}) {
    if (!clean(grund)) throw new Error("Grund ist Pflicht.");
    const s = await sGet(UNTERKUNFT_KEY, {});
    const alt = Array.isArray(s.unterkuenfte) ? s.unterkuenfte : [];
    const u = alt.find((x) => x && x.id === id);
    const b = u && (u.belegungen || []).find((x) => x && x.id === belegungId);
    if (!b) return null;   // déjà retiré : un rejeu n'écrit rien
    //  25.12 (ZWILLING-SMART-4) : « Rückgängig » d'un appui du jour même — le séjour commence aujourd'hui, aucune nuit n'est passée : il se reprend, et la personne l'apprend (la cloche plus bas)
    if (!b.still && !aufenthaltKuenftig(b, heute) && !(rueckweg && ohneNacht(b, heute)))   // T4 24.12 : réservé, jamais annoncé → personne n'y a dormi sur ordre, il se reprend aussi le jour même
      throw new Error("Der Aufenthalt hat schon begonnen — Auszug setzen statt entfernen.");
    const neu = { ...u, belegungen: u.belegungen.filter((x) => x.id !== belegungId) };
    await sSet(UNTERKUNFT_KEY, { ...s, unterkuenfte: alt.map((x) => (x.id === id ? neu : x)) });
    await logEreignis({ domaene: "unterkunft", aktion: "aufenthalt_entfernt", akteur,
      grund: clean(grund), ref: id, vorher: `${b.von}→${b.bis || "offen"}`, nachher: null,
      details: { wer: b.name || b.maId || "", haus: u.name } });
    if (b.maId && !b.still) {   // T4 24.12 : jamais annoncé (stilleBetten.js) → rien à retirer chez la personne
      try {
        imHintergrund(() => notificationsRepository.sende({ id: `uk-belegt:${b.maId}:${b.id}`, an: "ma:" + b.maId,
          typ: "unterkunft_zugewiesen", prioritaet: "wichtig", titel: "Aufenthalt entfernt",
          text: `${ukName(u)} — ${datumDe(b.von)} → ${b.bis ? datumDe(b.bis) : "offen"} entfällt.`, ziel: { view: "unterkunft" } }), "[unterkunft] aufenthalt entfernt");   // NUIT 21.11 (n°212) : le geste n'attend pas sa cloche
      } catch (e) { console.warn("[unterkunft] aufenthalt entfernt", e); }
    }
    // MOD-1111 (n°359, n°315) : le geste qui RETIRE l'occupation retire ses cloches — « ohne Konto », « Bett doppelt », « zwei Häuser ».
    try { for (const d of UNTERKUNFT_BELEGUNG_EMPFAENGER) imHintergrund(() => nachUnterwegs(`uk-belegt-namenlos:${d}:${b.id}`, () => notificationsRepository.zurueckziehen(`uk-belegt-namenlos:${d}:${b.id}`)), "[unterkunft] aufenthalt entfernt"); imHintergrund(() => nachUnterwegs(`uk-haus-doppelt:${id}:${b.id}`, () => notificationsRepository.zurueckziehen(`uk-haus-doppelt:${id}:${b.id}`)), "[unterkunft] aufenthalt entfernt"); } catch (e) { console.warn("[unterkunft] aufenthalt entfernt", e); }
    imHintergrund(() => raeumeBettDoppelt(u, neu, b.id), "[unterkunft] Bett-doppelt zurückziehen");
    try { queryClient.invalidateQueries({ queryKey: ["unterkunft"] }); } catch { /* hors app */ }
    return b;
  },
};

export const aufenthaltRepository = seriellesRepository(UNTERKUNFT_KEY, _roh, { wache: torWache("unterkunft") });
