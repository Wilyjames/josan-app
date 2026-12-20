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
//  SUCHE, FILTER, GRUPPIERUNG UND KW KOMMEN AUS EINER HAND.
//
//  Kein eigener Such- oder Filterbalken : die gemeinsame Komponente
//  `ModulNavigation` von K1-NAVI (RENDU #43 6534548131) trägt Kopfzeile,
//  Chips, Gruppenschalter und KW-Schalter — dieselben wie Material,
//  Unterkunft und Kraftstoff, damit die App aus einem Guss ist. Auch die
//  390-px-Form (eine Zeile + Filter-Sheet) ist ihre, nicht unsere.
//
//  WAS DIESES MODUL BEISTEUERT, und nur das : die vier Prüfer, die nur hier
//  gelten (Zustand, Quelle, Baustelle-Identität), der Heuhaufen der Suche
//  (Person, Dateiname, Zeitraum, KW) und die KW-Prüfung über einen GANZEN
//  Leistungszeitraum. Ein Nachweis über zwei Wochen steht in beiden — die
//  `datum`-Achse der gemeinsamen Komponente kennt nur EIN Datum, und ein
//  Nachweis, der in der falschen Woche verschwindet, ist ein verlorener
//  Nachweis.
// ============================================================
import { createContext, useContext, useMemo } from "react";   // LN-ORDRE W3 (12.11) : le contexte « Prüfen » (AN de ln:ordre_zutun)
const OeffnenKtx = createContext(null);
import { tt } from "../../../i18n.js";
import { dateLabel, revDate } from "../../../lib/dates.js";
import { NICHT_GEMESSEN, ACHSE_WOCHE } from "../postfach.js";
import ModulNavigation from "../../gemeinsam/ModulNavigation.jsx";
import { useModulNavigation } from "../../gemeinsam/useModulNavigation.js";
import { kwSchluessel } from "../../gemeinsam/modulNavigation.js";
import {
  eingangsListen, luecken as lueckenVon, quellenZaehler,
  eingangSuchHeu, eingangsZustand, zustandMetaVon, baustelleIdent,
  quelleVonDossier, quelleGeerbt, quelleMetaVon,
  kwVonDossier, kwsVonDossier, gruppenNachBaustelleUndZeitraum, gruppenNachZeitraum,
  LN_EINGANG_QUELLE, QUELLE_UNBEKANNT,
} from "../eingangNavigation.js";
import { lnDesign1211An, optionenBuendeln, gebuendeltPasst } from "../lnDesign1211.js"; import "../lnDesign1211.css";   // M3 HOTFIX 11.12 (clé ln:design_1211, AUS : rien ne change)
import { lnPostfachDesign1212An, lnNummerVon } from "../lnPostfachDesign1212.js"; import { eingangZustaende } from "../eingangNavigation.js"; import LnIkon from "./LnIkon.jsx"; import "../lnPostfachDesign1212.css";   // M3 12.12 (clé ln:postfach_design_1212, AUS : rien ne change)
const d1211An = () => lnDesign1211An() || lnPostfachDesign1212An();   // M3 12.12 : la clé 1212 reprend la langue de 1211

// Die Einordnung einer EINZELNEN Zustandsliste : dieselbe reine Funktion wie
// die der ganzen Tafel — importiert, nicht nachgebaut.
const gruppierenFuerListe = (dossiers, achse) => gruppenNachBaustelleUndZeitraum(dossiers, { achse });

