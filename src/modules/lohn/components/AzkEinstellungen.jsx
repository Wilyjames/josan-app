// ============================================================
//  30.10.2026 · K1-AZK — DER SCHIRM « AZK-EINSTELLUNGEN » (Lohn).
//  Inhaber : « n'oublie pas les Einstellungen du AZK, avec le Grundlohn usw. »
//  Der Lohnmanager stellt je Mitarbeiter oder als Standard für alle ein, ab
//  welchem Monat was gilt. Jede Eingabe ist eine NEUE Zeile (append-only) ;
//  « Zurücknehmen » markiert sie mit Grund. Porte : ../azkEinstellungen.js,
//  Regel : ../azkEinstellungenRegel.js. Ohne Schreibrecht der Paie (torWache
//  « lohn ») verweigert die Porte — wie bei der AZK-Korrektur ; der Schirm
//  bleibt dann LESEND (fieldset disabled), er verschwindet nicht.
//  Was anderswo gepflegt wird, wird hier nur GELESEN : der Stundenlohn
//  (Konditionen › Stundenlöhne, grundlohnAm) und die Tagesreferenz (die
//  ÜZ-Regel, tagesreferenzAm — EINE Referenz, K3 #43 6524555703).
// ============================================================
import { FolgenLohnTor } from "../../zwillingFolgen/FolgenTor.jsx";
import { useMemo, useState } from "react"; import { secIkone } from "../../gemeinsam/SecIkone.jsx"; import { ZAHL_UNLESBAR, zahlUnlesbar } from "./zahlLesbar.js";   // 11.11 · revue lohn2 Z-4
import { useQuery } from "@tanstack/react-query";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx"; import MonatFeld from "../../../components/MonatFeld.jsx"; import ZahlFeld from "../../../components/ZahlFeld.jsx";   // audit2 restes R1 : « 2,5 » ne devient plus « 25 »
import { tt } from "../../../i18n.js";
import { azkEinstellungenLesen } from "../useAzkAuszahlung.js"; import { LeseFehlerHinweis } from "../../../components/LeseFehler.jsx"; import { heuteIso } from "../../../lib/dates.js";
import { darfSchreiben } from "../../../lib/roles.js";
import { grundlohnAm } from "../../../lib/lohn.js";
import { queryClient } from "../../../data/queryClient.js";
import { AZK_EINSTELLUNGEN_KEY, AZK_FELDER, WAHL_TEXT, ZIEL_STANDARD, azkEinstellungAm, azkStartpunkte } from "../azkEinstellungenRegel.js";
import { azkEinstellungenRepository, einstellungPruefen } from "../azkEinstellungen.js"; import { abbauVorschlagAn } from "../azkMonatsentscheidRegel.js";
import { vertragsWochenstunden } from "../vertragsWochen.js";
import { vertragMitVolumen } from "../../../lib/vertrag.js"; import { anzeigeTag, monthLabel } from "../../../lib/dates.js";   // n°211 Lohn

const zahlDe = (x) => (x == null || x === "" ? "—" : String(x).replace(".", ","));
const wertDe = (feld, w) => (w == null ? tt("Rückfall") : AZK_FELDER[feld] && AZK_FELDER[feld].art === "wahl" ? tt(WAHL_TEXT[w] || w) : zahlDe(w));
// 11.11.2026 · revue lohn2 (A-1) — LE MOIS DE BERLIN, PAS CELUI D'UTC. `toISOString()` est en UTC : le
// 1er du mois entre 00:00 et 01:00 (02:00 l'été), « gültig ab » s'ouvrait sur le mois PRÉCÉDENT, et un
// réglage « ab diesem Monat » partait un mois trop tôt. Même horloge que le reste du Lohn (`heuteIso`).
const jetztMonat = () => heuteIso().slice(0, 7);
const LEER = Object.fromEntries(Object.keys(AZK_FELDER).map((f) => [f, ""]));

