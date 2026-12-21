// ============================================================
//  PROJEKTIERUNG · LA SECTION « SONDERFÄLLE » DU DOSSIER
//
//  Des blocs que l'on active : Bahnübergangsposten, Weichenbereich, lieu sans
//  Sicherheitsraum latéral, entre deux voies, Rangierbetrieb, Stromschiene, Kleinstarbeitsstelle. Chaque bloc : saisies, résultat, Hinweise, sources.
//  L'écran ne calcule rien : sonderfaelle.js. Toutes les saisies vont dans UN
//  champ du dossier : optionen.sonder.
// ============================================================
import { useMemo } from "react";
import { tt } from "../../../i18n.js";
import { sonderAuswerten, sonderMaterial } from "../sonderfaelle.js";
import { BUEP_MITTEL, OHNE_RAUM_ORTE, SONDER_BLOECKE } from "../sonderfaelleDaten.js";
import { SONDER_TEXT } from "../hinweisTextSonder.js";
import { JaNein, TextFeld, ZahlFeld } from "./felder.jsx";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";

const zahl = (x) => (typeof x === "number" ? String(x).replace(".", ",") : "—");
const satz = (h) => { const t = SONDER_TEXT[h.code]; return typeof t === "function" ? t(h) : t ? tt(t) : tt("Hinweis ohne Beschreibung"); };
const VERFAHREN_WORT = { tabelle: "nach Tabelle", stufe: "nach Geschwindigkeitsstufe", formel: "nach Formel" };

function Kpi({ wert, einheit, wort, anker }) {
  return <div className="kpi" data-anker={anker}><div className="kv tnum">{zahl(wert)}{wert != null && einheit ? ` ${einheit}` : ""}</div><div className="kl">{tt(wort)}</div></div>;
}

function BuepBlock({ e, r, feld, fest }) {
  const mittel = Array.isArray(e.mittel) ? e.mittel : [];
  return (<>
    <div className="fgrid" data-anker="projektierung-sonder-buep-eingaben">
      <label>{tt("Geschwindigkeit am Bahnübergang [km/h]")}<ZahlFeld wert={e.vKmh} onWert={(v) => feld({ vKmh: v })} anker="projektierung-sonder-buep-v" gesperrt={fest} /></label>
      <label>{tt("Zeit bis Bahnübergang gesperrt und geräumt [s]")}<ZahlFeld wert={e.schliesszeitS} onWert={(v) => feld({ schliesszeitS: v })} anker="projektierung-sonder-buep-zeit" gesperrt={fest} /></label>
      <label>{tt("Anzahl Gleise")}<ZahlFeld wert={e.gleise} onWert={(v) => feld({ gleise: v })} anker="projektierung-sonder-buep-gleise" gesperrt={fest} /></label>
      <label>{tt("Fahrten in beiden Richtungen je Gleis")}<JaNein wert={e.beideRichtungen} onWert={(v) => feld({ beideRichtungen: v })} anker="projektierung-sonder-buep-richtungen" gesperrt={fest} worte={[tt("Ja"), tt("Nein")]} /></label>
      <label>{tt("Sichtweite auf die Strecke [m]")}<ZahlFeld wert={e.sichtweiteM} onWert={(v) => feld({ sichtweiteM: v })} anker="projektierung-sonder-buep-sicht" gesperrt={fest} /></label>
      <label>{tt("Anzahl Bahnübergangsposten (laut Anordnung)")}<ZahlFeld wert={e.posten} onWert={(v) => feld({ posten: v })} anker="projektierung-sonder-buep-posten" gesperrt={fest} /></label>
    </div>
    <div className="fgrid" data-anker="projektierung-sonder-buep-mittel">{BUEP_MITTEL.map((m) => (
      <label key={m.id}><input type="checkbox" disabled={fest} checked={mittel.includes(m.id)} data-anker={`projektierung-sonder-buep-mittel-${m.id}`}
        onChange={(ev) => feld({ mittel: ev.target.checked ? [...mittel, m.id] : mittel.filter((x) => x !== m.id) })} />{" "}{tt(m.artikel)}</label>))}
    </div>
    <div className="kpis">
      <Kpi wert={r.ankuendigungsstreckeM} einheit="m" wort="Ankündigungsstrecke" anker="projektierung-sonder-buep-strecke" />
      <Kpi wert={r.annaeherungen} wort="Annäherungen (Gleise × Richtungen)" />
      <Kpi wert={r.posten} wort="Bahnübergangsposten" />
      <div className="kpi"><div className="kv">{r.sichtReicht == null ? "—" : r.sichtReicht ? tt("Ja") : tt("Nein")}</div><div className="kl">{tt("Sichtweite reicht")}</div></div>
    </div>
    {r.verfahren && <div className="fns">{tt("Ankündigungsstrecke")} {tt(VERFAHREN_WORT[r.verfahren] || r.verfahren)}: {zahl(r.vStufeKmh)} km/h, {zahl(r.schliesszeitS)} s</div>}
  </>);
}

