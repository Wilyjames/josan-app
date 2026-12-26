// ============================================================
//  M3 · 27.11.2026 — Tankbeleg « stellvertretend » : la marque, le dialogue du Kraftstoff-Manager,
//  la liste de contrôle de la direction. Clé read_from["kraftstoff:beleg_stellvertretend"] (AUS :
//  aucun bouton, aucune liste ; une marque n'existe que si un dépôt stellvertretend a eu lieu).
//  Logique pure et porte : ../belegStellvertretend.js. Protocole serveur : 20261127140000.
// ============================================================
import { useEffect, useMemo, useRef, useState } from "react"; import { useTabellenRunde } from "../../../lib/useTabellenRunde.js"; import { kfWort } from "../kfWort.js";
import { tt } from "../../../i18n.js";   import "./belegKommentar.css"; import "./belegDatei.css";   // le complément « (mind. … Zeichen) » du libellé Begründung (comme Ablehnen/Teilannahme)
import { euro } from "../../../lib/format.js"; import { DROLE_LABEL } from "../../../lib/roles.js"; import { datumDe } from "../logic.js"; import LinienIcon from "../../gemeinsam/LinienIcon.jsx";   // M40-BV1 04.12 : LinienIcon = l icône de la marque (porte visuelle B2) ; HF 30.11 : le rôle de l'acteur en libellé (journal stellvertretend)
import { EINGANG, EINGANG_LABEL, BEGRUENDUNG_MIN, markeText, plausibilitaet, formularFehler, kontrolleFiltern,
  belegStellvertretendAn, belegStellvertretend, protokollLesen, instantTag } from "../belegStellvertretend.js";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx"; import { BLATT_FUSS } from "./blattFuss.js"; import DatumFeld from "../../../components/DatumFeld.jsx"; import { klartextBreit } from "../../../lib/klartextBreit.js"; import { StellvertretendKopf, KOPF_CSS } from "../stellvertretendKopf1214.jsx"; import { hfTexteAn } from "../../../lib/hotfixTexte1214.js";   // Wortlaut 459 : jamais de <select> natif (M13, 03.12 : cinq listes du dialogue et du protocole étaient natives)

/** La marque visible partout où le Beleg apparaît (Leitstand, et le Mitarbeiter sur SA transaction). */
export function StellvertretendMarke({ beleg }) {
  const stv = beleg && beleg.stellvertretend;
  if (!stv || typeof stv !== "object") return null;
  return (
    <div className="kf-chip" data-anker="kraftstoff.beleg-stellvertretend-marke" role="note"
      style={{ display: "flex", alignItems: "flex-start", gap: "var(--sp-2)", whiteSpace: "normal", margin: "var(--sp-2) 0", padding: "var(--sp-2) var(--sp-3)", borderRadius: "var(--r-s)", background: "var(--st-warn-fl)", color: "var(--tinte)", textTransform: "none", letterSpacing: 0, fontSize: "var(--t-klein)", fontWeight: "var(--fw-text)", lineHeight: 1.45 }}>
      <span aria-hidden="true" style={{ flex: "0 0 auto", display: "inline-flex", color: "var(--st-warn)", paddingTop: 2 }}><LinienIcon name="beleg" size={14} /></span><span>{tt(markeText(stv))}
      {stv.entfernt ? " · " + tt("Beleg entfernt (archiviert)") : ""}
      {stv.abweichung ? " · " + tt("Abweichung bestätigt") + (stv.abweichungGrund ? ": " + stv.abweichungGrund : "") : ""}
      {(beleg.ersetzteDateien || []).length ? " · " + (beleg.ersetzteDateien.length) + " " + tt("ersetzte Datei(en) archiviert") : ""}</span>
    </div>);
}

function FeldFehler({ x }) { return x ? <div className="hint rot" role="alert" data-fehler={x.feld}>{tt(x.text)}</div> : null; }

