// ============================================================
//  PLANSPIEL 1222 · ville-chiffres — QUATRE COMPTES À PART (audit AU-5.6) ET LE PROCHAIN GESTE D'UNE SCHICHT (AU-2.2). PUR.
//  · Postes ouverts, groupes en défaut, personnes, heures : quatre questions, jamais un seul mot pour deux d'entre elles.
//  · Une confirmation en retard n'est pas une perte : seule une Durchführung constatée « non » en est une.
//  Les causes sont celles de distinkt.js, les échéances celles de frist.js. Aucun nom de personne ne sort d'ici : un compte seulement.
// ============================================================
import { DROLE_LABEL } from "../../../../../lib/roles.js";
import { GLIEDER, minuten } from "../stunde/_vertrag.js";
import { ursachenVon } from "./distinkt.js";
import { schichtFrist } from "./frist.js";
import { schichtZeit, wannDe } from "./zeit.js";

const wer = (p) => DROLE_LABEL[p] || p;
const gruppeVon = (s) => [s.projekt, s.baustelle, s.datum, s.zeit && s.zeit.von, s.zeit && s.zeit.bis, s.funktion].join("|");

/** `personVon(s)` : l'identité dans le plan, ou null si elle n'est pas lisible (alors `ohnePerson`, et le compte est un minimum). */
export function vierZahlen(schichten = [], personVon = () => null) {
  const offen = schichten.filter((s) => !s.besetzt), wen = new Set(); let ohnePerson = 0;
  for (const s of schichten) if (s.besetzt) { const p = personVon(s); if (p) wen.add(p); else ohnePerson += 1; }
  return { posten: offen.length, gruppen: new Set(offen.map(gruppeVon)).size, personen: wen.size, ohnePerson, minuten: offen.reduce((n, s) => n + minuten(s.stunden), 0) };
}
export const personAus = (index) => (s) => { const x = index && index.get(s.id), n = x && x.e ? String(x.e.name || "").trim().toLowerCase() : ""; return n || null; };

const LOESEN = { person_regel: "Person klären oder Ersatz einplanen", einweisung: "Einweisung eintragen", fahrzeug: "Fahrzeug oder Fahrer zuweisen", fahrt: "Fahrt klären", unterkunft: "Bett zuweisen", material: "Material bereitstellen", kraftstoff: "Kraftstoff klären", system: "Zugang zur App einrichten" };

/**
 * Où en est une Schicht et qui fait quoi maintenant.
 * @returns { grund, wer, frist (minute | null), stand: "ueberfaellig"|"korrektur"|"wartet"|"zu_pruefen"|"verloren"|"erledigt", verlust (constaté), schritt } | null (Schicht sans date)
 */
export function naechsterSchritt(s, M, { lnStand = null } = {}) {
  const z = schichtZeit(s); if (!z) return null;
  const st = s.stufen || {}, begonnen = z.beginn <= M.jetzt, sieht = (nr) => { const g = M.stand.glieder[nr - 1]; return g.messung.ist != null || g.offenStunden != null; };
  const aus = (grund, profil, frist, stand, schritt, verlust = false) => ({ grund, wer: wer(profil), frist, stand, verlust, schritt });
  if (st[4] === "nein") return aus("als nicht durchgeführt festgestellt", GLIEDER[3].profil, null, "verloren", "Stunden sind verloren, nichts mehr nachzutragen", true);
  if (!begonnen) {
    const u = ursachenVon(s)[0];
    if (u) return aus(u.ursache, u.profil, z.beginn, "wartet", u.key === "unbesetzt" ? "Person einplanen" : u.key === "unbestaetigt" ? "Antwort einholen" : LOESEN[u.key]);
    if (st[3] === "ja") return aus("Alles bereit", GLIEDER[2].profil, null, "erledigt", "Vor dem Beginn ist nichts zu tun");
  }
  if (!s.besetzt) return aus("Schicht nicht besetzt", GLIEDER[1].profil, z.beginn, "ueberfaellig", "Schicht hat schon begonnen: für die nächste Schicht einplanen");
  for (const [nr, grund, schritt] of [[3, "Bestätigung fehlt", "Antwort einholen oder Schicht bestätigen"], [4, "Durchführung noch nicht festgestellt", "Durchführung feststellen"], [5, "Leistungsnachweis fehlt", "Leistungsnachweis holen"]]) {
    if ([3, 4, 5].some((k) => k >= nr && st[k] === "ja")) continue;   // une étape plus loin est là : celle-ci n'est plus à demander
    const f = schichtFrist({ ...s, stufen: { ...st, 2: null, 3: nr > 3 ? null : st[3] } }, nr, M.jetzt, { lnStand, beobachtbar: sieht(nr) }); if (!f || f.stand === "erledigt") continue;
    if (f.stand === "korrektur") return aus("Leistungsnachweis abgelehnt", GLIEDER[4].profil, f.faelligAm, "korrektur", "Leistungsnachweis korrigieren");
    if (f.stand === "zu_pruefen") return aus(`${GLIEDER[nr - 1].label}: nicht gelesen`, GLIEDER[nr - 1].profil, f.faelligAm, "zu_pruefen", "Quelle neu lesen");
    return aus(grund, GLIEDER[nr - 1].profil, f.faelligAm, f.stand, schritt);
  }
  return aus("Alles da", GLIEDER[4].profil, null, "erledigt", "Nichts zu tun");
}

/** En une phrase allemande simple ; un retard dit lui-même qu'il n'est pas une perte. */
export function schrittSatz(x) {
  if (!x) return "";
  if (x.stand === "verloren" || x.stand === "erledigt") return `${x.grund}. ${x.schritt}.`;
  const frist = x.stand === "ueberfaellig" ? `überfällig seit ${wannDe(x.frist)}` : x.stand === "wartet" ? `Frist ${wannDe(x.frist)}` : null;
  return `${[x.grund, frist].filter(Boolean).join(", ")}. Nächster Schritt: ${x.schritt} (${x.wer}).${x.stand === "ueberfaellig" && x.grund === "Bestätigung fehlt" ? " Zu spät, aber kein Verlust." : ""}`;
}
