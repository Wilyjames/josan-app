// ============================================================
//  REV-LN 1111 · décision n° 15 (anforderungen D2, ordre de Proprietaire) —
//  UNE ANFORDERUNG « LEISTUNGSNACHWEIS SENDEN » SE FERME AU DÉPÔT.
//
//  Après un dépôt RÉUSSI (`lnRepository.einreichen`), la demande ouverte
//  « ln_anfordern » du Mitarbeiter (team_fuer_dich_lesen().offen, la plus
//  ancienne Frist d'abord) reçoit la réponse `{ beleg: <fileId> }` — la seule
//  réponse qui la ferme (D2 : jamais sans pièce).
//
//  INTERRUPTEUR AUS par défaut : `read_from["ln:anforderung_schliessen"] = "ein"`.
//  À AUS rien ne change (la demande reste ouverte comme aujourd'hui). Best-effort :
//  un échec ne touche jamais le dépôt (rien n'est rejeté, rien n'est réécrit).
//  Runbook : docs/schalter/ln-anforderung-schliessen.md.
// ============================================================
import { readFromKarte } from "../../data/backendFlag.js";
import { istNetzAusfall as netzWeg } from "../../lib/netzAusfall.js";

export const LN_ANFORDERUNG_SCHALTER = "ln:anforderung_schliessen";

export function lnAnforderungSchliessenAn(karte = readFromKarte()) {
  return !!karte && karte[LN_ANFORDERUNG_SCHALTER] === "ein";
}

// ============================================================
//  MA-TELEFON 23.12.2026 — DÉPOSÉ SANS RÉSEAU, LA DEMANDE NE SE FERMAIT JAMAIS. Photo et ligne partent seules au retour du
//  réseau, mais l'appel d'ici était perdu : le MA restait sommé d'envoyer un Nachweis déjà livré. Une panne de réseau note donc
//  { fileId, am, konto } sur le téléphone ; le retour du réseau rejoue la MÊME règle, pour le même compte, et seulement sur une
//  demande née AVANT le dépôt. Un refus du serveur ne se rejoue pas.
// ============================================================
const MERK = "ln:anforderung_nachholen", MERK_MAX = 20;
const lager = () => { try { return typeof localStorage === "undefined" ? null : localStorage; } catch { return null; } };
const merkLesen = (l) => { try { const w = JSON.parse(l.getItem(MERK) || "[]"); return Array.isArray(w) ? w.filter((x) => x && x.fileId) : []; } catch { return []; } };
const merkSetzen = (l, liste) => { try { if (liste.length) l.setItem(MERK, JSON.stringify(liste.slice(-MERK_MAX))); else l.removeItem(MERK); } catch { /* Speicher voll : wie früher, die Anforderung bleibt offen */ } };
async function kontoJetzt() {
  try { const { supabase } = await import("../../supabase.js"); const s = await supabase.auth.getSession(); return (s && s.data && s.data.session && s.data.session.user && s.data.session.user.id) || null; } catch { return null; }
}
/** « anf-<ms en base 36>-… » : l'heure de naissance de la demande, ou null. */
const geboren = (id) => { const m = /^anf-([0-9a-z]{7,9})-/.exec(String(id || "")); return m ? parseInt(m[1], 36) : null; };

async function schliessen(fileId, r, am = null) {
  const lesung = await r.fuerDich();
  const offen = ((lesung && lesung.offen) || []).filter((a) => a && a.id && a.typ === "ln_anfordern" && !(am && geboren(a.id) > am))
    .sort((a, b) => String(a.frist || "9999").localeCompare(String(b.frist || "9999")));
  if (!offen.length) return null;
  await r.antworten(offen[0].id, { beleg: fileId });
  return offen[0].id;
}
const porte = async (repo) => repo || (await import("../anforderungen/anforderungen.js")).anforderungenRepository;

/** Rend l'id de la demande fermée, ou null (AUS, rien d'ouvert, échec). */
export async function lnAnforderungSchliessen({ fileId, repo = null, an = lnAnforderungSchliessenAn(), konto = kontoJetzt, speicher = lager() } = {}) {
  if (!an || !fileId) return null;
  const am = Date.now();
  try { return await schliessen(fileId, await porte(repo)); }
  catch (e) {
    console.warn("[ln] Anforderung schließen", e);
    if (speicher && netzWeg(e)) { const k = await konto(); if (k) merkSetzen(speicher, [...merkLesen(speicher).filter((x) => x.fileId !== fileId), { fileId, am, konto: k }]); }
    return null;
  }
}

let lauf = null;
/** Le réseau est revenu : les dépôts notés ferment leur demande. Rend le nombre de demandes fermées. */
export function lnAnforderungNachholen(opt = {}) {
  if (!lauf) lauf = nachholen(opt).finally(() => { lauf = null; });
  return lauf;
}
async function nachholen({ repo = null, an = lnAnforderungSchliessenAn(), konto = kontoJetzt, speicher = lager() } = {}) {
  if (!an || !speicher || !merkLesen(speicher).length) return 0;
  const k = await konto(); if (!k) return 0;
  let zu = 0;
  for (const x of merkLesen(speicher)) {
    if (x.konto !== k) continue;   // un téléphone partagé : chacun ferme les siennes
    try { if (await schliessen(x.fileId, await porte(repo), x.am)) zu++; }
    catch (e) { if (netzWeg(e)) break; console.warn("[ln] Anforderung nachholen", e); }
    merkSetzen(speicher, merkLesen(speicher).filter((y) => y.fileId !== x.fileId));
  }
  return zu;
}
// 4 s : la photo et la ligne passent d'abord.
const bald = () => { setTimeout(() => { lnAnforderungNachholen().catch(() => {}); }, 4000); };
if (typeof window !== "undefined" && window.addEventListener) { window.addEventListener("online", bald); bald(); }