const leer = (a) => ({ datei: null, maId: (a && (a.maId || (a.transaktion && a.transaktion.maId))) || "", transaktionId: (a && a.transaktion && a.transaktion.id) || "",
  eingang: "", begruendung: "", eingangAm: "", belegDatum: "", belegBetrag: "", liter: "", abweichungBestaetigt: false, abweichungGrund: "", ersetzenBestaetigt: false });

/** Le dialogue « Beleg für Mitarbeiter hochladen » (ou « ersetzen »). `optionen` = les cartes du Leitstand (pour choisir la transaction). */
export function BelegStellvertretendDialog({ a, optionen = [], ersetzen = false, repo, wer = "", toast = () => {}, onClose = () => {}, onFertig = () => {} }) {
  const [f, setF] = useState(() => leer(a));
  const [busy, setBusy] = useState(false);
  const lauf = useRef(false); const versuch = useRef({});   // AUDIT 08.12 (G12) : un envoi à la fois ; l'essai rejoué reprend fichier et protocole
  const [gezeigt, setGezeigt] = useState(false);
  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e && e.target ? (e.target.type === "checkbox" ? e.target.checked : e.target.type === "file" ? (e.target.files && e.target.files[0]) || null : e.target.value) : e }));
  const karten = optionen.length ? optionen : [a].filter(Boolean);
  const gewaehlt = karten.find((k) => k.transaktion && k.transaktion.id === f.transaktionId) || a;
  const plausi = useMemo(() => plausibilitaet({ anfrage: gewaehlt, transaktion: gewaehlt && gewaehlt.transaktion, maId: f.maId,
    belegDatum: f.belegDatum, belegBetrag: f.belegBetrag, liter: f.liter }), [gewaehlt, f.maId, f.belegDatum, f.belegBetrag, f.liter]);
  const fehler = formularFehler(f, { plausi, ersetzen });
  const fehlerVon = (feld) => gezeigt ? (fehler.find((x) => x.feld === feld) || null) : null;
  // 27.11.2026 (fausse dette) : sans montant > 0 laut Beleg, le bouton reste fermé et la faute se lit tout de suite —
  // un dépôt sans Betrag inscrivait toute l'avance comme tankbeleg_differenz du Mitarbeiter.
  const betragFehler = fehler.find((x) => x.feld === "belegBetrag") || null;
  const mitarbeiter = [...new Map(karten.map((k) => [k.maId || (k.transaktion && k.transaktion.maId), k.name || k.maName || k.maId])).entries()].filter(([id]) => id);

  async function bestaetigen() {
    setGezeigt(true);
    if (fehler.length || busy || lauf.current) return;
    lauf.current = true;
    setBusy(true);
    try {
      await belegStellvertretend({ repo, aktion: ersetzen ? "ersetzen" : "hochladen", file: f.datei, transaktion: gewaehlt.transaktion, anfrage: gewaehlt,
        maId: f.maId, eingang: f.eingang, begruendung: f.begruendung, eingangAm: f.eingangAm || null, belegDatum: f.belegDatum || null,
        belegBetrag: f.belegBetrag, liter: f.liter, abweichungGrund: plausi.abweichung ? f.abweichungGrund : null, akteurName: wer, versuch: versuch.current });
      toast(kfWort(tt(ersetzen ? "Tankbeleg ersetzt — alte Datei archiviert, Protokoll geschrieben" : "Tankbeleg im Auftrag hochgeladen — Protokoll geschrieben")));
      onFertig();
    } catch (e) { toast(String((e && e.message) || e)); } finally { lauf.current = false; setBusy(false); }
  }

  return (
    <div className="modal-bg" role="dialog" aria-modal="true" aria-labelledby="ksv-titel" data-anker="kraftstoff.beleg-stellvertretend-dialog">
      <div className="modal">
        <div className="modal-h"><h3 id="ksv-titel" style={{ margin: 0 }}>{tt(ersetzen ? "Beleg für Mitarbeiter ersetzen" : "Beleg für Mitarbeiter hochladen")}</h3></div>
        <div className="modal-b">
        <p className="hint">{tt("Wird vollständig protokolliert (wer, wann, Kanal, Grund, SHA-256). Eigene Transaktionen sind ausgeschlossen.")}</p>
        <label className="lbl">{tt("Datei (Foto oder PDF)")} *
          <input type="file" className="kf-datei-wahl" accept="image/*,application/pdf" onChange={set("datei")} data-feld="datei" /></label>
        <FeldFehler x={fehlerVon("datei")} />
        <label className="lbl">{tt("Mitarbeiter")} *
          <JosanWahl className="inp" value={f.maId} onChange={set("maId")} data-feld="maId">
            <option value="">—</option>
            {mitarbeiter.map(([id, name]) => <option key={id} value={id}>{name}</option>)}
          </JosanWahl></label>
        <FeldFehler x={fehlerVon("maId")} />
        <label className="lbl">{tt("Transaktion")} *
          <JosanWahl className="inp" value={f.transaktionId} onChange={set("transaktionId")} data-feld="transaktionId" disabled={ersetzen}>
            <option value="">—</option>
            {karten.filter((k) => k.transaktion && (!f.maId || (k.maId || k.transaktion.maId) === f.maId)).map((k) => (
              <option key={k.transaktion.id} value={k.transaktion.id}>{(k.nummer ? k.nummer + " · " : "") + (datumDe(instantTag(k.transaktion.gesendetAm || k.transaktion.createdAt)) || "") + " · " + euro(k.transaktion.betrag)}</option>))}   {/* M3 c3ox (29.11) : le JOUR DE BERLIN, celui que comparent la porte 901700 et plausibilitaet (hier : le jour UTC, la veille entre 00:00 et 01:00/02:00) */}
          </JosanWahl></label>
        <FeldFehler x={fehlerVon("transaktionId")} />
        <fieldset className="lbl" data-feld="eingang"><legend>{tt("Eingang über")} *</legend>
          {EINGANG.map(([v, l]) => (
            <label key={v} style={{ marginRight: 12, whiteSpace: "nowrap" }}>
              <input type="radio" name="ksv-eingang" value={v} checked={f.eingang === v} onChange={set("eingang")} /> {tt(l)}</label>))}
        </fieldset>
        <FeldFehler x={fehlerVon("eingang")} />
        <label className="lbl">{tt("Begründung")} * <span className="hint kf-lbl-zusatz">({tt("mind.")} {BEGRUENDUNG_MIN} {tt("Zeichen")})</span>
          <textarea className="inp" rows={2} value={f.begruendung} onChange={set("begruendung")} data-feld="begruendung" /></label>
        <FeldFehler x={fehlerVon("begruendung")} />
        <div style={{ display: "flex", gap: "var(--sp-2)", flexWrap: "wrap" }}>
          <label className="lbl" style={{ flex: "1 1 max(45%, 8.75rem)" }}>{tt("Erhalten am")}<DatumFeld className="inp" value={f.eingangAm} onChange={set("eingangAm")} data-feld="eingangAm" /></label>
          <label className="lbl" style={{ flex: "1 1 max(45%, 8.75rem)" }}>{tt("Belegdatum")}<DatumFeld className="inp" value={f.belegDatum} onChange={set("belegDatum")} data-feld="belegDatum" /></label>
          <label className="lbl" style={{ flex: "1 1 max(45%, 6.25rem)" }}>{tt("Betrag €")} *<input className="inp" style={{ minHeight: "2.75rem" }} inputMode="decimal" value={f.belegBetrag} onChange={set("belegBetrag")} data-feld="belegBetrag" required aria-required="true" /></label>
          <label className="lbl" style={{ flex: "1 1 max(45%, 5rem)" }}>{tt("Liter")}<input className="inp" style={{ minHeight: "2.75rem" }} inputMode="decimal" value={f.liter} onChange={set("liter")} data-feld="liter" /></label>
        </div>
        <FeldFehler x={betragFehler} />
        <FeldFehler x={fehlerVon("eingangAm")} />
        <ul className="hint" data-anker="kraftstoff.beleg-stellvertretend-plausi" style={{ paddingLeft: "1.125rem" }}>
          {plausi.pruefungen.map((p) => <li key={p.regel} data-plausi={p.regel} data-ok={String(p.ok)}>{p.ok === true ? "✓" : p.ok === false ? "✗" : "–"} {tt(p.text)}</li>)}
        </ul>
        {plausi.abweichung && <div data-anker="kraftstoff.beleg-stellvertretend-abweichung">
          <label><input type="checkbox" checked={f.abweichungBestaetigt} onChange={set("abweichungBestaetigt")} data-feld="abweichungBestaetigt" /> {tt("Abweichung bestätigt")} *</label>
          <FeldFehler x={fehlerVon("abweichungBestaetigt")} />
          <label className="lbl">{tt("Grund der Abweichung")} *<textarea className="inp" rows={2} value={f.abweichungGrund} onChange={set("abweichungGrund")} data-feld="abweichungGrund" /></label>
          <FeldFehler x={fehlerVon("abweichungGrund")} />
        </div>}
        {ersetzen && <>
          <label><input type="checkbox" checked={f.ersetzenBestaetigt} onChange={set("ersetzenBestaetigt")} data-feld="ersetzenBestaetigt" /> {tt("ersetzen — die alte Datei bleibt archiviert erhalten")}</label>
          <FeldFehler x={fehlerVon("ersetzenBestaetigt")} />
        </>}
        <div className="btn-row" style={BLATT_FUSS}>
          <button type="button" className="btn-ghost" onClick={onClose} disabled={busy}>{tt("Abbrechen")}</button>
          <button type="button" className="btn-prim" onClick={bestaetigen} disabled={busy || !!betragFehler} title={betragFehler ? tt("Betrag prüfen — siehe Hinweis am Feld") : ""} data-knopf="bestaetigen">
            {busy ? tt("Wird gespeichert …") : tt(ersetzen ? "Ersetzen und protokollieren" : "Hochladen und protokollieren")}</button>
        </div>
        </div>
      </div>
    </div>);
}

