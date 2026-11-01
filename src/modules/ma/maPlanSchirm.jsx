// ============================================================
//  r363.7 · MA-PLAN — die ruhigen Zeilen des Plan-Schirms des Mitarbeiters.
//  (Auftrag des Inhabers 31.10. ~21:30Z, sinngemäß : der Plan war am Handy
//  überladen ; zuerst der Plan, dann knappe Hinweise.)
//
//  NICHTS ENTFERNT. Die große Warnung (`MaGrosseWarnung`) bleibt auf dem
//  Reiter « Heute » wie bisher ; auf dem Reiter « Plan » wird dieselbe
//  Auskunft (dieselbe Quelle `lnFehltFuerMa`, derselbe Wortlaut
//  « LEISTUNGSNACHWEIS FEHLT ») EINE antippbare Zeile UNTER der Schichtkarte.
//  Der Treffpunkt zeigt den Ort nur, wenn es einen gibt ; der Knopf Karte
//  bzw. Route bleibt.
// ============================================================
import { tt } from "../../i18n.js";
import { dateLabel, revDate, DAYS_S, dayDate } from "../../lib/dates.js";
import { treffpunktTeile, treffpunktLinkLabel, treffpunktRoute } from "../../lib/treffpunkt.js";
import { ohneEmoji, wochenBlickTage } from "./maPlanLogik.js";
import { isAbsent } from "../../lib/woche.js";

/** Der Treffpunkt der Schichtkarte : Ort nur wenn vorhanden, ein Knopf. */
export function MaTreffpunkt({ tp }) {
  const t = treffpunktTeile(tp);
  const route = t.url ? null : treffpunktRoute(tp);
  if (!t.text && !t.url && !route) return null;
  return (
    <div className={"next-psa soft tp-zeile" + (t.text ? "" : " tp-nur-karte")} data-anker="ma-plan-treffpunkt">
      {t.text ? <span className="tp-ort">📍 {t.text}</span> : null}
      {t.url
        ? <a className="tp-link" href={t.url} target="_blank" rel="noreferrer">🗺 {tt(treffpunktLinkLabel(t.host))}</a>
        : route ? <a className="tp-link" href={route} target="_blank" rel="noreferrer">{tt("🗺 Route")}</a> : null}
    </div>
  );
}

function Zeile({ onClick, titel, children, anker }) {
  return onClick
    ? <button type="button" className="warn-zeile" data-anker={anker} title={titel} onClick={onClick}>{children}<span className="warn-zeile-pfeil" aria-hidden="true">›</span></button>
    : <div className="warn-zeile" data-anker={anker} title={titel}>{children}</div>;
}

/** Die Hinweiszeilen unter der Schichtkarte : LN und Tankbeleg, je eine Zeile. */
export function MaLnZeile({ lnFehlt = [], belege = [], onLn = null, onBeleg = null }) {
  if (!lnFehlt.length && !belege.length) return null;
  const f = lnFehlt[0];
  return (
    <div className="ma-plan-hinweise" role="status">
      {f ? <Zeile anker="ma-plan-ln-zeile" titel={tt("Bitte den LN in der App hochladen — die Warnung bleibt, bis er bearbeitet ist.")} onClick={onLn ? () => onLn(f) : null}>
        <b>{tt("LEISTUNGSNACHWEIS FEHLT")} ({lnFehlt.length})</b>
        <span className="warn-zeile-t">{f.baustelle} · {dateLabel(revDate(f.datum))}{lnFehlt.length > 1 ? " …" : ""}</span>
      </Zeile> : null}
      {belege.length ? <Zeile anker="ma-plan-beleg-zeile" titel={tt("Beleg fotografieren und in der Tank-Anfrage einreichen.")} onClick={onBeleg}>
        <b>{tt("TANKBELEG FEHLT")} ({belege.length})</b>
        <span className="warn-zeile-t">{tt("Geld wurde ausgezahlt, der Beleg fehlt noch.")}</span>
      </Zeile> : null}
    </div>
  );
}

// ============================================================
//  r363.7.2 · MA-PLAN RUHIG (Auflagen R56 #43 6549778142, Punkte 5 und 6).
//  Wecker, Push und Fahrzeug standen als drei große Kacheln mit Emoji unter
//  den Hinweisen. Jetzt EINE Gruppe « Erinnerungen & Anfahrt » : drei
//  schlichte Zeilen mit Strich-Icons, alles bleibt antippbar, dieselben
//  Klassen (.wecker-row/.btn-ics/.btn-notif/.autochip, die Proben lesen
//  sie), dieselben Wortlaute (tt-Schlüssel unverändert, nur das führende
//  Emoji wird nicht mehr gezeigt). « Freie Tage » als dezente Zeile.
// ============================================================


const PFADE = {
  uhr: <><circle cx="12" cy="13" r="8" /><path d="M12 9v4l2.5 2M5 3 2 6M19 3l3 3" /></>,
  glocke: <><path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9" /><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" /></>,
  auto: <><path d="M5 17h14M5 17a2 2 0 1 1-4 0v-5l2-5h18l2 5v5a2 2 0 1 1-4 0" /><circle cx="7" cy="17" r="2" /><circle cx="17" cy="17" r="2" /></>,
  tage: <><rect x="3" y="4" width="18" height="17" rx="2" /><path d="M3 9h18M8 2v4M16 2v4" /></>,
};
export function MaIcon({ n }) {
  return <svg className="ma-ic" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{PFADE[n]}</svg>;
}

