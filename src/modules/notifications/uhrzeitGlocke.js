// ============================================================
//  R34 · B5 — la cloche « Uhrzeit geändert ». Dans son propre fichier :
//  `ereignisse.js` est cité par numéro de ligne (bancs sim5-schulung, 1:1).
// ============================================================
import { clean } from "../../lib/format.js";

// ------------------------------------------------------------
//  R34 · B5 (réponse du propriétaire, 27.10) — L'HEURE CHANGÉE SE DIT, ELLE
//  NE SE RE-SIGNE PAS (ordre du 22.10, famille clause 553). La cloche
//  « Schicht geändert — neu bestätigen » demandait au Mitarbeiter un geste que
//  la règle ne lui demande plus. Celle-ci l'informe, sans bouton à signer :
//  « Uhrzeit geändert: Di 03.11.2026 07:00-15:30 → 07:00-16:00 (Baustelle) ».
//  UNE cloche PAR changement : l'identifiant porte la Schicht ET la nouvelle
//  heure — rejouer le même geste ne double rien, un second changement sonne.
// ------------------------------------------------------------
const zeitSchluessel = (v) => clean(v).replace(/\s+/g, "").replace(/[.]/g, ":").replace(/[–—]/g, "-");
export function uhrzeitAenderungNotif(maId, baustelle, ziel = {}, aenderung = null, { tagText = "" } = {}) {
  const bs = baustelle || "—";
  const a = aenderung || {};
  const alt = clean(a.alt) || "—", neu = clean(a.neu) || "—";
  const z = ziel || {};
  const tagWort = clean(tagText);
  return {
    id: `schicht-uhrzeit:${clean(maId)}:${clean(z.weekTag)}:b${z.block}:t${z.tag}:${zeitSchluessel(a.neu)}`,
    an: "ma:" + maId,
    typ: "schicht_uhrzeit_geaendert",
    prioritaet: "wichtig",
    titel: "Uhrzeit geändert",
    text: `Uhrzeit geändert: ${tagWort ? tagWort + " " : ""}${alt} → ${neu} (${bs})`,
    textTeile: [{ t: "Uhrzeit geändert" }, { v: `: ${tagWort ? tagWort + " " : ""}${alt} → ${neu} (${bs})` }],
    ziel: { tab: "plan", ...z },
  };
}

