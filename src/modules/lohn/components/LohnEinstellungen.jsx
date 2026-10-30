// ============================================================
//  30.10.2026 · K3-KOLL-LOHN — DER SCHIRM « LOHN-EINSTELLUNGEN » (Inhaber-Vorgabe
//  #20 6526782800). Ein Ort für die Lohnregeln des Lohnmanagers :
//   · Zuschläge (Nacht, Sonntag, Feiertag, Samstag, frei angelegte) und ÜZ —
//     je Regel in % ODER in €/h, mit « gültig ab », Vorschau und Bestätigung ;
//   · Verpflegung (VMA) — Satz in € und Schwelle, « gültig ab » ;
//   · die übrigen Einstellungen, die schon einen eigenen Schirm haben, sind
//     von hier aus verlinkt und werden NICHT doppelt gebaut : Stundenlöhne und
//     Konditionen mit Gültig-ab, Pausenregel, « Ausfall bezahlt » und
//     Lohnarten (Reiter « Konditionen ») ; AZK (Reiter « AZK-Einstellungen »,
//     K1-AZK).
//  Ohne das Recht : nur lesen (Rechte-Regel 6491613069 ②). Logik und Tür :
//  ../lohnEinstellungen.js.
// ============================================================
import { useEffect, useState } from "react";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";
import DatumFeld from "../../../components/DatumFeld.jsx";
import { tt } from "../../../i18n.js";
import { clean } from "../../../lib/format.js";
import { heuteIso } from "../../../lib/dates.js";
import { frage } from "../../../lib/frage.js";
import { logEreignis } from "../../../lib/verlauf.js";
import { abschlussRepository } from "../../abschluss/repository.js";
import { geschlosseneMonate } from "../../abschluss/logic.js";
import { darfZuschlaegeBearbeiten, nochNichtInKraft, datumDe, ART_UEZ, ART_VMA } from "../zuschlagSaetze.js";
import { einstellungenUebersicht, einstellungPruefen, einstellungEintragen, beispielText, LE_NUR_LESEN,
  EINHEIT_PROZENT, EINHEIT_EUR_H, EINHEIT_LABEL } from "../lohnEinstellungen.js";

const komma = (x) => (x == null || Number.isNaN(x) ? "—" : String(x).replace(".", ","));
const journalLohn = (aktion, ref, vorher, nachher) => {
  try { logEreignis({ domaene: "lohn", aktion, ref, vorher: String(vorher ?? "—"), nachher: String(nachher ?? "—") }); } catch { /* der Verlauf hält das Schreiben nie auf */ }
};

/** Die übrigen Einstellungen : wo sie heute schon eingestellt werden (ein Ort, kein zweiter Editor). `testid` als Literal, nie berechnet (leser-anker-poser ⑬). */
const WEGE = Object.freeze([
  { id: "konditionen", testid: "le-weg-konditionen", reiter: "konditionen", titel: "Stundenlöhne und Konditionen mit Gültig-ab", text: "Stundenlohn als Standard und je Mitarbeiter, datierte Konditionen." },
  { id: "pausen", testid: "le-weg-pausen", reiter: "konditionen", titel: "Pausenregel, Ausfall bezahlt, Lohnarten", text: "Pausenregeln, Absenz × Lohn je Vertragsart, Lohnarten (DATEV) der Zuschläge." },
  { id: "azk", testid: "le-weg-azk", reiter: "azk", titel: "AZK", text: "Grundlohn, Soll, Grenzen und Übertrag des Arbeitszeitkontos." },
]);

