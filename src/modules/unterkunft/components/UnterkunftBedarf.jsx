// ============================================================
//  r363.6 · K1-UNTERKUNFT-NAVI — « 🧭 Bedarf » : die Arbeitssicht des
//  Unterkunft-Managers. Wer eingeplant ist und ein Bett braucht, steht hier
//  mit ALLEN Angaben (Baustelle mit Adresse, KW, Tage, Schichtzeit, offen /
//  versorgt), geordnet nach KW und Baustelle, mit den Werkzeugen, um schnell
//  eine Unterkunft zu finden : Häuser in der Nähe mit freien Betten im
//  Zeitraum, Sammel-Zuweisen (mehrere MA → ein Haus), Karten- und Routen-
//  Links (nur Links), Adressbuch der Häuser und Vermieter.
//
//  Inhaber 31.10. ~09:25Z (über den Koordinator, diktiert) : « Il faut qu'il
//  ait plus d'outils pour pouvoir rapidement trouver le Unterkunft à la
//  personne. … tous les schnittstellen avec les adresses ».
//
//  Kopf = die gemeinsame Navigation (`ModulNavigation`) : KW ◀ ▶ Heute,
//  Suche, Filter, Ordnung. Kommt die gemeinsame « Ordnungsleiste »
//  (K1-AUSGABE-RUECKGABE), ersetzt sie genau diesen Kopf — die Ordnungen
//  (Baustelle, Status, KW) stehen in `BEDARF_ORDNUNGEN` (ukBedarf.js), nicht im Markup verstreut.
//
//  Schreiben : nur über die bestehende Tür `unterkunftZuordnen` (Recht aus
//  der Matrix, Bereich « unterkunft »). Ohne Schreibrecht verschwinden die
//  Knöpfe ; nichts wird neu berechtigt.
// ============================================================
import { karten } from "../../gemeinsam/gleitTabelle1226.js"; import { anfragenJePerson, bedarfGrund, gemeinsamerGrund } from "../anfragenJePerson1223.js"; import { infoAn } from "../../zwillingRegler/verhalten/ressourcenInfo1223.js"; import GanzUnten from "../../gemeinsam/GanzUnten.jsx";
import { oderLuecke, planZeitraumUngelesen, QUELLE } from "../../../lib/planUngelesen.js"; import { usePlanUngelesen } from "../../../lib/planUngelesenHook.js"; import { useEffect, useMemo, useRef, useState } from "react"; import { secIkone, zeichen } from "../../gemeinsam/SecIkone.jsx"; import { auswahlOffen } from "../schirmRegeln.js"; import ImpaktVorschau from "../../zwillingRegler/etape5/ImpaktVorschau.jsx";   // J2 13.12 (tableau C l. 201) : aperçu d'impact, clé zwilling:impakt_mehr_1213
import { tt } from "../../../i18n.js"; import { Kurz } from "../../gemeinsam/Platz1223.jsx"; import { usePlatz } from "../../gemeinsam/platz1223.js";   /* ressourcen:platz_1223 */
import { anrufHref } from "../../../lib/kontakt.js"; import { abHeute, abHeuteAn, abTag } from "../../../lib/abHeute1223.js"; import DatumFeld from "../../../components/DatumFeld.jsx"; import { useLeseFehler } from "../../../lib/leseFehlerHook.js"; import { UNTERKUNFT_KEY } from "../repository.js";
import ModulNavigation, { ModulGruppe } from "../../gemeinsam/ModulNavigation.jsx";
import { useModulNavigation } from "../../gemeinsam/useModulNavigation.js";
import { optionenAus, datumDe, zahlDe, einheitFuer } from "../../gemeinsam/modulNavigation.js";
import { darfSchreiben } from "../../../lib/roles.js";
import { unterkunftZuordnen } from "../../../lib/befehle.metier.js"; import HierWennNah from "../../../components/loesen/HierWennNah.jsx";   // JUMEAU-2 25.12 : was sonst passiert und die Lösung, neben der Baustelle
import {
  ukBedarf, neueAnfragen, haeuserInDerNaehe, BEDARF_STATUS, BEDARF_OFFEN,
  BEDARF_PERSON_SUCHFELDER, BEDARF_PERSON_PRUEFER, kartenLink, routenLink, naeheSuchLink,
  geoEinstellungLesen, geoEinstellungSetzen, BEDARF_ORDNUNGEN as ORDNUNGEN, sammelZuweisen, sammelMeldungen, bedarfStatusKurz,
} from "../ukBedarf.js";

