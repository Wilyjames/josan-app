// ============================================================
//  T07 (12.11.2026) — les deux morceaux d'écran du Bußgeld dans les
//  Ereignisse du Fuhrpark. Rendus SEULEMENT quand
//  read_from["fuhrpark:bussgeld_abzug"] = "an" (FuhrparkBereich les monte
//  derrière `bussgeldAbzugAn()`) ; AUS, l'écran est celui d'aujourd'hui.
//
//  ① BussgeldFormTeil — dans le formulaire : l'heure de l'infraction (un
//     véhicule change de main dans la journée), et le conducteur que l'app
//     PROPOSE (protocole signé, Zuordnung, plan). Le bureau CONFIRME : rien
//     n'est attribué sans son clic, et il peut choisir un autre nom.
//  ② BussgeldZeileTeil — dans la ligne : le conducteur confirmé, l'état de
//     la retenue, et « Lohnabzug vorschlagen » — une PROPOSITION au
//     Lohnmanager, qui décide (lohn/fuhrparkAbzug.js). Même chemin pour la
//     Selbstbeteiligung d'un Unfall.
// ============================================================
import { useEffect, useMemo, useState } from "react"; import { fzStand } from "../fzStand.jsx"; import { fz4Toast, fzI } from "../fzIkon.jsx";   // M12 lot 3 · F4 (clé fuhrpark:glocke_lot3_1205 ; AUS : les emoji d'hier) ; lot 4 (clé fuhrpark:emoji_lot4_1205 ; AUS : hier)
import { tt } from "../../../i18n.js"; import ZeitFeld from "../../../components/ZeitFeld.jsx";
import { frage } from "../../../lib/frage.js";
import { clean, euro } from "../../../lib/format.js";
import { heuteIso, berlinDatum } from "../../../lib/dates.js";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";
import ZahlFeld from "../../../components/ZahlFeld.jsx";
import { fahrerVorschlagFuerEreignis, abzugArtFuerEreignis, abzugVorschlagFehler, FAHRER_QUELLE_TEXT, ABZUG_ARTEN, abzugStatusReal, abzugSperrt, lohnEntscheidungFuer } from "../bussgeld.js";
import { lohnEntscheidungenLesen } from "../lohnEntscheidung.js";
import { auditFix1208An } from "../auditFix1208.js";
import { SCHADEN_ART_WORT } from "../schadenMelden.js";

/** AUDIT 08.12 (B1) — les décisions du Lohn, relues quand une proposition est ouverte. */
function useLohnEntscheidungen(abzug) {
  const offen = !!(abzug && abzug.status === "vorgeschlagen");
  const [liste, setListe] = useState([]);
  const [stand, setStand] = useState(0);
  useEffect(() => {
    if (!offen) return undefined;
    let aktiv = true;
    lohnEntscheidungenLesen([abzug.id]).then((x) => { if (aktiv) setListe(x); }).catch(() => {});
    return () => { aktiv = false; };
  }, [offen, abzug && abzug.id, stand]);
  return [offen ? liste : [], () => setStand((n) => n + 1)];
}

const zahl = (v) => { const n = Number(String(v == null ? "" : v).replace(",", ".")); return Number.isFinite(n) ? n : NaN; };

