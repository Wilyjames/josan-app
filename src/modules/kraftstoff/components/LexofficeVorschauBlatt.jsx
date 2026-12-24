// ============================================================
//  AUTO-GELD (14.12.2026) HOTFIX — la feuille « Vor dem Senden prüfen » (clé hotfix:lexoffice_vorschau_1214 ; le parent,
//  LexofficeStatus, ne la monte pas sous AUS). TOUT ce qui partira à Lexoffice, en champs modifiables ; chaque valeur
//  changée porte « geändert · vorher: … » ; « An Lexoffice senden » enregistre puis libère (une transaction au serveur),
//  « Abbrechen » ne change rien. Boîte de dialogue de la maison (.modal), DatumFeld de la maison, taux en boutons
//  (aucun select natif), unités rem (feuille geld-lexoffice-vorschau-1214.css). Téléphone (390) et grand écran (1440).
// ============================================================
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { tt } from "../../../i18n.js";
import DatumFeld from "../../../components/DatumFeld.jsx";
import DateiLink from "./DateiLink.jsx"; import { ZuschnittKnopf } from "./BelegZuschnitt.jsx"; import { belegZuschnittAn } from "../belegZuschnitt.js";   // 24.12 : rogner (encore) depuis la feuille d'envoi
import { getFileStand } from "../../../lib/files.js"; import { euroVorher } from "../../../lib/hotfixZahlen1215.js";   /* Z 15.12 hotfix:zahlen_1215 : « vorher » des montants par euro() (AUS : le texte d'hier) */
import { vorschauVorgaben, vorschauSetzen, vorschauGeaendert, vorschauFehler, nettoText, datumAnzeige, MWST_SAETZE,
  KATEGORIE_HEUTE, bemerkungMitPerson, lexofficeKategorienLaden } from "../lexofficeVorschau1214.js";
import "./geld-lexoffice-vorschau-1214.css";

function Geaendert({ an, vorher }) {
  if (!an) return null;
  return <span className="glv-geaendert" data-anker="kraftstoff.lexoffice-vorschau-geaendert">{tt("geändert")} · {tt("vorher")}: {vorher || "—"}</span>;
}

