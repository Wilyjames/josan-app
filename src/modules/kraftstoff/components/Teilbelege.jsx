// ============================================================
//  M9 (01.12.2026) — HOTFIX « kraftstoff-mehrere-belege » : les TEILBELEGE d'une Tankanfrage, à l'écran.
//  Clé read_from["kraftstoff:mehrere_belege_1201"] (AUS : ces composants ne sont montés que sur un Beleg qui PORTE
//  des Teile — sous AUS, aucun Beleg n'en porte : l'écran d'aujourd'hui à l'octet).
//   · TeilbelegeMa   — côté Mitarbeiter (MeineAnfragen) : la liste des tickets et leur statut, « Offen: x € von y € »
//                       (ou « überschritten um x € »), le bouton « Weiteren Tankbeleg hochladen » tant que l'Anfrage
//                       n'est pas abgeschlossen, l'avertissement « übersteigt den freigegebenen Betrag ».
//   · TeilbelegePruefung — côté Kraftstoff-Manager (LeitstandBelege) : chaque Teil avec ses pièces, son montant, le
//                       Vorschlag OCR, l'avertissement ; « Prüfen » / « Ablehnen » par Teil ; « Beleg abschließen ».
//  Classes existantes de la maison seulement (aucune feuille neuve) ; aucun uuid affiché ; aucune <select> native.
//  Logique : ../mehrereBelege.js ; portes : repository.js (fin de fichier).
// ============================================================
import { Children, useEffect, useRef, useState } from "react";
import { tt } from "../../../i18n.js";
import { euro, tsLabel, uid } from "../../../lib/format.js";
import { prepFile, saveFile } from "../../../lib/files.js";
import { erkenneDateien } from "../ocr.js";
import { darfSchreiben } from "../../../lib/roles.js";
import ZahlFeld from "../../../components/ZahlFeld.jsx";
import DateiLink from "./DateiLink.jsx"; import { ZuschnittKnopf } from "./BelegZuschnitt.jsx"; import { belegZuschnittAn, pruefStandLesen, pruefStandMerken } from "../belegZuschnitt.js";   // A4 24.12 : ✂ aussi sur chaque Tankbeleg d'un Beleg à Teile
import { tankFehlerMeldung } from "../tankFehlerText.js";
import { dateienVorbereiten, abgelehntText, einmalig, VORBEREITUNG_TEXT } from "../../gemeinsam/dateiVorbereitung.js";   // AUDIT 08.12 (G9–G11)
import { auditFix1208An } from "../../fuhrpark/auditFix1208.js"; import { frage } from "../../../lib/frage.js";   // AUDIT 08.12 (C7, clé fuhrpark:audit_fix_1208)
import { ABLEHNUNG_GRUENDE, KOMMENTAR_MIN, ablehnungFehler } from "../belegAblehnen.js";
import { hatTeile, offenBetrag, freigegebenVon, summeGeprueft, teilWartet, abschliessbar, mehrereBelegeAn, UEBERZOGEN_TEXT } from "../mehrereBelege.js";
import { BelegAblehnenKnopf } from "./BelegAblehnen.jsx";
import { BelegTeilannahmeKnopf } from "./BelegTeilannahme.jsx";

const STATUS_TEXT = { eingereicht: "wird geprüft", geprueft: "geprüft", abgelehnt: "abgelehnt" };
const STATUS_FARBE = { eingereicht: "orange", geprueft: "gruen", abgelehnt: "rot" };

/** « Offen: x € von y € » — ou « überschritten um x € » (rot). */
export function OffenZeile({ beleg }) {
  if (!hatTeile(beleg)) return null;
  const o = offenBetrag(beleg);
  return o < 0
    ? <span className="kf-bew-b neg" data-anker="kraftstoff.teilbelege-offen" data-offen={o}>{tt("überschritten um")} {euro(-o)}</span>
    : <span data-anker="kraftstoff.teilbelege-offen" data-offen={o}>{tt("Offen")}: <b>{euro(o)}</b> {tt("von")} {euro(freigegebenVon(beleg))}</span>;
}

