// ============================================================
//  PROJEKTIERUNG · LA SECTION « FESTE ABSPERRUNG · SYSTEM UND MATERIAL »
//
//  Choix du système (faSysteme.js), valeurs de la Betriebsanleitung, puis
//  par FA du plan : longueur, tronçons, champs, montants, Bahnerdungen,
//  distance à l'axe de la voie voisine et vitesse contre les limites ;
//  la liste de matériel ; les limites avec leur source ; les Hinweise.
//  L'écran ne calcule rien : faPlanung.js. Toutes les saisies vont dans UN
//  champ : optionen.fa.
// ============================================================
import { useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { kmZahl } from "../regeln.js";
import { faPlanung } from "../faPlanung.js";
import { FA_FELDER, FA_PROFILE } from "../faSysteme.js";
import { FA_TEXT } from "../hinweisTextFa.js";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";

const de = (x, stellen = 2) => (typeof x === "number" ? x.toFixed(stellen).replace(".", ",") : "—");
const km3 = (x) => de(x, 3);
const stueck = (x) => (typeof x === "number" ? String(x) : "—");
const zahlLesen = (text) => { const x = Number(String(text).trim().replace(",", ".")); return String(text).trim() !== "" && Number.isFinite(x) && x > 0 ? x : null; };
const HERKUNFT_WORT = { betriebsanleitung: "aus der Betriebsanleitung", profil: "öffentliche Quelle", regelwerk: "Einstellung des Hauses" };
const HERKUNFT_CHIP = { betriebsanleitung: "kf-chip gruen", profil: "kf-chip grau", regelwerk: "kf-chip grau" };
const BEFESTIGUNG_WORT = { magnet: "Magnet am Schienenfuß", klemmung: "Klemmung am Schienenfuß" };
const satz = (h) => { const t = FA_TEXT[h.code]; return typeof t === "function" ? t(h) : t ? tt(t) : tt("Hinweis ohne Beschreibung"); };
const profilName = (p) => (p.hersteller ? `${p.hersteller} · ${p.baureihe}` : p.baureihe);

export function FaAbschnitt({ plan, modell, optionen, setzen, haus, nurLesen }) {
  const eingaben = useMemo(() => ((optionen || {}).fa && typeof optionen.fa === "object" ? optionen.fa : {}), [optionen]);
  const fa = useMemo(() => faPlanung(modell || null, plan || null, eingaben, { haus }), [modell, plan, eingaben, haus]);
  const [neu, setNeu] = useState({ gleis: "", km: "", breite: "" });
  const fest = Boolean(nurLesen) || typeof setzen !== "function";
  const schreiben = (teil) => { if (!fest) setzen("fa", { ...eingaben, ...teil }); };
  const wertSetzen = (feld, text) => {
    const werte = { ...(eingaben.werte || {}) };
    const x = zahlLesen(text);
    if (x == null) delete werte[feld]; else werte[feld] = x;
    schreiben({ werte });
  };
  const gleisSetzen = (gleis, teil) => schreiben({ jeGleis: { ...(eingaben.jeGleis || {}), [gleis]: { ...((eingaben.jeGleis || {})[gleis] || {}), ...teil } } });
  const durchgaenge = Array.isArray(eingaben.durchgaenge) ? eingaben.durchgaenge : [];
  const durchgangDazu = () => {
    const km = kmZahl(neu.km);
    const gleis = neu.gleis || (fa.zeilen[0] || {}).gleis;
    if (km == null || !gleis) return;
    schreiben({ durchgaenge: [...durchgaenge, { gleis, km, breiteM: zahlLesen(neu.breite) }] });
    setNeu({ gleis: "", km: "", breite: "" });
  };

  if (!fa.noetig) return null;
  const zeilen = fa.zeilen.filter((z) => !z.fehler);

  return (
    <section className="sec" data-anker="projektierung-fa">
      <div className="sec-h"><span className="sec-n">🚧</span><span className="sec-t">{tt("FESTE ABSPERRUNG · SYSTEM UND MATERIAL")}</span></div>
      <div className="sec-b">
        <div className="kpis">
          <div className="kpi"><div className="kv tnum">{fa.zeilen.length}</div><div className="kl">{tt("Feste Absperrungen")}</div></div>
          <div className="kpi"><div className="kv tnum">{zeilen.reduce((s, z) => s + z.abgesperrtM, 0)}</div><div className="kl">{tt("abgesperrte Länge [m]")}</div></div>
          <div className="kpi"><div className="kv tnum">{zeilen.every((z) => typeof z.pfosten === "number") ? zeilen.reduce((s, z) => s + z.pfosten, 0) : "—"}</div><div className="kl">{tt("Pfosten")}</div></div>
        </div>

        <div className="fgrid" data-anker="projektierung-fa-system">
          <label>{tt("System der Festen Absperrung")}
            <JosanWahl className="inp" data-anker="projektierung-fa-system-wahl" disabled={fest} value={fa.system} onChange={(ev) => schreiben({ system: ev.target.value })}>
              {Object.values(FA_PROFILE).map((p) => <option key={p.id} value={p.id}>{profilName(p)}</option>)}</JosanWahl></label>
          <label>{tt("Betriebsanleitung (Titel und Stand)")}
            <input className="inp" data-anker="projektierung-fa-betriebsanleitung" disabled={fest} key={eingaben.betriebsanleitung || ""} defaultValue={eingaben.betriebsanleitung || ""}
              onBlur={(ev) => schreiben({ betriebsanleitung: ev.target.value.trim() || undefined })} /></label>
          <div><div className="fns">{tt("Befestigung")}</div>
            <div>{fa.profil.befestigung ? tt(BEFESTIGUNG_WORT[fa.profil.befestigung]) : tt("aus der Betriebsanleitung")}</div></div>
          <div><div className="fns">{tt("Bahnerdung erforderlich")}</div>
            <div className="seg">
              <button className={eingaben.erdung === true ? "on" : ""} disabled={fest} data-anker="projektierung-fa-erdung-ja" title={fest ? tt("Nur lesbar: Dieses Dossier kann hier nicht geändert werden.") : ""} onClick={() => schreiben({ erdung: true })}>{tt("Ja")}</button>
              <button className={eingaben.erdung === false ? "on" : ""} disabled={fest} data-anker="projektierung-fa-erdung-nein" title={fest ? tt("Nur lesbar: Dieses Dossier kann hier nicht geändert werden.") : ""} onClick={() => schreiben({ erdung: false })}>{tt("Nein")}</button></div></div>
        </div>

        <div className="table-scroll"><table className="tbl" data-anker="projektierung-fa-tabelle"><thead><tr>
          <th>{tt("Gleis")}</th><th className="r">{tt("von km")}</th><th className="r">{tt("bis km")}</th><th className="r">{tt("Länge [m]")}</th>
          <th className="r">{tt("Abschnitte")}</th><th className="r">{tt("Durchgänge")}</th><th className="r">{tt("Felder")}</th><th className="r">{tt("Pfosten")}</th>
          <th className="r">{tt("Enden")}</th><th className="r">{tt("Erdungen")}</th><th className="r">{tt("v Nachbargleis [km/h]")}</th>
          <th className="r">{tt("Abstand Gleisachse Soll [m]")}</th><th className="r">{tt("Abstand Gleisachse Ist [m]")}</th><th className="r">{tt("Gleisabstand [m]")}</th></tr></thead>
          <tbody>{fa.zeilen.map((z) => (z.fehler
            ? <tr key={z.gleis}><td className="b">{z.gleis}<div className="fns">{z.name}</div></td><td colSpan={13}><span className="kf-chip orange">{tt("nicht berechnet")}</span></td></tr>
            : <tr key={z.gleis} data-anker={`projektierung-fa-zeile-${z.gleis}`}><td className="b">{z.gleis}<div className="fns">{z.name}</div></td>
              <td className="r tnum">{km3(z.kmVon)}</td><td className="r tnum">{km3(z.kmBis)}</td>
              <td className="r tnum b">{z.abgesperrtM}{z.abgesperrtM !== z.gesamtM && <div className="fns">{tt("von")} {z.gesamtM}</div>}</td>
              <td className="r tnum">{z.abschnitte.length}</td><td className="r tnum">{z.durchgaenge.filter((d) => d.innerhalb).length}</td>
              <td className="r tnum b">{stueck(z.felder)}</td><td className="r tnum b">{stueck(z.pfosten)}</td><td className="r tnum">{z.enden}</td><td className="r tnum">{stueck(z.erdungen)}</td>
              <td className="r tnum">{z.vKmh ?? "—"}{z.vImSystem === false && <>{" "}<span className="kf-chip orange">{tt("über Systemgrenze")}</span></>}</td>
              <td className="r tnum">{de(z.abstandSollM)}{z.abstandEinstellbar === false && <>{" "}<span className="kf-chip orange">{tt("nicht einstellbar")}</span></>}
                {z.reduzierungM > 0 && <div className="fns">{tt("mit Reduzierung")}</div>}</td>
              <td className="r tnum">{de(z.abstandIstM)}</td>
              <td className="r tnum">{de(z.gleisabstandM)}{z.abstandBisArbeitsgleisM != null && <div className="fns">{tt("bis Mitte Arbeitsgleis")} {de(z.abstandBisArbeitsgleisM)}</div>}</td></tr>))}
          </tbody></table></div>

        {!fest && <div className="fgrid no-print" data-anker="projektierung-fa-eingaben">
          {Object.entries(FA_FELDER).map(([feld, f]) => (
            <label key={feld}>{tt(f.name)} [{f.einheit}]
              <input className="inp num" inputMode="decimal" key={`${feld}|${(eingaben.werte || {})[feld] ?? ""}`} data-anker={`projektierung-fa-wert-${feld}`}
                defaultValue={(eingaben.werte || {})[feld] != null ? de((eingaben.werte || {})[feld]) : ""}
                placeholder={fa.werte[feld].wert != null ? de(fa.werte[feld].wert) : tt("aus der Betriebsanleitung")} onBlur={(ev) => wertSetzen(feld, ev.target.value)} /></label>))}
          {zeilen.map((z) => { const je = (eingaben.jeGleis || {})[z.gleis] || {}; return (
            <div key={z.gleis} data-anker={`projektierung-fa-gleis-${z.gleis}`}><div className="fns">{z.gleis} · {z.name}</div>
              <label>{tt("Abstand zur Gleisachse des Nachbargleises [m]")}
                <input className="inp num" inputMode="decimal" key={`a|${je.abstandM ?? ""}`} defaultValue={je.abstandM != null ? de(je.abstandM) : ""} placeholder={de(z.abstandSollM)}
                  onBlur={(ev) => gleisSetzen(z.gleis, { abstandM: zahlLesen(ev.target.value) ?? undefined })} /></label>
              <label>{tt("Gleisabstand [m]")}
                <input className="inp num" inputMode="decimal" key={`g|${je.gleisabstandM ?? ""}`} defaultValue={je.gleisabstandM != null ? de(je.gleisabstandM) : ""}
                  placeholder={z.gleisabstandLautPlanM != null ? de(z.gleisabstandLautPlanM) : undefined}
                  onBlur={(ev) => gleisSetzen(z.gleis, { gleisabstandM: zahlLesen(ev.target.value) ?? undefined })} /></label>
              {(z.gleisabstandLautPlanM != null || z.reduzierungLautPlan != null) && <div className="fns" data-anker={`projektierung-fa-lautplan-${z.gleis}`}>{tt("Laut Sicherungsplan")}{": "}
                {[z.gleisabstandLautPlanM != null ? `${tt("Gleisabstand")} ${de(z.gleisabstandLautPlanM)} m` : null,
                  z.reduzierungLautPlan != null ? tt(z.reduzierungLautPlan ? "mit Reduzierung des seitlichen Gleisbereichs" : "ohne Reduzierung des seitlichen Gleisbereichs") : null].filter(Boolean).join(" · ")}</div>}
              <div className="seg">
                <button className={(z.mitReduzierung ?? je.mitReduzierung === true) ? "on" : ""} onClick={() => gleisSetzen(z.gleis, { mitReduzierung: !(z.mitReduzierung ?? je.mitReduzierung === true) })}>{tt("mit Reduzierung")}</button>
                <button className={je.gbm === true ? "on" : ""} onClick={() => gleisSetzen(z.gleis, { gbm: je.gbm !== true })}>{tt("Gleisbaumaschinen")}</button></div></div>); })}
        </div>}

        <div className="table-scroll"><table className="tbl" data-anker="projektierung-fa-durchgaenge"><thead><tr>
          <th>{tt("Durchgang")}</th><th>{tt("Gleis")}</th><th className="r">{tt("km")}</th><th className="r">{tt("Breite [m]")}</th><th className="no-print"></th></tr></thead>
          <tbody>{durchgaenge.map((d, i) => (
            <tr key={`${d.gleis}-${d.km}-${i}`}><td className="tnum">{i + 1}</td><td className="b">{d.gleis}</td><td className="r tnum">{km3(d.km)}</td><td className="r tnum">{de(d.breiteM)}</td>
              <td className="no-print">{!fest && <button className="linkbtn" data-anker={`projektierung-fa-durchgang-weg-${i}`} onClick={() => schreiben({ durchgaenge: durchgaenge.filter((x, j) => j !== i) })}>{tt("Entfernen")}</button>}</td></tr>))}
            {durchgaenge.length === 0 && <tr><td colSpan={5} className="fns">{tt("Kein Durchgang eingetragen")}</td></tr>}
            {!fest && <tr className="no-print"><td>{tt("Neu")}</td>
              <td><JosanWahl className="inp cell" value={neu.gleis || (zeilen[0] || {}).gleis || ""} onChange={(ev) => setNeu({ ...neu, gleis: ev.target.value })}>
                {zeilen.map((z) => <option key={z.gleis} value={z.gleis}>{z.gleis}</option>)}</JosanWahl></td>
              <td><input className="inp cell num" inputMode="decimal" data-anker="projektierung-fa-durchgang-km" value={neu.km} onChange={(ev) => setNeu({ ...neu, km: ev.target.value })} /></td>
              <td><input className="inp cell num" inputMode="decimal" data-anker="projektierung-fa-durchgang-breite" value={neu.breite} onChange={(ev) => setNeu({ ...neu, breite: ev.target.value })} /></td>
              <td><button className="btn-ghost" data-anker="projektierung-fa-durchgang-dazu" onClick={durchgangDazu}>{tt("Hinzufügen")}</button></td></tr>}
          </tbody></table></div>

        <div className="table-scroll"><table className="tbl" data-anker="projektierung-fa-material"><thead><tr>
          <th>{tt("Material")}</th><th className="r">{tt("Menge")}</th><th>{tt("Einheit")}</th></tr></thead>
          <tbody>{fa.material.map((m) => (
            <tr key={m.code} data-anker={`projektierung-fa-material-${m.code}`}><td className="b">{tt(m.artikel)}</td><td className="r tnum b">{m.menge}</td><td>{tt(m.einheit)}</td></tr>))}
            {fa.material.length === 0 && <tr><td colSpan={3} className="fns">{tt("Die Mengen bleiben offen, bis die Länge eines Feldes eingetragen ist")}</td></tr>}
          </tbody></table></div>

        <div className="table-scroll"><table className="tbl" data-anker="projektierung-fa-grenzen"><thead><tr>
          <th>{tt("Grenze des Systems")}</th><th className="r">{tt("Wert")}</th><th>{tt("Herkunft")}</th><th>{tt("Quelle")}</th></tr></thead>
          <tbody>{fa.grenzen.map((g) => (
            <tr key={g.feld}><td>{tt(g.name)}</td>
              <td className="r tnum b">{g.wert != null ? `${de(g.wert)} ${g.einheit}` : "—"}{g.vermerk === "mindestens" && <div className="fns">{tt("mindestens")}</div>}</td>
              <td>{g.herkunft ? <span className={HERKUNFT_CHIP[g.herkunft]}>{tt(HERKUNFT_WORT[g.herkunft])}</span> : <span className="kf-chip orange">{tt("aus der Betriebsanleitung")}</span>}</td>
              <td className="fns">{g.dokument ? `${g.dokument}${g.stand ? `, ${g.stand}` : ""}${g.stelle ? `, ${g.stelle}` : ""}` : "—"}
                {g.url && <div><a className="linkbtn no-print" href={g.url} target="_blank" rel="noreferrer">{tt("Quelle öffnen")}</a></div>}</td></tr>))}
          </tbody></table></div>

        {fa.hinweise.map((h, i) => (
          <div key={`${h.code}-${h.gleis || ""}-${i}`} className="hint" data-anker={`projektierung-fa-hinweis-${h.code}`}>
            <span className="kf-chip grau">{tt("Hinweis")}</span>{" "}{h.gleis ? `${h.gleis} · ` : ""}{satz(h)}</div>))}
      </div>
    </section>
  );
}

export default FaAbschnitt;