/** Status → Zeichen + Ton : nie nur Farbe. */
const STATUS_ZEICHEN = { offen: "⚠", pruefen: "?", versorgt: "✓", ohne_bedarf: "–" };
const STATUS_TON = { offen: "red", pruefen: "amber", versorgt: "green", ohne_bedarf: "slate" };
/** Kurzform für den Block « Neue Anfragen » (das volle Wort steht im title). */
const STATUS_KURZ = { offen: "ohne Bett", pruefen: "Adresse fehlt", versorgt: "versorgt", ohne_bedarf: "kein Bedarf" };
const neuerRuf = () => "r-uk-bedarf-" + Math.random().toString(36).slice(2, 12);

function StatusChip({ s }) {
  return <span className={"wchip " + (STATUS_TON[s] || "slate")} data-status={s}>{STATUS_ZEICHEN[s] || ""} {tt(BEDARF_STATUS[s] || s)}</span>;
}

function Link({ href, children, titel }) {
  if (!href) return null;
  return <a className="ukb-link" href={href} target="_blank" rel="noopener noreferrer" title={titel ? tt(titel) : undefined}>{children}</a>;
}

/** Die Legende : Zeichen UND Wort, damit Farbe nicht allein trägt. */
export function BedarfLegende() {
  return (
    <div className="ukb-legende" data-anker="unterkunft.bedarf.legende" aria-label={tt("Legende")}>
      {Object.keys(BEDARF_STATUS).map((s) => <StatusChip key={s} s={s} />)}
    </div>);
}

/** Block oben im Modul : « Neue Anfragen von Mitarbeitern (N) », nach Baustelle und KW ; die Zahl kommt aus dem Plan. */
export function NeueAnfragen(p) {
  // ressourcen:info_1223 : la liste par personne est tout en bas de la page, fermée ; celle d'aujourd'hui reste à sa place
  return <><AnfragenListe {...p} />{infoAn() ? <AnfragenListe {...p} jePerson /> : null}</>;
}

