// ============================================================
//  PROJEKTIERUNG · MATERIALBEDARF DU DOSSIER OUVERT
//
//  La liste complète du matériel (bedarf.js), confrontée au Lager de la
//  maison (bedarfLager.js). L'écran ne calcule rien : il montre les tuiles,
//  le tableau par famille avec sa puce, les réglages (réserve, matériel qui
//  reste posé, pièces par poste), la quantité à saisir là où le plan n'en
//  calcule pas, et l'appariement manuel d'un article du Lager.
//
//  Tout ce qui se garde part dans UN champ du dossier, `bedarf`, par
//  `onOption("bedarf", valeur)` — le même geste que `setzen` des sections
//  voisines. Le Lager vient par la prop `lager` ({ inventar, bewegungen,
//  miete } : ce que `useMaterial()` rend) ; `BedarfAbschnittMitLager` le lit
//  lui-même. Sans Lager, la liste sort sans rapprochement et le dit.
// ============================================================
import { useMemo } from "react";
import { tt } from "../../../i18n.js";
import { C } from "../../../styles.js";
import { downloadText } from "../../../lib/files.js";
import { useMaterial } from "../../material/hooks.js";
import { materialHausregelnAn } from "../schalter.js";
import { BEDARF_FELD, BEDARF_PARAMETER, POSTEN_AUSRUESTUNG, bedarfOption, bedarfVon, bedarfWertFehler } from "../bedarf.js";
import { bedarfCsv, lagerAbgleich, lagerMeldung } from "../bedarfLager.js";
import { BEDARF_TEXT, FAMILIE_WORT, LAGE_CHIP, LAGE_WORT, POSITION_WORT, WEG_WORT } from "../hinweisTextBedarf.js";
import { hinweisText } from "../hinweisText.js";
import { JaNein, ZahlFeld } from "./felder.jsx";
import { bedarfListen, personalCsv } from "../dossierPdfTeile.js";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";

const zahl = (v) => (v == null ? "—" : String(v).replace(".", ","));
const datumText = (iso) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || "")); return m ? `${m[3]}.${m[2]}.${m[1]}` : "—"; };
const JA_NEIN = ["ja", "nein"];
/** Excel ne lit l'UTF-8 qu'avec le BOM. */
const BOM = String.fromCharCode(0xFEFF);
const AUSGABE_WORT = { true: "wird ausgegeben", false: "bleibt liegen", null: "Angabe fehlt" };
const grundText = (code) => BEDARF_TEXT[code] || hinweisText(code);

function Kachel({ wert, wort, farbe, anker }) {
  return (
    <div className="kpi" data-anker={anker}><div className="ka" style={{ background: farbe }} />
      <div className="kpi-row"><div className="kv">{wert}</div></div>
      <div className="kl">{tt(wort)}</div></div>
  );
}

/** Ce que la puce résume, en chiffres. */
function LagerZahlen({ z }) {
  if (z.lage === "lager_unbekannt" || z.lage === "angabe_fehlt" && !z.artikel) return null;
  const teile = [];
  if (z.imLager != null) teile.push(`${tt("im Lager")} ${zahl(z.imLager)}`);
  if (z.schonDort > 0) teile.push(`${tt("schon auf der Baustelle")} ${zahl(z.schonDort)}`);
  if (z.gemietet > 0) teile.push(`${tt("gemietet")} ${zahl(z.gemietet)}`);
  if (z.reserviertAndere > 0) teile.push(`${tt("für andere Baustellen reserviert")} ${zahl(z.reserviertAndere)}`);
  if (z.fehlt > 0) teile.push(`${tt("fehlt")} ${zahl(z.fehlt)}`);
  if (z.zuMieten > 0) teile.push(`${tt("zu mieten")} ${zahl(z.zuMieten)}`);
  if (z.imPlan > 0) teile.push(`${tt("im Wochenplan gemeldet")} ${zahl(z.imPlan)}`);
  return teile.length ? <div className="fns tnum">{teile.join(" · ")}</div> : null;
}

