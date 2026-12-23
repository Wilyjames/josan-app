// ============================================================
//  VerlustMaMelden — H-MAT-VERLUST · VOLET MA (12.11.2026, réponse du propriétaire).
//  Dans l'app du MA (MaterialMaBereich) : « Verlust melden » ouvre une feuille
//  courte — Baustelle (celles où il a eu du matériel, passées comprises),
//  Artikel, Menge, Grund (Pflicht), date de constatation, photo facultative.
//  C'est une DÉCLARATION au bureau : le Bestand ne bouge pas ici.
//  Rendu NUL si l'une des deux clés est éteinte (verlustMaAn) ou en lecture
//  seule : l'écran MA d'aujourd'hui, à l'identique.
// ============================================================
import { klartextBreit } from "../../../lib/klartextBreit.js"; import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { tt } from "../../../i18n.js";
import { clean } from "../../../lib/format.js";
import { berlinTag } from "../../../lib/dates.js";
import { anhangOderOhneNetz } from "../../../lib/files.js"; import { WARTET_TEXT, wartetInSchlange } from "../../../lib/ehrlicheRueckmeldung.js";   // MA-TELEFON 23.12
import { queryClient } from "../../../data/queryClient.js";
import { materialRepository } from "../repository.js";
import { normName, meinMaterial } from "../logic.js";
import { auditFix1208An } from "../../fuhrpark/auditFix1208.js";   // AUDIT 08.12 (C8, clé fuhrpark:audit_fix_1208)
import MaterialFotoAnhang from "./MaterialFotoAnhang.jsx";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx"; import DatumFeld from "../../../components/DatumFeld.jsx";   // jamais « tt.mm.jjjj » nu (agenten-datumfeld ③)
import { verlustMaAn, verlustMaBaustellen, verlustMaFehler, verlustMaStand, VERLUST_MA_TEXTE } from "../verlustNachtraeglich.js";

const neueId = () => (typeof crypto !== "undefined" && crypto.randomUUID) ? crypto.randomUUID() : "vm-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

/** Le bouton seul : rien si le volet est éteint, en lecture seule, ou sans nom. */
export default function VerlustMaMelden({ maName = "", maId = null, weeks = [], toast, nurLesen = false, an, daten }) {
  const [offen, setOffen] = useState(false);
  if (nurLesen || !clean(maName) || !verlustMaAn({ an })) return null;
  return (<>
    <button type="button" className="btn-ghost sm no-print" data-anker="ma-material-verlust-melden" onClick={() => setOffen(true)}>⚠ {tt(VERLUST_MA_TEXTE.knopf)}</button>
    {offen && <VerlustMaBlatt maName={maName} maId={maId} weeks={weeks} toast={toast} daten={daten} onClose={() => setOffen(false)} />}
  </>);
}

