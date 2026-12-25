// ============================================================
//  25.12.2026 · LA LISTE DE SMART, POUR LA VILLE (ZWILLING-SMART-1 ; ordre du Chef : « pourquoi je ne vois pas Smart et Wily dans le Zwilling ? » ; clé zwilling:dossier_1225). PUR.
//  La ville ouverte directement montre les mêmes étapes que Smart, dans le même ordre, avec la même phrase « Noch N » ; chaque étape porte déjà son dossier (lib/zwilling/dossier1225.js).
//  PAGE → APP : { kanal, v, art: "dossier-liste-lesen" }
//  APP → PAGE : { kanal, v, art: "dossier-liste", nr, stand, noch, titel, neben, dann, faelle: [{ id, titel, ort, sonst, dossier }], fertig: [{ id, titel, dossierId }] } ; tout de suite, puis à chaque changement.
//   · stand « laedt » | « da » | « nicht_gelesen » ; noch null : aucun nombre sûr ; dossier null : une étape sans bouton commun (les Entscheidungen).
//  L'oreille : ../StadtListe.jsx. Les phrases sont celles de WegZurNull.jsx ; __tests__/stadt-liste-1225.test.jsx compare les deux.
// ============================================================
import { dossierId } from "../../../lib/zwilling/dossier1225.js";

export const LISTE_LESEN = "dossier-liste-lesen", LISTE = "dossier-liste";
const tagWort = (t) => new Date(`${t}T12:00:00Z`).toLocaleDateString("de-DE", { weekday: "short", day: "2-digit", month: "2-digit", timeZone: "UTC" });
const nrn = (x) => (x.loesen ? x.loesen.dinge.map((d) => `${x.id}|${d.id}`) : []);

/** Ce qui reste, une fois ôté ce qui est réglé ici : une étape faite en partie garde les autres choses. */
export function wegOffen(schritte, fertig) {
  const getan = new Set(fertig.flatMap(nrn));
  return schritte.map((x) => (x.loesen ? { ...x, loesen: { ...x.loesen, dinge: x.loesen.dinge.filter((d) => !getan.has(`${x.id}|${d.id}`)) } } : x)).filter((x) => !x.loesen || x.loesen.dinge.length);
}
/** Les phrases de Smart. `n` : combien d'étapes restent. */
export function wegWorte(woche, n, steht = 0, tt = (x) => x) {
  const titel = !woche.zaehlt || (!woche.ganz && !n) ? tt("Deine nächsten Schritte") : !woche.ganz ? `${tt("Noch")} ${n} ${tt(n === 1 ? "Schritt für diese Woche" : "Schritte für diese Woche")}` : n ? `${tt("Noch")} ${n}, ${tt("dann ist deine Woche fertig")}` : tt("Diese Woche ist bei dir nichts mehr zu tun");
  const neben = woche.laedt ? tt("Die Liste wird noch gelesen.") : woche.fehlt.length ? `${tt("Nicht gelesen")}: ${woche.fehlt.slice(0, 2).join(", ")}${woche.fehlt.length > 2 ? ` +${woche.fehlt.length - 2}` : ""}` : steht ? `${steht} ${tt("noch nicht bestätigt")}` : "";
  const dann = n || woche.laedt ? [] : [woche.spaeter ? `${tt("Als Nächstes")}: ${tt(woche.spaeter.was)}, ${tagWort(woche.spaeter.tag)}` : "", woche.ohneTag ? `${tt("Ohne festen Tag")}: ${woche.ohneTag}` : "", woche.andere ? `${tt("Dringend bei anderen")}: ${woche.andere}` : ""].filter(Boolean);
  return { titel, neben, dann };
}
/** Une étape avec ces choses-là : tant que rien n'a bougé, son dossier ne se refait pas. */
export const fallKey = (x) => `${x.id}|${x.titel}|${x.ort}|${x.loesen.ursache}|${x.loesen.dinge.map((d) => d.id).sort().join("|")}`;
/**
 * @param woche     smartDossier.js#wocheFertig, ou null : pas encore là
 * @param fertig    les étapes réglées ici (dossierWeg.js#getanNachziehen) ; `geprueft` : celles que la source relue a confirmées
 * @param dossierVon (étape) → DOSSIER | null
 */
export function stadtListe(woche, { fertig = [], geprueft = () => false, dossierVon = () => null, tt = (x) => x } = {}) {
  const f = fertig.map((x) => ({ id: x.id, titel: tt(x.titel), dossierId: dossierId(x.loesen.ursache, x.loesen.dinge) }));
  if (!woche) return { stand: "laedt", noch: null, titel: tt("Deine nächsten Schritte"), neben: tt("Deine Liste wird gelesen …"), dann: [], faelle: [], fertig: f };
  const offen = wegOffen(woche.schritte, fertig), n = offen.length, ganz = new Set(woche.schritte.filter((x) => !offen.some((y) => y.id === x.id)).map((x) => x.id)), steht = fertig.filter((x) => ganz.has(x.id) && !geprueft(x)).length;
  return { stand: woche.laedt ? "laedt" : woche.zaehlt || n ? "da" : "nicht_gelesen", noch: woche.zaehlt && (woche.ganz || n) ? n : null, ...wegWorte(woche, n, steht, tt),
    faelle: offen.map((x) => ({ id: x.id, titel: tt(x.titel), ort: x.ort || "", sonst: x.eintrag && x.eintrag.folge ? tt(x.eintrag.folge) : "", dossier: x.loesen ? dossierVon(x) : null })), fertig: f };
}
