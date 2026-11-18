// ============================================================
//  HF-FUHRPARK-ÜBERGABE (18.11.2026) — L'AKTE DU VÉHICULE, LE PROTOCOLE EN
//  LECTURE ET LE FAHRTENBUCH DE LA FLOTTE. Sous `fuhrpark:fahrzeug_akte`
//  (AUS : chaque composant rend `null`, l'écran est celui d'avant).
//
//  LECTURE SEULE. Aucun bouton de ce fichier n'écrit : ce sont des
//  `role="button"` (comme `LeseKnopf`), donc ils traversent le garde
//  `<fieldset disabled>` du profil en lecture seule (Kraftstoff-Manager) — le
//  Wortlaut (23) : « il VOIT TOUT et ne peut RIEN modifier ». Les champs de
//  filtre viennent de l'appelant (`Eingabe` = LeseFeld), pour la même raison.
//  Aucune lecture nouvelle : tout vient de `fp` (state:fuhrpark), des fichiers
//  déjà référencés par la pièce (getFile), du Wochenplan (`data`) et des
//  Kraftstoff-Anfragen que « Fahrten je Fahrzeug » lit déjà.
// ============================================================
import { useMemo, useRef, useState } from "react";
import { tt } from "../../../i18n.js";
import { getFile } from "../../../lib/files.js";
import { allEinsaetze } from "../../../lib/woche.js";
import { dayDate, isoDay } from "../../../lib/dates.js";
import { dialogA11y } from "../../../lib/dialogFokus.js";
import DateiVorschau from "../../../components/DateiVorschau.jsx";
import { useLeitstand } from "../../kraftstoff/hooks.js";
import { fahrtenJeFahrzeug, fahrzeugNutzungssperre, fahrzeugWarnung } from "../logic.js";
import { protokollBefund } from "../fotoAnhang.js";
import {
  fahrzeugAkteAn, letzteBewegung, haltePerioden, fahrtenbuch, halterAbweichung, dauerText, zeitText,
  akteChronik, CHRONIK_TYPEN, planGegenIst, papierProtokolle, protokollDateiname,
} from "../fahrzeugAkte.js";
import { protokollPdfLaden, dateiHerunterladen } from "../protokollPdf.js";
import { fahrzeugAkteStil } from "./fahrzeugAkteStil.js";

/** Un geste de LECTURE : pas un contrôle de formulaire (traverse le garde). */
function Knopf({ className = "btn-ghost sm", onClick, children, ...rest }) {
  const los = () => onClick && onClick();
  return (
    <span className={className} role="button" tabIndex={0} {...rest}
      style={{ display: "inline-flex", alignItems: "center", gap: 4, cursor: "pointer" }}
      onClick={los} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); los(); } }}>
      {children}
    </span>
  );
}

const artWort = (p) => (p && p.art === "uebernahme" ? "Übernahme" : "Rückgabe");
const artIkon = (p) => (p && p.art === "uebernahme" ? "➡" : "↩");

/** Les Einsätze « mit Auto » du Wochenplan, comme « Fahrten je Fahrzeug ». */
function planEinsaetze(data) {
  if (!data || !data.weeks || !data.weeks.length) return [];
  return allEinsaetze(data).filter((e) => e.auto).map((e) => {
    const d = dayDate(e.monday, e.tag);
    return { id: e.id, name: e.name, auto: true, baustelle: e.baustelle, uhrzeit: e.uhrzeit, datumIso: d ? isoDay(d) : null };
  }).filter((e) => e.datumIso);
}

function Modal({ titel, onClose, children, breit = false }) {
  const fond = useRef(false);
  return (
    <div className="modal-bg" onMouseDown={(e) => { fond.current = e.target === e.currentTarget; }}
      onClick={(e) => { if (fond.current && e.target === e.currentTarget) onClose(); }}>
      <div className={"modal fz-akte" + (breit ? " gross" : "")} {...dialogA11y(titel)} onClick={(e) => e.stopPropagation()}>
        <div className="modal-h"><b>{titel}</b><button type="button" className="m-x" aria-label={tt("Schließen")} onClick={onClose}>×</button></div>
        <div className="modal-b">{children}</div>
      </div>
    </div>
  );
}