function AnfragenListe({ weeks = [], unterkuenfte = [], mitarbeiter = [], baustellenAdr = {}, regeln = null, onOeffnen, max = 8, jePerson = false }) {
  const platz = usePlatz(); usePlanUngelesen(); const luecke = planZeitraumUngelesen(weeks, new Date(), new Date(Date.now() + 27 * 864e5));   // ressourcen:info_1223 : une personne = une ligne ; C4 23.12 : eine Woche nicht gelesen, also keine Zahl
  const alle = useMemo(() => neueAnfragen({ weeks, unterkuenfte, mitarbeiter, baustellenAdr, regeln, wochen: 4 }),
    [weeks, unterkuenfte, mitarbeiter, baustellenAdr, regeln]); const liste = useMemo(() => (jePerson ? anfragenJePerson(alle) : alle), [alle, jePerson]);
  const lf = useLeseFehler(UNTERKUNFT_KEY); if (lf && !unterkuenfte.length) return null;   // A4 (23.12) : Häuser nicht gelesen ≠ alle ohne Bett — das Banner des Bereichs sagt es
  const n = liste.length, personen = new Set(liste.map((p) => p.id || p.name)).size;   // eine Person auf zwei Baustellen: zwei Zeilen, eine Person
  const gezeigt = platz ? liste : liste.slice(0, max);   // plié : tous les groupes, sinon « 2 Personen » pourrait être un compte coupé
  const gruppen = [];
  for (const p of gezeigt) {
    const g = gruppen.find((x) => x.baustelle === p.baustelle) || (gruppen.push({ baustelle: p.baustelle, ort: p.ort, eintraege: [] }), gruppen[gruppen.length - 1]);
    g.eintraege.push(p);
  }
  if (jePerson && (luecke || n === 0)) return null;   // celle d'au-dessus le dit déjà
  const titel = jePerson ? "Eingeplant, noch ohne Unterkunft" : "Neue Anfragen von Mitarbeitern";   // 25.12, Chef : « comme c'était avant » — le bloc du haut porte de nouveau son nom du 17.12. ; sa deuxième ligne dit d'où vient la liste
  const liste1223 = (
    <section className="ukb-anfragen" data-anker={jePerson ? "unterkunft.anfragen-je-person" : "unterkunft.neue-anfragen"} aria-label={tt(titel)}>
      <div className="ukb-anfragen-kopf">
        <span className="ukb-anfragen-titel">{tt(titel)} <span className="ukb-zahl" data-anker="unterkunft.neue-anfragen.n">({luecke ? "–" : zahlDe(jePerson ? personen : n)}{jePerson && !luecke ? ` ${tt(personen === 1 ? "Person" : "Personen")}` : ""})</span></span>
        <span className="ukb-unter">{tt(jePerson ? "Aus dem Plan: diese und die nächsten 3 KW, die erste Nacht zuerst." : "Aus dem Plan: eingeplant, noch ohne Unterkunft — diese und die nächsten 3 KW, nach Baustelle und KW.")}</span>
      </div>
      {n === 0 ? <div className="ukb-leer">{tt(oderLuecke("✓ Niemand ist ohne Unterkunft eingeplant.", QUELLE.unterkunft))}</div> : (
        <>
        <div className="ukb-anfragen-liste">
          {gruppen.map((g) => (
            <Kurz key={g.baustelle} was={g.baustelle} wert={personenKurz(g.eintraege)} ton="orange"><div className="ukb-anfrage-gruppe" data-baustelle={g.baustelle}>
              <div className="ukb-anfrage-bau">{g.baustelle}{g.ort ? <span className="ukb-unter"> · {g.ort}</span> : null}</div>{jePerson && gemeinsamerGrund(g.eintraege) ? <div className="ukb-unter" data-anker="unterkunft.anfrage-grund">{tt(gemeinsamerGrund(g.eintraege))}</div> : null}
              {g.eintraege.map((p) => [
                <div key={p.kw + p.id} className="ukb-anfrage" data-anfrage={p.kw}>
                  <span className="ukb-kw">{jePerson && p.von ? datumDe(p.von).slice(0, 6) : p.kwLabel.split(" · ")[0]}</span>
                  <span className="ukb-name" title={p.name}>{p.name}</span>
                  <span className={"wchip " + (STATUS_TON[p.status] || "slate")} data-status={p.status} title={tt(BEDARF_STATUS[p.status] || p.status)}>{STATUS_ZEICHEN[p.status]} {tt(bedarfStatusKurz(p, STATUS_KURZ))}</span>
                  <span className="ukb-unter">{jePerson && p.wochen.length > 1 ? `${tt("bis")} ${datumDe(p.bis).slice(0, 6)} · KW ${p.wochen.join(", ")}` : p.tageText}{p.zeiten.length ? ` · ${p.zeiten[0]}${p.zeiten.length > 1 ? " …" : ""}` : ""}</span>
                </div>, jePerson && !gemeinsamerGrund(g.eintraege) && bedarfGrund(p) ? <div key={p.kw + p.id + "-grund"} className="ukb-unter" data-anker="unterkunft.anfrage-grund">{tt(bedarfGrund(p))}</div> : null])}
            </div></Kurz>))}
        </div>
        {/* r363.6 DELTA : der Knopf steht UNTER den Karten, im Fluss — nie über einer Karte. */}
        {onOeffnen && <div className="ukb-anfragen-fuss"><button type="button" className="btn-ghost sm" data-anker="unterkunft.neue-anfragen.oeffnen" onClick={onOeffnen}>
          {n > gezeigt.length ? `${tt("Alle")} ${zahlDe(n)} ${tt("im Bedarf öffnen")} →` : `${tt("Im Bedarf bearbeiten")} →`}</button></div>}
        </>)}
    </section>);
  return jePerson ? <GanzUnten anker="unterkunft.je-person" titel="Eingeplant, noch ohne Unterkunft" satz={`${zahlDe(personen)} ${tt(personen === 1 ? "Person" : "Personen")}, die erste Nacht zuerst`} zahl={1} zuerst={`${zahlDe(personen)} ${tt(personen === 1 ? "Person ist" : "Personen sind")} eingeplant und noch ohne Unterkunft`}>{liste1223}</GanzUnten> : liste1223;
}

