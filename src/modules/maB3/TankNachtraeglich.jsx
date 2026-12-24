// ============================================================
//  T04 (12.11.2026, M1.ba-12) — LES GESTES NEUFS DU MITARBEITER DANS « TANK », derrière
//  read_from["kraftstoff:ma_nachtraeglich"] = "ein" (STANDARD AUS : TankMa ne monte rien de ce fichier).
//  · TankBlattNotfall : « Ohne Anfrage getankt » — Notfall-Tankung (Beleg + Betrag + Liter + Grund, tous Pflicht).
//  · TankMaAktionen   : une seconde rangée de pied (.mx-sh-f) sous la feuille tkDet (TankBlattDetail.jsx est généré et ne
//    s'édite pas ; sa fente `akte` est tenue mot pour mot par tank-beleg-akte.test.jsx) —
//    « Korrigieren » / « Zurückziehen » tant que la demande n'est pas traitée, « Beleg verloren » quand le Beleg manque.
//  Règles et motifs : src/modules/kraftstoff/maNachtraeglich.js. Banc : src/modules/maB3/__tests__/t04-tank-nachtraeglich.test.jsx.
// ============================================================
import { useRef, useState } from "react";
import { tt } from "../../i18n.js";
import DatumFeld from "../../components/DatumFeld.jsx"; import { auditFix1208An } from "../fuhrpark/auditFix1208.js";   // AUDIT 08.12 (a) : clé fuhrpark:audit_fix_1208
import { euro, uid } from "../../lib/format.js";
import { prepFile, saveFile } from "../../lib/files.js";
import { frage } from "../../lib/frage.js"; import { schalterAn } from "../../lib/schalterKarte.js";
import { belegLegen, belegErledigt, belegSollWarten, belegWartenLassen, ANFRAGE_BLEIBT_TEXT } from "../kraftstoff/belegAusgang.js"; import { notfallEinreichen, notfallAnfrage, notfallFehler, notfallMotivFehler, offenFuerMa, belegVerlustMeldbar, maNachtraeglichRepository } from "../kraftstoff/maNachtraeglich.js";
import JosanWahl from "../gemeinsam/JosanWahl.jsx"; import { wortOderWartet } from "../../lib/ehrlicheRueckmeldung.js";   // MA-TELEFON 24.12 : « Gesendet » n'est vrai que parti
import { dateienVorbereiten, abgelehntText, einmalig, VORBEREITUNG_TEXT } from "../gemeinsam/dateiVorbereitung.js";   // AUDIT 08.12 (G9)
import { FAHRT_MOTIVE } from "../kraftstoff/verbrauchSchaetzung.js"; import { tankFehlerMeldung } from "../kraftstoff/tankFehlerText.js"; import { mitVorbehalt } from "../kraftstoff/offlineVorbehalt.js";   // NUIT 21.11 : plus de « Kollision (veraltet): state:fuelreq » au toast · n°189 (AUS) : mitVorbehalt

const Ic = ({ d }) => <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>;
const CLIP = "M21 11.5 12.5 20a5.5 5.5 0 0 1-7.8-7.8l8.5-8.5a3.7 3.7 0 0 1 5.2 5.2L9.9 17.4a1.8 1.8 0 0 1-2.6-2.6L15 7.2";
const CHECK = "M5 12.5 10 17.5 19.5 7";
const X = "M18 6 6 18M6 6l12 12";
const TANK = "M4 21V5a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v16M3 21h13M15 9h2a2 2 0 0 1 2 2v5.5a1.5 1.5 0 0 0 3 0V8l-3-3M7 7h5";