// ------------------------------------------------------------
//  ① La CARTE Übergabe/Rückgabe : dernier mouvement, écart, accès au Verlauf.
// ------------------------------------------------------------
export function UebergabeKarteAkte({ f, fp, maName, onAkte }) {
  if (!fahrzeugAkteAn()) return null;
  const letzte = letzteBewegung(fp.protokolle, f.id);
  const abw = halterAbweichung(f, fp.protokolle, maName);
  const anzahl = (fp.protokolle || []).filter((p) => p && p.fahrzeugId === f.id).length + papierProtokolle(fp.dokumente, f.id).length;
  return (
    <div className="fz-akte-karte" data-anker="fp.akte-karte" data-id={f.id}>
      <div className="fz-akte-letzte">
        {letzte ? <><b>{artIkon(letzte)} {tt(artWort(letzte))}</b> · {letzte.maName || "—"} · {zeitText(letzte.wann)}{Number.isFinite(+letzte.km) ? ` · ${letzte.km} km` : ""}{letzte.tank ? ` · ${tt("Tank")} ${letzte.tank}` : ""}</>
          : <span className="fz-akte-leer">{tt("Noch kein Übergabe-Protokoll")}</span>}
      </div>
      {abw && <div className="kf-abl kf-hinweis" data-anker="fp.akte-abweichung" data-art={abw.art}>⚠ {tt(abw.text)}</div>}
      <Knopf className="btn-ghost sm" data-anker="fp.akte-verlauf" data-id={f.id} onClick={() => onAkte(f)}>🗂 {tt("Verlauf")} ({anzahl})</Knopf>
    </div>
  );
}

