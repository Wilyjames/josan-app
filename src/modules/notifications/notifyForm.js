// ============================================================
//  08.10.2026, lot 522 (LAUF 3, jour zéro, staging) : LA FORME QUE LA
//  FONCTION `notify` EXIGE, ÉCRITE UNE FOIS, CÔTÉ CLIENT.
//
//  Constat : au « Fahrzeug speichern » du profil Fuhrpark, l'appel à
//  `functions/v1/notify` revenait en 400, et personne ne le savait.
//  `supabase.functions.invoke` ne JETTE pas sur un refus : il rend
//  `{ error }`, et les deux appels du miroir (`spiegleNotifTabelle`,
//  `pushRueckzug`) ne le lisaient pas. Le 400 n'existait que dans l'onglet
//  réseau.
//
//  Ce que la fonction refuse en 400 (supabase/functions/notify/index.ts) :
//    « an/titel fehlen »            : adresse vide, ou titre vide ;
//    « an: unbekanntes Format »     : ni ma:, ni dispo, ni dispo:, ni konto: ;
//    « an: unbekannte Konto-Id »    : konto:<id> dont l'id n'est pas un uuid.
//  La cloche de la maison, elle, admet un avis qui n'a qu'un texte (l'audit
//  477 compte comme cloche tout littéral qui porte `titel` OU `text`) : le
//  miroir envoyait donc des formes que la cloche juge bonnes et que la
//  fonction refuse.
//
//  Deux règles, ici et seulement ici :
//   ① le corps envoyé porte la forme exigée : le titre manquant est pris au
//     texte, puis au type ; on n'invente rien d'autre ;
//   ② ce que la fonction refuserait de toute façon ne part pas, et le refus
//     se DIT (« un refus exige son motif ») : le motif est le mot même que la
//     fonction aurait rendu, pour que le journal et l'écran lisent la même
//     chose.
//  Module pur : le banc le lit sans Supabase.
// ============================================================

const clean = (s) => String(s ?? "").trim();
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
/** C15 · E22/38-15 : das einzige Profil-Token, das `dispo:<drole>` tragen darf. */
export const DROLE_TOKEN = /^[A-Za-z0-9_-]{1,60}$/;

/** Le corps que le miroir envoie à `notify` pour un avis de la cloche. */
export function notifyKoerper(n) {
  const x = n || {};
  const titel = (clean(x.titel) || clean(x.text) || clean(x.typ)).slice(0, 200);
  return {
    an: clean(x.an), typ: x.typ, prioritaet: x.prioritaet,
    titel, text: x.text,
    ziel: x.ziel || null, id: x.id || null,
    // 06.11.2026 · Dispo-Team, Erinnerung : erst ab dann in Glocke und Push (Migration 20261106140000).
    ...(x.sichtbarAb && Number.isFinite(Date.parse(x.sichtbarAb)) ? { sichtbarAb: new Date(x.sichtbarAb).toISOString() } : {}),
  };
}

/** Le refus que la fonction rendrait à ce corps, ou `null` s'il passe.
 *  Réplique exacte des trois 400 de supabase/functions/notify/index.ts. */
export function notifyKoerperFehler(k) {
  const an = clean(k && k.an);
  const titel = clean(k && k.titel);
  if (!an || !titel) return "an/titel fehlen";
  if (an.startsWith("konto:")) {
    const id = an.slice(6);
    if (!id) return "an: unbekanntes Format";
    if (!UUID_RE.test(id)) return "an: unbekannte Konto-Id";
    return null;
  }
  // C15 · E22/38-15 (K1E-03) : `dispo:<drole>` trägt EIN Profil-Token —
  // dasselbe Muster wie in notify/index.ts, sonst dasselbe Wort.
  if (an.startsWith("dispo:")) return DROLE_TOKEN.test(an.slice(6)) ? null : "an: unbekanntes Format";
  if (an.startsWith("ma:") || an === "dispo") return null;
  return "an: unbekanntes Format";
}

// ---- Le refus se dit : un événement de fenêtre, qu'un écran porte ----
export const NOTIFY_ABGEWIESEN = "josan:notify-abgewiesen";
const zuletzt = new Map(); // motif -> instant : une rafale ne fait qu'un message
const RUHE_MS = 30 * 1000;

/** Annonce un refus du miroir `notify` (console ET écran, une fois par
 *  motif et par demi-minute). `status` vaut 0 quand le refus est local
 *  (l'appel n'est pas parti). */
export function notifyAbweisungMelden({ grund, status = 0, typ = null, an = null } = {}, jetzt = Date.now()) {
  const g = clean(grund) || "Edge Function fehlgeschlagen";
  console.warn(`[notifications] notify abgewiesen${status ? " (HTTP " + status + ")" : " (nicht gesendet)"}: ${g}`, typ, an);
  const vorher = zuletzt.get(g);
  if (vorher != null && jetzt - vorher < RUHE_MS) return false;
  zuletzt.set(g, jetzt);
  try {
    if (typeof window !== "undefined" && typeof window.dispatchEvent === "function")
      window.dispatchEvent(new CustomEvent(NOTIFY_ABGEWIESEN, { detail: { grund: g, status, typ, an } }));
  } catch { /* pas de fenêtre : la console a parlé */ }
  return true;
}
/** Le banc remet la mémoire des rafales à zéro. */
export function _notifyAbweisungVergessen() { zuletzt.clear(); }