/** Une ligne de ticket (les deux écrans) : n°, montant saisi, statut, montant geprüft ou motif du refus, avertissement.
 *  M9 (02.12) css-hotfix P2a : la ligne est une rangée flex qui passe à la ligne (gap) ; chaque morceau (statut, 📎, OCR,
 *  date) est insécable ; le « · » vit HORS de la pastille .kf-ocr (il était dans son texte, donc peint dans la pilule) ;
 *  l'avertissement « übersteigt … », le refus et les gestes du manager prennent chacun leur ligne entière. */
const NW = { whiteSpace: "nowrap" };
const GANZ = { flex: "1 1 100%", minWidth: 0 };
/** `onGesehen` (le manager) : ouvrir la pièce ici compte pour la décision, et ✂ est à côté (kraftstoff:beleg_zuschneiden_1208). */
function TeilZeile({ t, i, children = null, oeffnen = null, onGesehen = null, darf = false, toast = null }) {
  const gesten = Children.toArray(children);
  return (
    <div className="kf-belegok" data-anker="kraftstoff.teilbeleg" data-status={t.status} style={{ marginTop: 4, display: "flex", flexWrap: "wrap", alignItems: "center", gap: "4px 8px" }}>
      <span style={NW}>🧾 {tt("Tankbeleg")} {i + 1}: <b>{euro(t.betrag)}</b></span>
      <span className={"kf-chip " + (STATUS_FARBE[t.status] || "grau")} data-status={t.status} style={NW}>{tt(STATUS_TEXT[t.status] || t.status)}</span>
      {t.status === "geprueft" && t.betragGeprueft != null && <span style={NW}>· {tt("geprüfter Betrag")} {euro(t.betragGeprueft)}</span>}
      {(t.dateien || []).map((id, k) => (oeffnen
        ? <button key={id} className="linkbtn" style={{ marginLeft: 6, ...NW }} onClick={() => oeffnen(id, tt("Beleg") + " " + (i + 1) + "." + (k + 1))}>📎 {k + 1}</button>
        : <span key={id} style={{ marginLeft: 6 }}><DateiLink dateiId={id} name={`${tt("Beleg")} ${i + 1}.${k + 1}`} onOpened={onGesehen ? () => onGesehen(id) : undefined} />
          {onGesehen && belegZuschnittAn() && <ZuschnittKnopf dateiId={id} nummer={`${i + 1}.${k + 1}`} darf={darf} toast={toast} onGesehen={onGesehen} />}</span>))}
      {t.ocrBetrag != null && <span style={NW}>· <span className="kf-ocr">🔍 {tt("Erkannt:")} {euro(t.ocrBetrag)}</span></span>}
      <span className="fns" style={NW}>· {tsLabel(t.createdAt)}</span>
      {t.ueberzogen && <span className="kf-ocr warn" data-anker="kraftstoff.teilbeleg-ueberzogen" style={{ ...GANZ, display: "block" }}>⚠️ {tt(UEBERZOGEN_TEXT)}</span>}
      {t.status === "abgelehnt" && t.ablehnung &&
        <div className="kf-abl" style={GANZ}>✕ {tt(t.ablehnung.grund)}{t.ablehnung.kommentar ? <> — „{t.ablehnung.kommentar}“</> : null}</div>}
      {gesten.length > 0 && <div style={GANZ}>{gesten}</div>}
    </div>);
}

