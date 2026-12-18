// ============================================================
//  V2 · KRISE · KriseVerantwortlich.jsx (compte 2, lot F37 = audit P lot P-C, concept 9.5 l. 694 et l. 821) — deux blocs
//  rendus par KriseChronik (via le patch docs/plan-1217/compte2/besoins/verantwortlich-kriseChronik.patch, krise/** = zone
//  interdite du compte 2) SEULEMENT clé concept:v2_bestaetigung_verantwortlich_1219 AN :
//   · Bedingungen : chaque confirmation, sa stelle (vorgeschlagen / festgelegt), sa Frist, son état, et le geste
//     « Verantwortlich festlegen » (boutons, SUR LA COPIE : rien n'est enregistré) ;
//   · Teilstand : erhalten / gescheitert / offen / ohne Antwort, avec la stelle qui reprend.
//  Clé AUS : KriseChronik patché importe ce fichier sans le rendre → l'écran d'avant, à l'octet (banc ①).
// ============================================================
import { useRef, useState } from "react";
import { tt } from "../../../../i18n.js";
import { OPTIONEN } from "../kriseWelt.js";
import { STELLEN, ZUSTAND_TEXT, bestaetigungsStand, verantwortlichSetzen } from "./verantwortlich.js";

const NAME = Object.fromEntries(OPTIONEN.map((o) => [o.id, o.text]));
const name = (id) => NAME[id] || id;

/** Les confirmations du dossier, avec le geste « Verantwortlich festlegen ». */
export function BedingungenVerantwortlich({ c, n, stellen, setzen, jetzt = null }) {
  const [offen, setOffen] = useState(null);
  const knoepfe = useRef({});   // I24 (relecture, B-V1) : le bouton « Verantwortlich festlegen » de chaque confirmation, pour y rendre le focus
  const st = bestaetigungsStand(c.bedingungen, c.schritte, { n, stellen, jetzt });
  return (
    <div className="v2e-stapel" data-anker="v2.krise.bedingungen" data-verantwortlich="">
      {st.zeilen.map((z) => (
        <div key={z.option} className="v2e-vgl-zeile" data-bedingung={z.option} data-zustand={z.zustand} data-stand={z.stand}>
          <span>{tt(z.was)}</span>
          <span>
            {tt("Verantwortlich")}: <b>{tt(z.stelle)}</b> ({tt(z.stand === "festgelegt" ? "festgelegt" : `vorgeschlagen: ${z.quelle}`)}) · {tt(z.frist)} · <b>{tt(ZUSTAND_TEXT[z.zustand])}</b>
            {z.zustand === "ohne_antwort" ? <> · {tt(`angefragt ${z.angefragt}, Antwort bis ${z.antwortBis} ausgeblieben`)}</> : null}
          </span>
          <button type="button" ref={(el) => { knoepfe.current[z.option] = el; }} className="v2e-knopf" aria-expanded={offen === z.option} data-geste="v2-krise-verantwortlich" onClick={() => setOffen(offen === z.option ? null : z.option)}>
            {tt("Verantwortlich festlegen")}
          </button>
          {offen === z.option ? (
            <div className="v2e-reihe" role="group" aria-label={tt(`Verantwortlich für ${name(z.option)}`)}>
              {STELLEN.map((s) => (
                <button key={s} type="button" aria-pressed={z.stand === "festgelegt" && z.stelle === s} data-stelle={s} onClick={() => { setzen(verantwortlichSetzen(stellen, z.option, s)); setOffen(null); const k = knoepfe.current[z.option]; if (k && k.focus) k.focus(); }}>{tt(s)}</button>
              ))}
            </div>
          ) : null}
        </div>
      ))}
      <p className="v2e-leise" role="status">{tt(`Ohne Antwort: ${st.antwortMinuten} Min. nach der Anfrage keine Antwort. Auf der Kopie: nichts wird gespeichert.`)}</p>
    </div>
  );
}

/** L'échec partiel du pas courant : erhalten / gescheitert / offen / ohne Antwort, avec qui reprend. */
export function TeilstandVier({ c, n, stellen, jetzt = null }) {
  const st = bestaetigungsStand(c.bedingungen, c.schritte, { n, stellen, jetzt });
  const zeile = (k, titel) => (st.gruppen[k].length ? <p className="v2e-leise" data-liste={k}><b>{tt(titel)}:</b> {st.gruppen[k].map((x) => tt(name(x))).join(", ")}</p> : null);
  const reprise = st.zeilen.filter((z) => z.reprise);
  return (
    <>
      {zeile("erhalten", "Erhalten")}
      {zeile("gescheitert", "Gescheitert")}
      {zeile("offen", "Offen")}
      {zeile("ohne_antwort", "Ohne Antwort")}
      {reprise.length ? <p className="v2e-leise" data-reprise-stelle="">{reprise.map((z) => tt(`${name(z.option)}: übernimmt ${z.reprise.stelle}${z.reprise.stand === "festgelegt" ? "" : " (vorgeschlagen)"}`)).join(" · ")}</p> : null}
    </>
  );
}