const personenKurz = (e) => { const n = new Set(e.map((p) => p.id || p.name)).size; return `${zahlDe(n)} ${tt(n === 1 ? "Person" : "Personen")}`; }; function HausVorschlaege({ g, unterkuenfte, zuordnungen, gewaehlt, darf, zuweisen, laeuft }) {
  const vonPlan = g.eintraege.reduce((m, p) => (!m || (p.von && p.von < m) ? p.von : m), "");
  const bis = g.eintraege.reduce((m, p) => (p.bis > m ? p.bis : m), "");
  const waehlbar = abHeuteAn(); const [tag, setTag] = useState("");   // ressourcen:zuweisen_ab_heute_1223 : aujourd'hui proposé, la date se change (AUS : toute la semaine, aucun champ)
  const von = waehlbar && tag >= vonPlan && tag <= bis ? tag : abHeute({ von: vonPlan, bis }).von;
  const adresse = (g.eintraege[0] && g.eintraege[0].baustellenAdresse) || "";
  const vorschlaege = haeuserInDerNaehe({ baustelle: g.schluessel, adresse, von, bis, unterkuenfte, zuordnungen }).slice(0, 4);
  const roh = auswahlOffen(g.eintraege, gewaehlt, BEDARF_OFFEN); const { mit: wahl, ohne } = waehlbar ? abTag(roh, von) : { mit: roh, ohne: [] };   // MOD-1111 : un coché devenu « versorgt » dans une autre KW ne part plus
  return (
    <div className="ukb-naehe" data-anker="unterkunft.bedarf.naehe">
      <div className="ukb-naehe-kopf">
        <span className="ukb-naehe-titel">{zeichen("🏠")} {tt("Unterkünfte in der Nähe")}</span>
        <span className="ukb-unter">{tt("freie Betten")} {datumDe(von)}–{datumDe(bis)}</span>
        <Link href={naeheSuchLink(adresse)} titel="Öffnet eine Kartensuche rund um die Baustelle (nur ein Link, nichts wird gesendet)">{zeichen("🔎")} {tt("Unterkünfte in der Nähe suchen")}</Link>
      </div>
      {waehlbar && darf && <label className="ukb-naehe-kopf"><span>{tt("Einzug am")}</span>
        <DatumFeld className="inp" style={{ maxWidth: "12rem" }} value={von} min={vonPlan} max={bis} aria-label={tt("Einzug am")} onChange={(e) => setTag(e.target.value)} /></label>}
      {ohne.length > 0 && <div className="ukb-unter" role="status">{ohne.map((p) => p.name).join(", ")}: {tt("ab diesem Tag keine Schicht mehr hier, wird nicht zugewiesen")}</div>}
      {vorschlaege.length === 0 ? <div className="ukb-leer">{tt("Noch kein Haus im Adressbuch.")}</div> : vorschlaege.map((h) => (
        <div key={h.id} className="ukb-haus" data-haus={h.id}>
          <div className="ukb-haus-zeile">
            <span className="ukb-name">{h.name}</span>
            <span className={"wchip " + (h.freiMin > 0 ? "green" : "red")} data-frei={h.freiMin}>{h.freiMin > 0 ? "✓" : "✕"} {zahlDe(h.freiMin)} {tt("frei")}</span>
            <span className="wchip slate">{tt(h.naeheText)}</span>
          </div>
          <div className="ukb-unter">{h.adresse || tt("Adresse fehlt")}{h.eigentuemer ? ` · ${tt("Vermieter")}: ${h.eigentuemer}` : ""}{h.telefon ? <> · {anrufHref(h.telefon) ? <a href={anrufHref(h.telefon)}>{zeichen("☎")} {h.telefon}</a> : `☎ ${h.telefon}`}</> : ""}{h.kostenMonat ? ` · ${zahlDe(h.kostenMonat)} €/${tt("Monat")}` : ""}</div>
          <div className="ukb-aktionen">
            <Link href={kartenLink(h.adresse)}>{zeichen("🗺")} {tt("In Karte öffnen")}</Link>
            <Link href={routenLink(adresse, h.adresse)}>{zeichen("🚗")} {tt("Route Baustelle → Unterkunft")}</Link>
            {darf && <button type="button" className="btn-prim sm" data-anker="unterkunft.bedarf.zuweisen" disabled={!wahl.length || laeuft}
              title={wahl.length ? undefined : tt("Erst Personen ankreuzen")}
              onClick={() => zuweisen(h, wahl)}>{wahl.length ? `${zahlDe(wahl.length)} ${tt("zuweisen")}` : tt("Zuweisen")}</button>}
          </div>{darf && wahl.length > 0 && <ImpaktVorschau geste="bett_zuweisen" daten={{ haus: { name: h.name, freiMin: h.freiMin }, personen: wahl.map((p) => ({ name: p.name, baustelle: p.baustelle })), baustelle: g.schluessel }} />}
        </div>))}
    </div>);
}

