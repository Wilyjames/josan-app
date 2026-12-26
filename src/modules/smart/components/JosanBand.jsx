// ============================================================
//  SMART v2 · LOT A · 07.10.2026 — LA BANDE « JOSAN DENKT MIT ».
//  (Concept version 2, §2.2 ; clauses 381, 384 réponses 5 et 7, 385.)
//
//  CE QUE CE COMPOSANT EST : le rendu, et rien d'autre, de ce que
//  `lib/smart/beifahrer.js` a déjà rangé. Il ne lit aucun monde, ne juge
//  aucune règle, ne compte rien : il POSE des phrases, un signe par
//  dimension, et trois gestes par phrase. Un second juge dans un composant
//  diverge du premier au premier correctif (leçon du Kompass, S4).
//
//  UN GESTE SANS PORTE N'EST PAS RENDU (audit des gestes morts) : sans
//  `onGehZu`, pas de bouton « Erledigen » ; sans `onSpaeter`, pas de bouton
//  « Später » ; sans `onLage`, pas de ligne vers la Lage.
//
//  AUCUN NOMBRE DANS UNE PHRASE : le texte de la règle est une clé que
//  `tt()` traduit ; les noms (chantier, jour, personne) et les comptes
//  voyagent dans leurs propres éléments. Le jour de semaine est une clé
//  (il se traduit), le jour daté une valeur (il ne se traduit pas).
//
//  07.10.2026, 17 h, VU AU NAVIGATEUR sur la tête déployée : la coque passait
//  `onDossier` à la bande, mais la bande ne le recevait pas et ne le passait pas
//  à la phrase ; « Dossier öffnen » (lot F) n'existait donc nulle part à
//  l'écran, et la page du dossier était un écran livré sans hôte. La porte
//  traverse maintenant ; sans porte, toujours pas de bouton.
//
//  QUAND ELLE NE REND RIEN. Sur l'écran du Kompass, et quand il n'y a rien
//  nulle part : `null`. Le silence est une phrase du concept.
// ============================================================
import { nichtAllesGeladen } from "../../../lib/planUngelesen.js"; import { useState } from "react"; import { useKeinAnschnitt } from "../../../lib/feldPassung.js"; import { useGesehen } from "../useBandMessung.js"; import { useLesenUnterwegs } from "../../../lib/lesenUnterwegs.js";
import "../../gemeinsam/rundeBuero1226.css"; import "../../material/rundeMat1226.css"; import "../bandRuhig1224.css"; import "../loesen1224.css"; import "../kartenRuhig1224.css"; import "../listenRuhig1224.css"; import "../../unterkunft/hausRuhig1224.css"; import "../../antraege/personalRuhig1224.css"; import "../arbeitRuhig1224.css"; import "../../statistik/geldRuhig1224.css"; import "../../koordination/koordRuhig1224.css"; import "../../material/restRuhig1225.css"; import "../schirm1225.css"; import { tt } from "../../../i18n.js"; import { anzeigeTag } from "../../../lib/dates.js";   // 04.11 : « 2026-11-04 » se lit « 04.11.2026 » (UI allemande)
import { dimension, dimensionWort } from "../../../lib/smart/dimensionen.js";
import { BEIFAHRER_GRUND } from "../../../lib/smart/beifahrer.js"; import { warumErstesAn } from "../warumErstes.js"; import { BandWarumKette } from "./WarumErstes.jsx"; import JosanTat from "./JosanTat.jsx"; import { useLoest } from "../../../components/loesen/useLoest.js";   // N4 13.12 · ligne 208 (zwilling:warum_erstes_1213, AUS : rien)

/** L'emblème de la couche : un « W » (Wily) dans un cercle, dessiné sur place pour
 *  qu'aucune image ne se charge et qu'il suive la couleur d'accent. */
export function JosanMarke({ gross = false }) {
  const s = gross ? 28 : 18;
  return (
    <svg className="jd-marke" width={s} height={s} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <circle cx="12" cy="12" r="11" fill="currentColor" opacity="0.14" />
      <circle cx="12" cy="12" r="11" fill="none" stroke="currentColor" strokeWidth="1.4" />
      <path d="M5.8 7.6h2l1.5 6.1L11 7.6h2l1.7 6.1 1.5-6.1h2l-2.5 8.9h-2L12 10.6l-1.7 5.9h-2z" fill="currentColor" />
    </svg>
  );
}

/** UNE PHRASE DE JOSAN, exportée : la bande et la Lage la rendent de la même
 *  façon. Sans `offen`/`onWarum` (la Lage), elle tient son « Warum » seule. */
