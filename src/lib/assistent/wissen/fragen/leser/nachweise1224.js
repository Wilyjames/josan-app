// JOSAN · Nachweise, die eine Person selbst eingetragen hat (state:qualis), neben denen der Verwaltung (A6, 24.12.2026, N5). PUR.
//  Zwei Orte, eine Antwort : was in der Verwaltung schon liegt, zählt dort ; ein Gesundheits-Nachweis wird auch hier nie genannt.
import { nachweisSicht, nachweisSchluessel } from "../../../../befaehigungen.js";
import { istMedizinisch } from "../../../../../modules/verwaltung/logic.js";
import { istMedizinisch as nameMedizinisch } from "../../../../fitElba/bereinigen.js";
import { txt, liste, lebt, aktive } from "../werkzeug.js";

const GESUND = /\bg ?\d{1,2}\b|untersuchung|vorsorge|arbeitsmedizin|tauglich|impf|attest|\barzt/i;
/** [{ maId, maName, name, bis }] : der längste Eintrag je Person und Nachweis, ohne das, was die Verwaltung für diese Person schon führt. `qualis` nicht gelesen : leer. */
/** Die Einsatzleitung plant mit den Scheinen und sieht genau sie (dieselbe Liste wie die Zeile in der Lage, COORD 24.12., 22:06), kein anderes Dokument. */
export const NUR_SCHEINE = ["einsatzleiter"];
/** « Scheine » sind kein Vertrag, kein Aufenthaltstitel und keine Quittung (Z3 24.12). */
export const KEIN_SCHEIN = new Set(["vertrag", "aufenthalt_arbeit", "psa_quittung", "sonstiges"]);
/** K7 26.12 (Z0, t17) : darf DIESES Profil diese Art sehen ? Alle anderen wie bisher. */
export const artSichtbar = (x, kategorie) => !(NUR_SCHEINE.includes(x.drole) && KEIN_SCHEIN.has(kategorie));
export function freieNachweise(x) {
  const v = x.q.verwaltung || {}, typen = new Map(liste(v.dokumentTypen).map((t) => [t.id, t])), zu = new Set(liste(v.dokumentTypen).filter((t) => istMedizinisch(t.kategorie)).map((t) => nachweisSchluessel(t.name)));
  const da = new Set(liste(v.maDokumente).filter(lebt).map((d) => `${txt(d.mitarbeiterId)}|${nachweisSchluessel((typen.get(d.typId) || {}).name)}`)), leute = new Map(aktive(x).map((m) => [txt(m.id), txt(m.name)])), je = new Map();
  for (const q of liste(nachweisSicht(x.q.qualis, v))) {
    const id = txt(q.maId), k = nachweisSchluessel(q.name), bis = txt(q.ablauf).slice(0, 10);
    if (q.ausDokument || !k || !leute.has(id) || zu.has(k) || nameMedizinisch(q.name) || GESUND.test(q.name) || da.has(`${id}|${k}`)) continue;
    const alt = je.get(`${id}|${k}`); if (!alt || (alt.bis && (!bis || bis > alt.bis))) je.set(`${id}|${k}`, { maId: id, maName: leute.get(id), name: txt(q.name), bis });
  }
  return [...je.values()];
}
