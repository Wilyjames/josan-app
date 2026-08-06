// ============================================================
//  Repository Durchführung — le constat de l'Einsatzplaner APRÈS la Schicht
//  (Wortlaut 24.07 : « le einsatzplaner doit pouvoir dire signifier a la fin
//  si le mitarbeiter a fait le schicht ou pas »).
//
//  Magasin : sidecar KV `state:durchfuehrung`, structure jumelle de
//  state:conf2 (Bestätigung) — { `${tag}_${name}`: { ts, schichten: {…} } }.
//  Un sidecar À PART, pas une extension de conf2 : promesse et constat sont
//  deux faits différents, et écrire dans conf2 ferait basculer des couleurs
//  de Bestätigung sur un événement qui n'en est pas une.
//
//  Conséquences d'un « nicht durchgeführt », en une seule action :
//   · le Mitarbeiter est PRÉVENU (ça touche sa paie — il ne doit pas le
//     découvrir sur sa fiche) et peut réagir ;
//   · la note de fiabilité enregistre l'absence (une seule fois — clé de
//     déduplication par Schicht) ;
//   · le calcul du salaire cesse de compter la Schicht (voir wirkungVon()).
//  Aucune de ces trois retombées ne doit faire échouer le constat lui-même.
// ============================================================
import { sGet, sSet, seriellesRepository } from "../../lib/storage.js";
import { queryClient } from "../../data/queryClient.js";
import { setDurchfuehrung } from "../../lib/woche.js";
import { clean } from "../../lib/format.js";
import { herkunftFelder } from "../../lib/herkunft.js";
import { notificationsRepository } from "../notifications/repository.js";
import { notationRepository } from "../notation/repository.js";
import { DURCH_KEY, DURCH_QK, dwKey, DURCH_STATUS, grundLabel } from "./logic.js";

/** Best-effort : une cloche muette ne doit jamais annuler le constat. */
async function melde(n) {
  try { await notificationsRepository.sende(n); }
  catch (e) { console.warn("[durchfuehrung] notification", e); }
}

/** Le constat change la PAIE : woche.js doit le connaître IMMÉDIATEMENT.
 *  Sans cela, l'effet n'arriverait qu'au prochain rafraîchissement (et pas du
 *  tout en démo, où le temps réel est coupé) — l'écran afficherait « nicht
 *  durchgeführt » pendant que le salaire continuerait de compter la Schicht. */
const anwenden = (state) => {
  try { setDurchfuehrung(state); } catch { /* hors app */ }
};

const invalidate = () => {
  try {
    queryClient.invalidateQueries({ queryKey: DURCH_QK });
    queryClient.invalidateQueries({ queryKey: ["notation"] });
  } catch { /* hors React */ }
};

