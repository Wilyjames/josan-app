// ============================================================
//  V2 · F16 (compte 2, 19.12.2026) — CANAL CHAT → ÉVÉNEMENT V2 (concept §12.1, §12.2 ; audit L5).
//  Clé zwilling:chat_ereignis_1219 (poste ET serveur, migration 20261219503600). AUS (défaut) : rien n'est bâti, aucun appel.
//
//  Un message marqué « Problem » dans le chat d'une Baustelle (la définition existante : zwillingRegler/q2/chatProblem.js,
//  `problemGemeldetQuelle` — du Mitarbeiter, thème « problem », non lu, lié à la Schicht unique que le plan lui donne ce
//  jour-là) devient UN fait `ereignis` par la MÊME porte zwilling_ereignis_melden (zwillingZustand/assistenten.js,
//  `ereignisEinmal`), sorte `chat_problem`, objet `baustelle`.
//  Ce qui part : la sorte, le HACHAGE de la Baustelle (kurzHash, la même clé que `baustellenende`, n3Emittenten1213.js),
//  le jour du message (frist) et une étiquette fixe. JAMAIS le texte du message (ni copie, ni extrait), ni le nom de la
//  personne, ni le nom de la Baustelle : le serveur bâtit son titre (zwilling_ereignis_titel ignore p_titel).
//  Un problème « ohne Schicht » (aucune Baustelle sûre) n'est PAS émis : rien n'est deviné.
//  Plusieurs messages d'une même Baustelle → un seul fait (le serveur est idempotent sur l'id ; le dernier jour gagne).
// ============================================================
import { useEffect } from "react";
import { readFromKarte } from "../../../lib/schalterKarte.js";
import { kurzHash } from "../../zwillingZustand/kurzHash.js";   // C2-RELECTURE : pur (assistenten.js tirait la paie)
import { ereignisEinmal, einmalTorRpc } from "./einmal.js";   // C2-RELECTURE : même logique, sans la paie (banc einmal-1219)
import { zweiTabsAn, gesichertesRpc } from "./zweiTabs.js";   // C2-ZWEI-TABS-C2 : clé concept:v2_zwei_tabs_c2_1219 (AUS : jamais appelé)

export const CHAT_EREIGNIS_SCHALTER = "zwilling:chat_ereignis_1219";
export const chatEreignisAn = () => { try { return readFromKarte()[CHAT_EREIGNIS_SCHALTER] === "an"; } catch { return false; } };

export const CHAT_EREIGNIS_ART = "chat_problem";
/** Étiquette fixe du poste (le serveur ne la lit pas) — jamais un texte de message. */
export const CHAT_EREIGNIS_TITEL = "Problem im Chat";

const TAG = /^\d{4}-\d{2}-\d{2}$/;
const norm = (v) => String(v == null ? "" : v).trim().replace(/\s+/g, " ").toLowerCase();

/** La référence d'une Baustelle : le hachage de son nom normalisé (le même que baustelleEreignis). "" : aucune. */
export const baustelleRef = (name) => { const n = norm(name); return n ? kurzHash(`baustelle|${n}`) : ""; };

/**
 * Les événements à émettre, depuis la file « problem_gemeldet ».
 * @param {Array|null|undefined} probleme  sortie de problemGemeldetQuelle (undefined/null : pas lu → null)
 * @returns {Array|null} [{ art, objektArt, objektRef, titel, frist }] — trié par référence ; null si rien n'a été lu
 */
export function chatEreignisse(probleme) {
  if (!Array.isArray(probleme)) return null;
  const proRef = new Map();
  for (const p of probleme) {
    if (!p || !p.schicht) continue;                         // « ohne Schicht » : pas de Baustelle sûre → rien
    const ref = baustelleRef(p.baustelle);
    if (!ref) continue;
    const frist = TAG.test(String(p.tag || "")) ? String(p.tag) : null;
    const alt = proRef.get(ref);
    if (alt === undefined || (frist && (!alt || frist > alt))) proRef.set(ref, frist);
  }
  return [...proRef.keys()].sort().map((ref) => Object.freeze({
    art: CHAT_EREIGNIS_ART, objektArt: "baustelle", objektRef: ref, titel: CHAT_EREIGNIS_TITEL, frist: proRef.get(ref),
  }));
}

let BANK_RPC = null;
/** Bancs seulement : la porte RPC du poste remplacée par un témoin (null : la vraie). */
export function _chatEreignisRpcFuerBank(fn) { BANK_RPC = typeof fn === "function" ? fn : null; }

/** Émet un événement (clé AN). Ne lève jamais ; rend la promesse de ereignisEinmal, ou null. */
export function chatEreignisMelden(e, opt = {}) {
  const { chatAn = chatEreignisAn, ...rest } = opt;
  try {
    if (!e || !chatAn()) return null;
    const basis = zweiTabsAn() ? rest.rpc || BANK_RPC || einmalTorRpc() : null;   // C2-ZWEI-TABS-C2 : AUS → null, l'appel d'hier
    return Promise.resolve(ereignisEinmal(e, { ...(BANK_RPC ? { rpc: BANK_RPC } : null), ...rest, ...(basis ? { rpc: gesichertesRpc(basis) } : null) })).catch(() => null);
  } catch { return null; }
}

/** Crochet : émet chaque Baustelle une fois. AUS : rien n'est bâti, aucun effet. */
export function useChatEreignisse(probleme) {
  const an = chatEreignisAn();
  const liste = an ? chatEreignisse(probleme) : null;
  const sig = Array.isArray(liste) && liste.length ? JSON.stringify(liste) : "";
  useEffect(() => {
    if (sig) for (const e of JSON.parse(sig)) chatEreignisMelden(e);
  }, [sig]);
}
