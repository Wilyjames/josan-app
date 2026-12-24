// ============================================================
//  C2-KONTINUITAET-EXPERTE (compte 2, lot F38 = P-D de l'audit AUDIT-09-10.md, 19.12.2026) · Kontinuitaet.jsx — les trois
//  pièces d'écran, rendues SEULEMENT sous concept:v2_kontinuitaet_experte_1219 (les hôtes de V2Zwilling.jsx et BueroEcht.jsx
//  ne les appellent pas quand la clé est AUS) :
//   · <EinstellungenSuche> : chercher dans tous les réglages de la Zwilling-Steuerung (concept 10.6) ;
//   · <Fachleute>          : le volet « Für Fachleute » (concept 10.3, 10.7 mode expert) ;
//   · <BueroUnterschied>, <StrategieUnterschied> : les différences entre deux lectures (concept 10.7, données concurrentes).
//  Lecture seule : rien n'est écrit, aucun réseau. rem et 1px seulement, aucune liste déroulante, « Std. ».
// ============================================================
import { useMemo, useState } from "react";
import { tt } from "../../../../i18n.js";
import { stundenText } from "../../kern/index.js";
import { einstellungenKatalog, einstellungenSuchen, fachBild, adresseMerken, FRAGE_PARAM } from "./kontinuitaet.js";
import { tagText } from "./modell.js"; import { bueroJaAn } from "./bueroVorschlag1224.jsx"; import { titelZaehlen, titelKlar } from "./bueroBuendel1224.js";

const SUCHE_CSS = `[data-anker="v2.steuerung.suche"] input{min-height:2.75rem;width:100%;max-width:100%;box-sizing:border-box;padding:0 .75rem;border:1px solid var(--linie);border-radius:.75rem;background:var(--flaeche);color:var(--tinte);font:inherit}
[data-anker="v2.steuerung.suche"] input:focus-visible{outline:.125rem solid var(--fokus,var(--akzent-tx));outline-offset:.125rem}`;
const HOECHSTENS = 12;

/** `tabs`, `wahl`, `fragen` : ce que l'hôte connaît déjà ; `zuTab(clé)` ouvre l'onglet (sinon le résultat est dit, sans bouton). */
export function EinstellungenSuche({ tabs = [], wahl = [], fragen = [], zuTab = null }) {
  const [q, setQ] = useState("");
  const katalog = useMemo(() => einstellungenKatalog(tabs, wahl, fragen), [tabs, wahl, fragen]);
  const treffer = useMemo(() => einstellungenSuchen(katalog, q), [katalog, q]);
  return (
    <div className="v2e-karte" data-anker="v2.steuerung.suche">
      <style>{SUCHE_CSS}</style>
      <h3>{tt("Alle Einstellungen durchsuchen")}</h3>
      <label className="v2e-leise" htmlFor="v2z-einstellungen-suche">{tt("Suchbegriff")} · {katalog.length} {tt("Einträge")}</label>
      <input id="v2z-einstellungen-suche" type="search" inputMode="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={tt("z. B. Frist, Vertretung, Stufe, Schwelle …")} data-suche="" />
      {q.trim() ? (
        <div className="v2e-stapel" role="status" data-treffer={treffer.length}>
          {treffer.length ? treffer.slice(0, HOECHSTENS).map((t) => (
            <div key={t.id} className="v2z-zeile" data-eintrag={t.id}>
              <span><b>{tt(t.titel)}</b> · <span className="v2e-leise">{tt(t.wo)}</span></span>
              {t.tab && typeof zuTab === "function"
                ? <button type="button" className="v2e-knopf" data-klein="" data-geste={`v2-suche-${t.tab}`} onClick={() => { if (t.frage) adresseMerken(FRAGE_PARAM, t.frage); zuTab(t.tab); }}>{tt("Öffnen")}</button>
                : <span className="v2e-leise">{tt(t.tab ? "Reiter oben wählen" : "nur dort")}</span>}
            </div>
          )) : <p className="v2e-leise">{tt("Kein Eintrag gefunden.")}</p>}
          {treffer.length > HOECHSTENS ? <p className="v2e-leise">{treffer.length - HOECHSTENS} {tt("weitere: genauer suchen")}</p> : null}
        </div>
      ) : <p className="v2e-leise">{tt("Einzelne Zeilen der Selbstständigkeit haben ihre eigene Suche im Reiter.")}</p>}
    </div>
  );
}

