// ============================================================
//  08.11.2026 · MA-DESIGN — LA PORTE DE L'EN-TÊTE MA (jeton A : App.jsx L19790–L19908, sur place).
//
//  App.jsx lui passe, TEL QUEL, l'en-tête d'avant (`altEl` = <header className="mahead">…</header>).
//   · mode neuf (défaut) : .mx-top de la palette — date · KW (+ « Nicht stören »), salut,
//     puis TOUS les gestes de droite d'avant, inchangés (avatar/Profil, Tutorial, Suche, cloche
//     NotificationBell, Avatar, Abmelden) : aucun geste perdu, aucun second chemin ;
//   · repli : localStorage « ma.kopf » = « alt » → l'en-tête d'avant, inchangé.
// ============================================================
import { Children, isValidElement, useEffect, useState } from "react";
import { nichtStoerenLesen } from "../notifications/nichtStoeren.js";
import { tt } from "../../i18n.js";
import { kopfDatum, heuteSchichten, heuteHauptSchicht, schichtPhase } from "../maHeute/logic.js";
import { kopfGruss, initialen } from "./kopfLogik.js";
import { kopfAlt } from "./heuteSchalter.js";

const rechtsVon = (el) => {
  const kinder = el && el.props ? Children.toArray(el.props.children) : [];
  const r = kinder.find((k) => isValidElement(k) && k.props && k.props.className === "mahead-r");
  return r ? Children.toArray(r.props.children).filter(Boolean) : [];
};
// Palette : la cloche et l'avatar à droite du salut. Les autres gestes d'avant (Tutorial, Suche,
// Avatar, Abmelden…) restent, inchangés, sur une seconde ligne : à 390 px ils écrasaient le salut.
const istHaupt = (k) => isValidElement(k) && k.props && (k.props["data-anker"] === "ma-avatar" || (k.props.who && k.props.who.art === "ma"));

export default function MaKopfTor({ altEl = null, name = "", daten = null, meId = "", alt = kopfAlt() }) {
  // « 🌙 Nicht stören » : la même lecture que KopfZeile (maHeute), dite dans la ligne de date de la palette.
  const [ns, setNs] = useState(null);
  useEffect(() => { if (alt) return undefined; let lebt = true; nichtStoerenLesen().then((x) => { if (lebt) setNs(x); }, () => {}); return () => { lebt = false; }; }, [alt]);
  if (alt) return altEl;
  const jetzt = new Date();
  let phase;
  try { const s0 = daten ? heuteHauptSchicht(heuteSchichten(daten, name, meId, jetzt), jetzt) : null; phase = s0 ? schichtPhase(s0, jetzt).phase : null; } catch { phase = null; }
  const rechts = rechtsVon(altEl);
  // L'avatar du Profil dans la forme de la palette (.mx-avb/.mx-av, initiales) : MÊME geste (son onClick d'avant).
  const haupt = rechts.filter(istHaupt).sort((a) => (a.props["data-anker"] === "ma-avatar" ? 1 : -1)).map((k) => (k.props["data-anker"] === "ma-avatar"
    ? <button key="ma-avatar" type="button" className="mx-avb no-print" data-anker="ma-avatar" title={k.props.title} aria-label={k.props["aria-label"]}
      aria-pressed={k.props["aria-pressed"]} onClick={k.props.onClick}><span className="mx-av">{initialen(name)}</span></button> : k));
  const neben = rechts.filter((k) => !istHaupt(k));
  return (<>
    <header className="mx-top" data-anker="ma-kopf">
      <span className="mx-hi">
        <small data-anker="ma-kopf-datum">{kopfDatum(jetzt)}{ns && ns.moeglich && ns.an ? <span data-anker="ma-kopf-nicht-stoeren"> · 🌙 {tt("Nicht stören")}</span> : null}</small>
        <b data-anker="ma-gruss">{tt(kopfGruss(jetzt, phase))}{name ? `, ${String(name).split(" ")[0]}` : ""}</b>
      </span>
      {haupt}
    </header>
    {neben.length ? <div className="mx-top" data-anker="ma-kopf-gesten">{neben}</div> : null}</>);
}
