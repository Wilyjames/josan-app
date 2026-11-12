// ============================================================
//  11.11.2026 · LOT G 3 — LE NUMÉRO EST DEMANDÉ AU SERVEUR, LE CALCUL LOCAL
//  RESTE LE REPLI.
//
//  Les numéros de dossier (Lohn-Klärung K-…, Nachtrag N-…, Audit-Mappe AM-…)
//  étaient « le plus haut que je vois + 1 » : deux appareils tirent le même.
//  La migration 20261111107000 pose `nummer_ziehen` (compteur verrouillé par
//  domaine et par zone). Ici, le client TOLÉRANT (le code part en production
//  AVANT la migration) :
//   · interrupteur `read_from["nummern_server"]` autre que "ein" (le défaut) :
//     AUCUN appel, le calcul local d'aujourd'hui, à l'octet ;
//   · fonction absente (PGRST202 / 42883) : calcul local, et l'on ne redemande
//     que dix minutes plus tard ;
//   · serveur qui répond « aus », refuse, ou réseau tombé : calcul local (une
//     saisie hors ligne doit toujours pouvoir naître) ;
//   · le numéro du serveur n'est pris que s'il est STRICTEMENT au-dessus du
//     plus haut numéro que l'on voit (`boden`) — jamais un numéro déjà posé.
//  `boden` (le plus haut numéro existant, vu par ce client) voyage avec la
//  demande : le compteur du serveur part après l'existant, rien n'est
//  renuméroté.
//  Le même geste rejoué (collision → relecture → rejeu) porte la même clé de
//  demande (`anfrageFuer`) et reçoit le même numéro.
//  Banc : src/__tests__/lot-g-1111/server-nummer.test.js
// ============================================================
export const NUMMERN_SCHALTER = "nummern_server";
export const NUMMERN_WIEDER_MS = 10 * 60 * 1000;
const ANFRAGE_LEBT_MS = 5 * 60 * 1000;

let fehltBis = 0;                 // « la fonction manque » : pas de nouvel essai avant cet instant
const offen = new Map();          // signature du geste → { anfrage, bis }
let tuer = null;                  // doublure de banc : { rpc, an }

const funktionFehlt = (e) => !!e && (e.code === "PGRST202" || e.code === "42883" || e.status === 404
  || /could not find the function|function .* does not exist/i.test(String(e.message || "")));

const neueAnfrage = () => ((typeof crypto !== "undefined" && crypto.randomUUID)
  ? crypto.randomUUID()
  : "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => { const r = Math.random() * 16 | 0; return (c === "x" ? r : (r & 0x3 | 0x8)).toString(16); }));

/** La clé de demande d'un geste : la même signature (dans les cinq minutes,
 *  tant que le geste n'a pas abouti) rend la même clé. */
export function anfrageFuer(signatur, jetzt = Date.now()) {
  const s = String(signatur || "");
  for (const [k, v] of offen) if (v.bis <= jetzt) offen.delete(k);
  const da = offen.get(s);
  if (da) return da.anfrage;
  const anfrage = neueAnfrage();
  offen.set(s, { anfrage, bis: jetzt + ANFRAGE_LEBT_MS });
  return anfrage;
}
/** Le geste a abouti : la prochaine demande de même signature est un geste neuf. */
export function anfrageErledigt(signatur) { offen.delete(String(signatur || "")); }

async function standardTuer() {
  const [flag, sb] = await Promise.all([import("../data/backendFlag.js"), import("../supabase.js")]);
  return {
    an: () => flag.readFromKarte()[NUMMERN_SCHALTER] === "ein",
    rpc: async (name, args) => {
      const { data, error, status } = await sb.supabase.rpc(name, args);
      if (error) throw Object.assign(new Error(error.message || name), { code: error.code, status });
      return data;
    },
  };
}

/** Demande le numéro suivant au serveur. Rend un entier > `boden`, ou `null`
 *  (interrupteur AUS, fonction absente, refus, réseau) : l'appelant garde alors
 *  son calcul local. Ne jette jamais. */
export async function nummerZiehen({ domaene, bereich = "", boden = 0, anfrage }, jetzt = Date.now()) {
  try {
    const t = tuer || await standardTuer();
    if (!t.an()) return null;
    if (jetzt < fehltBis) return null;
    const b = Math.max(0, Math.floor(Number(boden) || 0));
    const r = await t.rpc("nummer_ziehen", { p_domaene: domaene, p_bereich: String(bereich || ""), p_boden: b, p_anfrage: anfrage || neueAnfrage() });
    const n = r && r.ok === true ? Number(r.nummer) : NaN;
    return Number.isInteger(n) && n > b ? n : null;
  } catch (e) {
    if (funktionFehlt(e)) fehltBis = jetzt + NUMMERN_WIEDER_MS;
    else console.warn("[nummern] Server-Nummer nicht erhalten — lokale Nummer wie bisher:", String(e && e.message || e));
    return null;
  }
}

/** Banc : pose une porte ({ rpc, an }) ou la retire (null), et remet la mémoire à zéro. */
export function _nummernTuerFuerBank(t) { tuer = t || null; fehltBis = 0; offen.clear(); }
