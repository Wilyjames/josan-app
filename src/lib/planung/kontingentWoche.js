// ============================================================
//  20.11.2026 · PLANUNG NACH VERTRAG — le tableau « Woche » de l'écran des
//  Stammdaten (clé planung:vertrag_kontingent_durchgehend_1120, AUS).
//  Pur : une ligne par Mitarbeiter actif — quota h/semaine et SA SOURCE en
//  clair, heures planifiées, écart, état, Freigabe. Rien n'est écrit ; le quota
//  est LU (vertragsWochenstunden, par vertragsKontingent.wochenSollDetail).
// ============================================================
import { weekAuslastung } from "../woche.js";
import { namensSchluessel, clean } from "../format.js";
import { wochenSollDetail, kontingentUrteil, prozentText, STUFE } from "./vertragsKontingent.js";

export const FILTER = Object.freeze({ ALLE: "alle", UEBER: "ueber", TOLERANZ: "toleranz", OHNE: "ohne" });

/** « 2026-03-01 » → « 01.03.2026 ». */
export const datumText = (iso) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || "")); return m ? `${m[3]}.${m[2]}.${m[1]}` : ""; };
/** Un instant ISO → « 20.11.2026, 09:42 » (heure locale). */
export function zeitText(iso) {
  const d = new Date(iso || ""); if (isNaN(d)) return "";
  const z = (n) => String(n).padStart(2, "0");
  return `${z(d.getDate())}.${z(d.getMonth() + 1)}.${d.getFullYear()}, ${z(d.getHours())}:${z(d.getMinutes())}`;
}

/** L'écart en % (« +20 % », « -10 % », « — » sans contrat). */
export const abweichungText = (prozent) => (prozent == null ? "—" : `${prozent > 0 ? "+" : ""}${prozentText(prozent)} %`);
/** « freigegeben von X am 20.11.2026, 09:42 ». */
export const freigabeText = (f, tt = (x) => x) => `${tt("freigegeben von")} ${f.von || "—"}${f.am ? ` ${tt("am")} ${zeitText(f.am)}` : ""}`;

/** La source du quota, en clair. */
export function quelleText(detail, tt = (x) => x) {
  if (!detail) return tt("kein Vertrag");
  if (detail.quelle === "eigen") return `${tt("Lohnbuchhaltung")} (${tt("gültig ab")} ${datumText(detail.ab) || "—"})`;
  if (detail.quelle === "vertragsart") return `${tt("Vertragsart")} ${detail.vertrag || ""}`.trim();
  if (detail.quelle === "plan") return tt("Wochenkontingent (Plan)");
  return tt("kein Vertrag");
}

/** Le lundi (Date locale, minuit) de la semaine qui contient `d`. */
export function montagVonDatum(d = new Date()) {
  const x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  x.setDate(x.getDate() - ((x.getDay() + 6) % 7));
  return x;
}
export const isoTag = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

/**
 *  Les lignes du tableau. `week` : la semaine chargée (ou null : 0 h) ; `montag` : AAAA-MM-JJ ;
 *  `freigabe(maRef)` : la Freigabe de la page ou null ; `toleranz` : le réglage (null → 15).
 */
export function kontingentWochenZeilen({ sd = null, week = null, montag = null, toleranz = null, freigabe = () => null } = {}) {
  const ausl = week && Array.isArray(week.blocks) ? weekAuslastung(week) : {};
  return ((sd && sd.mitarbeiter) || [])
    .filter((m) => m && m.id && m.aktiv !== false && clean(m.name))
    .sort((a, b) => String(a.name || "").localeCompare(String(b.name || ""), "de"))
    .map((ma) => {
      const istMin = Math.max(0, Math.round(ausl[namensSchluessel(ma.name)] || 0));
      const u = kontingentUrteil(sd, ma, istMin, montag, toleranz, week && Array.isArray(week.blocks) ? { week, name: ma.name } : null);   // LE jugement de la pastille et de la porte (HF 22.11 : au mois pour un contrat au mois, sous sa clé)
      const detail = u.stufe === STUFE.OHNE_VERTRAG ? null : wochenSollDetail(sd, ma, montag);
      return { ma, maRef: clean(ma.id), name: ma.name, detail, sollMin: u.sollMin, istMin, prozent: u.prozent, stufe: u.stufe, urteil: u,
        freigabe: detail ? (freigabe(clean(ma.id)) || null) : null };
    });
}

/** Le filtre du tableau. */
export function zeilenFiltern(zeilen, filter = FILTER.ALLE) {
  if (filter === FILTER.UEBER) return zeilen.filter((z) => z.stufe === STUFE.UEBER);
  if (filter === FILTER.TOLERANZ) return zeilen.filter((z) => z.stufe === STUFE.TOLERANZ);
  if (filter === FILTER.OHNE) return zeilen.filter((z) => z.stufe === STUFE.OHNE_VERTRAG);
  return zeilen;
}

/** La place du panneau : sous la pastille (au-dessus si la place manque) ; en bande du bas sur téléphone.
 *  Il est posé dans <body> (portail) : une cellule du plan qui coupe son contenu ne le coupe pas. */
export function panelPlatz(r, b = 1280, hoehe = 900) {
  const RAND = 16, BREITE = Math.min(352, b - 2 * RAND);
  if (!r || b <= 620) return { position: "fixed", left: RAND, right: RAND, bottom: RAND, width: "auto" };
  const left = Math.max(RAND, Math.min(r.left, b - BREITE - RAND));
  return r.bottom + 380 > hoehe && r.top > 380 ? { position: "fixed", left, bottom: hoehe - r.top + 6, width: BREITE } : { position: "fixed", left, top: r.bottom + 6, width: BREITE };
}
