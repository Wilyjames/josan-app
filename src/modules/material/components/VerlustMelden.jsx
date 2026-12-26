// ============================================================
//  VerlustMelden — H-MAT-VERLUST (12.11.2026, hotfix du propriétaire).
//  Le bouton « Verlust melden » en tête de Verfolgung ET de Lage, et la feuille
//  « Material als verloren melden ». Visible seulement si l'interrupteur
//  `material:verlust_nachtraeglich` est sur « an » ET si le profil écrit déjà
//  le matériel (aucun droit nouveau, aucun retiré). Éteint : rien n'est peint.
//  La règle (sortie ouverte → verlustBuchen ; sinon écriture nachträglich)
//  est celle de verlustNachtraeglich.js ; la porte la rejuge.
// ============================================================
import { zeichen } from "../../gemeinsam/SecIkone.jsx"; import { folgeFuer, folgeTun } from "../../zwillingFolgen/folge.js"; import FolgenTor from "../../zwillingFolgen/FolgenTor.jsx";   // A4 25.12 : die Folge vor jeder Geste
import { klartextBreit } from "../../../lib/klartextBreit.js"; import { useMemo, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { tt } from "../../../i18n.js";   import "./verlustHint.css";   // le complément « auch abgeschlossene und vergangene » du libellé Baustelle, sans pastille (règle propre à Material, mat-lbl-zusatz)
import { clean } from "../../../lib/format.js";
import { berlinTag } from "../../../lib/dates.js";
import { anhangOderOhneNetz } from "../../../lib/files.js";
import { verlaufAkteur } from "../../../lib/verlauf.js";
import { frage } from "../../../lib/frage.js";
import { darfSchreiben, schreibRechteAktuell } from "../../../lib/roles.js";
import { queryClient } from "../../../data/queryClient.js";
import { materialRepository } from "../repository.js";
import { normName } from "../logic.js";
import MaterialFotoAnhang from "./MaterialFotoAnhang.jsx"; import DatumFeld from "../../../components/DatumFeld.jsx";   // Paquet GO 34 ③ : plus d'input de date nu (agenten-datumfeld ③)
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";
import { verlustNachtraeglichAn, verlustBaustellen, verlustLage, verlustEmpfaengerVorschlag, verlustNachtraeglichFehler,
  verlustText, VERLUST_TEXTE, verlustMaAn, offeneVerlustMaMeldungen, VERLUST_MA_TEXTE } from "../verlustNachtraeglich.js";
import { verlustVerschuldetAn, verlustVerschuldetMelden } from "../verlustVerschuldet.js"; import { notificationsRepository } from "../../notifications/repository.js";   // M3 L2 vague 2 (C14) : la perte « verschuldet » → Verwaltung, sous material:verlust_verschuldet_1130 (AUS : ni case ni cloche)

import "./verlustBlatt1224.css"; import VerlustLohnabzug from "./VerlustLohnabzug.jsx"; import { verlustLohnabzugAn, darfVorschlagen, vorschlagMitStorno } from "../verlustLohnabzug1224.js";   // A4 24.12 : Material schlägt den Abzug vor, der Lohn entscheidet (AUS : rien)

const neueId = () => (typeof crypto !== "undefined" && crypto.randomUUID) ? crypto.randomUUID() : "vl-" + Date.now().toString(36);

/** Le bouton seul : rend null si l'interrupteur est éteint ou si le profil n'écrit pas le matériel. */
export default function VerlustMelden({ weeks = [], toast, an, maAn, akteur, schreibRechte }) {
  const ak = akteur || verlaufAkteur() || {};
  const darf = darfSchreiben("material", clean(ak.drole), schreibRechte || schreibRechteAktuell());
  const [offen, setOffen] = useState(false);
  if (!verlustNachtraeglichAn({ an }) || !darf) return null;
  return (<>
    <button type="button" className="btn-ghost sm" data-anker="material-verlust-melden" onClick={() => setOffen(true)}>{zeichen("⚠")} {tt(VERLUST_TEXTE.knopf)}</button>
    {offen && <VerlustBlatt weeks={weeks} toast={toast} akteur={ak} onClose={() => setOffen(false)} />}{verlustMaAn({ an: maAn }) && <VerlustMaBuero weeks={weeks} toast={toast} akteur={ak} />}
  </>);
}

export function VerlustBlatt({ weeks = [], toast, akteur, onClose, daten: datenVorgabe = null, vorgabe = null, onGebucht = null }) {
  const q = useQuery({ queryKey: ["material", "inventar"], queryFn: () => materialRepository.uebersicht(), enabled: !datenVorgabe });
  const d = datenVorgabe || q.data || {};
  const inventar = d.inventar || [], bewegungen = d.bewegungen || [], verluste = d.verlusteNachtraeglich || [];
  const heute = berlinTag(new Date());
  const vg = vorgabe || {}; const [bs, setBs] = useState(clean(vg.baustelle)), [artikelId, setArtikelId] = useState(clean(vg.artikelId)), [menge, setMenge] = useState(vg.menge != null ? String(vg.menge) : "1");   /* volet MA : la déclaration du MA pré-remplit la feuille, le bureau la relit */
  const [feststellung, setFeststellung] = useState(clean(vg.feststellungsDatum) || heute), [vermutet, setVermutet] = useState("");
  const [grund, setGrund] = useState(clean(vg.grund)), [empf, setEmpf] = useState(null), [foto, setFoto] = useState(null);
  const [fehler, setFehler] = useState(""), [busy, setBusy] = useState(false), [erfolg, setErfolg] = useState("");
  const [vorbereitung, setVorbereitung] = useState(false);   // AUDIT 08.12 (G6) : l'envoi attend la photo en préparation
  const [verschuldet, setVerschuldet] = useState(false); const verschuldetFrage = verlustVerschuldetAn();   // C14 (vague 2)
  const baustellen = useMemo(() => verlustBaustellen({ bewegungen, weeks, verluste }), [bewegungen, weeks, verluste]);
  const artikel = inventar.find((a) => a.id === artikelId) || null;
  const lage = verlustLage(artikel, bewegungen, bs, { verbrauch: d.verbrauch || null });
  const vorschlag = artikel && clean(bs) ? verlustEmpfaengerVorschlag(bewegungen, artikelId, bs) : null;
  const empfName = empf == null ? (vorschlag ? vorschlag.name : "") : empf;
  const weg = !artikel || !clean(bs) ? null : lage.draussen > 0 ? "ausgabe" : "nachtraeglich";
  const meineVerluste = verluste.filter((v) => !v.storniert).slice(-5).reverse();

  // A6 24.12 : une clef par déclaration, gardée tant que l'envoi n'a pas réussi. La réponse du serveur perdue, la personne
  // reclique : la porte rend la perte déjà écrite. Avant, le stock baissait deux fois. Un contenu changé reçoit une clef neuve.
  const laeuft = useRef(false), rufRef = useRef(null);
  const senden = async (fo = null) => {
    if (busy || laeuft.current) return;
    if (vorbereitung) { setFehler(tt("Datei wird vorbereitet …")); return; }   // G6
    const f = weg === "ausgabe" ? (!clean(grund) ? VERLUST_TEXTE.grundPflicht : null)
      : verlustNachtraeglichFehler({ artikel, baustelle: bs, menge, grund, imLager: lage.imLager, feststellung, vermutet, heute });
    if (f) { setFehler(tt(f)); return; }
    const sig = JSON.stringify([artikelId, clean(bs), menge, clean(grund), feststellung, vermutet, clean(empfName), vg.id || null]);
    if (!rufRef.current || rufRef.current.sig !== sig) rufRef.current = { sig, id: "vl-" + neueId() };
    laeuft.current = true; setBusy(true); setFehler("");
    try {
      let fotoId = null, ohneNetz = false;
      if (foto) { const id = neueId(); const r = await anhangOderOhneNetz(id, foto); if (r.gespeichert) fotoId = id; else ohneNetz = true; }
      const r = await materialRepository.verlustFeststellen({ artikelId, baustelle: bs, menge, grund, wer: akteur.name || "",
        rolle: akteur.drole, feststellungsDatum: feststellung || heute, vermutetesDatum: vermutet || null,
        empfaenger: clean(empfName) || null,
        empfaengerId: vorschlag && normName(empfName) === normName(vorschlag.name) ? vorschlag.id : null,
        fotoId, fotoName: foto ? foto.name : null, clientRequestId: rufRef.current.id, meldungId: vg.id || null }); if (onGebucht) await onGebucht(r); rufRef.current = null;   // MA-04 : la clef de la reprise
      queryClient.invalidateQueries({ queryKey: ["material"] });
      const verwaltung = await verlustVerschuldetMelden({ an: verschuldetFrage, verschuldet, ref: (r && r.eintrag && r.eintrag.id) || neueId(),   // C14 (vague 2) : après la perte écrite, best-effort
        artikel, menge, baustelle: bs, traeger: clean(empfName), grund, gemeldetVon: akteur.name || "", glocke: notificationsRepository });
      folgeTun(fo); const wort = (r.weg === "ausgabe" ? "✓ " + tt("Verlust gebucht — Bestand abgeschrieben") : "✓ " + tt("Verlust nachträglich gebucht — Bestand abgeschrieben"))
        + (ohneNetz ? " · " + tt("Foto ohne Netz nicht hochgeladen") : "") + (verwaltung ? " · " + tt("Verwaltung informiert") : "");
      if (toast && !(verlustLohnabzugAn() && darfVorschlagen(akteur.drole) && clean(empfName) && !vg.id)) { toast(wort, ohneNetz ? "warn" : undefined); onClose && onClose(); }   // mit Empfänger bleibt das Blatt offen : der Verlust steht darunter, « Lohnabzug vorschlagen » ist ein Tipp
      else { setErfolg(wort); setGrund(""); setFoto(null); setVerschuldet(false); }   // Lage n'a pas de toast : la feuille le dit elle-même
    } catch (e) { setFehler(klartextBreit(tt(e.message))); }
    finally { laeuft.current = false; setBusy(false); }
  };
  const foV = weg && +String(menge).replace(",", ".") > 0 ? folgeFuer(weg === "ausgabe" ? "mat_verlust" : "mat_verlust_lager", { artikelId, menge, baustelle: bs, person: empfName }, "Verlust buchen") : null;
  const stornieren = async (v) => {
    const fo = folgeFuer("mat_verlust_storno", { artikelId: v.artikelId, menge: v.menge, bewegungId: v.bewegungId || null }, "Stornieren"), a = await frage({ folgen: fo, titel: tt("Verlust stornieren"), text: `${v.artikel} · ${v.baustelle} · ${v.menge}`, gefahr: false,
      eingabe: { label: tt("Grund des Stornos (Pflicht)"), pflicht: true }, okLabel: tt("Stornieren") });
    if (!a || !a.ok || !clean(a.text)) return; const g = a.text;
    try { await materialRepository.verlustNachtraeglichStornieren(v.id, akteur.name || "", g, { rolle: akteur.drole }); await vorschlagMitStorno(v.id, { wer: akteur.name || "", rolle: akteur.drole });
      queryClient.invalidateQueries({ queryKey: ["material"] }); folgeTun(fo); toast && toast("✓ " + tt("Verlust storniert — Bestand zurückgebucht")); }
    catch (e) { toast && toast(tt(e.message), "err"); }
  };

  return (
    <div className="modal-bg" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="modal mat-aktion-sheet" data-anker="material-verlust-blatt" onClick={(e) => e.stopPropagation()}>
        <div className="modal-h"><b>{zeichen("⚠")} {tt(VERLUST_TEXTE.titel)}</b><button className="m-x" aria-label="Schließen" onClick={onClose}>{tt("×")}</button></div>
        <div className="modal-b">
          <label className="lbl">{tt("Baustelle")} * <span className="hint mat-lbl-zusatz">{tt("auch abgeschlossene und vergangene")}</span>
            <input className="inp" list="material-verlust-bs" value={bs} onChange={(e) => { setBs(e.target.value); setEmpf(null); }} placeholder={tt("Baustelle suchen …")} data-anker="material-verlust-baustelle" />
            <datalist id="material-verlust-bs">{baustellen.map((b) => <option key={b} value={b} />)}</datalist></label>
          <label className="lbl">{tt("Artikel")} *
            <JosanWahl className="inp" value={artikelId} onChange={(e) => { setArtikelId(e.target.value); setEmpf(null); }} data-anker="material-verlust-artikel">
              <option value="">{tt("— Artikel wählen —")}</option>
              {[...inventar].sort((a, b) => String(a.name).localeCompare(String(b.name), "de")).map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
            </JosanWahl></label>
          {weg && <div className={"hint" + (weg === "ausgabe" ? "" : " orange")} data-anker="material-verlust-weg" data-weg={weg}>
            {weg === "ausgabe" ? tt(verlustText("offen", { menge: lage.draussen })) : tt(VERLUST_TEXTE.nachtraeglich) + " " + tt("Im Lager:") + " " + lage.imLager}</div>}
          <label className="lbl">{tt("Menge")} *<input className="inp" inputMode="decimal" value={menge} onChange={(e) => setMenge(e.target.value)} data-anker="material-verlust-menge" /></label>
          <label className="lbl">{tt("Datum der Feststellung")}<DatumFeld className="inp" max={heute} value={feststellung} onChange={(e) => setFeststellung(e.target.value)} /></label>
          <label className="lbl">{tt("Vermutetes Verlustdatum (optional)")}<DatumFeld className="inp" max={heute} value={vermutet} onChange={(e) => setVermutet(e.target.value)} /></label>
          <label className="lbl">{tt("Grund des Verlusts (Pflicht)")}<textarea className="inp ta" rows={3} value={grund} onChange={(e) => setGrund(e.target.value)} data-anker="material-verlust-grund" /></label>
          <label className="lbl">{tt("Empfänger (optional)")}<input className="inp" value={empfName} onChange={(e) => setEmpf(e.target.value)} placeholder={vorschlag ? vorschlag.name : ""} /></label>
          {verschuldetFrage && clean(empfName) && <label className="lbl" data-anker="material-verlust-verschuldet"><input type="checkbox" checked={verschuldet} onChange={(e) => setVerschuldet(e.target.checked)} /> {tt("Verschuldet — an die Verwaltung zur Entscheidung (mit Wert, kein automatischer Lohnabzug)")}</label>}
          <MaterialFotoAnhang foto={foto} onFoto={setFoto} onFehler={(m) => setFehler(tt(m))} vorbereitung={vorbereitung} onVorbereitung={setVorbereitung} />
          {erfolg && <div className="hint" role="status" data-anker="material-verlust-erfolg">{erfolg}</div>}
          {fehler && <div className="hint rot" role="alert" data-anker="material-verlust-fehler">{fehler}</div>}
          {foV ? <FolgenTor geste="haus" folge={foV} onTun={(fo) => (busy || vorbereitung || !clean(grund) ? false : (senden(fo), true))} /> : null}
          <button type="button" className="btn-prim" disabled={busy || vorbereitung} title={vorbereitung ? tt("Datei wird vorbereitet …") : undefined} data-anker="material-verlust-senden" onClick={() => senden()}>{tt("Verlust buchen")}</button>
          {meineVerluste.length > 0 && <div className="hint" data-anker="material-verlust-liste"><b>{tt("Zuletzt nachträglich gemeldet")}</b>
            {meineVerluste.map((v) => <div key={v.id}>{v.artikel} · {v.baustelle} · {v.menge} — {v.grund}
              <button type="button" className="linkbtn" data-anker="material-verlust-storno" onClick={() => stornieren(v)}>{tt("Stornieren")}</button></div>)}</div>}
          <VerlustLohnabzug material={d} akteur={akteur} melden={(m, art) => (toast ? toast(m, art) : art === "err" ? setFehler(m) : setErfolg(m))} />
        </div>
      </div>
    </div>);
}

/** VOLET MA — la liste du bureau : les déclarations des MA encore ouvertes. « Übernehmen » ouvre la feuille
 *  H-MAT pré-remplie (le Bestand ne baisse qu'à ce moment) ; « Ablehnen » exige un motif. */
export function VerlustMaBuero({ weeks = [], toast, akteur, daten: datenVorgabe = null }) {
  const q = useQuery({ queryKey: ["material", "inventar"], queryFn: () => materialRepository.uebersicht(), enabled: !datenVorgabe });
  const d = datenVorgabe || q.data || {};
  const offene = offeneVerlustMaMeldungen(d.verlustMeldungenMa || [], d.verlustMeldungenMaEntscheid || []);
  const [liste, setListe] = useState(false), [blatt, setBlatt] = useState(null);
  if (!offene.length && !blatt) return null;
  const opt = { wer: akteur.name || "", rolle: akteur.drole };
  const ablehnen = async (m) => {
    const a = await frage({ titel: tt("Verlustmeldung ablehnen"), text: `${m.artikel} · ${m.baustelle} · ${m.menge} · ${m.gemeldetVon}`, gefahr: false,
      eingabe: { label: tt(VERLUST_MA_TEXTE.ablehnGrund), pflicht: true }, okLabel: tt("Ablehnen") });
    if (!a || !a.ok || !clean(a.text)) return;
    try { await materialRepository.verlustMaEntscheiden(m.id, { ...opt, entscheid: "abgelehnt", grund: a.text });
      queryClient.invalidateQueries({ queryKey: ["material"] }); toast && toast("✓ " + tt("Verlustmeldung abgelehnt")); }
    catch (e) { toast && toast(tt(e.message), "err"); }
  };
  const uebernommen = async (m, r) => {
    await materialRepository.verlustMaEntscheiden(m.id, { ...opt, entscheid: "uebernommen", verlustId: r && r.eintrag && r.eintrag.id });
  };
  return (<>
    <button type="button" className="btn-ghost sm" data-anker="material-verlust-ma-liste-knopf" onClick={() => setListe(true)}>{zeichen("⚠")} {tt(VERLUST_MA_TEXTE.buero)} ({offene.length})</button>
    {liste && !blatt && <div className="modal-bg" role="dialog" aria-modal="true" onClick={() => setListe(false)}>
      <div className="modal mat-aktion-sheet" data-anker="material-verlust-ma-liste" onClick={(e) => e.stopPropagation()}>
        <div className="modal-h"><b>{zeichen("⚠")} {tt(VERLUST_MA_TEXTE.buero)}</b><button className="m-x" aria-label="Schließen" onClick={() => setListe(false)}>{tt("×")}</button></div>
        <div className="modal-b">
          {offene.map((m) => <div key={m.id} className="drow" data-anker="material-verlust-ma-meldung">
            <div><b>{m.artikel}</b> · {m.baustelle} · {m.menge} — {m.gemeldetVon} · {berlinTag(new Date(m.gemeldetAm || Date.now()))}<div className="hint">{m.grund}</div></div>
            <button type="button" className="btn-prim sm" data-anker="material-verlust-ma-uebernehmen" onClick={() => setBlatt(m)}>{tt("Übernehmen")}</button>
            <button type="button" className="btn-ghost sm" data-anker="material-verlust-ma-ablehnen" onClick={() => ablehnen(m)}>{tt("Ablehnen")}</button></div>)}
        </div>
      </div>
    </div>}
    {blatt && <VerlustBlatt weeks={weeks} toast={toast} akteur={akteur} daten={datenVorgabe} vorgabe={blatt}
      onGebucht={(r) => uebernommen(blatt, r)} onClose={() => { setBlatt(null); setListe(false); }} />}
  </>);
}
