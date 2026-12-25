// ============================================================
//  08.11.2026 · FIX-TANK — LES TROIS ISSUES D'UNE ÜBERGABE ABOUTISSENT EN UN CLIC DANS UNE FEUILLE PALETTE.
//
//  « ✓ Alles annehmen », « ◐ Nur teilweise … » et « ✗ Ablehnen » (carte d'Übergabe de MaterialMa) ouvraient l'ancien
//  écran MaterialMaBereich, où il fallait retrouver la carte et recliquer. Ils ouvrent cette feuille (.mx-sheet, comme
//  TankBlattNeu), qui est aussi la confirmation : son bouton porte le mot de l'ancienne boîte (« Ja, alles erhalten »,
//  « Ja, komplett ablehnen »). Mêmes champs que l'ancien écran (Zustand, Besonderheiten / Grund, Mängel si defekt ou
//  beschädigt, Foto ou Dokument), mêmes toasts, et la MÊME porte d'écriture :
//  mat.uebergabeBestaetigen(id, maName, { zustand, notiz, maengel, fotoId, fotoName, annahme, mengeErhalten }).
//  Règles : materialUebergabe.js. Bancs : src/__tests__/fix-tank/material-uebergabe-blatt.test.jsx,
//  scripts/fix-tank/material-uebergabe.cjs (navigateur).
// ============================================================
import { artikelNameOder } from "../material/materialName.js"; import { wortOderWartet, WARTET_TEXT } from "../../lib/ehrlicheRueckmeldung.js"; import { useRef, useState } from "react";
import { tt } from "../../i18n.js";
import { uid } from "../../lib/format.js";
import { prepFile, saveFile } from "../../lib/files.js";
import JosanWahl from "../gemeinsam/JosanWahl.jsx";
import { UEB_ARTEN, ZUSTAENDE, mitMaengeln, teilMax, teilMenge, teilRest, uebGrund, stueckEinheit } from "./materialUebergabe.js";

const Ic = ({ d }) => <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>;
const KISTE = "M21 8 12 3 3 8v8l9 5 9-5zM3 8l9 5 9-5M12 13v8";
const CLIP = "M21 11.5 12.5 20a5.5 5.5 0 0 1-7.8-7.8l8.5-8.5a3.7 3.7 0 0 1 5.2 5.2L9.9 17.4a1.8 1.8 0 0 1-2.6-2.6L15 7.2";
const CHECK = "M5 12.5 10 17.5 19.5 7";
const WARN = "M12 3.5 2.5 20h19zM12 10v4.5M12 17.5h.01";

const TEXT = {
  voll: { titel: "Material geprüft und ALLES erhalten?", ok: "Ja, alles erhalten", klasse: "mx-btn gold", farbe: ["var(--st-ok)", "var(--st-ok-fl)"] },
  teil: { titel: "Nur teilweise erhalten", ok: "Teilannahme bestätigen", klasse: "mx-btn gold", farbe: ["var(--mx-gold-tief)", "var(--akzent-weich)"] },
  ab: { titel: "Material wirklich KOMPLETT ablehnen?", ok: "Ja, komplett ablehnen", klasse: "mx-btn line mx-no", farbe: ["var(--st-gefahr)", "var(--st-gefahr-fl)"] },
};

