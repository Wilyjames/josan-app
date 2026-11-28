// ============================================================
//  TAGESBERICHT · ANHÄNGE — LE NOYAU DU PROCESSUS QUI VIDE LA FILE D'EFFACEMENT (décision de la propriétaire, 28.11.2026).
//  JS pur, SANS import : le même fichier est chargé par l'edge (Deno, index.ts) et par le banc (vitest + PGlite),
//  comme supabase/functions/ks-schaetz-waechter/kern.js.
//
//  LA FILE : public.tagesbericht_anhang_loeschauftraege (20261128150000 ①) — (bucket, pfad, groesse, eingereiht_am).
//  Y entrent : la purge Q5 (tagesbericht_aufbewahrung_purgen, 150000 ③, clé tagesbericht:aufbewahrung_loeschen) et le
//  retrait par l'auteur (tagesbericht_anhang_archivieren, Art. 17, 20261128300000). SQL ne peut pas retirer un objet
//  de storage.objects (déclencheur storage.protect_delete) : ce processus le fait par l'API Storage, en service_role.
//
//  UN PASSAGE (loeschLauf) :
//   ① BORNÉ : au plus `menge` lignes (défaut STANDARD_MENGE, plafond MAX_MENGE), les plus anciennes d'abord ;
//   ② PRUDENT : rien hors du bucket `tagesbericht-anhang`, rien dont le chemin n'a pas la forme posée par
//      tagesbericht_anhang_anmelden (uuid de compte / AAAA-MM-JJ / uuid.ext) — une telle ligne reste (« ungueltig ») ;
//      la ligne de la file n'est effacée qu'APRÈS le succès du retrait ; un échec du Storage la laisse pour le passage
//      suivant ;
//   ③ IDEMPOTENT : un fichier déjà absent compte comme retiré (l'API rend une liste vide, ou un « not found ») ; un
//      retrait réussi dont l'effacement de la ligne échoue est rejoué au passage suivant sans dommage ;
//   ④ JOURNALISÉ SANS NOM : `protokoll` ne reçoit que des nombres et des genres d'erreur (statut, nom technique) —
//      jamais un chemin, un nom de fichier ni un message d'erreur brut (qui pourrait citer le chemin) ;
//   ⑤ JAMAIS BLOQUÉ (DSGVO2, 28.11.2026, décision du coordinateur) : avant, une ligne qui échouait sans cesse revenait
//      en tête à chaque passage (tri par eingereiht_am) — 25 échecs permanents bloquaient toute la file. Désormais
//      chaque échec (Storage, ou chemin hors forme) est compté par `fehlschlag` (20261128410000 : versuche,
//      letzter_versuch) ; `holen` (tagesbericht_anhang_loeschauftraege_holen) passe d'abord les lignes jamais essayées,
//      puis celles essayées le plus anciennement ; après VERSUCHE_MAX échecs la ligne est MISE DE CÔTÉ (beiseite_am) —
//      jamais effacée, plus servie, comptée au journal (`beiseite_neu`, et `beiseite` par `stand`). Sans `fehlschlag`
//      (ancien branchement), le passage se comporte comme avant.
//  Aucun interrupteur : la file ne se remplit que par une suppression déjà décidée (purge réelle, ou geste Art. 17
//  sous tagesbericht:anhang). La clé tagesbericht:aufbewahrung_loeschen n'est ni lue ni touchée.
// ============================================================
export const BUCKET = "tagesbericht-anhang";
export const STANDARD_MENGE = 25;
export const MAX_MENGE = 100;
export const FUNKTION_VERSION = "tagesbericht-anhang-loeschen 2026-11-28.2";
/** Après tant d'échecs, une ligne est mise de côté (la règle vit en SQL : tagesbericht_anhang_loeschauftrag_fehlschlag, 410000). */
export const VERSUCHE_MAX = 10;
/** La forme exacte de tagesbericht_anhaenge.pfad (check de 20261127120000 ②). */
export const PFAD_RE = /^[0-9a-f-]{36}\/[0-9]{4}-[0-9]{2}-[0-9]{2}\/[0-9a-f-]{36}\.(pdf|jpg|png|heic|docx|xlsx)$/;

/** La borne d'un passage : un entier de 1 à MAX_MENGE ; illisible = STANDARD_MENGE. */
export function mengeNorm(m) {
  const n = typeof m === "number" ? Math.trunc(m) : Number.parseInt(String(m ?? ""), 10);
  if (!Number.isFinite(n) || n < 1) return STANDARD_MENGE;
  return Math.min(n, MAX_MENGE);
}

/** Une ligne de la file que ce processus a le droit de traiter. */
export function auftragGueltig(a) {
  return !!a && a.bucket === BUCKET && typeof a.pfad === "string" && PFAD_RE.test(a.pfad);
}

/** Le genre d'une erreur, pour le journal : statut et nom technique, JAMAIS le message. */
export function fehlerArt(e) {
  if (!e || typeof e !== "object") return { status: null, name: "Fehler" };
  const s = e.statusCode ?? e.status ?? null;
  const status = s == null || s === "" ? null : Number.isFinite(Number(s)) ? Number(s) : null;
  const name = typeof e.name === "string" && /^[A-Za-z][A-Za-z0-9_]{0,40}$/.test(e.name) ? e.name : "Fehler";
  return { status, name };
}