/** Le formulaire « Weiteren Tankbeleg hochladen » (photo/PDF + montant ; l'OCR n'est qu'un Vorschlag). */
export function TeilUpload({ anfrage, onTeilHinzufuegen, toast, startOffen = false }) {
  const [offen, setOffen] = useState(startOffen);
  const [fotos, setFotos] = useState([]);
  const [betrag, setBetrag] = useState("");
  const [ocr, setOcr] = useState(null);
  const [tickets, setTickets] = useState([]);
  const [ungelesen, setUngelesen] = useState([]);
  const [ocrLaeuft, setOcrLaeuft] = useState(false);
  const [busy, setBusy] = useState(false);
  const ref = useRef();
  const ocrLauf = useRef(0);
  const idsRef = useRef(null);   // les ids des fichiers, gardés jusqu'au succès (même règle que BelegNachreichen, S148-5)
  const ids = (n) => { if (idsRef.current && idsRef.current.length === n) return idsRef.current; idsRef.current = Array.from({ length: n }, () => uid()); return idsRef.current; };
  const [vorbereitung, setVorbereitung] = useState(0);   // AUDIT 08.12 (G10) : l'envoi attend la préparation
  const fotosRef = useRef([]); useEffect(() => { fotosRef.current = fotos; }, [fotos]);   // G11 : la liste à jour (deux choix rapprochés ne s'écrasent plus)
  const sperre = useRef(einmalig());   // G11 : double appui
  const lesen = (liste) => {
    const n = ++ocrLauf.current;
    setOcr(null); setTickets([]); setUngelesen([]);
    if (!liste.length) { setOcrLaeuft(false); return; }
    setOcrLaeuft(true);
    erkenneDateien(liste).then((r) => { if (n !== ocrLauf.current) return; setOcr(r.summe); setTickets(r.tickets || []); setUngelesen(r.nichtGelesen || []); setOcrLaeuft(false); })
      .catch(() => { if (n === ocrLauf.current) setOcrLaeuft(false); });   // AUDIT 08.12 (G11) : une lecture tombée ne laisse plus « wird gelesen … » pour toujours
  };
  const waehlen = async (ev) => {
    const files = [...(ev.target.files || [])]; ev.target.value = "";
    if (!files.length) return;
    // AUDIT 08.12 (G9) : un fichier refusé ne fait plus tomber les autres ; il se nomme.
    setVorbereitung((n) => n + 1);
    try {
      const { ok, abgelehnt } = await dateienVorbereiten(files, (f) => prepFile(f, 1600));
      if (ok.length) { const alle = [...fotosRef.current, ...ok]; fotosRef.current = alle; idsRef.current = null; setFotos(alle); lesen(alle); }
      if (abgelehnt.length) toast && toast(abgelehntText(abgelehnt, tt), "err");
    } finally { setVorbereitung((n) => Math.max(0, n - 1)); }
  };
  const zurueck = () => { idsRef.current = null; setOffen(false); setFotos([]); setBetrag(""); setOcr(null); setTickets([]); setUngelesen([]); setOcrLaeuft(false); };
  const senden = async () => {
    if (vorbereitung > 0) { toast && toast(tt(VORBEREITUNG_TEXT), "warn"); return; }   // G10
    if (!fotos.length) { toast && toast(tt("Zuerst den Beleg anhängen"), "warn"); return; }
    const b = parseFloat(String(betrag).replace(",", "."));
    if (!(b >= 0)) { toast && toast(tt("Betrag angeben"), "warn"); return; }
    if (!sperre.current.nehmen()) return;   // G11 : le second appui ne renvoie pas
    if (b === 0 && auditFix1208An()) {   // C7 : un ticket à 0 € se confirme (comme le premier Beleg, TankBlattBeleg)
      const ja = await frage({ titel: tt("Beleg mit 0 € senden?"), text: tt("Nur, wenn es ein weiteres Foto desselben Tickets ist."), okLabel: tt("Ja, 0 € senden"), gefahr: false }).catch(() => false);
      if (!ja) { sperre.current.geben(); return; }
    }
    setBusy(true);
    try {
      const d = ids(fotos.length);
      for (let i = 0; i < fotos.length; i++) await saveFile(d[i], fotos[i]);
      const r = await onTeilHinzufuegen({ transaktionId: anfrage.transaktion.id, dateiId: d[0], dateiIds: d.slice(1), clientRequestId: "ks-teil:" + d.join("+"),
        betrag: b, ocrBetrag: ocr, ocrTickets: tickets, ocrNichtGelesen: ungelesen });
      toast && toast(r && r.ueberzogen ? `${tt("Tankbeleg gesendet")} — ⚠️ ${tt(UEBERZOGEN_TEXT)}` : tt("Tankbeleg gesendet — danke!"), r && r.ueberzogen ? "warn" : undefined);
      zurueck();
    } catch (err) { toast && toast(...tankFehlerMeldung(err)); }
    sperre.current.geben();
    setBusy(false);
  };
  if (!offen)
    return <button className="btn-ghost sm no-print" data-anker="kraftstoff.teilbeleg-hochladen" onClick={() => setOffen(true)}>➕ {tt("Weiteren Tankbeleg hochladen")}</button>;
  return (
    <div className="kf-beleg no-print" data-anker="kraftstoff.teilbeleg-formular">
      <div className="kf-beleg-h">➕ <b>{tt("Weiteren Tankbeleg hochladen")}</b> — {tt("ein Foto oder PDF je Tankfüllung")}</div>
      <div className="kf-beleg-row">
        {fotos.map((f, i) => (
          <span key={i} className="kfs-upok">📷 {f.name}
            <button className="linkbtn del" aria-label={tt("Entfernen")} onClick={() => { const rest = fotosRef.current.filter((_, j) => j !== i); fotosRef.current = rest; idsRef.current = null; setFotos(rest); lesen(rest); }}>✕</button></span>))}
        <button className="btn-ghost sm" onClick={() => ref.current && ref.current.click()}>📷 {fotos.length ? tt("weiteren Beleg hinzufügen") : tt("Beleg oder PDF hinzufügen")}</button>
        <input ref={ref} type="file" accept="image/*,application/pdf" multiple style={{ display: "none" }} onChange={waehlen} />
      </div>
      <div className="kf-beleg-row">
        <ZahlFeld className="inp kf-betrag" min="0" geld value={betrag} placeholder={tt("Betrag €")} onChange={(e) => setBetrag(e.target.value)} />
        {ocrLaeuft && <span className="kf-ocr laeuft">🔍 {tt("Beleg wird gelesen …")}</span>}
        {!ocrLaeuft && ocr != null && <span className="kf-ocr">🔍 {tt("Erkannt:")} {euro(ocr)}</span>}
        {!ocrLaeuft && ungelesen.length > 0 && <span className="kf-ocr warn">⚠️ {ungelesen.length} {tt("Datei(en) ohne lesbaren Betrag")} — {tt("Summe bitte selbst prüfen")}</span>}
        <button className="btn-prim kf-beleg-send" disabled={busy || vorbereitung > 0 || !fotos.length || !String(betrag).trim()}
          title={vorbereitung > 0 ? tt(VORBEREITUNG_TEXT) : !fotos.length ? tt("Zuerst den Beleg anhängen") : (!String(betrag).trim() ? tt("Zuerst den Betrag eintragen") : "")} onClick={senden}>
          {busy ? tt("Wird gesendet …") : vorbereitung > 0 ? tt(VORBEREITUNG_TEXT) : tt("Beleg senden")}</button>
        <button className="linkbtn" disabled={busy} onClick={zurueck}>{tt("Abbrechen")}</button>
      </div>
      <div className="hint">{tt("Deine Eingabe zählt — der erkannte Betrag ist nur ein Vorschlag für die Prüfung.")}</div>
    </div>);
}

