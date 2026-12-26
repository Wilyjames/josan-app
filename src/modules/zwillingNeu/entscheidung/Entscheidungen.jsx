// ============================================================
//  ZWILLING NACH PLANSPIEL 1223 · Z3 — L'ÉCRAN « ENTSCHEIDUNGEN ». Rendu PUR : rien n'est lu ni écrit ici (modell.js range, quelle.js lit, Anschluss.jsx agit).
//  Ordre du Chef (23.12., 19:40) : une ligne par décision, jamais une carte ; rien ne s'ouvre seul. Toucher la ligne ouvre sa feuille : jusqu'à quand, qui
//  décide, le meilleur Weg et son bouton, puis les autres Wege et les suites. Ce qui informe (pas lu, dossiers, déjà décidé) est dans UN bloc fermé, tout en bas.
// ============================================================
import { useInsertionEffect, useState } from "react";
import VorschlagMarke from "../../gemeinsam/VorschlagMarke1226.jsx"; import { alsVorschlag } from "../../../lib/zwilling/alsVorschlag1226.js"; import { tt } from "../../../i18n.js";
import { stilSetzen } from "./stil.js";
import { std, NICHT } from "./modell.js";
import { fkt } from "./worte.js";
import { kurzTitel, ohneTag } from "../kern/zeile.js";
import { useLoest } from "../../../components/loesen/useLoest.js";

const L = (x) => (Array.isArray(x) ? x : []);
const Knopf = ({ art = "sek", children, onClick, ...rest }) => <button type="button" className="zne-knopf" data-art={art} {...rest} onClick={onClick}>{children}</button>;
const Wert = ({ name, wert, klein = "", ruhig = false, zu = false }) => (wert ? <><dt>{tt(name)}</dt><dd data-nicht={wert === NICHT ? "" : undefined} data-zu={zu ? "" : undefined}>{wert === NICHT ? tt(NICHT) : wert}{klein ? <small data-ruhig={ruhig ? "" : undefined}>{klein}</small> : null}</dd></> : null);

/** « 45 Std. gerettet, heute und morgen » : jamais des heures sans leurs jours. Tant que quelque chose manque : « möglich ». */
const gerettet = (w) => (w.gerettet == null ? `${tt("Gerettete Stunden")}: ${tt(NICHT)}` : `${std(w.gerettet)} ${tt(w.huerde ? "möglich" : "gerettet")}${w.zeitraum ? `, ${w.zeitraum}` : ""}`);

function Weg({ w, erst, onNehmen, gesagt = "" }) {
  return (
    <section className="zne-weg" data-weg={w.nr} data-erst={erst ? "" : undefined}>
      <header className="zne-weg-kopf"><h4>{alsVorschlag(w.titel)}</h4><b data-nicht={w.gerettet == null ? "" : undefined} data-huerde={w.huerde ? "" : undefined}>{gerettet(w)}</b></header>
      <dl className="zne-werte">
        <Wert name="Person" wert={w.personen.map((p) => `${p.name}${p.funktion ? ` (${fkt(p.funktion)})` : ""}${p.wann ? `, ${p.wann}` : ""}`).join("; ")} klein={w.offen.length ? `${tt("noch zu klären")}: ${w.offen.map(fkt).join(", ")}` : ""} />
        <Wert name="Fahrzeug" wert={w.fahrzeug} /><Wert name="Fahrt" wert={w.fahrt} /><Wert name="Bett" wert={w.bett} /><Wert name="Mehrkosten" wert={w.kosten} klein={w.kostenDazu} ruhig />
      </dl>
      {typeof onNehmen === "string" ? (onNehmen === gesagt ? null : <p className="zne-nicht">{tt(onNehmen)}</p>) : onNehmen ? <Knopf art={erst ? "prim" : "sek"} data-geste="zne-nehmen" onClick={onNehmen}>{tt("Diesen Weg nehmen")}</Knopf> : null}
      {w.neben.length ? <details className="zne-mehr"><summary>{tt("Was dieser Weg sonst ändert")}</summary><ul>{w.neben.map((t) => <li key={t}>{t}</li>)}</ul></details> : null}
    </section>
  );
}

/** Kein Weg zum Nehmen : der Zwilling löst es selbst (Schalter zwilling:loest_alles_1224), daneben der Knopf von heute, der die Stelle öffnet. */
const Selbst = ({ lage: l, heute, onErledigt }) => (l ? <l.Loesungen ursache={l.ursache} dinge={l.dinge} neben={heute} onErledigt={onErledigt(l)} /> : heute);

