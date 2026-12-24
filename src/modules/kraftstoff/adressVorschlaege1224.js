// Z5 · 24.12.2026 — EINE ADRESSE TIPPEN : ERST, WAS DIE APP SCHON KENNT. Clé `fix:tank_adressen_bekannt_1224` (AUS : comme hier, chaque pause de frappe
// part chez photon). AN : les adresses déjà lues pour cette personne (ses Schichten et Baustellen, son logement, ses demandes d'avant, son départ, ce que
// geo.js vient de trouver) ; le service de dehors seulement si aucune ne correspond, après une pause plus longue. Aucune lecture de plus.
// Fiche : docs/schalter/fix-tank-adressen-bekannt-1224.md
import { clean } from "../../lib/format.js";
import { readFromKarte } from "../../lib/schalterKarte.js";
import { queryClient } from "../../data/queryClient.js";
import { adresseGenau } from "./logic.js";

export const TANK_ADRESSEN_SCHALTER = "fix:tank_adressen_bekannt_1224";
export const tankAdressenAn = () => { try { return readFromKarte()[TANK_ADRESSEN_SCHALTER] === "an"; } catch { return false; } };
/** La pause avant de demander au dehors ; en dessous de AB_ZEICHEN, rien. */
export const PAUSE_MS = 900, AB_ZEICHEN = 4, MAX = 5;

const flach = (s) => clean(s).toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss").normalize("NFD").replace(/[\u0300-\u036f]/g, "")
  .replace(/str(asse|\.)?(?=[\s,\d]|$)/g, "str").replace(/[^a-z0-9]+/g, " ").trim();

/** Les adresses connues, une fois chacune : { v: adresse, l: nom à montrer }. Seules celles que la fiche accepte (adresseGenau) : jamais une proposition refusée ensuite. */
export function bekannteAdressen({ schichten = [], baustellenAdr = {}, haeuser = [], anfragen = [], start = "", gefunden = [] } = {}) {
  const out = new Map(), arr = (x) => (Array.isArray(x) ? x : []);
  const dazu = (adresse, name = "") => { const v = clean(adresse), k = flach(v); if (v && !out.has(k) && adresseGenau(v)) out.set(k, { v, l: clean(name) }); };
  for (const s of arr(schichten)) dazu(s && s.zielAdresse, s && s.baustelle);
  for (const h of arr(haeuser)) dazu(h && h.adresse, h && (h.name || h.bezeichnung));
  dazu(start);
  for (const a of arr(anfragen)) if (a) { dazu(a.startAdresse); dazu(a.zielAdresse); for (const u of arr(a.umwege)) dazu(u && u.adresse); }
  for (const [name, adresse] of Object.entries(baustellenAdr || {})) if (typeof adresse === "string") dazu(adresse, name);
  for (const g of arr(gefunden)) dazu(g);
  return [...out.values()];
}
/** Chaque mot tapé commence un mot de l'adresse ou du nom ; dans l'ordre des sources, cinq au plus. */
export function passende(liste, text) {
  const worte = flach(text).split(" ").filter(Boolean); if (clean(text).length < AB_ZEICHEN || !worte.length) return [];
  return liste.filter(({ v, l }) => { const w = flach(`${v} ${l}`).split(" "); return worte.every((x) => w.some((y) => y.startsWith(x))); }).slice(0, MAX);
}
/** Son logement d'aujourd'hui, par l'id de sa fiche, seulement si un autre écran l'a déjà lu (Heute, son Zwilling) : rien n'est demandé ici. */
export function hausHeute(maId, heute, liste = queryClient.getQueryData(["unterkunft", "liste"]) || queryClient.getQueryData(["unterkunft"])) {
  if (!maId || !Array.isArray(liste)) return [];
  return liste.filter((u) => u && Array.isArray(u.belegungen) && u.belegungen.some((b) => b && b.maId === maId && String(b.von || "") <= heute && (!b.bis || String(b.bis) >= heute)));
}