export function BussgeldFormTeil({ form = {}, setForm, fp = {}, mitarbeiter = [], akteur = "" }) {   // T07 (13.11) : défauts {} — peinte sans props par audit-schirm-rendu (« ohne-default »), elle tombait sur fp.zuordnungen
  const art = abzugArtFuerEreignis(form);
  const vorschlag = useMemo(() => (art
    ? fahrerVorschlagFuerEreignis({ zuordnungen: fp.zuordnungen || [], protokolle: fp.protokolle || [] }, form)   // B2 : l'Unfall déclaré nomme son déclarant
    : null), [art, fp.zuordnungen, fp.protokolle, form.fahrzeugId, form.datum, form.uhrzeit, form.typ, form.schadenArt, form.meldungMaId]);   // eslint-disable-line react-hooks/exhaustive-deps
  const [entscheidungen] = useLohnEntscheidungen(form.abzug);
  if (!art) return null;
  const gesperrt = !!(form.abzug && abzugSperrt(form.abzug, entscheidungen));   // B1 : refusée par le Lohn, la retenue ne fige plus rien
  const setzen = (maId, name, quelle) => setForm({ ...form, fahrerMaId: maId || null, fahrerName: name || null, fahrerQuelle: quelle || null, wer: akteur || null });
  return (
    <div className="fp-form" data-anker="fuhrpark-bussgeld-form" style={{ gridColumn: "1 / -1" }}>
      {form.typ === "bussgeld" &&
        <label className="lbl">{tt("Uhrzeit der Tat")} *
          <ZeitFeld className="inp" value={form.uhrzeit || ""} onChange={(e) => setForm({ ...form, uhrzeit: e.target.value })} /></label>}{/* N4 (13.12, app-B BAS) : ZeitFeld — les paquets rolldown des bancs p099 rendent désormais les .css vides (plugin vite-suffixe) */}
      <div className="lbl" style={{ gridColumn: "1 / -1" }} data-testid="bussgeld-fahrer-vorschlag">
        {tt("Fahrer zu dieser Zeit")}:{" "}
        {vorschlag && vorschlag.maId
          ? <><b>{vorschlag.name}</b> <span className="fns">({tt(FAHRER_QUELLE_TEXT[vorschlag.quelle] || vorschlag.quelle)})</span>
            {form.fahrerMaId !== vorschlag.maId && !gesperrt &&
              <button type="button" className="btn-ghost sm" style={{ marginLeft: 8 }} data-anker="fuhrpark-bussgeld-fahrer-bestaetigen"
                onClick={() => setzen(vorschlag.maId, vorschlag.name, vorschlag.quelle)}>{fzI("✓")}{tt("Fahrer bestätigen")}</button>}</>
          : <span className="fns">{tt((vorschlag && vorschlag.hinweis) || "Kein Fahrer zu dieser Zeit gefunden")}</span>}
        {vorschlag && vorschlag.maId && vorschlag.hinweis && <div className="hint">{tt(vorschlag.hinweis)}</div>}
      </div>
      <label className="lbl">{tt("Bestätigter Fahrer")}
        <JosanWahl className="inp" value={form.fahrerMaId || ""} disabled={gesperrt}
          onChange={(e) => { const m = mitarbeiter.find((x) => x.id === e.target.value); setzen(e.target.value, m ? m.name : null, e.target.value ? (vorschlag && vorschlag.maId === e.target.value ? vorschlag.quelle : "manuell") : null); }}>
          <option value="">{tt("— noch nicht bestätigt —")}</option>
          {mitarbeiter.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
        </JosanWahl></label>
    </div>
  );
}

export function BussgeldZeileTeil({ e, fp, toast, akteur = "" }) {
  const art = abzugArtFuerEreignis(e);
  const [betrag, setBetrag] = useState("");
  const [grund, setGrund] = useState("");
  const [busy, setBusy] = useState(false);
  const [entscheidungen, neuLesen] = useLohnEntscheidungen(e && e.abzug);
  if (!art) return null;
  const a = e.abzug || null;
  const realStatus = abzugStatusReal(a, entscheidungen);   // B1 : la décision du Lohn fait foi
  const entscheidung = lohnEntscheidungFuer(a, entscheidungen);
  const offen = realStatus === "vorgeschlagen";
  const gesperrt = offen || realStatus === "bestaetigt";
  const vorgabe = art === "bussgeld" ? (+e.kosten || 0) : null;
  const vorschlagen = async () => {
    const b = betrag === "" && vorgabe != null ? vorgabe : zahl(betrag);
    const f = abzugVorschlagFehler(e, { betrag: b, grund, entscheidungen });
    if (f) { toast && toast(tt(f), "err"); return; }
    const c9 = auditFix1208An();   // C9 (clé fuhrpark:audit_fix_1208) : la confirmation dit aussi le motif et le mois visé
    const ja = await frage({ titel: tt("Lohnabzug vorschlagen?"),
      text: `${e.fahrerName || e.fahrerMaId} · ${euro(b)} · ${tt(ABZUG_ARTEN[art])}` + (c9 && clean(grund) ? ` · ${clean(grund)}` : ""),
      details: tt("Nur ein Vorschlag: die Lohnbuchhaltung entscheidet. Der Mitarbeiter wird sofort informiert und erhält den Beleg.")
        + (c9 ? " " + tt("Lohnmonat") + ": " + String(heuteIso()).slice(0, 7) + " " + tt("(ist er abgeschlossen, der nächste offene)") : ""),
      okLabel: tt("Vorschlagen") });
    if (!ja) return;
    setBusy(true);
    try {
      await fp.abzugVorschlagen({ ereignisId: e.id, betrag: b, grund: clean(grund) || undefined, monat: String(heuteIso()).slice(0, 7), bearbeiter: akteur || null });
      toast && toast(...fzStand(fz4Toast("✓", tt("Lohnabzug vorgeschlagen — die Lohnbuchhaltung entscheidet"))));
      setBetrag(""); setGrund("");
    } catch (err) { toast && toast(tt(err && err.message ? err.message : "Nicht gespeichert"), "err"); }
    setBusy(false);
  };
  const zurueck = async () => {
    const r = await frage({ titel: tt("Vorschlag zurückziehen?"), text: `${a.maName || a.maId} · ${euro(a.betrag)}`,
      eingabe: { label: tt("Grund (Pflicht)"), pflicht: true }, okLabel: tt("Zurückziehen") });
    if (!r || !r.ok) return;
    setBusy(true);
    try { await fp.abzugZurueckziehen({ ereignisId: e.id, grund: String(r.text || "").trim(), bearbeiter: akteur || null });
      toast && toast(tt("Vorschlag zurückgezogen"));
    } catch (err) { toast && toast(tt(err && err.message ? err.message : "Nicht gespeichert"), "err"); neuLesen(); }
    setBusy(false);
  };
  return (
    <div className="kf-lt-akt no-print" style={{ flexWrap: "wrap", gap: 6, marginTop: 6 }} data-anker="fuhrpark-bussgeld-zeile" data-id={e.id}>
      {e.uhrzeit && <span className="kf-chip grau">{fzI("🕑")}{e.uhrzeit}</span>}
      {e.fahrerMaId
        ? <span className="kf-chip blau" data-testid="bussgeld-fahrer">{fzI("👤")}{e.fahrerName || e.fahrerMaId}</span>
        : <span className="kf-chip orange">{fzI("👤")}{tt("Fahrer noch nicht bestätigt")}</span>}
      {offen && <>
        <span className="kf-chip orange" data-testid="bussgeld-abzug-status">{fzI("⏳")}{tt("Lohnabzug vorgeschlagen")} · {euro(a.betrag)} · {tt("Lohnbuchhaltung entscheidet")}</span>
        <button className="linkbtn" disabled={busy} onClick={zurueck}>{fzI("↩")}{tt("Zurückziehen")}</button></>}
      {realStatus === "bestaetigt" && entscheidung &&
        <span className="kf-chip gruen" data-testid="bussgeld-abzug-status">{fzI("✓")}{tt("Vom Lohn abgezogen")} · {euro(a.betrag)} · {tt("Lohn")} {entscheidung.monat || "—"}</span>}
      {realStatus === "abgelehnt" && entscheidung &&
        <span className="kf-chip grau" data-testid="bussgeld-abzug-status">{fzI("✕")}{tt("Lohnabzug abgelehnt")}{entscheidung.abgelehntGrund ? ": " + entscheidung.abgelehntGrund : ""}</span>}
      {!gesperrt && e.fahrerMaId && <>
        <label className="lbl">{tt("Betrag €")}
          <ZahlFeld className="inp w-betrag" min="0" geld placeholder={vorgabe != null ? String(vorgabe) : tt("Betrag €")}
            value={betrag} onChange={(ev) => setBetrag(ev.target.value)} /></label>
        {art === "unfall_selbstbeteiligung" &&
          <label className="lbl">{tt("Grund")}
            <input className="inp" value={grund} placeholder={tt("Selbstbeteiligung laut Police")} onChange={(ev) => setGrund(ev.target.value)} /></label>}
        <button className="btn-ghost sm" disabled={busy} data-anker="fuhrpark-bussgeld-abzug-vorschlagen" onClick={vorschlagen}>
          {fzI("💶")}{tt("Lohnabzug vorschlagen")}</button></>}
      {a && a.status === "zurueckgezogen" && <span className="fns">{fzI("↩")}{tt("Vorschlag zurückgezogen")}: {a.zurueckGrund}</span>}
    </div>
  );
}

// ============================================================
//  AUDIT 08.12.2026 (G14) — CE QUE LE MA A DÉCLARÉ, LU PAR LE FUHRPARK.
//  `schadenMelden` écrit la sorte (Panne / Schaden / Unfall), le moment déclaré,
//  le lieu et le motif d'une déclaration tardive ; la ligne de l'Ereignis n'en
//  montrait que la description. Monté seulement sous la clé
//  fuhrpark:audit_fix_1208 (FuhrparkBereich). Lecture seule.
// ============================================================
const uhrBerlin = (iso) => { try { return new Date(iso).toLocaleTimeString("de-DE", { timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit" }); } catch { return ""; } };

export function SchadenAngabenZeile({ e }) {
  if (!e) return null;
  return (
    <div className="kf-lt-akt" style={{ flexWrap: "wrap", gap: 6, marginTop: 6 }} data-anker="fuhrpark-schaden-angaben" data-id={e.id}>
      {e.schadenArt && <span className="kf-chip orange">{fzI("⚠")}{tt(SCHADEN_ART_WORT[e.schadenArt] || e.schadenArt)}</span>}
      {e.zeitpunkt && <span className="kf-chip grau">{fzI("🕑")}{berlinDatum(e.zeitpunkt)} {uhrBerlin(e.zeitpunkt)}</span>}
      {e.ort && <span className="kf-chip grau">{fzI("📍")}{e.ort}</span>}
      {e.spaetGrund && <span className="fns">{tt("Spät gemeldet")}: {e.spaetGrund}</span>}
    </div>
  );
}