export function VerlustMaBlatt({ maName, maId = null, weeks = [], toast, onClose, daten: datenVorgabe = null }) {
  const q = useQuery({ queryKey: ["material", "inventar"], queryFn: () => materialRepository.uebersicht(), enabled: !datenVorgabe });
  const d = datenVorgabe || q.data || {};
  const inventar = d.inventar || [], bewegungen = d.bewegungen || [];
  const heute = berlinTag(new Date());
  const [bs, setBs] = useState(""), [artikelId, setArtikelId] = useState(""), [menge, setMenge] = useState("1");
  const [feststellung, setFeststellung] = useState(heute), [grund, setGrund] = useState(""), [foto, setFoto] = useState(null);
  const [fehler, setFehler] = useState(""), [busy, setBusy] = useState(false), [erfolg, setErfolg] = useState("");
  const [vorbereitung, setVorbereitung] = useState(false);   // AUDIT 08.12 (G6) : l'envoi attend la photo en préparation
  const [ruf] = useState(neueId);   // une déclaration = un clientRequestId : un double appui ne double rien
  const baustellen = useMemo(() => verlustMaBaustellen({ bewegungen, weeks, maName }), [bewegungen, weeks, maName]);
  const artikel = inventar.find((a) => a.id === artikelId) || null;
  // AUDIT 08.12 (C8, clé) : ce que le MA a chez lui vient en tête de la liste ; un seul chantier se pré-remplit.
  const c8 = auditFix1208An();
  const beiMirIds = useMemo(() => (c8 ? new Set(meinMaterial(inventar, bewegungen, maName).map((m) => m.artikelId)) : new Set()), [c8, inventar, bewegungen, maName]);
  const bsAnzeige = bs || (c8 && baustellen.length === 1 ? baustellen[0] : "");
  const meine = (d.verlustMeldungenMa || []).filter((m) => m && normName(m.gemeldetVon) === normName(maName)).slice(-5).reverse();
  const entscheide = d.verlustMeldungenMaEntscheid || [];

  const senden = async () => {
    if (busy || erfolg) return;
    if (vorbereitung) { setFehler(tt("Datei wird vorbereitet …")); return; }   // G6
    const f = verlustMaFehler({ artikel, baustelle: bsAnzeige, menge, grund, feststellung, heute });
    if (f) { setFehler(tt(f)); return; }
    setBusy(true); setFehler("");
    try {
      let fotoId = null, ohneNetz = false;
      if (foto) { const id = neueId(); const r = await anhangOderOhneNetz(id, foto); if (r.gespeichert) fotoId = id; else ohneNetz = true; }
      await materialRepository.verlustMaMelden({ artikelId, baustelle: bsAnzeige, menge, grund, feststellungsDatum: feststellung || heute,
        fotoId, fotoName: foto ? foto.name : null, wer: maName, maId, clientRequestId: ruf });
      queryClient.invalidateQueries({ queryKey: ["material"] });
      const wort = (wartetInSchlange("state:material") ? "⏳ " + tt(WARTET_TEXT) : "✓ " + tt(VERLUST_MA_TEXTE.gesendet)) + (ohneNetz ? " · " + tt("Foto ohne Netz nicht hochgeladen") : "");
      setErfolg(wort);
      if (toast) { toast(wort, ohneNetz ? "warn" : undefined); onClose && onClose(); }
    } catch (e) { setFehler(klartextBreit(tt(e.message))); }
    finally { setBusy(false); }
  };
  const standWort = (m) => { const e = verlustMaStand(m, entscheide); return e ? tt(VERLUST_MA_TEXTE[e.entscheid] || e.entscheid) + (e.grund ? " — " + e.grund : "") : tt(VERLUST_MA_TEXTE.offen); };

  return (
    <div className="modal-bg" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="modal mat-aktion-sheet" data-anker="ma-material-verlust-blatt" onClick={(e) => e.stopPropagation()}>
        <div className="modal-h"><b>⚠ {tt(VERLUST_MA_TEXTE.titel)}</b><button className="m-x" aria-label="Schließen" onClick={onClose}>{tt("×")}</button></div>
        <div className="modal-b">
          <div className="hint" data-anker="ma-material-verlust-hinweis">{tt(VERLUST_MA_TEXTE.hinweis)}</div>
          <label className="lbl">{tt("Baustelle")} *
            <input className="inp" list="ma-material-verlust-bs" value={bsAnzeige} onChange={(e) => setBs(e.target.value)} placeholder={tt("Baustelle suchen …")} data-anker="ma-material-verlust-baustelle" />
            <datalist id="ma-material-verlust-bs">{baustellen.map((b) => <option key={b} value={b} />)}</datalist></label>
          <label className="lbl">{tt("Artikel")} *
            <JosanWahl className="inp" value={artikelId} onChange={(e) => setArtikelId(e.target.value)} data-anker="ma-material-verlust-artikel">
              <option value="">{tt("— Artikel wählen —")}</option>
              {c8 && beiMirIds.size > 0
                ? <><optgroup label={tt("Bei mir")}>{[...inventar].filter((a) => beiMirIds.has(a.id)).sort((a, b) => String(a.name).localeCompare(String(b.name), "de")).map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}</optgroup>
                  <optgroup label={tt("Weitere Artikel")}>{[...inventar].filter((a) => !beiMirIds.has(a.id)).sort((a, b) => String(a.name).localeCompare(String(b.name), "de")).map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}</optgroup></>
                : [...inventar].sort((a, b) => String(a.name).localeCompare(String(b.name), "de")).map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
            </JosanWahl></label>
          <label className="lbl">{tt("Menge")} *<input className="inp" inputMode="decimal" value={menge} onChange={(e) => setMenge(e.target.value)} data-anker="ma-material-verlust-menge" /></label>
          <label className="lbl">{tt("Datum der Feststellung")}<DatumFeld className="inp" style={c8 ? { display: "flex", width: "100%" } : undefined} max={heute} value={feststellung} onChange={(e) => setFeststellung(e.target.value)} /></label>
          <label className="lbl">{tt("Grund des Verlusts (Pflicht)")}<textarea className="inp ta" rows={3} value={grund} onChange={(e) => setGrund(e.target.value)} data-anker="ma-material-verlust-grund" /></label>
          <MaterialFotoAnhang foto={foto} onFoto={setFoto} onFehler={(m) => setFehler(tt(m))} vorbereitung={vorbereitung} onVorbereitung={setVorbereitung} />
          {erfolg && <div className="hint" role="status" data-anker="ma-material-verlust-erfolg">{erfolg}</div>}
          {fehler && <div className="hint rot" role="alert" data-anker="ma-material-verlust-fehler">{fehler}</div>}
          <button type="button" className="btn-prim" disabled={busy || vorbereitung || !!erfolg} title={erfolg ? tt("Dieser Verlust ist bereits gemeldet.") : vorbereitung ? tt("Datei wird vorbereitet …") : ""} data-anker="ma-material-verlust-senden" onClick={senden}>{tt("Verlust melden")}</button>
          {meine.length > 0 && <div className="hint" data-anker="ma-material-verlust-meine"><b>{tt(VERLUST_MA_TEXTE.meine)}</b>
            {meine.map((m) => <div key={m.id}>{m.artikel} · {m.baustelle} · {m.menge} — {standWort(m)}</div>)}</div>}
        </div>
      </div>
    </div>);
}
