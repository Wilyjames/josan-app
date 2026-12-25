// ============================================================
//  HF-FUHRPARK-ÜBERGABE (18.11.2026) — LA FEUILLE DE SAISIE « FORMULAIRE
//  JOSAN » (sous `fuhrpark:protokoll_josan_formular`, AUS = la feuille
//  d'aujourd'hui, `FahrzeugProtokollSheet`, inchangée).
//
//  Les six rubriques du papier, dans l'ordre. Les gardes d'aujourd'hui restent
//  celles de la porte (`protokollFehler`, TÜV, Führerschein, chevauchement
//  T08, Q58) : cette feuille les montre tôt, la porte les rejuge. Les cases
//  obligatoires ne sont PAS pré-cochées ; sans elles, le bouton refuse ET la
//  porte refuse (`formularFehler`, repository.js#protokollAnlegen).
//  Hors de `components/` : un composant de plus là-bas entrerait au banc
//  « rendu hors ligne » sans défaut ; il est monté par l'aiguillage de
//  FahrzeugProtokollSheet.
// ============================================================
import FolgenTor from "../zwillingFolgen/FolgenTor.jsx"; import { folgeFuer, folgeTun } from "../zwillingFolgen/folge.js";   // A4 25.12 : die Folge vor jeder Geste
import { useRef, useState } from "react"; import { fz4Toast, fzI } from "./fzIkon.jsx";   // M12 lot 3 · F4 (clé fuhrpark:glocke_lot3_1205 ; AUS : les emoji d'hier) ; lot 4 (clé fuhrpark:emoji_lot4_1205 ; AUS : hier)
import { tt } from "../../i18n.js"; import DatumZeitFeld from "../../components/DatumZeitFeld.jsx";   // N4 (13.12, app-B BAS) : plus de datetime-local natif
import { clean } from "../../lib/format.js";
import { saveFile } from "../../lib/files.js";
import { heuteIso } from "../../lib/dates.js";
import { dialogA11y } from "../../lib/dialogFokus.js";
import { klartextBreit } from "../../lib/klartextBreit.js";
import SignaturPad from "../../components/SignaturPad.jsx";
import ZahlFeld from "../../components/ZahlFeld.jsx";
import { auditFix1208An } from "./auditFix1208.js";   // AUDIT 08.12 (C4, clé fuhrpark:audit_fix_1208)
import { rueckholungOffen } from "./austrittRueckholung1223.js"; import { fuehrerscheinSperrGrund, fuehrerscheinSperreHinweis } from "./logic.js"; import FsEintragen1223 from "./components/FsEintragen1223.jsx";
import { laufendePeriodeDesFahrers, fuehrerscheinStatus, fuehrerscheinSperre, letztesProtokoll, tuevSperrGrund, protokollFehler, protokollZuordnungMeldung } from "./logic.js";
import { uebernahmeStatusSperre, rueckgabeFremdSperre, startArtFuer } from "./qrSperren.js";   // AUDIT 08.12 (G2, G3)
import { protokollDatumAn, protokollZeitFehler, lokalNachIso, isoNachLokal, NACHTRAG_AB_MIN } from "./protokollZeit.js";
import { fotosVorbereiten, fotosAblegen, FZ_FOTOS_MAX, FZ_FOTO_OHNE_NETZ_TEXT, fotoWartetZusatz } from "./fotoAnhang.js";
import { zeitText } from "./fahrzeugAkte.js";
import {
  KOPF, UNTERTITEL, ABSCHNITT_1, ABSCHNITT_2, ABSCHNITT_3, ABSCHNITT_4, ABSCHNITT_5, ABSCHNITT_6, UNTERSCHRIFTEN, FUSS,
  TANK_KRANZ, ZUSTAND_STUFEN, ZUSTAND_ZEILEN, AUSSTATTUNG, ZULASSUNG_ART, BESTAETIGUNGEN, FORMULAR_VERSION,
  pflichtBestaetigungen, titelFuer, formularFehler, zustandText,
} from "./josanFormular.js";
import { josanStil } from "./josanStil.js";
import { LOGO } from "../../lib/logo.js";

