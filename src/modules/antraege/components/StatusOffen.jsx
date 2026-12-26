// MA-1 · 23.12.2026 (D20) — un « ✓ » ne se montre que si le serveur a le geste. Tant qu'il attend sur le téléphone, ou que le serveur l'a refusé, l'écran le dit.
import { useEffect } from "react";
import { tt } from "../../../i18n.js";
import { useStatusOffen, useStatusWartende } from "../statusOffenHook.js";
import { fehlerWort, wartendeStatusSenden } from "../checkinStatus.js";

const zwei = (n) => String(n).padStart(2, "0");
const wann = (am) => { const d = new Date(am), h = new Date(); if (isNaN(d)) return ""; const uhr = `${zwei(d.getHours())}:${zwei(d.getMinutes())}`; return d.toDateString() === h.toDateString() ? uhr : `${zwei(d.getDate())}.${zwei(d.getMonth() + 1)}., ${uhr}`; };

/** À la place de la coche : `ok` quand le geste est arrivé, sinon le sablier ou la croix. */
export function StatusHaken({ schichtRef, status, ok = null }) { const x = useStatusOffen(schichtRef, status); return x ? <span aria-hidden="true">{x.abgelehnt ? "✕" : "⏳"} </span> : ok; }
/** Le mot qui va avec, après l'heure ; rien quand le geste est arrivé. */
export function StatusWort({ schichtRef, status, klasse = undefined, vor = "" }) { const x = useStatusOffen(schichtRef, status); return x ? <small className={klasse} data-anker="status-offen"> {vor ? tt(vor) + " " : ""}{tt(x.abgelehnt ? "nicht angekommen" : "wartet auf Netz")}</small> : null; }

/** Heute, tous jours : ce que le serveur n'a pas pris. La référence finit par l'identité de la personne : jamais celle d'un collègue. */
export default function StatusNichtAngekommen({ meId }) {
  useEffect(() => { if (meId) wartendeStatusSenden(); }, [meId]);   // MA-RECETTE : reconnexion sans recharger — ce qui attend pour ce compte part
  const l = useStatusWartende().filter((y) => meId && y.abgelehnt && String(y.ref || "").endsWith(`:${meId}`));
  const zeigen = l.filter((y) => y.status === "feierabend" || !l.some((z) => z.ref === y.ref && z.status === "feierabend"));
  return zeigen.length ? <div className="mx-card" role="alert" data-anker="heute.status-abgelehnt" style={{ padding: "var(--sp-3) var(--sp-4)" }}>{zeigen.map((y) => <p key={y.ref + y.status} style={{ margin: 0 }}>
    <b>{tt(y.status === "feierabend" ? "Dein Feierabend" : "Dein „Vor Ort“")} {wann(y.am)} {tt("ist nicht angekommen.")}</b> {tt(fehlerWort(y.abgelehnt) || "Er wurde nicht angenommen.")} {/Bescheid/.test(fehlerWort(y.abgelehnt)) ? null : tt("Sag bitte der Einsatzleitung Bescheid.")}</p>)}</div> : null;
}