function PersonenTabelle({ eintraege, darf, gewaehlt, umschalten }) {
  return (
    <div className="table-scroll">
      <table className={"tbl" + karten(eintraege.length) + " ukb-tabelle"}><thead><tr>
        {darf && <th aria-label={tt("Auswahl")} />}
        <th>{tt("Person")}</th><th>{tt("Baustelle")}</th><th>{tt("Tage")}</th><th>{tt("Schicht")}</th><th>{tt("Zeitraum")}</th><th>{tt("Status")}</th><th>{tt("Unterkunft")}</th>
      </tr></thead><tbody>
        {eintraege.map((p) => (
          <tr key={p.id} data-person={p.name} data-status={p.status}>
            {darf && <td data-label={tt("Auswahl")}>{BEDARF_OFFEN.includes(p.status)
              ? <label className="ukb-wahl"><input type="checkbox" className="ukb-wahl-box" checked={gewaehlt.has(p.id)} aria-label={`${p.name} ${tt("auswählen")}`} onChange={() => umschalten(p.id)} /></label> : null}</td>}
            <td className="b" data-label={tt("Person")}>{p.name}</td>
            <td data-label={tt("Baustelle")}>{p.baustelle}{p.ort ? <span className="ukb-unter"> · {p.ort}</span> : null}</td>
            <td data-label={tt("Tage")}>{p.tageText} <span className="ukb-unter">({zahlDe(p.naechte)})</span></td>
            <td className="tnum" data-label={tt("Schicht")}>{p.zeiten.length ? p.zeiten.join(", ") : "—"}</td>
            <td className="tnum" data-label={tt("Zeitraum")}>{datumDe(p.von)}–{datumDe(p.bis)}</td>
            <td data-label={tt("Status")}><StatusChip s={p.status} />{p.fehlt.length && p.status === "pruefen" ? <div className="ukb-unter">{tt("fehlt")}: {p.fehlt.map((f) => tt(f)).join(", ")}</div> : null}</td>
            <td data-label={tt("Unterkunft")}>{p.unterkunft
              ? <>🏠 {p.unterkunft.name}{p.andereBaustelle ? <span className="ukb-unter"> · {tt("andere Baustelle")}</span> : null} <Link href={routenLink(p.baustellenAdresse, p.unterkunft.adresse)}>🚗</Link></>
              : "—"}</td>
          </tr>))}
      </tbody></table>
    </div>);
}

