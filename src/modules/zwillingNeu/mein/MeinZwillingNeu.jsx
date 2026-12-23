// ============================================================
//  ZWILLING NACH PLANSPIEL 1223 · Z1-MEIN — « Mein digitaler Zwilling », en trois parties :
//   1. « Was jetzt bei dir liegt » : au plus cinq choses, la plus urgente d'abord, un bouton chacune ;
//   2. « Was dein Zwilling heute für dich getan hat », avec « Rückgängig » ;   3. « Was als Nächstes kommt ».
//  Rendu PUR : rien n'est lu ni écrit ici. `liste` a la forme de kern/liste.js (Z0) ; `getan` null = nicht gelesen, jamais un faux 0.
//  La même pièce sert la page (15 profils), la carte du Tagesbericht (`karte`) et la page du Mitarbeiter.
// ============================================================
import { useInsertionEffect, useState } from "react";
import { tt } from "../../../i18n.js";
import { stilSetzen } from "./stil.js";

export const HOECHSTENS = 5;
const L = (x) => (Array.isArray(x) ? x : []);

function Knopf({ art = "sek", children, onClick, ...rest }) {
  return <button type="button" className="mzn-knopf" data-art={art} onClick={onClick} {...rest}>{children}</button>;
}

function Fall({ e, erst, onZiel }) {
  return (
    <li className="mzn-fall" data-fall={e.id} data-dringend={e.dringend ? "" : undefined}>
      <div className="mzn-oben">{e.bis ? <span className="mzn-bis">{tt("bis")} {e.bis}</span> : <span>{tt("ohne Frist")}</span>}</div>
      <p className="mzn-was">{e.was}</p>
      {e.wo || e.wann ? <p className="mzn-satz mzn-ort">{e.wo ? <span>{e.wo}</span> : null}{e.wann ? <span>{e.wann}</span> : null}</p> : null}
      <p className="mzn-satz">{[e.warumDu, e.folge].filter(Boolean).join(" ")}</p>
      {e.ziel ? <Knopf art={erst ? "prim" : "sek"} data-geste="mzn-oeffnen" onClick={() => onZiel(e.ziel, e)}>{tt(e.ziel.text || "Öffnen")}</Knopf> : null}
    </li>
  );
}

/** Une ligne : l'heure ou le jour, la chose, au plus un geste à droite. */
function Reihe({ zeit = "", was, unter = "", knopf = null, ...data }) {
  return (
    <li className="mzn-reihe" data-ohne-zeit={zeit ? undefined : ""} data-knopf={knopf ? "" : undefined} {...data}>
      {zeit ? <time>{zeit}</time> : null}
      <div><b>{was}</b>{unter ? <small>{unter}</small> : null}</div>
      {knopf || <span aria-hidden="true" />}
    </li>
  );
}

const Kopf = ({ als: H = "h3", titel, rechts = "" }) => <header className="mzn-kopf"><H>{tt(titel)}</H>{rechts ? <span>{rechts}</span> : null}</header>;

/**
 * @param liste    { eintraege, gruppen, danach, nichtGelesen } ; null = on lit encore
 * @param getan    [{ id, um, was, wo, rueck }] ; null = nicht gelesen ; undefined = on lit encore
 * @param onZiel   (ziel, eintrag) ouvre l'endroit exact ; onRueck(getan) défait ; onGruppe(gruppe) ouvre la liste entière du sujet
 * @param weiteres le deuxième niveau (toutes ses fonctions, tous les Abläufe), replié
 */