export function TankBlattNotfall({ me, name, toast, onClose, onFertig, einreichen = notfallEinreichen }) {
  const [fotos, setFotos] = useState([]);
  const [betrag, setBetrag] = useState("");
  const [liter, setLiter] = useState("");
  const [grund, setGrund] = useState("");
  const [motiv, setMotiv] = useState("");   // HF7 v2 (17.11) : la liste des motifs de la demande ordinaire, choix obligatoire
  const [getanktAm, setGetanktAm] = useState("");
  const [busy, setBusy] = useState(false);
  const idsRef = useRef(null);
  const ids = () => { if (!idsRef.current || idsRef.current.length !== fotos.length) idsRef.current = fotos.map(() => uid()); return idsRef.current; };
  const [vorbereitung, setVorbereitung] = useState(0);   // AUDIT 08.12 (G9) : l'envoi attend la préparation
  const sperre = useRef(einmalig());
  const waehlen = async (ev) => {
    const files = [...(ev.target.files || [])]; ev.target.value = "";
    if (!files.length) return; setVorbereitung((n) => n + 1);   // AUDIT 08.12 (G9) : chaque fichier seul — un refus ne fait plus tomber les autres, il se nomme ; l'envoi attend la préparation
    try { const { ok, abgelehnt } = await dateienVorbereiten(files, (f) => prepFile(f, 1600)); if (ok.length) { idsRef.current = null; setFotos((alt) => [...alt, ...ok]); } if (abgelehnt.length) throw new Error(abgelehntText(abgelehnt, tt)); }
    catch (err) { toast && toast(err.message, "err"); } finally { setVorbereitung((n) => Math.max(0, n - 1)); }
  };
  const fehler = notfallFehler({ dateiIds: fotos.map((_, i) => "f" + i), betrag, liter, grund }) || notfallMotivFehler(motiv);
  const senden = async () => {
    if (fehler) { toast && toast(tt(fehler), "warn"); return; } if (vorbereitung > 0) { toast && toast(tt(VORBEREITUNG_TEXT), "warn"); return; }   // G9
    if (!sperre.current.nehmen()) return;   // AUDIT 08.12 (G9) : double appui
    setBusy(true); let gelegt = null, wartet = false;
    try {
      const d = ids(), schluessel = "ks-notfall:" + d[0];
      try {
        if (await belegLegen({ schluessel, art: "anfrage", maId: me && me.id, args: notfallAnfrage({ maId: me && me.id, name: (me && me.name) || name || "", betrag, liter, grund, motiv, getanktAm, dateiIds: d, clientRequestId: schluessel }), fotos })) gelegt = schluessel;   // MA-1 24.12 : gardé AVANT le premier essai, comme le Tankbeleg
        for (let i = 0; i < fotos.length; i++) await saveFile(d[i], fotos[i]);
        await einreichen({ maId: me && me.id, name: (me && me.name) || name || "", betrag, liter, grund, motiv, getanktAm, dateiIds: d, clientRequestId: "ks-notfall:" + d[0] });
        if (gelegt) belegErledigt(gelegt);
      } catch (fehlschlag) {
        if (!gelegt || !belegSollWarten(fehlschlag)) { if (gelegt) belegErledigt(gelegt); throw fehlschlag; }
        belegWartenLassen(gelegt); wartet = true;
      }
      toast && toast(tt(wartet ? ANFRAGE_BLEIBT_TEXT : wortOderWartet("Gesendet — der Kraftstoff-Manager prüft die Tankung.", "state:fuelreq")));
      idsRef.current = null;
      if (!wartet) onFertig && onFertig();
      onClose && onClose();
    } catch (err) { toast && toast(...tankFehlerMeldung(err, { uebersetzt: true })); }
    sperre.current.geben();
    setBusy(false);
  };
  return (
    <>
      <div className="mx-sh-h">
        <span className="mx-tic" style={{ "--c": "var(--st-warn)", "--c-s": "var(--st-warn-fl)" }}><Ic d={TANK} /></span>
        <span>
          <b>{tt("Notfall-Tankung")}</b>
          <small>{tt("Schon getankt, ohne Anfrage? Der Kraftstoff-Manager prüft nachträglich.")}</small>
        </span>
        <button className="mx-x mxb3-x" data-a="close" aria-label="Schließen" onClick={onClose}><Ic d={X} /></button>
      </div>
      <div className="mx-sh-b" data-t04="notfall">
        <label className={"mx-file" + (fotos.length ? " ok" : "")} style={{ cursor: "pointer" }}>
          <Ic d={fotos.length ? CHECK : CLIP} />
          <span className="mx-tx">
            <b>{fotos.length ? fotos.length + " " + (fotos.length > 1 ? tt("Dateien angehängt") : tt("Datei angehängt")) : tt("Tankbeleg anhängen")}</b>
            <small>{tt("Foto oder PDF, Pflicht")}</small>
          </span>
          <input type="file" accept="image/*,application/pdf" multiple hidden onChange={waehlen} data-t04="datei" />
        </label>
        <label className="mx-fld">{tt("Betrag €")}<input inputMode="decimal" value={betrag} onChange={(e) => setBetrag(e.target.value)} data-t04="betrag" /></label>
        <label className="mx-fld">{tt("Liter")}<input inputMode="decimal" value={liter} onChange={(e) => setLiter(e.target.value)} data-t04="liter" /></label>
        <label className="mx-fld">{tt("Getankt am")}<DatumFeld className={auditFix1208An() ? "fp1208-datum" : undefined} value={getanktAm} onChange={(e) => setGetanktAm(e.target.value)} data-t04="datum" /></label>
        <label className="mx-fld">{tt("Grund der Fahrt (Pflicht)")}
          <JosanWahl className="mx-inp2" value={motiv} data-t04="motiv" aria-label={tt("Grund der Fahrt (Pflicht)")} platzhalter={tt("Bitte wählen")} onChange={(e) => setMotiv(e.target.value)}>
            <option value="">{tt("Bitte wählen")}</option>
            {FAHRT_MOTIVE.map((m) => <option key={m.id} value={m.id}>{tt(m.wort)}</option>)}
          </JosanWahl></label>
        <label className="mx-fld">{tt("Was ist passiert? (Pflicht)")}<textarea rows={3} value={grund} onChange={(e) => setGrund(e.target.value)} data-t04="grund" /></label>
        {fehler && <p className="mx-nk-h" data-t04="fehlt">{tt(fehler)}</p>}{vorbereitung > 0 && <p className="mx-nk-h" data-t04="vorbereitung">{tt(VORBEREITUNG_TEXT)}</p>}
      </div>
      <div className="mx-sh-f">
        <button type="button" className="mx-btn line" onClick={onClose}>{tt("Abbrechen")}</button>
        <button type="button" className="mx-btn gold" data-a="tkNotfallSenden" disabled={busy || !!fehler} title={busy ? tt("Wird gerade gesendet") : fehler ? tt(fehler) : undefined} onClick={senden} {...(vorbereitung > 0 && !busy ? { disabled: true, title: tt(VORBEREITUNG_TEXT) } : {})}>{busy ? tt("Wird gesendet …") : vorbereitung > 0 ? tt(VORBEREITUNG_TEXT) : tt("Senden")}</button>
      </div>
    </>
  );
}

