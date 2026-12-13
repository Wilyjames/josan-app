// ============================================================
//  Z1 J2 · 13.12.2026 — TABLEAU C, LIGNE 104 (concept 6.T6) : « Checkliste, Unterweisung, Aushang → condition
//  rouge au bureau AVANT la Schicht ». L'Aushang est fait (Q2, 6.L5), l'Unterweisung est chez F5b (6eff5746c1).
//  Ici : la Baustellen-Checkliste. Une Checkliste encore ouverte pour un Mitarbeiter qui a une Schicht au Plan
//  dans les 14 jours devient une condition au bureau, nommée : qui, quelle Schicht, et « rouge » quand la
//  Schicht commence dans moins de 24 h ou que la Frist est passée.
//
//  Pur. Le statut par destinataire vient du serveur (team_anforderungen_lesen, rien n'est recalculé) ; la Schicht
//  vient du Plan (`nextShifts`, la même lecture que l'app du MA). Plan pas lu → null : on ne dit rien.
//  Clé zwilling:modul_verhalten_1213 (l'écran ne l'appelle que clé allumée).
// ============================================================
import { nextShifts } from "../../lib/woche.js";

const HORIZONT_TAGE = 14;
const TAG_MS = 24 * 3600 * 1000;
const WT = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];
const p2 = (n) => String(n).padStart(2, "0");
const tagText = (d) => `${WT[d.getDay()]} ${p2(d.getDate())}.${p2(d.getMonth() + 1)}.`;

/**
 * @param a      une Anforderung brute du serveur (typ, empfaenger[{ name, status }], zurueckgezogen_am)
 * @param data   { weeks } le Plan ; absent → null
 * @returns null (pas une Checkliste ouverte, ou Plan pas lu) | [{ name, tag, baustelle, rot }] (vide : aucune Schicht en jeu)
 */
export function checklisteVorSchicht(a, data, jetzt = new Date()) {
  if (!a || a.typ !== "checkliste" || a.zurueckgezogen_am) return null;
  if (!data || !Array.isArray(data.weeks)) return null;
  const bis = jetzt.getTime() + HORIZONT_TAGE * TAG_MS;
  const aus = [];
  for (const e of Array.isArray(a.empfaenger) ? a.empfaenger : []) {
    if (!e || !e.name || e.status === "erledigt") continue;
    let s;
    try {
      s = (nextShifts(data, e.name, jetzt) || []).filter((x) => x && x.start instanceof Date && x.start.getTime() >= jetzt.getTime() && x.start.getTime() <= bis)
        .sort((x, y) => x.start - y.start)[0] || null;
    } catch { s = null; }
    if (!s) continue;
    aus.push({ name: String(e.name), tag: tagText(s.start), baustelle: String(s.baustelle || "").split(" · ")[0],
      rot: e.status === "ueberfaellig" || s.start.getTime() - jetzt.getTime() < TAG_MS });
  }
  return aus.sort((x, y) => Number(y.rot) - Number(x.rot));
}

/** La phrase sous la Checkliste, ou null. */
export function checklisteVorSchichtText(liste) {
  if (!Array.isArray(liste) || !liste.length) return null;
  const teile = liste.slice(0, 3).map((x) => `${x.name} ${x.tag}${x.baustelle ? ` (${x.baustelle})` : ""}`);
  const mehr = liste.length > 3 ? ` +${liste.length - 3}` : "";
  return `⚠ Vor der Schicht noch offen: ${teile.join(" · ")}${mehr}`;
}