export default function MeinZwillingNeu({ liste, getan, onZiel, onRueck, onGruppe, laeuft = false, meldung = null, karte = false, onAlles = null, weiteres = null }) {
  useInsertionEffect(() => { stilSetzen(); }, []);
  const [alle, setAlle] = useState(false);
  const eintraege = L(liste && liste.eintraege), danach = L(liste && liste.danach), gruppen = L(liste && liste.gruppen), nicht = L(liste && liste.nichtGelesen);
  const grenze = karte ? 1 : HOECHSTENS, sichtbar = alle ? eintraege : eintraege.slice(0, grenze), rest = eintraege.length - sichtbar.length;
  const jetzt = (
    <section className="mzn-teil" data-anker="mzn.jetzt">
      <Kopf als={karte ? "h3" : "h2"} titel="Was jetzt bei dir liegt" rechts={!liste ? "" : eintraege.length ? String(eintraege.length) : ""} />
      {meldung ? <p className="mzn-meldung" data-fehler={meldung.fehler ? "" : undefined} role={meldung.fehler ? "alert" : "status"}>{meldung.text}</p> : null}
      {!liste ? <p className="mzn-ruhe" role="status">{tt("Wird gelesen …")}</p>
        : eintraege.length ? <ol className="mzn-liste">{sichtbar.map((e, i) => <Fall key={e.id} e={e} erst={i === 0} onZiel={onZiel} />)}</ol>
          : <p className="mzn-ruhe" data-anker="mzn.nichts"><b>{tt(nicht.length ? "Nichts offen, soweit gelesen." : "Gerade liegt nichts bei dir.")}</b>{danach.length ? tt("Unten steht, was als Nächstes kommt.") : null}</p>}
      {nicht.length ? <p className="mzn-nicht" role="status" data-anker="mzn.nicht-gelesen">{tt("nicht gelesen")}: {nicht.map((w) => tt(w)).join(", ")}</p> : null}
      {karte ? (onAlles ? <Knopf art="text" data-geste="mzn-alles" onClick={onAlles}>{rest > 0 ? `${tt("Alle ansehen")} (${eintraege.length})` : tt("Mein digitaler Zwilling öffnen")}</Knopf> : null)
        : rest > 0 ? <Knopf art="text" data-geste="mzn-alle" onClick={() => setAlle(true)}>{tt("Alle ansehen")} ({eintraege.length})</Knopf> : null}
    </section>
  );
  if (karte) return <div className="mzn" data-anker="mein-zwilling-neu.karte">{jetzt}</div>;
  return (
    <div className="mzn" data-seite="" data-anker="mein-zwilling-neu">
      <div className="mzn-spalte">
        {jetzt}
        {gruppen.length ? (
          <section className="mzn-teil" data-anker="mzn.gruppen">
            <Kopf titel="Vorschläge deines Zwillings" />
            <ul className="mzn-reihen">
              {gruppen.map((g) => <Reihe key={g.thema} data-thema={g.thema} was={`${g.anzahl} × ${g.thema}`} knopf={<Knopf data-geste="mzn-gruppe" onClick={() => onGruppe(g)}>{tt(g.geste || "Ansehen")}</Knopf>} />)}
            </ul>
          </section>
        ) : null}
      </div>
      <div className="mzn-spalte">
        <section className="mzn-teil" data-anker="mzn.getan">
          <Kopf titel="Was dein Zwilling heute für dich getan hat" />
          {getan === undefined ? <p className="mzn-ruhe" role="status">{tt("Wird gelesen …")}</p>
            : getan === null ? <p className="mzn-nicht" role="status">{tt("nicht gelesen")}: {tt("Aufträge des Zwillings")}</p>
              : getan.length ? <ul className="mzn-reihen">{getan.map((g) => <Reihe key={g.id} data-getan={g.id} zeit={g.um} was={g.was} unter={g.wo} knopf={g.rueck ? <Knopf disabled={laeuft} data-geste="mzn-rueck" onClick={() => onRueck(g)}>{tt("Rückgängig")}</Knopf> : null} />)}</ul>
                : <p className="mzn-ruhe">{tt("Heute hat dein Zwilling noch nichts für dich erledigt.")}</p>}
        </section>
        <section className="mzn-teil" data-anker="mzn.danach">
          <Kopf titel="Was als Nächstes kommt" />
          {!liste ? <p className="mzn-ruhe" role="status">{tt("Wird gelesen …")}</p>
            : danach.length ? <ul className="mzn-reihen">{danach.map((d) => <Reihe key={d.id} data-danach={d.id} zeit={d.wann} was={d.was} unter={d.wo} />)}</ul>
              : <p className="mzn-ruhe">{tt(nicht.length ? "Nichts geplant, soweit gelesen." : "Es ist nichts weiter geplant.")}</p>}
        </section>
        {weiteres ? <details className="mzn-weiter"><summary className="mzn-knopf" data-art="text">{tt("Alle Funktionen und Abläufe")}</summary>{weiteres}</details> : null}
      </div>
    </div>
  );
}
