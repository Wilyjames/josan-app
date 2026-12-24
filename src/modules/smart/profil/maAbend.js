// ============================================================
//  S3-PROFILE · 23.12.2026 — LE SOIR DU MITARBEITER (concept V5 §4.3, §5 ligne
//  1). Son matin existe déjà dans Heute (la prochaine Schicht, le Treffpunkt,
//  ce qui reste à confirmer ou signer). Le soir manquait : demain, où, quand,
//  par quoi commencer, et ce qu'il doit encore faire ce soir. PUR.
//  Lit ce que `lageMitarbeiter` a rendu et le plan de l'hôte, pour CETTE
//  personne. Plan non lu : `gelesen: false`, jamais « demain rien ».
// ============================================================
import { naechsteSchichtenVon } from "../../../lib/homonymRestMaId.js";
import { dayDate, isoDay, berlinTag } from "../../../lib/dates.js"; import { freiUngewiss } from "../../../lib/planUngelesen.js";
import { bestaetigungsTorLesen } from "../../../lib/woche.js";
import { wochenStatus } from "../../bestaetigung/logic.js";
import { berlinStunde, ABEND_AB } from "./tagWorte.js";
import { plusTage } from "./tagWorte.js";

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
  return { gelesen: schichten.length > 0 || !freiUngewiss(data.weeks, new Date(tag + "T12:00:00")), tag, schichten, tun, kompassGelesen: !!(woche && woche.kompass && woche.kompass.gelesen) };
}

/** Ce qui a changé depuis sa confirmation, nommé (V5 §5, ligne 1) : les statuts que son plan montre
 *  (`wochenStatus`) : « geaendert », ou confirmée avec une heure déplacée. Porte de confirmation pas chargée : `null`, jamais « rien n'a changé ». */
export function maGeaendert({ data = null, person = null, jetzt = new Date(), tor = bestaetigungsTorLesen() } = {}) {
  const name = txt(person && person.name);
  if (!tor || !data || !Array.isArray(data.weeks) || !name) return null;
  const karten = new Map();
  const stand = (e) => {
    if (e.wi == null) return null;
    if (!karten.has(e.wi)) karten.set(e.wi, wochenStatus(data.weeks[e.wi], tor.conf || null, tor.conf2 || null));
    const st = karten.get(e.wi).get(e.id);
    if (!st) return null;
    // Une heure déplacée ne périme plus la confirmation (ordre du Chef, 22.10) : elle est dite quand même.
    return st.st === "geaendert" ? st : st.uhrzeitAlt ? { aenderungen: [{ feld: "Uhrzeit", alt: st.uhrzeitAlt, neu: st.uhrzeitNeu }] } : null;
  };
  const lesbar = (v) => txt(v).replace(/https?:\/\/\S+/g, "").trim() || "–";   // le lien de carte sort du cadre à 360
  return naechsteSchichtenVon(data, name, txt(person.maId || person.id), jetzt).map((e) => ({ e, st: stand(e) })).filter((x) => x.st)
    .map(({ e, st }) => ({ was: (st.aenderungen || []).map((a) => ({ feld: txt(a.feld), alt: lesbar(a.alt), neu: lesbar(a.neu) })), id: txt(e.id), ziel: { weekTag: (data.weeks[e.wi] || {}).tag ?? null, block: e.block ?? null, tag: e.tag ?? null }, tag: isoDay(dayDate(e.monday, e.tag)), baustelle: txt(e.baustelle), uhrzeit: txt(e.uhrzeit), treffpunkt: txt(e.tp) }));
}