const uid = () => ((typeof crypto !== "undefined" && crypto.randomUUID) ? crypto.randomUUID() : "id-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8));

/** Une case à cocher du papier (☐ / ☒), vraie case de formulaire. */
function Kreuz({ checked, onChange, children, name, anker }) {
  return (
    <label className="jf-kreuz" data-anker={anker}>
      <input type="checkbox" name={name} checked={!!checked} onChange={(e) => onChange(e.target.checked)} />
      <span>{children}</span>
    </label>
  );
}

export default function JosanProtokollSheet({ fahrzeug, fp, mitarbeiter = [], wer, rolle = null, selbst = false, maVorgabe = null, toast, onClose, fsRolle = "" }) {
  josanStil();
  const letzte = letztesProtokoll(fp.protokolle, fahrzeug.id);
  const austritt = maVorgabe ? null : rueckholungOffen(fp, fahrzeug.id), [art, setArt] = useState(() => (austritt ? "rueckgabe" : startArtFuer(letzte, fahrzeug, { maId: maVorgabe && maVorgabe.id, rolle })));   /* A4 23.12 : la personne est partie, la voiture revient */   // AUDIT 08.12 (G3)
  const zugeordnet = (() => {
    const z = laufendePeriodeDesFahrers(fp.zuordnungen, fahrzeug, heuteIso());
    const id = (z && z.mitarbeiterId) || fahrzeug.mitarbeiterId || null;
    return id ? (mitarbeiter || []).find((m) => m.id === id) || null : null;
  })();
  const [maName, setMaName] = useState(maVorgabe?.name || zugeordnet?.name || (austritt && austritt.mitarbeiterName) || "");
  const [km, setKm] = useState("");
  const [tank, setTank] = useState("");
  const [f, setF] = useState(() => ({
    uebergabeort: "Betrieb", rueckgabeGeplant: "", uebergeber: selbst ? "" : (wer || ""), modell: [fahrzeug.name, fahrzeug.modell].filter(Boolean).join(" · "),
    fin: "", schluesselAnzahl: "", zustand: {}, ausstattung: {}, zulassungArt: null, bemerkungen: "", keineVorschaeden: false, schaedenDokumentiert: false,
    bestaetigt: { fuehrerschein: false, sauberkeit: false, haftung: false },
  }));
  const setze = (k, v) => setF((x) => ({ ...x, [k]: v }));
  const setzeIn = (k, kk, v) => setF((x) => ({ ...x, [k]: { ...(x[k] || {}), [kk]: v } }));
  const [sigMa, setSigMa] = useState(null);
  const [sigFirma, setSigFirma] = useState(null);
  const [skizze, setSkizze] = useState(null);
  const [fotos, setFotos] = useState([]);
  const [busy, setBusy] = useState(false);
  const [fehler, setFehler] = useState("");
  const [zeitAn] = useState(() => protokollDatumAn()); const [offenSeit] = useState(() => Date.now());
  const [zeitLokal, setZeitLokal] = useState(""); const [zeitGrund, setZeitGrund] = useState("");
  const zeitIso = zeitAn && zeitLokal ? lokalNachIso(zeitLokal) : null;
  const nachtrag = !!zeitIso && Date.parse(zeitIso) < offenSeit - NACHTRAG_AB_MIN * 60000;
  const laeuft = useRef(false); const geste = useRef(null); const fond = useRef(false);

  const ma = maVorgabe || (mitarbeiter || []).find((m) => clean(m.name).toLowerCase() === clean(maName).toLowerCase()) || null;
  const fsAkte = (fp.fuehrerscheine || {})[ma?.id];
  const fs = fuehrerscheinStatus(fsAkte);
  const tuevSperre = tuevSperrGrund(fahrzeug);
  const t = titelFuer(art);
  const uebernahme = art === "uebernahme";
  // Übernahme : le MA reçoit (empfangende Person), le Fuhrpark remet. Rückgabe : l'inverse.
  const pflicht = pflichtBestaetigungen(art);
  const allesBestaetigt = pflicht.every((k) => f.bestaetigt[k] === true);
  // AUDIT 08.12 (G2, G3) : Werkstatt / stillgelegt et la Rückgabe d'un autre — la porte les refuse ; dits et fermés ici, avant la signature.
  const statusSperre = uebernahme ? uebernahmeStatusSperre(fahrzeug) : null;
  const rueckSperre = !uebernahme ? rueckgabeFremdSperre(fahrzeug, { maId: ma && ma.id, rolle }) : null;
  const gesperrt = !!statusSperre || !!rueckSperre || (uebernahme && !!tuevSperre) || (uebernahme && (ma || maName) && !fs.fahrbereit);

  const formular = () => ({ ...f, version: FORMULAR_VERSION, empfaenger: uebernahme ? (ma?.name || maName) : (f.uebergeber || null), uebergeber: uebernahme ? f.uebergeber : (ma?.name || maName) });

  const speichern = async (fo = null) => {
    if (laeuft.current) return;
    laeuft.current = true; setBusy(true); setFehler("");
    try {
      if (statusSperre) throw new Error(statusSperre); if (rueckSperre) throw new Error(rueckSperre);   // G2/G3
      const fF = formularFehler(art, formular());
      if (fF) throw new Error(fF);
      if (!clean(tank)) throw new Error("Tankstand / Ladestand ankreuzen");
      if (!sigMa) throw new Error(`${uebernahme ? UNTERSCHRIFTEN.empfaenger : UNTERSCHRIFTEN.uebergeber} ist Pflicht`);
      const zustand = zustandText(f);
      const vorab = protokollFehler({ fahrzeugId: fahrzeug.id, maName: ma?.name || maName, art, km, zustand, bedingungenOk: f.bestaetigt.haftung, schaedenUebernahme: f.bestaetigt.haftung, unterschriftId: "vorab" }, fp.protokolle);
      if (vorab) throw new Error(vorab);
      if (zeitAn && zeitLokal && !zeitIso) throw new Error("Ungültiger Zeitpunkt für das Protokoll");
      const zFehler = zeitIso ? protokollZeitFehler({ fahrzeugId: fahrzeug.id, art, maId: ma?.id || null, maName: ma?.name || maName, km, zeitpunkt: zeitIso, zeitpunktGrund: zeitGrund }, fp.protokolle) : null;
      if (zFehler) throw new Error(zFehler);
      const unterschriftId = uid(); if (!geste.current) geste.current = "pv-" + unterschriftId;
      await saveFile(unterschriftId, { name: `Unterschrift-${fahrzeug.kennzeichen}-${art}.png`, type: "image/png", data: sigMa });
      let unterschriftUebergeberId = null, skizzeId = null;
      if (sigFirma) { unterschriftUebergeberId = uid(); await saveFile(unterschriftUebergeberId, { name: `Unterschrift-Fuhrpark-${fahrzeug.kennzeichen}-${art}.png`, type: "image/png", data: sigFirma }); }
      if (skizze) { skizzeId = uid(); await saveFile(skizzeId, { name: `Schadensskizze-${fahrzeug.kennzeichen}-${art}.png`, type: "image/png", data: skizze }); }
      const fzFotos = fotos.length ? await fotosAblegen(fotos, `Foto-${fahrzeug.kennzeichen}-${art}`) : { ids: [], ohneNetz: false };
      const r = await fp.protokollAnlegen({ ...(zeitIso ? { zeitpunkt: zeitIso, zeitpunktGrund: zeitGrund } : {}), fahrzeugId: fahrzeug.id, maId: ma?.id || null, maName: ma?.name || maName,
        art, km, tank, zustand, maengel: clean(f.bemerkungen) || null, bedingungen: ABSCHNITT_6.haftung, bedingungenOk: f.bestaetigt.haftung, schaedenUebernahme: f.bestaetigt.haftung,
        selbstAbholung: selbst, unterschriftId, wer, rolle, fotoIds: fzFotos.ids, clientRequestId: geste.current,
        formular: { ...formular(), unterschriftUebergeberId, skizzeId } });
      if (fzFotos.ohneNetz) toast && toast(fz4Toast("⚠", tt(FZ_FOTO_OHNE_NETZ_TEXT)), "warn");
      const zm = protokollZuordnungMeldung(r && r.zuordnung);
      const zText = zm ? tt(zm.vorlage).replace(/\{(\w+)\}/g, (_, k) => (k in zm.werte ? zm.werte[k] : "{" + k + "}")) : "";
      toast && toast(fz4Toast("✓", tt(uebernahme ? "Fahrzeug übernommen — Protokoll unterschrieben" : "Fahrzeug zurückgegeben — Protokoll unterschrieben") + (zText ? " · " + zText : "") + fotoWartetZusatz(fzFotos, tt)), fzFotos.wartend || (zm && zm.art === "warn") ? "warn" : undefined);   // audit L6 : la photo qui attend le réseau se dit
      folgeTun(fo); onClose && onClose();
    } catch (e) {
      setFehler(klartextBreit(tt(e && e.message ? e.message : "Nicht gespeichert")));
      toast && toast(tt(e && e.message ? e.message : "Nicht gespeichert"), "err");
    } finally { laeuft.current = false; setBusy(false); }
  };

  const zeile = (label, inhalt, anker) => <div className="jf-zeile" data-anker={anker}><span className="jf-l">{tt(label)}</span><div className="jf-w">{inhalt}</div></div>;
  return (
    <div className="modal-bg" onMouseDown={(e) => { fond.current = e.target === e.currentTarget; }}>
      <div className="modal jf-sheet" {...dialogA11y(t.titel)} onClick={(e) => e.stopPropagation()} data-anker="fz-josan-formular" data-art={art}>
        <div className="modal-h"><b>{tt(t.titel)} · {fahrzeug.kennzeichen}</b><button type="button" className="m-x" aria-label={tt("Schließen")} onClick={onClose}>×</button></div>
        <div className="modal-b">
          <div className="jf-kopf"><img src={LOGO} alt="Josan-Bahnbetrieb" className="jf-logo" /><div className="jf-firma"><b>{KOPF.firma}</b><span>{KOPF.adresse}</span><span>{KOPF.kontakt}</span></div></div>
          <h3 className="jf-titel">{t.titel}</h3><p className="jf-unter">{UNTERTITEL}</p>
          <div className="seg2" style={{ margin: "8px 0" }}>
            <button type="button" className={uebernahme ? "on" : ""} onClick={() => { setFehler(""); setArt("uebernahme"); }}>{fzI("➡")}{tt("Übergabe")}</button>
            <button type="button" className={!uebernahme ? "on" : ""} onClick={() => { setFehler(""); setArt("rueckgabe"); }}>{fzI("↩")}{tt("Rückgabe")}</button>
          </div>
          {uebernahme && tuevSperre && <div className="okrow warte">{fzI("⛔")}<span><b>{tt(tuevSperre.wort)} {tuevSperre.datum}</b> — {tt(tuevSperre.hinweis)}</span></div>}
          {(statusSperre || rueckSperre) && <div className="okrow warte" data-anker="fuhrpark-protokoll-sperre">{fzI("⛔")}<span><b>{tt(statusSperre || rueckSperre)}</b></span></div>}
          {uebernahme && (ma || maName) && fuehrerscheinSperre(fs) && (auditFix1208An()
            ? (() => { const sp = fuehrerscheinSperre(fs); const g = fuehrerscheinSperrGrund(fsAkte);   // C4 (clé) : le motif et sa date, comme la feuille Fuhrpark — et quoi faire
              return <div className="okrow warte" data-anker="jf-fuehrerschein-sperre">{fzI("🪪")}<span>{tt("Führerschein")}: <b>{tt(g ? g.wort : sp.grund)}{g && g.datum ? " " + g.datum : ""}</b> — {tt("Übernahme nicht möglich")} · {tt(fuehrerscheinSperreHinweis(sp, selbst))}</span>{sp.art === "fehlt" && !selbst && fsRolle && <FsEintragen1223 fp={fp} maId={ma?.id} name={ma?.name} akte={fsAkte} drole={fsRolle} toast={toast} />}</div>; })()
            : <div className="okrow warte">{fzI("🪪")}<span>{tt("Führerschein")}: <b>{tt(fs.label)}</b> — {tt("Übernahme nicht möglich")}</span></div>)}

          <section className="jf-ab"><h4>1 {ABSCHNITT_1.titel}</h4>
            {zeile(ABSCHNITT_1.datum, zeitAn ? <><DatumZeitFeld aria-label={tt(ABSCHNITT_1.datum)} value={zeitLokal} max={isoNachLokal(new Date(offenSeit + 5 * 60000).toISOString())} onChange={(e) => setZeitLokal(e.target.value)} /><span className="hint">{tt(zeitLokal ? "Nachträglich erfasst — Erfassung und angegebene Zeit werden beide gespeichert." : "Leer = jetzt.")}</span></> : <b>{zeitText(new Date(offenSeit).toISOString())}</b>)}
            {zeitAn && nachtrag && zeile("Begründung für die nachträgliche Erfassung", <input className="inp" aria-label={tt("Begründung für die nachträgliche Erfassung")} value={zeitGrund} onChange={(e) => setZeitGrund(e.target.value)} />)}
            {zeile(ABSCHNITT_1.ort, <input className="inp" aria-label={tt(ABSCHNITT_1.ort)} value={f.uebergabeort} onChange={(e) => setze("uebergabeort", e.target.value)} />)}
            {uebernahme && zeile(ABSCHNITT_1.rueckgabe, <DatumZeitFeld aria-label={tt(ABSCHNITT_1.rueckgabe)} value={f.rueckgabeGeplant} onChange={(e) => setze("rueckgabeGeplant", e.target.value)} />)}
            {zeile(uebernahme ? ABSCHNITT_1.empfaenger : ABSCHNITT_1.uebergeber, maVorgabe ? <b>{maVorgabe.name}</b> : <><input className="inp" aria-label={tt(uebernahme ? ABSCHNITT_1.empfaenger : ABSCHNITT_1.uebergeber)} list="jf-ma" value={maName} onChange={(e) => setMaName(e.target.value)} /><datalist id="jf-ma">{(mitarbeiter || []).map((m) => <option key={m.id} value={m.name} />)}</datalist>{clean(maName) && !ma && austritt && clean(maName) === clean(austritt.mitarbeiterName) ? <span className="hint" role="status" data-anker="fz-prot-ma-austritt">{tt("Nicht mehr Mitarbeiter. Die Rückgabe ist möglich.")}</span> : clean(maName) && !ma && <span className="hint orange">{tt("Nicht in der Mitarbeiterliste — bitte einen Namen aus der Liste wählen.")}</span>}</>, "jf-ma")}
            {zeile(uebernahme ? ABSCHNITT_1.uebergeber : "Empfangende Person", <input className="inp" aria-label={tt(uebernahme ? ABSCHNITT_1.uebergeber : "Empfangende Person")} value={f.uebergeber} placeholder={tt("Name")} onChange={(e) => setze("uebergeber", e.target.value)} />)}
          </section>

          <section className="jf-ab"><h4>2 {ABSCHNITT_2.titel}</h4>
            {zeile(ABSCHNITT_2.kennzeichen, <b className="mono">{fahrzeug.kennzeichen}</b>)}
            {zeile(ABSCHNITT_2.modell, <input className="inp" aria-label={tt(ABSCHNITT_2.modell)} value={f.modell} onChange={(e) => setze("modell", e.target.value)} />)}
            {zeile(t.km, <><ZahlFeld className="inp" aria-label={tt(t.km)} min="0" nachkomma={0} value={km} onChange={(e) => setKm(e.target.value)} />{letzte && Number(letzte.km) >= 0 && <span className="hint">{fzI("📍")}{tt("Zuletzt eingetragen")}: {letzte.km} km</span>}</>, "jf-km")}
            {zeile(ABSCHNITT_2.fin, <input className="inp" aria-label={tt(ABSCHNITT_2.fin)} value={f.fin} onChange={(e) => setze("fin", e.target.value)} />)}
            {zeile(ABSCHNITT_2.tank, <div className="jf-reihe" role="radiogroup" aria-label={ABSCHNITT_2.tank}>{TANK_KRANZ.map(([v, l]) => <label key={v} className="jf-kreuz"><input type="radio" name="jf-tank" checked={tank === v} onChange={() => setTank(v)} /><span>{l}</span></label>)}</div>, "jf-tank")}
            {zeile(ABSCHNITT_2.schluessel, <ZahlFeld className="inp jf-kurz" aria-label={tt(ABSCHNITT_2.schluessel)} min="0" nachkomma={0} value={f.schluesselAnzahl} onChange={(e) => setze("schluesselAnzahl", e.target.value)} />)}
          </section>

          <section className="jf-ab"><h4>3 {t.zustand}</h4><p className="jf-hinweis">{ABSCHNITT_3.hinweis}</p>
            <div className="jf-matrix" role="table">
              <div className="jf-mz jf-mk" role="row"><span role="columnheader" />{ZUSTAND_STUFEN.map(([k, l]) => <span key={k} role="columnheader">{l}</span>)}</div>
              {ZUSTAND_ZEILEN.map(([k, l]) => <div key={k} className="jf-mz" role="row" data-anker={"jf-zustand-" + k}><span role="rowheader">{l}</span>
                {ZUSTAND_STUFEN.map(([v, vl]) => <label key={v} className="jf-zelle"><input type="radio" name={"jf-z-" + k} aria-label={`${l}: ${vl}`} checked={f.zustand[k] === v} onChange={() => setzeIn("zustand", k, v)} /></label>)}</div>)}
            </div>
          </section>

          <section className="jf-ab"><h4>4 {ABSCHNITT_4.titel}</h4>
            {AUSSTATTUNG.map(([k, l]) => <div key={k} className="jf-reihe"><Kreuz checked={f.ausstattung[k]} onChange={(v) => setzeIn("ausstattung", k, v)}>{l}</Kreuz>
              {k === "zulassung" && ZULASSUNG_ART.map(([v, vl]) => <label key={v} className="jf-kreuz"><input type="radio" name="jf-zul" checked={f.zulassungArt === v} onChange={() => setze("zulassungArt", v)} /><span>{vl}</span></label>)}</div>)}
          </section>

          <section className="jf-ab"><h4>5 {ABSCHNITT_5.titel}</h4>
            <textarea className="inp ta" aria-label={tt(ABSCHNITT_5.titel)} rows={3} value={f.bemerkungen} onChange={(e) => setze("bemerkungen", e.target.value)} />
            <div className="jf-reihe"><Kreuz checked={f.keineVorschaeden} onChange={(v) => setze("keineVorschaeden", v)}>{ABSCHNITT_5.keine}</Kreuz>
              <Kreuz checked={f.schaedenDokumentiert} onChange={(v) => setze("schaedenDokumentiert", v)}>{ABSCHNITT_5.dokumentiert}</Kreuz></div>
            <div className="jf-zeile"><span className="jf-l">{tt("Schadensskizze")}</span><div className="jf-w"><SignaturPad onChange={setSkizze} height={120} worte={["Schäden hier einzeichnen", "eingezeichnet"]} /></div></div>
            <label className="jf-zeile" data-anker="jf-fotos"><span className="jf-l">{tt("Fotos")} <span className="hint">{fotos.length}/{FZ_FOTOS_MAX}</span></span>
              <div className="jf-w"><button type="button" className="btn-ghost" disabled={busy || fotos.length >= FZ_FOTOS_MAX} title={busy ? tt("Wird gespeichert …") : fotos.length >= FZ_FOTOS_MAX ? tt("Höchstens 6 Fotos.") : undefined} onClick={(e) => e.currentTarget.nextElementSibling.click()}>📷 {tt("Foto hinzufügen")}</button>{/* MA-TELEFON 24.12 : le champ natif parlait la langue du navigateur */}<input hidden type="file" accept="image/*" multiple disabled={busy || fotos.length >= FZ_FOTOS_MAX} onChange={async (e) => { const liste = [...(e.target.files || [])]; e.target.value = ""; try { const neu = await fotosVorbereiten(liste, fotos); setFotos((a) => [...a, ...neu]); } catch (x) { setFehler(klartextBreit(tt(x.message))); } }} />
                {fotos.length > 0 && <span className="hint">{fotos.map((x) => x.name).join(" · ")}</span>}</div></label>
          </section>

          <section className="jf-ab jf-recht" data-anker="jf-abschnitt-6"><h4>6 {ABSCHNITT_6.titel}</h4>
            <p>{ABSCHNITT_6.haftung}</p>
            <p><b>{ABSCHNITT_6.sauberkeitFett}</b>{ABSCHNITT_6.sauberkeit}</p>
            <p><b>{ABSCHNITT_6.fuehrerscheinFett}</b>{ABSCHNITT_6.fuehrerschein}</p>
            <p>{ABSCHNITT_6.schluss}</p>
            <div className="jf-pflicht" data-anker="jf-bestaetigungen">
              {BESTAETIGUNGEN.filter(([k]) => pflicht.includes(k)).map(([k, l]) => <Kreuz key={k} name={"jf-b-" + k} anker={"jf-bestaetigung-" + k} checked={f.bestaetigt[k]} onChange={(v) => setzeIn("bestaetigt", k, v)}><b>{l}</b> *</Kreuz>)}
            </div>
          </section>

          <div className="jf-sig">
            {[["uebergeber", !uebernahme], ["empfaenger", uebernahme]].map(([seite, istMa]) => (
              <div key={seite} data-anker={"jf-sig-" + seite}><span className="jf-l">{UNTERSCHRIFTEN[seite]}{istMa ? " *" : ""}</span>
                {!istMa ? <SignaturPad onChange={setSigFirma} />
                  : allesBestaetigt ? <SignaturPad onChange={setSigMa} />
                  : <div className="jf-sig-zu" data-anker="jf-unterschrift-gesperrt">{tt("Erst die Bestätigungen in Abschnitt 6 ankreuzen — dann unterschreiben.")}</div>}</div>))}
          </div>
          <p className="jf-fuss">{FUSS} · {FORMULAR_VERSION}</p>
          {fehler && <div className="hint rot fp-form-fehler">{fzI("✕")}{fehler}</div>}
          {!selbst && (!uebernahme || ma) ? <FolgenTor geste="haus" folge={folgeFuer("fz_fahrer", { fahrzeugId: fahrzeug.id, maId: uebernahme ? ma.id : null, name: uebernahme ? ma.name : "" }, "Unterschreiben")} onTun={(fo) => { if (busy || !allesBestaetigt || gesperrt || !sigMa) return false; speichern(fo); return true; }} /> : null}
          <div className="kf-lt-akt">
            <button type="button" className="btn-prim btn-prim-breit" data-anker="jf-unterschreiben" disabled={busy || !allesBestaetigt || !!gesperrt} title={statusSperre || rueckSperre ? tt(statusSperre || rueckSperre) : uebernahme && tuevSperre ? `${tt(tuevSperre.wort)} ${tuevSperre.datum} — ${tt(tuevSperre.hinweis)}` : gesperrt ? tt(fs.label) : !allesBestaetigt ? tt("Erst die Bestätigungen in Abschnitt 6 ankreuzen — dann unterschreiben.") : ""} onClick={() => speichern()}>
              {fzI("✓")}{uebernahme ? tt("Übergabe verbindlich unterschreiben") : tt("Rückgabe verbindlich unterschreiben")}</button>
            <button type="button" className="btn-ghost sm" disabled={busy} onClick={onClose}>{tt("Abbrechen")}</button>
          </div>
        </div>
      </div>
    </div>
  );
}
