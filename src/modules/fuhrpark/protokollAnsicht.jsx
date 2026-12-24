// ============================================================
//  HF-FUHRPARK-ÜBERGABE (18.11.2026) — LE PROTOCOLE EN LECTURE (bureau et
//  Mitarbeiter) et « Meine Übergabe-Protokolle » au Profil du MA. Sous
//  `fuhrpark:fahrzeug_akte` (l'appelant ou le composant lit la clé).
//  Hors de `components/` et SANS dépendance Kraftstoff : le Profil MA
//  l'importe, et ses bancs simulent les modules Kraftstoff en partie.
//  LECTURE SEULE : gestes `role="button"` (traversent le garde lecture seule).
// ============================================================
import { useEffect, useRef, useState } from "react"; import { fz4Toast, fzI } from "./fzIkon.jsx";   // M12 lot 3 · F4 (clé fuhrpark:glocke_lot3_1205 ; AUS : les emoji d'hier) ; lot 4 (clé fuhrpark:emoji_lot4_1205 ; AUS : hier)
import { tt } from "../../i18n.js";
import { getFile } from "../../lib/files.js";
import { dialogA11y } from "../../lib/dialogFokus.js";
import DateiVorschau from "../../components/DateiVorschau.jsx";
import { protokollBefund } from "./fotoAnhang.js";
import { fahrzeugAkteAn, zeitText, protokollDateiname, fzZielNehmen, fzZielHoeren, meineStuecke, artWort, artIkon } from "./fahrzeugAkte.js";
import { protokollPdfLaden, dateiHerunterladen } from "./protokollPdf.js";
import { josanPdfLaden } from "./josanPdf.js";
import { BESTAETIGUNGEN, ZUSTAND_ZEILEN, ZUSTAND_STUFEN, josanFormularAn } from "./josanFormular.js";
import { LOGO } from "../../lib/logo.js";
import { fahrzeugAkteStil } from "./components/fahrzeugAkteStil.js";

/** Un geste de LECTURE : pas un contrôle de formulaire (traverse le garde). */
export function Knopf({ className = "btn-ghost sm", onClick, children, ...rest }) {
  const los = () => onClick && onClick();
  return (
    <span className={className} role="button" tabIndex={0} {...rest}
      style={{ display: "inline-flex", alignItems: "center", gap: 4, cursor: "pointer" }}
      onClick={los} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); los(); } }}>
      {children}
    </span>
  );
}



export function Modal({ titel, onClose, children, breit = false }) {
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
      const fo = p.formular || null;
      const [unterschrift, unterschriftFirma, skizze, ...fotos] = await Promise.all([lies(p.unterschriftId), lies(fo && fo.unterschriftUebergeberId), lies(fo && fo.skizzeId), ...b.fotos.map(lies)]);
      const name = fo && josanFormularAn() ? await josanPdfLaden(p, fahrzeug, { logo: LOGO, unterschrift, unterschriftFirma, skizze, fotos: fotos.filter(Boolean) })   // HF 18.11 : le formulaire Josan, à l'identique du papier — DIAG 19.11 : seulement clé AN (fuhrpark:protokoll_josan_formular) ; AUS = l'ancien PDF
        : await protokollPdfLaden(p, fahrzeug, { unterschrift, fotos: fotos.filter(Boolean) });
      toast && toast(fz4Toast("✓", name, { nurHier: true }));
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
        {p.widerrufen && <div className="kf-abl" data-anker="fp.akte-widerrufen">{fzI("⛔")}{tt("Widerrufen")}: {p.widerrufGrund || "—"}{p.widerrufVon ? ` · ${p.widerrufVon}` : ""}</div>}
        {p.selbstAbholung && <div className="kf-abl kf-hinweis">{tt("Per Fahrzeug-QR, ohne Manager übernommen")}</div>}
        <dl className="fz-akte-dl">{zeilen.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
        {p.formular && <div className="fz-akte-formular" data-anker="fp.akte-formular">
          <dl className="fz-akte-dl">{ZUSTAND_ZEILEN.map(([k, l]) => <div key={k}><dt>{l}</dt><dd>{((ZUSTAND_STUFEN.find((x) => x[0] === (p.formular.zustand || {})[k])) || [null, "—"])[1]}</dd></div>)}</dl>
          <ul className="fz-akte-best">{BESTAETIGUNGEN.filter(([k]) => k in (p.formular.bestaetigt || {})).map(([k, l]) => <li key={k}>{p.formular.bestaetigt[k] ? "☒" : "☐"} {l}</li>)}</ul>
          <p className="hint">{tt("Bestätigt am")} {zeitText(p.formular.bestaetigtUm)} · {tt("Fassung")} {p.formular.version}</p>
        </div>}
        <div className="fz-akte-knoepfe">
          {p.unterschriftId ? <Knopf data-anker="fp.akte-unterschrift" onClick={() => datei(p.unterschriftId, `Unterschrift · ${p.kennzeichen} · ${p.maName}`)}>{fzI("✍")}{tt("Unterschrift")}</Knopf>
            : <span className="kf-chip grau">{tt("ohne digitale Unterschrift")}</span>}
          {b.fotos.map((id, i) => <Knopf key={id} data-anker="fp.akte-foto" onClick={() => datei(id, `Foto ${i + 1} · ${p.kennzeichen}`)}>{fzI("📷")}{tt("Foto")} {i + 1}</Knopf>)}
          <Knopf className="btn-prim sm" data-anker="fp.akte-pdf" title={protokollDateiname(p)} onClick={herunterladen}>{fzI("⬇")}{tt(laedt ? "Wird erstellt …" : "Herunterladen (PDF)")}</Knopf>
        </div>
        {vorschau && <DateiVorschau file={vorschau} onClose={() => setVorschau(null)} />}
      </div>
    </Modal>
  );
}

