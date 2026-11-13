// ============================================================
//  03.11.2026 · MA-WOCHE — der erste Blick des Mitarbeiters.
//
//  Inhaber, 03.11. : « Quand le collaborateur ouvre l'application, il doit
//  directement tomber sur son planning […] très beau, très structuré […] plus
//  raffiné, plus léger […] voir rapidement tout son planning de la semaine.
//  Et il doit être invité à Bestätigen […] à la prochaine action. »
//
//  Oben im Plan : die sieben Tage als feiner Kalender (Datum, Startzeit,
//  Status-Punkt ; heute in Gold), darunter EINE nächste Aktion mit einem
//  Knopf. Antippen eines Tages springt zu seiner Karte. Nichts entfernt :
//  Schichtkarte, Tageskarten und Bestätigungsleiste bleiben darunter.
//  (Nicht die Liste « Deine Woche » vom 01.11., die der Inhaber entfernen
//  ließ : eine Zeile Kalender, kein zweiter Plan.)
// ============================================================
import { tt } from "../../i18n.js";
import { startZeit } from "./maPlanLogik.js";

const PUNKT_WORT = { ok: "bestätigt", offen: "offen", geaendert: "geändert", abgelehnt: "abgelehnt", storno: "storniert" };

/** Ein Tag des Kalenders. */
function Tag({ t, onTag }) {
  const s = t.schichten.filter((x) => x.punkt !== "storno");
  const hat = s.length > 0;
  const wort = hat
    ? s.map((x) => `${x.baustelle} ${x.zeit} (${tt(x.label || PUNKT_WORT[x.punkt] || PUNKT_WORT.offen)})`).join(", ")   // A2-partiels-04 : le vrai statut (AN)
    : (t.abw || tt("frei"));
  return (
    <li className={"mwk-tag" + (t.heute ? " heute" : "") + (hat ? " belegt" : " frei") + (t.abw ? " abw" : "")}>
      <button type="button" className="mwk-knopf" data-anker="ma-woche-tag" disabled={!hat}
        aria-label={`${t.kurz} ${t.datum}: ${wort}`} onClick={hat && onTag ? () => onTag(s[0]) : undefined}>
        <em className="mwk-kurz">{t.kurz}</em>
        <b className="mwk-datum">{t.datum}</b>
        <span className="mwk-zeit">{hat ? startZeit(s[0].zeit) || "·" : t.abw ? tt("abw.") : tt("frei")}</span>
        <span className="mwk-punkte" aria-hidden="true">{s.slice(0, 3).map((x) => <i key={x.id} className={"mwk-punkt " + x.punkt} />)}</span>
      </button>
    </li>
  );
}

/**
 * @param {{tage:object[], kopf:string, unter:string, aktion:{art:string,text:string,knopf:string|null},
 *   onTag:(s:object)=>void, onAktion:()=>void, busy:boolean, naechste:string|null}} p
 */
export function MaWocheKalender({ tage = [], kopf = "", unter = "", aktion = null, onTag = null, onAktion = null, busy = false, naechste = null }) {
  if (!tage.length) return null;
  const art = (aktion && aktion.art) || "leer";
  return (
    <section className={"mwk mwk-" + art} data-anker="ma-woche" aria-label={tt("Deine Woche")}>
      <header className="mwk-kopf">
        <span className="mwk-titel">{kopf}</span>
        {unter ? <span className="mwk-unter">{unter}</span> : null}
      </header>
      <ol className="mwk-tage">{tage.map((t) => <Tag key={t.key} t={t} onTag={onTag} />)}</ol>
      {aktion ? (
        <div className="mwk-aktion" data-anker="ma-woche-aktion">
          <span className="mwk-aktion-text">
            <i className={"mwk-zeichen " + art} aria-hidden="true" />
            <span><b>{tt(aktion.text)}</b>{naechste ? <small>{naechste}</small> : null}</span>
          </span>
          {aktion.knopf ? (
            <button type="button" className={"mwk-cta " + art} data-anker="ma-woche-cta" disabled={busy}
              onClick={onAktion || undefined}>{tt(aktion.knopf)}</button>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
