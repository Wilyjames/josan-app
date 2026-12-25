// ============================================================
//  08.11.2026 · FIX-TANK (inventaire n°8, n°21, n°22, n°46) — LE TANKBELEG DANS UNE FEUILLE PALETTE.
//
//  « Beleg senden » (Tank, tkDet, tkBeleg) ouvrait l'ancien écran MeineAnfragen : emojis 🧾 📷 🔍 ➕, cartes kf-*,
//  liste enfermée dans un défilement interne (.kf-liste, max-height 60vh), champs km-Stand / Betrag rognés à 1440.
//  Ici, la même porte dans la feuille palette (.mx-sheet, celle de tkDet et tkKonto) : icônes au trait, champs pleine
//  largeur, libellés au-dessus (.mx-fld), aucun défilement interne — la feuille défile, comme les autres.
//
//  Le geste ne change pas : `belegEinreichen` tant que le Beleg manque (belegFehlt), `belegErgaenzen` (n°249, le ticket
//  retrouvé plus tard) tant que le Beleg déposé attend la décision. Mêmes arguments que BelegUpload / BelegNachreichen
//  (kraftstoff/components/MeineAnfragen.jsx), même clef d'envoi gardée d'un essai à l'autre. La saisie du MA fait foi ;
//  le montant lu (OCR) n'est qu'un Vorschlag. Banc : src/modules/maB3/__tests__/tank-senden-palette.test.jsx.
// ============================================================
import { useEffect, useRef, useState } from "react";
import { tt } from "../../i18n.js"; import { mitVorbehalt } from "../kraftstoff/offlineVorbehalt.js";   // n°189 (AUS)
import { euro, uid } from "../../lib/format.js";
import { prepFile, saveFile } from "../../lib/files.js";
import ZahlFeld from "../../components/ZahlFeld.jsx";
import { belegDifferenz } from "../kraftstoff/logic.js";
import { belegModus, belegOptionen, belegZahlGrund, unlesbarText } from "./tankBeleg.js";
import { erkenneDateien } from "../kraftstoff/ocr.js";
import { dateienVorbereiten, abgelehntText, einmalig, VORBEREITUNG_TEXT } from "../gemeinsam/dateiVorbereitung.js";   // AUDIT 08.12 (G9, G10)
import { belegAbgelehntHolen, belegLegen, belegErledigt, belegWartenLassen, belegSollWarten, BELEG_BLEIBT_TEXT } from "../kraftstoff/belegAusgang.js";   // MA-3 24.12 (tank:beleg_ausgang_1224, AUS)
import { anfrageTitel } from "../kraftstoff/tankHeld.js"; import { tankFehlerMeldung } from "../kraftstoff/tankFehlerText.js";   // NUIT 21.11 : plus de « Kollision (veraltet): state:fuelreq » au toast

const Ic = ({ d }) => <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>;
const BELEG = "M5 2.5v19l2.5-1.6 2.5 1.6 2-1.6 2 1.6 2.5-1.6 2.5 1.6v-19l-2.5 1.6L14 2.5l-2 1.6-2-1.6-2.5 1.6zM8.5 8.5h7M8.5 12h7M8.5 15.5h4";
const CLIP = "M21 11.5 12.5 20a5.5 5.5 0 0 1-7.8-7.8l8.5-8.5a3.7 3.7 0 0 1 5.2 5.2L9.9 17.4a1.8 1.8 0 0 1-2.6-2.6L15 7.2";
const CHECK = "M5 12.5 10 17.5 19.5 7";
const X = "M18 6 6 18M6 6l12 12";

