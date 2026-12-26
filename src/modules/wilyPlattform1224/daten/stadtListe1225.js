// ============================================================
//  25.12.2026 · LA LISTE DE SMART, POUR LA VILLE (ZWILLING-SMART-1 ; ordre du Chef : « pourquoi je ne vois pas Smart et Wily dans le Zwilling ? » ; clé zwilling:dossier_1225). PUR.
//  La ville ouverte directement montre les mêmes étapes que Smart, dans le même ordre, avec la même phrase « Noch N » ; chaque étape porte déjà son dossier (lib/zwilling/dossier1225.js).
//  PAGE → APP : { kanal, v, art: "dossier-liste-lesen" }
//  APP → PAGE : { kanal, v, art: "dossier-liste", nr, stand, noch, titel, neben, dann, faelle: [{ id, titel, ort, sonst, dossier, weg }], fertig: [{ id, titel, dossierId, text, beweis, zurueck }] } ; tout de suite, puis à chaque changement.
//   · stand « laedt » | « da » | « nicht_gelesen » ; noch null : aucun nombre sûr ; dossier null : une étape sans bouton commun (les Entscheidungen).
//   · noch 0 et des faelle quand même : ce qui vient plus tard, ou ce qu'on peut faire pour un autre (`warum`) ; le titre le dit.
//   · fertig : text = le résultat (« Hanno Scheinbar eingesetzt, 07:12 ») ; beweis = { stand, satz } | null, relu dans la source ; zurueck = le numéro à rendre dans « loesung-zurueck » (`von`), ou "" : pas de retour d'ici. La page se recharge après un appui, elle les retrouve ici.
//   · weg : { ursache, weiter } | null, le chemin sur la carte (lib/zwilling/fallWeg1226.js) ; la page ne le montre que clé zwilling:leitstand_1226 allumée.
//  L'oreille : ../StadtListe.jsx. Smart (WegZurNull.jsx) et la ville lisent la même `wegSicht`.
// ============================================================
import { dossierId } from "../../../lib/zwilling/dossier1225.js";
import { fallWeg } from "../../../lib/zwilling/fallWeg1226.js";

export const LISTE_LESEN = "dossier-liste-lesen", LISTE = "dossier-liste";
const tagWort = (t) => new Date(`${t}T12:00:00Z`).toLocaleDateString("de-DE", { weekday: "short", day: "2-digit", month: "2-digit", timeZone: "UTC" });
/** Une chose réglée se reconnaît à sa cause et à elle-même : relue, la liste donne parfois un autre nom à la même étape, elle reviendrait en double. */
const dingKey = (x, d) => `${x.loesen.ursache}|${d.id}`;
export const dingeVon = (x) => (x.loesen ? x.loesen.dinge.map((d) => dingKey(x, d)) : []);
/** Une partie seulement a été réglée : l'étape garde les autres choses, son bouton ne reprend pas ce qui est fait. */
const restVon = (x, getan) => { const l = x.loesen ? x.loesen.dinge.filter((d) => !getan.has(dingKey(x, d))) : []; return !x.loesen || l.length === x.loesen.dinge.length ? x : { ...x, teil: [x.loesen.dinge.length - l.length, x.loesen.dinge.length], loesen: { ...x.loesen, dinge: l } }; };
/** Toutes les étapes que l'écran peut montrer : cette semaine, plus tard, chez d'autres. */
export const alleSchritte = (woche) => [...woche.schritte, ...(woche.danach || []), ...(woche.helfen || [])];

/**
 * CE QUE SMART MONTRE, et donc la ville : un seul calcul (WegZurNull.jsx et stadtListe ci-dessous).
 * @param fertig    les étapes réglées ici ; seulement CES choses-là : une nouvelle du même genre est une étape de plus
 * @param geprueft  Set des choses (dingeVon) que la source relue a confirmées
 * @returns { n, zeig, fremd, titel, neben, dann } ; n : ce qui reste cette semaine ; zeig : les étapes à montrer (la semaine, sinon ce qui vient, sinon où aider)
 */
