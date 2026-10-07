// ============================================================
//  SMART v2 · LOT H, PARTIE 2 — L'ÉCRAN DE LA BOUCLE FERMÉE.
//  « Was hat Josan diese Woche verhindert ? » — pour la Geschäftsführung, le
//  Teamleiter et le QM (l'hôte garde le droit).
//
//  CE COMPOSANT NE CALCULE RIEN : `lib/smart/bilanz.js` rend les listes.
//  AUCUNE PHRASE NE PORTE UN NOMBRE : les comptes vivent dans des pastilles,
//  les mots se traduisent seuls. Une liste dont la source n'a pas été lue le
//  dit à sa place, au lieu d'afficher « 0 ».
//
//  ANCRES : bilanz, bilanz-ungelesen, bilanz-liste (data-liste), bilanz-zahl,
//  bilanz-eintrag, bilanz-stumm.
// ============================================================
import { tt } from "../../../i18n.js";
import { BILANZ_STAND } from "../../../lib/smart/bilanz.js";

/** Les cinq listes, dans l'ordre où l'on raisonne : ce qui a marché, ce qui
 *  a disparu sans qu'on sache pourquoi, puis les reports, les refus, les
 *  décisions. Les mots sont des clés de traduction. */
export const BILANZ_LISTEN = Object.freeze([
  { id: "angenommen", titel: "Angenommen und erledigt", hinweis: "Verschwunden nach einer protokollierten Handlung." },
  { id: "verschwunden", titel: "Verschwunden, Ursache nicht gemessen", hinweis: "Keine protokollierte Handlung, oder die Quelle hat geschwiegen." },
  { id: "vertagt", titel: "Vertagt", hinweis: "Was aus dem Aufschub geworden ist." },
  { id: "abgelehnt", titel: "Abgelehnt", hinweis: "Mit Grund, und ob es trotzdem eingetreten ist." },
  { id: "geschlossen", titel: "Mit Entscheidung geschlossen", hinweis: "Von einer Person mit Grund geschlossen." },
]);

export const DANACH_WORT = Object.freeze({
  wieder_da: "wieder da", geloest: "erledigt", noch_vertagt: "noch vertagt",
  trotzdem_da: "trotzdem eingetreten", verschaerft: "verschärft", unklar: "unklar",
});
export const GRUND_WORT = Object.freeze({
  ohne_geste: "ohne protokollierte Handlung",
  quelle_stumm: "Quelle hat geschwiegen",
  verlauf_nicht_gelesen: "Verlauf nicht gelesen",
});

/** La SOURCE d'une ligne, dite par un mot de la maison : un identifiant de
 *  code (« aufschuebe ») ne s'affiche jamais. */
export const QUELLE_WORT = Object.freeze({
  verlauf: "Verlauf", aufschuebe: "Kompass", akten: "Entscheidung", entscheidungen: "Aufgabenliste",
});

const datum = (z) => String(z || "").slice(0, 10);

function Eintrag({ listeId, e }) {
  return (
    <li className="bz-zeile" data-anker="bilanz-eintrag" data-id={e.id}>
      <span className="bz-was">{e.text ? tt(e.text) : (e.regel || e.id)}</span>
      {e.grund && listeId !== "verschwunden" ? <span className="bz-grund">« {e.grund} »</span> : null}
      {listeId === "verschwunden" ? <span className="bz-grund">{tt(GRUND_WORT[e.grund] || e.grund || "")}</span> : null}
      {e.danach ? <span className={"bz-danach bz-danach-" + e.danach}>{tt(DANACH_WORT[e.danach] || e.danach)}</span> : null}
      <span className="bz-her">{[e.wer, datum(e.zeit), QUELLE_WORT[e.quelle] ? tt(QUELLE_WORT[e.quelle]) : ""].filter(Boolean).join(" · ")}</span>
    </li>
  );
}

export default function BilanzSchirm({ bilanz = null }) {
  if (!bilanz || bilanz.stand === BILANZ_STAND.NICHT_GELESEN) {
    return (
      <section className="bz card" data-anker="bilanz">
        <h3 className="bz-t">{tt("Was hat Josan verhindert?")}</h3>
        <p className="bz-leer" data-anker="bilanz-ungelesen">{tt("nicht gemessen")}</p>
      </section>
    );
  }
  return (
    <section className="bz card" data-anker="bilanz">
      <h3 className="bz-t">{tt("Was hat Josan verhindert?")}</h3>
      {bilanz.zeitraum ? <p className="bz-zeitraum">{datum(bilanz.zeitraum.von)} – {datum(bilanz.zeitraum.bis)}</p> : null}
      {!bilanz.vollstaendig ? <p className="bz-leer">{tt("Nicht jede Quelle wurde gelesen: die betroffene Liste sagt es.")}</p> : null}
      <div className="bz-listen">
        {BILANZ_LISTEN.map((l) => {
          const x = bilanz[l.id] || { gelesen: false, liste: [] };
          return (
            <section key={l.id} className="bz-block" data-anker="bilanz-liste" data-liste={l.id}>
              <h4 className="bz-h">
                <span>{tt(l.titel)}</span>
                {x.gelesen ? <span className="bz-zahl" data-anker="bilanz-zahl">{x.liste.length}</span> : null}
              </h4>
              <p className="bz-hinweis">{tt(l.hinweis)}</p>
              {!x.gelesen
                ? <p className="bz-leer" data-anker="bilanz-stumm">{tt("nicht gemessen")}</p>
                : x.liste.length
                  ? <ul className="bz-liste">{x.liste.map((e, i) => <Eintrag key={e.id + i} listeId={l.id} e={e} />)}</ul>
                  : <p className="bz-leer">{tt("Nichts in diesem Zeitraum.")}</p>}
            </section>
          );
        })}
      </div>
    </section>
  );
}