export function Fall({ e, auf, onAuf, onNehmen, onZiel, um = "" }) {
  const Z = useLoest(), satz = { id: e.id, eintrag: e.zeile };
  const erst = e.wege[0], id = `zne-${e.id}`, nimm = erst ? onNehmen(e, erst) : null, hand = typeof nimm === "string" ? nimm : "";   // pourquoi la personne agit elle-même : dit AVANT les Wege, avec le bouton qui ouvre l'endroit
  const wo = /^([^:]{2,60}): \S/.exec(e.titel) ? e.titel.slice(0, e.titel.indexOf(": ")) : "", tag = e.tag || e.bisWort || "", kurz = ohneTag(kurzTitel({ was: e.titel, wo }), `${tag} ${e.bisWort || ""}`);   // la ligne : la chose, dessous le jour (jamais coupé) et le lieu ; ouverte, le titre entier
  const lage = auf ? Z.von(satz) : null, knoepfe = e.ziele.map((z, i) => <Knopf key={z.ziel + z.name} art={i || (lage && lage.echt) ? "sek" : "prim"} data-geste="zne-oeffnen" onClick={() => onZiel(z, e)}>{tt(z.name || "Öffnen")}</Knopf>);
  return (
    <li className="zne-fall" data-fall={e.id} data-dringend={e.dringend ? "" : undefined}>
      <button type="button" className="zne-zeile" aria-expanded={auf} aria-controls={id} onClick={onAuf}>
        <span className="zne-titel">{e.dringend ? <span className="zne-hoer">{tt("dringend")}: </span> : null}{auf ? e.titel : <><span className="zne-was">{tt(kurz)}</span>{tag || wo ? <small><b>{tt(tag)}</b>{wo ? <span>{tag ? "· " : ""}{wo}</span> : null}</small> : null}</>}</span><span className="zne-tun">{tt(auf ? "Schließen" : nimm ? "Entscheiden" : "Ansehen")}</span>
      </button>
      {auf ? (
        <div className="zne-innen" id={id}>
          <p className="zne-oben"><span className="zne-bis">{tt(e.bisWort)}</span>{e.antworten.seit ? <span>{tt(e.antworten.seit)}</span> : null}</p>
          <p className="zne-kurz">{[tt(e.antworten.kurz), `${tt("Entscheidet")}: ${tt(e.profilName)}`].filter(Boolean).join(" · ")}</p>
          <p className="zne-satz">{e.was}</p>
          {erst ? <p className="zne-vorschlag" data-anker="zne.vorschlag" data-vorschlag=""><VorschlagMarke falls={String(e.vorschlag || "").replace(/^Vorschlag,? ?/, "")} /><b>{alsVorschlag(erst.titel)}</b><span data-nicht={erst.gerettet == null ? "" : undefined} data-huerde={erst.huerde ? "" : undefined}>{gerettet(erst)}</span>{erst.bedingung ? <em data-anker="zne.bedingung">{tt(erst.bedingung)}</em> : null}</p> : e.sucht ? <p className="zne-satz" role="status" data-anker="zne.sucht">{tt("Ein Vorschlag wird gesucht …")}</p> : <div className="zne-nicht" data-anker="zne.kein-weg"><b>{tt(e.ohneWeg.text)}</b>
            {e.ohneWeg.gruende.length ? <ul>{e.ohneWeg.gruende.map((t) => <li key={t}>{t}</li>)}</ul> : <p>{tt("Warum")}: {tt(NICHT)}</p>}
            <p>{tt("Das hilft jetzt")}: {e.meine ? tt(e.ziele.length ? "selbst weitermachen" : "selbst klären") : `${tt(e.ziele.length ? "selbst weitermachen, oder klären mit" : "klären mit")} ${tt(e.profilKurz)}`}.</p></div>}
          {hand ? <p className="zne-satz" data-anker="zne.von-hand">{tt(hand)}</p> : null}
          {erst && !nimm ? <p className="zne-satz" data-anker="zne.nur-lesen">{tt("Das entscheidet")} {tt(e.profilKurz)}. {tt("Du kannst die Wege hier ansehen.")}</p> : null}
          {typeof nimm === "function" ? <Knopf art="prim" data-geste="zne-nehmen" onClick={nimm}>{tt("Diesen Weg nehmen")}</Knopf> : null}
          {hand || !erst ? <Selbst lage={lage} heute={knoepfe.slice(0, 1)} onErledigt={(l) => Z.merken(satz, l, 0)} /> : null}
          <dl className="zne-werte zne-fragen" data-anker="zne.fragen">
            {e.antworten.warum !== e.was ? <Wert name="Warum" wert={tt(e.antworten.warum)} /> : null}
            <Wert name="Betrifft" wert={tt(e.antworten.wen)} />
            {e.folge ? <Wert name="Sonst" wert={e.verlust ? `${e.folge.text.replace(/\.$/, "")} · ${e.verlust}` : e.folge.text} /> : null}
            {e.antworten.woher ? <Wert name="Woher" wert={`${tt(e.antworten.woher)}${um ? `, ${um}` : ""}`} /> : null}
          </dl>
          <div className="zne-klappen">
          {erst ? <details className="zne-mehr" data-anker="zne.wege"><summary>{e.wege.length} {tt(e.wege.length === 1 ? "Weg ansehen" : "Wege ansehen")}</summary>{e.wege.map((w) => <Weg key={w.nr} w={w} erst={w === erst} onNehmen={w === erst ? null : onNehmen(e, w)} gesagt={hand} />)}</details> : null}
          {e.mittel.length || e.folgen.length > 1 || (erst && e.raus.length) || ((hand || !erst) && knoepfe.length > 1) ? (
            <details className="zne-mehr" data-anker="zne.mehr"><summary>{tt("Mehr dazu")}</summary>
              {e.mittel.length ? <dl className="zne-werte" data-anker="zne.mittel">{e.mittel.map((m) => <Wert key={m.name} name={m.name} wert={m.text} zu={m.zu} />)}</dl> : null}
              {e.folgen.length > 1 ? <ul>{e.folgen.map((x, i) => <li key={i}>{x.text}{x.stunden ? ` · ${std(x.stunden)}` : ""}</li>)}</ul> : null}
              {erst && e.raus.length ? <p className="zne-satz">{tt("Geht nicht mehr")}: {e.raus.map((r) => `${r.titel} (${r.grund})`).join(" ")}</p> : null}
              {hand || !erst ? knoepfe.slice(1) : null}
            </details>) : null}
          </div>
        </div>
      ) : null}
    </li>
  );
}

