/* eslint-disable react-refresh/only-export-components -- 16.11.2026 : la logique de l'écran (lignes, bornes, refus en phrase, brouillon) vit en fonctions pures exportées pour le banc `__tests__/regelwerkEditor.test.js`, comme dans DossierAblauf.jsx. */
// ============================================================
//  PROJEKTIERUNG · LES RECHENREGELN DE LA MAISON
//
//  Jusqu'ici la couche « maison » de regelwerk.js n'était que lue. Cet écran
//  la montre et la règle : chaque paramètre avec sa valeur standard, la
//  valeur de la maison, ses bornes, sa source. Une valeur hors bornes est
//  refusée avec la phrase qui dit la borne ; rien ne s'enregistre sans motif ;
//  un paramètre ou toute la couche revient au standard ; ce qui s'écarte du
//  standard est marqué.
//
//  Aucun accès au stockage : `onSpeichern(neu, grund)` reçoit la couche
//  entière (seulement les valeurs qui s'écartent), `onZuruecksetzen(grund)`
//  la vide. Les champs sont ceux de la maison du module (felder.jsx).
//
//  Les dossiers déjà geprüft gardent les règles de leur date : leur calcul
//  est figé au contrôle (dossier.js, `gepruefterPlan`). L'écran le rappelle.
// ============================================================
import { useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { PARAMETER } from "../regelwerk.js";
import { PARAMETER_WORT, WAHL_WORT } from "../hinweisTextDossier.js";
import { JaNein, TextFeld, ZahlFeld } from "./felder.jsx";
import { hausregelnWirkenAn } from "../schalter.js";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";

export const ART = Object.freeze({ ZAHL: "zahl", WAHL: "wahl", SCHALTER: "schalter" });
export const REGEL_REFUS = Object.freeze({
  KEINE_ZAHL: "Bitte eine Zahl eingeben.", UNTER: "Der Wert darf nicht kleiner sein als", UEBER: "Der Wert darf nicht größer sein als",
  WAHL: "Dieser Wert steht nicht zur Auswahl.", UNBEKANNT: "Diese Regel gibt es nicht.", GRUND: "Ohne Grund wird keine Rechenregel geändert.",
  RECHT: "Dieses Profil darf die Rechenregeln des Hauses nicht ändern.", NUR_LESEN: "Die Rechenregeln werden hier nur angezeigt.",
});
const zahl = (x) => String(x).replace(".", ",");
const mitEinheit = (x, einheit) => (einheit ? `${zahl(x)} ${einheit}` : zahl(x));

export const regelArt = (def) => (!def.werte ? ART.ZAHL : def.werte.every((w) => typeof w === "boolean") ? ART.SCHALTER : ART.WAHL);
/** Une valeur en clair : nombre avec unité, oui/non, choix en mots, « — » quand rien n'est fixé. */
export function regelWertText(def, wert) {
  if (wert == null) return "—";
  if (typeof wert === "boolean") return wert ? "ja" : "nein";
  return typeof wert === "number" ? mitEinheit(wert, def.einheit) : WAHL_WORT[wert] || String(wert);
}
/** Les bornes d'une règle, en clair. */
export function grenzenText(def) {
  if (def.werte) return regelArt(def) === ART.SCHALTER ? "ja / nein" : def.werte.map((w) => WAHL_WORT[w] || String(w)).join(" / ");
  if (def.min != null && def.max != null) return `${mitEinheit(def.min, def.einheit)} – ${mitEinheit(def.max, def.einheit)}`;
  if (def.min != null) return `≥ ${mitEinheit(def.min, def.einheit)}`;
  if (def.max != null) return `≤ ${mitEinheit(def.max, def.einheit)}`;
  return "—";
}

/** Une valeur proposée pour une règle : `{ ok }`, ou `{ fehler, satz, grenze }` — la phrase dit la borne. */
export function wertPruefen(def, wert) {
  if (!def) return { fehler: "unbekannt", satz: REGEL_REFUS.UNBEKANNT, grenze: "" };
  if (wert == null) return { ok: true };
  if (def.werte) return def.werte.includes(wert) ? { ok: true } : { fehler: "wahl", satz: REGEL_REFUS.WAHL, grenze: grenzenText(def) };
  if (typeof wert !== "number" || !Number.isFinite(wert)) return { fehler: "keine_zahl", satz: REGEL_REFUS.KEINE_ZAHL, grenze: "" };
  if (def.min != null && wert < def.min) return { fehler: "unter_min", satz: REGEL_REFUS.UNTER, grenze: mitEinheit(def.min, def.einheit) };
  if (def.max != null && wert > def.max) return { fehler: "ueber_max", satz: REGEL_REFUS.UEBER, grenze: mitEinheit(def.max, def.einheit) };
  return { ok: true };
}

/** C2-EINSTELLEN (23.12.2026, clé fix:hausregeln_wirken_1223) : une règle que le calcul ne lit pas n'a pas de champ, une phrase le dit. */
export const REGEL_OHNE_WIRKUNG = Object.freeze({
  warngeberJeRichtungMin: "Hier gibt es nichts einzustellen. Die Zahl der Warngeber folgt aus der Zählweise, dem Abstand und der Länge der Arbeitsstelle.",
});
export const regelOhneWirkung = (k) => (hausregelnWirkenAn() && Object.hasOwn(REGEL_OHNE_WIRKUNG, k) ? REGEL_OHNE_WIRKUNG[k] : null);

/** Une ligne par paramètre : standard, maison, bornes, source, et s'il s'écarte du standard. */
export function regelZeilen(haus, standard = PARAMETER) {
  const h = haus || {};
  return Object.entries(standard).map(([k, def]) => {
    const eigen = h[k] != null && h[k] !== def.wert;
    return {
      k, wort: PARAMETER_WORT[k] || k, art: regelArt(def), def, einheit: def.einheit || "", standard: def.wert ?? null, haus: h[k] ?? null,
      gilt: h[k] ?? def.wert ?? null, abweichend: eigen, grenzen: grenzenText(def), quelle: def.quelle || "",
    };
  });
}

/** Le brouillon reçoit une valeur : refusée hors bornes ; égale au standard (ou vide), le réglage s'en va. */
export function entwurfSetzen(entwurf, k, wert, standard = PARAMETER) {
  const def = Object.hasOwn(standard, k) ? standard[k] : null;
  const p = wertPruefen(def, wert);
  if (!p.ok) return p;
  const neu = { ...(entwurf || {}) };
  if (wert == null || wert === def.wert) delete neu[k]; else neu[k] = wert;
  return { ok: true, entwurf: neu };
}
/** Ce qui change entre la couche enregistrée et le brouillon. */
export function aenderungen(haus, entwurf, standard = PARAMETER) {
  const a = haus || {};
  const b = entwurf || {};
  return Object.keys(standard).filter((k) => (a[k] ?? null) !== (b[k] ?? null)).map((k) => ({ k, wort: PARAMETER_WORT[k] || k, alt: a[k] ?? null, neu: b[k] ?? null }));
}
/** Peut-on enregistrer ? Il faut le droit, un changement et un motif. */
export function speicherSperre({ haus, entwurf, grund, darfAendern, nurLesen, standard = PARAMETER }) {
  if (nurLesen) return REGEL_REFUS.NUR_LESEN;
  if (!darfAendern) return REGEL_REFUS.RECHT;
  if (!aenderungen(haus, entwurf, standard).length) return "Es wurde nichts geändert.";
  return String(grund || "").trim() ? null : REGEL_REFUS.GRUND;
}

/**
 * @param {object}   p
 * @param {object}   p.haus             la couche de la maison (repository.js `regelwerkLesen().werte`)
 * @param {object}   [p.standard]       les paramètres et leurs bornes (par défaut PARAMETER de regelwerk.js)
 * @param {function} p.onSpeichern      (neu, grund) — la couche entière, et le motif
 * @param {function} p.onZuruecksetzen  (grund) — toute la maison revient au standard
 * @param {boolean}  p.darfAendern
 * @param {boolean}  [p.nurLesen]
 */
export default function RegelwerkEditor({ haus, standard = PARAMETER, onSpeichern, onZuruecksetzen, darfAendern, nurLesen }) {
  const [entwurf, setEntwurf] = useState(null);
  const [grund, setGrund] = useState("");
  const [meldung, setMeldung] = useState(null);
  const gespeichert = useMemo(() => haus || {}, [haus]);
  const stand = entwurf || gespeichert;
  const zeilen = useMemo(() => regelZeilen(stand, standard), [stand, standard]);
  const gesperrt = Boolean(nurLesen) || !darfAendern;
  const offen = aenderungen(gespeichert, stand, standard);
  const sperre = speicherSperre({ haus: gespeichert, entwurf: stand, grund, darfAendern, nurLesen, standard });
  const abweichend = zeilen.filter((z) => z.abweichend).length;

  /** Rend `false` quand la valeur est refusée : le champ reprend alors celle d'avant (felder.jsx). */
  function setzen(k, wert) {
    const r = entwurfSetzen(stand, k, wert, standard);
    if (!r.ok) { setMeldung({ k, satz: r.satz, grenze: r.grenze }); return false; }
    setMeldung(null);
    setEntwurf(r.entwurf);
    return true;
  }
  async function speichern() {
    if (sperre) { setMeldung({ k: null, satz: sperre, grenze: "" }); return; }
    if ((await onSpeichern(stand, grund.trim())) !== false) { setEntwurf(null); setGrund(""); setMeldung(null); }
  }
  async function allesZurueck() {
    if (!grund.trim()) { setMeldung({ k: null, satz: REGEL_REFUS.GRUND, grenze: "" }); return; }
    if ((await onZuruecksetzen(grund.trim())) !== false) { setEntwurf(null); setGrund(""); setMeldung(null); }
  }

  return (
    <section className="sec" data-anker="projektierung-regelwerk">
      <div className="sec-h"><span className="sec-n">⚙️</span><span className="sec-t">{tt("RECHENREGELN DES HAUSES")} ({zeilen.length})</span>
        {abweichend > 0 && <span className="kf-chip orange" data-anker="projektierung-regelwerk-abweichend">{tt("weicht vom Standard ab")}: {abweichend}</span>}</div>
      <div className="sec-b">
        <div className="hint">{tt("Jede Regel hat einen Standardwert, Grenzen und eine Quelle. Der Wert des Hauses gilt für alle neuen Berechnungen, ein Wert außerhalb der Grenzen wird nicht übernommen.")}</div>
        <div className="hint" data-anker="projektierung-regelwerk-geprueft">{tt("Bereits geprüfte Dossiers behalten die Rechenregeln des Tages ihrer Planprüfung, ihre Berechnung ist festgeschrieben.")}</div>
        {gesperrt && <div className="hint" data-anker="projektierung-regelwerk-gesperrt">{tt(nurLesen ? REGEL_REFUS.NUR_LESEN : REGEL_REFUS.RECHT)}</div>}
        {meldung && <div className="hint" role="alert" data-anker="projektierung-regelwerk-meldung"><span className="kf-chip orange">{tt("nicht übernommen")}</span>{" "}
          {meldung.k && <b>{tt(PARAMETER_WORT[meldung.k] || meldung.k)}{": "}</b>}{tt(meldung.satz)}{meldung.grenze && <>{" "}<b className="tnum">{meldung.grenze}</b>{"."}</>}</div>}
        <div className="table-scroll"><table className="tbl"><thead><tr>
          <th>{tt("Regel")}</th><th className="r">{tt("Standard")}</th><th>{tt("Wert des Hauses")}</th><th>{tt("Grenzen")}</th><th>{tt("Quelle")}</th><th className="no-print" /></tr></thead>
          <tbody>{zeilen.map((z) => (
            <tr key={z.k} data-anker={`projektierung-regelwerk-zeile-${z.k}`}>
              <td>{tt(z.wort)}{z.einheit && <span className="fns">{" ["}{z.einheit}{"]"}</span>}
                {z.abweichend && <div><span className="kf-chip orange" data-anker={`projektierung-regelwerk-marke-${z.k}`}>{tt("weicht vom Standard ab")}</span></div>}</td>
              <td className="r tnum">{z.art === ART.WAHL && z.standard != null ? tt(regelWertText(z.def, z.standard)) : regelWertText(z.def, z.standard)}</td>
              <td>{regelOhneWirkung(z.k) ? <span className="fns" data-anker={`projektierung-regelwerk-fest-${z.k}`}>{tt(regelOhneWirkung(z.k))}</span> : <>
                {z.art === ART.ZAHL && <ZahlFeld anker={`projektierung-regelwerk-${z.k}`} wert={z.haus ?? undefined} platzhalter={z.standard == null ? "—" : zahl(z.standard)} gesperrt={gesperrt} onWert={(v) => setzen(z.k, v)} />}
                {z.art === ART.SCHALTER && <JaNein anker={`projektierung-regelwerk-${z.k}`} wert={z.haus ?? undefined} gesperrt={gesperrt} worte={[tt("ja"), tt("nein")]} onWert={(v) => setzen(z.k, v)} />}
                {z.art === ART.WAHL && <JosanWahl className="inp" data-anker={`projektierung-regelwerk-${z.k}`} disabled={gesperrt} value={z.haus ?? ""} onChange={(e) => setzen(z.k, e.target.value || undefined)}>
                  <option value="">{tt("Standard")}</option>{z.def.werte.map((w) => <option key={String(w)} value={w}>{tt(WAHL_WORT[w] || String(w))}</option>)}</JosanWahl>}</>}
              </td>
              <td className="tnum">{z.grenzen}</td><td className="fns">{z.quelle}</td>
              <td className="no-print">{z.abweichend && !gesperrt && <button className="linkbtn" data-anker={`projektierung-regelwerk-standard-${z.k}`} onClick={() => setzen(z.k, undefined)}>{tt("Auf Standard zurücksetzen")}</button>}</td>
            </tr>))}
          </tbody></table></div>
        {!gesperrt && <div className="no-print" data-anker="projektierung-regelwerk-speichern-rahmen">
          {offen.length > 0 && <div className="hint" data-anker="projektierung-regelwerk-aenderungen"><b>{tt("Noch nicht gespeichert")} ({offen.length})</b>
            {offen.map((a) => <div key={a.k}>{tt(a.wort)}{": "}<span className="tnum">{regelWertText(standard[a.k], a.alt ?? standard[a.k].wert)}</span>{" → "}<b className="tnum">{regelWertText(standard[a.k], a.neu ?? standard[a.k].wert)}</b></div>)}</div>}
          <label>{tt("Grund der Änderung")}<TextFeld anker="projektierung-regelwerk-grund" wert={grund} onWert={(v) => { setGrund(v || ""); return true; }} /></label>
          <button className="btn-prim" data-anker="projektierung-regelwerk-speichern" disabled={Boolean(sperre)} title={sperre ? tt(sperre) : undefined} onClick={speichern}>{tt("Rechenregeln speichern")}</button>{" "}
          {offen.length > 0 && <button className="btn-ghost" data-anker="projektierung-regelwerk-verwerfen" onClick={() => { setEntwurf(null); setMeldung(null); }}>{tt("Änderungen verwerfen")}</button>}{" "}
          <button className="btn-ghost" data-anker="projektierung-regelwerk-alles-standard" disabled={!Object.keys(gespeichert).length || !grund.trim()} title={tt(REGEL_REFUS.GRUND)} onClick={allesZurueck}>{tt("Alle Regeln auf Standard zurücksetzen")}</button>
        </div>}
      </div>
    </section>
  );
}
