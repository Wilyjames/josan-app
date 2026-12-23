// ============================================================
//  VERLAUF · Lesejournal1222.jsx (C2-KONZEPT-RECHTE P2, 22.12.2026) — sous le Verlauf, pour la Leitung (sonder.vollzugriff) :
//  qui a ouvert quelle ansicht sensible, quand ; et la durée de conservation. Concept V2 §16.5. Clé concept:v2_lesejournal_1222.
// ============================================================
import { useEffect, useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { appSupabase } from "../../v2/kern/appTor.js";   // la même base que l'app, par la porte commune (comme JournalOrt.jsx) : l'écran se charge aussi sans navigateur
import { hatRecht } from "../../../lib/rechte.js";
import { verlaufAkteur } from "../../../lib/akteurKarte.js";
import { fehlerKlartext } from "../../../lib/fehlerKlartext.js";
import { frage } from "../../../lib/frage.js";
import { berlinDatum } from "../../../lib/dates.js";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";
import { journalLesen, aufbewahrungSetzen, zeileLesen, personenKarte, dauerWort, ZEITRAEUME, DAUERN } from "../lesejournalZeilen1222.js";

// `start` : vorbelegt (Bank ohne DOM)
export default function Lesejournal1222({ supabase = appSupabase(), nav = null, mitarbeiter = null, toast = () => {}, darf = hatRecht("sonder.vollzugriff", (verlaufAkteur() || {}).drole || ""), start = null, wort = (s) => s }) {
  const [tage, setTage] = useState(7);
  const [konto, setKonto] = useState("");
  const [konten, setKonten] = useState([]);   // les comptes déjà vus dans le journal : le filtre n'en invente aucun
  const [stand, setStand] = useState(start);   // null = lädt
  const [fehler, setFehler] = useState("");
  const [runde, setRunde] = useState(0);
  const [laeuft, setLaeuft] = useState(false);
  useEffect(() => {
    if (!darf || !supabase) return undefined;
    let weg = false;
    journalLesen(supabase, { tage, konto: konto || null }).then((r) => {
      if (weg) return;
      setStand(r); setFehler("");
      setKonten((alt) => { const m = new Map(alt); for (const z of r.zeilen) if (z.wer) m.set(z.konto, z.wer); return [...m].sort((a, b) => a[1].localeCompare(b[1], "de")); });
    }, (e) => { if (!weg) { setStand(null); setFehler(fehlerKlartext(e && e.message) || "Lesejournal nicht gelesen."); } });
    return () => { weg = true; };
  }, [darf, supabase, tage, konto, runde]);
  const personen = useMemo(() => personenKarte(mitarbeiter), [mitarbeiter]);
  if (!darf) return null;

  const dauer = async (wert) => {
    const m = wert === "" ? null : Number(wert);
    if (!stand || laeuft || m === stand.monate) return;
    if (m != null && !(await frage({ titel: tt("Aufbewahrung ändern?"), text: `${tt(dauerWort(m))} ${tt("Ältere Einträge verschwinden in der nächsten Nacht. Das lässt sich nicht zurückholen.")}`, okLabel: tt("Ändern"), gefahr: true }))) return;
    setLaeuft(true);
    try { await aufbewahrungSetzen(supabase, m); toast(tt(dauerWort(m))); setRunde((n) => n + 1); } catch (e) { toast(tt(fehlerKlartext(e && e.message) || "Nicht gespeichert."), "err"); } finally { setLaeuft(false); }
  };
  const dauern = stand && !DAUERN.some(([m]) => m === stand.monate) ? [...DAUERN, [stand.monate, `${stand.monate} Monate`]] : DAUERN;

  return (
    <section className="sec" data-anker="verlauf.lesejournal">
      <div className="sec-h"><span className="sec-t">{tt("Lesejournal")}</span></div>
      <div className="sec-b" style={{ display: "flex", flexDirection: "column", gap: "0.7em" }}>
        <div className="sec-sub">{tt("Wer hat Lohn, Kosten, Abwesenheiten oder eine Akte geöffnet, und wann. Der Inhalt wird nie gespeichert. Medizinische Dokumente haben ihr eigenes Protokoll in der Verwaltung.")}</div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.6em", alignItems: "center" }}>
          <JosanWahl className="inp" aria-label={tt("Zeitraum")} value={String(tage)} onChange={(ev) => setTage(Number(ev.target.value))}>
            {ZEITRAEUME.map(([n, w]) => <option key={n} value={String(n)}>{tt(w)}</option>)}
          </JosanWahl>
          <JosanWahl className="inp" aria-label={tt("Konto")} value={konto} onChange={(ev) => setKonto(ev.target.value)}>
            <option value="">{tt("Alle Konten")}</option>
            {konten.map(([id, w]) => <option key={id} value={id}>{wort(w)}</option>)}
          </JosanWahl>
        </div>
        {fehler ? <div className="hint" role="alert">{`${tt("Lesejournal: nicht gelesen.")} ${tt(fehler)}`}</div> : !stand ? <div className="muted">{tt("Lädt …")}</div> : <>
          {!stand.zeilen.length && <div className="empty">{tt("In diesem Zeitraum ist keine Öffnung verzeichnet.")}</div>}
          {stand.zeilen.length > 0 && <div className="table-scroll ts-karten"><table className="tbl tbl-karten">
            <thead><tr><th>{tt("Zeitpunkt")}</th><th>{tt("Konto")}</th><th>{tt("Geöffnet")}</th></tr></thead>
            <tbody>{stand.zeilen.map((roh, i) => { const z = zeileLesen(roh, { nav, personen }); return (
              <tr key={i}><td data-lbl={tt("Zeitpunkt")}>{z.zeit}</td><td data-lbl={tt("Konto")} style={{ overflowWrap: "anywhere" }}>{wort(z.wer)}</td><td data-lbl={tt("Geöffnet")} style={{ overflowWrap: "anywhere" }}>{tt(z.was)}</td></tr>); })}</tbody>
          </table></div>}
          {stand.mehr && <div className="muted">{tt("Gezeigt werden die neuesten 200 Einträge. Wähle ein Konto oder einen kürzeren Zeitraum.")}</div>}
          <label className="lbl" style={{ margin: 0 }}>{tt("Aufbewahrung")}{" "}
            <JosanWahl className="inp" data-anker="verlauf.lesejournal.dauer" disabled={laeuft} value={stand.monate == null ? "" : String(stand.monate)} onChange={(ev) => dauer(ev.target.value)}>
              {dauern.map(([m, w]) => <option key={String(m)} value={m == null ? "" : String(m)}>{tt(w)}</option>)}
            </JosanWahl></label>
          <div className="muted">{`${tt(dauerWort(stand.monate))}${stand.seit ? ` ${tt("Ältester Eintrag")}: ${berlinDatum(stand.seit)}.` : ""} ${tt("Die Dossiers im Wochenplan folgen ihrer eigenen Regel (2 Monate).")}`}</div>
        </>}
      </div>
    </section>);
}