function WeicheBlock({ e, r, feld, fest }) {
  const zweige = Array.isArray(e.zweige) ? e.zweige : [];
  const zeilen = fest ? zweige : [...zweige, {}];
  const zweigSetzen = (i, teil) => {
    const neu = zweige.map((z) => ({ ...z }));
    neu[i] = { ...(neu[i] || {}), ...teil };
    for (const k of Object.keys(neu[i])) if (neu[i][k] === undefined) delete neu[i][k];
    return feld({ zweige: neu.filter((z) => Object.keys(z).length > 0) });
  };
  const rechnung = (name) => r.zweige.find((z) => z.name === name) || null;
  return (<>
    <div className="fgrid" data-anker="projektierung-sonder-weiche-eingaben">
      <label>{tt("Räumzeit [s]")}<ZahlFeld wert={e.raeumzeitS} onWert={(v) => feld({ raeumzeitS: v })} platzhalter={r.raeumzeitS} anker="projektierung-sonder-weiche-raeumzeit" gesperrt={fest} /></label>
    </div>
    <div className="table-scroll"><table className="tbl" data-anker="projektierung-sonder-weiche-tabelle"><thead><tr>
      <th>{tt("Fahrweg")}</th><th className="r">{tt("v [km/h]")}</th><th className="r">{tt("Annäherungsstrecke [m]")}</th><th>{tt("maßgebend")}</th></tr></thead>
      <tbody>{zeilen.map((z, i) => { const c = z.name ? rechnung(z.name) : r.zweige[i] || null; return (
        <tr key={`${i}-${zweige.length}`} data-anker={`projektierung-sonder-weiche-zweig-${i}`}>
          <td><TextFeld wert={z.name} onWert={(v) => zweigSetzen(i, { name: v })} platzhalter={tt("z. B. Stammgleis, Zweiggleis W 12")} anker={`projektierung-sonder-weiche-name-${i}`} gesperrt={fest} /></td>
          <td className="r"><ZahlFeld wert={z.vKmh} onWert={(v) => zweigSetzen(i, { vKmh: v })} anker={`projektierung-sonder-weiche-v-${i}`} gesperrt={fest} /></td>
          <td className="r tnum b">{c ? zahl(c.annaeherungsstreckeM) : "—"}</td>
          <td>{c && c.massgebend ? <span className="kf-chip orange">{tt("maßgebend")}</span> : ""}</td></tr>); })}
      </tbody></table></div>
    <div className="kpis">
      <Kpi wert={r.massgebendVKmh} einheit="km/h" wort="maßgebende Geschwindigkeit" anker="projektierung-sonder-weiche-v" />
      <Kpi wert={r.massgebendM} einheit="m" wort="größte Annäherungsstrecke" anker="projektierung-sonder-weiche-strecke" />
      <Kpi wert={r.fristS} einheit="s" wort="Sicherheitsfrist" />
    </div>
  </>);
}

