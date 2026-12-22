// ============================================================
//  V2 · RESSOURCEN · bettAbzug1222.js (C2-LUECKEN-A, 22.12.2026) — LE MÊME LIT JAMAIS RETIRÉ DEUX FOIS (concept 7.8).
//  « Pour chaque nuit locale … affecter au plus un occupant par lit disponible. » « Éviter le double retrait … Elle ne consomme pas
//  une deuxième fois le lit … En cas d'identité ambiguë, demander le rapprochement. » Clé fix:v2_bett_doppelabzug_1222 (AUS).
//  Quatre défauts de betten.js, chacun avec son banc :
//   1. même personne, même nuit, deux engagements, pas encore de Belegung : deux lits libres étaient retirés → un seul ;
//   2. deux Belegungen de la même tête dans la même maison la même nuit : deux lits comptés pris → un seul ;
//   3. plus de personnes nommées que de lits (sans lit nommé) : toutes « nachgewiesen » → aucune de celles sans lit ;
//   4. la même personne dans deux maisons : « nachgewiesen » → un lit existe, mais il faut dire lequel (« Abgleich nötig »).
//  Fiche : docs/schalter/fix-v2-bett-doppelabzug-1222.md. PUR (le lecteur de clé de schalterKarte.js est pur).
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { bettenListe, selbeKopf } from "../../unterkunft/logic.js";

export const V2_BETT_DOPPELABZUG_1222 = "fix:v2_bett_doppelabzug_1222";
export const bettAbzugAn = () => { try { return schalterAn(V2_BETT_DOPPELABZUG_1222) === true; } catch { return false; } };

export const BETT_ABZUG_TEXT = Object.freeze({
  UEBERBELEGT: "Mehr Personen als Betten eingetragen — Abgleich nötig",
  ZWEI_HAEUSER: "In zwei Häusern eingetragen — Abgleich nötig, welches Bett gilt",
  OHNE_NAMEN: "Eine Reservierung ohne Namen und ohne Baustelle ist da — Abgleich nötig, für wen sie gilt",
});

const text = (s) => String(s == null ? "" : s).trim();
const norm = (s) => text(s).toLowerCase().replace(/\s+/g, " ");
const benannt = (b) => !!(text(b && b.maId) || text(b && b.name));
const STORNO = /storn|abgesagt|annul/i;

/** Même règle que l'écran Team (naechteJePerson) : un statut annulé ne tient aucun lit (R43). */
export const nichtStorniert = (b) => !STORNO.test(text(b && b.status));

/** Une tête une fois (selbeKopf), une réservation sans nom chacune : les lits réellement pris. */
export function koepfeEinmal(belegungen = []) {
  const koepfe = [];
  let ohneNamen = 0;
  for (const b of belegungen) {
    if (!benannt(b)) { ohneNamen += 1; continue; }
    if (!koepfe.some((k) => selbeKopf(k, b))) koepfe.push(b);
  }
  return { koepfe, belegt: koepfe.length + ohneNamen };
}

/**
 * Les Belegungen nommées SANS lit nommé qui ne tiennent pas dans la maison cette nuit-là : personne ne peut dire laquelle a le lit,
 * donc aucune n'est prouvée. Nombre de lits inconnu (0) → rien n'est jugé.
 * → { zuViele: Set(Belegung), personen, betten }
 */
export function ueberbelegt(haus, belegungen = []) {
  const betten = bettenListe(haus).length;
  const { koepfe } = koepfeEinmal(belegungen);
  if (!betten || koepfe.length <= betten) return { zuViele: new Set(), personen: koepfe.length, betten };
  const bettVon = (k) => belegungen.map((b) => (selbeKopf(b, k) ? norm(b.bett) : "")).find(Boolean) || "";
  const mitBett = new Set(koepfe.map(bettVon).filter(Boolean));
  const ohne = koepfe.filter((k) => !bettVon(k));
  const rest = Math.max(0, betten - mitBett.size);
  const zuViele = new Set(ohne.length > rest ? belegungen.filter((b) => benannt(b) && ohne.some((k) => selbeKopf(k, b))) : []);
  return { zuViele, personen: koepfe.length, betten };
}

/** La clé « cette personne, cette nuit » ; anonyme → null (jamais rapproché). */
export const personNacht = (p, nacht) => (p && !p.anonym && (text(p.maId) || text(p.name)) ? `${text(p.maId) || `name:${norm(p.name)}`}|${nacht}` : null);
