// ============================================================
//  K3-LN-NAVI · 30.10.2026 — DIE EINGANGSTAFEL DES LN-POSTFACHS.
//  (Inhaber-Auftrag #43 6534206218, Punkt 2 : « on doit bien unterscheiden
//  les Leistungsnachweis reçus et ça doit être bien classé... »)
//
//  Dieser Bildschirm RECHNET NICHTS. Alles, was er zeigt, kommt aus
//  `eingangNavigation.js` (reine Lesung, eigene Bank) : ein Wort je Eingang,
//  die Quelle, die Einordnung Baustelle → KW, die Zähler und die Lücken.
//  Eine zweite Rechenregel im Bildschirm wäre beim ersten Korrektiv von der
//  Bank abgewichen.
//
//  ============================================================
//  WAS HIER (NOCH) NICHT IST, UND WARUM.
//  Es gibt hier KEINEN Such- und KEINEN Filterbalken. Die gemeinsame
//  Komponente `ModulNavigation` von K1-NAVI (`feat/modul-navigation`) trägt
//  Kopfzeile, Chips, Gruppenschalter und KW-Schalter für alle vier Module,
//  damit die App aus einem Guss ist. Sie wird per Merge geholt, sobald dort
//  ein RENDU steht. Bis dahin zeigt diese Tafel ihre Listen UNTEREINANDER,
//  je Zustand — das ist Einordnung, nicht Filterung, und es nimmt der
//  gemeinsamen Komponente nichts weg.
//
//  Der `filter`-Prop ist der Platz, an dem sie andockt : ihr Zustand wird
//  unverändert an `eingangsTafel` weitergegeben.
// ============================================================
import { useMemo } from "react";
import { tt } from "../../../i18n.js";
import { dateLabel } from "../../../lib/dates.js";
import { NICHT_GEMESSEN, ACHSE_WOCHE } from "../postfach.js";
import {
  eingangsTafel, quelleVonDossier, quelleGeerbt, quelleMetaVon,
  kwVonDossier, gruppenNachBaustelleUndZeitraum,
  LN_EINGANG_QUELLE, QUELLE_UNBEKANNT,
} from "../eingangNavigation.js";

// Die Einordnung einer EINZELNEN Zustandsliste : dieselbe reine Funktion wie
// die der ganzen Tafel — importiert, nicht nachgebaut.
const gruppierenFuerListe = (dossiers, achse) => gruppenNachBaustelleUndZeitraum(dossiers, { achse });

const kwText = (schluessel) => {
  const m = /^(\d{4})-KW(\d{2})$/.exec(String(schluessel || ""));
  return m ? `${tt("KW")} ${Number(m[2])} / ${m[1]}` : String(schluessel || "");
};

/** Die Quelle einer Zeile, in Worten. Eine geerbte Lesung sagt es an : sie
 *  ist kein Beleg, sie ist eine Rückwärtskompatibilität. */
function QuelleMarke({ dossier }) {
  const q = quelleVonDossier(dossier);
  const m = quelleMetaVon(q);
  return (
    <span className="lnp-nr" data-testid="ln-eingang-quelle" data-quelle={q}>
      {m.ic} {tt(m.label)}{quelleGeerbt(dossier) ? ` (${tt("aus der Altlesung")})` : ""}
    </span>);
}

/** Eine Zeile der Eingangstafel : was es ist, woher es kommt, für wen und
 *  für wann. Die Entscheidungen bleiben im Postfach — diese Tafel ordnet ein. */
function Zeile({ dossier: d }) {
  const kw = kwVonDossier(d);
  const datei = (Array.isArray(d.dateien) ? d.dateien : []).map((x) => x && x.fname).filter(Boolean)[0] || null;
  const person = (d.eingang && d.eingang.von) || null;
  return (
    <li className="lnp-zeile" data-testid="ln-eingang-zeile" data-dossier={d.id}>
      <span className="lnp-titel">{d.baustelle || tt("Ohne Baustelle")}</span>
      <QuelleMarke dossier={d} />
      <span className="lnp-meta" data-testid="ln-eingang-zeile-meta">
        {d.nummer ? `${tt("Nr.")} ${d.nummer} · ` : ""}
        {d.anr ? `${d.anr} · ` : ""}
        {d.kunde ? `${d.kunde} · ` : ""}
        {d.zeitraumBestaetigt && d.zeitraum
          ? `${dateLabel(d.zeitraum.von)} – ${dateLabel(d.zeitraum.bis)}`
          : tt("Leistungszeitraum ungeklärt")}
        {kw ? ` · ${kwText(kw.schluessel)}${kw.nachEmpfang ? ` (${tt("nach Empfangsdatum")})` : ""}` : ""}
        {person ? ` · ${person}` : ""}
        {datei ? ` · ${datei}` : ""}
      </span>
    </li>);
}