// ------------------------------------------------------------
//  ② Le PROTOCOLE en lecture : tout ce que porte la pièce, et le PDF.
// ------------------------------------------------------------
export function ProtokollAnsicht({ p, fahrzeug, onClose, toast }) {
  const [vorschau, setVorschau] = useState(null);
  const [laedt, setLaedt] = useState(false);
  const b = protokollBefund(p);
  const datei = async (id, name) => {
    try { const d = await getFile(id); if (d && d.data) setVorschau({ ...d, name }); else toast && toast(tt("Datei nicht gefunden"), "err"); }
    catch (e) { toast && toast(tt((e && e.message) || "Datei nicht gefunden"), "err"); }
  };
  const herunterladen = async () => {
    if (laedt) return; setLaedt(true);
    try {
      const lies = async (id) => { try { const d = id ? await getFile(id) : null; return d && d.data ? d.data : null; } catch { return null; } };
      const [unterschrift, ...fotos] = await Promise.all([lies(p.unterschriftId), ...b.fotos.map(lies)]);
      const name = await protokollPdfLaden(p, fahrzeug, { unterschrift, fotos: fotos.filter(Boolean) });
      toast && toast("✓ " + name);
    } catch (e) { toast && toast(tt((e && e.message) || "PDF konnte nicht erstellt werden"), "err"); }
    finally { setLaedt(false); }
  };
  const zeilen = [
    [tt("Art"), `${artIkon(p)} ${tt(artWort(p))}`], [tt("Mitarbeiter"), p.maName || "—"],
    [tt("Zeitpunkt"), zeitText(p.zeitpunkt || p.ts)], ...(p.zeitpunkt ? [[tt("Erfasst"), zeitText(p.ts)], [tt("Grund"), p.zeitpunktGrund || "—"]] : []),
    [tt("Kilometerstand"), Number.isFinite(+p.km) ? `${p.km} km` : "—"], [tt("Tankstand"), p.tank || "—"],
    [tt("Zustand"), b.zustand || "—"], [tt("Mängel"), b.maengel || tt("keine")],
    [tt("Schäden/Strafen übernommen"), p.schaedenUebernahme ? tt("ja") : tt("nein")],
    [tt("Protokolliert von"), p.wer || (p.selbstAbholung ? tt("QR (ohne Manager)") : tt("Fuhrpark"))],
    [tt("Ort"), p.ort || tt("Betrieb")],
  ];
  return (
    <Modal titel={`${artWort(p)} · ${p.kennzeichen}`} onClose={onClose}>
      <div className="fz-akte-prot" data-anker="fp.akte-protokoll" data-id={p.id}>
        {p.widerrufen && <div className="kf-abl" data-anker="fp.akte-widerrufen">⛔ {tt("Widerrufen")}: {p.widerrufGrund || "—"}{p.widerrufVon ? ` · ${p.widerrufVon}` : ""}</div>}
        {p.selbstAbholung && <div className="kf-abl kf-hinweis">{tt("Per Fahrzeug-QR, ohne Manager übernommen")}</div>}
        <dl className="fz-akte-dl">{zeilen.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
        <div className="fz-akte-knoepfe">
          {p.unterschriftId ? <Knopf data-anker="fp.akte-unterschrift" onClick={() => datei(p.unterschriftId, `Unterschrift · ${p.kennzeichen} · ${p.maName}`)}>✍ {tt("Unterschrift")}</Knopf>
            : <span className="kf-chip grau">{tt("ohne digitale Unterschrift")}</span>}
          {b.fotos.map((id, i) => <Knopf key={id} data-anker="fp.akte-foto" onClick={() => datei(id, `Foto ${i + 1} · ${p.kennzeichen}`)}>📷 {tt("Foto")} {i + 1}</Knopf>)}
          <Knopf className="btn-prim sm" data-anker="fp.akte-pdf" title={protokollDateiname(p)} onClick={herunterladen}>⬇ {tt(laedt ? "Wird erstellt …" : "Herunterladen (PDF)")}</Knopf>
        </div>
        {vorschau && <DateiVorschau file={vorschau} onClose={() => setVorschau(null)} />}
      </div>
    </Modal>
  );
}

function PapierAnsicht({ d, fahrzeug, onClose, toast }) {
  const [vorschau, setVorschau] = useState(null);
  const lies = async () => { try { const x = await getFile(d.dateiId); if (!x || !x.data) throw new Error("Datei nicht gefunden"); return x; } catch (e) { toast && toast(tt((e && e.message) || "Datei nicht gefunden"), "err"); return null; } };
  const endung = (String(d.dateiName || "").match(/\.([a-z0-9]{2,5})$/i) || [null, "pdf"])[1];
  return (
    <Modal titel={`${tt("Papier-Protokoll")} · ${fahrzeug ? fahrzeug.kennzeichen : ""}`} onClose={onClose}>
      <div className="fz-akte-prot" data-anker="fp.akte-papier" data-id={d.id}>
        <dl className="fz-akte-dl">
          <div><dt>{tt("Datei")}</dt><dd>{d.dateiName || d.titel || "—"}</dd></div>
          <div><dt>{tt("Abgelegt")}</dt><dd>{zeitText(d.createdAt || d.ts)}</dd></div>
          <div><dt>{tt("Mitarbeiter")}</dt><dd>{d.maName || "—"}</dd></div>
          <div><dt>{tt("Abgelegt von")}</dt><dd>{d.wer || "—"}</dd></div>
        </dl>
        <div className="fz-akte-knoepfe">
          <Knopf data-anker="fp.akte-papier-ansehen" onClick={async () => { const x = await lies(); if (x) setVorschau({ ...x, name: d.dateiName || d.titel }); }}>👁 {tt("Ansehen")}</Knopf>
          <Knopf className="btn-prim sm" data-anker="fp.akte-papier-laden" onClick={async () => { const x = await lies(); if (x) dateiHerunterladen(x, protokollDateiname({ kennzeichen: fahrzeug && fahrzeug.kennzeichen, ts: d.createdAt || d.ts }, endung)); }}>⬇ {tt("Original herunterladen")}</Knopf>
        </div>
        {vorschau && <DateiVorschau file={vorschau} onClose={() => setVorschau(null)} />}
      </div>
    </Modal>
  );
}

// ------------------------------------------------------------
//  ③ L'AKTE du véhicule : tête (détenteur, km, carburant, alertes),
//     détenteurs successifs, plan contre réalité, chronologie filtrable.
// ------------------------------------------------------------
export function FahrzeugAkteSheet({ fahrzeug: f, fp, data, maName = (id) => id, onClose, toast, start = null }) {
  const [typ, setTyp] = useState("alle");
  const [offen, setOffen] = useState(start);
  const lt = useLeitstand({ enabled: true });
  const fahrten = useMemo(() => {
    const zeile = fahrtenJeFahrzeug({ fahrzeuge: [f], mitarbeiter: [], einsaetze: planEinsaetze(data), anfragen: lt.anfragen, zuordnungen: fp.zuordnungen, periode: "monat", ankerIso: null })[0];
    return zeile ? zeile.fahrten : [];
  }, [f, data, lt.anfragen, fp.zuordnungen]);
  const letzte = letzteBewegung(fp.protokolle, f.id);
  const halter = haltePerioden(fp.protokolle, f.id);
  const chronik = akteChronik({ fahrzeugId: f.id, protokolle: fp.protokolle, dokumente: fp.dokumente, ereignisse: fp.ereignisse, zuordnungen: fp.zuordnungen, fahrten });
  const liste = typ === "alle" ? chronik : chronik.filter((x) => x.typ === typ);
  const abw = halterAbweichung(f, fp.protokolle, maName);
  const plan = planGegenIst({ fahrzeugId: f.id, fahrten, protokolle: fp.protokolle }).slice(0, 12);
  const pannen = (fp.ereignisse || []).filter((e) => e && e.fahrzeugId === f.id && !e.deletedAt && e.typ === "panne" && e.status !== "erledigt");
  const alarme = [fahrzeugNutzungssperre(f), fahrzeugWarnung(f), abw && abw.text, pannen.length ? `${pannen.length} offene Panne(n)` : null].filter(Boolean);
  const oeffne = (x) => setOffen(x);
  return (
    <Modal titel={`🗂 ${f.kennzeichen}${f.name ? " · " + f.name : ""}`} onClose={onClose} breit>
      <div className="fz-akte-kopf" data-anker="fp.akte" data-id={f.id}>
        <div className="fz-akte-kachel"><span>{tt("Fahrer laut Fuhrpark")}</span><b>{f.mitarbeiterId ? maName(f.mitarbeiterId) || "—" : tt("frei")}</b></div>
        <div className="fz-akte-kachel"><span>{tt("Letztes Protokoll")}</span><b>{letzte ? `${tt(artWort(letzte))} · ${letzte.maName || "—"}` : "—"}</b><small>{letzte ? zeitText(letzte.wann) : ""}</small></div>
        <div className="fz-akte-kachel"><span>{tt("Kilometerstand")}</span><b>{letzte && Number.isFinite(+letzte.km) ? `${letzte.km} km` : "—"}</b></div>
        <div className="fz-akte-kachel"><span>{tt("Tankstand")}</span><b>{(letzte && letzte.tank) || "—"}</b></div>
      </div>
      {alarme.length > 0 && <div className="fz-akte-alarme" data-anker="fp.akte-alarme">{alarme.map((a) => <div key={a} className="kf-abl kf-hinweis">⚠ {tt(a)}</div>)}</div>}

      <h4 className="fz-akte-h">{tt("Fahrer im Verlauf")} ({halter.length})</h4>
      {halter.length ? <div className="table-scroll tbl-karten"><table className="tbl fz-akte-tbl" data-anker="fp.akte-halter"><thead><tr><th>{tt("Mitarbeiter")}</th><th>{tt("Von")}</th><th>{tt("Bis")}</th><th>{tt("Dauer")}</th><th className="r">km</th></tr></thead>
        <tbody>{halter.map((h) => <tr key={(h.vonId || "") + (h.bisId || "")}><td className="b" data-l={tt("Mitarbeiter")}>{h.maName || "—"}{h.hinweis === "ohne_uebernahme" && <span className="kf-chip orange"> {tt("ohne Übernahme")}</span>}</td>
          <td data-l={tt("Von")}>{h.von ? zeitText(h.von) : "—"}</td><td data-l={tt("Bis")}>{h.bis ? zeitText(h.bis) : <span className="kf-chip blau">{tt("hat das Fahrzeug")}</span>}</td>
          <td data-l={tt("Dauer")}>{dauerText(h.dauerMs)}</td><td className="r mono" data-l="km">{h.kmVon ?? "—"} → {h.kmBis ?? "…"}</td></tr>)}</tbody></table></div>
        : <p className="hint">{tt("Noch keine Übergabe per Protokoll.")}</p>}

      {plan.length > 0 && <><h4 className="fz-akte-h">{tt("Wochenplan gegen Protokoll")}</h4>
        <ul className="fz-akte-plan" data-anker="fp.akte-plan">{plan.map((x) => <li key={x.tag + x.geplant}><b>{x.tag.split("-").reverse().join(".")}</b> · {tt("geplant")} {x.geplant || "—"} · {x.art === "anderer" ? <span className="kf-chip orange">{tt("Fahrzeug bei")} {x.gehalten.join(", ")}</span> : <span className="kf-chip rot">{tt("ohne Übergabe-Protokoll")}</span>}{x.baustelle ? ` · ${x.baustelle}` : ""}</li>)}</ul></>}

      <h4 className="fz-akte-h">{tt("Chronik")} ({liste.length})</h4>
      <div className="fz-akte-filter" role="group" aria-label={tt("Chronik filtern")}>
        {[["alle", "Alle"], ...CHRONIK_TYPEN].map(([k, l]) => <Knopf key={k} className={"kf-chip klickbar" + (typ === k ? " blau" : " grau")} aria-pressed={typ === k} onClick={() => setTyp(k)}>{tt(l)}</Knopf>)}
      </div>
      <ol className="fz-akte-chronik" data-anker="fp.akte-chronik">
        {liste.slice(0, 200).map((x) => (
          <li key={x.id} data-typ={x.typ}>
            <span className="fz-akte-zeit">{zeitText(x.wann)}</span>
            <span className="fz-akte-titel">{tt(x.titel)}</span>
            <span className="fz-akte-text">{x.text}</span>
            {(x.typ === "protokoll" || x.typ === "papier") && <Knopf className="linkbtn fz-akte-k" data-anker="fp.akte-oeffnen" onClick={() => oeffne(x)}>{tt("Öffnen")}</Knopf>}
          </li>))}
        {!liste.length && <li className="hint">{tt("Keine Einträge")}</li>}
      </ol>
      {offen && offen.typ === "protokoll" && <ProtokollAnsicht p={offen.ref} fahrzeug={f} toast={toast} onClose={() => setOffen(null)} />}
      {offen && offen.typ === "papier" && <PapierAnsicht d={offen.ref} fahrzeug={f} toast={toast} onClose={() => setOffen(null)} />}
    </Modal>
  );
}

// ------------------------------------------------------------
//  ④ Le FAHRTENBUCH de la flotte : une ligne par détention, filtrable.
// ------------------------------------------------------------
const tagIso = (v) => {
  const x = String(v || "").trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(x)) return x;
  const m = /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/.exec(x);
  return m ? `${m[3]}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}` : null;
};