/** Côté Mitarbeiter : tous ses tickets, ce qui reste ouvert, et le dépôt du suivant tant que l'Anfrage est ouverte. */
export function TeilbelegeMa({ anfrage, onTeilHinzufuegen = null, toast, nurLesen = false, oeffnen = null }) {
  const b = anfrage && anfrage.beleg;
  if (!hatTeile(b)) return null;
  const darfHochladen = mehrereBelegeAn() && !nurLesen && typeof onTeilHinzufuegen === "function" && b.status === "eingereicht" && anfrage.status !== "abgeschlossen";
  return (
    <div data-anker="kraftstoff.teilbelege-ma">
      <div className="kf-item-z">
        <span>{tt("Tankbelege")}: <b>{b.teile.length}</b></span>
        <OffenZeile beleg={b} />
        {b.status === "geprueft" && <span>✓ {tt("Beleg abgeschlossen")} · {tt("geprüfter Betrag")} <b>{euro(b.belegBetrag)}</b></span>}
      </div>
      {b.teile.map((t, i) => <TeilZeile key={t.id} t={t} i={i} oeffnen={oeffnen} />)}
      {darfHochladen && <TeilUpload anfrage={anfrage} onTeilHinzufuegen={onTeilHinzufuegen} toast={toast} />}
    </div>);
}

