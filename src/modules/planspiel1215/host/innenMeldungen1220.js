// ============================================================
//  P-INNEN-MELDUNGEN · 20.12.2026 (ordre COORD2 n°102, L3) — L'INTÉRIEUR SIGNALE LIT « meldungen »
//  (clé fix:planspiel_innen_meldungen_1220, AUS).
//  Relevé docs/plan-1217/compte3/INNEN-BRANCHEMENT-1220.md : « Signale | meldungen | nicht gelesen —
//  notificationsRepository.list(who) demande l'identité de l'appareil, hors de l'hôte » (NICHT_HIER.meldungen).
//  L'IDENTITÉ : celle que la session connaît déjà, passée en PARAMÈTRE par l'hôte — le moteur des intérieurs (host/innenMotor.jsx,
//  bâti par appDatenLaden avec le profil de la ville) passe `meldungenWer` = sitzungsWer(profil) à host/innen.js#innenLesen :
//  le profil et le compte connecté (`kontoAktuell()`, lib/storage.js : window.storage.kontoId), sous la forme de la cloche du
//  bureau (legacy App.jsx `glockeWer` : { art: "dispo", drole, kontoId }). Un appel de innenLesen sans ce paramètre ne lit rien.
//  PlanspielTor et appDaten.jsx : inchangés (appDaten.jsx garde ses lignes, garde einstellen-lesbar-1219 ⑥).
//  QUAND : à l'ouverture d'un intérieur qui la lit (Signale ; et, sous fix:planspiel_innen_signale_1220, les 14 intérieurs de L2),
//  si les sources ne la portent pas déjà.
//  LA LECTURE (aucune requête neuve si la donnée est déjà lue) :
//   1. le cache de LA requête de la cloche (`["notifications", notifKey(who)]`, notifications/hooks.js#glockeAbfrage) : la cloche
//      du bureau l'a déjà lue → rien ne part au serveur ;
//   2. sinon la lecture PARTAGÉE de la cloche (`glockeGeteiltLesen(key, () => notificationsRepository.list(who))`) : une lecture
//      déjà en vol pour ce destinataire est reprise, jamais doublée.
//  Lecture tombée, erreur, forme inattendue → null → « meldungen: nicht gelesen » (jamais une liste vide inventée).
//  Le lecteur Signale ne lit de chaque message que id, typ, an, created_at, gelesen_am, bestaetigt_am, prioritaet (jamais titel,
//  text, details) ; L2 (innenSignale1220.js) ajoute des identifiants de `ziel`. Paie et absence : règles des lecteurs.
//  AUS (clé absente, illisible, ≠ "an") : rien n'est lu, rien n'est posé — l'objet des sources est celui d'hier, à l'octet.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { kontoAktuell } from "../../../lib/storage.js";
import { innenSignaleAn, SIGNALE_LISTE_DOMAENEN, SIGNALE_SEKTION_DOMAENEN } from "./innenSignale1220.js";

export const INNEN_MELDUNGEN_1220_SCHALTER = "fix:planspiel_innen_meldungen_1220";
export function innenMeldungenAn(an = schalterAn) {
  try { return an(INNEN_MELDUNGEN_1220_SCHALTER) === true; } catch { return false; }
}

const txt = (v) => (v == null ? "" : String(v).trim());

/** Le destinataire de la cloche du bureau pour ce profil et ce compte (la forme de legacy App.jsx `glockeWer`) ; null sans profil. */
export function glockeWerVon(profil, kontoId = null) {
  const p = txt(profil);
  return p ? { art: "dispo", drole: p, kontoId: txt(kontoId) || null } : null;
}

/** Les portes réelles (chargées à la demande : la cloche est déjà dans l'app, aucun morceau de plus au démarrage de la ville). */
export async function meldungenPortenLaden() {
  const [r, h, q] = await Promise.all([import("../../notifications/repository.js"), import("../../notifications/hooks.js"), import("../../../data/queryClient.js")]);
  return {
    schluessel: (who) => r.notifKey(who),
    imCache: (key) => q.queryClient.getQueryData(["notifications", key]),
    lesen: (key, who) => h.glockeGeteiltLesen(key, () => r.notificationsRepository.list(who)),
  };
}

/**
 * Les messages de la cloche de `who` : le cache de la cloche s'il est là, sinon la lecture partagée. → [] | null (non lu).
 * @param {object|null} who  @param {{ porten?: object | () => Promise<object> }} o
 */
export async function innenMeldungenLesen(who, { porten = meldungenPortenLaden } = {}) {
  if (!who) return null;
  try {
    const P = typeof porten === "function" ? await porten() : porten;
    const key = P.schluessel(who);
    const c = P.imCache(key);
    if (Array.isArray(c)) return c;
    const r = await P.lesen(key, who);
    return Array.isArray(r) ? r : null;
  } catch { return null; }
}

// Les portes des bancs (la cloche réelle tire la paie : un banc ne la charge jamais) ; null = les portes réelles.
let PORTEN = null;
export function meldungenPortenSetzen(p) { PORTEN = p || null; }

/** Les domaines qui lisent `meldungen` : Signale ; sous L2, aussi ceux de la lecture « signale » commune. */
export function meldungenDomaene(domaene, an = schalterAn) {
  return domaene === "signale" || (innenSignaleAn(an) && (SIGNALE_LISTE_DOMAENEN.includes(domaene) || SIGNALE_SEKTION_DOMAENEN.includes(domaene)));
}

/** L'identité de la session pour le moteur des intérieurs (host/innenMotor.jsx) : le profil de la ville et le compte connecté. */
export function sitzungsWer(profil, { konto = kontoAktuell } = {}) {
  let k = null; try { k = konto(); } catch { k = null; }
  return glockeWerVon(profil, k);
}

/**
 * Les sources d'un intérieur avec `meldungen` (la cloche de `wer`, l'identité que l'hôte passe en paramètre). Sans `wer` (un appel
 * qui ne la passe pas), AUS, domaine qui ne la lit pas, `meldungen` déjà là, ou lecture tombée → `quellen` lui-même.
 */
export async function innenMeldungenDazu(domaene, quellen, { an = schalterAn, wer = null } = {}) {
  if (!wer || !innenMeldungenAn(an) || !quellen || typeof quellen !== "object" || Array.isArray(quellen) || quellen.meldungen !== undefined || !meldungenDomaene(domaene, an)) return quellen;
  const m = await innenMeldungenLesen(wer, PORTEN ? { porten: PORTEN } : {});
  return Array.isArray(m) ? { ...quellen, meldungen: m } : quellen;
}
