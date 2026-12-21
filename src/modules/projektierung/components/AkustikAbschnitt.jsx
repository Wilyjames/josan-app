// ============================================================
//  PROJEKTIERUNG · L'AUDIBILITÉ DU SIGNAL D'AVERTISSEMENT (écran)
//
//  Le calcul est dans akustik.js, les valeurs sourcées dans akustikDaten.js.
//  L'écran montre les machines présentes (celles du Sicherungsplan, puis
//  celles que le planificateur ajoute), le niveau requis, le verdict par
//  feuille et la courbe du niveau le long du Warnbereich. Tout ce qui se
//  saisit part dans UN champ du dossier : optionen.akustik.
// ============================================================
import { tt } from "../../../i18n.js";
import { akustik } from "../akustik.js";
import { KATASTER_MASCHINEN } from "../akustikDaten.js";
import { AKUSTIK_TEXT } from "../hinweisTextAkustik.js";
import { JaNein, TextFeld, ZahlFeld } from "./felder.jsx";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";

const ROT = "#c00000";
const DUNKEL = "#1a1a1a";
const GRAU = "#8a8a8a";
const zahl = (v) => (v == null ? "—" : String(v).replace(".", ","));
const URTEIL = { reicht: ["gruen", "Reicht"], knapp: ["orange", "Knapp"], reicht_nicht: ["orange", "Reicht nicht"], offen: ["grau", "Offen"] };
const satz = (h) => { const t = AKUSTIK_TEXT[h.code]; return typeof t === "function" ? t(h) : t || h.code; };

/** La courbe du niveau le long du Warnbereich, avec le niveau requis et les Warngeber. */
export function PegelKurve({ zeile, erforderlichDbA }) {
  const kurve = zeile.kurve || [];
  if (kurve.length < 2) return null;
  const B = 600, H = 180, L = 44, R = 10, O = 12, U = 26;
  const werte = kurve.map((k) => k.pegelDbA).concat(erforderlichDbA == null ? [] : [erforderlichDbA]);
  const yMin = Math.floor((Math.min(...werte) - 2) / 5) * 5;
  const yMax = Math.ceil((Math.max(...werte) + 2) / 5) * 5;
  const x = (m) => L + (m / zeile.laengeM) * (B - L - R);
  const y = (db) => O + (1 - (db - yMin) / (yMax - yMin)) * (H - O - U);
  const stufen = [];
  for (let s = yMin; s <= yMax; s += 5) stufen.push(s);
  return (
    <svg viewBox={`0 0 ${B} ${H}`} width="100%" role="img" aria-label={tt("Warnsignalpegel entlang des Warnbereichs")} data-anker="akustik-kurve">
      {stufen.map((s) => (
        <g key={s}>
          <line x1={L} y1={y(s)} x2={B - R} y2={y(s)} stroke={GRAU} strokeWidth="0.5" strokeOpacity="0.5" />
          <text x={L - 5} y={y(s) + 3.5} fontSize="10" textAnchor="end" fill={DUNKEL}>{s}</text>
        </g>
      ))}
      <text x={L} y={H - 6} fontSize="10" fill={DUNKEL}>0 m</text>
      <text x={B - R} y={H - 6} fontSize="10" textAnchor="end" fill={DUNKEL}>{`${zahl(zeile.laengeM)} m`}</text>
      {(zeile.standorte || []).filter((s) => s >= 0 && s <= zeile.laengeM).map((s, i) => (
        <line key={i} x1={x(s)} y1={O} x2={x(s)} y2={H - U} stroke={GRAU} strokeWidth="1" strokeDasharray="3 3" />
      ))}
      {erforderlichDbA != null && <line x1={L} y1={y(erforderlichDbA)} x2={B - R} y2={y(erforderlichDbA)} stroke={ROT} strokeWidth="1.5" strokeDasharray="6 4" />}
      <polyline fill="none" stroke={DUNKEL} strokeWidth="2" points={kurve.map((k) => `${x(k.xM).toFixed(1)},${y(k.pegelDbA).toFixed(1)}`).join(" ")} />
    </svg>
  );
}

