// ============================================================
//  27.10.2026 — L'IA DU JOSAN-ASSISTENT : L'APPEL. Il vit HORS de
//  lib/assistent, comme la voix (stimme.js) : le Faktenraum, la formulation
//  et les gestes restent sans réseau (banc s8), et ce module-ci est le seul
//  qui parle au serveur.
//
//  Il ne casse jamais l'assistant : sans serveur, sans clé, hors ligne, en
//  démo, trop lent ou en erreur, il rend `null` et l'assistant répond comme
//  avant. Un serveur qui dit « nicht eingerichtet » (503) éteint l'appel pour
//  la session — on ne redemande pas à chaque phrase.
// ============================================================
import { pseudonymisieren, zuruecksetzen } from "../../lib/ki/pseudonym.js";
import { kiAnfrage, kiAntwortLesen, uebersetzungAnfrage, uebersetzungLesen, KI_ZIELE, KI_MAX_TEXT } from "../../lib/ki/kiVertrag.js";
//  SMART CH13 · 12.11.2026 (PLAN-SMART-1112) — LA FRONTIÈRE DES DONNÉES.
//  V5 §15 réponse 4 (07.10) dit « aucun modèle » ; cet appel date du 27.10.
//  RIEN N'EST RETIRÉ avant la décision du propriétaire
//  (docs/smart/CH13-FRONTIERE-DES-DONNEES.md). Le retrait est prêt derrière
//  `read_from["smart.kein_modell"]` : « ein » = aucun appel, aucune
//  pseudonymisation, `kiBereit()` faux ; absent (défaut) = comme aujourd'hui.
import { smartSchalterAn, SMART_SCHALTER } from "../smart/schalter.js";
const keinModell = () => smartSchalterAn(SMART_SCHALTER.KEIN_MODELL);

export const KI_FUNKTION = "assistent-ki";
export const KI_ZEITLIMIT_MS = 12000;

let aus = false;
/** Pour les bancs : rallume l'appel. */
export function kiZuruecksetzen() { aus = false; }
export const kiBereit = () => !aus && !keinModell();

async function standardAufruf(body) {
  const { supabase } = await import("../../supabase.js");
  if (!supabase || !supabase.functions) return { error: { status: 0 } };
  return supabase.functions.invoke(KI_FUNKTION, { body });
}

//  Audit 11.11.2026 : la minuterie se rend dès que l'appel a répondu (elle
//  restait armée 12 s après chaque question, une par phrase non comprise).
const mitZeitlimit = (p, ms) => {
  let uhr = null;
  const limit = new Promise((res) => { uhr = setTimeout(() => res({ error: { status: 408 } }), ms); });
  return Promise.race([Promise.resolve(p).finally(() => clearTimeout(uhr)), limit]);
};

/**
 *  « Comment la maison dirait-elle cela ? »
 *  @returns `{ auswahl: [phrase, phrase], gesendet }` quand deux lectures sont possibles ; sinon `{ satz, gesendet }` — la phrase reformulée, noms rendus, et ce
 *           qui est réellement parti (pour l'afficher) ; ou `null`.
 */
export async function kiUmschreiben(frage, { woerter = null, sprache = "de", heute = null, kontext = null,
  aufruf = standardAufruf, zeitlimit = KI_ZEITLIMIT_MS } = {}) {
  if (keinModell()) return null;   // CH13 : avant toute pseudonymisation et tout appel
  if (aus) return null;
  const { text, karte } = pseudonymisieren(frage, woerter);
  //  S5 24.12.2026 (ordre du Chef) : les 38 phrases du catalogue de ce profil les plus proches ; le module ne se charge qu'ici, à la première phrase non comprise.
  let beispiele = null; if (kontext) try { beispiele = (await import("../../lib/ki/beispiele1224.js")).beispieleFuer(text, kontext); } catch { beispiele = null; }
  const body = kiAnfrage({ frage: text, sprache, heute, beispiele });
  if (!body.frage) return null;
  let r;
  try { r = await mitZeitlimit(aufruf(body), zeitlimit); } catch { return null; }
  const status = r && r.error ? (r.error.status || (r.error.context && r.error.context.status) || 0) : 200;
  if (status === 503 || status === 404) { aus = true; return null; }
  if (!r || r.error || !r.data) return null;
  const a = kiAntwortLesen(r.data, text);
  //  « enno » revient « Enno Sandmark » quand un seul nom de la maison le porte : la phrase relue nomme la bonne personne.
  for (const [j, wort] of Object.entries(karte)) { const l = /^⟦P/.test(j) ? woerter && woerter.personen : /^⟦B/.test(j) ? woerter && woerter.baustellen : null, w = wort.toLowerCase(), da = [...new Set((l || []).filter((n) => String(n).toLowerCase() === w || String(n).toLowerCase().split(/[\s,/()]+/).includes(w)))]; if (da.length === 1) karte[j] = da[0]; }
  if (!a) return null; const { pruefen } = await import("../../lib/ki/pruefen1224.js"), p = pruefen(text, a, { jetzt: heute ? `${String(heute).slice(0, 10)}T12:00:00` : null }), zurueck = (x) => zuruecksetzen(x, karte);
  if (p.art === "wahl") return { auswahl: p.saetze.map(zurueck), gesendet: text }; if (p.art === "fehlt") return { fehlt: zurueck(p.sinn), gesendet: text };
  if (p.art !== "nimm") return a.art === "unklar" || a.art === "umschreibung" ? (kontext ? { unklar: true, gesendet: text } : null) : null;
  return { satz: zurueck(p.satz), gesendet: text };
}

/**
 *  24.12.2026 (ordre du Chef, kom-a3) — un message allemand dans la langue d'une personne, par la même fonction et les mêmes protections que
 *  `kiUmschreiben` : l'interrupteur d'abord, puis les noms, e-mails, numéros et montants remplacés avant l'envoi et remis après.
 *  @returns `{ text, gesendet }`, ou `{ grund }` ("aus" | "zu_lang" | "nicht_da" | "unsicher") : rien n'est deviné, rien ne part.
 */
export async function kiUebersetzen(deutsch, ziel, { woerter = null, aufruf = standardAufruf, zeitlimit = KI_ZEITLIMIT_MS } = {}) {
  if (keinModell() || aus) return { grund: "aus" }; if (!Object.hasOwn(KI_ZIELE, ziel)) return { grund: "sprache" };
  const { text, karte } = pseudonymisieren(deutsch, woerter); const body = uebersetzungAnfrage(text, ziel); if (!body.text || body.text.length > KI_MAX_TEXT) return { grund: "zu_lang" };
  let r; try { r = await mitZeitlimit(aufruf(body), zeitlimit); } catch { return { grund: "nicht_da" }; } if (!r || r.error || !r.data) return { grund: "nicht_da" };
  const t = uebersetzungLesen(r.data, text); return t ? { text: zuruecksetzen(t, karte), gesendet: text } : { grund: "unsicher" };
}
