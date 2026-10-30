// ============================================================
//  30.10.2026 · K3-REPARATUR (Audit 09-H2) — LA FACTURE « ZUR FREIGABE »
//  A ENFIN UNE FREIGABE.
//
//  Mesuré avant (ad11ace5f) : `repository.js#panneStatusSetzen` sonnait
//  « Reparatur-Rechnung zur Freigabe » chez la GF (statut `an_leitung`), puis
//  l'écran (`FuhrparkBereich.jsx` l.1884-1887) ne montrait QUE « Rechnung
//  ansehen » et « ✓ Erledigt » — le même bouton pour le Fuhrpark et pour la
//  Leitung. Personne ne libérait, rien n'était tracé, et le Fuhrpark-Manager
//  fermait lui-même la facture qu'il venait d'estimer.
//
//  Désormais : an_leitung → freigegeben (ou abgelehnt, avec motif) → erledigt.
//  · La décision demande le droit NOMMÉ `sonder.reparatur_freigeben` (catalogue,
//    réglable dans le Rechte-Schirm ; standard GF + Administrator, ceux qui
//    reçoivent la cloche aujourd'hui). Pas de rôle nommé = pas de décision :
//    une libération d'argent n'est jamais un geste de machine.
//  · « Erledigt » ne s'ouvre qu'après la libération, dès qu'un rôle est nommé
//    (l'écran le nomme toujours). Sans rôle — semis, bancs anciens — le cycle
//    reste celui d'avant (doctrine « le doute ne refuse jamais », K035).
//  · Chaque décision va au Verlauf avec la personne, le rôle, l'heure et le motif.
// ============================================================
import { rechtOderStandard } from "../../lib/rechteSpeicher.js";

export const REPARATUR_FREIGABE_RECHT = "sonder.reparatur_freigeben";
/** Le standard du catalogue (rechteKatalog.js) — le banc W4 compare les deux. */
export const REPARATUR_FREIGABE_STANDARD = ["master", "chefin"];

export const darfReparaturFreigeben = (drole) =>
  rechtOderStandard("sonder.reparatur_freigeben", drole, REPARATUR_FREIGABE_STANDARD);

const ENTSCHEIDUNG = { freigegeben: "freigegeben", abgelehnt: "abgelehnt" };
const txt = (v) => (v == null ? "" : String(v).trim());

/** Le refus du magasin pour un changement de statut, ou null. */
export function reparaturFreigabeFehler(alt, patch) {
  const status = patch && patch.panneStatus;
  const rolle = txt(patch && patch.rolle);
  if (ENTSCHEIDUNG[status]) {
    if (!alt || alt.panneStatus !== "an_leitung")
      return "Nur eine Rechnung bei der Leitung kann freigegeben oder abgelehnt werden";
    if (!rolle || !darfReparaturFreigeben(rolle))
      return "Kein Recht „Reparatur freigeben“ — die Freigabe ist nicht möglich";
    if (status === "abgelehnt" && !txt(patch.grund))
      return "Bitte einen Grund für die Ablehnung angeben";
  }
  if (status === "erledigt" && rolle && alt && alt.panneStatus !== "freigegeben" && alt.panneStatus !== "erledigt")
    return "Erst nach der Freigabe der Reparatur erledigen";
  return null;
}

/** Les champs que le statut écrit sur l'événement : la décision et son auteur. */
export function reparaturFreigabeFelder(patch, jetzt = new Date()) {
  const status = patch && patch.panneStatus;
  if (ENTSCHEIDUNG[status])
    return { freigabe: { entscheidung: status, von: txt(patch.akteur) || null, rolle: txt(patch.rolle) || null,
      am: jetzt.toISOString(), grund: txt(patch.grund) || null } };
  // Renvoyée à la Leitung après un refus : la décision d'hier ne vaut plus.
  if (status === "an_leitung") return { freigabe: null };
  return {};
}

/** Ce que la trace du Verlauf porte en plus pour une décision. */
export function reparaturFreigabeSpur(neu) {
  const f = neu && neu.freigabe;
  if (!f || neu.panneStatus !== f.entscheidung) return {};
  return { aktion: f.entscheidung === "freigegeben" ? "reparatur_freigegeben" : "reparatur_abgelehnt",
    ...(f.von ? { akteur: f.von } : {}), ...(f.rolle ? { rolle: f.rolle } : {}), ...(f.grund ? { grund: f.grund } : {}) };
}

/** La cloche du Fuhrpark : il apprend la décision et peut finir (ou reprendre). */
export function reparaturFreigabeMelden(melden, neu, kz) {
  const f = neu && neu.freigabe;
  if (!f || neu.panneStatus !== f.entscheidung) return;
  const ja = f.entscheidung === "freigegeben";
  melden({ an: "dispo:fuhrpark", typ: "fz_panne", prioritaet: ja ? "normal" : "hoch",
    titel: ja ? "Reparatur freigegeben" : "Reparatur abgelehnt",
    text: `${kz} — ${ja ? "freigegeben" : "abgelehnt"}${f.von ? " von " + f.von : ""}${f.grund ? ": " + f.grund.slice(0, 80) : ""}`,
    id: `fz-panne-freigabe:${neu.id}`, ziel: { view: "fzereignis" } });
}
