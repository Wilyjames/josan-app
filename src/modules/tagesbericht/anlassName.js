// ============================================================
//  Z4 · 23.12.2026 — L'ANLASS D'UN ABLAUF, LISIBLE (M5, exercice C2-UEBUNG : « Angebot erstellen … » ne nommait ni client ni chantier).
//  Un Ablauf lancé par un événement porte « zwilling:neuer_auftrag:<empreinte> » : l'app n'envoie au moteur que l'empreinte de l'id
//  (zwillingZustand/n3Emittenten1213.js), jamais un nom. Ici, à la LECTURE seulement, on refait les mêmes empreintes depuis les projets
//  que ce compte a le droit de lire : le nom ne quitte pas le poste et rien n'est réécrit.
//  Pas retrouvé (projet supprimé, pas lu, pas le droit) : la sorte de l'événement en clair, jamais l'empreinte, jamais un nom deviné.
// ============================================================
import { kurzHash } from "../zwillingZustand/kurzHash.js";

const txt = (v) => String(v == null ? "" : v).replace(/\s+/g, " ").trim();
const SORTE = Object.freeze({ neuer_auftrag: "Neuer Auftrag", baustellenende: "Baustellenende", aufnahme: "Neuer Mitarbeiter", nachweis_ablauf: "Nachweis läuft ab" });
const EREIGNIS = /^(?:zwilling:)?([a-z0-9_]+):([0-9a-f]{16})$/;

/** L'événement d'un Anlass → { sorte, ref } ; un texte écrit par une personne → null. */
export function anlassEreignis(anlass) { const m = EREIGNIS.exec(txt(anlass)); return m && SORTE[m[1]] ? { sorte: m[1], ref: m[2] } : null; }
/** Un de ces dossiers attend-il un nom ? Sinon, aucune lecture. */
export const anlassBrauchtNamen = (ketten) => (Array.isArray(ketten) ? ketten : []).some((k) => { const e = anlassEreignis(k && k.kontext && k.kontext.anlass); return !!e && (e.sorte === "neuer_auftrag" || e.sorte === "baustellenende"); });

/** « Titel, Kunde » ; le client n'est pas répété s'il est déjà dans le titre. */
export function projektName(p) {
  const orte = (Array.isArray(p && p.baustellen) ? p.baustellen : []).map(txt).filter(Boolean), titel = txt(p && p.titel) || orte[0] || (txt(p && p.pnr) ? `Projekt ${txt(p.pnr)}` : ""), kunde = txt(p && p.kunde);
  return kunde && !titel.toLowerCase().includes(kunde.toLowerCase()) ? [titel, kunde].filter(Boolean).join(", ") : titel;
}
/** Les projets lus → empreinte → nom. Deux objets différents sous la même empreinte : aucun nom. */
export function anlassNamen(projekte) {
  const m = new Map(), setze = (sorte, roh, name) => { if (!name) return; const k = `${sorte}:${kurzHash(roh)}`; m.set(k, m.has(k) && m.get(k) !== name ? null : name); };
  for (const p of Array.isArray(projekte) ? projekte : []) {
    const id = txt(p && p.id); if (!id) continue;
    for (const roh of [`projekt:${id}`, `projekt|${id}`]) setze("neuer_auftrag", roh, projektName(p));
    for (const b of Array.isArray(p.baustellen) ? p.baustellen : []) if (txt(b)) setze("baustellenende", `baustelle|${txt(b).toLowerCase()}`, txt(b));
  }
  return m;
}
/** L'Anlass d'un événement en clair ; un texte écrit par une personne → null (l'appelant garde le sien). */
export function anlassKlar(anlass, namen = null) {
  const e = anlassEreignis(anlass); if (!e) return null;
  return (namen && namen.get(`${e.sorte}:${e.ref}`)) || SORTE[e.sorte];
}
/** Les noms, lus seulement si un dossier en a besoin. Une lecture tombée : null (la sorte reste). */
export async function anlassNamenLesen(ketten, lesen = async () => (await import("../projekte/repository.js")).projekteRepository.liste()) {
  if (!anlassBrauchtNamen(ketten)) return null;
  try { return anlassNamen(await lesen()); } catch { return null; }
}
