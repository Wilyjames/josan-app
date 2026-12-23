// ============================================================
//  N°1021 (22.11.2026) — « AUSGEFÜHRT » SEULEMENT QUAND LE SERVEUR A CONFIRMÉ.
//
//  La porte `planSchreiben` (lib/assistent/planTuer.js) pose la cellule à
//  l'écran par `updateWeek` et répondait aussitôt `ok`. L'enregistrement, lui,
//  part 400 ms plus tard par la file (`schreibFile`, App.jsx) ; son refus
//  (Plansperre, 409, 42501, réseau) n'arrivait qu'en toast. L'assistant disait
//  donc « Ausgeführt … durchgeführt » et offrait « Rückgängig » pour une
//  écriture que le serveur avait refusée.
//
//  Sous read_from["josan:plan_bestaetigt_1122"] === "an" (AUS par défaut ;
//  fiche docs/schalter/josan-plan-bestaetigt-1122.md), la porte ATTEND la file
//  et lit ce qu'elle a rendu :
//   · écrit (ou déjà identique en base)  → confirmé ;
//   · refus PROUVÉ du serveur (Plansperre, 409, 42501, refus dans le corps)
//                                        → la phrase du serveur, avec
//     « nichts wurde gespeichert », et la cellule de l'écran est remise ;
//   · rien de sûr (délai, erreur réseau, pas d'écriture partie, dépôt
//     hors-ligne, file muette)           → « nicht bestätigt », jamais « durch »,
//     et l'écran n'est PAS remis (le serveur a pu valider sans que la réponse revienne).
//
//  L'hôte lui dit ce que la file a rendu (`planSchreibGemeldet`, deux lignes
//  d'App.jsx) et lui prête `fertig`. AUCUNE ÉCRITURE NEUVE : le seul geste de
//  ce fichier est `bildschirmZurueck`, qui remet la cellule de l'ÉCRAN après un
//  refus PROUVÉ — par `updateWeek` ; la base n'ayant rien pris, le dépôt
//  n'envoie alors rien (`unveraendert`, mesuré par le banc PGlite).
// ============================================================
import { schalterAn } from "../../data/backendFlag.js"; import { gehalteneBasis } from "../../lib/planFunkloch.js";

export const PLAN_BESTAETIGT_SCHALTER = "josan:plan_bestaetigt_1122";
export function planBestaetigtAn() { try { return schalterAn(PLAN_BESTAETIGT_SCHALTER) === true; } catch { return false; } }

const NICHTS = "nichts wurde gespeichert";
export const PLAN_BESTAETIGT_REFUS = Object.freeze({
  nicht_bestaetigt: Object.freeze({ code: "nicht_bestaetigt",
    text: "Der Server hat das Speichern nicht bestätigt. Bitte den Plan neu laden und prüfen." }),
  wartet: Object.freeze({ code: "wartet_auf_verbindung",
    text: "Keine Verbindung: die Änderung ist noch nicht auf dem Server gespeichert, sie wartet auf diesem Gerät." }),
});

//  Ce que la file a rendu en dernier, par semaine. `n` monte à chaque annonce :
//  la porte ne croit qu'une annonce NÉE APRÈS son geste.
const stand = new Map();
let zaehler = 0;
/** L'hôte annonce l'issue d'une écriture de semaine : `fehler` (l'erreur) ou `ergebnis` (ce que le dépôt a rendu). Ne lève jamais. */
export function planSchreibGemeldet(tag, fehler = null, ergebnis = null) {
  try { zaehler += 1; stand.set(String(tag), { n: zaehler, fehler: fehler || null, ergebnis: ergebnis || null }); } catch { /* témoin : il ne casse jamais l'écriture */ }
}

const satz = (s) => String(s == null ? "" : s).trim();
/** La phrase du serveur, en allemand, qui dit toujours que rien n'est enregistré. */
export function serverRefusText(fehler, text = null) {
  let t = "";
  try { t = satz(typeof text === "function" ? text(fehler) : ""); } catch { t = ""; }
  if (!t) t = satz(fehler && fehler.message);
  if (!t) return "Der Server hat die Änderung abgelehnt — " + NICHTS + ".";
  return t.toLowerCase().includes(NICHTS) ? t : t.replace(/[.\s]+$/, "") + " — " + NICHTS + ".";
}

/**
 *  LE REFUS PROUVÉ : le serveur a RÉPONDU non. Liste positive — tout le reste
 *  (délai `frist`/408, « Failed to fetch », erreur sans statut, réponse illisible)
 *  est « non confirmé », jamais « rien n'a été enregistré ».
 *   · refus dans le corps de la réponse (`kaesten` posé par planung.tabellenSchreiben /
 *     nichtPlanbarAusKv, avec un code connu) ;
 *   · Plansperre (`nicht_planbar`, hint plan.sperre_serveur) ;
 *   · 409 (collision), 42501 / 403 (droit).
 */
export function istBewiesenerRefus(e) {
  if (!e || typeof e !== "object") return false;
  const status = Number(e.status);
  if (e.frist === true || status === 408) return false;
  const code = satz(e.code);
  if (code === "nicht_planbar" || e.hint === "plan.sperre_serveur") return true;
  if (Array.isArray(e.kaesten) && code && code !== "unbekannt") return true;
  if (code === "42501" || code === "409" || status === 409 || status === 403) return true;
  return false;
}