export function JosanSatz({ s, onGehZu = null, onSpaeter = null, onDossier = null }) {
  const [offen, setOffen] = useState(false), Z = useLoest(), lage = Z.von(s);
  return <Satz s={s} lage={lage} onErledigt={Z.merken(s, lage, 0)} offen={offen} onWarum={() => setOffen((o) => !o)} onGehZu={onGehZu} onSpaeter={onSpaeter} onDossier={onDossier} />;
}

/** 25.12.2026 · « Der Zwilling löst » (zwilling:loest_alles_1224) : ein kleiner Knopf an der Stelle des Knopfes von heute ; ohne eigene Lösung bleibt der von heute. */
const Loest = ({ lage: l, klein = false, heute = null, onErledigt }) => (l ? <l.Loesungen ursache={l.ursache} dinge={l.dinge} klein={klein} sonst={heute} neben={klein ? null : heute} onErledigt={onErledigt} /> : heute);

function Satz({ s, offen, onWarum, onGehZu, onSpaeter, onDossier = null, lage = null, onErledigt = null }) {
  const heute = onGehZu && s.aktion && s.aktion.view
    ? <button type="button" className="jd-g jd-g-tun" data-anker="josan-erledigen"
      onClick={() => onGehZu(s.aktion, s)}>{tt(s.geste || "Erledigen")}</button>
    : null;
  const d = dimension(s.dimension);
  const namen = s.namen.map((n) => anzeigeTag(n)).filter((n) => !String(tt(s.text)).includes(n));   // 23.12 : une date déjà dans la phrase ne se répète pas
  if (s.wochentag && !s.namen.length) namen.push(tt(s.wochentag));
  return (
    <li className={"jd-satz jd-" + (s.schwere || "info")} data-anker="josan-satz"
      data-regel={s.regel} data-dimension={s.dimension} data-entscheidung={s.id}>
      <div className="jd-zeile">
        <span className="jd-dim" data-anker="josan-dimension" title={d ? tt(d.satz) : ""}>
          <span aria-hidden="true">{d ? d.ic : ""}</span> {tt(dimensionWort(s.dimension))}
        </span>
        {s.ic ? <span className="jd-ic" aria-hidden="true">{s.ic}</span> : null}
        <b className="jd-text">{tt(s.text)}</b>
        {s.anzahl != null ? <span className="sm-chip" data-anker="josan-satz-anzahl">{s.anzahl}</span> : null}
        {namen.length ? <span className="jd-namen">{namen.join(" · ")}</span> : null}{s.bis ? <span className="jd-namen" data-anker="josan-bis">{tt("Bis:")} {s.bis}</span> : null}{/* S5-LAGE : la liste commune dit jusqu'à quand */}
      </div>
      <div className={"jd-gesten" + (s.geste ? " lgn-gesten" : "")}>
        <button type="button" className="jd-g" data-anker="josan-warum" aria-expanded={offen}
          onClick={() => onWarum(offen ? null : s.id)}>{tt("Warum?")}</button>
        {lage && offen ? null : <Loest lage={lage} klein heute={heute} onErledigt={onErledigt} />}
        {onSpaeter
          ? <button type="button" className="jd-g" data-anker="josan-spaeter"
            onClick={() => onSpaeter(s)}>{tt("Später")}</button>
          : null}
      </div>
      {lage && offen ? <Loest lage={lage} heute={heute} onErledigt={onErledigt} /> : null}
      {s.eintrag && !(lage && lage.echt && !offen) ? <JosanTat e={s.eintrag} klasse="jd-g" /> : null}{/* S5, 24.12 : Josan erledigt den nächsten Schritt gleich hier */}
      {offen
        ? <div className="jd-warum" data-anker="josan-warum-text">
          {warumErstesAn() ? <BandWarumKette s={s} /> : s.ursache ? <p>{tt(s.ursache)}</p> : null}
          {d ? <p className="jd-warum-dim">{tt(d.satz)}</p> : null}
          {s.warumDu ? <p>{tt(s.warumDu)}</p> : null}
          {s.verantwortlichLabel
            ? <p><span className="jd-k">{tt("Verantwortlich")}:</span> {tt(s.verantwortlichLabel)}</p> : null}
          {s.frist && !(warumErstesAn() && /^\d{4}-\d{2}-\d{2}/.test(s.frist)) ? <p><span className="jd-k">{tt("Frist")}:</span> <span className="jd-wert">{anzeigeTag(s.frist)}</span></p> : null}
          {s.abschluss
            ? <p><span className="jd-k">{tt("Abgeschlossen, wenn")}:</span> {tt(s.abschluss)}</p> : null}
          {/* 07.10.2026 · lot F (concept V2 §8) — LA PAGE DU DOSSIER : l'événement
              d'origine, les conséquences module par module, la chaîne, les
              participants, la condition de clôture. Sans porte, pas de bouton. */}
          {onDossier
            ? <button type="button" className="jd-g jd-g-tun" data-anker="josan-dossier"
              onClick={() => onDossier(s)}>{tt("Dossier öffnen")}</button>
            : null}
        </div>
        : null}
    </li>
  );
}

