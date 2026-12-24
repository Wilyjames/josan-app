// ============================================================
//  M3 (08.12.2026) HOTFIX — le rognage d'une pièce de Tankbeleg (clé kraftstoff:beleg_zuschneiden_1208 ; le parent ne
//  monte rien sous AUS). Photo ou PDF (chaque page) : cadre à quatre poignées (cibles de 44 px), rotation de 90°,
//  « Automatisch » (bord du ticket détecté), « Ganze Seite » ; « Als PDF speichern » dépose UN PDF sous
//  une id neuve `<id>-zuschnitt` — l'original reste tel quel. Téléphone d'abord (390–440 px), clair et sombre : la
//  boîte de dialogue de la maison (.modal) et ses boutons, aucune règle CSS neuve.
// ============================================================
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { tt } from "../../../i18n.js";
import { klartextBreit } from "../../../lib/klartextBreit.js";   // I1 (10.12) : AUS = le texte d'hier
import { getFileStand } from "../../../lib/files.js";
import DateiLink from "./DateiLink.jsx";
import { quelleSeiten, seiteDrehen, seiteAutoRahmen, seiteSchneiden, pdfAusSeiten, zuschnittSpeichern, rahmenZiehen,
  rahmenDrehen, drehungWeiter, zuschnittId, zuschnittBekannt, zuschnittFehlend, GANZ, ZUSCHNITT_UNLESBAR,
  GRIFFE, rahmenAufziehen, eckenAusRahmen, rahmenAusEcken, eckeZiehen, eckenDrehen, eckenGueltig } from "../belegZuschnitt.js";

//  08.12 (2e passage, retour de la propriétaire : « la fonction crop n'est pas flexible ») — le cadre se règle LIBREMENT :
//  quatre coins ET quatre bords, chacun seul ; tirer dedans le déplace ; tirer hors du cadre en trace un neuf ; aucune
//  proportion ; il va jusqu'au bord exact de l'image ; « Automatisch » n'est qu'un point de départ. Mode « 4 Ecken » :
//  quatre coins libres (ticket photographié de biais), redressé en perspective au moment du PDF. Pointer events (doigt,
//  stylet, souris), touch-action:none sur toute la zone ; cibles de 44 px, marques visibles légères ; flèches du clavier.
const GRIFF = 44;   // la cible tactile d'une poignée
const POS = { nw: [0, 0], n: [0.5, 0], ne: [1, 0], e: [1, 0.5], se: [1, 1], s: [0.5, 1], sw: [0, 1], w: [0, 0.5] };
const CURSOR = { nw: "nwse-resize", se: "nwse-resize", ne: "nesw-resize", sw: "nesw-resize", n: "ns-resize", s: "ns-resize", e: "ew-resize", w: "ew-resize" };
const NAME = { nw: "Ecke oben links", n: "Kante oben", ne: "Ecke oben rechts", e: "Kante rechts", se: "Ecke unten rechts", s: "Kante unten",
  sw: "Ecke unten links", w: "Kante links", 0: "Ecke oben links", 1: "Ecke oben rechts", 2: "Ecke unten rechts", 3: "Ecke unten links" };
const prozent = (v) => (v * 100).toFixed(3) + "%";
const SCHRITT = 0.005;   // une flèche du clavier : 0,5 % du côté
const PFEIL = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };

function Marke({ g, ecke }) {   // la marque visible, légère : un point pour un coin, un trait court pour un bord
  const quer = g === "n" || g === "s";
  const st = ecke ? { width: 16, height: 16, borderRadius: "50%" } : { width: quer ? 22 : 7, height: quer ? 7 : 22, borderRadius: 4 };
  return <span style={{ ...st, background: "var(--akzent, #c29a4b)", border: "2px solid #fff", boxShadow: "0 1px 3px rgba(0,0,0,.45)", boxSizing: "border-box" }} />;
}

