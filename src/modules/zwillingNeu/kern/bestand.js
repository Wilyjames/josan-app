// ZWILLING NEU — EINE ZAHL STEHT ERST DA, WENN IHRE QUELLE GANZ GELESEN IST (Prod, 23.12.2026, 23:31 : « Ablaufende Nachweise » 9, dann 7 ; « Fehlende Rechnungen » 12, dann 10).
// Pendant la lecture, l'app compare encore ses propres mesures à la file du serveur : chaque passage change les comptes. Les LIGNES déjà lues se montrent tout de suite ;
// leurs NOMBRES attendent (« wird gelesen »). Une fois entiers, ils restent pendant qu'une relecture court, et changent d'un coup quand elle est finie. PUR.
import { ABGLEICH } from "./liste.js";

/** Au-delà, la comparaison au plan n'est plus « en route » : le nombre s'écrit, et « Mehr zu dieser Seite » dit ce qui n'est pas lu. */
export const FRIST_MS = 30000;
/** S5, 24.12 : `offen` = les lignes du Kompass, le même nombre sur tous les écrans ; `weitere` = les cartes dont le Kompass ne connaît aucun cas (Aufgaben, Abläufe, cas calculés).
 *  `faelle` = les cas derrière ces lignes, comme la pastille du menu : l'écran dit les deux (« 5 Zeilen · 298 Fälle »).
 *  La paie n'a pas de numéro ici : elle compte dans `offen`, jamais dans `rot` ; sa propre carte dit si elle presse.
 *  Sans file du Kompass (le Mitarbeiter, un banc) : comme avant, chaque chose compte. */
export function zahlenVon(liste, rotVon = (e) => e.dringend) {
  if (!Array.isArray(liste.zeilen)) return { offen: liste.eintraege.length, rot: liste.eintraege.filter(rotVon).length };
  const nr = (e) => [e.id, ...(e.ids || [])].map((i) => String(i).toLowerCase()), bekannt = new Set(liste.zeilen.flat()), rot = new Set(liste.eintraege.filter(rotVon).flatMap(nr));
  const weitere = (liste.karten || liste.eintraege).filter((e) => !nr(e).some((i) => bekannt.has(i)));
  const weitereRot = weitere.filter(rotVon).length;   // 26.12. : `rot` zählt sie mit, `offen` nicht ; der einfache Satz muss sie trennen können
  return { offen: liste.zeilen.length, ...(Number.isFinite(liste.faelleOffen) ? { faelle: liste.faelleOffen } : {}), ...(liste.faelleSpaeter > 0 ? { spaeter: liste.faelleSpaeter } : {}), weitere: weitere.length, ...(weitereRot ? { weitereRot } : {}), rot: liste.zeilen.filter((z) => z.some((i) => rot.has(i))).length + weitereRot };
}
const SAMMEL = /^(.*\D): \d+$/;

export function bestandNeu({ frist = FRIST_MS } = {}) {
  let wer = null, letzte = null, seit = 0;
  return {
    /** @returns la liste, avec `ganz` et `bestand` ({ offen, rot, weitere } entiers, ou null) ; un compte pas encore entier : `anzahl` null (groupe), titre sans nombre (ligne) */
    sieh(profil, liste, jetzt = Date.now(), rotVon = (e) => e.dringend) {
      if (wer !== profil) { wer = profil; letzte = null; seit = jetzt; }
      const ganz = !liste.vorlaeufig && !liste.laedt.length && !(liste.nichtGelesen.includes(ABGLEICH) && !liste.abgleichTot && jetzt - seit < frist);
      if (ganz) { const z = zahlenVon(liste, rotVon); letzte = { z, je: new Map(liste.gruppen.map((g) => [g.regel, g.anzahl])), titel: new Map(liste.eintraege.filter((e) => SAMMEL.test(e.was)).map((e) => [e.id, e.was])) }; return { ...liste, ganz, bestand: z }; }
      const ohne = (e) => { const m = SAMMEL.exec(e.was || ""); return m && e.anzahl > 1 ? { ...e, was: (letzte && letzte.titel.get(e.id)) || m[1] } : e; };
      return { ...liste, ganz, bestand: letzte ? letzte.z : null, eintraege: liste.eintraege.map(ohne), karten: liste.karten && liste.karten.map(ohne), vorn: liste.vorn.map(ohne),
        gruppen: liste.gruppen.map((g) => { const n = letzte ? letzte.je.get(g.regel) ?? null : null; return { ...g, anzahl: n, einheit: n === null ? "wird gelesen" : g.einheit }; }) };
    },
  };
}
