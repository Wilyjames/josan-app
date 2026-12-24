// Z0 · 24.12.2026 — « Bei dir: 12 Zeilen, 3 dringend · 40 Fälle » : la même phrase dans la Lage (LageNeu.jsx, d'où elle vient) et dans « Heute » de Josan. PUR.
import { tt } from "../../i18n.js";
import { tonVon } from "../zwillingNeu/kern/ton.js";
import { zahlenVon } from "../zwillingNeu/kern/bestand.js";
import { leerSatz } from "../../lib/planUngelesen.js";
import { spaeterFaelle, zeilenFaelle } from "../../components/zeilenWorte.js";

/** `bestand` null : la lecture n'est pas entière, aucun nombre ne bouge sous les yeux (kern/bestand.js). */
export const bestandVon = (l) => (!l || l.bestand === undefined ? (l && l.eintraege.length ? zahlenVon(l, (e) => tonVon(e) === "rot") : { offen: 0, rot: 0 }) : l.bestand);
/** `zeilen` : « 5 von 12 Karten », quand la liste ouverte n'en montre qu'une partie. */
export function standSatz(l, { zeilen = null } = {}) {
  const da = l && l.eintraege.length, bestand = bestandVon(l), dringend = bestand ? bestand.rot : 0;
  if (!l || !l.gelesen || (da && !bestand)) return tt("wird gelesen …");
  return da ? [bestand.offen ? (bestand.faelle ? zeilenFaelle(bestand.offen, bestand.faelle, zeilen ? 0 : dringend) + spaeterFaelle(bestand.spaeter) : `${bestand.offen} ${tt("offen")}`) : null, bestand.weitere ? `${bestand.weitere} ${tt(bestand.weitere === 1 ? "weiterer Punkt" : "weitere Punkte")}` : null, zeilen || (dringend && !bestand.faelle ? `${dringend} ${tt("dringend")}` : null)].filter(Boolean).join(" · ") : tt(l.nichtGelesen.length ? "soweit gelesen, nichts offen" : leerSatz("nichts offen"));
}