function Rahmen({ seite, rahmen, ecken, onRahmen, onEcken, gesperrt }) {
  const flaeche = useRef(null);
  const zug = useRef(null);
  const frei = Array.isArray(ecken);
  const punkt = (e) => {
    const box = flaeche.current.getBoundingClientRect();
    return { x: (e.clientX - box.left) / (box.width || 1), y: (e.clientY - box.top) / (box.height || 1), bw: box.width || 1, bh: box.height || 1 };
  };
  const innen = (p) => {
    if (!frei) return p.x >= rahmen.x && p.x <= rahmen.x + rahmen.w && p.y >= rahmen.y && p.y <= rahmen.y + rahmen.h;
    let rein = false;   // point dans le quadrilatère (rayon)
    for (let i = 0, j = 3; i < 4; j = i++) {
      const [xi, yi] = ecken[i], [xj, yj] = ecken[j];
      if ((yi > p.y) !== (yj > p.y) && p.x < (xj - xi) * (p.y - yi) / (yj - yi) + xi) rein = !rein;
    }
    return rein;
  };
  // la poignée se lit sur l'élément touché (data-griff) ; sinon dedans = « mitte », dehors = un cadre neuf (rectangle)
  const start = (e) => {
    if (gesperrt || !flaeche.current || (e.button != null && e.button > 0)) return;
    const p = punkt(e);
    const h = e.target && e.target.closest ? e.target.closest("[data-griff]") : null;
    const griff = h ? h.dataset.griff : innen(p) ? "mitte" : frei ? null : "neu";
    if (!griff) return;
    e.preventDefault();
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* sans capture : le glissé reste sur la zone */ }
    zug.current = { griff, id: e.pointerId, p0: p, r: rahmen, ecken };
  };
  const ziehen = (e) => {
    const z = zug.current;
    if (!z || z.id !== e.pointerId) return;
    e.preventDefault();
    const p = punkt(e), dx = p.x - z.p0.x, dy = p.y - z.p0.y;
    if (z.griff === "neu") onRahmen(rahmenAufziehen(z.p0.x, z.p0.y, p.x, p.y));
    else if (frei) onEcken(eckeZiehen(z.ecken, z.griff, dx, dy));
    else onRahmen(rahmenZiehen(z.r, z.griff, dx, dy));
  };
  const ende = (e) => { if (zug.current && zug.current.id === e.pointerId) zug.current = null; };
  const taste = (g) => (e) => {
    const d = PFEIL[e.key];
    if (!d || gesperrt) return;
    e.preventDefault();
    const f = e.shiftKey ? 5 : 1;
    if (frei) onEcken(eckeZiehen(ecken, g, d[0] * SCHRITT * f, d[1] * SCHRITT * f));
    else onRahmen(rahmenZiehen(rahmen, g, d[0] * SCHRITT * f, d[1] * SCHRITT * f));
  };
  const pkt = frei ? ecken : [[rahmen.x, rahmen.y], [rahmen.x + rahmen.w, rahmen.y], [rahmen.x + rahmen.w, rahmen.y + rahmen.h], [rahmen.x, rahmen.y + rahmen.h]];
  const poly = pkt.map(([x, y]) => `${x} ${y}`).join(" L ");
  const box = frei ? rahmenAusEcken(ecken) : rahmen;
  const griffe = frei ? ecken.map(([x, y], i) => [String(i), x, y, true]) : GRIFFE.map((g) => [g, rahmen.x + POS[g][0] * rahmen.w, rahmen.y + POS[g][1] * rahmen.h, g.length === 2]);
  // les bords d'abord, les coins par-dessus : sur un petit cadre, le coin gagne
  griffe.sort((a, b) => Number(a[3]) - Number(b[3]));
  return (
    <div data-anker="kraftstoff.zuschnitt-zone" onPointerDown={start} onPointerMove={ziehen} onPointerUp={ende} onPointerCancel={ende}
      style={{ padding: GRIFF / 2, textAlign: "center", lineHeight: 0, touchAction: "none", userSelect: "none", WebkitUserSelect: "none" }}>
      <div ref={flaeche} data-anker="kraftstoff.zuschnitt-flaeche" data-modus={frei ? "ecken" : "rechteck"}
        style={{ position: "relative", display: "inline-block", maxWidth: "100%", cursor: gesperrt ? "default" : "crosshair" }}>
        <img src={seite.src} alt={tt("Beleg")} draggable={false}
          style={{ display: "block", maxWidth: "100%", maxHeight: "max(15rem, min(58vh, 100dvh - 30rem, 45rem))", width: "auto", height: "auto", userSelect: "none", pointerEvents: "none" }} />
        <svg aria-hidden="true" viewBox="0 0 1 1" preserveAspectRatio="none" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none", overflow: "visible" }}>
          <path d={`M0 0 H1 V1 H0 Z M ${poly} Z`} fillRule="evenodd" fill="rgba(10,14,20,.55)" />
          <path d={`M ${poly} Z`} fill="none" stroke="var(--akzent, #c29a4b)" strokeWidth="2" vectorEffect="non-scaling-stroke" />
        </svg>
        <div data-anker="kraftstoff.zuschnitt-rahmen" aria-hidden="true"
          style={{ position: "absolute", left: prozent(box.x), top: prozent(box.y), width: prozent(box.w), height: prozent(box.h), pointerEvents: "none",
            cursor: gesperrt ? "default" : "move" }} />
        {griffe.map(([g, x, y, ecke]) => (
          <span key={g} role="button" tabIndex={gesperrt ? -1 : 0} aria-label={tt(NAME[g])} data-griff={g} onKeyDown={taste(g)}
            style={{ position: "absolute", left: `calc(${prozent(x)} - ${GRIFF / 2}px)`, top: `calc(${prozent(y)} - ${GRIFF / 2}px)`,
              width: GRIFF, height: GRIFF, display: "flex", alignItems: "center", justifyContent: "center", touchAction: "none",
              cursor: gesperrt ? "default" : frei ? "move" : CURSOR[g], outlineOffset: -6 }}>
            <Marke g={g} ecke={ecke} />
          </span>))}
      </div>
    </div>);
}