/** Sur la carte du Leitstand : la marque, et (clé AN, droit Kraftstoff) le bouton qui ouvre le dialogue. */
export function StellvertretendZeile({ a, phase, optionen = [], darf = false, repo, wer, toast, onFertig }) {
  const [offen, setOffen] = useState(null);
  const an = belegStellvertretendAn();
  const b = a && a.beleg;
  const ohneBeleg = !b || b.status === "fehlt";
  const kannHoch = an && darf && a && a.transaktion && phase === "freigegeben" && ohneBeleg && !a.belegVerlust;
  const kannErsetzen = an && darf && a && a.transaktion && b && b.status === "eingereicht";
  if (!b?.stellvertretend && !kannHoch && !kannErsetzen) return null;
  return (<>
    <StellvertretendMarke beleg={b} />
    {(kannHoch || kannErsetzen) && <div className="kf-item-z">
      {kannHoch && <button type="button" className="btn-ghost sm" onClick={() => setOffen("hochladen")} data-knopf="beleg-stellvertretend">📎 {tt("Beleg für Mitarbeiter hochladen")}</button>}
      {kannErsetzen && <button type="button" className="btn-ghost sm" onClick={() => setOffen("ersetzen")} data-knopf="beleg-stellvertretend-ersetzen">↺ {tt("Beleg ersetzen")}</button>}
    </div>}
    {offen && <BelegStellvertretendDialog a={a} optionen={optionen} ersetzen={offen === "ersetzen"} repo={repo} wer={wer} toast={toast}
      onClose={() => setOffen(null)} onFertig={() => { setOffen(null); if (onFertig) onFertig(); }} />}
  </>);
}