const FS = Object.freeze({ border: 0, padding: 0, margin: 0, minWidth: 0 });

export default function AzkEinstellungen({ sd, toast, drole = null }) {
  // Ohne Session-Profil entscheidet die Porte (torWache schweigt dort) ; mit Profil : die Matrix « lohn ».
  const darf = drole == null || darfSchreiben("lohn", drole, (sd && sd.schreibrechte) || null);
  const mitarbeiter = (sd && sd.mitarbeiter) || [];
  const q = useQuery({ queryKey: ["nachweis", "azk-einstellungen"], queryFn: azkEinstellungenLesen });
  const alle = useMemo(() => (Array.isArray(q.data) ? q.data : []), [q.data]);
  const [ziel, setZiel] = useState(ZIEL_STANDARD);
  const [ab, setAb] = useState(jetztMonat());
  const [werte, setWerte] = useState(LEER);
  const [grund, setGrund] = useState(""); const [lesbar, setLesbar] = useState({}); const unlesbar = zahlUnlesbar(lesbar);   // Z-4
  const ma = mitarbeiter.find((m) => String(m.id) === String(ziel)) || null;
  const istStandard = ziel === ZIEL_STANDARD;
  const eingabe = Object.fromEntries(Object.entries(werte).filter(([, v]) => v !== ""));
  const pruef = einstellungPruefen({ ziel, ab, werte: eingabe }, alle);
  const vertrag = ma ? vertragMitVolumen(ma, sd) : null;   // FEHLER 6 : Rangfolge MA > Vertrag > Standard, wie im Nachweis
  const eff = azkEinstellungAm(alle, ab, istStandard ? null : ziel, sd, { vertragStunden: vertrag && vertrag.stunden });
  const start = istStandard ? new Map() : azkStartpunkte(alle, ziel);
  const verlauf = alle.filter((e) => e && e.art !== "monatsentscheid" && String(e.ziel) === String(ziel)).slice().reverse();   // 05.11.2026 : die Monatsentscheide (Lohn-Monat) haben ihren eigenen Schirm
  const neuLaden = () => queryClient.invalidateQueries({ queryKey: ["nachweis"] });
  const setW = (f) => (e) => setWerte((w) => ({ ...w, [f]: e.target.value }));

  const speichern = async () => { if (unlesbar) return;
    try {
      await azkEinstellungenRepository.setzen({ ziel, name: ma ? ma.name : tt("Standard für alle"), ab, werte: eingabe, grund });
      setWerte(LEER); setGrund(""); setLesbar({});
      toast && toast(tt("AZK-Einstellung gespeichert ✓"));
      neuLaden();
    } catch (e) { toast && toast(tt(e.message || "Fehler"), "err"); }
  };
  const zurueck = async (e) => {
    try {
      const { frage } = await import("../../../lib/frage.js");
      const a = await frage({ titel: tt("AZK-Einstellung zurücknehmen"), text: `${tt("ab")} ${monthLabel(e.ab) || anzeigeTag(e.ab)}`,
        eingabe: { label: tt("Grund"), pflicht: true }, okLabel: tt("Zurücknehmen") });
      if (!a || !a.ok) return;
      await azkEinstellungenRepository.zuruecknehmen({ id: e.id, grund: a.text });
      toast && toast(tt("AZK-Einstellung zurückgenommen ✓"));
      neuLaden();
    } catch (err) { toast && toast(tt(err.message || "Fehler"), "err"); }
  };

  const zahlFeld = (f, step = "0.5", aus = false) => (
    <label className="fns" key={f}>{tt(AZK_FELDER[f].label)}{" "}
      <ZahlFeld className="inp w-menge" punktIstDezimal={step !== "0.01"} value={werte[f]} disabled={aus}
        placeholder={eff.werte[f] != null ? zahlDe(eff.werte[f]) : ""} aria-label={tt(AZK_FELDER[f].label)} onGueltig={(g) => setLesbar((x) => ({ ...x, [f]: g }))} onChange={setW(f)} />
    </label>);
  const wahlFeld = (f) => (
    <label className="fns" key={f}>{tt(AZK_FELDER[f].label)}{" "}
      <JosanWahl className="inp w-text" value={werte[f]} onChange={setW(f)} aria-label={tt(AZK_FELDER[f].label)}>
        <option value="">{tt("— unverändert —")}</option>
        {AZK_FELDER[f].werte.map((w) => <option key={w} value={w}>{tt(WAHL_TEXT[w] || w)}</option>)}
      </JosanWahl>
    </label>);
  const stdKonto = ma ? vertragsWochenstunden(sd, ma, `${ab}-01`) : null;

  return (
    <div className="kf-lt stk" data-testid="azk-einstellungen">
      <section className="sec">
        <div className="sec-h"><span className="sec-n">{secIkone("⏱")}</span><span className="sec-t">{tt("AZK-EINSTELLUNGEN")}</span></div>
        <div className="sec-b">
          <LeseFehlerHinweis quelle={AZK_EINSTELLUNGEN_KEY} fehler={q.isError} className="hint rot" />
          {!darf && <div className="hint" data-testid="azk-einstellung-nur-lesen">{tt("Nur lesen — AZK-Einstellungen ändert nur, wer im Lohn schreiben darf.")}</div>}
          <div className="hint">{tt("Jede Eingabe gilt ab dem gewählten Monat und wird als neue Zeile gespeichert — ältere Monate rechnen weiter wie bisher. Leere Felder bleiben unverändert. Ohne Eintrag rechnet das AZK wie bisher (Soll aus dem Vertrag, voller Übertrag, Überstunden ins Konto).")}</div>
          <div className="kf-lt-akt no-print" style={{ flexWrap: "wrap", gap: 6, marginTop: 8 }}>
            <label className="fns">{tt("Für")}{" "}
              <JosanWahl className="inp w-text" value={ziel} onChange={(e) => { setZiel(e.target.value); setWerte(LEER); }} aria-label={tt("Mitarbeiter")}>
                <option value={ZIEL_STANDARD}>{tt("Standard für alle")}</option>
                {mitarbeiter.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
              </JosanWahl>
            </label>
            <label className="fns">{tt("gültig ab")}{" "}
              <MonatFeld className="inp" value={ab} aria-label={tt("gültig ab")} onChange={(e) => setAb(e.target.value)} />
            </label>
          </div>

          <fieldset disabled={!darf} style={FS}>{/* lesend : Wer und Monat bleiben wählbar, nur die Eingabe ist gesperrt */}
          <div className="ln-panel-t" style={{ marginTop: 10 }}>{tt("Grundlohn")}</div>
          <div className="kf-lt-akt no-print" style={{ flexWrap: "wrap", gap: 6 }}>
            {wahlFeld("lohnArt")}{zahlFeld("monatslohn", "0.01")}
          </div>
          <div className="hint">{ma && <>{tt("Stundenlohn")}: <b data-testid="azk-stundenlohn">{grundlohnAm(sd, ma.id, `${ab}-01`) > 0 ? `${zahlDe(grundlohnAm(sd, ma.id, `${ab}-01`))} €/h` : "—"}</b> · </>}
            {tt("Der Stundenlohn je Mitarbeiter wird unter Konditionen › Stundenlöhne gepflegt. Ein Monatslohn wird hier gespeichert und angezeigt; die Abrechnung rechnet bis zur Entscheidung des Inhabers weiter mit dem Stundenlohn.")}</div>

          <div className="ln-panel-t" style={{ marginTop: 10 }}>{tt("Sollstunden")}</div>
          <div className="kf-lt-akt no-print" style={{ flexWrap: "wrap", gap: 6 }}>
            {zahlFeld("arbeitstage", "1")}{zahlFeld("wochenstunden")}
          </div>
          <div className="hint">{tt("Tagesreferenz")}: <b data-testid="azk-tagesreferenz">{zahlDe(eff.tagesreferenz.stunden)} h</b>{" "}
            ({eff.tagesreferenz.ab == null ? tt("Standard") : `${tt("ÜZ-Regel")} ${eff.tagesreferenz.ab ? `${tt("ab")} ${anzeigeTag(eff.tagesreferenz.ab)}` : tt("seit jeher")}`}) — {tt("gepflegt unter Konditionen › Zuschläge (ÜZ-Regel), hier nur gelesen.")}{" "}
            {tt("Monats-Soll = Wochenstunden × 52 ÷ 12. Ohne Wochenstunden: Tagesreferenz × Arbeitstage × 52 ÷ 12.")}{" "}
            {tt("Wochenstunden und Arbeitstage gelten als Paar aus derselben Eingabe. Es gilt: Mitarbeiter vor Vertrag vor Standard.")}
            {eff.sollQuelle === "vertrag" && <> {tt("Der Vertrag geht dem Standard vor")}: <b data-testid="azk-soll-vertrag">{zahlDe(vertrag.stunden)} h</b></>}
            {eff.sollMonat != null && <> {tt("Ab diesem Monat")}: <b data-testid="azk-soll-monat">{zahlDe(eff.sollMonat)} h</b></>}
            {stdKonto && <> · {tt("Stundenkonto")}: {zahlDe(stdKonto.stunden)} {tt("h/Woche")}</>}</div>

          <div className="ln-panel-t" style={{ marginTop: 10 }}>{tt("Konto")}</div>
          <div className="kf-lt-akt no-print" style={{ flexWrap: "wrap", gap: 6 }}>
            {zahlFeld("startSaldo", "0.25", istStandard)}{zahlFeld("obergrenze")}{zahlFeld("untergrenze")}
          </div>
          <div className="hint">{tt("Startsaldo = AZK Vormonat des gewählten Monats (nur je Mitarbeiter); ein von Hand gesetzter Vormonat im Nachweis geht vor. Ober- und Untergrenze werden im Nachweis angezeigt, aber nicht gekappt.")}
            {start.size > 0 && <> {tt("Startpunkte")}: {[...start.entries()].map(([m, s]) => `${m}: ${zahlDe(s.wert)} h`).join(" · ")}</>}</div>

          <div className="ln-panel-t" style={{ marginTop: 10 }}>{tt("Übertrag und Überstunden")}</div>
          <div className="kf-lt-akt no-print" style={{ flexWrap: "wrap", gap: 6 }}>
            {wahlFeld("uebertragMonat")}{wahlFeld("uebertragJahr")}{wahlFeld("ueberstunden")}
          </div>
          {abbauVorschlagAn() && <><div className="ln-panel-t" style={{ marginTop: 10 }}>{tt("AZK-Abbau")}</div>
            <div className="kf-lt-akt no-print" style={{ flexWrap: "wrap", gap: 6 }}>{wahlFeld("abbauVorschlag")}</div>
            <div className="hint">{tt("Gilt ab diesem Monat")}: <b data-testid="azk-abbau-vorschlag">{tt(WAHL_TEXT[eff.werte.abbauVorschlag || "sofort"])}</b>. {tt("Ist ein Monat unter dem Soll, schlägt die App vor, die fehlenden Stunden aus dem AZK zu nehmen. Hier steht, wann. Der Entscheid von Hand gilt immer.")}</div></>}
          <div className="hint">{tt("Weitere Regeln (Kappung, Verfall zum Jahresende, Auszahlung mit Faktor) folgen nach Entscheidung des Inhabers.")}</div>

          <div className="kf-lt-akt no-print" style={{ flexWrap: "wrap", gap: 6, marginTop: 10 }}>
            <label className="fns" style={{ flex: "1 1 220px" }}>{tt("Grund")}{" "}
              <input className="inp" style={{ width: "100%" }} value={grund} placeholder={tt("optional")} onChange={(e) => setGrund(e.target.value)} />
            </label>
            <button className="btn sm" data-testid="azk-einstellung-speichern"
              disabled={!!pruef.fehler} title={pruef.fehler ? pruef.fehler.map((f) => tt(f)).join(" · ") : ""} onClick={speichern} {...(unlesbar ? { disabled: true, title: tt(ZAHL_UNLESBAR) } : {})}>
              {tt("Ab Monat speichern")}</button>
          </div>
          {darf && !unlesbar && !pruef.fehler && Object.keys(eingabe).length > 0 && <FolgenLohnTor geste="satz" drole={drole} daten={{ ab: `${ab}-01`, azk: { id: "probe", ziel, name: ma ? ma.name : "", ab, werte: pruef.werte, ts: "9999-12-31T00:00:00.000Z", zurueckgenommen: null } }} />}
          {pruef.fehler && Object.keys(eingabe).length > 0 && <div className="hint rot" data-testid="azk-einstellung-fehler">{pruef.fehler.map((f) => tt(f)).join(" · ")}</div>}
          </fieldset>
        </div>
      </section>

      <section className="sec">
        <div className="sec-h"><span className="sec-n">{secIkone("≡")}</span><span className="sec-t">{tt("Gilt im Monat")} {monthLabel(ab)}</span></div>
        <div className="sec-b"><div className="table-scroll"><table className="tbl"><tbody>
          {Object.keys(AZK_FELDER).filter((f) => f !== "startSaldo").map((f) => (
            <tr key={f}><td>{tt(AZK_FELDER[f].label)}</td>
              <td className="r tnum b">{eff.werte[f] != null ? wertDe(f, eff.werte[f]) : "—"}</td>
              <td className="fns">{eff.quelle[f] ? `${eff.quelle[f].ziel === "ma" ? tt("Mitarbeiter") : tt("Standard")} ${tt("ab")} ${monthLabel(eff.quelle[f].ab) || anzeigeTag(eff.quelle[f].ab)}` : tt("wie bisher")}</td></tr>))}
        </tbody></table></div></div>
      </section>

      <section className="sec">
        <div className="sec-h"><span className="sec-n">{secIkone("↺")}</span><span className="sec-t">{tt("VERLAUF")}</span></div>
        <div className="sec-b">{verlauf.length === 0 ? <div className="hint">{tt("Noch keine Einstellung.")}</div>
          : <div className="table-scroll"><table className="tbl" data-testid="azk-einstellung-verlauf"><thead><tr>
              <th>{tt("gültig ab")}</th><th>{tt("Werte")}</th><th>{tt("Grund")}</th><th>{tt("Autor")}</th><th>{tt("Datum")}</th><th>{tt("Status")}</th><th className="no-print" />
            </tr></thead><tbody>
              {verlauf.map((e) => (
                <tr key={e.id} style={e.zurueckgenommen ? { opacity: 0.6 } : undefined}>
                  <td className="tnum">{monthLabel(e.ab) || anzeigeTag(e.ab)}</td>
                  <td className="fns">{Object.entries(e.werte || {}).map(([f, w]) => `${tt((AZK_FELDER[f] || {}).label || f)}: ${wertDe(f, w)}`).join(" · ")}</td>
                  <td className="fns">{e.grund || "—"}</td><td>{e.akteur}</td><td className="tnum">{String(e.ts || "").slice(0, 10)}</td>
                  <td>{e.zurueckgenommen
                    ? <span className="wchip" title={`${e.zurueckgenommen.akteur} — ${e.zurueckgenommen.grund}`}>{tt("zurückgenommen")}</span>
                    : <span className="wchip blue">{tt("gilt")}</span>}</td>
                  <td className="no-print">{!e.zurueckgenommen && darf && <button className="btn-ghost sm" title={tt("AZK-Einstellung zurücknehmen")} onClick={() => zurueck(e)}>⎌</button>}</td>
                </tr>))}
            </tbody></table></div>}</div>
      </section>
    </div>
  );
}