// Der EINE Wochenschlüssel des Moduls, in der Hausschrift. Das Format ist
// das der gemeinsamen Komponente (`kwSchluessel` → `2026-W40`) — siehe
// `eingangNavigation.js`, Kopf von `kwNavSchluessel`.
const kwText = (schluessel) => {
  const m = /^(\d{4})-W(\d{2})$/.exec(String(schluessel || ""));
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
function Zeile({ dossier: d, mitZustand = false }) {
  if (lnPostfachDesign1212An()) return <Zeile1212 dossier={d} mitZustand={mitZustand} />;   // M3 12.12
  const oeffnen = useContext(OeffnenKtx);   // LN-ORDRE W3 : sous AN, le Postfach passe `onOeffnen` — la ligne mène au dossier, la décision reste au Postfach
  const kw = kwVonDossier(d);
  const zm = mitZustand ? zustandMetaVon(eingangsZustand(d)) : null;
  const datei = (Array.isArray(d.dateien) ? d.dateien : []).map((x) => x && x.fname).filter(Boolean)[0] || null;
  const person = (d.eingang && d.eingang.von) || null;
  return (
    <li className="lnp-zeile" data-testid="ln-eingang-zeile" data-dossier={d.id}>
      <span className="lnp-titel">{d.baustelle || tt("Ohne Baustelle")}</span>
      {zm ? <span className="lnp-nr" data-testid="ln-eingang-zeile-zustand">{zm.ic} {tt(zm.label)}</span> : null}
      <QuelleMarke dossier={d} />
      <span className="lnp-meta" data-testid="ln-eingang-zeile-meta">
        {d.nummer ? `${tt("Nr.")} ${d.nummer} · ` : ""}
        {d.anr ? `${d.anr} · ` : ""}
        {d.kunde ? `${d.kunde} · ` : ""}
        {d.zeitraumBestaetigt && d.zeitraum
          ? `${dateLabel(revDate(d.zeitraum.von))} – ${dateLabel(revDate(d.zeitraum.bis))}`
          : tt("Leistungszeitraum ungeklärt")}
        {kw ? ` · ${kwText(kw.schluessel)}${kw.nachEmpfang ? ` (${tt("nach Empfangsdatum")})` : ""}` : ""}
        {person ? ` · ${person}` : ""}
        {datei ? ` · ${datei}` : ""}
      </span>
      {typeof oeffnen === "function" ? <button type="button" className="btn-mini" data-testid="ln-eingang-pruefen" onClick={() => oeffnen(d.id)}>{tt("Prüfen")}</button> : null}
    </li>);
}

// ------------------------------------------------------------
//  M3 12.12 (clé ln:postfach_design_1212) — LA LIGNE, EN COLONNES : numéro de LN, période, KW, zustand en
//  tête ; source, personne, A-Nr / Projekt-Nr, client en second ; le fichier en troisième, discret ; l'action
//  alignée à droite. Mêmes données que la ligne d'hier, rien n'est calculé ici.
// ------------------------------------------------------------
const QUELLE_IKON_1212 = { sakra: "person", mitarbeiter: "team", buero: "archiv", digital: "stift", unbekannt: "frage" };
const kurzDatum = (iso) => { const d = revDate(iso); return d ? dateLabel(d) : String(iso || ""); };
function Zeile1212({ dossier: d, mitZustand = false }) {
  const oeffnen = useContext(OeffnenKtx);
  const kw = kwVonDossier(d);
  const zst = eingangsZustand(d);
  const zm = zustandMetaVon(zst);
  const q = quelleVonDossier(d);
  const qm = quelleMetaVon(q);
  const datei = (Array.isArray(d.dateien) ? d.dateien : []).map((x) => x && x.fname).filter(Boolean)[0] || null;
  const person = (d.eingang && d.eingang.von) || null;
  const nr = lnNummerVon(d);
  const zeit = d.zeitraumBestaetigt && d.zeitraum
    ? (d.zeitraum.von === d.zeitraum.bis ? kurzDatum(d.zeitraum.von) : `${kurzDatum(d.zeitraum.von)} – ${kurzDatum(d.zeitraum.bis)}`)
    : null;
  const ort = d.anr || (d.pnr ? `${tt("Projekt")} ${d.pnr}` : null);
  return (
    <li className="lnp-zeile p12-zeile" data-testid="ln-eingang-zeile" data-dossier={d.id} data-zustand={zst}>
      <span className="lnp-titel p12-titel">{d.baustelle || tt("Ohne Baustelle")}</span>
      <div className="p12-z1">
        {nr ? <span className="p12-lnnr" data-testid="ln-eingang-lnnummer">{nr}</span> : null}
        <span className={"p12-zeit" + (zeit ? "" : " p12-offen")}><LnIkon name="kalender" />{zeit || tt("Leistungszeitraum ungeklärt")}</span>
        {kw ? <span className="p12-kw" title={kw.nachEmpfang ? tt("nach Empfangsdatum") : undefined}>{kwText(kw.schluessel)}{kw.nachEmpfang ? " *" : ""}</span> : null}
        {mitZustand ? <span className="p12-zustand" data-testid="ln-eingang-zeile-zustand" data-zustand={zst}>{tt(zm.label)}</span> : null}
      </div>
      <div className="p12-z2" data-testid="ln-eingang-zeile-meta">
        <span className="p12-quelle" data-testid="ln-eingang-quelle" data-quelle={q}><LnIkon name={QUELLE_IKON_1212[q] || "frage"} />{tt(qm.label)}{quelleGeerbt(d) ? ` (${tt("aus der Altlesung")})` : ""}</span>
        {person ? <span className="p12-person">{person}</span> : null}
        {ort ? <span className="p12-ort">{ort}</span> : null}
        {d.kunde ? <span className="p12-kunde">{d.kunde}</span> : null}
        {!nr && d.nummer ? <span className="p12-ort">{tt("Nr.")} {d.nummer}</span> : null}
      </div>
      {datei ? <div className="p12-datei" title={datei}><LnIkon name="anhang" /><span>{datei}</span></div> : null}
      {typeof oeffnen === "function"
        ? <button type="button" className="btn-mini p12-akt" data-testid="ln-eingang-pruefen" onClick={() => oeffnen(d.id)}>{tt(zst === "vorbereitet" ? "Öffnen" : "Prüfen")}</button>
        : null}
    </li>);
}

/** Eine Baustelle, darin ihre Perioden. Die Perioden kommen von
 *  `nachZeitraum` des Postfachs : dieselbe Einordnung wie überall. */
function BaustellenGruppe({ gruppe, mitZustand = false }) {
  return (
    <div className="lnp-gruppe" data-testid="ln-eingang-baustelle" data-ident={gruppe.ident}>
      <div className="lnp-g-kopf" data-testid="ln-eingang-baustelle-kopf">
        {lnPostfachDesign1212An() ? <span className="p12-bs-ic"><LnIkon name="baustelle" /></span> : null}<b>{gruppe.baustelle}</b>
        {gruppe.anr ? <span className="lnp-nr">{gruppe.anr}</span> : null}
        {lnPostfachDesign1212An() && !gruppe.anr && gruppe.dossiers && gruppe.dossiers[0] && gruppe.dossiers[0].pnr ? <span className="lnp-nr p12-pnr">{tt("Projekt")} {gruppe.dossiers[0].pnr}</span> : null}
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
            {p.eintraege.filter((e) => e.imGruppe.beginnt).map((e) => <Zeile key={e.dossier.id} dossier={e.dossier} mitZustand={mitZustand} />)}
          </ul>
        </div>))}
      {gruppe.perioden.ohneZeitraum.length ? (
        <div className="lnp-in" data-testid="ln-eingang-ohne-periode">
          <p className="lnp-hinweis">
            {tt("Ohne Leistungszeitraum und ohne Empfangsdatum — diese Nachweise lassen sich in keine Periode einordnen.")}
          </p>
          <ul className="lnp-liste">
            {gruppe.perioden.ohneZeitraum.map((d) => <Zeile key={d.id} dossier={d} mitZustand={mitZustand} />)}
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
    <section className={"lnp-gruppe" + (!liste.anzahl && d1211An() ? " lnd-leer" : "")} data-testid="ln-eingang-zustand" data-zustand={liste.zustand}>
      <div className="lnp-g-kopf" data-testid="ln-eingang-zustand-kopf">
        {lnPostfachDesign1212An() ? <b><span className="p12-dot" aria-hidden="true" />{tt(liste.label)}</b> : <b>{liste.ic} {tt(liste.label)}</b>}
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

/** Die Einordnung Baustelle → Periode, für eine ganze Trefferliste. */
function NachBaustelle({ gruppen }) {
  return (
    <div data-testid="ln-eingang-nach-baustelle">
      {gruppen.gruppen.map((g) => <BaustellenGruppe key={g.ident} gruppe={g} mitZustand />)}
      {gruppen.ohneBaustelle.anzahl ? (
        <div className="lnp-gruppe" data-testid="ln-eingang-ohne-baustelle">
          <div className="lnp-g-kopf">
            <b>{tt("Noch keiner Baustelle zugeordnet")}</b>
            <span className="lnp-zahl"><b>{gruppen.ohneBaustelle.anzahl}</b>{tt("Nachweise")}</span>
            <span className="lnp-hinweis">{tt(gruppen.ohneBaustelle.satz)}</span>
          </div>
          <ul className="lnp-liste">
            {gruppen.ohneBaustelle.dossiers.map((d) => <Zeile key={d.id} dossier={d} mitZustand />)}
          </ul>
        </div>) : null}
    </div>);
}

/** Die umgekehrte Einordnung : Periode → Baustelle. */
function NachZeitraum({ gruppen }) {
  return (
    <div data-testid="ln-eingang-nach-zeitraum">
      {gruppen.gruppen.map((p) => (
        <section className="lnp-gruppe" key={p.schluessel} data-testid="ln-eingang-periode" data-periode={p.schluessel}>
          <div className="lnp-g-kopf">
            <b>{kwText(p.schluessel)}</b>
            <span className="lnp-zahl"><b>{p.anzahl}</b>{tt("Nachweise")}</span>
            {p.fortsetzungen
              ? <span className="lnp-hinweis">{p.fortsetzungen} {tt("laufen aus einer früheren Periode weiter.")}</span>
              : null}
          </div>
          {p.baustellen.map((g) => (
            <div className="lnp-in" key={g.ident} data-testid="ln-eingang-baustelle" data-ident={g.ident}>
              <div className="lnp-kopf">
                <b>{g.baustelle}</b>
                {g.anr ? <span className="lnp-nr">{g.anr}</span> : null}
                <span className="lnp-zahl"><b>{g.anzahl}</b>{tt("Nachweise")}</span>
              </div>
              <ul className="lnp-liste">
                {g.dossiers.map((d) => <Zeile key={d.id} dossier={d} mitZustand />)}
              </ul>
            </div>))}
          {p.ohneBaustelle.anzahl ? (
            <div className="lnp-in" data-testid="ln-eingang-ohne-baustelle">
              <p className="lnp-hinweis">{tt(p.ohneBaustelle.satz)}</p>
              <ul className="lnp-liste">
                {p.ohneBaustelle.dossiers.map((d) => <Zeile key={d.id} dossier={d} mitZustand />)}
              </ul>
            </div>) : null}
        </section>))}
      {gruppen.ohneZeitraum.anzahl ? (
        <div className="lnp-gruppe" data-testid="ln-eingang-ohne-periode">
          <p className="lnp-hinweis">{tt(gruppen.ohneZeitraum.satz)}</p>
          <ul className="lnp-liste">
            {gruppen.ohneZeitraum.dossiers.map((d) => <Zeile key={d.id} dossier={d} mitZustand />)}
          </ul>
        </div>) : null}
    </div>);
}

// ------------------------------------------------------------
//  WAS DIE GEMEINSAME KOMPONENTE VON DIESEM MODUL BRAUCHT.
//
//  Die Prüfer gelten NUR hier : `eintrag[id]` gibt es auf einem Dossier
//  nicht, der Zustand und die Quelle werden GELESEN (eingangNavigation.js).
//  Ein unbekannter Wert filtert nichts — eine Fehleingabe leert keinen
//  Bildschirm.
// ------------------------------------------------------------
const PRUEFER = Object.freeze({
  zustand: (d, w) => eingangsZustand(d) === String(w),
  quelle: (d, w) => quelleVonDossier(d) === String(w),
  baustelle: (d, w) => { const x = baustelleIdent(d); const g = gebuendeltPasst(w, x, d && d.baustelleKey); if (g !== null) return g; return !!x && x.ident === String(w); },
});
const SUCH_FELDER = [eingangSuchHeu];
const EINHEIT = ["Nachweis", "Nachweise"];
const GRUPPEN = Object.freeze([
  { id: "zustand", label: "Zustand" },
  { id: "baustelle", label: "Baustelle" },
  { id: "kw", label: "KW" },
  { id: "keine", label: "Keine" },
]);

/** Die Baustellen der Lesung als Filter-Optionen : eine Baustelle, nicht ein
 *  Stellungs-Schlüssel je Woche. */
function baustellenOptionen(dossiers) {
  const m = new Map();
  for (const d of Array.isArray(dossiers) ? dossiers : []) {
    const x = baustelleIdent(d);
    if (!x || !d.baustelleKey) continue;
    const e = m.get(x.ident) || { wert: x.ident, label: x.titel || d.baustelleKey, anzahl: 0 };
    e.anzahl += 1;
    m.set(x.ident, e);
  }
  return [...m.values()].sort((a, b) => String(a.label).localeCompare(String(b.label), "de"));
}

/**
 *  DIE TAFEL.
 *
 *  `lesung` ist die Lesung des Postfachs (`postfachLesen`/`postfachRechnen`),
 *  `deckungsStand` deren Deckung, `kaesten` die Kästen des Plans.
 *  `vorFilter` ist ein FESTER Vorfilter des Aufrufers (das Baustellen-
 *  Postfach gibt hier seine Baustelle) — er ist nicht abwählbar und steht
 *  deshalb nicht als Chip. `schmal` zwingt die Telefonform (Bänke).
 *  Geschrieben wird hier nichts.
 */
export default function LnEingangTafel({
  lesung = null, deckungsStand = null, kaesten = null, vorFilter = null,
  achse = ACHSE_WOCHE, schmal, onOeffnen = null,
}) {
  // ENTSCHIEDEN: die KW steht beim Öffnen auf „alle Wochen“, nicht auf
  // „heute“. Ein ungeprüfter Nachweis aus KW 40 darf nicht verschwinden,
  // weil heute KW 44 ist — der KW-Schalter ist da, er greift auf Wunsch.
  // `schmal` undefined = das Fenster entscheidet (Regel der gemeinsamen
  // Komponente, 560 px). Eine Bank kann die Telefonform erzwingen.
  const n = useModulNavigation("ln-eingang", { standard: { gruppe: "zustand", kw: null }, schmal });

  const alle = Array.isArray(lesung && lesung.dossiers) ? lesung.dossiers : null;

  // Der feste Vorfilter des Aufrufers zuerst : er ist keine Wahl des Lesers.
  const basis = useMemo(() => {
    if (!alle) return null;
    const bk = vorFilter && vorFilter.baustelleKey ? String(vorFilter.baustelleKey) : "";
    return bk ? alle.filter((d) => String(d.baustelleKey || "") === bk) : alle;
  }, [alle, vorFilter]);

  // Suche und Chips über die gemeinsame Komponente; die KW danach, über den
  // GANZEN Leistungszeitraum (siehe Kopf der Datei).
  const ohneKw = useMemo(() => (basis ? n.treffer(basis, SUCH_FELDER, { pruefer: PRUEFER }) : null), [basis, n]);
  const kwSchl = n.kw ? kwSchluessel(n.kw) : null;
  const treffer = useMemo(
    () => (!ohneKw ? null : (kwSchl ? ohneKw.filter((d) => kwsVonDossier(d).includes(kwSchl)) : ohneKw)),
    [ohneKw, kwSchl]);

  // WAS DER KW-SCHALTER VERSCHWEIGEN WÜRDE.
  //
  // `KwSchalter` der gemeinsamen Komponente zeigt die LAUFENDE Woche an,
  // auch wenn gar keine Woche gewählt ist (`nav.kw === null`) : der Schalter
  // sagt dann „KW 44“, während die Liste auch KW 43 trägt. Für einen Eingang
  // ist das gefährlich in beide Richtungen — entweder man glaubt, gefiltert
  // zu sein, und übersieht nichts; oder man glaubt es nicht und übersieht
  // einen ungeprüften Nachweis aus einer früheren Woche.
  //
  // Diese Zeile sagt beides geradeheraus und gibt den Weg zurück, den die
  // Komponente noch nicht hat (gemeldet an K1-NAVI auf #36). Bis dahin ist
  // es die sichere Variante : angezeigt, nicht verschwiegen.
  const ausserhalb = useMemo(() => {
    if (!ohneKw || !kwSchl) return null;
    const drin = new Set(treffer.map((d) => d.id));
    const raus = ohneKw.filter((d) => !drin.has(d.id));
    return { anzahl: new Set(raus.map((d) => d.id)).size,
      offen: new Set(raus.filter((d) => zustandMetaVon(eingangsZustand(d)).offen).map((d) => d.id)).size };
  }, [ohneKw, treffer, kwSchl]);

  const listen = useMemo(() => eingangsListen(treffer, { gemessen: !!(lesung && lesung.gemessen) }), [treffer, lesung]);
  const jeBaustelle = useMemo(() => gruppenNachBaustelleUndZeitraum(treffer, { achse }), [treffer, achse]);
  const jeZeitraum = useMemo(() => gruppenNachZeitraum(treffer, { achse }), [treffer, achse]);
  const quellen = useMemo(() => quellenZaehler(treffer), [treffer]);
  const lueck = useMemo(() => lueckenVon(deckungsStand, { kaesten }), [deckungsStand, kaesten]);

  if (!basis) {
    return (
      <div className="empty" data-testid="ln-eingang-ungemessen">{tt(NICHT_GEMESSEN)}
        <span className="empty-grund">
          {tt("Dieses Postfach ist nicht gelesen — der Eingang zeigt keine Null, sondern nichts.")}
        </span>
      </div>);
  }

  const filter = [
    { id: "zustand", label: tt("Zustand"), mehrfach: true,
      optionen: eingangZustaende().map((z) => ({ wert: z, label: tt(zustandMetaVon(z).label), anzahl: listen.zaehler[z] })) },
    { id: "quelle", label: tt("Quelle"), mehrfach: true,
      optionen: [...LN_EINGANG_QUELLE, QUELLE_UNBEKANNT]
        .map((q) => ({ wert: q, label: tt(quelleMetaVon(q).label), anzahl: quellen[q] })) },
  ];
  if (!(vorFilter && vorFilter.baustelleKey)) {
    filter.push({ id: "baustelle", label: tt("Baustelle"), mehrfach: true, optionen: d1211An() ? optionenBuendeln(baustellenOptionen(basis)) : baustellenOptionen(basis) });
  }

  return (<OeffnenKtx.Provider value={onOeffnen}>
    <div className={"lnp-liste" + (lnPostfachDesign1212An() ? " ln-d1211 ln-p1212" : lnDesign1211An() ? " ln-d1211" : "")} data-testid="ln-eingang">

      <ModulNavigation nav={n}
        suche={tt("Baustelle, Person, Kunde, Nummer, Datei oder KW suchen")}
        filter={filter} gruppen={GRUPPEN} kw
        zaehler={{ treffer: treffer.length, gesamt: basis.length, einheit: EINHEIT }}
        leer={tt("Kein Leistungsnachweis in dieser Auswahl.")} />

      {/* DER STAND DES KW-SCHALTERS, IN WORTEN. */}
      <p className="lnp-hinweis" data-testid="ln-eingang-kw-stand">
        {!kwSchl
          ? tt("Alle Wochen — der KW-Schalter grenzt auf Wunsch auf eine Woche ein.")
          : <>
            {tt("Nur")} {kwText(kwSchl)}.{" "}
            {ausserhalb && ausserhalb.anzahl
              ? `${ausserhalb.anzahl} ${tt("Nachweise liegen außerhalb dieser Woche, davon")} ${ausserhalb.offen} ${tt("offen.")}`
              : tt("Außerhalb dieser Woche liegt nichts.")}{" "}
            <button type="button" className="linkbtn" data-testid="ln-eingang-alle-wochen"
              title={tt("Die Einschränkung auf eine Kalenderwoche aufheben")}
              onClick={() => n.setKw(null)}>{tt("Alle Wochen")}</button>
          </>}
      </p>

      {/* DIE HERKUNFT, IN ZAHLEN. Die vier Quellen des Auftrags stehen
          NEBENEINANDER und schließen sich aus : ihre Summe ist das Ganze. */}
      <div className="lnp-zahlen" data-testid="ln-eingang-quellen">
        {LN_EINGANG_QUELLE.map((k) => (
          <span className="lnp-zahl" key={k} data-testid="ln-eingang-quellen-zahl" data-quelle={k}>
            <b>{quellen[k]}</b>{tt(quelleMetaVon(k).label)}
          </span>))}
        {quellen[QUELLE_UNBEKANNT]
          ? <span className="lnp-zahl" data-testid="ln-eingang-quellen-unbekannt">
            <b>{quellen[QUELLE_UNBEKANNT]}</b>{tt(quelleMetaVon(QUELLE_UNBEKANNT).label)}
          </span>
          : null}
        {quellen.geerbt
          ? <span className="lnp-hinweis">
            {quellen.geerbt} {tt("Quellen stammen aus der Altlesung (Einreichung mit Datei, ohne Quellenfeld).")}
          </span>
          : null}
      </div>

      {lesung.teilweise ? (
        <p className="lnp-warn" role="status" data-testid="ln-eingang-teilweise">
          {tt("Diese Lesung ist unvollständig — die Zahlen des Eingangs sind teilweise.")}
        </p>) : null}

      {n.gruppe === "zustand"
        ? listen.listen.map((l) => <ZustandsListe key={l.zustand} liste={l} achse={achse} />)
        : n.gruppe === "baustelle"
          ? <NachBaustelle gruppen={jeBaustelle} />
          : n.gruppe === "kw"
            ? <NachZeitraum gruppen={jeZeitraum} />
            : (
              <ul className="lnp-liste" data-testid="ln-eingang-flach">
                {treffer.map((d) => <Zeile key={d.id} dossier={d} mitZustand />)}
              </ul>)}

      <LueckenBlock luecken={lueck} />
    </div>
  </OeffnenKtx.Provider>);
}