// ============================================================
//  HOTFIX 30.11.2026 — LE JOURNAL « Stellvertretend hochgeladene Belege » LISIBLE (affichage seul : ni données, ni
//  protocole, ni serveur). Hier, chaque ligne montrait l'UUID du compte qui a agi (un compte Büro n'est pas dans la
//  table `namen`, qui ne tient que les Mitarbeiter), le code de rôle brut, l'UUID de la transaction, la taille en
//  octets, l'empreinte entière et les ids archivés, et la carte débordait.
//   · l'acteur : `namen` d'abord, sinon le nom que la MARQUE du Beleg porte au Leitstand (`stellvertretend.akteur`,
//     posé au geste, relié à la ligne par `protokollId`) ; introuvable → « unbekanntes Konto », l'UUID dans `title` ;
//   · le rôle : DROLE_LABEL (lib/roles.js), la table de la maison ;
//   · la transaction : « Nr · jour de Berlin (TT.MM.JJJJ) · € » comme l'option du dialogue, si la carte est chargée ; sinon
//     « Transaktion » et 8 signes, l'id dans `title` ;
//   · taille en KB/MB (de-DE) ; empreinte, ids et nom entier dans « Prüfdetails » (replié).
// ============================================================
const kurzId = (id) => String(id || "").slice(0, 8);