function Anhang({ id, nr, toast = null }) {
  const schnitt = belegZuschnittAn();   // 24.12, le Chef : « avant l'envoi c'était possible de bien rogner » — la feuille ne montrait que l'original, sans aucun moyen de rogner
  const [bild, setBild] = useState(null);
  useEffect(() => {
    let lebt = true;
    getFileStand(id).then((r) => {
      const d = r && r.datei;
      if (lebt && d && typeof d.data === "string" && /^data:image\//.test(d.data)) setBild(d.data);
    }).catch(() => {});
    return () => { lebt = false; };
  }, [id]);
  return (
    <div className="glv-anhang" data-anker="kraftstoff.lexoffice-vorschau-anhang">
      {bild ? <img src={bild} alt={tt("Anhang") + " " + nr} className="glv-bild" /> : <span className="glv-pdf" aria-hidden="true">{tt("Anhang")} {nr}</span>}
      <DateiLink dateiId={id} name={(schnitt ? tt("Original") : tt("Anhang")) + " " + nr} />
      {schnitt && <ZuschnittKnopf dateiId={id} nummer={nr} toast={toast} />}
    </div>
  );
}

/** (a) Le sélecteur maison des catégories LUES chez Lexoffice : un bouton qui ouvre une liste (listbox) — aucun select natif. */
function KategorieWahl({ liste, wert, onWahl, busy }) {
  const [offen, setOffen] = useState(false);
  const aktuell = liste.find((k) => k.id === wert);
  return (
    <span className="glv-wahl">
      <button type="button" className="inp glv-wahlknopf" aria-haspopup="listbox" aria-expanded={offen} disabled={busy}
        data-anker="kraftstoff.lexoffice-vorschau-kategorie" onClick={() => setOffen(!offen)}>
        <span className="glv-wahltext">{aktuell ? aktuell.name : tt(KATEGORIE_HEUTE) + " (" + tt("wie bisher") + ")"}</span>
        <span aria-hidden="true">{offen ? "▴" : "▾"}</span>
      </button>
      {offen && <span className="glv-liste" role="listbox" aria-label={tt("Kategorie in Lexoffice")}>
        <button type="button" role="option" aria-selected={!wert} className={"glv-option" + (!wert ? " on" : "")}
          onClick={() => { onWahl(""); setOffen(false); }}>{tt(KATEGORIE_HEUTE)} ({tt("wie bisher")})</button>
        {liste.map((k) => (
          <button key={k.id} type="button" role="option" aria-selected={k.id === wert} className={"glv-option" + (k.id === wert ? " on" : "")}
            data-anker="kraftstoff.lexoffice-vorschau-kategorie-option" onClick={() => { onWahl(k.id); setOffen(false); }}>
            {k.name}{k.gruppe ? <span className="glv-klein"> · {k.gruppe}</span> : null}</button>
        ))}
      </span>}
    </span>
  );
}

export default function LexofficeVorschauBlatt({ zeile, name = "", person = "", busy = false, onSenden, onAbbrechen, start = null, kategorien = null, toast = null, abgelehnt = null }) {
  const o = vorschauVorgaben(zeile, name);
  const [f, setF] = useState(() => (start ? { ...o, ...start } : o));
  const [fehler, setFehler] = useState("");
  const [liste, setListe] = useState(() => kategorien || []);
  useEffect(() => {
    if (kategorien) return undefined;
    let lebt = true;
    lexofficeKategorienLaden().then((l) => { if (lebt) setListe(l); }).catch(() => {});
    return () => { lebt = false; };
  }, [kategorien]);
  const g = vorschauGeaendert(f, o);
  const setze = (feld, wert) => { setFehler(""); setF((x) => vorschauSetzen(x, feld, wert)); };
  const senden = () => {
    const e = vorschauFehler(f, o, person);
    if (e) { setFehler(tt(e)); return; }
    onSenden(f, o);
  };
  const ids = Array.isArray(zeile && zeile.datei_ids) ? zeile.datei_ids : [];
  const feld = (k, titel, input, vorher) => (
    <label className={"glv-feld" + (k in g ? " glv-an" : "")} data-feld={k}>
      <span className="glv-titel">{tt(titel)}</span>
      {input}
      <Geaendert an={k in g} vorher={vorher} />
    </label>
  );
  const el = (
    <div className="modal-bg" role="dialog" aria-modal="true" aria-labelledby="glv-titel" data-anker="kraftstoff.lexoffice-vorschau"
      onKeyDown={(e) => { if (e.key === "Escape" && !busy && e.currentTarget.contains(e.target)) onAbbrechen(); }}>
      <div className="modal mittel glv">
        <div className="modal-h"><h3 id="glv-titel" className="glv-h">{tt("Vor dem Senden prüfen")}</h3></div>
        <div className="modal-b glv-b">
          <p className="hint glv-satz">{tt("So geht dieser Tankbeleg an Lexoffice. Alles lässt sich hier noch ändern — gesendet wird genau, was hier steht.")}</p>
          <div className="glv-gitter">
            {feld("lieferant", "Name der Person in Lexoffice",
              <><input className="inp" maxLength={80} value={f.lieferant} disabled={busy}
                onChange={(e) => setze("lieferant", e.target.value.replace(/[\r\n]/g, " "))} />
                <span className="glv-klein">{tt("So ordnet Lexoffice die Überweisung an diese Person automatisch zu.")}</span></>, o.lieferant)}
            {feld("bemerkung", "Bezeichnung / Verwendungszweck",
              <input className="inp" maxLength={250} value={f.bemerkung} disabled={busy}
                onChange={(e) => setze("bemerkung", e.target.value.replace(/[\r\n\t]/g, " "))} />, o.bemerkung)}
            {feld("datum", "Belegdatum",
              <DatumFeld value={f.datum} disabled={busy} onChange={(e) => setze("datum", e.target.value)} />, datumAnzeige(o.datum))}
            {feld("leistung_datum", "Leistungsdatum",
              <><DatumFeld value={f.leistung_datum} disabled={busy} onChange={(e) => setze("leistung_datum", e.target.value)} />
                {f.leistung_datum && <span className="glv-klein">{tt("Geht in die Bemerkung: Lexoffice nimmt bei Eingangsbelegen kein eigenes Leistungsdatum an.")}</span>}</>, tt("nicht angegeben"))}
            {feld("faellig", "Fälligkeit (optional)",
              <DatumFeld value={f.faellig} disabled={busy} onChange={(e) => setze("faellig", e.target.value)} />, tt("nicht angegeben"))}
            {feld("brutto", "Bruttobetrag (€)",
              <input className="inp" inputMode="decimal" value={f.brutto} disabled={busy} onChange={(e) => setze("brutto", e.target.value)} />, euroVorher(o.brutto))}
            <div className={"glv-feld" + ("mwst_satz" in g ? " glv-an" : "")} data-feld="mwst_satz" role="radiogroup" aria-labelledby="glv-satz">
              <span className="glv-titel" id="glv-satz">{tt("MwSt-Satz")}</span>
              <span className="glv-saetze">
                {MWST_SAETZE.map((s) => (
                  <button key={s} type="button" role="radio" aria-checked={Number(f.mwst_satz) === s} disabled={busy}
                    className={"btn-ghost sm glv-satzknopf" + (Number(f.mwst_satz) === s ? " on" : "")}
                    data-anker="kraftstoff.lexoffice-vorschau-satz" data-wert={s} onClick={() => setze("mwst_satz", s)}>{s} %</button>
                ))}
              </span>
              <Geaendert an={"mwst_satz" in g} vorher={o.mwst_satz + " %"} />
            </div>
            {feld("steuer", "MwSt-Betrag (€)",
              <input className="inp" inputMode="decimal" value={f.steuer} disabled={busy || Number(f.mwst_satz) === 0}
                onChange={(e) => setze("steuer", e.target.value)} />, euroVorher(o.steuer))}
            <div className="glv-feld glv-lesen" data-feld="netto">
              <span className="glv-titel">{tt("Nettobetrag (€)")}</span>
              <span className="glv-wert" data-anker="kraftstoff.lexoffice-vorschau-netto">{nettoText(f)}</span>
              <span className="glv-klein">{tt("Brutto minus MwSt — wird berechnet")}</span>
            </div>
            {liste.length ? <div className={"glv-feld" + ("kategorie_id" in g ? " glv-an" : "")} data-feld="kategorie">
              <span className="glv-titel">{tt("Kategorie in Lexoffice")}</span>
              <KategorieWahl liste={liste} wert={f.kategorie_id} busy={busy} onWahl={(id) => setze("kategorie_id", id)} />
              <Geaendert an={"kategorie_id" in g} vorher={tt(KATEGORIE_HEUTE)} />
            </div> : <div className="glv-feld glv-lesen" data-feld="kategorie">
              <span className="glv-titel">{tt("Kategorie in Lexoffice")}</span>
              <span className="glv-wert">{tt(KATEGORIE_HEUTE)}</span>
              <span className="glv-klein">{tt("Die Kategorien-Liste aus Lexoffice ist noch nicht gelesen — es bleibt die bisherige Kategorie.")}</span>
            </div>}
            <div className={"glv-feld" + ("personInBemerkung" in g ? " glv-an" : "")} data-feld="person">
              <span className="glv-titel">{tt("Person / Kostenstelle")}</span>
              <span className="glv-wert">{person || "—"}</span>
              <label className="glv-haken">
                <input type="checkbox" checked={!!f.personInBemerkung} disabled={busy || !person}
                  data-anker="kraftstoff.lexoffice-vorschau-person" onChange={(e) => setze("personInBemerkung", e.target.checked)} />
                <span>{tt("In die Bemerkung übernehmen")}</span>
              </label>
              <span className="glv-klein">{tt("Lexoffice kennt am Beleg keine Kostenstelle.")} {tt("Geht als")}: „{bemerkungMitPerson(f, person)}“</span>
              <Geaendert an={"personInBemerkung" in g} vorher={tt("übernommen")} />
            </div>
            <div className="glv-feld glv-lesen" data-feld="nummer">
              <span className="glv-titel">{tt("Belegnummer in Lexoffice")}</span>
              <span className="glv-wert">{String((zeile && zeile.voucher_nummer) || "—")}</span>
              <span className="glv-klein">{tt("Fest — daran erkennt Lexoffice den Beleg wieder (kein doppeltes Anlegen).")}</span>
            </div>
          </div>
          <div className="glv-anhaenge" data-anker="kraftstoff.lexoffice-vorschau-anhaenge">
            <span className="glv-titel">{ids.length === 1 ? tt("1 Anhang") : ids.length + " " + tt("Anhänge")}</span>
            {belegZuschnittAn() && ids.length > 0 && <span className="glv-klein">{tt("An Lexoffice geht nur das zugeschnittene PDF.")}</span>}
            <div className="glv-anhangreihe">{ids.map((id, i) => <Anhang key={id} id={id} nr={i + 1} toast={toast} />)}</div>
          </div>
          {/* 24.12 : le pied reste visible (le bouton était sous le bord : 1993 pour un écran de 844) ; un refus s'écrit au-dessus du bouton, jusqu'au prochain essai */}
          <div className="glv-fuss" data-anker="kraftstoff.lexoffice-vorschau-fuss">
          {abgelehnt && !busy && !fehler && <p className="kf-chip rot glv-fehler" role="alert" data-anker="kraftstoff.lexoffice-vorschau-abgelehnt">⚠ {tt(abgelehnt.text)}{abgelehnt.grund ? <> {tt("Grund")}: {tt(abgelehnt.grund)}</> : null}</p>}
          {fehler && <p className="kf-chip rot glv-fehler" role="alert" data-anker="kraftstoff.lexoffice-vorschau-fehler">⚠ {fehler}</p>}
          <div className="glv-knoepfe">
            <button type="button" className="btn-ghost" disabled={busy} data-anker="kraftstoff.lexoffice-vorschau-abbrechen" onClick={onAbbrechen}>{tt("Abbrechen")}</button>
            <button type="button" className="btn-prim glv-senden" disabled={busy} data-anker="kraftstoff.lexoffice-vorschau-senden" onClick={senden}>
              {busy ? tt("Wird gesendet …") : tt("An Lexoffice senden")}</button>
          </div>
          </div>
        </div>
      </div>
    </div>);
  // LE PORTAIL (n°301) : au corps du document : monté sous une ligne « Lexoffice: » (.hint), la feuille hériterait sur place
  // de sa police et de son contexte d'empilement (coupée par son cadre) — comme BelegZuschnitt. Une seule fois ; sans DOM, en place.
  return typeof document !== "undefined" && document.body ? createPortal(el, document.body) : el;
}
