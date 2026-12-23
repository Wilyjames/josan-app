// A2-TERRAIN · 23.12.2026 — « Bautagebuch » sur Heute (téléphone et bureau) : le bouton vivait dans HeuteHeld, l'ancien
// Heute ; la refonte du 08.11 (MaHeute) ne l'a pas repris et le Sakra n'avait plus aucune porte pour écrire sa journée.
// Même Schicht que la carte du haut (heuteSchichten → heuteHauptSchicht), mêmes conditions que le bouton d'avant
// (BautagebuchKnopf : clé doku:bautagebuch, Sakra de CETTE Schicht, jamais en lecture seule). Aucun droit nouveau.
import { schalterAn } from "../../../data/backendFlag.js";
import { heuteSchichten, heuteHauptSchicht } from "../../maHeute/logic.js";
import { BAUTAGEBUCH_SCHALTER } from "../logic.js";
import BautagebuchKnopf from "./BautagebuchKnopf.jsx";

export default function BautagebuchHeute({ q = null, name = "", jetzt = null }) {
  if (!q || !q.data || q.nurLesen || !schalterAn(BAUTAGEBUCH_SCHALTER)) return null;
  const zeit = jetzt || new Date();
  const s = heuteHauptSchicht(heuteSchichten(q.data, name, (q.me && q.me.id) || "", zeit), zeit);
  if (!s || !s.binSakra) return null;
  return <BautagebuchKnopf schicht={s} me={q.me} toast={q.toast} klasse="mx-btn line full" />;
}