/** La taille lisible, à l'allemande : « 820 KB », « 1,4 MB » (vide si inconnue). */
function groesseLesbar(bytes) {
  const b = Number(bytes);
  if (!Number.isFinite(b) || b <= 0) return "";
  if (b < 1024) return b.toLocaleString("de-DE") + " B";
  if (b < 1024 * 1024) return Math.max(1, Math.round(b / 1024)).toLocaleString("de-DE") + " KB";
  return (b / (1024 * 1024)).toLocaleString("de-DE", { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + " MB";
}

/** Le libellé allemand d'un rôle (DROLE_LABEL), ou "" si la maison ne le connaît pas. */
function rolleLesbar(rolle) { return rolle && DROLE_LABEL[rolle] ? tt(DROLE_LABEL[rolle]) : ""; }

/** { kontoId: name } tiré des marques des cartes du Leitstand : la marque porte le nom de celui qui a agi
 *  (`akteur`) et l'id de la ligne de protocole (`protokollId`) ; la ligne porte l'UUID du compte. */
function kontoNamenAusKarten(zeilen = [], karten = []) {
  const proProtokoll = new Map();
  for (const k of karten || []) {
    const m = k && k.beleg && k.beleg.stellvertretend;
    const name = m && typeof m.akteur === "string" ? m.akteur.trim() : "";
    if (m && m.protokollId != null && name) proProtokoll.set(String(m.protokollId), name);
  }
  const out = {};
  for (const z of zeilen || []) {
    const name = z && proProtokoll.get(String(z.id));
    if (name && z.akteur && !out[z.akteur]) out[z.akteur] = name;
  }
  return out;
}

/** Le libellé d'une transaction connue côté client — la même forme que l'option du dialogue (l. 81). */
function transaktionLesbar(k) {
  const t = k && k.transaktion;
  if (!t) return "";
  return (k.nummer ? k.nummer + " · " : "") + (datumDe(instantTag(t.gesendetAm || t.createdAt)) || "") + " · " + euro(t.betrag);
}

const ELLIPSE = { minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" };
const BRECHEN = { overflowWrap: "anywhere", wordBreak: "break-all" };

/** Direction (sonder.vollzugriff) : « Stellvertretend hochgeladene Belege », avec filtres. `zeilen` injectables (banc, démo).
 *  `karten` = les cartes du Leitstand (lt.anfragen) : noms des comptes qui ont agi, libellé des transactions. */
export function StellvertretendKontrolle({ zeilen: vorgegeben = null, namen = {}, karten = [] }) {
  const [zeilen, setZeilen] = useState(vorgegeben || []);
  const [fehler, setFehler] = useState(null);
  const [fl, setFl] = useState({ akteur: "", von: "", bis: "", mitarbeiter: "", abweichung: "" }); const tabRunde = useTabellenRunde(/^kraftstoff_beleg_stellvertretend$/);
  useEffect(() => { if (vorgegeben) return; protokollLesen().then(setZeilen).catch((e) => setFehler(klartextBreit(String(e.message || e)))); }, [vorgegeben, tabRunde]);   // t44-i1 (M13, 04.12) : jamais le message brut ; AUS = le texte d'hier, comme KraftstoffAnfrage.jsx:670
  const set = (k) => (e) => setFl((x) => ({ ...x, [k]: e.target.value }));
  const liste = kontrolleFiltern(zeilen, fl);
  const akteure = [...new Set(zeilen.map((z) => z.akteur))];
  const mas = [...new Set(zeilen.map((z) => z.mitarbeiter_id))];
  const kartenNamen = useMemo(() => kontoNamenAusKarten(zeilen, karten), [zeilen, karten]);
  const txKarte = useMemo(() => new Map((karten || []).filter((k) => k && k.transaktion && k.transaktion.id != null).map((k) => [String(k.transaktion.id), k])), [karten]);
  const maKarte = useMemo(() => {
    const m = {};
    for (const k of karten || []) { const id = k && (k.maId || (k.transaktion && k.transaktion.maId)); const nm = k && (k.name || k.maName); if (id && nm && !m[id]) m[id] = nm; }
    return m;
  }, [karten]);
  const kontoName = (id) => (id && (namen[id] || kartenNamen[id])) || "";
  const maName = (id) => (id && (namen[id] || maKarte[id])) || "";
  return (
    <section className="sec" data-anker="kraftstoff.beleg-stellvertretend-kontrolle">
      <div className="sec-h"><span className="sec-n">🛈</span><span className="sec-t">{tt("Stellvertretend hochgeladene Belege")} ({liste.length})</span></div>
      <div className="sec-b">
        <div style={{ display: "flex", gap: "var(--sp-2)", flexWrap: "wrap" }}>
          <label className="lbl" style={{ flex: "1 1 9.375rem" }}>{tt("Manager")}<JosanWahl className="inp" value={fl.akteur} onChange={set("akteur")} data-filter="akteur"><option value="">{tt("alle")}</option>{akteure.map((x) => <option key={x} value={x} title={x}>{kontoName(x) || tt("unbekanntes Konto") + " " + kurzId(x)}</option>)}</JosanWahl></label>
          <label className="lbl" style={{ flex: "1 1 9.375rem" }}>{tt("Mitarbeiter")}<JosanWahl className="inp" value={fl.mitarbeiter} onChange={set("mitarbeiter")} data-filter="mitarbeiter"><option value="">{tt("alle")}</option>{mas.map((x) => <option key={x} value={x} title={x}>{maName(x) || tt("unbekannt") + " " + kurzId(x)}</option>)}</JosanWahl></label>
          <label className="lbl" style={{ flex: "1 1 7.5rem" }}>{tt("von")}<DatumFeld className="inp" value={fl.von} onChange={set("von")} data-filter="von" /></label>
          <label className="lbl" style={{ flex: "1 1 7.5rem" }}>{tt("bis")}<DatumFeld className="inp" value={fl.bis} onChange={set("bis")} data-filter="bis" /></label>
          <label className="lbl" style={{ flex: "1 1 7.5rem" }}>{tt("Abweichung")}<JosanWahl className="inp" value={fl.abweichung} onChange={set("abweichung")} data-filter="abweichung"><option value="">{tt("alle")}</option><option value="true">{tt("ja")}</option><option value="false">{tt("nein")}</option></JosanWahl></label>
        </div>
        {fehler && <div className="hint rot">{fehler}</div>}
        {hfTexteAn() ? <style>{KOPF_CSS}</style> : null}<div className="kf-liste">{liste.map((z) => {
          const konto = kontoName(z.akteur);
          const rolle = rolleLesbar(z.akteur_rolle);
          const k = z.transaktion_id != null ? txKarte.get(String(z.transaktion_id)) : null;
          const tx = transaktionLesbar(k);
          const groesse = groesseLesbar(z.datei_groesse);
          const archiv = z.ersetzt_datei_ids || [];
          const ma = maName(z.mitarbeiter_id);
          return (
          <div key={z.id} className="kf-item" data-zeile={z.id} style={{ overflowWrap: "anywhere" }}>
            <div className="kf-item-h" data-teil="kopf">{hfTexteAn() ? <StellvertretendKopf z={z} konto={konto} rolle={rolle} /> : <><b>{tt({ hochladen: "Hochgeladen", ersetzen: "Ersetzt", entfernen: "Entfernt" }[z.aktion] || z.aktion)}</b>
              <span>· {new Date(z.am).toLocaleString("de-DE")}</span>
              <span data-teil="akteur" title={z.akteur || undefined}>· {konto || tt("unbekanntes Konto")}{rolle ? " (" + rolle + ")" : ""}</span></>}
              {z.abweichung && <span className="kf-chip rot">{tt("Abweichung")}</span>}</div>
            <div className="kf-item-z"><span title={ma ? undefined : z.mitarbeiter_id}>{tt("Mitarbeiter")}: <b>{ma || tt("unbekannt")}</b></span>
              <span data-teil="transaktion" title={z.transaktion_id || undefined}>{tx ? tt("Transaktion") + ": " + tx : tt("Transaktion") + " " + kurzId(z.transaktion_id)}</span>
              <span>{tt("Eingang über")}: {tt(EINGANG_LABEL[z.eingang] || z.eingang)}{z.eingang_am ? " · " + datumDe(z.eingang_am) : ""}</span></div>
            <div className="hint" style={{ margin: 0 }}>{tt("Begründung")}: {z.begruendung}{z.abweichung_grund ? " · " + tt("Abweichung") + ": " + z.abweichung_grund : ""}</div>
            {(z.datei_name || groesse) && <div className="hint" data-teil="datei" style={{ margin: 0, display: "flex", gap: 6, alignItems: "baseline" }}>
              {z.datei_name && <span title={z.datei_name} style={{ ...ELLIPSE, flex: "0 1 auto" }}>{z.datei_name}</span>}
              {groesse && <span style={{ flex: "0 0 auto", whiteSpace: "nowrap" }}>{z.datei_name ? "· " : ""}{groesse}</span>}</div>}
            {archiv.length > 0 && <div className="hint" data-teil="archiv" style={{ margin: 0 }}>{archiv.length === 1 ? tt("Ersetzte Datei archiviert") : archiv.length + " " + tt("frühere Dateien archiviert")}</div>}
            <details data-teil="pruefdetails" style={{ maxWidth: "100%", fontSize: "var(--fs-xs)" }}>
              <summary>{tt("Prüfdetails")}</summary>
              <div style={BRECHEN}>
                {z.datei_name && <div>{tt("Datei")}: {z.datei_name}</div>}
                {Number(z.datei_groesse) > 0 && <div>{tt("Größe")}: {Number(z.datei_groesse).toLocaleString("de-DE")} {tt("Bytes")}</div>}
                {z.sha256 && <div>SHA-256: <code data-pruef="sha256" style={BRECHEN}>{z.sha256}</code></div>}
                {z.transaktion_id && <div>{tt("Transaktions-ID")}: <code style={BRECHEN}>{z.transaktion_id}</code></div>}
                {archiv.length > 0 && <div>{tt("Archivierte Dateien")}: <code style={BRECHEN}>{archiv.join(", ")}</code></div>}
                {z.akteur_rolle && !rolle && <div>{tt("Rolle")}: {z.akteur_rolle}</div>}
              </div>
            </details>
          </div>); })}</div>
      </div>
    </section>);
}