/**
 *  L'adaptateur de l'hôte, donné aux portes du plan sous `bestaetigung`.
 *  @param h.fertig     `(tag) => Promise<boolean>` — la file n'a plus rien pour cette semaine.
 *  @param h.ausstehend `() => [{ key }]` — la file hors-ligne (storage.ausstehendeSchreibungen), ou rien.
 *  @param h.text       `(fehler) => string` — la phrase allemande de l'erreur (storage.schreibFehlerText), ou rien.
 *  @returns `{ marke(), warten(tag, seit) }` ; `warten` rend `{ ok:true }` ou
 *           `{ ok:false, refus:{code,text}, hart }` — `hart` : le serveur a dit non, l'écran peut être remis.
 */
export function planBestaetigungTuer(h = {}) {
  return {
    marke: () => zaehler,
    async warten(tag, seit = 0) {
      const nein = (refus, hart = false) => ({ ok: false, refus, hart });
      if (typeof h.fertig !== "function") return nein(PLAN_BESTAETIGT_REFUS.nicht_bestaetigt);
      let durch = false;
      try { durch = (await h.fertig(tag)) === true; } catch { durch = false; }
      if (gehalteneBasis(tag)) return nein(PLAN_BESTAETIGT_REFUS.wartet);   // K11 23.12 (fix:plan_funkloch_1223) : la semaine attend le réseau et part seule ; hors attente toujours null
      const s = stand.get(String(tag));
      if (!durch || !s || s.n <= seit) return nein(PLAN_BESTAETIGT_REFUS.nicht_bestaetigt);
      let wartet = false;
      try { wartet = typeof h.ausstehend === "function" && (h.ausstehend() || []).some((x) => x && x.key === "plan:week:" + tag); } catch { wartet = false; }
      if (wartet) return nein(PLAN_BESTAETIGT_REFUS.wartet);
      //  R1 (revue M8, 22.11) : un délai ou une erreur réseau ne PROUVE pas que le serveur n'a rien
      //  validé (RPC validée, réponse perdue). Pas de « nichts wurde gespeichert », pas de remise.
      if (s.fehler && !istBewiesenerRefus(s.fehler)) return nein(PLAN_BESTAETIGT_REFUS.nicht_bestaetigt);
      if (s.fehler) return nein({ code: satz(s.fehler.code) || "server_abgelehnt", text: serverRefusText(s.fehler, h.text) }, true);
      const r = s.ergebnis && typeof s.ergebnis === "object" ? s.ergebnis : {};
      if (r.abgelehnt === true) return nein({ code: "server_abgelehnt", text: serverRefusText(null) }, true);
      if (r.gespeichert === true || r.unveraendert === true) return { ok: true };
      return nein(PLAN_BESTAETIGT_REFUS.nicht_bestaetigt);
    },
  };
}

/** Pour une porte : l'adaptateur à utiliser, ou `null` (clé éteinte, ou hôte sans confirmation → comme avant). */
export function planBestaetigungFuer(h) {
  const b = h && h.bestaetigung;
  return planBestaetigtAn() && b && typeof b.warten === "function" && typeof b.marke === "function" ? b : null;
}

/**
 *  M3 dispo-verw-fix-1208 (08.12.2026) — LE TAUSCH APRÈS L'ÉCRITURE DU PLAN : la confirmation peut-elle suivre ?
 *  `erg` = ce que `warten` a rendu. Oui si le serveur a confirmé, ou si le plan est seulement EN FILE (hors ligne :
 *  refus `wartet_auf_verbindung`, ou la semaine dans `ausstehend()`) — la confirmation s'écrit alors sans attendre
 *  le serveur, comme avant le lot. Non sur tout autre échec (refus prouvé, délai, file muette) : l'appelant remet la
 *  case. Un refus PROUVÉ l'emporte sur la file. Ne lève jamais.
 */
export function tauschPlanWeiter(erg, tag, ausstehend = null) {
  try {
    if (erg && erg.ok === true) return true;
    if (!erg || erg.hart) return false;
    if (erg.refus && erg.refus.code === PLAN_BESTAETIGT_REFUS.wartet.code) return true;
    return typeof ausstehend === "function" && (ausstehend() || []).some((x) => x && x.key === "plan:week:" + tag);
  } catch { return false; }
}

/**
 *  APRÈS UN REFUS DU SERVEUR : l'écran ne garde pas ce que la base n'a pas.
 *  La cellule reprend son état EXACT d'avant (`davor` : `[champ, présent, valeur]` —
 *  un champ absent redevient absent), seulement si elle porte encore ce que la
 *  porte venait d'y poser (`gesetzt`). Ne lève jamais : la remise ne cache pas le refus.
 */
export function bildschirmZurueck(h, ort, gesetzt, davor) {
  try {
    const gleich = (a, b) => satz(a) === satz(b);
    h.updateWeek(ort.wi, (w) => {
      const z = (((w.blocks || [])[ort.block] || {}).pers || [])[ort.zeile];
      const cell = z && z.perDay ? z.perDay[ort.tag] : null;
      if (!cell || !Object.keys(gesetzt || {}).every((k) => gleich(cell[k], gesetzt[k]))) return;
      for (const [k, da, wert] of davor || []) { if (da) cell[k] = wert; else delete cell[k]; }
    });
    return true;
  } catch { return false; }
}