//  24.12 : au téléphone, « Als PDF speichern » était sous le bord de la fenêtre, et l'image (touch-action:none) ne laisse pas défiler : les deux boutons restent visibles.
const FUSS = Object.freeze({ position: "sticky", bottom: -24, marginBottom: -24, zIndex: 2, display: "flex", gap: 8, justifyContent: "flex-end", flexWrap: "wrap", marginTop: 12, padding: "10px 0 24px", background: "var(--flaeche)", borderTop: "1px solid var(--linie-weich, rgba(0,0,0,.12))" });

/** La boîte de dialogue : `dateiId` = l'ORIGINAL. `onFertig(zid)` reçoit l'id du PDF rogné. */
export function BelegZuschnittDialog({ dateiId, name = "", schritt = "", wer = null, onFertig, onAbbrechen, toast = null, startSeiten = null, onGesehen = null }) {   // onGesehen : la pièce s'est affichée entière (vaut « ouverte » pour la Prüfung)
  const [datei, setDatei] = useState(null);
  const [seiten, setSeiten] = useState(startSeiten);   // [{ quelle, drehung, ansicht, rahmen }]
  const [nr, setNr] = useState(0);
  const [fehler, setFehler] = useState("");
  const [busy, setBusy] = useState(!startSeiten);
  const gesehenRuf = useRef(onGesehen);   // lu dans le chargement seulement (jamais au rendu)
  useEffect(() => { gesehenRuf.current = onGesehen; }, [onGesehen]);
  useEffect(() => {
    if (startSeiten) return undefined;
    let lebt = true;
    (async () => {
      try {
        const { datei: f } = (await getFileStand(dateiId)) || {};
        if (!f || !f.data) throw new Error(tt("Datei gerade nicht lesbar (noch nicht hochgeladen oder keine Verbindung) — bitte später erneut öffnen."));
        const roh = await quelleSeiten(f);
        const fertig = [];
        for (const q of roh) fertig.push({ quelle: q, drehung: 0, ansicht: q, rahmen: await seiteAutoRahmen(q) });
        if (lebt) { setDatei(f); setSeiten(fertig); if (gesehenRuf.current) gesehenRuf.current(dateiId); }
      } catch (e) {
        if (lebt) setFehler(klartextBreit(String((e && e.message) || tt(ZUSCHNITT_UNLESBAR))));
      } finally { if (lebt) setBusy(false); }
    })();
    return () => { lebt = false; };
  }, [dateiId, startSeiten]);

  const s = seiten && seiten[nr];
  const setze = (neu) => setSeiten((alt) => alt.map((x, i) => (i === nr ? { ...x, ...neu } : x)));
  const drehen = async () => {
    if (!s) return;
    setBusy(true);
    try {
      const g = drehungWeiter(s.drehung);
      setze({ drehung: g, ansicht: await seiteDrehen(s.quelle, g), rahmen: rahmenDrehen(s.rahmen), ecken: s.ecken ? eckenDrehen(s.ecken) : null });
    } catch (e) { setFehler(klartextBreit(String((e && e.message) || ""))); } finally { setBusy(false); }
  };
  // « Automatisch » / « Ganze Seite » : un point de départ, tout reste réglable ; en mode « 4 Ecken », les coins du cadre trouvé
  const rahmenSetzen = (r) => setze({ rahmen: r, ecken: s && s.ecken ? eckenAusRahmen(r) : null });
  const auto = async () => { if (!s) return; setBusy(true); try { rahmenSetzen(await seiteAutoRahmen(s.ansicht)); } finally { setBusy(false); } };
  const modusWechseln = () => { if (!s) return; setze(s.ecken ? { ecken: null, rahmen: rahmenAusEcken(s.ecken) } : { ecken: eckenAusRahmen(s.rahmen) }); };
  const speichern = async () => {
    if (!seiten || !seiten.length) return;
    setBusy(true); setFehler("");
    try {
      const geschnitten = [];
      for (const x of seiten) geschnitten.push(await seiteSchneiden(x.ansicht, x.rahmen, x.ecken && eckenGueltig(x.ecken) ? x.ecken : null));
      const pdf = await pdfAusSeiten(geschnitten);
      const zid = await zuschnittSpeichern(dateiId, { name: (datei && datei.name) || name, pdf, seiten: geschnitten.length, wer });
      if (toast) toast("✓ " + tt("Beleg zugeschnitten und als PDF gespeichert"));
      if (onFertig) onFertig(zid);
    } catch (e) {
      setFehler(tt("Nicht möglich") + " — " + klartextBreit(String((e && e.message) || "")));
    } finally { setBusy(false); }
  };

  const el = (
    <div className="modal-bg" role="dialog" aria-modal="true" aria-labelledby="kzs-titel" data-anker="kraftstoff.zuschnitt-dialog"
      onKeyDown={(e) => { if (e.key === "Escape" && !busy && onAbbrechen) onAbbrechen(); }}>
      <div className="modal mittel">
        <div className="modal-h"><h3 id="kzs-titel" style={{ margin: 0 }}>✂ {tt("Beleg zuschneiden")}{schritt ? " · " + schritt : ""}</h3></div>
        <div className="modal-b" style={{ paddingLeft: 12, paddingRight: 12 }}>
          <p className="hint" style={{ marginTop: 0 }}>{tt(s && s.ecken ? "Jede Ecke einzeln auf die Ecke des Belegs ziehen — schräg fotografierte Belege werden gerade gerückt. Gespeichert wird ein PDF; das Original bleibt erhalten." : "Ecken und Kanten frei ziehen, innen verschieben, außerhalb neu aufziehen. Gespeichert wird ein PDF; das Original bleibt erhalten. An Lexoffice geht nur das zugeschnittene PDF.")}</p>
          {fehler && <p className="kf-chip rot" role="alert" data-anker="kraftstoff.zuschnitt-fehler" style={{ whiteSpace: "normal" }}>⚠ {fehler}</p>}
          {!s && !fehler && <p className="hint">{tt("Beleg wird geladen …")}</p>}
          {s && <Rahmen seite={s.ansicht} rahmen={s.rahmen} ecken={s.ecken || null} gesperrt={busy} onRahmen={(r) => setze({ rahmen: r })} onEcken={(e) => setze({ ecken: e })} />}
          {s && <div style={{ display: "flex", flexWrap: "wrap", gap: 8, justifyContent: "center" }}>
            <button type="button" className="btn-ghost" data-anker="kraftstoff.zuschnitt-drehen" disabled={busy} onClick={drehen}>⟳ 90°</button>
            <button type="button" className="btn-ghost" data-anker="kraftstoff.zuschnitt-auto" disabled={busy} onClick={auto}>{tt("Automatisch")}</button>
            <button type="button" className="btn-ghost" data-anker="kraftstoff.zuschnitt-ganz" disabled={busy} onClick={() => rahmenSetzen({ ...GANZ })}>{tt("Ganze Seite")}</button>
            <button type="button" className={"btn-ghost" + (s.ecken ? " on" : "")} data-anker="kraftstoff.zuschnitt-modus" aria-pressed={!!s.ecken} disabled={busy}
              onClick={modusWechseln}>{s.ecken ? "▭ " + tt("Rechteck") : "▱ " + tt("4 Ecken (schräg)")}</button>
          </div>}
          {seiten && seiten.length > 1 && <div style={{ display: "flex", gap: 8, alignItems: "center", justifyContent: "center", marginTop: 8 }} data-anker="kraftstoff.zuschnitt-seiten">
            <button type="button" className="btn-ghost" aria-label={tt("Vorherige Seite")} disabled={busy || nr === 0} onClick={() => setNr(nr - 1)}>‹</button>
            <span className="fns">{tt("Seite")} {nr + 1} / {seiten.length}</span>
            <button type="button" className="btn-ghost" aria-label={tt("Nächste Seite")} disabled={busy || nr >= seiten.length - 1} onClick={() => setNr(nr + 1)}>›</button>
          </div>}
          <div data-anker="kraftstoff.zuschnitt-fuss" style={FUSS}>
            <button type="button" className="btn-ghost" disabled={busy && !!s} onClick={onAbbrechen}>{tt("Abbrechen")}</button>
            <button type="button" className="btn-prim" style={{ marginTop: 0 }} data-anker="kraftstoff.zuschnitt-speichern" disabled={busy || !s} title={!s ? (fehler || tt("Beleg wird geladen …")) : undefined} onClick={speichern}>
              {busy && s ? tt("Wird gespeichert …") : "✂ " + tt("Als PDF speichern")}</button>
          </div>
        </div>
      </div>
    </div>);
  // au corps du document : monté sous une ligne « Lexoffice: » (.hint) ou une carte, il n'en hérite ni la police ni le
  // contexte d'empilement ; sans DOM (rendu serveur des bancs), en place
  return typeof document !== "undefined" && document.body ? createPortal(el, document.body) : el;
}