export function wegSicht(woche, { fertig = [], geprueft = new Set(), tt = (x) => x } = {}) {
  const getan = new Set(fertig.flatMap(dingeVon)), durch = (x) => !!x.loesen && dingeVon(x).every((id) => getan.has(id)), rest = (l) => (l || []).filter((x) => !durch(x)).map((x) => restVon(x, getan));
  const offen = rest(woche.schritte), danach = rest(woche.danach), helfen = rest(woche.helfen), steht = alleSchritte(woche).filter((x) => durch(x) && !dingeVon(x).every((id) => geprueft.has(id))).length, n = offen.length, zeig = n ? offen : danach.length ? danach : helfen, fremd = zeig === helfen && helfen.length > 0;
  const titel = !woche.zaehlt || (!n && (!woche.ganz || danach.length)) ? tt("Deine nächsten Schritte") : !woche.ganz ? `${tt("Noch")} ${n} ${tt(n === 1 ? "Schritt für diese Woche" : "Schritte für diese Woche")}` : n ? `${tt("Noch")} ${n}, ${tt("dann ist deine Woche fertig")}` : tt(fremd ? "Hier kannst du helfen" : "Diese Woche ist bei dir nichts mehr zu tun");
  const neben = woche.laedt ? tt("Die Liste wird noch gelesen.") : woche.fehlt.length ? `${tt("Nicht gelesen")}: ${woche.fehlt.slice(0, 2).join(", ")}${woche.fehlt.length > 2 ? ` +${woche.fehlt.length - 2}` : ""}` : steht ? `${steht} ${tt("noch nicht bestätigt")}` : fremd ? tt("Bei dir selbst ist nichts offen") : "";
  // rien (plus) à faire : ce qui vient, et où est le reste ; jamais un titre seul
  const dann = zeig.length || woche.laedt ? [] : [woche.spaeter ? `${tt("Als Nächstes")}: ${tt(woche.spaeter.was)}, ${tagWort(woche.spaeter.tag)}` : "", woche.ohneTag ? `${tt("Ohne festen Tag")}: ${woche.ohneTag}` : "", woche.andere ? `${tt("Dringend bei anderen")}: ${woche.andere}` : ""].filter(Boolean);
  return { n, zeig, fremd, titel, neben, dann };
}
/** Une étape avec ces choses-là : tant que rien n'a bougé, son dossier ne se refait pas. */
export const fallKey = (x) => `${x.id}|${x.titel}|${x.ort}|${x.loesen.ursache}|${x.loesen.dinge.map((d) => d.id).sort().join("|")}`;
/**
 * @param woche     smartDossier.js#wocheFertig, ou null : pas encore là
 * @param fertig    les étapes réglées ici (dossierWeg.js#getanNachziehen)
 * @param ergebnis  (étape réglée) → { text, beweis, zurueck }
 * @param dossierVon (étape) → DOSSIER | null
 */
export function stadtListe(woche, { fertig = [], geprueft, ergebnis = () => ({ text: "", beweis: null, zurueck: "" }), dossierVon = () => null, tt = (x) => x } = {}) {
  const f = fertig.map((x) => ({ id: x.id, titel: tt(x.titel), dossierId: dossierId(x.loesen.ursache, x.loesen.dinge), ...ergebnis(x) }));
  if (!woche) return { stand: "laedt", noch: null, titel: tt("Deine nächsten Schritte"), neben: tt("Deine Liste wird gelesen …"), dann: [], faelle: [], fertig: f };
  const { n, zeig, fremd, ...worte } = wegSicht(woche, { fertig, geprueft, tt });
  return { stand: woche.laedt ? "laedt" : woche.zaehlt || zeig.length ? "da" : "nicht_gelesen", noch: woche.zaehlt && (woche.ganz || n) ? n : null, ...worte,
    faelle: zeig.map((x) => ({ x, d: x.loesen ? dossierVon(x) : null })).map(({ x, d }) => ({ id: x.id, titel: tt(x.titel), ort: x.ort || "", sonst: x.eintrag && x.eintrag.folge ? tt(x.eintrag.folge) : "", ...(fremd && x.eintrag && x.eintrag.warumDu ? { warum: tt(x.eintrag.warumDu) } : {}), dossier: d, ...(d ? { weg: fallWeg(d) } : {}) })), fertig: f };
}