/** Die eine Zeile der Bande und, rechts daneben, der kleine Knopf ; ohne eigene Lösung nur die Zeile, wie heute. */
const Reihe = ({ lage, onErledigt, children }) => (lage && lage.echt ? <div className="jd-loes" data-anker="josan-band-loest">{children}<Loest lage={lage} klein onErledigt={onErledigt} /></div> : children);

/** Rien d'ici dans la file : la bande ne sait que CELA. « Hier ist nichts zu entscheiden » était faux dès que la page portait ses propres cas (Durchführung avec 10 Schichten ouvertes, 26.12.). */
function Anderswo({ zahl, unterwegs, onLage }) {
  return (
    <p className="jd-leer jd-anderswo" data-anker="josan-anderswo">
      <span>{tt(unterwegs || nichtAllesGeladen() ? "Hier ist gerade nicht alles geladen; in deiner Lage wartet etwas." : "Wily hat hier gerade keinen Vorschlag; in deiner Lage wartet etwas.")}</span>
      <span className="sm-chip" data-anker="josan-anderswo-zahl">{zahl}</span>
      <button type="button" className="jd-g jd-g-tun" onClick={onLage}>{tt("Lage öffnen")}</button>
    </p>
  );
}

/**
 * @param {object}   p
 * @param {object}   p.beifahrer  ce que `beifahrerFuer` a rendu
 * @param {Function} [p.onGehZu]  (aktion, satz) => void — la navigation de la coque
 * @param {Function} [p.onSpaeter] (satz) => void — le report sur l'appareil
 * @param {Function} [p.onLage]   () => void — ouvre la Lage (ou l'écran du Kompass)
 * @param {Function} [p.onDossier] (satz) => void — ouvre la page du dossier (lot F) ; sans porte, pas de bouton
 */