/**
 * @param {object} props
 *   plan, modell, optionen   le dossier ouvert (planVon, modellMitKorrekturen, dossier.optionen)
 *   setzen(feld, wert)       écrit un réglage du dossier ; rend `false` quand le dossier refuse (`onOption` : même geste, autre nom)
 *   weitereListen            listes d'autres calculs, forme [{ artikel, menge, einheit }] (bedarf.js)
 *   data                     les données de l'app (`data.weeks` : le Wochenplan)
 *   schichten                rendu par wochenplan.js `schichtenZumPlan`
 *   nurLesen                 le dossier n'est plus en Entwurf : rien ne se saisit
 *   lager                    { inventar, bewegungen, miete } ; absent = `data.material`, sinon pas de rapprochement
 *   lfPlan                   rendu par lfPlanen(), si la Lf-Signalisierung fait partie du dossier
 *   onLagerBedarf(meldung)   reçoit la demande prête (bedarfLager.js `lagerMeldung`) ; absent = pas de bouton
 *   zuordnung                table de correspondance de la maison (bedarfLager.js `zuordnungTabelle`)
 */
export function BedarfAbschnitt({ plan, modell, optionen, setzen, onOption, data, schichten, nurLesen, lager, lfPlan, weitereListen, onLagerBedarf, zuordnung, personal, onPdf, haus, onZiel }) {
  const schreibe = setzen || onOption;
  const opt = useMemo(() => optionen || {}, [optionen]);
  const weeks = useMemo(() => (data && Array.isArray(data.weeks) ? data.weeks : []), [data]);
  const bestand = lager || (data && data.material) || null;
  const liste = useMemo(() => (plan ? bedarfVon(plan, { optionen: opt, modell, lfPlan, weitereListen, schichten: schichten || [], haus }) : null), [plan, opt, modell, lfPlan, weitereListen, schichten, haus]);
  const abgleich = useMemo(() => (liste ? lagerAbgleich(liste, bestand, { weeks, tabelle: zuordnung }) : null), [liste, bestand, weeks, zuordnung]);
  const meldung = useMemo(() => (abgleich ? lagerMeldung(abgleich, liste, { weeks }) : null), [abgleich, liste, weeks]);
  if (!plan || !liste || !liste.positionen.length) return null;

  const e = liste.einstellungen;
  const roh = opt[BEDARF_FELD] || {};
  const schreiben = (pfad, wert) => (schreibe ? schreibe(BEDARF_FELD, bedarfOption(opt, pfad, wert)) : false);
  /** Une valeur hors bornes ne part pas au dossier : le champ reprend la valeur d'avant. */
  const zahlSchreiben = (feld, pfad) => (v) => (bedarfWertFehler(feld, v) ? false : schreiben(pfad, v));
  const artikelListe = bestand && Array.isArray(bestand.inventar)
    ? bestand.inventar.filter((a) => a && a.id && !String(a.kategorie || "").startsWith("buero_")).sort((a, b) => String(a.name).localeCompare(String(b.name), "de")) : [];
  const mitPosten = liste.positionen.some((p) => p.familie === "posten") || POSTEN_AUSRUESTUNG.some((k) => roh.jePosten && roh.jePosten[k] != null);
  const s = abgleich.summe;
  const hinweise = [...liste.hinweise.filter((h) => h.code !== "bedarf_angabe_fehlt" && h.code !== "bedarf_nicht_berechnet"), ...abgleich.hinweise.filter((h) => !h.name)];
  const nummer = (modell && modell.kopf && modell.kopf.nummer) || "plan";

  const rollen = bedarfListen(personal, null).personal;
  return (
    <>
    {personal && <section className="sec" data-anker="projektierung-personalbedarf">
      <div className="sec-h"><span className="sec-n">👷</span><span className="sec-t">{tt("PERSONALBEDARF JE SCHICHT")} ({rollen.length})</span></div>
      <div className="sec-b">
        {!rollen.length && <div className="hint">{tt("Der Plan verlangt kein Sicherungspersonal.")}</div>}
        {rollen.length > 0 && <div className="table-scroll"><table className="tbl"><thead><tr>
          <th>{tt("Rolle")}</th><th className="r">{tt("Anzahl je Schicht")}</th><th>{tt("Funktion")}</th><th>{tt("Quelle")}</th></tr></thead>
          <tbody>{rollen.map((r) => <tr key={r.rolle} data-anker={`projektierung-personal-${r.rolle}`}><td>{tt(r.wort)}</td>
            <td className="r tnum b">{r.anzahl == null ? <span className="kf-chip orange">{tt("Angabe fehlt")}</span> : `${r.anzahl}${r.offen ? " +" : ""}`}</td>
            <td className="tnum">{r.codes || "—"}</td><td className="fns">{r.quelle}</td></tr>)}</tbody></table></div>}
      </div>
    </section>}
    <section className="sec" data-anker="projektierung-bedarf">
      <div className="sec-h"><span className="sec-n">📦</span><span className="sec-t">{tt("MATERIALBEDARF")} ({s.positionen})</span>
        <span className="sec-act no-print">
          <button className="linkbtn" data-anker="projektierung-bedarf-csv" onClick={() => downloadText(`materialbedarf_${nummer}.csv`, BOM + (personal ? personalCsv(personal) : "") + bedarfCsv(abgleich, FAMILIE_WORT), "text/csv;charset=utf-8")}>{tt("Liste exportieren (CSV)")}</button>
          {onPdf && <>{" "}<button className="linkbtn" data-anker="projektierung-bedarf-pdf" onClick={onPdf}>{tt("Material- und Personalliste (PDF)")}</button></>}
          {onLagerBedarf && <>{" "}<button className="linkbtn" data-anker="projektierung-bedarf-melden" disabled={!meldung.zeilen.length} title={!meldung.zeilen.length ? tt("Keine Position mit Menge: Es gibt nichts an das Lager zu melden.") : ""} onClick={() => onLagerBedarf(meldung)}>{tt("An das Lager melden")}</button></>}
        </span></div>
      <div className="sec-b">
        <div className="kpis" data-anker="projektierung-bedarf-kacheln">
          <Kachel anker="projektierung-bedarf-kachel-positionen" wert={s.positionen} wort="Positionen mit Menge" farbe={C.blue} />
          <Kachel anker="projektierung-bedarf-kachel-offen" wert={s.angabeFehlt} wort="Angabe fehlt" farbe={s.angabeFehlt ? C.amber : C.green} />
          <Kachel anker="projektierung-bedarf-kachel-fehlt" wert={abgleich.lagerBekannt ? s.fehlt : "–"} wort="Fehlt im Lager" farbe={!abgleich.lagerBekannt || s.fehlt ? C.amber : C.green} />
          <Kachel anker="projektierung-bedarf-kachel-mieten" wert={abgleich.lagerBekannt ? s.zuMieten : "–"} wort="Zu mieten" farbe={!abgleich.lagerBekannt || s.zuMieten ? C.amber : C.green} />
          <Kachel anker="projektierung-bedarf-kachel-zuordnung" wert={abgleich.lagerBekannt ? s.nichtZugeordnet + s.einheitKonflikt : "–"} wort="Ohne Artikel im Lager" farbe={!abgleich.lagerBekannt || s.nichtZugeordnet + s.einheitKonflikt ? C.amber : C.green} />
        </div>
        <div className="hint">{tt("Die Liste nennt nur Mengen, die der Plan berechnet. Wo der Plan nichts berechnet, steht „Angabe fehlt“ und der Planer trägt die Menge ein.")}</div>
        {/* Baustein 3 (17.11.2026) : ce qui manque pour les postes se règle une fois, pour toutes les Projektierungen. */}
        {materialHausregelnAn() && onZiel && liste.positionen.some((p) => p.fehlt === "bedarf_posten_ausruestung_fehlt" || p.fehlt === "bedarf_nicht_berechnet") && <div className="hint no-print pj-bedarf-haus" data-anker="projektierung-bedarf-haus-hinweis">
          <span>{tt("Für einige Positionen fehlt noch die Menge. Sie lässt sich hier für dieses Dossier eintragen oder einmal für alle Projektierungen festlegen.")}</span>{" "}
          <button type="button" className="pj-knopf klein" data-anker="projektierung-bedarf-haus-oeffnen" onClick={() => onZiel("hausregeln")}>{tt("Für alle Projektierungen festlegen")}</button></div>}

        <div className="no-print fgrid" data-anker="projektierung-bedarf-einstellungen">
          <label>{tt("Reserve [%]")}<ZahlFeld anker="projektierung-bedarf-reserve-prozent" wert={roh.reserveProzent} platzhalter={e.haus && e.haus.reserveProzent != null ? `${tt("Haus")}: ${e.haus.reserveProzent}` : BEDARF_PARAMETER.reserveProzent.wert} gesperrt={nurLesen} onWert={zahlSchreiben("reserveProzent", ["reserveProzent"])} /></label>
          <label>{tt("Reserve je Position [Stück]")}<ZahlFeld anker="projektierung-bedarf-reserve-stueck" wert={roh.reserveStueck} platzhalter={e.haus && e.haus.reserveStueck != null ? `${tt("Haus")}: ${e.haus.reserveStueck}` : BEDARF_PARAMETER.reserveStueck.wert} gesperrt={nurLesen} onWert={zahlSchreiben("reserveStueck", ["reserveStueck"])} /></label>
          <label>{tt("Material bleibt zwischen den Schichten liegen")}<JaNein anker="projektierung-bedarf-bleibt" wert={e.bleibtLiegen} gesperrt={nurLesen} worte={JA_NEIN.map((w) => tt(w))} onWert={(v) => schreiben(["bleibtLiegen"], v)} /></label>
          {mitPosten && POSTEN_AUSRUESTUNG.map((k) => (
            <label key={k}>{tt(POSITION_WORT[k])}{" "}{tt("je Posten")}<ZahlFeld anker={`projektierung-bedarf-posten-${k}`} wert={roh.jePosten && roh.jePosten[k]} platzhalter={e.haus && e.haus.jePosten && e.haus.jePosten[k] != null ? `${tt("Haus")}: ${e.haus.jePosten[k]}` : undefined} gesperrt={nurLesen} onWert={zahlSchreiben("jePosten", ["jePosten", k])} /></label>))}
        </div>

        {liste.familien.map((f) => (
          <div key={f.familie} data-anker={`projektierung-bedarf-familie-${f.familie}`}>
            <div className="hint"><b>{tt(f.wort)}</b></div>
            <div className="table-scroll"><table className="tbl"><thead><tr>
              <th>{tt("Position")}</th><th className="r">{tt("Menge")}</th><th className="r">{tt("Reserve")}</th><th className="r">{tt("Gesamt")}</th>
              <th>{tt("Herkunft")}</th><th>{tt("Lager")}</th><th className="no-print">{tt("Artikel im Lager")}</th></tr></thead>
              <tbody>{f.positionen.map((p) => { const z = abgleich.zeilen.find((x) => x.schluessel === p.schluessel) || p; return (
                <tr key={p.schluessel} data-anker="projektierung-bedarf-zeile">
                  <td><span className="b">{tt(p.bezeichnung)}</span>{p.mass ? <>{" "}<span className="kf-chip grau">{tt("Maß")}</span></> : null}
                    <div className="fns">{tt(p.quelle)}</div>
                    {p.menge == null && p.fehlt ? <div className="fns">{tt(grundText(p.fehlt))}</div> : null}</td>
                  <td className="r tnum b">{p.menge == null || p.eingabe
                    ? <><span className="no-print"><ZahlFeld anker={`projektierung-bedarf-menge-${p.schluessel}`} wert={e.mengen[p.schluessel]} gesperrt={nurLesen} onWert={zahlSchreiben("menge", ["mengen", p.schluessel])} /></span>
                      {p.menge == null ? <div style={{ marginTop: 4 }}><span className="kf-chip grau">{tt("Angabe fehlt")}</span></div> : null}</>
                    : zahl(p.menge)}{p.bekannt != null ? <div className="fns">{tt("bekannt")} {zahl(p.bekannt)}</div> : null}</td>
                  <td className="r tnum">{p.reserve > 0 ? zahl(p.reserve) : "—"}</td>
                  <td className="r tnum b">{p.mengeMitReserve == null ? "—" : <>{zahl(p.mengeMitReserve)} {tt(p.einheit)}</>}</td>
                  <td className="fns">{p.herkunft.map((h, i) => <div key={i}>{h.ort ? tt(h.ort) : "—"}{h.menge != null ? <>{": "}<span className="tnum">{zahl(h.menge)}</span></> : null}{h.angabe ? <>{" · "}{h.angabe}</> : null}</div>)}</td>
                  <td><span className={`kf-chip ${LAGE_CHIP[z.lage] || "grau"}`} data-anker={`projektierung-bedarf-lage-${z.lage}`}>{tt(LAGE_WORT[z.lage] || LAGE_WORT.lager_unbekannt)}</span>
                    <LagerZahlen z={z} />
                    {(z.konflikte || []).length > 0 && z.gebunden > 0 ? <div className="fns">{tt("Zur selben Zeit geplant:")}{" "}{z.konflikte.map((k) => `${k.baustelle} (${zahl(k.menge)})`).join(", ")}</div> : null}</td>
                  <td className="no-print">{abgleich.lagerBekannt
                    ? <><JosanWahl className="inp" data-anker={`projektierung-bedarf-artikel-${p.schluessel}`} disabled={nurLesen} value={e.zuordnung[p.schluessel] || ""}
                      onChange={(ev) => schreiben(["zuordnung", p.schluessel], ev.target.value || undefined)}>
                      <option value="">{z.artikel && z.weg !== "manuell" ? `${z.artikel.name} (${tt("automatisch")})` : tt("— kein Artikel —")}</option>
                      {(z.kandidaten || []).map((a) => <option key={`k-${a.id}`} value={a.id}>{`★ ${a.name} (${a.einheit})`}</option>)}
                      {artikelListe.map((a) => <option key={a.id} value={a.id}>{`${a.name} (${a.einheit || "Stück"})`}</option>)}</JosanWahl>
                      {z.weg ? <div className="fns">{tt(WEG_WORT[z.weg])}</div> : null}</>
                    : "—"}</td>
                </tr>); })}</tbody></table></div>
          </div>))}

        {liste.schichten && liste.schichten.zeilen.length > 0 && <div data-anker="projektierung-bedarf-schichten">
          <div className="hint"><b>{tt("Bedarf je Schicht")}</b>{" · "}{tt("An jeder Schicht steht die ganze Liste; die Tabelle zeigt, wann das Material das Lager verlässt.")}</div>
          <div className="table-scroll"><table className="tbl"><thead><tr><th>{tt("Datum")}</th><th>{tt("Baustelle")}</th><th>{tt("Material")}</th></tr></thead>
            <tbody>{liste.schichten.zeilen.map((x, i) => (
              <tr key={i}><td className="tnum">{datumText(x.datum)}</td><td>{x.baustelle || "—"}</td>
                <td><span className={`kf-chip ${x.ausgabe == null ? "orange" : "grau"}`}>{tt(AUSGABE_WORT[String(x.ausgabe)])}</span></td></tr>))}</tbody></table></div>
        </div>}

        {hinweise.length > 0 && <div data-anker="projektierung-bedarf-hinweise">
          {hinweise.map((h, i) => <div key={i} className="hint"><span className="kf-chip orange">{tt("Hinweis")}</span>{" "}{tt(grundText(h.code))}{h.gleis ? <>{" · "}{h.gleis}</> : null}</div>)}
        </div>}
        {onLagerBedarf && meldung.miete.length > 0 && <div className="hint" data-anker="projektierung-bedarf-miete">
          <b>{tt("Zu mieten")}</b>{": "}{meldung.miete.map((m) => `${m.bezeichnung} ${zahl(m.menge)} ${m.einheit}`).join(" · ")}</div>}
      </div>
    </section>
    </>
  );
}

export default BedarfAbschnitt;

/** La même section, le Lager lu par `useMaterial()` (demande un QueryClientProvider, comme tout l'écran Material). */
export function BedarfAbschnittMitLager(props) {
  const mat = useMaterial();
  const lager = useMemo(() => (mat.laedt ? null : { inventar: mat.inventar, bewegungen: mat.bewegungen, miete: mat.miete }), [mat.laedt, mat.inventar, mat.bewegungen, mat.miete]);
  return <BedarfAbschnitt {...props} lager={lager} />;
}
