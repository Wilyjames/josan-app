// ============================================================
//  S3-PROFILE · 23.12.2026 — LE SOIR DU MITARBEITER (concept V5 §4.3, §5 ligne
//  1). Son matin existe déjà dans Heute (la prochaine Schicht, le Treffpunkt,
//  ce qui reste à confirmer ou signer). Le soir manquait : demain, où, quand,
//  par quoi commencer, et ce qu'il doit encore faire ce soir. PUR.
//  Lit ce que `lageMitarbeiter` a rendu et le plan de l'hôte, pour CETTE
//  personne. Plan non lu : `gelesen: false`, jamais « demain rien ».
// ============================================================
import { naechsteSchichtenVon } from "../../../lib/homonymRestMaId.js";
import { dayDate, isoDay, berlinTag } from "../../../lib/dates.js";
import { berlinStunde, ABEND_AB } from "./tag.js";
import { plusTage } from "./rechner.js";

const txt = (v) => String(v == null ? "" : v).trim();

/** @returns null (avant 16 h) ou { gelesen, tag, schichten, tun } */
export function maAbend({ lage = null, data = null, person = null, jetzt = new Date() } = {}) {
  if (berlinStunde(jetzt) < ABEND_AB) return null;
  const tag = plusTage(berlinTag(jetzt), 1), name = txt(person && person.name);
  if (!data || !Array.isArray(data.weeks) || !name) return { gelesen: false, tag, schichten: [], tun: [] };
  const schichten = naechsteSchichtenVon(data, name, txt(person.maId || person.id), jetzt)
    .filter((e) => isoDay(dayDate(e.monday, e.tag)) === tag)
    .map((e) => ({ baustelle: txt(e.baustelle), uhrzeit: txt(e.uhrzeit), treffpunkt: txt(e.tp), unbestaetigt: !!e.unbestaetigt }));
  const tun = [];
  if (schichten.some((s) => s.unbestaetigt)) tun.push({ id: "bestaetigen", text: "Schicht für morgen bestätigen" });
  const woche = lage && Array.isArray(lage.horizonte) ? lage.horizonte.find((h) => h && h.id === "woche") : null;
  if (woche && woche.kompass && woche.kompass.gelesen) for (const p of woche.kompass.punkte.filter((x) => txt(x.tag).slice(0, 10) <= tag).slice(0, 3)) tun.push({ id: txt(p.id), text: txt(p.text), wo: txt(p.baustelle) });
  const b = lage && lage.bestaetigen;
  if (b && b.geaendert) tun.push({ id: "geaendert", text: "Geänderte Schicht neu bestätigen", zahl: b.geaendert });
  return { gelesen: true, tag, schichten, tun, kompassGelesen: !!(woche && woche.kompass && woche.kompass.gelesen) };
}