function OhneRaumBlock({ e, r, feld, fest }) {
  return (<>
    <div className="fgrid" data-anker="projektierung-sonder-ohneraum-eingaben">
      <label>{tt("Art des Engpasses")}
        <JosanWahl className="inp" disabled={fest} value={e.ort || ""} data-anker="projektierung-sonder-ohneraum-ort" onChange={(ev) => feld({ ort: ev.target.value || undefined })}>
          <option value="">—</option>{Object.entries(OHNE_RAUM_ORTE).map(([k, w]) => <option key={k} value={k}>{tt(w)}</option>)}</JosanWahl></label>
      <label>{tt("Räumort (wohin wird geräumt)")}<TextFeld wert={e.raeumort} onWert={(v) => feld({ raeumort: v })} anker="projektierung-sonder-ohneraum-raeumort" gesperrt={fest} /></label>
      <label>{tt("Weg zum Räumort [m]")}<ZahlFeld wert={e.wegM} onWert={(v) => feld({ wegM: v })} anker="projektierung-sonder-ohneraum-weg" gesperrt={fest} /></label>
      <label>{tt("Geschwindigkeit [km/h]")}<ZahlFeld wert={e.vKmh} onWert={(v) => feld({ vKmh: v })} platzhalter={r.vHerkunft === "plan" ? r.vKmh : null} anker="projektierung-sonder-ohneraum-v" gesperrt={fest} /></label>
      <label>{tt("Räumzeit ohne Engpass [s]")}<ZahlFeld wert={e.raeumzeitRegelS} onWert={(v) => feld({ raeumzeitRegelS: v })} platzhalter={r.raeumzeitRegelS} anker="projektierung-sonder-ohneraum-regel" gesperrt={fest} /></label>
      <label>{tt("verlängerte Räumzeit [s]")}<ZahlFeld wert={e.raeumzeitS} onWert={(v) => feld({ raeumzeitS: v })} anker="projektierung-sonder-ohneraum-raeumzeit" gesperrt={fest} /></label>
    </div>
    <div className="table-scroll"><table className="tbl" data-anker="projektierung-sonder-ohneraum-tabelle"><thead><tr>
      <th>{tt("Fall")}</th><th className="r">{tt("Räumzeit [s]")}</th><th className="r">{tt("Sicherheitszuschlag [s]")}</th><th className="r">{tt("Sicherheitsfrist [s]")}</th><th className="r">{tt("Annäherungsstrecke [m]")}</th></tr></thead>
      <tbody>
        <tr><td>{tt("ohne Engpass")}</td><td className="r tnum">{zahl(r.raeumzeitRegelS)}</td><td className="r tnum">{zahl(r.zuschlagS)}</td><td className="r tnum">{zahl(r.fristRegelS)}</td><td className="r tnum">{zahl(r.annaeherungsstreckeRegelM)}</td></tr>
        <tr><td className="b">{tt("mit verlängerter Räumzeit")}</td><td className="r tnum">{zahl(r.raeumzeitS)}</td><td className="r tnum">{zahl(r.zuschlagS)}</td><td className="r tnum">{zahl(r.fristS)}</td><td className="r tnum b">{zahl(r.annaeherungsstreckeM)}</td></tr>
      </tbody></table></div>
    <div className="kpis">
      <Kpi wert={r.annaeherungsstreckeM} einheit="m" wort="Annäherungsstrecke" anker="projektierung-sonder-ohneraum-strecke" />
      <Kpi wert={r.mehrM} einheit="m" wort="Verlängerung der Annäherungsstrecke" anker="projektierung-sonder-ohneraum-mehr" />
      <Kpi wert={r.vKmh} einheit="km/h" wort={r.vHerkunft === "plan" ? "Geschwindigkeit (aus dem Sicherungsplan)" : "Geschwindigkeit"} />
    </div>
  </>);
}