export default function TankBlattBeleg({ anfrage: a, onEinreichen, onErgaenzen, toast, onClose }) {
  const modus = belegModus(a);
  const nach = modus === "nachreichen";
  const belegOpt = nach ? [] : belegOptionen(a);
  const [fotos, setFotos] = useState([]);
  const [betrag, setBetrag] = useState("");
  const [kmStand, setKmStand] = useState(""); const [ungueltig, setUngueltig] = useState({});   // PARCOURS 003 F2 : ZahlFeld garde la dernière valeur VALIDE ; une saisie refusée ferme l'envoi
  const [trajekt, setTrajekt] = useState("");
  const [served, setServed] = useState(() => new Set(belegOpt.map((o) => o.schichtId)));
  const [ocr, setOcr] = useState(null);
  const [tickets, setTickets] = useState([]);
  const [ungelesen, setUngelesen] = useState([]);
  const [ocrLaeuft, setOcrLaeuft] = useState(false);
  const [busy, setBusy] = useState(false); const [nullFrage, setNullFrage] = useState(false);   // n° 12 tranché : premier Beleg à 0 € → une confirmation nommée
  const ref = useRef(null);
  const ocrLauf = useRef(0);
  const dateiIdsRef = useRef(null);
  const [vorbereitung, setVorbereitung] = useState(0);   // AUDIT 08.12 (G10) : fichiers en préparation — l'envoi attend
  const fotosRef = useRef([]); useEffect(() => { fotosRef.current = fotos; }, [fotos]);   // G9 : la liste à jour, pas celle du rendu où le choix a commencé
  const sperre = useRef(einmalig());   // G10 : un seul envoi à la fois, même sur double appui
  useEffect(() => {   // MA-3 24.12 : refusé au moment de partir tout seul → la photo et la saisie sont encore là
    if (!a.belegAbgewiesen || !a.transaktion) return; let da = true;
    belegAbgelehntHolen(a.transaktion.id).then((p) => { if (!da || !p || !p.args || fotosRef.current.length) return;
      fotosRef.current = p.fotos || []; setFotos(p.fotos || []); setBetrag(p.args.belegBetrag == null ? "" : String(p.args.belegBetrag).replace(".", ",")); setKmStand(p.args.kmStand || ""); setTrajekt(p.args.trajektReal || "");
      setOcr(p.args.ocrBetrag == null ? null : p.args.ocrBetrag); setTickets(p.args.ocrTickets || []); setUngelesen(p.args.ocrNichtGelesen || []); });
    return () => { da = false; };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const dateiIds = (anzahl) => {   // gardés d'un essai à l'autre : un double clic ou un essai rejoué rend le même envoi
    const g = dateiIdsRef.current;
    if (g && g.length === anzahl) return g;
    const neu = Array.from({ length: anzahl }, () => uid());
    dateiIdsRef.current = neu;
    return neu;
  };
  const lesen = (liste) => {
    setOcr(null); setTickets([]); setUngelesen([]);
    if (!liste.length) { setOcrLaeuft(false); return; }
    setOcrLaeuft(true);
    const n = ++ocrLauf.current;
    erkenneDateien(liste).then((r) => {
      if (n !== ocrLauf.current) return;
      setOcr(r.summe); setTickets(r.tickets || []); setUngelesen(r.nichtGelesen || []); setOcrLaeuft(false);
    }).catch(() => { if (n === ocrLauf.current) setOcrLaeuft(false); });
  };
  const fotoWaehlen = async (ev) => {
    const files = [...(ev.target.files || [])];
    ev.target.value = "";
    if (!files.length) return;
    // AUDIT 08.12 (G9) : chaque fichier se prépare seul — un refus ne fait plus tomber les autres, et il se dit.
    setVorbereitung((n) => n + 1);
    try {
      const { ok, abgelehnt } = await dateienVorbereiten(files, (f) => prepFile(f, 1600));
      if (ok.length) {
        const alle = [...fotosRef.current, ...ok];
        fotosRef.current = alle; dateiIdsRef.current = null;
        setFotos(alle); lesen(alle);
      }
      if (abgelehnt.length) toast && toast(abgelehntText(abgelehnt, tt), "err");
    } finally { setVorbereitung((n) => Math.max(0, n - 1)); }
  };
  const entfernen = (i) => { const rest = fotosRef.current.filter((_, j) => j !== i); fotosRef.current = rest; dateiIdsRef.current = null; setFotos(rest); lesen(rest); };

  const fehltFoto = !fotos.length;   // Audit 10.11.2026 (tank-fuhrpark M1) : le premier dépôt aussi exige la pièce (avant : seulement « Nachreichen »)
  const fehltBetrag = !String(betrag).trim();
  const grund = vorbereitung > 0 ? tt(VORBEREITUNG_TEXT) : fehltFoto ? tt("Zuerst den Beleg anhängen") : fehltBetrag ? tt("Zuerst den Betrag eintragen") : belegZahlGrund(ungueltig) ? tt(belegZahlGrund(ungueltig)) : "";

  const senden = async () => {
    if (grund) { toast && toast(grund, "warn"); return; }
    const b = parseFloat(String(betrag).replace(",", "."));
    if (!(b >= 0)) { toast && toast(tt("Betrag angeben"), "warn"); return; } if (!nach && b === 0 && !nullFrage) { setNullFrage(true); return; }
    if (!sperre.current.nehmen()) return;   // AUDIT 08.12 (G10) : le second appui ne renvoie pas
    setBusy(true);
    let quittiert = false, gelegt = null;
    const fertig = (r) => {
      if (quittiert) return;
      quittiert = true; if (gelegt) belegErledigt(gelegt);
      dateiIdsRef.current = null;
      if (nach) {
        const korr = r && r.korrektur;
        toast && toast(mitVorbehalt(korr ? `${tt("Beleg nachgereicht — danke!")} · ${tt("Konto")} ${korr > 0 ? "+" : ""}${euro(korr)}` : tt("Beleg nachgereicht — danke!")));
      } else {
        const frei = a.betragFreigegeben != null ? +a.betragFreigegeben : (a.transaktion && a.transaktion.betrag);
        const diff = r && r.differenz != null ? r.differenz : belegDifferenz(b, frei);
        toast && toast(mitVorbehalt(diff < 0 ? `${tt("Beleg gesendet")} — ${tt("Differenz")} ${euro(diff)} ${tt("wird deinem Konto belastet")}` : tt("Beleg gesendet — danke!")));
      }
      setBusy(false);
      onClose && onClose();
    };
    try {
      const ids = dateiIds(fotos.length);
      const gemeinsam = { transaktionId: a.transaktion.id, dateiId: ids[0] || null, dateiIds: ids.slice(1), belegBetrag: b, ocrBetrag: ocr, ocrTickets: tickets, ocrNichtGelesen: ungelesen };
      const args = nach ? { ...gemeinsam, clientRequestId: "ks-ergaenzen:" + ids.join("+") }
        : { ...gemeinsam, baustellen: belegOpt.filter((o) => served.has(o.schichtId)), trajektReal: trajekt, kmStand, clientRequestId: ids[0] ? "beleg-" + ids[0] : null };
      if (await belegLegen({ schluessel: args.clientRequestId, art: nach ? "nach" : "neu", maId: a.maId, args, fotos })) gelegt = args.clientRequestId;   // gardé AVANT le premier essai
      for (let i = 0; i < fotos.length; i++) await saveFile(ids[i], fotos[i]);
      const r = nach ? await onErgaenzen(args) : await onEinreichen(args, { geschrieben: fertig });
      fertig(r);
    } catch (err) { if (quittiert) console.warn("[kraftstoff] nach dem Beleg", err); else if (gelegt && belegSollWarten(err)) { belegWartenLassen(gelegt); toast && toast(tt(BELEG_BLEIBT_TEXT)); onClose && onClose(); } else { if (gelegt) belegErledigt(gelegt); toast && toast(...tankFehlerMeldung(err)); } }
    sperre.current.geben();
    if (!quittiert) setBusy(false);
  };

  return (
    <>
      <div className="mx-sh-h">
        <span className="mx-tic" style={{ "--c": "var(--st-warn)", "--c-s": "var(--st-warn-fl)" }}><Ic d={BELEG} /></span>
        <span>
          <b>{nach ? tt("Beleg nachreichen") : tt("Tankbeleg senden")}</b>
          <small>{(a.nummer ? a.nummer + " · " : "") + anfrageTitel(a)}</small>
        </span>
        <button className="mx-x mxb3-x" data-a="close" aria-label="Schließen" onClick={onClose}><Ic d={X} /></button>
      </div>
      <div className="mx-sh-b" data-beleg-modus={modus || "keiner"}>
        {!modus ? <p className="mx-nk-h">{tt("Zu dieser Anfrage ist kein Beleg offen.")}</p> : <>
          <p className="mx-nk-h">{nach ? tt("Weiteres Ticket später gefunden? Trage 0 € ein, wenn es nur ein weiteres Foto desselben Tickets ist.")
            : tt("Foto oder PDF des Tankbelegs und der Betrag. Der Beleg geht in Team zu dieser Anfrage.")}</p>
          <label className={"mx-file" + (fotos.length ? " ok" : "")} style={{ cursor: "pointer" }}>
            <Ic d={fotos.length ? CHECK : CLIP} />
            <span className="mx-tx">
              <b>{fotos.length ? fotos.length + " " + (fotos.length > 1 ? tt("Dateien angehängt") : tt("Datei angehängt")) : tt("Beleg oder PDF hinzufügen")}</b>
              <small>{fotos.length ? tt("weiteren Beleg hinzufügen") : tt("Foto oder PDF, auch mehrere")}</small>
            </span>
            <input ref={ref} type="file" accept="image/*,application/pdf" multiple hidden data-a="belegFoto" onChange={fotoWaehlen} />
          </label>
          {fotos.length > 0 && <div className="mx-nk-sum" style={{ flexShrink: 0 }}>
            {fotos.map((f, i) => (
              <div key={i + "|" + f.name} className="mxb3-datei">
                <b>{f.name}</b>
                <button type="button" className="mx-lnk r" onClick={() => entfernen(i)}>{tt("entfernen")}</button>
              </div>))}
          </div>}
          {belegOpt.length > 0 && <>
            <div className="mx-nk-g sm">{tt("Für welche Baustelle(n) war diese Tankfüllung?")}</div>
            <div className="mx-nk-bes">
              {belegOpt.map((o) => (
                <button type="button" key={o.schichtId} className={served.has(o.schichtId) ? "mx-on" : ""} aria-pressed={served.has(o.schichtId)}
                  onClick={() => setServed((s) => { const n = new Set(s); if (n.has(o.schichtId)) n.delete(o.schichtId); else n.add(o.schichtId); return n; })}>
                  {o.baustelle}
                </button>))}
            </div>
            <label className="mx-fld">{tt("Fahrtstrecke / Bemerkung (optional)")}
              <input value={trajekt} onChange={(e) => setTrajekt(e.target.value)} placeholder={tt("z. B. über Lager Nord")} /></label>
          </>}
          {!nach && <label className="mx-fld">{tt("km-Stand (Tacho)")}
            <ZahlFeld nachkomma={0} value={kmStand} placeholder={tt("z. B. 84 210")} onChange={(e) => setKmStand(e.target.value)} onGueltig={(ok) => setUngueltig((u) => ({ ...u, km: !ok }))} onBlur={() => setUngueltig((u) => ({ ...u, km: false }))} /></label>}
          <label className="mx-fld">{nach ? tt("Betrag des Nachtrags €") : tt("Betrag €")}
            <ZahlFeld min="0" geld value={betrag} placeholder="0,00" onChange={(e) => { setBetrag(e.target.value); setNullFrage(false); }} onGueltig={(ok) => setUngueltig((u) => ({ ...u, betrag: !ok }))} onBlur={() => setUngueltig((u) => ({ ...u, betrag: false }))} /></label>
          {nullFrage && <div className="mx-sd-warn sm" role="alert" data-a="nullFrage"><span>{tt("Wirklich 0 € ? Der ganze Betrag wird deinem Konto belastet.")}</span></div>}{ocrLaeuft && <p className="mx-nk-h" data-ocr="laeuft">{tt("Beleg wird gelesen …")}</p>}
          {!ocrLaeuft && ocr != null && <p className="mx-nk-h" data-ocr="erkannt">{tt("Erkannt:")} <b>{euro(ocr)}</b>{tickets.length > 1 ? ` (${tickets.length} ${tt("Tickets")})` : ""} — {tt("nur ein Vorschlag, deine Eingabe zählt.")}</p>}
          {!ocrLaeuft && unlesbarText(ungelesen.length, fotos.length, fehltBetrag) && <div className="mx-sd-warn sm"><Ic d="M12 3 2 21h20zM12 10v5M12 18h.01" /><span>{tt(unlesbarText(ungelesen.length, fotos.length, fehltBetrag))}</span></div>}
          {!ocrLaeuft && tickets.length > 0 && <div className="mx-nk-sum" style={{ flexShrink: 0 }}>
            {tickets.map((t, i) => (
              <div key={i}>
                <small>{t.datei}{t.seite ? ` · S.${t.seite}` : ""}</small>
                <b>{[t.betrag != null && euro(t.betrag), t.datum, t.station].filter(Boolean).join(" · ") || tt("nichts erkannt")}</b>
                {(t.unsicher || []).length > 0 && <span>{tt("unsicher — bitte manuell prüfen")}: {t.unsicher.join(", ")}</span>}
              </div>))}
          </div>}
        </>}
      </div>
      <div className="mx-sh-f">
        <button type="button" className="mx-btn line" onClick={onClose}>{tt("Abbrechen")}</button>
        {modus && <button type="button" className="mx-btn gold" data-a="belegSenden" disabled={busy || !!grund} title={grund || undefined} onClick={senden}>
          <Ic d={BELEG} />
          {busy ? (nach ? tt("Wird nachgereicht …") : tt("Wird gesendet …")) : vorbereitung > 0 ? tt(VORBEREITUNG_TEXT) : (nach ? tt("Nachreichen") : nullFrage ? tt("Ja, 0 € senden") : tt("Beleg senden"))}
        </button>}
      </div>
    </>
  );
}