export default function MaterialBlattUebergabe({ art, b, artikel, draussen, strittigAuf = null, maName, onBestaetigen, toast, onClose, onFertig = null }) {
  const [erhalten, setErhalten] = useState("");
  const [grund, setGrund] = useState("");
  const [zustand, setZustand] = useState("einsatzbereit");
  const [maengel, setMaengel] = useState("");
  const [foto, setFoto] = useState(null);
  const [busy, setBusy] = useState(false);
  const fotoRef = useRef(null); const fotoIdRef = useRef(null);   // rev-mab3 : même fichier → même id d'un essai à l'autre (pas d'orphelin au nouvel essai)
  const t = TEXT[art] || TEXT.voll;
  const menge = Number(b && b.menge) || 0;
  const einheit = (artikel && artikel.einheit) || null; const stk = stueckEinheit(einheit);   /* AUDIT2-1113 A2-ma-21 */ const max = teilMax(menge, draussen, einheit);
  const n = teilMenge(erhalten);
  const fehlt = uebGrund({ art, menge, draussen, erhalten, grund, zustand, maengel, einheit });
  const name = artikelNameOder(artikel, b && b.artikelId);

  const fotoWaehlen = async (e) => {
    const f = e.target.files && e.target.files[0]; e.target.value = ""; if (!f) return;
    try { setFoto(await prepFile(f, 1600)); } catch (err) { toast && toast(err.message, "err"); }
  };

  const senden = async () => {
    if (fehlt) { toast && toast(tt(fehlt), "warn"); return; }
    setBusy(true);
    try {
      let fotoId = null;
      if (foto) { const g = fotoIdRef.current; fotoId = g && g.foto === foto ? g.id : "matan-" + uid(); fotoIdRef.current = { foto, id: fotoId }; await saveFile(fotoId, foto); }
      const r = await onBestaetigen(b.id, maName, { zustand, notiz: grund.trim(), maengel: maengel.trim(), fotoId, fotoName: foto ? foto.name : null,
        annahme: UEB_ARTEN[art], ...(art === "teil" ? { mengeErhalten: n } : {}) });
      toast && toast(r && r.wartet ? tt(WARTET_TEXT) : wortOderWartet(art === "voll" ? tt("Empfang bestätigt — alles angenommen ✓")
        : art === "teil" ? (strittigAuf ? `${tt("Teilannahme bestätigen")} ✓ · ${tt("Ausgabe in Prüfung")}: ${strittigAuf}` : tt("Teilannahme dokumentiert — der Rest geht zurück ✓"))
          : (strittigAuf ? `${tt("Ablehnen")} ✓ · ${tt("Ausgabe in Prüfung")}: ${strittigAuf}` : tt("Ablehnung dokumentiert — Material geht zurück")), "state:material", tt(WARTET_TEXT)));
      onClose && onClose();
      onFertig && onFertig(art);   // V-17 (ba-01) : l'hôte remet la page à l'endroit utile (plus de saut en haut)
    } catch (err) { toast && toast(err.message, "err"); }
    setBusy(false);
  };

  return (
    <>
      <div className="mx-sh-h">
        <span className="mx-tic" style={{ "--c": t.farbe[0], "--c-s": t.farbe[1] }}><Ic d={KISTE} /></span>
        <span>
          <b style={{ hyphens: "none" }}>{tt(t.titel)}</b>
          <small>{name + " · " + draussen + " " + (stk ? tt("Stück hingelegt") : String(einheit).trim() + " " + tt("hingelegt"))}</small>
        </span>
        <button className="mx-x mxb3-x" data-a="close" aria-label="Schließen" onClick={onClose}>
          <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12" /></svg>
        </button>
      </div>
      <div className="mx-sh-b" data-ueb-art={art}>
        {art === "teil" && <>
          <label className="mx-fld">{stk ? tt("Angenommen (Stück)") : `${tt("Angenommen")} (${String(einheit).trim()})`}
            <input type="text" inputMode={stk ? "numeric" : "decimal"} autoComplete="off" lang="de" min={stk ? "1" : "0"} max={max} value={erhalten} data-a="teilMenge" autoFocus
              onChange={(e) => setErhalten(e.target.value)} placeholder={stk ? "1 – " + max : "< " + max} /></label>
          <div className="hint" data-a="teilRest">{tt("Abgelehnt (geht zurück)")}: <b>{teilRest(erhalten, menge, draussen, einheit)}</b></div>
        </>}
        {art === "ab" && <div className="hint" data-a="abZiel">
          {strittigAuf ? <><Ic d={WARN} /> {`${tt("Transfer")}: ${strittigAuf} → ${(b && b.baustelle) || "—"} · ${tt("Ausgabe in Prüfung")}`}</> : tt("Es geht zurück ins Lager.")}
        </div>}
        <label className="mx-fld">{tt("Zustand")}
          <JosanWahl className="mx-inp2" value={zustand} data-a="uebZustand" aria-label={tt("Zustand")} onChange={(e) => setZustand(e.target.value)}>
            {ZUSTAENDE.map(([v, l]) => <option key={v} value={v}>{tt(l)}</option>)}
          </JosanWahl></label>
        {mitMaengeln(zustand) && <label className="mx-fld">{tt("Mängel beschreiben (Pflicht)")}
          <textarea rows={3} value={maengel} data-a="uebMaengel" onChange={(e) => setMaengel(e.target.value)} placeholder={tt("Was genau ist defekt oder beschädigt?")} /></label>}
        <label className="mx-fld">{art === "voll" ? tt("Zustand / Besonderheiten (optional)") : tt("Grund (Pflicht)")}
          <textarea rows={art === "voll" ? 2 : 3} value={grund} data-a="uebGrund" onChange={(e) => setGrund(e.target.value)}
            placeholder={art === "voll" ? tt("Zustand / Besonderheiten") : tt("Was fehlt oder ist nicht in Ordnung?")} /></label>
        <label className={"mx-file" + (foto ? " ok" : "")} style={{ cursor: "pointer" }}>
          <Ic d={foto ? CHECK : CLIP} />
          <span className="mx-tx">
            <b>{foto ? foto.name : tt("Foto oder Dokument")}</b>
            <small>{foto ? tt("bereit") : tt("zeigt, was wirklich da ist")}</small>
          </span>
          <input ref={fotoRef} type="file" accept="image/*,application/pdf" hidden onChange={fotoWaehlen} />
        </label>
        {foto && <div className="mxb3-datei"><b>{foto.name}</b>
          <button type="button" className="mx-lnk r" onClick={() => setFoto(null)}>{tt("entfernen")}</button></div>}
        {fehlt && <p className="hint" role="status" data-a="uebFehlt">{tt(fehlt)}</p>}{/* A4 (23.12) : le motif du bouton gris n'était que dans l'infobulle, invisible au doigt */}
      </div>
      <div className="mx-sh-f">
        <button type="button" className="mx-btn line" onClick={onClose}>{tt("Abbrechen")}</button>
        <button type="button" className={t.klasse} data-a="uebSenden" disabled={busy || !!fehlt} title={fehlt ? tt(fehlt) : undefined} onClick={senden}>
          {tt(t.ok)}
        </button>
      </div>
    </>
  );
}