function ZwischenBlock({ e, r, feld, fest }) {
  return (<>
    <div className="fgrid" data-anker="projektierung-sonder-zwischen-eingaben">
      <label>{tt("Gleisabstand [m]")}<ZahlFeld wert={e.gleisabstandM} onWert={(v) => feld({ gleisabstandM: v })} anker="projektierung-sonder-zwischen-abstand" gesperrt={fest} /></label>
      <label>{tt("Geschwindigkeit Gleis 1 [km/h]")}<ZahlFeld wert={e.vEinsKmh} onWert={(v) => feld({ vEinsKmh: v })} anker="projektierung-sonder-zwischen-v1" gesperrt={fest} /></label>
      <label>{tt("Geschwindigkeit Gleis 2 [km/h]")}<ZahlFeld wert={e.vZweiKmh} onWert={(v) => feld({ vZweiKmh: v })} anker="projektierung-sonder-zwischen-v2" gesperrt={fest} /></label>
    </div>
    <div className="kpis">
      <Kpi wert={r.zwischenraumM} einheit="m" wort="Raum zwischen den Gefahrenbereichen" anker="projektierung-sonder-zwischen-raum" />
      <Kpi wert={r.erforderlichM} einheit="m" wort="erforderliche Breite" />
      <Kpi wert={r.bEinsM} einheit="m" wort="Gefahrenbereich Gleis 1" />
      <Kpi wert={r.bZweiM} einheit="m" wort="Gefahrenbereich Gleis 2" />
      <div className="kpi"><div className="kv">{r.aufenthalt == null ? "—" : r.aufenthalt ? tt("Ja") : tt("Nein")}</div><div className="kl">{tt("Aufenthalt zwischen den Gleisen zulässig")}</div></div>
    </div>
  </>);
}

function RangierBlock({ e, r, feld, fest }) {
  return (<>
    <div className="fgrid" data-anker="projektierung-sonder-rangier-eingaben">
      <label>{tt("Geschwindigkeit der Rangierfahrten [km/h]")}<ZahlFeld wert={e.vKmh} onWert={(v) => feld({ vKmh: v })} anker="projektierung-sonder-rangier-v" gesperrt={fest} /></label>
      <label>{tt("Räumzeit [s]")}<ZahlFeld wert={e.raeumzeitS} onWert={(v) => feld({ raeumzeitS: v })} platzhalter={r.raeumzeitS} anker="projektierung-sonder-rangier-raeumzeit" gesperrt={fest} /></label>
      <label>{tt("Ankündigung der Rangierfahrten durch")}<TextFeld wert={e.ankuendigungDurch} onWert={(v) => feld({ ankuendigungDurch: v })} platzhalter={tt("z. B. Weichenwärter, Rangierleiter")} anker="projektierung-sonder-rangier-ankuendigung" gesperrt={fest} /></label>
      <label>{tt("Sichtweite [m]")}<ZahlFeld wert={e.sichtweiteM} onWert={(v) => feld({ sichtweiteM: v })} anker="projektierung-sonder-rangier-sicht" gesperrt={fest} /></label>
    </div>
    <div className="kpis">
      <Kpi wert={r.annaeherungsstreckeM} einheit="m" wort="Annäherungsstrecke" anker="projektierung-sonder-rangier-strecke" />
      <Kpi wert={r.fristS} einheit="s" wort="Sicherheitsfrist" />
      <div className="kpi"><div className="kv">{r.sichtReicht == null ? "—" : r.sichtReicht ? tt("Ja") : tt("Nein")}</div><div className="kl">{tt("Sichtweite reicht")}</div></div>
    </div>
  </>);
}