/** Die Gruppe « Erinnerungen & Anfahrt » : Wecker (.ics), Push, Fahrzeug — eine Karte, drei Zeilen. */
export function MaErinnerungen({ onIcs, notif = "", onNotif, nurLesen = false, sperrwort = "", fahrzeugStart = null, children = null }) {
  const aktiv = notif === "aktiv";
  return (
    <section className="ma-erinnerungen" data-anker="ma-plan-erinnerungen" aria-label={tt("Erinnerungen & Anfahrt")}>
      <h3 className="ma-er-kopf">{tt("Erinnerungen & Anfahrt")}</h3>
      <div className="wecker-row">
        <button type="button" className="btn-ics" onClick={onIcs}>
          <MaIcon n="uhr" /><span className="ma-er-t">{ohneEmoji(tt("⏰ Wecker laden (.ics)"))}<small>{tt("3 Tage · 1 Tag · 2 Std vorher")}</small></span><span className="warn-zeile-pfeil" aria-hidden="true">›</span></button>
        <button type="button" className={"btn-notif " + (aktiv ? "on" : "")} onClick={onNotif} data-anker="ma-plan.push"
          title={nurLesen ? tt(sperrwort) : undefined} disabled={nurLesen || !["aktiv", "inaktiv", "verweigert"].includes(notif)}>
          <MaIcon n="glocke" /><span className="ma-er-t">{aktiv ? tt("Push ist aktiv") : tt("Push aufs Handy")}<small>{aktiv ? tt("aktiv") : notif === "verweigert" ? tt("Im Browser blockiert") : notif === "inaktiv" ? tt("antippen") : tt("nicht verfügbar")}</small></span><span className="warn-zeile-pfeil" aria-hidden="true">›</span></button>
      </div>
      {fahrzeugStart ? <div className="autochip" data-anker="ma-plan-fahrzeug"><MaIcon n="auto" /><span className="ma-er-t">{ohneEmoji(tt("🚗 Fahrzeug · Start:"))} {fahrzeugStart}</span></div> : null}
      {children}
    </section>
  );
}

/** « Freie Tage » als dezente Zeile (dieselben Klassen .frei-strip/.fs-l/.fs-day). */
export function MaFreieTage({ tage = [] }) {
  if (!tage.length) return null;
  return (
    <div className="frei-strip" data-anker="ma-plan-freie-tage">
      <MaIcon n="tage" /><span className="fs-l">{tt("Freie Tage:")}</span>
      {tage.map((x) => <span key={x.key} className="fs-day">{x.label}</span>)}
    </div>
  );
}

// ============================================================
//  r363.8 · PLAN AUF EINEN BLICK — die ganze Woche unter der Schichtkarte :
//  je Tag eine dichte Zeile (Datum, Baustelle, Zeit, Status-Punkt). Antippen
//  springt zur Tageskarte und klappt ihre Details auf. Nichts entfernt : die
//  Tageskarten bleiben darunter, mit allen Angaben und Gesten.
// ============================================================
const PUNKT_WORT = { ok: "bestätigt", offen: "offen", geaendert: "geändert", abgelehnt: "abgelehnt", storno: "storniert" };

/** Die Woche auf einen Blick. */
export function MaWochenBlick({ tage = [], onSchicht = null }) {
  if (!tage.length) return null;
  return (
    <section className="ma-blick" data-anker="ma-plan-wochenblick" aria-label={tt("Deine Woche")}>
      <ol className="ma-blick-liste">
        {tage.map((t) => (
          <li key={t.key} className={"ma-blick-tag" + (t.heute ? " heute" : "") + (t.schichten.length ? "" : " ma-blick-frei")}>
            <span className="ma-blick-datum"><b>{t.datum}</b><em>{t.kurz}</em></span>
            {t.schichten.length
              ? <span className="ma-blick-schichten">{t.schichten.map((s) => (
                <button key={s.id} type="button" className="ma-blick-schicht" data-anker="ma-plan-wochenblick-schicht"
                  title={s.baustelle + " · " + s.zeit + " · " + tt(PUNKT_WORT[s.punkt] || PUNKT_WORT.offen)}
                  onClick={onSchicht ? () => onSchicht(s) : undefined}>
                  <i className={"ma-blick-punkt " + s.punkt} aria-label={tt(PUNKT_WORT[s.punkt] || PUNKT_WORT.offen)} />
                  <span className="ma-blick-ort">{s.baustelle}</span>
                  <span className="ma-blick-zeit">{s.zeit}</span>
                </button>))}</span>
              : <span className="ma-blick-leer">{t.abw ? t.abw : tt("frei")}</span>}
          </li>
        ))}
      </ol>
    </section>
  );
}

/** « Deine Woche » direkt aus den Plan-Daten (R67 A3) : MaPlan reicht nur
 *  durch, was es hat (Woche, Einsätze, Status, Abwesenheiten) ; die Bank
 *  rendert genau diesen Weg, nicht nur den Quelltext. Ohne Woche : nichts. */
export function MaWochenBlickAusPlan({ week = null, eins = [], statusVon = null, abs = null, name = "", heute = null, onSchicht = null }) {
  if (!week) return null;
  const tage = wochenBlickTage({
    tage: DAYS_S.map((x) => tt(x)), datumVon: (d) => dayDate(week.monday, d), eins, statusVon,
    abwesend: (dd) => (abs && isAbsent(abs, name, dd)) || null, heute,
  });
  return <MaWochenBlick tage={tage} onSchicht={onSchicht} />;
}