export default function LohnEinstellungen({ sd, setStammdaten, drole, toast = null, journal = journalLohn, geschlossen: geschlossenProp = null, zuReiter = null }) {
  const darf = darfZuschlaegeBearbeiten(drole);
  const heute = heuteIso();
  const [wahl, setWahl] = useState("");
  const [einheit, setEinheit] = useState(EINHEIT_PROZENT);
  const [wert, setWert] = useState("");
  const [zusatz, setZusatz] = useState("");
  const [ab, setAb] = useState(heute);
  const [fehler, setFehler] = useState([]);
  const [laeuft, setLaeuft] = useState(false);
  const [geschlossenGeladen, setGeschlossen] = useState([]);
  useEffect(() => {
    if (!darf || geschlossenProp) return undefined;
    let aus = false;
    Promise.resolve(abschlussRepository.list()).then((alle) => { if (!aus) setGeschlossen(geschlosseneMonate(alle)); }).catch(() => {});
    return () => { aus = true; };
  }, [darf, geschlossenProp]);
  const geschlossen = geschlossenProp || geschlossenGeladen;
  const zeilen = einstellungenUebersicht(sd, heute);
  const gewaehlt = zeilen.find((z) => `${z.art}|${z.name}` === wahl) || null;
  const vma = !!gewaehlt && gewaehlt.art === ART_VMA;
  const eingabe = gewaehlt ? { art: gewaehlt.art, name: gewaehlt.name, wert, gueltigAb: ab, ...(vma ? {} : { einheit }),
    ...(gewaehlt.art === ART_UEZ ? { referenz: zusatz } : {}), ...(vma ? { schwelle: zusatz } : {}) } : { art: "" };
  const vorschau = gewaehlt ? beispielText({ ...eingabe, name: gewaehlt.name }) : "";
  const waehlen = (v) => {
    setWahl(v); setFehler([]); setWert(""); setZusatz("");
    const z = zeilen.find((x) => `${x.art}|${x.name}` === v);
    setEinheit(z && z.einheitRoh ? z.einheitRoh : EINHEIT_PROZENT);
  };
  const uebernehmen = async () => {
    if (laeuft) return;
    const f = einstellungPruefen(eingabe, { sd, geschlossen });
    setFehler(f);
    if (f.length) return;
    setLaeuft(true);
    try {
      const r = await einstellungEintragen({ sd, eingabe, drole, geschlossen, schreiben: setStammdaten, journal,
        bestaetigen: (text) => frage({ titel: tt("Lohn-Einstellung ändern?"), text: tt(text), okLabel: tt("Ja, ab diesem Datum") }) });
      if (r) { setWert(""); setZusatz(""); toast && toast(tt("Einstellung gespeichert")); }
    } catch (e) {
      setFehler([String((e && e.message) || e)]);
    } finally { setLaeuft(false); }
  };
  return (
    <div className="stk" data-testid="lohn-einstellungen">
      <section className="sec">
        <div className="sec-h"><span className="sec-n">⚙</span>
          <span className="sec-t">{tt("LOHN-EINSTELLUNGEN — ZUSCHLÄGE IN % ODER €/h · ÜZ · VERPFLEGUNG")}</span></div>
        <div className="sec-b">
          <div className="hint">{tt("Jeder Wert gilt ab seinem Datum. Abrechnungen davor bleiben unverändert; ein geschlossener Monat wird nie geändert. Jede Änderung wird vor dem Speichern bestätigt und steht im Verlauf.")}</div>
          {!darf && <div className="hint" data-testid="le-nur-lesen">{tt(LE_NUR_LESEN)}</div>}
          {darf && <div className="kf-lt-akt no-print">
            <JosanWahl className="inp w-text" value={wahl} aria-label={tt("Einstellung")} data-testid="le-art"
              onChange={(e) => waehlen(e.target.value)}>
              <option value="">{tt("— Einstellung wählen —")}</option>
              {zeilen.map((z) => <option key={`${z.art}|${z.name}`} value={`${z.art}|${z.name}`}>{z.name}</option>)}
            </JosanWahl>
            {!vma && (
              <JosanWahl className="inp w-menge" value={einheit} aria-label={tt("Einheit")} data-testid="le-einheit"
                onChange={(e) => { setEinheit(e.target.value); setFehler([]); }}>
                <option value={EINHEIT_PROZENT}>{tt("% des Stundenlohns")}</option>
                <option value={EINHEIT_EUR_H}>{tt("€/h fester Betrag")}</option>
              </JosanWahl>)}
            <label className="fns">{vma ? tt("Satz") : einheit === EINHEIT_EUR_H ? tt("Betrag") : tt("Satz")}{" "}
              <input className="inp w-menge" type="number" step={vma || einheit === EINHEIT_EUR_H ? "0.01" : "0.1"} min="0" inputMode="decimal"
                value={wert} aria-label={tt("Wert")} data-testid="le-wert" onChange={(e) => setWert(e.target.value)} />
              {" "}{vma ? "€" : EINHEIT_LABEL[einheit]}
            </label>
            {gewaehlt && gewaehlt.art === ART_UEZ && (
              <label className="fns">{tt("Tagesreferenz")}{" "}
                <input className="inp w-menge" type="number" step="0.25" min="0" inputMode="decimal" placeholder={komma(gewaehlt.referenz ?? 8)}
                  value={zusatz} aria-label={tt("Tagesreferenz")} onChange={(e) => setZusatz(e.target.value)} /> h
              </label>)}
            {vma && (
              <label className="fns">{tt("Schwelle")}{" "}
                <input className="inp w-menge" type="number" step="0.5" min="0" inputMode="decimal" placeholder={komma(gewaehlt.schwelle)}
                  value={zusatz} aria-label={tt("Schwelle")} onChange={(e) => setZusatz(e.target.value)} /> h
              </label>)}
            <label className="fns">{tt("gültig ab")}{" "}
              <DatumFeld className="inp w-datum" value={ab} onChange={(e) => setAb(clean(e.target.value))} />
            </label>
            <button className="btn sm" data-testid="le-uebernehmen" onClick={uebernehmen} disabled={!gewaehlt || laeuft}>{tt("Übernehmen …")}</button>
          </div>}
          {darf && vorschau && <div className="hint" data-testid="le-vorschau">{tt(vorschau)}</div>}
          {fehler.length > 0 && <div className="hint err" role="alert" data-testid="le-fehler">{fehler.map((f) => tt(f)).join(" · ")}</div>}
          <div className="table-scroll"><table className="tbl tbl-karten">
            <thead><tr><th>{tt("Einstellung")}</th><th className="r">{tt("Heute")}</th><th>{tt("Verlauf (gültig ab)")}</th></tr></thead>
            <tbody>{zeilen.map((z) => (
              <tr key={`${z.art}|${z.name}`}>
                <td className="b" data-lbl={tt("Einstellung")}>{z.name}</td>
                <td className="r mono" data-lbl={tt("Heute")}>{z.jetzt == null ? tt("kein Satz") : `${komma(z.jetzt)} ${z.einheit}`}
                  {z.art === ART_UEZ && z.referenz != null ? ` · ${komma(z.referenz)} h/${tt("Tag")}` : ""}
                  {z.art === ART_VMA ? ` · ${tt("ab")} ${komma(z.schwelle)} h` : ""}</td>
                <td data-lbl={tt("Verlauf (gültig ab)")}>{z.versionen.length ? z.versionen.map((v) => (
                  <span key={v.ab || "immer"} className={`wchip${v.aktiv ? "" : " grau"}`}>
                    {komma(v.wert)} {v.einheit}{v.referenz != null ? ` / ${komma(v.referenz)} h` : ""} {v.ab ? `${tt("ab")} ${datumDe(v.ab)}` : tt("seit jeher")}
                    {!v.aktiv ? ` (${tt("aus")})` : ""}{nochNichtInKraft(v.ab, heute) ? ` · ${tt("noch nicht in Kraft")}` : ""}</span>
                )) : <span className="fns">—</span>}</td>
              </tr>
            ))}</tbody>
          </table></div>
        </div>
      </section>
      <section className="sec">
        <div className="sec-h"><span className="sec-n">→</span><span className="sec-t">{tt("WEITERE LOHN-EINSTELLUNGEN")}</span></div>
        <div className="sec-b">
          {WEGE.map((w) => (
            <div key={w.id} className="kf-lt-akt">
              <button className="btn sm ghost" data-testid={w.testid} disabled={typeof zuReiter !== "function"}
                onClick={() => zuReiter && zuReiter(w.reiter)}>{tt(w.titel)} →</button>
              <span className="fns">{tt(w.text)}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