/** Un nombre entier ≥ 0 pour le journal, sinon null (jamais un texte). */
function zahlOderNull(x) {
  const n = Number(x);
  return Number.isInteger(n) && n >= 0 ? n : null;
}

/** « Déjà absent » : l'API Storage dit 404 / not found. */
export function istNichtGefunden(e) {
  if (!e || typeof e !== "object") return false;
  const s = Number(e.statusCode ?? e.status);
  if (s === 404) return true;
  const t = String(e.error ?? e.code ?? "");
  return /^(not_?found|NoSuchKey|object_?not_?found)$/i.test(t);
}

/**
 * Un passage.
 *  holen(menge)            → [{ bucket, pfad }] : au plus `menge` lignes servies (jamais essayées d'abord, puis
 *                             essayées le plus anciennement ; jamais une ligne mise de côté)
 *  entfernen(bucket, pfad) → { entfernt: boolean } (faux = l'objet n'était plus là) | { fehler } ; peut lever
 *  austragen(bucket, pfad) → efface la ligne de la file ; peut lever
 *  fehlschlag(bucket, pfad)→ (facultatif) compte un échec ; rend { versuche, beiseite } ; peut lever
 *  stand()                 → (facultatif) { offen, beiseite } : des nombres, pour le journal ; peut lever
 *  protokoll(eintrag)      → un objet de nombres et de genres d'erreur (jamais un chemin ni un nom)
 */
export async function loeschLauf({ holen, entfernen, austragen, fehlschlag, stand, protokoll = () => {}, menge } = {}) {
  const n = mengeNorm(menge);
  const r = { version: FUNKTION_VERSION, menge: n, geholt: 0, entfernt: 0, schon_weg: 0, ausgetragen: 0, fehler: 0, ungueltig: 0, beiseite_neu: 0, mehr: false };
  const zaehlen = async (a) => {                                      // un échec compté ; jamais l'arrêt du passage
    if (typeof fehlschlag !== "function") return;
    try { const f = await fehlschlag(a.bucket, a.pfad); if (f && f.beiseite === true) r.beiseite_neu += 1; } catch (e) {
      melde({ ereignis: "fehlschlag_fehler", ...fehlerArt(e) });
    }
  };
  const melde = (x) => { try { protokoll(x); } catch { /* le journal ne casse jamais le passage */ } };
  if (typeof holen !== "function" || typeof entfernen !== "function" || typeof austragen !== "function") {
    melde({ ereignis: "nicht_angeschlossen" });
    return { ...r, ok: false, grund: "nicht angeschlossen" };
  }
  let auftraege;
  try { auftraege = await holen(n); } catch (e) {
    melde({ ereignis: "holen_fehler", ...fehlerArt(e) });
    return { ...r, ok: false, grund: "Warteschlange nicht lesbar" };
  }
  auftraege = Array.isArray(auftraege) ? auftraege.slice(0, n) : [];
  r.geholt = auftraege.length;
  r.mehr = auftraege.length >= n;
  for (const a of auftraege) {
    if (!auftragGueltig(a)) { r.ungueltig += 1; await zaehlen(a || {}); continue; }   // jamais touché ; la ligne reste (comptée)
    let erg;
    try { erg = await entfernen(a.bucket, a.pfad); } catch (e) { erg = { fehler: e }; }
    if (erg && erg.fehler) {
      if (!istNichtGefunden(erg.fehler)) {                            // échec réel : la ligne reste, l'échec compté
        r.fehler += 1;
        melde({ ereignis: "entfernen_fehler", ...fehlerArt(erg.fehler) });
        await zaehlen(a);
        continue;
      }
      r.schon_weg += 1;
    } else if (erg && erg.entfernt === false) r.schon_weg += 1;
    else r.entfernt += 1;
    try { await austragen(a.bucket, a.pfad); r.ausgetragen += 1; } catch (e) {
      r.fehler += 1;                                                  // le fichier est parti ; la ligne reviendra
      melde({ ereignis: "austragen_fehler", ...fehlerArt(e) });
    }
  }
  const ok = r.fehler === 0;
  let st = null;
  if (typeof stand === "function") {
    try { const s = await stand(); if (s && typeof s === "object") st = { offen: zahlOderNull(s.offen), beiseite: zahlOderNull(s.beiseite) }; }
    catch (e) { melde({ ereignis: "stand_fehler", ...fehlerArt(e) }); }
  }
  melde({ ereignis: "lauf", menge: r.menge, geholt: r.geholt, entfernt: r.entfernt, schon_weg: r.schon_weg,
    ausgetragen: r.ausgetragen, fehler: r.fehler, ungueltig: r.ungueltig, beiseite_neu: r.beiseite_neu, mehr: r.mehr,
    ...(st ? { offen: st.offen, beiseite: st.beiseite } : {}) });
  return { ...r, ...(st ? { offen: st.offen, beiseite: st.beiseite } : {}), ok };
}