export default function JosanBand({ beifahrer, onGehZu = null, onSpaeter = null, onLage = null, onDossier = null, kompakt = false, anfangsAuf = false, onGesehen = null }) {
  const unterwegs = useLesenUnterwegs(); const [offen, setOffen] = useState(null); const listeRef = useKeinAnschnitt(), Z = useLoest(!!onLage);   /* nur im Büro : die Bande der Mitarbeiter-App hat keine Lage */ // r363.6 : die Kante des Rollkastens schneidet keinen Knopf (O3)
  // r363.7 · MA-PLAN (Auftrag Inhaber 31.10. ~21:30Z) : `kompakt` = auf dem
  // Plan-Reiter des Mitarbeiters EINE dezente Zeile unter der Schichtkarte.
  // Antippen klappt die ganze Bande auf (Warum?, Erledigen) : nichts entfernt.
  const [auf, setAuf] = useState(!!anfangsAuf); // anfangsAuf : nur der Anfangszustand (Bank, Render ohne DOM)
  const b = beifahrer || null; const sicht = b && b.gelesen && b.saetze ? (kompakt ? (auf ? null : b.saetze.slice(0, 1)) : b.saetze) : null, gesehenRef = useGesehen(sicht, onGesehen);   // S5-LAGE : §12, vu à l'écran, pas seulement posé
  if (!b) return null;
  // r363.7.2 (R56 #43 6549778142, Auflagen 1 und 4) : auch « noch nicht gelesen »
  // ist kompakt EINE Zeile ; aufgeklappt lässt sich die Bande wieder einklappen.
  // Der Satz ohne Schlusspunkt (die Ellipse setzt nur das CSS, einmal), die Art
  // (urlaub, tausch …) als kleines Etikett vor dem Pfeil.
  if (kompakt && auf) {
    return (
      <div className="jd-band-auf" data-anker="josan-band-auf">
        <JosanBand beifahrer={b} onGehZu={onGehZu} onSpaeter={onSpaeter} onLage={onLage} onDossier={onDossier} onGesehen={onGesehen} />
        <button type="button" className="jd-einklappen" data-anker="josan-band-einklappen" aria-expanded="true" onClick={() => setAuf(false)}>{tt("Einklappen")} <span aria-hidden="true">‹</span></button>
      </div>
    );
  }
  if (kompakt && (!b.gelesen || (b.saetze && b.saetze.length))) {
    const s0 = b.gelesen ? Z.mit(b.saetze)[0] : null, lage = Z.von(s0); const mehr = s0 ? (s0.anderswo ? (b.anderswo || 1) - 1 : b.saetze.length - 1 + (b.weitere || 0)) : 0;   // S5-LAGE : rien ici, la chose la plus urgente d'ailleurs, et combien d'autres
    const text = s0 ? String(tt(s0.text)).trim().replace(/[\s.…]+$/u, "") : tt("Wily hat die Warteschlange noch nicht gelesen.");
    const arten = s0 && s0.namen && s0.namen.length ? s0.namen.map((n) => anzeigeTag(n)).filter((n) => !text.includes(n)) : [];
    const woanders = !!(s0 && s0.anderswo && onLage);   // 24.12 (ordre du Chef « tu me les remets ») : rien ici, mais quelque chose dans la Lage → le titre, la phrase et « Lage öffnen » du 22.12. sont de nouveau visibles, sans clic
    return (
      <section ref={gesehenRef} className={"jd-band jd-band-zeile no-print" + (s0 ? "" : " jd-band-stumm")} data-anker="josan-band" aria-label={tt("Wily denkt mit")}>
        {woanders ? <div className="jd-kopf" data-anker="josan-band-kopf"><JosanMarke /><b>{tt("Wily denkt mit")}</b></div> : null}
        <Reihe lage={lage} onErledigt={Z.merken(s0, lage, 0)}><button type="button" className="jd-zeile-knopf" data-anker="josan-band-zeile" aria-expanded="false" onClick={() => setAuf(true)}>
          {woanders ? null : <JosanMarke />}<span className="jd-zeile-text" data-anker={s0 ? undefined : "josan-nicht-gelesen"}>{s0 && s0.anderswo ? `${tt("Am dringendsten")}: ` : ""}{text}</span>
          {arten.length ? <span className="jd-zeile-art" data-anker="josan-band-art">{(s0.kurz || arten.slice(0, 1)).join(" · ")}</span> : null}
          {mehr > 0 ? <span className="sm-chip" data-anker="josan-band-weitere">+{mehr}</span> : null}
          <span className="warn-zeile-pfeil" aria-hidden="true">›</span>
        </button></Reihe>
        {woanders ? <Anderswo zahl={b.anderswo} unterwegs={unterwegs} onLage={onLage} /> : null}
      </section>
    );
  }

  if (!b.gelesen) {
    return (
      <section className="jd-band jd-band-stumm no-print" data-anker="josan-band" aria-label={tt("Wily denkt mit")}>
        <div className="jd-kopf" data-anker="josan-band-kopf"><JosanMarke /><b>{tt("Wily denkt mit")}</b></div>
        <p className="jd-leer" data-anker="josan-nicht-gelesen">{tt("Wily hat die Warteschlange noch nicht gelesen.")}</p>
      </section>
    );
  }
  if (b.grund === BEIFAHRER_GRUND.KOMPASS_HIER) return null;
  if (b.grund === BEIFAHRER_GRUND.NICHTS) return null;

  return (
    <section ref={gesehenRef} className="jd-band no-print" data-anker="josan-band" aria-label={tt("Wily denkt mit")}>
      <div className="jd-kopf" data-anker="josan-band-kopf">
        <JosanMarke /><b>{tt("Wily denkt mit")}</b>
        {b.weitere > 0 ? <span className="sm-chip" data-anker="josan-band-weitere" title={tt("Weitere Punkte auf diesem Bildschirm")}>+{b.weitere}</span> : null}
      </div>
      {b.saetze.length
        ? <ul className="jd-liste" ref={listeRef}>
          {Z.mit(b.saetze).map((s, i) => { const lage = Z.von(s); return (
            <Satz key={s.id} s={s} lage={lage} onErledigt={Z.merken(s, lage, i)} offen={offen === s.id} onWarum={setOffen}
              onGehZu={onGehZu} onSpaeter={onSpaeter} onDossier={onDossier} />
          ); })}
        </ul>
        : null}
      {b.grund === BEIFAHRER_GRUND.ANDERSWO && onLage
        ? <Anderswo zahl={b.anderswo} unterwegs={unterwegs} onLage={onLage} />
        : null}
    </section>
  );
}