/** Au Tankbeleg (Leitstand · Belege), à côté de chaque pièce : « ✂ Zuschneiden », ou, une fois rognée, le PDF rogné
 *  (ouvrable) et « ✂ neu ». Le parent ne le monte que sous la clé. */
//  08.12 (2e passage) : `onGesehen(dateiId)` — la pièce a été vue entière (rognage affiché, ou PDF rogné ouvert) ; la Prüfung
//  la compte comme ouverte (on ne rouvre pas ce qu'on vient de rogner).
export function ZuschnittKnopf({ dateiId, nummer = 1, darf = true, wer = null, toast = null, onGesehen = null }) {
  const [offen, setOffen] = useState(false);
  const [fertig, setFertig] = useState(() => zuschnittBekannt(dateiId));
  useEffect(() => {
    if (fertig || !dateiId) return undefined;
    let lebt = true;
    zuschnittFehlend([dateiId]).then((f) => { if (lebt && !f.length) setFertig(true); }).catch(() => {});
    return () => { lebt = false; };
  }, [dateiId, fertig]);
  if (!dateiId) return null;
  return (<span className="no-print" data-anker="kraftstoff.zuschnitt" data-wert={fertig ? "fertig" : "offen"} style={KNOPF_ZEILE}>
    {fertig && <DateiLink dateiId={zuschnittId(dateiId)} name={`${tt("Beleg")} ${nummer} · ${tt("zugeschnitten (PDF)")}`}
      onOpened={onGesehen ? () => onGesehen(dateiId) : undefined} />}
    {darf && <button type="button" className="linkbtn" data-anker="kraftstoff.zuschnitt-oeffnen" onClick={() => setOffen(true)}
      style={KNOPF}>✂ {tt(fertig ? "Neu zuschneiden" : "Zuschneiden")}</button>}
    {!fertig && <span className="kf-chip orange" data-anker="kraftstoff.zuschnitt-fehlt">{tt("Noch nicht zugeschnitten")}</span>}
    {offen && <BelegZuschnittDialog dateiId={dateiId} name={`${tt("Beleg")} ${nummer}`} wer={wer} toast={toast} onGesehen={onGesehen}
      onFertig={() => { setFertig(true); setOffen(false); }} onAbbrechen={() => setOffen(false)} />}
  </span>);
}

//  la rangée du Tankbeleg : un groupe qui passe à la ligne d'un bloc ; le bouton garde une cible de 44 px de haut
const KNOPF_ZEILE = Object.freeze({ display: "inline-flex", flexWrap: "wrap", alignItems: "center", gap: "0 10px", marginLeft: 6, maxWidth: "100%", verticalAlign: "middle" });
const KNOPF = Object.freeze({ minHeight: 44, display: "inline-flex", alignItems: "center" });

export default BelegZuschnittDialog;