const _durchfuehrungRepositoryRoh = {
  async list() { return sGet(DURCH_KEY, {}); },

  /** Constat pour UNE Schicht d'UN Mitarbeiter. `status` vaut 'durchgefuehrt',
   *  'nicht_durchgefuehrt' ou 'offen' (= retirer le constat). */
  async setzen({ tag, name, maId, schichtKey, status, grundId, notiz, akteur, baustelle, datumLabel }) {
    if (!tag || !name || !schichtKey) throw new Error("Schicht unvollständig");
    if (!DURCH_STATUS.includes(status)) throw new Error("Unbekannter Status");

    const S = await sGet(DURCH_KEY, {});
    const k = dwKey(tag, name);
    const alt = S[k] || { schichten: {} };
    const schichten = { ...(alt.schichten || {}) };
    const ts = new Date().toISOString();

    if (status === "offen") {
      delete schichten[schichtKey]; // retour à « rien constaté »
    } else if (status === "durchgefuehrt") {
      schichten[schichtKey] = {
        st: status, ts, akteur: akteur || "Einsatzplanung",
        grundId: "", notiz: clean(notiz) || "",
        ...herkunftFelder(akteur, ts),
      };
    } else {
      schichten[schichtKey] = {
        st: status, ts, akteur: akteur || "Einsatzplanung",
        grundId: status === "nicht_durchgefuehrt" ? (grundId || "") : "",
        notiz: clean(notiz) || "",
        ...herkunftFelder(akteur, ts), // Wortlaut : nom + date, comme partout
      };
    }
    const neuState = { ...S, [k]: { ...alt, ts, schichten } };
    await sSet(DURCH_KEY, neuState);
    anwenden(neuState);

    if (status === "nicht_durchgefuehrt") {
      const wo = baustelle ? ` · ${baustelle}` : "";
      const wann = datumLabel ? ` (${datumLabel})` : "";
      const warum = [grundLabel(grundId), clean(notiz)].filter(Boolean).join(" — ");
      if (maId) await melde({
        an: "ma:" + maId, typ: "schicht_nicht_durchgefuehrt", prioritaet: "wichtig",
        // id déterministe : re-constater le MÊME fait remplace la cloche au
        // lieu d'en empiler une nouvelle à chaque correction.
        id: `durchfuehrung:${tag}:${schichtKey}`,
        titel: "Schicht als NICHT durchgeführt erfasst",
        text: `Deine Schicht${wann}${wo} wurde von der Einsatzplanung als nicht durchgeführt erfasst.`
          + (warum ? ` Grund: ${warum}.` : "")
          + " Sie wird nicht vergütet — melde dich bitte, wenn das nicht stimmt.",
        // AUDIT 06.08 (JOSAN-P1-015) — c'était `{ tab: "unbest" }`. « unbest »
        // est un identifiant de vue DISPOSITION ; l'app Mitarbeiter n'a que
        // plan · stunden · chat · antr · material · profil. Le bouton
        // « Öffnen » de la cloche menait donc à un ÉCRAN BLANC, sans onglet
        // actif. Seule cible fautive sur 56 dans le dépôt.
        // La notification parle de SA Schicht : on l'envoie sur son plan.
        ziel: { tab: "plan" },
      });
      // Note de fiabilité : une seule fois par Schicht (refId = la clé).
      if (maId) {
        try {
          await notationRepository.bewertungEinmalig({
            mitarbeiterId: maId, quelle: "manuell", delta: -5,
            refTabelle: "durchfuehrung", refId: `${tag}:${schichtKey}`,
            notiz: `Schicht nicht durchgeführt${wo}${warum ? " — " + warum : ""}`,
            erstelltVon: akteur || "Einsatzplanung",
          });
        } catch (e) { console.warn("[durchfuehrung] Bewertung", e); }
      }
    }
    // SCÉNARIO 1B : le constat est RETIRÉ (erreur reconnue) ou remplacé par
    // « durchgeführt ». La pénalité de note doit partir avec lui, sinon le
    // Mitarbeiter reste puni pour une faute qui n'a pas eu lieu.
    if (maId && status !== "nicht_durchgefuehrt") {
      try {
        await notationRepository.bewertungZuruecknehmen({
          mitarbeiterId: maId, quelle: "manuell", refId: `${tag}:${schichtKey}`,
        });
      } catch (e) { console.warn("[durchfuehrung] Bewertung zurücknehmen", e); }
    }
    invalidate();
    return schichten[schichtKey] || null;
  },

  /** Constat en MASSE : « toutes les Schichten encore ouvertes ont bien eu
   *  lieu » — le cas courant, où seules les exceptions se saisissent à la main. */
  async alleDurchgefuehrt({ tag, eintraege = [], akteur }) {
    if (!tag || !eintraege.length) return 0;
    const S = await sGet(DURCH_KEY, {});
    const neu = { ...S };
    const ts = new Date().toISOString();
    for (const e of eintraege) {
      const k = dwKey(tag, e.name);
      const alt = neu[k] || { schichten: {} };
      neu[k] = { ...alt, ts, schichten: { ...(alt.schichten || {}),
        [e.schichtKey]: { st: "durchgefuehrt", ts, akteur: akteur || "Einsatzplanung",
          grundId: "", notiz: "", ...herkunftFelder(akteur, ts) } } };
    }
    await sSet(DURCH_KEY, neu);
    anwenden(neu);
    invalidate();
    return eintraege.length;
  },
};
// Écritures SÉRIALISÉES (25.07) : deux actions simultanées sur ce magasin
// ne se chevauchent plus — la seconde relit ce que la première a écrit.
// Sans cette file, cinq enregistrements lancés ensemble n'en laissaient
// qu'un. Les lectures pures restent hors file (elles ne perdent rien).
export const durchfuehrungRepository = seriellesRepository(DURCH_KEY, _durchfuehrungRepositoryRoh, { nurLesen: ["list"] });