function Block({ titel, zeilen, k }) {
  return <div data-fach={k}><p><b>{tt(titel)}</b></p>{zeilen.map((z) => <p key={z} className="v2e-leise">{tt(z)}</p>)}</div>;
}

/** Le volet « Für Fachleute » ; replié par défaut (les contrôles techniques viennent APRÈS la question métier). */
export function Fachleute({ id, schluessel = [], jetzt = null, gelesen = null, objekte = null }) {
  const b = fachBild(id, { schluessel, jetzt: jetzt || new Date(), gelesen, objekte });
  if (!b) return null;
  return (
    <details className="v2e-karte" data-anker="v2.fachleute" data-fachleute={id}>
      <summary>{tt("Für Fachleute")}</summary>
      <Block titel="Versionen (Schalter)" zeilen={b.versionen.length ? b.versionen : ["keine"]} k="versionen" />
      <Block titel="Angewandte Regeln" zeilen={b.regeln} k="regeln" />
      <Block titel="Lesung" zeilen={b.lesen} k="lesen" />
      <Block titel="Objekte der Rechnung" zeilen={b.objekte} k="objekte" />
      <Block titel="Rechenkern" zeilen={b.kern} k="kern" />
    </details>
  );
}

const fristText = (iso) => { const t = String(iso || "").slice(0, 10); return /^\d{4}-\d{2}-\d{2}$/.test(t) ? `${tagText(t)}${t.slice(0, 4)}` : "ohne Frist"; };   // TT.MM.JJJJ

export function BueroUnterschied({ u }) {
  if (!u) return null;
  const an = bueroJaAn(), text = (l) => { if (!an) return l.join(", "); const z = titelZaehlen(l); return z.slice(0, 6).join(", ") + (z.length > 6 ? ` ${tt("und")} ${z.length - 6} ${tt("weitere Arten")}` : ""); };
  return (
    <div className="v2z-feld" data-anker="v2.buero.unterschied">
      <h3>{tt("Seit der letzten Lesung")}</h3>
      {u.leer ? <p className="v2e-leise" data-unterschied="gleich">{tt("Nichts hat sich geändert.")}</p> : <>
        {u.neu.length ? <p data-unterschied="neu"><b>{tt("Neu")} · {u.neu.length}</b> · {text(u.neu)}</p> : null}
        {u.erledigt.length ? <p data-unterschied="erledigt"><b>{tt("Nicht mehr offen")} · {u.erledigt.length}</b> · {text(u.erledigt)}</p> : null}
        {u.frist.map((f, i) => <p key={f.id != null ? `id:${f.id}` : `n:${i}`} className="v2e-leise" data-unterschied="frist">{an ? titelKlar(f.titel) : f.titel}: {tt(fristText(f.vorher))} → {tt(fristText(f.jetzt))}</p>)}
      </>}
      <p className="v2e-leise">{tt("Unverändert offen")}: {u.gleich}</p>
      {u.gueltig ? <p className="v2e-leise" data-gueltig="">{tt("Für die gewählte Abwesenheit")}: {u.gueltig.bleibt} {tt("gelten weiter")} · {u.gueltig.geaendert} {tt("anders eingeordnet")}</p> : null}
    </div>
  );
}

export function StrategieUnterschied({ u }) {
  if (!u) return null;
  if (u.eingabe) return <p className="v2e-leise" data-anker="v2.strategie.unterschied" data-unterschied="eingabe">{tt("Eingaben geändert: kein Vergleich mit der letzten Rechnung.")}</p>;
  return (
    <div className="v2z-feld" data-anker="v2.strategie.unterschied">
      <h3>{tt("Seit der letzten Rechnung")}</h3>
      {u.leer ? <p className="v2e-leise" data-unterschied="gleich">{tt("Der Plan ist gleich geblieben: das Ergebnis gilt weiter.")}</p> : <>
        {u.plan.map((p) => <p key={p} data-unterschied="plan">{tt(p)}</p>)}
        {u.optionen.map((o) => (
          <div key={o.label} className="v2z-zeile" data-unterschied-option={o.bleibt ? "bleibt" : "anders"}>
            <span><b>{tt(o.label)}</b></span>
            <span>{o.bleibt ? tt("gilt weiter") : `${o.vorher == null ? tt("nicht gemessen") : `+${stundenText(o.vorher)}`} → +${stundenText(o.jetzt)}`}</span>
          </div>
        ))}
      </>}
    </div>
  );
}
