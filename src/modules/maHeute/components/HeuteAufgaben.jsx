// ============================================================
//  07.11.2026 · LAUF 4 · fenêtre MA — LA LISTE À FAIRE DE HEUTE (maquette v22).
//
//  Trois groupes : Dringend / Heute & morgen / Später, et l'anneau x/n
//  (erledigt sur le tout). Les lignes viennent de deux côtés :
//   · `basis` : ce que LageMitarbeiter lisait déjà (Schicht bestätigen,
//     unterschreiben, LN, Kompass, Nachweise) ;
//   · les sources de la maquette, lues ici quand l'hôte les donne : PSA,
//     Einweisung, Präsenz de l'équipe (Sakra), Aushänge / Unterweisung,
//     Fahrgemeinschaft « Ich komme? », Verfügbarkeit, Tankbeleg.
//  Rien n'est écrit ici : chaque ligne est une PORTE vers l'écran qui agit.
//  `AufgabenListe` est pure (aucun hook) ; `HeuteAufgabenQuellen` lit.
// ============================================================
import { tt } from "../../../i18n.js";
import { aufgabenGruppieren, aufgabenRing } from "../logic.js";
import { useHeuteAufgaben } from "../aufgabenQuellen.js"; import { lesbarAn, NICHT_GELESEN_MA } from "../../../lib/lesbarErledigt1215.js";

const ICON = { haken: "✅", kalender: "📅", dokument: "📄", liste: "📋", psa: "🦺", lernen: "🎓", team: "👥", auto: "🚗", inbox: "📥", beleg: "🧾", brett: "📣" };
const TON = { rot: "u", gelb: "o", info: "i" };

export function AufgabenListe({ liste = [], erledigt = 0, titel = "Noch offen", leerText = "Alles erledigt", gelesen = null }) {
  const gruppen = aufgabenGruppieren(liste);
  const r = aufgabenRing(liste.length, erledigt);
  return (
    <section className="sx-karte sx-erledigen mc-karte" data-anker="start.ma.heute" aria-labelledby="sx-ma-tun">
      <div className="mc-sec">
        <h3 className="sx-h" id="sx-ma-tun">{tt(titel)}</h3>
        <small>{liste.length ? `${liste.length} ${tt("offen")}` : lesbarAn() && gelesen === false ? tt("noch nicht alles gelesen") : tt("alles erledigt")}</small>
        <span className="mc-ring" style={{ "--p": r.prozent }} data-anker="heute.ring" aria-label={`${r.erledigt}/${r.gesamt}`}><b>{r.erledigt}/{r.gesamt}</b></span>
      </div>
      {liste.length ? gruppen.map((G) => (
        <div key={G.g} data-anker="heute.gruppe" data-gruppe={G.g}>
          <div className={"mc-grp " + G.ton}>{tt(G.wort)}</div>
          <ul className="sx-tun">
            {G.liste.map((z) => {
              const inhalt = (<>
                <span className={"mc-ic " + (TON[z.ton] || "")} aria-hidden="true">{ICON[z.ic] || "•"}</span>
                <span className="mc-tx"><b>{tt(z.verb)}{z.zahl ? ` (${z.zahl})` : ""}</b>{z.sub ? <small>{z.sub}</small> : null}</span>
                {z.due ? <span className={"mc-due" + (z.g === 0 ? " u" : "")}>{tt(z.due)}</span> : null}
              </>);
              return (
                <li key={z.id} className="sx-tun-li" data-anker="start.ma.tun" data-id={z.id}>
                  {z.tuer ? <button type="button" className="sx-tun-zeile mc-zeile" onClick={z.tuer}>{inhalt}</button>
                    : <div className="sx-tun-zeile mc-zeile">{inhalt}</div>}
                </li>);
            })}
          </ul>
        </div>)) : (lesbarAn() && gelesen === false ? <p className="sx-leer mc-ok" data-anker="start.ma.ungelesen">{tt(NICHT_GELESEN_MA)}</p> : <p className="sx-leer sx-leer-gut mc-ok" data-anker="start.ma.alles">✓ {tt(leerText)}</p>)}
      {erledigt > 0 && <div className="mc-lead" data-anker="heute.erledigt">✓ {erledigt} {tt("heute erledigt")}</div>}
    </section>
  );
}

export function HeuteAufgabenQuellen({ leerText, titel, ...quellen }) {
  const { liste, erledigt, gelesen } = useHeuteAufgaben(quellen);
  return <AufgabenListe liste={liste} erledigt={erledigt} titel={titel} leerText={leerText} gelesen={gelesen} />;
}

export default AufgabenListe;