export function TankMaAktionen({ anfrage: a, me, toast, onFertig, repo = maNachtraeglichRepository }) {
  const [busy, setBusy] = useState(false); const [warnung, setWarnung] = useState(false); const [verstanden, setVerstanden] = useState(false);
  const maId = me && me.id;
  const tun = async (fn, ok, verlust = false) => {
    if (busy) return; setBusy(true);
    try { await fn(); toast && toast(mitVorbehalt(tt(ok))); onFertig && onFertig(); }
    catch (err) { toast && toast(...tankFehlerMeldung(err, { gehaltenMoeglich: verlust })); }
    setBusy(false);
  };
  const korrigieren = async () => {
    const d = await frage({ titel: tt("Betrag korrigieren"), text: tt("Neuer Betrag in € (leer lassen: unverändert). Für Schicht, Fahrzeug oder Strecke: zurückziehen und neu anfragen."),
      eingabe: { label: tt("Betrag €"), platzhalter: a.betragVorschlag != null ? euro(a.betragVorschlag) : "" }, okLabel: tt("Speichern") });
    if (!d || !d.ok) return;
    const t = String(d.text || "").trim();
    if (!t) return;
    await tun(() => repo.anfrageKorrigieren({ anfrageId: a.id, maId, betragVorschlag: t,
      ...(a.nachtraeglich ? { nachtraeglich: { betrag: t } } : {}) }), "Anfrage korrigiert");
  };
  const zurueckziehen = async () => {
    const d = await frage({ titel: tt("Anfrage zurückziehen?"), text: tt("Sie bleibt in der Liste als « zurückgezogen »."), gefahr: true,
      eingabe: { label: tt("Grund") }, okLabel: tt("Zurückziehen") });
    if (!d || !d.ok) return;
    await tun(() => repo.anfrageZurueckziehen({ anfrageId: a.id, maId, grund: d.text }), "Anfrage zurückgezogen");
  };
  const verloren = async (gewarnt = false) => { if (gewarnt !== true && belegVerlustWarnungAn()) { setVerstanden(false); setWarnung(true); return; } setWarnung(false); setVerstanden(false);
    const d = await frage({ titel: tt("Beleg verloren?"), text: tt("Der Kraftstoff-Manager entscheidet. Bis dahin bleibt der Beleg offen."),
      eingabe: { label: tt("Was ist passiert? (Pflicht)"), pflicht: true, mehrzeilig: true }, okLabel: tt("Melden") });
    if (!d || !d.ok) return;
    await tun(() => repo.belegVerlustMelden({ anfrageId: a.id, maId, grund: d.text }), "Gemeldet — der Kraftstoff-Manager entscheidet", true);
  };
  const offen = offenFuerMa(a);
  const meldbar = belegVerlustMeldbar(a);
  if (!offen && !meldbar && !a.belegVerlustGemeldet && !a.zurueckgezogen) return null;
  return (
    <div className="mx-sh-f" data-t04="aktionen" style={{ flexWrap: "wrap" }}>
      {a.zurueckgezogen && <p className="mx-nk-h" data-t04="zurueckgezogen">{tt("Von dir zurückgezogen")}{a.zurueckgezogen.grund ? " — " + a.zurueckgezogen.grund : ""}</p>}
      {a.belegVerlustGemeldet && !a.belegVerlust && <p className="mx-nk-h" data-t04="verlust-gemeldet">{tt("Beleg verloren gemeldet — der Kraftstoff-Manager entscheidet.")}</p>}
      {offen && <button type="button" className="mx-btn line" data-a="tkKorrigieren" disabled={busy} onClick={korrigieren}>{tt("Betrag korrigieren")}</button>}
      {offen && <button type="button" className="mx-btn line" data-a="tkZurueckziehen" disabled={busy} onClick={zurueckziehen}>{tt("Zurückziehen")}</button>}
      {meldbar && <button type="button" className="mx-btn line" data-a="tkBelegVerloren" disabled={busy} onClick={() => verloren()}>{tt("Beleg verloren")}</button>}{meldbar && warnung && <BelegVerlustWarnung busy={busy} verstanden={verstanden} onVerstanden={setVerstanden} onMelden={() => verloren(true)} onAbbrechen={() => setWarnung(false)} />}
    </div>
  );
}