export function AkustikAbschnitt({ plan, modell, optionen, setzen, haus, nurLesen }) {
  const eingabe = (optionen || {}).akustik || {};
  const a = akustik(modell || {}, plan || {}, eingabe, { haus });
  if (!a.blaetter.length && !a.maschinen.length) return null;
  const gesperrt = nurLesen === true || typeof setzen !== "function";
  const jaNein = [tt("Ja"), tt("Nein")];
  const schreiben = (teil) => {
    const neu = { ...eingabe, ...teil };
    for (const k of Object.keys(neu)) if (neu[k] === undefined || (Array.isArray(neu[k]) && !neu[k].length)) delete neu[k];
    return setzen("akustik", Object.keys(neu).length ? neu : undefined);
  };
  const eigene = eingabe.maschinen || [];
  const eigeneSetzen = (i, feld, wert) => schreiben({ maschinen: eigene.map((m, j) => (j === i ? { ...m, [feld]: wert } : m)) });
  const anlageSetzen = (name, an) => {
    const neu = { ...(eingabe.eigeneWarnanlage || {}) };
    if (an) neu[name] = true; else delete neu[name];
    return schreiben({ eigeneWarnanlage: Object.keys(neu).length ? neu : undefined });
  };
  const ausSipla = a.maschinen.filter((m) => m.herkunft === "sipla");
  const sichtbar = a.hinweise.filter((h) => h.code);

  return (
    <section className="sec" data-anker="projektierung-akustik">
      <div className="sec-h"><span className="sec-n">🔊</span><span className="sec-t">{tt("HÖRBARKEIT DES WARNSIGNALS")}</span></div>
      <div className="sec-b">
        <div className="kpis">
          <div className="kpi"><div className="kv tnum">{zahl(a.stoerschallDbA)}</div><div className="kl">{tt("Störschall [dB(A)]")}</div></div>
          <div className="kpi"><div className="kv tnum">{zahl(a.erforderlichDbA)}</div><div className="kl">{tt("Erforderlicher Signalpegel am Ohr [dB(A)]")}</div></div>
          <div className="kpi"><div className="kv tnum">{zahl(a.parameter.werte.ueberStoerschallDb)}</div><div className="kl">{tt("Abstand zum Störschall [dB(A)]")}</div></div>
        </div>

        <div className="table-scroll">
          <table className="tbl" data-anker="akustik-maschinen">
            <thead><tr><th>{tt("Maschine")}</th><th>{tt("Herkunft")}</th><th>{tt("Störschall [dB(A)]")}</th><th>{tt("Störschallkataster [dB(A)]")}</th><th>{tt("Maschineneigene Warnanlage")}</th><th className="no-print" /></tr></thead>
            <tbody>
              {ausSipla.map((m, i) => (
                <tr key={`s${i}`}>
                  <td>{m.name}</td><td>{tt("Sicherungsplan")}</td><td className="tnum">{zahl(m.dbA)}</td><td className="tnum">{zahl(m.katasterDbA)}</td>
                  <td><JaNein worte={jaNein} wert={m.eigeneWarnanlage} gesperrt={gesperrt} onWert={(v) => anlageSetzen(m.name, v === true)} /></td><td className="no-print" />
                </tr>
              ))}
              {eigene.map((m, i) => (
                <tr key={`e${i}`}>
                  <td><TextFeld wert={m.name} gesperrt={gesperrt} anker={`akustik-maschine-${i}`} onWert={(v) => eigeneSetzen(i, "name", v)} /></td>
                  <td>{tt("Eingabe")}</td>
                  <td><ZahlFeld wert={m.dbA} gesperrt={gesperrt} anker={`akustik-dba-${i}`} onWert={(v) => eigeneSetzen(i, "dbA", v)} /></td>
                  <td className="tnum">{zahl((a.maschinen.find((x) => x.herkunft === "eingabe" && x.name === (m.name || "")) || {}).katasterDbA)}</td>
                  <td><JaNein worte={jaNein} wert={m.eigeneWarnanlage === true} gesperrt={gesperrt} onWert={(v) => eigeneSetzen(i, "eigeneWarnanlage", v === true ? true : undefined)} /></td>
                  <td className="no-print">{!gesperrt && <button className="linkbtn" onClick={() => schreiben({ maschinen: eigene.filter((_, j) => j !== i) })}>{tt("Entfernen")}</button>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!gesperrt && (
          <div className="fgrid no-print">
            <label>{tt("Maschine aus dem Störschallkataster übernehmen")}
              <JosanWahl className="inp" data-anker="akustik-kataster" value="" onChange={(e) => { const k = KATASTER_MASCHINEN[Number(e.target.value)]; if (k) schreiben({ maschinen: [...eigene, { name: k.name, dbA: k.dbA }] }); }}>
                <option value="">{tt("Bitte wählen")}</option>
                {KATASTER_MASCHINEN.map((k, i) => <option key={i} value={i}>{`${k.name} · ${k.dbA} dB(A)`}</option>)}
              </JosanWahl>
            </label>
            <label>{tt("Warnsignalpegel in 1 m [dB(A)]")}
              <ZahlFeld wert={eingabe.pegelDbA} gesperrt={gesperrt} anker="akustik-pegel" platzhalter={(a.blaetter[0] || {}).pegelDbA} onWert={(v) => schreiben({ pegelDbA: v })} />
            </label>
            <label>{tt("Zugfahrten auf einem dritten Gleis")}
              <JaNein worte={jaNein} wert={eingabe.drittesGleis === true} gesperrt={gesperrt} onWert={(v) => schreiben({ drittesGleis: v === true ? true : undefined })} />
            </label>
          </div>
        )}
        {!gesperrt && <div className="no-print"><button className="btn-ghost" data-anker="akustik-maschine-neu" onClick={() => schreiben({ maschinen: [...eigene, { name: "" }] })}>{tt("Maschine hinzufügen")}</button></div>}

        {a.blaetter.length > 0 && (
          <div className="table-scroll">
            <table className="tbl" data-anker="akustik-blaetter">
              <thead><tr><th>{tt("Blatt")}</th><th>{tt("Signalpegel in 1 m [dB(A)]")}</th><th>{tt("Warngeber")}</th><th>{tt("Abstand geplant [m]")}</th><th>{tt("Abstand höchstens [m]")}</th><th>{tt("Niedrigster Pegel [dB(A)]")}</th><th>{tt("Reserve [dB]")}</th><th>{tt("Ergebnis")}</th></tr></thead>
              <tbody>
                {a.blaetter.map((b, i) => (
                  <tr key={i}>
                    <td>{b.gleis || "—"}</td><td className="tnum">{zahl(b.pegelDbA)}</td><td className="tnum">{zahl(b.anzahl)}{b.zusaetzlich ? ` (+${b.zusaetzlich})` : ""}</td>
                    <td className="tnum">{zahl(b.abstandM)}</td><td className="tnum">{b.erreichbar === false ? tt("nicht erreichbar") : zahl(b.abstandMaxM)}</td>
                    <td className="tnum">{zahl(b.minPegelDbA)}</td><td className="tnum">{zahl(b.reserveDb)}</td>
                    <td><span className={`kf-chip ${URTEIL[b.urteil][0]}`}>{tt(URTEIL[b.urteil][1])}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {a.blaetter.filter((b) => b.kurve.length > 1).map((b, i) => (
          <div key={i}>
            <div className="fns">{tt("Warnsignalpegel entlang des Warnbereichs")}{b.gleis ? ` · ${b.gleis}` : ""} · {tt("gestrichelt rot: erforderlicher Pegel, senkrecht: Warngeber")}</div>
            <PegelKurve zeile={b} erforderlichDbA={a.erforderlichDbA} />
          </div>
        ))}
        {sichtbar.map((h, i) => <div key={i} className="hint" data-anker={`akustik-hinweis-${h.code}`}>{satz(h)}</div>)}
        <div className="fns">{tt("Rechenmodell: Punktschallquelle im Freifeld, Kette feldseitig im Abstand e zur Gleisachse. Maßgebend bleiben das Diagramm des Herstellers bzw. der BG BAU (C 432) und die Wahrnehmbarkeitsprobe vor Ort.")}</div>
      </div>
    </section>
  );
}

export default AkustikAbschnitt;