/** Le refus d'UN Teil : motif (liste fermée, en lignes de choix) et commentaire ≥ 10 caractères. */
function TeilAblehnenForm({ onBestaetigen, onClose }) {
  const [f, setF] = useState({ grund: "", kommentar: "" });
  const [gezeigt, setGezeigt] = useState(false);
  const [busy, setBusy] = useState(false);
  const fehler = ablehnungFehler(f);
  const [name] = useState(() => "kbt-" + uid());
  const los = async () => { setGezeigt(true); if (fehler.length || busy) return; setBusy(true); try { await onBestaetigen({ grund: f.grund, kommentar: String(f.kommentar).trim() }); onClose(); } catch { /* le porteur a dit le refus */ } setBusy(false); };
  return (
    <div className="kf-pruef" data-anker="kraftstoff.teilbeleg-ablehnen-form">
      <fieldset className="lbl kf-wahl-liste" style={{ border: 0, padding: 0, margin: "6px 0" }}>
        <legend style={{ fontWeight: 600 }}>{tt("Grund")} *</legend>
        {ABLEHNUNG_GRUENDE.map((g) => (
          <label key={g} className="dup-tag-wahl kf-wahl"><input type="radio" name={name} value={g} checked={f.grund === g} onChange={() => setF((x) => ({ ...x, grund: g }))} /> {tt(g)}</label>))}
      </fieldset>
      {gezeigt && fehler.find((x) => x.feld === "grund") && <div className="hint rot" role="alert">{tt("Grund ist Pflicht")}</div>}
      <label className="lbl">{tt("Kommentar")} * <span className="hint kf-lbl-zusatz">({tt("mind.")} {KOMMENTAR_MIN} {tt("Zeichen")})</span>
        <textarea className="inp ta" rows={2} value={f.kommentar} onChange={(e) => setF((x) => ({ ...x, kommentar: e.target.value }))} style={{ width: "100%", boxSizing: "border-box" }} /></label>
      {gezeigt && fehler.find((x) => x.feld === "kommentar") && <div className="hint rot" role="alert">{tt(fehler.find((x) => x.feld === "kommentar").text)}</div>}
      <div className="kf-lt-akt">
        <button type="button" className="btn-ghost sm" disabled={busy} onClick={onClose}>{tt("Abbrechen")}</button>
        <button type="button" className="btn-prim" disabled={busy} data-anker="kraftstoff.teilbeleg-ablehnen-bestaetigen" onClick={los}>✗ {tt("Teilbeleg ablehnen")}</button>
      </div>
    </div>);
}