function Adressbuch({ unterkuenfte, onHaus, onNeu, onAdressen }) {
  return (
    <details className="sec ukb-buch" data-anker="unterkunft.bedarf.adressbuch">
      <summary className="sec-h"><span className="sec-n">{secIkone("📒")}</span><span className="sec-t">{tt("Adressbuch : Unterkünfte und Vermieter")} ({unterkuenfte.length})</span></summary>
      <div className="sec-b">
        <div className="ukb-aktionen">
          {onNeu && <button type="button" className="btn-ghost sm" data-anker="unterkunft.bedarf.neu" onClick={onNeu}>＋ {tt("Neue Unterkunft anlegen")}</button>}
          {onAdressen && <button type="button" className="btn-ghost sm" data-anker="unterkunft.bedarf.baustellen-adressen" onClick={onAdressen}>{zeichen("📍")} {tt("Baustellen-Adressen pflegen")}</button>}
        </div>
        <div className="table-scroll"><table className={"tbl" + karten(unterkuenfte.length)}><thead><tr>
          <th>{tt("Unterkunft")}</th><th>{tt("Adresse")}</th><th>{tt("Vermieter")}</th><th>{tt("Kontakt")}</th><th className="r">{tt("Betten")}</th><th className="r">{tt("Preis/Monat")}</th><th>{tt("Notiz")}</th><th />
        </tr></thead><tbody>{unterkuenfte.map((u) => (
          <tr key={u.id}>
            <td className="b" data-label={tt("Unterkunft")}>{u.name}</td>
            <td data-label={tt("Adresse")}>{u.adresse || "—"} <Link href={kartenLink(u.adresse)}>🗺</Link></td>
            <td data-label={tt("Vermieter")}>{u.eigentuemer || "—"}</td>
            <td data-label={tt("Kontakt")}>{/* 06.11.2026 · lot « anrufen » : le numéro est un lien d'appel */}{(u.kontakt || u.telefon || u.email)
              ? [u.kontakt, u.telefon && (anrufHref(u.telefon) ? <a key="tel" href={anrufHref(u.telefon)}>{zeichen("☎")} {u.telefon}</a> : `☎ ${u.telefon}`), u.email].filter(Boolean).flatMap((x, i) => (i ? [" · ", x] : [x]))
              : "—"}</td>
            <td className="r tnum" data-label={tt("Betten")}>{zahlDe(+u.plaetze || 0)}</td>
            <td className="r tnum" data-label={tt("Preis/Monat")}>{u.kostenMonat ? `${zahlDe(u.kostenMonat)} €` : "—"}</td>
            <td data-label={tt("Notiz")}>{u.notiz || "—"}</td>
            <td data-label="">{onHaus && <button type="button" className="btn-ghost sm" onClick={() => onHaus(u.id)}>{tt("Bearbeiten")}</button>}</td>
          </tr>))}</tbody></table></div>
      </div>
    </details>);
}

function Schnittstellen({ speicher }) {
  const [geo, setGeo] = useState(() => geoEinstellungLesen(speicher));
  return (
    <details className="sec ukb-buch" data-anker="unterkunft.bedarf.schnittstellen">
      <summary className="sec-h"><span className="sec-n">{secIkone("🔌")}</span><span className="sec-t">{tt("Adress-Schnittstellen")}</span></summary>
      <div className="sec-b">
        <div className="hint">{tt("Karte, Route und « in der Nähe suchen » sind Links : sie öffnen die Adresse im Browser, die App sendet nichts.")}</div>
        <label className="ukb-schalter">
          <input type="checkbox" checked={geo.aktiv} data-anker="unterkunft.bedarf.geo-schalter"
            onChange={(e) => setGeo(geoEinstellungSetzen({ ...geo, aktiv: e.target.checked }, speicher))} />
          <span>{tt("Externe Geodienste (Geocoding, Buchungsportale) verwenden")} — <b>{geo.aktiv ? tt("EIN") : tt("AUS")}</b></span>
        </label>
        <div className="ukb-unter">{tt("Standard AUS. Kein Dienst ist angebunden und kein Schlüssel hinterlegt : auch eingeschaltet wird nichts aufgerufen, bis ein Anbieter eingerichtet ist.")}</div>
      </div>
    </details>);
}