export function PapierAnsicht({ d, fahrzeug, onClose, toast }) {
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
          <Knopf data-anker="fp.akte-papier-ansehen" onClick={async () => { const x = await lies(); if (x) setVorschau({ ...x, name: d.dateiName || d.titel }); }}>{fzI("👁")}{tt("Ansehen")}</Knopf>
          <Knopf className="btn-prim sm" data-anker="fp.akte-papier-laden" onClick={async () => { const x = await lies(); if (x) dateiHerunterladen(x, protokollDateiname({ kennzeichen: fahrzeug && fahrzeug.kennzeichen, ts: d.createdAt || d.ts }, endung)); }}>{fzI("⬇")}{tt("Original herunterladen")}</Knopf>
        </div>
        {vorschau && <DateiVorschau file={vorschau} onClose={() => setVorschau(null)} />}
      </div>
    </Modal>
  );
}

// ------------------------------------------------------------
//  ⑤ Côté MITARBEITER (Profil › Mein Fahrzeug) : ses pièces, en lecture, et la
//     pièce visée par la cloche ouverte d'elle-même. `null` sous AUS.
// ------------------------------------------------------------
export function MeineProtokolle({ fp, me, toast }) {
  const [offen, setOffen] = useState(() => fzZielNehmen());
  useEffect(() => fzZielHoeren(() => setOffen(fzZielNehmen())), []);
  if (!fahrzeugAkteAn() || !fp || !me) return null;
  fahrzeugAkteStil();
  const liste = meineStuecke(fp, me.id);
  const fzVon = (id) => (fp.fahrzeuge || []).find((f) => f.id === id) || null;
  const ziel = offen ? liste.find((x) => x.art === offen.art && x.id === offen.id) : null;
  if (!liste.length) return null;
  return (
    <div className="fz-meine" data-anker="ma.fz-protokolle">
      <b className="fz-meine-t">{tt("Meine Übergabe-Protokolle")} ({liste.length})</b>
      <ul className="fz-meine-l">{liste.slice(0, 8).map((x) => (
        <li key={x.art + x.id}>
          <span>{x.art === "papier" ? tt("Papier-Protokoll") : `${artIkon(x.ref)} ${tt(artWort(x.ref))}`} · {x.ref.kennzeichen || (fzVon(x.ref.fahrzeugId) || {}).kennzeichen || ""} · {zeitText(x.wann)}{x.ref.widerrufen ? ` · ${tt("widerrufen")}` : ""}</span>
          <Knopf className="linkbtn" data-anker="ma.fz-protokoll-oeffnen" onClick={() => setOffen({ art: x.art, id: x.id })}>{tt("Öffnen")}</Knopf>
        </li>))}</ul>
      {ziel && ziel.art === "protokoll" && <ProtokollAnsicht p={ziel.ref} fahrzeug={fzVon(ziel.ref.fahrzeugId)} toast={toast} onClose={() => setOffen(null)} />}
      {ziel && ziel.art === "papier" && <PapierAnsicht d={ziel.ref} fahrzeug={fzVon(ziel.ref.fahrzeugId)} toast={toast} onClose={() => setOffen(null)} />}
    </div>
  );
}

