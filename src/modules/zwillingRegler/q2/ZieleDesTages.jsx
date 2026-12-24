// Z1 · Q2 6.A3 (clé zwilling:q2_konzept_1213) — le bloc « Ziele des Tages » du Tagesbericht : les objectifs en écart de
// la boucle du profil principal et ses actions (zieleDesTages.js). Classes existantes seulement (bloc Aufträge, §26 de
// styles/tagesbericht.js) : aucune règle CSS ajoutée. Le geste « In Geplant übernehmen » rend une ligne à l'hôte
// (`onInGeplant`), qui la passe au TagEditor (geplantZusatz) : une frappe, jamais un champ écrasé.
import { useState } from "react";
import { tt } from "../../../i18n.js";
import { zieleDesTages } from "./zieleDesTages.js";

function stundenText(h, geschaetzt) {
  if (!Number.isFinite(h) || h <= 0) return "";
  const n = String(Math.round(h * 10) / 10).replace(".", ",");
  return `${geschaetzt ? "≈ " : ""}${n} Std.`;
}
const faelleText = (n) => (Number.isFinite(n) && n > 0 ? (n === 1 ? tt("1 Fall") : `${n} ${tt("Fälle")}`) : "");

/** @param {{ drole:string, welt:object|null, bericht:object|null, datum:string, heute:string, onInGeplant?:Function }} p */
export default function ZieleDesTages({ drole = "", welt = null, bericht = null, datum = "", heute = "", onInGeplant = null }) {
  const [genommen, setGenommen] = useState(() => new Set());
  const z = zieleDesTages({ drole, welt, bericht, datum, heute });
  const kopf = (
    <header className="tb-auftrag-kopf">
      <h3>{tt("Ziele des Tages")}</h3>
      <span>{tt("aus deinem Regelkreis")}</span>
    </header>
  );
  if (z.stand === "kein_regelkreis")
    return <section className="tb-auftrag" aria-label={tt("Ziele des Tages")} data-anker="tagesbericht.ziele-des-tages" data-stand="kein-regelkreis">
      {kopf}<p className="tb-hinweis">{tt("Für dein Profil ist kein Regelkreis hinterlegt — hier stehen keine Ziele.")}</p></section>;
  if (z.stand === "nicht_gemessen")
    return <section className="tb-auftrag" aria-label={tt("Ziele des Tages")} data-anker="tagesbericht.ziele-des-tages" data-stand="nicht-gemessen">
      {kopf}<p className="tb-hinweis" role="status">{tt("Nicht gemessen: Deine Aufgabenlage ist gerade nicht gelesen. Es werden keine Ziele geraten.")}</p></section>;
  const rest = z.aktionen.length;   // 24.12. : die Liste darunter kann « LN fehlt » nennen, auch wenn kein Ziel abweicht ; der Satz sagt es dann mit
  const geben = (a) => {
    if (typeof onInGeplant !== "function" || !z.uebernehmbar) return;
    onInGeplant({ datum, thema_id: z.themaId, zeile: a.zeile, id: `ziel-${a.id}` });
    setGenommen((alt) => new Set(alt).add(a.id));
  };
  return (
    <section className="tb-auftrag" aria-label={tt("Ziele des Tages")} data-anker="tagesbericht.ziele-des-tages" data-stand="gemessen">
      {kopf}
      <p className="tb-auftrag-meta">
        <span className={z.offen || rest ? "tb-auftrag-zustand tb-auftrag-zustand--ohne-quittung" : z.gesamt ? "tb-auftrag-zustand tb-auftrag-zustand--uebernommen" : "tb-auftrag-zustand"}>
          {z.offen ? `${z.offen} ${tt("von")} ${z.gesamt} ${tt("Zielen mit Abweichung")}`
            : `${tt(z.gesamt ? "Messbare Ziele erreicht" : "Heute ist kein Ziel messbar")}${rest ? ` · ${rest} ${tt(rest === 1 ? "Schritt offen" : "Schritte offen")}` : ""}`}
        </span>
        <span>{tt(z.rolle)}</span>
      </p>
      {z.ziele.length ? (
        <ul className="tb-auftrag-liste" data-teil="ziele">
          {z.ziele.map((x) => (
            <li key={x.id} className="tb-auftrag-karte" data-ziel={x.id}>
              <p className="tb-auftrag-titel">{tt(x.text)}</p>
              <p className="tb-auftrag-meta">
                {faelleText(x.faelle) ? <span>{faelleText(x.faelle)}</span> : null}
                {stundenText(x.stunden, x.geschaetzt) ? <span>{stundenText(x.stunden, x.geschaetzt)}{x.geschaetzt ? ` ${tt("(geschätzt)")}` : ""}</span> : null}
              </p>
            </li>
          ))}
        </ul>
      ) : null}
      {z.aktionen.length ? (
        <ul className="tb-auftrag-liste" data-teil="aktionen" aria-label={tt("Nächste Schritte")}>
          {z.aktionen.map((a, i) => (
            <li key={a.id} className="tb-auftrag-karte tb-auftrag-karte--vertretung" data-aktion={a.id}>
              <p className="tb-auftrag-titel">{`${i + 1}. `}{tt(a.text)}</p>
              <p className="tb-auftrag-meta">
                {a.ort ? <span>{a.ort}</span> : null}
                {faelleText(a.anzahl) ? <span>{faelleText(a.anzahl)}</span> : null}
                {stundenText(a.stunden, a.geschaetzt) ? <span>{stundenText(a.stunden, a.geschaetzt)}</span> : null}
              </p>
              <div className="tb-auftrag-aktion">
                {genommen.has(a.id)
                  ? <span className="tb-auftrag-zustand tb-auftrag-zustand--uebernommen" role="status">{tt("In Geplant übernommen")}</span>
                  : z.uebernehmbar && typeof onInGeplant === "function"
                    ? <button type="button" className="tb-knopf" data-geste="ziel-geplant" onClick={() => geben(a)}>{tt("In Geplant übernehmen")}</button>
                    : null}
              </div>
            </li>
          ))}
        </ul>
      ) : null}
      {z.aktionen.length && !z.uebernehmbar ? <p className="tb-hinweis">{tt(z.themaId ? "Für einen künftigen Tag wird nichts in Geplant übernommen." : "In deinem Tagesbericht gibt es heute kein Aufgabenfeld — die Schritte lassen sich deshalb nicht dorthin übernehmen.")}</p> : null}
    </section>
  );
}
