// ============================================================
//  AUTO-KOMM (14.12.2026) — clé zwilling:leitstand_reste_1214 : la ligne « Totzeit » dit CE QUI dépasse.
//  Relecture DOK : « Schicht → Leistungsnachweis : 1,7 Std. — über Grenze · Grenze 3 Tage » — une valeur sous la limite
//  marquée « über Grenze » ; la vraie raison (la plus ancienne qui attend) n'était qu'en petit, et Std. contre Tage.
//  AN : la valeur en gras = celle qui est jugée (le maximum du médian et de la plus ancienne en attente, comme
//  totzeit.js#beobachter) ; le jugement nomme sa cause (« älteste wartet 79,5 Tage — über Grenze (3 Tage) ») ; toutes
//  les durées d'une ligne dans l'unité de sa limite (Tage dès 48 h, sinon Std.).
//  AUS : PremiumReste.jsx rend la ligne d'hier, au caractère près (ce composant n'est pas appelé).
//  Même balisage que la ligne d'hier (li[data-totzeit], data-beobachter, b, strong, small, em[data-ton]). Pur, aucune paie.
// ============================================================
import { tt } from "../../../i18n.js"; import { hfTexteAn } from "../../../lib/hotfixTexte1214.js"; import { einheitZeile, totzeitWorte, wartezeitTitel, lw } from "./lageHf1214.js"; import { ZeilenKnopf, wartezeitZiel } from "../premium/kachelHf1214.jsx";

const R1 = (x) => Math.round((+x || 0) * 10) / 10;
const zahl = (x) => String(R1(x)).replace(".", ",");

/** L'unité d'une ligne : celle de sa limite (Tage dès 48 h, sinon Std.). */
export const einheitVon = (grenzeH) => (grenzeH >= 48 ? "tage" : "std");
/** Une durée dans l'unité donnée : « 79,5 Tage », « 1 Tag », « 0,1 Tage », « 26 Std. ». */
export function dauerIn(h, einheit) {
  if (h == null || !Number.isFinite(+h)) return "—";
  if (einheit === "tage") { const d = R1(h / 24); return `${zahl(d)} ${d === 1 ? "Tag" : "Tage"}`; }
  return `${zahl(h)} Std.`;
}

/** Le texte clair d'une boucle mesurée par totzeit.js#totzeitMessen. Rend { wert, urteil, ok, details[] } ou null (non mesurée). */
export function totzeitKlartext(t) {
  if (!t || !(t.gemessen || t.wartend)) return null; if (hfTexteAn()) return totzeitWorte(t);
  const e = hfTexteAn() ? einheitZeile(t) : einheitVon(t.grenzeH);
  const d = (h) => dauerIn(h, e);
  const median = t.gemessen ? t.medianH : null;
  const aelteste = t.wartend ? t.aeltesteWartendH : null;
  const durchWarten = aelteste != null && (median == null || aelteste >= median);
  const wert = durchWarten ? aelteste : median;
  const grenze = `(${d(t.grenzeH)})`;
  const urteil = t.beobachter
    ? `${durchWarten ? `${tt("älteste wartet")} ${d(aelteste)}` : `${tt("Median")} ${d(median)}`} — ${tt("über Grenze")} ${grenze}`
    : `${tt("im Rahmen")} ${grenze}`;
  const details = [];
  if (t.gemessen) details.push(`${tt("Median")} ${d(median)} ${tt("aus")} ${t.n} · 90 %: ${d(t.p90H)}`);
  else details.push(tt("noch keine abgeschlossene Messung"));
  if (t.wartend) details.push(`${t.wartend} ${tt("warten")}${durchWarten ? "" : ` (${tt("älteste")} ${d(aelteste)})`}`);
  return { wert: d(wert), urteil, ok: !t.beobachter, details };
}

/** La ligne d'une boucle, sous la clé (AN). */
export function TotzeitKlar({ t, onGehZu = undefined }) {
  const k = totzeitKlartext(t);
  return (
    <li data-totzeit={t.key} {...(t.beobachter ? { "data-beobachter": "" } : {})}>
      <b>{hfTexteAn() ? tt(wartezeitTitel(t)) : <>{tt("Totzeit")} · {tt(t.label)}</>}</b>
      {k ? <strong {...(t.gemessen ? {} : { "data-wartet": "" })}>{k.wert}</strong> : <strong data-leer="">{tt(lw("nicht gemessen"))}</strong>}
      <small>{k ? <><em {...(k.ok ? { "data-ton": "ok" } : {})}>{k.urteil}</em>{k.details.map((x) => ` · ${x}`).join("")}</> : null}</small>{onGehZu !== undefined && hfTexteAn() ? <ZeilenKnopf ziel={wartezeitZiel(t, onGehZu)} /> : null}
    </li>
  );
}
