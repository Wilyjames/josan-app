// ============================================================
//  PROJEKTIERUNG · LA KALKULATION À L'ÉCRAN
//
//  Personnes-heures et matériel-jours d'un dossier, pour préparer une offre
//  ou vérifier une commande. Le dépôt ne porte AUCUN taux : la maison les
//  saisit ici, ils restent dans ce dossier (`optionen.kalkulation`), et sans
//  taux l'écran montre des quantités, pas un euro.
//
//  Contrat des sections (règle 14) ; tout ce qui se garde part en UN objet
//  par `setzen("kalkulation", objet)` — `undefined` quand il est vide.
// ============================================================
import { tt } from "../../../i18n.js";
import { C } from "../../../styles.js";
import { csvDownload, csvFeld } from "../../../lib/export/datev.js";
import { KALK_GRUPPEN, kalkulation, kalkulationTabelle, kalkulationVergleich, schichtenMitStunden, variantePlanen } from "../kalkulation.js";
import { kalkWort, kalkulationHinweisText } from "../hinweisTextKalkulation.js";
import { ZahlFeld } from "./felder.jsx";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";

const zahl = (x, stellen) => (x == null ? "—" : x.toLocaleString("de-DE", stellen == null ? { maximumFractionDigits: 2 } : { minimumFractionDigits: stellen, maximumFractionDigits: stellen }));
const euro = (x) => (x == null ? "—" : `${zahl(x, 2)} €`);
const HERKUNFT_WORT = { plan: "aus der Projektierung", eingabe: "eingegeben", haus: "Vorgabe des Hauses", wochenplan: "aus dem Wochenplan" };
const leer = (o) => !o || Object.keys(o).length === 0;

/** L'objet gardé sans ses champs vides ; `undefined` quand il ne reste rien. */
function bereinigt(k) {
  const aus = {};
  for (const [feld, wert] of Object.entries(k)) {
    if (wert == null || wert === "") continue;
    if (typeof wert === "object") { const innen = Object.fromEntries(Object.entries(wert).filter(([, v]) => v != null)); if (!leer(innen)) aus[feld] = innen; } else aus[feld] = wert;
  }
  return leer(aus) ? undefined : aus;
}