function StromBlock({ e, r, feld, fest }) {
  return (<>
    <div className="fgrid" data-anker="projektierung-sonder-strom-eingaben">
      <label>{tt("Nennspannung der Stromschiene [V]")}<ZahlFeld wert={e.nennspannungV} onWert={(v) => feld({ nennspannungV: v })} anker="projektierung-sonder-strom-spannung" gesperrt={fest} /></label>
      <label>{tt("Stromschiene abgeschaltet")}<JaNein wert={e.abgeschaltet} onWert={(v) => feld({ abgeschaltet: v })} anker="projektierung-sonder-strom-abgeschaltet" gesperrt={fest} worte={[tt("Ja"), tt("Nein")]} /></label>
      <label>{tt("abzudeckende Länge [m]")}<ZahlFeld wert={e.abdeckungLaengeM} onWert={(v) => feld({ abdeckungLaengeM: v })} anker="projektierung-sonder-strom-laenge" gesperrt={fest} /></label>
      <label>{tt("Länge einer Stromschienenabdeckung [m]")}<ZahlFeld wert={e.abdeckungElementM} onWert={(v) => feld({ abdeckungElementM: v })} anker="projektierung-sonder-strom-element" gesperrt={fest} /></label>
    </div>
    <div className="kpis">
      <Kpi wert={r.schutzabstandM} einheit="m" wort="Schutzabstand" anker="projektierung-sonder-strom-abstand" />
      <Kpi wert={r.abdeckungen} wort="Stromschienenabdeckungen" anker="projektierung-sonder-strom-abdeckungen" />
      <div className="kpi"><div className="kv">{r.abgeschaltet == null ? tt("offen") : r.abgeschaltet ? tt("Ja") : tt("Nein")}</div><div className="kl">{tt("Stromschiene abgeschaltet")}</div></div>
    </div>
  </>);
}

const BEDINGUNG_WORT = {
  hoechstens_drei: "höchstens drei Versicherte, einer davon sichert", raeumzeit: "Räumzeit höchstens 5 Sekunden", geschwindigkeit: "Geschwindigkeit höchstens 200 km/h",
  sicht: "Beginn der Annäherungsstrecke ist einsehbar", kurz_und_gering: "Arbeiten kurzzeitig und von geringem Umfang",
};

function SelbstBlock({ e, r, feld, fest }) {
  return (<>
    <div className="fgrid" data-anker="projektierung-sonder-selbst-eingaben">
      <label>{tt("Anzahl Versicherte")}<ZahlFeld wert={e.versicherte} onWert={(v) => feld({ versicherte: v })} anker="projektierung-sonder-selbst-versicherte" gesperrt={fest} /></label>
      <label>{tt("Geschwindigkeit [km/h]")}<ZahlFeld wert={e.vKmh} onWert={(v) => feld({ vKmh: v })} platzhalter={r.vHerkunft === "plan" ? r.vKmh : null} anker="projektierung-sonder-selbst-v" gesperrt={fest} /></label>
      <label>{tt("Räumzeit [s]")}<ZahlFeld wert={e.raeumzeitS} onWert={(v) => feld({ raeumzeitS: v })} anker="projektierung-sonder-selbst-raeumzeit" gesperrt={fest} /></label>
      <label>{tt("Sichtweite [m]")}<ZahlFeld wert={e.sichtweiteM} onWert={(v) => feld({ sichtweiteM: v })} anker="projektierung-sonder-selbst-sicht" gesperrt={fest} /></label>
      <label>{tt("Arbeiten kurzzeitig und von geringem Umfang")}<JaNein wert={e.kurzUndGering} onWert={(v) => feld({ kurzUndGering: v })} anker="projektierung-sonder-selbst-umfang" gesperrt={fest} worte={[tt("Ja"), tt("Nein")]} /></label>
    </div>
    <div className="kpis">
      <Kpi wert={r.annaeherungsstreckeM} einheit="m" wort="Annäherungsstrecke" anker="projektierung-sonder-selbst-strecke" />
      <Kpi wert={r.fristS} einheit="s" wort="Sicherheitsfrist" />
      <Kpi wert={r.gefahrenbereichM} einheit="m" wort="Gefahrenbereich" />
      <div className="kpi"><div className="kv">{r.zulaessig == null ? tt("offen") : r.zulaessig ? tt("Ja") : tt("Nein")}</div><div className="kl">{tt("Bedingungen erfüllt")}</div></div>
    </div>
    <div className="table-scroll"><table className="tbl" data-anker="projektierung-sonder-selbst-bedingungen"><thead><tr><th>{tt("Bedingung")}</th><th>{tt("Stand")}</th></tr></thead>
      <tbody>{r.bedingungen.map((b) => (
        <tr key={b.id}><td>{tt(BEDINGUNG_WORT[b.id] || b.id)}</td>
          <td><span className={b.erfuellt == null ? "kf-chip grau" : b.erfuellt ? "kf-chip gruen" : "kf-chip orange"}>{b.erfuellt == null ? tt("offen") : b.erfuellt ? tt("erfüllt") : tt("nicht erfüllt")}</span></td></tr>))}
      </tbody></table></div>
  </>);
}