/** Les boutons d'UN Teil chez le manager (un Teil déjà décidé se corrige tant que le Beleg est eingereicht) : Prüfen (Eingabe / OCR / Korrektur) et Ablehnen. */
function TeilEntscheidung({ b, t, darf, belegTeilPruefen, belegTeilAblehnen, toast, recht, geoeffnet, onGesehen }) {
  const [busy, setBusy] = useState(false);
  const [korrOffen, setKorrOffen] = useState(false);
  const [korr, setKorr] = useState("");
  const [ablOffen, setAblOffen] = useState(false);
  const offenAlle = (t.dateien || []).every((id) => geoeffnet.has(id));
  const gesperrt = busy || !darf || !offenAlle;
  const titel = !darf ? tt("Keine Berechtigung") : !offenAlle ? tt("Vor der Entscheidung den Beleg öffnen") : "";
  const pruefe = async (args, meldung) => {
    setBusy(true);
    try {
      const r = await belegTeilPruefen({ belegId: b.id, teilId: t.id, ...args, ...recht });
      toast && toast(`✓ ${meldung} — ${tt("geprüfter Betrag")} ${euro(r.betragGeprueft)}` + (r.abschluss ? ` · ${tt("Beleg abgeschlossen")}` : ""));
    } catch (e) { toast && toast(tt((e && e.message) || "Nicht gespeichert"), "err"); }
    setBusy(false);
  };
  const ablehnen = async ({ grund, kommentar }) => {
    try { await belegTeilAblehnen({ belegId: b.id, teilId: t.id, grund, kommentar, ...recht }); toast && toast("✗ " + tt("Teilbeleg abgelehnt — die anderen Tankbelege bleiben")); }
    catch (e) { toast && toast(tt((e && e.message) || "Nicht gespeichert"), "err"); throw e; }
  };
  return (<>
    <div className="kf-item-z">{(t.dateien || []).map((id, k) => <DateiLink key={id} dateiId={id} name={`${tt("Öffnen")} ${k + 1}`} onOpened={() => onGesehen(id)} />)}</div>
    <div className="kf-lt-akt no-print">
      {titel && <span className="hint" style={{ margin: 0 }} data-anker="kraftstoff.teilbeleg-grund">{titel}</span>}{/* A4 (23.12) : le motif des boutons gris, comme sur le Beleg unique */}
      <button className="bst-ok" data-anker="kraftstoff.teilbeleg-pruefen" disabled={gesperrt} title={titel} onClick={() => pruefe({}, tt("Eingabe übernommen"))}>✓ {tt("Prüfen")} ({euro(t.betrag)})</button>
      {t.ocrBetrag != null && <button className="btn-ghost sm" disabled={gesperrt} title={titel} onClick={() => pruefe({ ocrUebernommen: true }, tt("OCR übernommen"))}>🔍 {tt("OCR übernehmen")} ({euro(t.ocrBetrag)})</button>}
      <button className={"btn-ghost sm" + (korrOffen ? " on" : "")} disabled={gesperrt} title={titel} onClick={() => setKorrOffen((o) => !o)}>✎ {tt("Korrigieren")}</button>
      {korrOffen && <>
        <ZahlFeld className="inp kf-betrag" min="0" geld value={korr} placeholder={tt("Betrag €")} onChange={(e) => setKorr(e.target.value)} />
        <button className="bst-ok" disabled={gesperrt || !String(korr).trim()} title={titel || (!String(korr).trim() ? tt("Zuerst den Betrag eintragen") : "")} onClick={() => { const v = parseFloat(String(korr).replace(",", ".")); if (!(v >= 0)) { toast && toast(tt("Betrag angeben"), "warn"); return; } pruefe({ betragFinal: v }, tt("Manuell korrigiert")); }}>✓ {euro(parseFloat(String(korr).replace(",", ".")) || 0)}</button>
      </>}
      <button className="btn-ghost sm" data-anker="kraftstoff.teilbeleg-ablehnen" disabled={gesperrt} title={titel} onClick={() => setAblOffen(true)}>✗ {tt("Ablehnen")}</button>
    </div>
    {ablOffen && <TeilAblehnenForm onBestaetigen={ablehnen} onClose={() => setAblOffen(false)} />}
  </>);
}