export function Fahrtenbuch({ fp, maName = (id) => id, onAkte, Eingabe }) {
  const [fz, setFz] = useState("");
  const [person, setPerson] = useState("");
  const [von, setVon] = useState("");
  const [bis, setBis] = useState("");
  if (!fahrzeugAkteAn()) return null;
  const fzQ = fz.trim().toUpperCase().replace(/\s+/g, "");
  const ids = fzQ ? (fp.fahrzeuge || []).filter((f) => String(f.kennzeichen || "").toUpperCase().replace(/\s+/g, "").includes(fzQ)).map((f) => f.id) : null;
  const zeilen = fahrtenbuch(fp.protokolle, { person, von: tagIso(von), bis: tagIso(bis) }).filter((h) => !ids || ids.includes(h.fahrzeugId));
  const abweichungen = (fp.fahrzeuge || []).map((f) => ({ f, a: halterAbweichung(f, fp.protokolle, maName) })).filter((x) => x.a);
  const fzVon = (id) => (fp.fahrzeuge || []).find((f) => f.id === id) || null;
  const F = Eingabe || "input";
  return (
    <section className="sec fz-fahrtenbuch" data-anker="fp.fahrtenbuch">
      <div className="sec-h"><span className="sec-n">🗂</span><span className="sec-t">{tt("FAHRTENBUCH — WER HATTE WELCHES FAHRZEUG")} ({zeilen.length})</span></div>
      <div className="sec-b">
        <div className="hint">{tt("Aus den unterschriebenen Protokollen: jede Zeile ist eine Übernahme bis zur Rückgabe oder Weitergabe. Widerrufene Protokolle zählen nicht.")}</div>
        {abweichungen.length > 0 && <div className="fz-akte-alarme" data-anker="fp.fahrtenbuch-abweichungen">
          <b>⚠ {tt("Fahrer laut Fuhrpark ≠ letztes Protokoll")} ({abweichungen.length})</b>
          {abweichungen.slice(0, 8).map(({ f, a }) => <div key={f.id} className="kf-abl kf-hinweis"><Knopf className="linkbtn" onClick={() => onAkte(f)}>{f.kennzeichen}</Knopf> — {tt(a.text)}</div>)}
          {abweichungen.length > 8 && <div className="hint">+ {abweichungen.length - 8}</div>}
        </div>}
        <div className="fz-fb-filter">
          <label>{tt("Fahrzeug")}<F className="inp" value={fz} placeholder={tt("Kennzeichen")} onChange={(e) => setFz(e.target.value)} /></label>
          <label>{tt("Person")}<F className="inp" value={person} placeholder={tt("Name")} onChange={(e) => setPerson(e.target.value)} /></label>
          <label>{tt("Von")}<F className="inp" value={von} placeholder="TT.MM.JJJJ" onChange={(e) => setVon(e.target.value)} /></label>
          <label>{tt("Bis")}<F className="inp" value={bis} placeholder="TT.MM.JJJJ" onChange={(e) => setBis(e.target.value)} /></label>
        </div>
        <div className="table-scroll tbl-karten"><table className="tbl fz-akte-tbl">
          <thead><tr><th>{tt("Fahrzeug")}</th><th>{tt("Mitarbeiter")}</th><th>{tt("Übernahme")}</th><th>{tt("Rückgabe")}</th><th>{tt("Dauer")}</th><th className="r">km</th></tr></thead>
          <tbody>{zeilen.slice(0, 300).map((h) => { const f = fzVon(h.fahrzeugId); return (
            <tr key={h.fahrzeugId + (h.vonId || "") + (h.bisId || "")} data-anker="fp.fahrtenbuch-zeile">
              <td className="b" data-l={tt("Fahrzeug")}>{f ? <Knopf className="linkbtn" onClick={() => onAkte(f)}>{h.kennzeichen || f.kennzeichen}</Knopf> : h.kennzeichen}</td>
              <td data-l={tt("Mitarbeiter")}>{h.maName || "—"}</td>
              <td data-l={tt("Übernahme")}>{h.von ? zeitText(h.von) : <span className="kf-chip orange">{tt("ohne Übernahme")}</span>}</td>
              <td data-l={tt("Rückgabe")}>{h.bis ? <>{zeitText(h.bis)}{h.ende === "weitergabe" && <span className="kf-chip grau"> {tt("weitergegeben")}</span>}</> : <span className="kf-chip blau">{tt("hat das Fahrzeug")}</span>}</td>
              <td data-l={tt("Dauer")}>{dauerText(h.dauerMs)}</td>
              <td className="r mono" data-l="km">{h.kmVon ?? "—"} → {h.kmBis ?? "…"}</td>
            </tr>); })}
            {!zeilen.length && <tr><td colSpan={6} className="hint">{tt("Keine Einträge für diese Filter")}</td></tr>}
          </tbody></table></div>
        {zeilen.length > 300 && <p className="hint">{tt("Nur die 300 neuesten Zeilen — Filter eingrenzen.")}</p>}
      </div>
    </section>
  );
}

/** L'ensemble pour l'onglet Übergabe : Fahrtenbuch + Akte ouverte au clic.
 *  `akte` = { f, start? } — `start` ouvre directement une pièce de la chronique. */
export function UebergabeAkteBereich({ fp, data, maName, akte, setAkte, toast, Eingabe }) {
  if (!fahrzeugAkteAn()) return null;
  fahrzeugAkteStil();
  return (<>
    <Fahrtenbuch fp={fp} maName={maName} onAkte={(f) => setAkte({ f })} Eingabe={Eingabe} />
    {akte && akte.f && <FahrzeugAkteSheet key={akte.f.id + (akte.start ? akte.start.id : "")} fahrzeug={akte.f} start={akte.start || null} fp={fp} data={data} maName={maName} toast={toast} onClose={() => setAkte(null)} />}
  </>);
}

/** Le défaut (banc « rendu hors ligne ») : l'ensemble de l'onglet, `null` sous AUS. */
export default function FahrzeugAkte(props) { return UebergabeAkteBereich({ fp: { fahrzeuge: [], protokolle: [], dokumente: [] }, setAkte: () => {}, ...(props || {}) }); }
