// ============================================================
//  M3 · 08.12.2026 — AUDIT LOHN, LES GARDES DU VORSCHUSS (n°2, 16, 22, 27).
//  Posées ici et appelées en UNE ligne depuis repository.js : les numéros de
//  ligne que le Gate Sweep cite dans ce fichier ne bougent pas. Le verrou du
//  mois (`abschlussRepository.istGeschlossen`) reste écrit DANS la porte.
//  Sous AUS `lohn:audit_fix_1208` : exactement la lecture d'avant, sauf le
//  mois choisi par l'issue « Auf <Folgemonat> buchen? » (n°2, chemin neuf).
// ============================================================
import { auditFix1208An } from "../lohn/auditFix1208.js"; import { fichenMitNamen } from "../lohn/lohnGruppeMaId.js";
import { lohnabzugZielMonat } from "../kraftstoff/repository.js";   // import statique : kraftstoff n'importe pas antraege (pas de cycle)
import { sGetStand } from "../../lib/storage.js"; import { namensSchluessel } from "../../lib/format.js";
import { sperreFailClosedAn, sperreUnbekanntFehler } from "../../lib/sperrLesung.js";

const LOHN_FREIGABE_KEY_V = "state:lohnfreigabe";   // = lohn/repository.js#LOHN_FREIGABE_KEY (même clé que kraftstoff)

/** Le mois de la coupe passe par `lohnabzugZielMonat` (règle du 10.11 : une paie « freigegeben » ne change plus →
 *  premier mois non libéré pour cet homme).
 *  - n°2 (hors clé) : le mois vient de l'issue « Auf <Folgemonat> buchen? » (`ausweg`). Chemin neuf : il n'écrit
 *    JAMAIS dans un mois libéré. Sans maId, Freigaben illisibles, ou mois d'arrivée encore libéré : refus.
 *  - n°16 (clé) : le mois d'échéance ; AUS, mois non daté, sans maId, ou lecture tombée : le mois tel quel. */
export async function vorschussZielMonat(lohnMonat, maId, { ausweg = false } = {}) {
  const ym = String(lohnMonat || "");
  if (!/^\d{4}-\d{2}$/.test(ym)) return lohnMonat;
  if (ausweg) {
    if (!maId) throw new Error(`Abzug auf ${ym} nicht möglich — Vorschuss ohne Mitarbeiter-Zuordnung, Lohnfreigabe nicht prüfbar`);
    const ziel = (await lohnabzugZielMonat(ym, maId)) || ym;
    const { wert, gefallen } = await sGetStand(LOHN_FREIGABE_KEY_V, {});
    if (gefallen) throw new Error(`Lohnfreigaben nicht lesbar (${ziel}) — bitte neu laden`);
    const f = (wert || {})[`${ziel}|${String(maId).trim()}`];
    if (f && f.status === "freigegeben") throw new Error(`Lohn ${ziel} ist bereits freigegeben — Abzug nicht gebucht`);
    return ziel;
  }
  if (!auditFix1208An() || !maId) return lohnMonat;
  try { return (await lohnabzugZielMonat(ym, maId)) || lohnMonat; }
  catch { return lohnMonat; }   // le doute ne reporte pas
}

/** n°27 (clé + `lohn:sperre_failclosed`) — un verrou ILLISIBLE lève « Sperrstand nicht lesbar », jamais
 *  « abgeschlossen » (que l'écran prendrait pour une invitation à reporter). Sinon rien : la porte lit
 *  ensuite `abschlussRepository.istGeschlossen` comme avant. */
export async function vorschussSperrstandPruefen(lohnMonat, abschlussRepository) {
  if (!auditFix1208An() || !sperreFailClosedAn() || typeof abschlussRepository.sperrStand !== "function") return;
  let stand; try { stand = await abschlussRepository.sperrStand(lohnMonat); } catch { stand = "unbekannt"; }
  if (stand === "unbekannt") throw sperreUnbekanntFehler("Vorschuss-Abzug", lohnMonat);
}

/** n°22 — un Vorschuss déjà coupé ne part pas à la corbeille : la paie (`uebersicht` filtre `geloescht`) ne verrait plus la coupe. */
export function loeschSperre(abzuege) {
  if (auditFix1208An() && Array.isArray(abzuege) && abzuege.length)
    throw new Error("Vom Lohn bereits abgezogen — zuerst den Abzug im Lohn zurücknehmen, dann löschen");
}

/** Une autre fiche que `maId` porte-t-elle ce nom ? Alors la Freigabe rangée sous le nom peut être la sienne. Liste illisible : dit. */
async function nameAuchAndere(name, maId) {
  const { wert, gefallen } = await sGetStand("app:stammdaten", null);
  if (gefallen) throw new Error("Mitarbeiterliste nicht lesbar — bitte neu laden");
  return fichenMitNamen(wert, name).some((id) => id && id !== maId);
}

/** A6 (24.12.2026) — une coupe ne se retire pas d'une paie « freigegeben » : le Lohn a été libéré AVEC elle, l'Auszahlung
 *  monterait sans que la Freigabe tombe. Sans fiche, la Freigabe est rangée sous le nom (lohn/logic.js#lohnFreigabeId) : ce nom
 *  ne sert que sans maId, ou si personne d'autre ne le porte.
 *  Freigaben illisibles : c'est dit, jamais pris pour « nicht freigegeben ». */
export async function stornoFreigabePruefen(antrag, monat) {
  const { wert, gefallen } = await sGetStand(LOHN_FREIGABE_KEY_V, {});
  if (gefallen) throw new Error(`Lohnfreigaben nicht lesbar (${monat}) — bitte neu laden`);
  const maId = String(antrag.mitarbeiterId || antrag.maId || "").trim(), name = namensSchluessel(antrag.name);
  const frei = (w) => !!w && ((wert || {})[`${monat}|${w}`] || {}).status === "freigegeben";
  if (frei(maId) || (frei(name) && !(maId && await nameAuchAndere(antrag.name, maId))))
    throw new Error(`Lohn ${monat} ist bereits freigegeben — erst die Freigabe zurücknehmen, dann den Abzug`);
}

/** A6 (24.12.2026) — où est la coupe à retirer ? `abzug` dit laquelle ({ am, monat, betrag }, seuls les champs donnés
 *  comptent) : le rang bouge dès qu'une autre fenêtre en retire une. Sans `abzug` : le rang, comme avant. */
export function abzugStelle(liste, index, abzug) {
  if (!abzug) return index;
  const wert = (z, k) => (k === "betrag" ? Number(z[k]) || 0 : String(z[k] ?? ""));
  const felder = ["am", "monat", "betrag"].filter((k) => abzug[k] !== undefined);
  const treffer = liste.map((_, i) => i).filter((i) => felder.every((k) => wert(liste[i], k) === wert(abzug, k)));
  if (!treffer.length) throw new Error("Diesen Abzug gibt es nicht mehr — bitte neu laden");
  if (treffer.length > 1 && felder.length < 3) throw new Error("Mehrere Abzüge — bitte im Lohn-Bereich den richtigen zurücknehmen");
  return treffer.includes(index) ? index : treffer[0];
}