export function KalkulationAbschnitt({ dossier, plan, modell, optionen, setzen, haus, data, schichten: roh, nurLesen }) {
  if (!plan) return null;
  // Les heures de chaque Schicht se lisent dans le Wochenplan, quand il est là.
  const schichten = roh && data && Array.isArray(data.weeks) ? schichtenMitStunden(data.weeks, roh) : roh;
  const opt = optionen || {};
  const k = opt.kalkulation && typeof opt.kalkulation === "object" ? opt.kalkulation : {};
  const gesperrt = Boolean(nurLesen) || typeof setzen !== "function";
  const schreibe = (neu) => (typeof setzen === "function" ? setzen("kalkulation", bereinigt(neu)) : false);
  const feld = (name) => (v) => schreibe({ ...k, [name]: v });
  const innen = (name, id) => (v) => schreibe({ ...k, [name]: { ...(k[name] || {}), [id]: v } });

  const umfeld = { haus, schichten };
  const e = kalkulation(modell, plan, k, umfeld);
  const echte = Array.isArray(schichten) ? schichten.length : ((schichten && schichten.schichten) || []).length;
  const zeilen = e.zeilen.filter((z) => z.gruppe !== "material" || z.anzahl != null || (k.anzahl && k.anzahl[z.id] != null) || (k.saetze && k.saetze[z.id] != null));

  // La sensibilité : seulement quand un écart de vitesse est saisi et que le modèle est là.
  let vergleich = null;
  if (typeof k.vDeltaKmh === "number" && k.vDeltaKmh !== 0 && modell && Array.isArray(modell.gleise)) {
    const v = variantePlanen(modell, opt, { vDeltaKmh: k.vDeltaKmh }, { haus });
    vergleich = kalkulationVergleich(e, kalkulation(v.modell, v.plan, k, umfeld));
  }

  const exportieren = () => {
    const tabelle = kalkulationTabelle(e, (id, alsZeile) => tt(kalkWort(id, alsZeile)));
    const nummer = (dossier && dossier.nummer) || (modell && modell.kopf && modell.kopf.nummer) || "Projektierung";
    csvDownload(tabelle.map((reihe) => reihe.map((x) => csvFeld(x)).join(";")).join("\r\n"), `Kalkulation-${nummer}.csv`);
  };

  return (
    <section className="sec" data-anker="projektierung-kalkulation">
      <div className="sec-h"><span className="sec-n">🧮</span><span className="sec-t">{tt("KALKULATION: PERSONENSTUNDEN UND GERÄTETAGE")}</span>
        <span className="sec-act no-print"><button type="button" className="linkbtn" data-anker="projektierung-kalkulation-csv" onClick={exportieren}>{tt("Als CSV exportieren")}</button></span></div>
      <div className="sec-b">
        <div className="hint" data-anker="projektierung-kalkulation-saetze-hinweis"><b>{tt("Sätze werden nur in diesem Dossier gespeichert.")}</b>{" "}
          {tt("Die App kennt keine Sätze und liest keine Lohndaten. Ohne Sätze zeigt die Kalkulation Mengen (Stunden, Tage, Stück), keine Beträge.")}</div>

        <div className="kpis" data-anker="projektierung-kalkulation-kennzahlen">
          <div className="kpi"><div className="ka" style={{ background: C.prim }} /><div className="kv tnum">{zahl(e.mengen.personenStunden + e.mengen.montageStunden)}</div><div className="kl">{tt("Personenstunden")}</div></div>
          <div className="kpi"><div className="ka" style={{ background: C.prim }} /><div className="kv tnum">{zahl(e.basis.schichten)}</div>
            <div className="kl">{tt("Schichten")}{e.basis.stunden != null ? <>{" · "}{zahl(e.basis.stunden)} h</> : null}{" · "}{tt(HERKUNFT_WORT[e.basis.quelle])}</div></div>
          <div className="kpi"><div className="ka" style={{ background: C.amber }} /><div className="kv tnum">{zahl(e.mengen.geraeteTage)}</div>
            <div className="kl">{tt("Gerätetage (Stück × Tage)")}{e.basis.tage != null ? <>{" · "}{zahl(e.basis.tage)} {tt("Vorhaltetage")}</> : null}</div></div>
          {e.betrag && <div className="kpi" data-anker="projektierung-kalkulation-gesamt"><div className="ka" style={{ background: C.amber }} /><div className="kv tnum">{euro(e.betrag.gesamt)}</div>
            <div className="kl">{tt(e.betrag.vollstaendig ? "Gesamt" : "Teilsumme (Sätze fehlen)")}</div></div>}
        </div>

        <div className="no-print fgrid">
          {echte > 0 && <label>{tt("Schichten aus")}
            <JosanWahl className="inp" data-anker="projektierung-kalkulation-quelle" disabled={gesperrt} value={k.schichtenQuelle === "eingabe" ? "eingabe" : ""}
              onChange={(ev) => feld("schichtenQuelle")(ev.target.value || undefined)}>
              <option value="">{tt("Wochenplan")} ({echte})</option><option value="eingabe">{tt("Eingabe")}</option></JosanWahl></label>}
          <label>{tt("Schichten (Anzahl)")}<ZahlFeld anker="projektierung-kalkulation-schichten" wert={k.schichtenAnzahl} gesperrt={gesperrt} onWert={feld("schichtenAnzahl")} /></label>
          <label>{tt("Stunden je Schicht")}<ZahlFeld anker="projektierung-kalkulation-stunden" wert={k.stundenJeSchicht} gesperrt={gesperrt} onWert={feld("stundenJeSchicht")} /></label>
          <label>{tt("Vorhaltetage Gerät")}<ZahlFeld anker="projektierung-kalkulation-tage" wert={k.tageAnzahl} platzhalter={e.basis.tageHerkunft === "wochenplan" ? e.basis.tage : undefined} gesperrt={gesperrt} onWert={feld("tageAnzahl")} /></label>
          <label>{tt("Aufbau [Personenstunden]")}<ZahlFeld anker="projektierung-kalkulation-montage" wert={k.montageStunden} gesperrt={gesperrt} onWert={feld("montageStunden")} /></label>
          <label>{tt("Abbau [Personenstunden]")}<ZahlFeld anker="projektierung-kalkulation-demontage" wert={k.demontageStunden} gesperrt={gesperrt} onWert={feld("demontageStunden")} /></label>
          <label>{tt("An- und Abfahrten (Anzahl)")}<ZahlFeld anker="projektierung-kalkulation-fahrten" wert={k.fahrtenAnzahl} gesperrt={gesperrt} onWert={feld("fahrtenAnzahl")} /></label>
          <label>{tt("Kilometer je Fahrt")}<ZahlFeld anker="projektierung-kalkulation-km" wert={k.kmJeFahrt} gesperrt={gesperrt} onWert={feld("kmJeFahrt")} /></label>
          <label>{tt("Nachtschichten (Anzahl)")}<ZahlFeld anker="projektierung-kalkulation-nacht" wert={k.nachtSchichten} gesperrt={gesperrt} onWert={feld("nachtSchichten")} /></label>
          <label>{tt("Nachtzuschlag [%]")}<ZahlFeld anker="projektierung-kalkulation-nacht-prozent" wert={k.nachtProzent} gesperrt={gesperrt} onWert={feld("nachtProzent")} /></label>
          <label>{tt("Sonntagsschichten (Anzahl)")}<ZahlFeld anker="projektierung-kalkulation-sonntag" wert={k.sonntagSchichten} gesperrt={gesperrt} onWert={feld("sonntagSchichten")} /></label>
          <label>{tt("Sonntagszuschlag [%]")}<ZahlFeld anker="projektierung-kalkulation-sonntag-prozent" wert={k.sonntagProzent} gesperrt={gesperrt} onWert={feld("sonntagProzent")} /></label>
          <label>{tt("Was wäre wenn: Geschwindigkeit ± [km/h]")}<ZahlFeld anker="projektierung-kalkulation-vdelta" wert={k.vDeltaKmh} gesperrt={gesperrt} onWert={feld("vDeltaKmh")} /></label>
        </div>

        <div className="table-scroll"><table className="tbl" data-anker="projektierung-kalkulation-tabelle"><thead><tr>
          <th>{tt("Posten")}</th><th className="r">{tt("Anzahl")}</th><th className="r">{tt("Faktor")}</th><th className="r">{tt("Menge")}</th><th>{tt("Einheit")}</th>
          <th className="r">{tt("Satz [€ je Einheit]")}</th><th className="r">{tt("Betrag")}</th></tr></thead>
          <tbody>
            {KALK_GRUPPEN.map((g) => [
              <tr key={`gruppe-${g}`}><td colSpan={7}><b>{tt(kalkWort(g))}</b></td></tr>,
              ...zeilen.filter((z) => z.gruppe === g).map((z) => (
                <tr key={z.id} data-anker={`projektierung-kalkulation-zeile-${z.id}`}>
                  <td>{tt(kalkWort(z.id, true))}{z.herkunft ? <div className="fns">{tt(HERKUNFT_WORT[z.herkunft])}</div> : null}</td>
                  <td className="r tnum">{g === "personal" || g === "material"
                    ? <ZahlFeld anker={`projektierung-kalkulation-anzahl-${z.id}`} wert={k.anzahl ? k.anzahl[z.id] : undefined} platzhalter={z.herkunft === "plan" ? z.anzahl : undefined} gesperrt={gesperrt} onWert={innen("anzahl", z.id)} />
                    : zahl(z.anzahl)}</td>
                  <td className="r tnum">{zahl(z.faktor)}</td>
                  <td className="r tnum b">{zahl(z.menge)}</td>
                  <td>{z.einheit === "Tag" ? tt("Stück × Tag") : z.einheit}</td>
                  <td className="r tnum"><ZahlFeld anker={`projektierung-kalkulation-satz-${z.id}`} wert={k.saetze ? k.saetze[z.id] : undefined} gesperrt={gesperrt} onWert={innen("saetze", z.id)} /></td>
                  <td className="r tnum">{e.betrag ? euro(z.betrag) : "—"}</td>
                </tr>)),
              e.betrag ? <tr key={`${g}-summe`}><td colSpan={6} className="r">{tt(kalkWort(`summe_${g}`))}</td><td className="r tnum b">{euro(e.betrag[g])}</td></tr> : null,
            ])}
            {e.betrag && <tr><td colSpan={6} className="r">{tt("Zwischensumme")}</td><td className="r tnum b">{euro(e.betrag.zwischensumme)}</td></tr>}
            {e.betrag && e.zuschlaege.map((z) => (
              <tr key={z.art} data-anker={`projektierung-kalkulation-zuschlag-${z.art}`}><td colSpan={6} className="r">{tt(kalkWort(`zuschlag_${z.art}`))} {zahl(z.prozent)} % · {zahl(z.stunden)} h {tt("je Person")} · {tt("auf das Personal")}</td>
                <td className="r tnum b">{euro(z.betrag)}</td></tr>))}
            {e.betrag && <tr><td colSpan={6} className="r"><b>{tt(e.betrag.vollstaendig ? "Gesamt" : "Teilsumme (Sätze fehlen)")}</b></td><td className="r tnum b">{euro(e.betrag.gesamt)}</td></tr>}
          </tbody></table></div>
        <div className="fns">{tt("Rundung: Mengen auf zwei Nachkommastellen, jede Zeile auf den Cent, Summen aus den gerundeten Zeilen. Zuschläge nur auf das Personal, nicht auf Auf- und Abbau.")}</div>

        {e.hinweise.map((h, i) => (
          <div className="hint" key={`${h.code}-${i}`} data-anker="projektierung-kalkulation-hinweis"><span className="kf-chip orange">{tt("fehlt")}</span>{" "}{tt(kalkulationHinweisText(h))}</div>))}

        {vergleich && <div data-anker="projektierung-kalkulation-vergleich">
          <div className="hint"><b>{tt("Was wäre wenn")}: {k.vDeltaKmh > 0 ? "+" : ""}{zahl(k.vDeltaKmh)} km/h</b>{" · "}{tt("Personenstunden")} {vergleich.deltaPersonenStunden > 0 ? "+" : ""}{zahl(vergleich.deltaPersonenStunden)}
            {" · "}{tt("Gerätetage")} {vergleich.deltaGeraeteTage > 0 ? "+" : ""}{zahl(vergleich.deltaGeraeteTage)}{vergleich.deltaGesamt != null ? <>{" · "}{tt("Gesamt")} {vergleich.deltaGesamt > 0 ? "+" : ""}{euro(vergleich.deltaGesamt)}</> : null}
            <div className="fns">{tt("Von Hand eingegebene Anzahlen ändern sich nicht, nur was aus der Projektierung kommt.")}</div></div>
          {!vergleich.zeilen.length && <div className="hint">{tt("Mengen und Beträge bleiben gleich.")}</div>}
          {vergleich.zeilen.length > 0 && <div className="table-scroll"><table className="tbl"><thead><tr><th>{tt("Posten")}</th><th className="r">{tt("Anzahl heute")}</th><th className="r">{tt("Anzahl dann")}</th><th className="r">{tt("Menge ±")}</th><th className="r">{tt("Betrag ±")}</th></tr></thead>
            <tbody>{vergleich.zeilen.map((z) => (
              <tr key={z.id}><td>{tt(kalkWort(z.id, true))}</td><td className="r tnum">{zahl(z.anzahl[0])}</td><td className="r tnum">{zahl(z.anzahl[1])}</td>
                <td className="r tnum">{zahl(z.deltaMenge)} {z.einheit}</td><td className="r tnum">{z.deltaBetrag == null ? "—" : euro(z.deltaBetrag)}</td></tr>))}</tbody></table></div>}
        </div>}
      </div>
    </section>
  );
}

export default KalkulationAbschnitt;