/** Eine Baustelle, darin ihre Perioden. Die Perioden kommen von
 *  `nachZeitraum` des Postfachs : dieselbe Einordnung wie überall. */
function BaustellenGruppe({ gruppe }) {
  return (
    <div className="lnp-gruppe" data-testid="ln-eingang-baustelle" data-ident={gruppe.ident}>
      <div className="lnp-g-kopf" data-testid="ln-eingang-baustelle-kopf">
        <b>{gruppe.baustelle}</b>
        {gruppe.anr ? <span className="lnp-nr">{gruppe.anr}</span> : null}
        <span className="lnp-zahl"><b>{gruppe.anzahl}</b>{tt("Nachweise")}</span>
        {gruppe.identSatz ? <span className="lnp-hinweis">{tt(gruppe.identSatz)}</span> : null}
      </div>
      {gruppe.perioden.gruppen.map((p) => (
        <div className="lnp-in" key={p.schluessel} data-testid="ln-eingang-periode" data-periode={p.schluessel}>
          <div className="lnp-kopf" data-testid="ln-eingang-periode-kopf">
            <b>{kwText(p.schluessel)}</b>
            <span className="lnp-zahl"><b>{p.zaehler.gesamt}</b>{tt("Nachweise")}</span>
            {p.fortsetzungen
              ? <span className="lnp-hinweis">{p.fortsetzungen} {tt("laufen aus einer früheren Periode weiter.")}</span>
              : null}
          </div>
          <ul className="lnp-liste">
            {p.eintraege.filter((e) => e.imGruppe.beginnt).map((e) => <Zeile key={e.dossier.id} dossier={e.dossier} />)}
          </ul>
        </div>))}
      {gruppe.perioden.ohneZeitraum.length ? (
        <div className="lnp-in" data-testid="ln-eingang-ohne-periode">
          <p className="lnp-hinweis">
            {tt("Ohne Leistungszeitraum und ohne Empfangsdatum — diese Nachweise lassen sich in keine Periode einordnen.")}
          </p>
          <ul className="lnp-liste">
            {gruppe.perioden.ohneZeitraum.map((d) => <Zeile key={d.id} dossier={d} />)}
          </ul>
        </div>) : null}
    </div>);
}

/** Eine Eingangsliste : EIN Zustand, sein Satz, seine Zahl, und darunter
 *  die Einordnung nach Baustelle und Periode. */
function ZustandsListe({ liste, achse }) {
  const gruppen = useMemo(
    () => (liste.anzahl ? gruppierenFuerListe(liste.dossiers, achse) : null),
    [liste.dossiers, liste.anzahl, achse]);
  return (
    <section className="lnp-gruppe" data-testid="ln-eingang-zustand" data-zustand={liste.zustand}>
      <div className="lnp-g-kopf" data-testid="ln-eingang-zustand-kopf">
        <b>{liste.ic} {tt(liste.label)}</b>
        <span className="lnp-zahl"><b>{liste.anzahl}</b>{tt("Nachweise")}</span>
        {/* DER SATZ STEHT SICHTBAR DA, nicht in einem `title` : genau dieser
            Fehlschluss („verschickt“ als „akzeptiert“ gelesen) ist der Grund
            des Auftrags. */}
        <span className="lnp-hinweis">{tt(liste.satz)}</span>
      </div>
      {!liste.anzahl
        ? <div className="empty">{tt(liste.leerSatz)}</div>
        : gruppen.gruppen.map((g) => <BaustellenGruppe key={g.ident} gruppe={g} />)}
      {liste.anzahl && gruppen.ohneBaustelle.anzahl ? (
        <div className="lnp-gruppe" data-testid="ln-eingang-ohne-baustelle">
          <div className="lnp-g-kopf">
            <b>{tt("Noch keiner Baustelle zugeordnet")}</b>
            <span className="lnp-zahl"><b>{gruppen.ohneBaustelle.anzahl}</b>{tt("Nachweise")}</span>
            <span className="lnp-hinweis">{tt(gruppen.ohneBaustelle.satz)}</span>
          </div>
          <ul className="lnp-liste">
            {gruppen.ohneBaustelle.dossiers.map((d) => <Zeile key={d.id} dossier={d} />)}
          </ul>
        </div>) : null}
    </section>);
}