export default function UnterkunftBedarf({ unterkuenfte = [], zuordnungen = [], weeks = [], mitarbeiter = [],
  baustellenAdr = {}, regeln = null, drole = "verwaltung", schreibRechte = null, akteur = "Verwaltung", toast, speicher, schmal,
  onHaus, onNeu, onAdressen, onKw = null }) {
  const nav = useModulNavigation("unterkunft-bedarf", { standard: { kw: "heute", gruppe: "baustelle" }, speicher, schmal }); useEffect(() => { if (onKw) onKw(nav.kw === "heute" ? null : nav.kw); }, [nav.kw]); // eslint-disable-line react-hooks/exhaustive-deps -- 25.12 : die Tafel darüber zeigt dieselbe Woche
  const lage = useMemo(() => ukBedarf({ kw: nav.kw, weeks, unterkuenfte, mitarbeiter, baustellenAdr, regeln }),
    [nav.kw, weeks, unterkuenfte, mitarbeiter, baustellenAdr, regeln]);
  const personen = nav.treffer(lage.personen, BEDARF_PERSON_SUCHFELDER, { pruefer: BEDARF_PERSON_PRUEFER });
  const darf = darfSchreiben("unterkunft", drole, schreibRechte);   // UK-07 (08-B7) : la surcharge des Stammdaten
  const [gewaehlt, setGewaehlt] = useState(() => new Set()); const lf = useLeseFehler(UNTERKUNFT_KEY);
  const [laeuft, setLaeuft] = useState(false), [hier, setHier] = useState([]);   // im Zwilling gelöst : die Stelle bleibt, mit « Rückgängig »
  const rufe = useRef({});
  const umschalten = (id) => setGewaehlt((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n; });

  const zuweisen = async (haus, roh) => { const wahl = roh;   // ressourcen:zuweisen_ab_heute_1223 : la date vient du champ « Einzug am » (HausVorschlaege) ; AUS : les mêmes
    if (!wahl.length || laeuft) return;
    setLaeuft(true);
    // r363.6 DELTA : die Meldungen der Tür (Haus/Bett doppelt) und die Überbelegung
    // werden GESAGT, als « warn » — Regel 15 : geschrieben ist geschrieben, gewarnt wird trotzdem.
    const erg = await sammelZuweisen({ haus, wahl, rufe: rufe.current, zuordnen: unterkunftZuordnen, akteur, drole, neuerRuf,
      unterkunft: unterkuenfte.find((u) => u && u.id === haus.id) || null, zuordnungen });
    setLaeuft(false);
    setGewaehlt((s) => { const n = new Set(s); for (const id of erg.erledigt) n.delete(id); return n; });
    if (toast) for (const [text, typ] of sammelMeldungen(haus, erg)) toast(text, typ);
  };

  const filter = [
    { id: "status", label: "Status", optionen: [
      { wert: "offen_alle", label: tt("Noch offen"), anzahl: lage.summe.offen + lage.summe.pruefen },
      ...Object.entries(BEDARF_STATUS).map(([wert, label]) => ({ wert, label: tt(label), anzahl: lage.personen.filter((p) => p.status === wert).length })).filter((o) => o.anzahl)] },
    { id: "baustelle", label: "Baustelle", optionen: optionenAus(lage.personen, "baustelle") },
  ];
  const gruppe = nav.gruppe || "baustelle";
  const gruppen = gruppe === "keine"
    ? [{ schluessel: "", label: "", anzahl: personen.length, eintraege: personen }]
    : nav.gruppieren(personen, gruppe === "status" ? (p) => p.status : "baustelle",
      { label: gruppe === "status" ? (s) => `${STATUS_ZEICHEN[s] || ""} ${tt(BEDARF_STATUS[s] || s)}` : undefined, ohne: "Ohne Baustelle" });
  const S = lage.summe; if (lf && !unterkuenfte.length) return null;   // A4 (23.12) : ohne gelesene Häuser wäre jeder « offen » — das Banner des Bereichs sagt es

  return (
    <div className="stk ukb" data-anker="unterkunft.bedarf">
      <ModulNavigation nav={nav} suche={tt("Name, Baustelle, Ort, PLZ …")} filter={filter} gruppen={ORDNUNGEN} kw
        zaehler={{ treffer: personen.length, gesamt: lage.personen.length, einheit: ["Person", "Personen"] }}
        leer="In dieser Auswahl ist niemand eingeplant." />
      <div className="ukb-summe" data-anker="unterkunft.bedarf.summe">
        <b data-anker="unterkunft.bedarf.kw">{lage.label}</b>
        <span>{zahlDe(S.personen)} {tt("eingeplant")}</span>
        <span className={S.offen ? "ukb-s-offen" : "ukb-s-null"}>{zeichen("⚠")} {zahlDe(S.offen)} {tt("offen")}</span>
        <span className={S.pruefen ? "ukb-s-pruefen" : "ukb-s-null"}>? {zahlDe(S.pruefen)} {tt("Adresse fehlt")}</span>
        <span className="ukb-s-versorgt">✓ {zahlDe(S.versorgt)} {tt("versorgt")}</span>
        <span>{zahlDe(S.baustellen)} {tt("Baustellen")}</span>
      </div>
      <BedarfLegende />
      <div className="stk lange-liste" data-ganz="">{gruppen.map((g) => {
        if (!g.label) return <PersonenTabelle key="liste" eintraege={g.eintraege} darf={darf} gewaehlt={gewaehlt} umschalten={umschalten} />;
        const b = gruppe === "baustelle" ? lage.baustellen.find((x) => x.baustelle === g.schluessel) : null;
        return (
          <ModulGruppe key={g.schluessel || "ohne"} schluessel={g.schluessel} titel={g.label} anzahl={g.anzahl} einheit={["Person", "Personen"]}>
            <div className="ukb-gruppe" data-gruppe-art={gruppe}>
              {b && <div className="ukb-bau">
                <span className="ukb-bau-adr">{zeichen("📍")} {b.adresse || <span className="ukb-fehlt">{tt("Adresse fehlt")}</span>}</span>
                <span className="ukb-unter">{datumDe(b.von)}–{datumDe(b.bis)} · {zahlDe(b.personen)} {tt(einheitFuer(b.personen, ["Person", "Personen"]))} · ⚠ {zahlDe(b.offen)} {tt("offen")} · ? {zahlDe(b.pruefen)} {tt("prüfen")} · ✓ {zahlDe(b.versorgt)} {tt("versorgt")}</span>
                <span className="ukb-aktionen">
                  <Link href={kartenLink(b.adresse)}>{zeichen("🗺")} {tt("In Karte öffnen")}</Link>
                  {!b.adresse && onAdressen && <button type="button" className="btn-ghost sm" onClick={onAdressen}>{zeichen("📍")} {tt("Adresse eintragen")}</button>}
                </span>
              </div>}
              {b && (b.offen + b.pruefen > 0 || hier.includes(b.baustelle)) && <HierWennNah ursache="bett" dinge={[{ id: `bedarf-ort:${b.baustelle}`, name: b.baustelle }]} titel="Unterkunft fehlt" ort={b.baustelle}
                onErledigt={(r) => { if (r.getan.length) setHier((l) => [...new Set([...l, b.baustelle])]); }}
                satz={b.offen + b.pruefen === 0 ? "" : `${zahlDe(b.offen + b.pruefen)} ${tt(b.offen + b.pruefen === 1 ? "Person hat" : "Personen haben")} ${tt("ab")} ${datumDe(b.von)} ${tt("dort noch kein Bett.")}`} />}
              <PersonenTabelle eintraege={g.eintraege} darf={darf} gewaehlt={gewaehlt} umschalten={umschalten} />
              {b && (b.offen + b.pruefen) > 0 && <HausVorschlaege g={g} unterkuenfte={unterkuenfte} zuordnungen={zuordnungen}
                gewaehlt={gewaehlt} darf={darf} zuweisen={zuweisen} laeuft={laeuft} />}
            </div>
          </ModulGruppe>);
      })}</div>
      <Adressbuch unterkuenfte={unterkuenfte} onHaus={onHaus} onNeu={onNeu} onAdressen={onAdressen} />
      <Schnittstellen speicher={speicher} />
    </div>);
}