const BLOCK = { buep: BuepBlock, weiche: WeicheBlock, ohneRaum: OhneRaumBlock, zwischenGleisen: ZwischenBlock, rangier: RangierBlock, stromschiene: StromBlock, selbstsicherung: SelbstBlock };

export function SonderAbschnitt({ plan, modell, optionen, setzen, haus, nurLesen }) {
  const eingaben = useMemo(() => ((optionen || {}).sonder && typeof optionen.sonder === "object" ? optionen.sonder : {}), [optionen]);
  const sf = useMemo(() => sonderAuswerten(modell || null, plan || null, eingaben, { haus }), [modell, plan, eingaben, haus]);
  const material = useMemo(() => sonderMaterial(modell || null, plan || null, eingaben, { haus }), [modell, plan, eingaben, haus]);
  const fest = Boolean(nurLesen) || typeof setzen !== "function";
  const schreiben = (id, teil) => {
    if (fest) return false;
    const neu = { ...(eingaben[id] && typeof eingaben[id] === "object" ? eingaben[id] : {}), ...teil };
    for (const k of Object.keys(neu)) if (neu[k] === undefined) delete neu[k];
    return setzen("sonder", { ...eingaben, [id]: neu });
  };

  return (
    <section className="sec" data-anker="projektierung-sonder">
      <div className="sec-h"><span className="sec-n">⚠️</span><span className="sec-t">{tt("SONDERFÄLLE")}</span></div>
      <div className="sec-b">
        <div className="kpis"><div className="kpi"><div className="kv tnum">{sf.bloecke.length}</div><div className="kl">{tt("aktive Sonderfälle")}</div></div></div>
        {SONDER_BLOECKE.map((b) => {
          const e = eingaben[b.id] && typeof eingaben[b.id] === "object" ? eingaben[b.id] : {};
          const r = sf.bloecke.find((x) => x.id === b.id) || null;
          const Inhalt = BLOCK[b.id];
          return (
            <div key={b.id} data-anker={`projektierung-sonder-${b.id}`}>
              <label className="no-print"><input type="checkbox" disabled={fest} checked={e.aktiv === true} data-anker={`projektierung-sonder-${b.id}-aktiv`}
                onChange={(ev) => schreiben(b.id, { aktiv: ev.target.checked })} />{" "}<b>{tt(b.titel)}</b></label>
              {r && <>
                <div className="fns b">{tt(b.titel)}</div>
                <Inhalt e={e} r={r.ergebnis} feld={(teil) => schreiben(b.id, teil)} fest={fest} />
                {r.hinweise.map((h, i) => (
                  <div key={`${h.code}-${i}`} className="hint" data-anker={`projektierung-sonder-hinweis-${h.code}`}>
                    <span className="kf-chip grau">{tt("Hinweis")}</span>{" "}{satz(h)}</div>))}
                <div className="fns" data-anker={`projektierung-sonder-${b.id}-quellen`}>{tt("Quellen")}: {r.quellen.map((q) => tt(q)).join(" · ")}</div>
              </>}
            </div>);
        })}
        {material.length > 0 && <div className="table-scroll"><table className="tbl" data-anker="projektierung-sonder-material"><thead><tr>
          <th>{tt("Bedarf aus den Sonderfällen")}</th><th className="r">{tt("Menge")}</th><th>{tt("Einheit")}</th></tr></thead>
          <tbody>{material.map((m) => <tr key={m.artikel}><td>{tt(m.artikel)}</td><td className="r tnum">{m.menge}</td><td>{tt(m.einheit)}</td></tr>)}</tbody></table></div>}
      </div>
    </section>
  );
}

export default SonderAbschnitt;