/** Côté Kraftstoff-Manager : la Prüfung Teil par Teil, puis « Beleg abschließen » (la Prüfung d'aujourd'hui, une fois). */
export function TeilbelegePruefung({ a, belegTeilPruefen = null, belegTeilAblehnen = null, belegAbschliessen = null, belegAblehnen = null, belegTeilAnnehmen = null, toast, drole, schreibRechte }) {
  const b = a && a.beleg;
  const [busy, setBusy] = useState(false);
  const [aendern, setAendern] = useState(() => new Set());
  // A4 24.12 : ce qui est déjà ouvert vaut pour les deux liens de la pièce et reste acquis quand la carte est remontée (comme sur le Beleg unique)
  const merkId = b && b.id ? `teile:${b.id}` : "";
  const [geoeffnet, setGeoeffnet] = useState(() => new Set(pruefStandLesen(merkId).gesehen));
  useEffect(() => { pruefStandMerken(merkId, { gesehen: [...geoeffnet] }); }, [merkId, geoeffnet]);
  const gesehen = (id) => setGeoeffnet((g) => (g.has(id) ? g : new Set([...g, id])));
  if (!hatTeile(b)) return null;
  const darf = darfSchreiben("kraftstoff", drole, schreibRechte || null);
  const recht = { rolle: drole, schreibRechte: schreibRechte || null };
  const kannAbschliessen = darf && abschliessbar(b) && typeof belegAbschliessen === "function";
  const abschliessen = async () => {
    setBusy(true);
    try {
      const r = await belegAbschliessen({ belegId: b.id, ...recht });
      toast && toast(`✓ ${tt("Beleg abgeschlossen")} — ${tt("geprüfter Betrag")} ${euro(r.betragFinal)}` + (r.korrektur ? ` · ${tt("Konto")} ${r.korrektur > 0 ? "+" : ""}${euro(r.korrektur)}` : ""));
    } catch (e) { toast && toast(tt((e && e.message) || "Nicht gespeichert"), "err"); }
    setBusy(false);
  };
  return (
    <div className="kf-pruef" data-anker="kraftstoff.teilbelege-pruefung" data-beleg={b.id}>
      <div className="kf-pruef-h">🔍 <b>{tt("Prüfung")}</b> — {tt("jeder Tankbeleg einzeln")}</div>
      <div className="kf-item-z">
        <span>{tt("Freigegeben")}: <b>{euro(freigegebenVon(b))}</b></span>
        <span>{tt("Geprüft")}: <b>{euro(summeGeprueft(b))}</b></span>
        <OffenZeile beleg={b} />
      </div>
      {b.teile.map((t, i) => (
        <TeilZeile key={t.id} t={t} i={i} onGesehen={gesehen} darf={darf} toast={toast}>
          {t.status !== "eingereicht" && darf && typeof belegTeilPruefen === "function" && !aendern.has(t.id) &&
            <button className="btn-ghost sm" data-anker="kraftstoff.teilbeleg-aendern" onClick={() => setAendern((m) => new Set([...m, t.id]))}>✎ {tt("Entscheidung ändern")}</button>}
          {(t.status === "eingereicht" || aendern.has(t.id)) && typeof belegTeilPruefen === "function" &&
            <TeilEntscheidung b={b} t={t} darf={darf} belegTeilPruefen={belegTeilPruefen} belegTeilAblehnen={belegTeilAblehnen} toast={toast} recht={recht} geoeffnet={geoeffnet} onGesehen={gesehen} />}
        </TeilZeile>))}
      <div className="kf-lt-akt no-print">
        <button className="bst-ok" data-anker="kraftstoff.beleg-abschliessen" disabled={busy || !kannAbschliessen}
          title={!darf ? tt("Keine Berechtigung") : teilWartet(b) ? tt("Erst alle Tankbelege prüfen oder ablehnen") : ""} onClick={abschliessen}>
          ✓ {tt("Beleg abschließen")} ({euro(summeGeprueft(b))})</button>
        <BelegAblehnenKnopf a={a} drole={drole} schreibRechte={schreibRechte || null} gesperrt={busy} belegAblehnen={belegAblehnen} toast={toast} />
        <BelegTeilannahmeKnopf a={a} drole={drole} schreibRechte={schreibRechte || null} gesperrt={busy} belegTeilAnnehmen={belegTeilAnnehmen} toast={toast} />
      </div>
      <div className="hint">{tt("Jeder Tankbeleg wird einzeln geprüft; die Differenz zum freigegebenen Betrag steht nach jedem Schritt auf dem Mitarbeiter-Konto, wie bei einem einzigen Beleg. Sind alle geprüften Belege zusammen mindestens so hoch wie der freigegebene Betrag, schließt der Beleg von selbst.")}</div>
    </div>);
}