/** Die Lücken : was je Baustelle und Woche OHNE Nachweis ist. */
function LueckenBlock({ luecken }) {
  if (!luecken.gemessen) {
    return (
      <div className="lnp-warn" role="status" data-testid="ln-eingang-luecken-ungemessen">
        {tt("Lücken „ohne LN“")}: {tt(NICHT_GEMESSEN)}.{" "}
        {tt("Die Deckung dieses Bereichs ist nicht gelesen — es wird keine Null geschrieben.")}
      </div>);
  }
  return (
    <section className="lnp-erwartungen" data-testid="ln-eingang-luecken">
      <div className="lnp-g-kopf">
        <b>{tt("Ohne LN")}</b>
        <span className="lnp-zahl"><b>{luecken.gesamtOffen}</b>{tt("offene Leistungen")}</span>
        <span className="lnp-zahl"><b>{luecken.gesamtErwartet}</b>{tt("bestätigt erwartet")}</span>
        {luecken.gesamtZuBestaetigen
          ? <span className="lnp-hinweis">
            {luecken.gesamtZuBestaetigen} {tt("Schichten sind nur geplant — sie fordern noch keinen Nachweis.")}
          </span>
          : null}
      </div>
      {!luecken.gesamtOffen
        ? <div className="empty">{tt("Jede bestätigte Leistung dieses Bereichs ist gedeckt.")}</div>
        : luecken.gruppen.filter((g) => g.offen).map((g) => (
          <div className="lnp-gruppe" key={g.baustelleKey || "ohne"} data-testid="ln-eingang-luecke-baustelle">
            <div className="lnp-g-kopf">
              <b>{g.ohneBaustelle ? tt("Ohne Baustelle") : g.baustelle}</b>
              <span className="lnp-zahl"><b>{g.offen}</b>{tt("ohne Nachweis")}</span>
            </div>
            <ul className="lnp-liste">
              {g.wochen.filter((w) => w.offen).map((w) => (
                <li className="lnp-erwartung" key={w.schluessel} data-testid="ln-eingang-luecke-woche">
                  <span className="lnp-titel">{kwText(w.schluessel)}</span>
                  <span className="lnp-meta">{tt(w.satz)}</span>
                </li>))}
            </ul>
          </div>))}
    </section>);
}

/**
 *  DIE TAFEL.
 *
 *  `lesung` ist die Lesung des Postfachs (`postfachLesen`/`postfachRechnen`),
 *  `deckungsStand` deren Deckung, `kaesten` die Kästen des Plans. `filter`
 *  ist der Zustand, den die gemeinsame Komponente von K1-NAVI später hält.
 *  Keiner dieser Werte wird hier geschrieben.
 */
export default function LnEingangTafel({
  lesung = null, deckungsStand = null, kaesten = null, filter = {}, achse = ACHSE_WOCHE,
}) {
  const tafel = useMemo(
    () => eingangsTafel(lesung, { filter, achse, deckungsStand, kaesten }),
    [lesung, filter, achse, deckungsStand, kaesten]);

  if (!tafel.gemessen && !tafel.listen) {
    return (
      <div className="empty" data-testid="ln-eingang-ungemessen">{tt(NICHT_GEMESSEN)}
        <span className="empty-grund">
          {tt("Dieses Postfach ist nicht gelesen — der Eingang zeigt keine Null, sondern nichts.")}
        </span>
      </div>);
  }

  const q = tafel.quellen;
  return (
    <div className="lnp-liste" data-testid="ln-eingang">

      {/* DIE HERKUNFT, IN ZAHLEN. Die vier Quellen des Auftrags stehen
          NEBENEINANDER und werden nicht addiert interpretiert : sie schließen
          sich aus, ihre Summe ist das Ganze. */}
      <div className="lnp-zahlen" data-testid="ln-eingang-quellen">
        {LN_EINGANG_QUELLE.map((k) => (
          <span className="lnp-zahl" key={k} data-testid="ln-eingang-quellen-zahl" data-quelle={k}>
            <b>{q[k]}</b>{tt(quelleMetaVon(k).label)}
          </span>))}
        {q[QUELLE_UNBEKANNT]
          ? <span className="lnp-zahl" data-testid="ln-eingang-quellen-unbekannt">
            <b>{q[QUELLE_UNBEKANNT]}</b>{tt(quelleMetaVon(QUELLE_UNBEKANNT).label)}
          </span>
          : null}
        <span className="lnp-zahl"><b>{tafel.gezeigt}</b>{tt("von")} {tafel.gesamt}</span>
        {q.geerbt
          ? <span className="lnp-hinweis">
            {q.geerbt} {tt("Quellen stammen aus der Altlesung (Einreichung mit Datei, ohne Quellenfeld).")}
          </span>
          : null}
      </div>

      {tafel.teilweise ? (
        <p className="lnp-warn" role="status" data-testid="ln-eingang-teilweise">
          {tt("Diese Lesung ist unvollständig — die Zahlen des Eingangs sind teilweise.")}
        </p>) : null}

      {/* EINE LISTE JE ZUSTAND, in der Arbeitsreihenfolge. */}
      {tafel.listen.listen.map((l) => <ZustandsListe key={l.zustand} liste={l} achse={achse} />)}

      <LueckenBlock luecken={tafel.luecken} />
    </div>);
}