export const HOECHSTENS = 5;
/** La situation en une phrase : « 9 offen · 1 überfällig · 4 bis morgen ». */
const lageWort = (l) => { const u = l.filter((e) => e.vorbei).length, d = l.filter((e) => e.dringend && !e.vorbei).length; return [`${l.length} ${tt("offen")}`, u && `${u} ${tt("überfällig")}`, d && `${d} ${tt("in den nächsten 24 Stunden")}`].filter(Boolean).join(" · "); };
/**
 * @param stand     entscheidungen(…) ; undefined = on lit encore ; null = nicht gelesen
 * @param gemacht   entschieden(…) ; undefined / null pareil
 * @param dossiers  dossiersAus(…) ; undefined = rien à montrer ; null = nicht gelesen
 * @param nehmen    (entscheidung, weg) => fonction du bouton, null si ce n'est pas à cette personne, ou la phrase qui dit pourquoi l'app ne peut pas
 * @param um        l'heure de la lecture, dite seulement si elle n'est pas de maintenant
 */
export default function Entscheidungen({ stand, gemacht, luecken = [], dossiers = undefined, nehmen = () => null, onZiel = () => {}, um = "", standUm = "", startFall = null, titel = "Entscheidungen" }) {
  useInsertionEffect(() => { stilSetzen(); }, []);
  const [offenId, setAuf] = useState(startFall), [alle, setAlle] = useState(false), [mehr, setMehr] = useState(false);
  const offen = L(stand && stand.offen), sicht = alle ? offen : offen.slice(0, HOECHSTENS), nicht = L(stand && stand.nichtGelesen);
  // le bloc fermé dit déjà ce qu'il contient, et surtout ce qui n'est pas lu : un trou ne se cache pas derrière un titre
  const fehlt = nicht.length + (dossiers === null ? 1 : 0) + (gemacht === null ? 1 : 0) + (gemacht ? luecken.length : 0), nDossiers = dossiers ? dossiers.offen.length + dossiers.mehr : 0;
  const unten = [nDossiers ? `${tt("Eigene Dossiers")} (${nDossiers})` : "", `${tt("Entschieden")}${gemacht ? ` (${gemacht.length})` : ""}`, fehlt ? `${fehlt} ${tt("nicht gelesen")}` : ""].filter(Boolean).join(" · ");
  return (
    <div className="zne" data-anker="entscheidungen-neu">
      <section className="zne-teil" data-anker="zne.offen">
        <header className="zne-kopf"><h2>{tt(titel)}</h2><span>{um ? `${tt("Stand")} ${um}` : stand && stand.vorlaeufig ? tt("weitere werden gelesen …") : stand && offen.length ? lageWort(offen) : ""}</span></header>
        {stand === undefined ? <p className="zne-ruhe" role="status">{tt("Wird gelesen …")}</p>
          : stand === null ? <p className="zne-nicht" role="status">{tt("nicht gelesen")}: {tt("offene Entscheidungen")}</p>
            : offen.length ? <ol className="zne-liste">{sicht.map((e) => <Fall key={e.id} e={e} auf={e.id === offenId} onAuf={() => setAuf(e.id === offenId ? null : e.id)} onNehmen={nehmen} onZiel={onZiel} um={standUm} />)}</ol>
              : !stand.vorlaeufig && nicht.length ? <p className="zne-nicht" role="status">{tt("nicht gelesen")}: {nicht.join(", ")}</p> : <p className="zne-ruhe">{tt(stand.vorlaeufig ? "Wird gelesen …" : "Gerade ist nichts zu entscheiden.")}</p>}
        {offen.length > sicht.length ? <Knopf art="text" data-geste="zne-alle" onClick={() => setAlle(true)}>{tt("Alle zeigen")} ({offen.length})</Knopf> : null}
      </section>
      <details className="zne-mehr zne-unten" data-anker="zne.unten"><summary>{unten}</summary>
        {nicht.length ? <p className="zne-nicht" role="status" data-anker="zne.nicht-gelesen">{tt("nicht gelesen")}: {nicht.join(", ")}</p> : null}
      {dossiers === null || (dossiers && dossiers.offen.length) ? <section className="zne-teil" data-anker="zne.dossiers">
        <header className="zne-kopf"><h2>{tt("Eigene Dossiers")}</h2><span>{dossiers ? `${dossiers.offen.length + dossiers.mehr} ${tt("offen")}` : ""}</span></header>
        {dossiers ? <ul className="zne-reihen">{dossiers.offen.slice(0, HOECHSTENS).map((d) => <li className="zne-reihe" key={d.id} data-dossier={d.id}><time>{[d.um, tt(d.wer)].filter(Boolean).join(" · ")}</time><b>{d.titel}</b><small>{d.optionen.join(" · ")}</small></li>)}</ul>
          : <p className="zne-nicht" role="status">{tt("nicht gelesen")}: {tt("eigene Dossiers")}</p>}
        {dossiers && dossiers.offen.length + dossiers.mehr > HOECHSTENS ? <p className="zne-ruhe">{tt("Gezeigt sind die neuesten")} {HOECHSTENS}.</p> : null}
      </section> : null}
      <section className="zne-teil" data-anker="zne.entschieden">
        <header className="zne-kopf"><h2>{tt("Entschieden")}</h2><span>{tt("letzte 14 Tage")}</span></header>
        {gemacht === undefined ? <p className="zne-ruhe" role="status">{tt("Wird gelesen …")}</p>
          : gemacht === null ? <p className="zne-nicht" role="status">{tt("nicht gelesen")}: {tt("getroffene Entscheidungen")}</p>
            : gemacht.length ? <ul className="zne-reihen">{(mehr ? gemacht : gemacht.slice(0, HOECHSTENS)).map((g) => (
              <li className="zne-reihe" key={g.id} data-entschieden={g.id}>
                <time>{[g.um, g.von].filter(Boolean).join(" · ")}</time><b>{g.titel}</b>
                <small>{[g.wo, g.stand, g.noch].filter(Boolean).join(" · ")}</small>{g.grund ? <small>{tt("Warum")}: {g.grund}</small> : null}
                {g.zurueck ? null : <small data-ausgang="">{tt("Was daraus wurde")}: {g.ausgang}</small>}
              </li>))}</ul>
              : <p className="zne-ruhe">{tt(luecken.length ? "Nichts entschieden, soweit gelesen." : "In den letzten 14 Tagen wurde nichts entschieden.")}</p>}
        {gemacht && luecken.length ? <div className="zne-nicht" role="status" data-anker="zne.luecken">{luecken.map((x) => <p key={x}>{tt(x)}</p>)}</div> : null}
        {gemacht && gemacht.length > HOECHSTENS && !mehr ? <Knopf art="text" data-geste="zne-mehr" onClick={() => setMehr(true)}>{tt("Alle zeigen")} ({gemacht.length})</Knopf> : null}
      </section>
      </details>
    </div>
  );
}