// NUIT 21.11.2026 (M8.fuhrpark, n°190 — DÉCIDÉ propriétaire, TEXTE FIGÉ M3) — avant « Beleg verloren », l'avertissement de la
// retenue sur salaire. Clé neuve AUS par défaut : read_from["kraftstoff:beleg_verlust_warnung_1121"] === "an" seulement ;
// éteinte = l'écran d'hier. Aucune écriture lohn nouvelle (le Lohnabzug existant reste le seul chemin), aucun montant.
// Fiche : docs/schalter/kraftstoff-beleg-verlust-warnung-1121.md. Banc : src/__tests__/m8-nuit-1121/beleg-verlust-warnung.test.jsx.
export const BELEG_VERLUST_WARNUNG_SCHALTER = "kraftstoff:beleg_verlust_warnung_1121";
export function belegVerlustWarnungAn() {
  try { return schalterAn(BELEG_VERLUST_WARNUNG_SCHALTER) === true; } catch { return false; }
}
export const BELEG_VERLUST_WARNUNG_TEXT = Object.freeze({
  titel: "Achtung: Abzug vom Lohn",
  text: "Wenn du den Beleg als verloren meldest, wird der Betrag von deinem Lohn abgezogen. Das ist die Regel.",
  haken: "Ich habe verstanden, dass der Betrag von meinem Lohn abgezogen wird.",
  melden: "Beleg als verloren melden",
  abbrechen: "Abbrechen",
  gesperrt: "Bitte zuerst ankreuzen, dass du die Regel verstanden hast.",
});
export function BelegVerlustWarnung({ busy, verstanden = false, onVerstanden, onMelden, onAbbrechen }) {
  const T = BELEG_VERLUST_WARNUNG_TEXT;
  return (
    <div role="alertdialog" aria-labelledby="tkVerlustWarnungTitel" data-t04="verlust-warnung" style={{ flexBasis: "100%" }}>
      <p className="mx-nk-h" id="tkVerlustWarnungTitel"><strong>{tt(T.titel)}</strong></p>
      <p>{tt(T.text)}</p>
      <label data-t04="verlust-haken" className="mx-tk-verlust-haken">
        <input type="checkbox" data-a="tkVerlustVerstanden" checked={!!verstanden} onChange={(e) => onVerstanden && onVerstanden(!!(e && e.target && e.target.checked))} />
        <span>{tt(T.haken)}</span>
      </label>
      <button type="button" className="mx-btn line" data-a="tkVerlustAbbrechen" onClick={() => onAbbrechen && onAbbrechen()}>{tt(T.abbrechen)}</button>
      <button type="button" className="mx-btn" data-a="tkVerlustMelden" disabled={!verstanden || !!busy} title={!verstanden && !busy ? tt(T.gesperrt) : ""} onClick={() => { if (verstanden && onMelden) onMelden(); }}>{tt(T.melden)}</button>
    </div>
  );
}
