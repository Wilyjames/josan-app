// ============================================================
//  K1-UNTERKUNFT-ADRESSEN · 30.10.2026 — LE PANNEAU CENTRAL « BAUSTELLEN-ADRESSEN ».
//
//  Inhaber, 30.10 ~22:55 : « il doit aussi pouvoir de son module mettre les
//  adresses des Baustellen pour que ça marche et cela doit être mis dans un
//  panel central pour toute l'app ».
//
//  UN composant, posé là où l'on en a besoin : les Stammdaten et l'Unterkunft
//  (le responsable Unterkunft y saisit lui-même). Il lit et écrit la SEULE
//  source (`stammdaten.baustellenAdr`, plus les champs à côté) par
//  `mitBaustellenAdresse`, rejouée sur la lecture fraîche
//  (`mutiereStammdaten`, la file CAS de la clé). Kraftstoff › Adressen écrit le
//  même texte ; ce panneau le relit tel quel.
//
//  Sans le droit `baustellen.adresse_bearbeiten`, le panneau se lit et ne
//  s'écrit pas — et il le DIT. Le serveur garde la même porte (20261031146100).
//  Le géocodage est celui de la maison (`adressePruefen`, lib/geo.js) : aucun
//  service neuf ; un point trouvé est gardé avec l'adresse qu'il mesure.
// ============================================================
import { oderLuecke } from "../../lib/planUngelesen.js"; import { useMemo, useState, useRef, useEffect } from "react"; import { frage } from "../../lib/frage.js"; import { darfSchreiben, schreibRechteAktuell } from "../../lib/roles.js"; import { istBaustelleArchiviert, mitBaustelleArchiviert, ohneBaustelleArchiviert } from "../../lib/baustellenArchiv.js";   // audit 10.11 LN m1
import RueckgaengigLeiste, { useRueckgaengig } from "../rueckgaengig/RueckgaengigLeiste.jsx"; import { archivAngebot } from "./archivRueckgaengig.js";   // T29 12.11 : « Rückgängig » (8 s) derrière read_from["ui:toast_rueckgaengig"], AUS par défaut
import { tt } from "../../i18n.js";
import { heuteIso } from "../../lib/dates.js";
import { mitBaustellenAdresse } from "../../lib/baustellen-adresse.js";
import { adressZeilen, adressStand, darfBaustellenAdresseBearbeiten, adresseGeaendert, mitKoordinaten } from "./baustellenAdressen.js";

// r363.6 · K1-CSS-AUDIT-2 (Befund 7 des Koordinators) : neutrale Platzhalter. « Bahnhofstr. 1 /
// 67655 / Kaiserslautern » in jeder leeren Zeile sah aus wie eine echte Adresse und täuschte.
const FELDER = [
  { k: "strasse", label: "Straße Nr.", ph: "Straße Nr." },
  { k: "plz", label: "PLZ", ph: "PLZ" },
  { k: "ort", label: "Ort", ph: "Ort" },
  { k: "land", label: "Land", ph: "Land" },
];
const fmtKoord = (x) => (typeof x === "number" ? x.toLocaleString("de-DE", { minimumFractionDigits: 4, maximumFractionDigits: 4 }) : "");

function PruefZelle({ zeile, darf, schreiben }) {
  const [st, setSt] = useState(null); // null | "laeuft" | "geprueft" | "unbekannt"
  const f = zeile.felder;
  if (!f.text) return <span className="fns">—</span>;
  const pruefen = async () => {
    setSt("laeuft");
    try {
      const { adressePruefen } = await import("../../lib/geo.js");
      const r = await adressePruefen(f.text);
      setSt(r.status === "geprueft" ? "geprueft" : "unbekannt");
      if (r.status === "geprueft" && darf && typeof r.lat === "number" && typeof r.lon === "number")
        await schreiben(zeile.name, { lat: r.lat, lon: r.lon, geprueft: heuteIso() }, f);   // audit 11.11 : nur wenn die gemessene Adresse noch die gespeicherte ist
    } catch { setSt("unbekannt"); }
  };
  const gemerkt = f.lat != null && f.lon != null;
  return (
    <span className="no-print">
      {(st === "geprueft" || (st == null && gemerkt)) && <span className="wchip green" title={tt("In der echten Adressbasis (OpenStreetMap) gefunden")}>✓ {tt("geprüft")}</span>}
      {st === "unbekannt" && <span className="wchip amber" title={tt("Nicht gefunden — Adresse prüfen oder sie ist neuer als die Karte")}>⚠ {tt("nicht gefunden")}</span>}
      {st === "laeuft" && <span className="fns">…</span>}
      {st == null && !gemerkt && <button type="button" className="linkbtn" style={{ whiteSpace: "nowrap" }} onClick={pruefen}>🌍 {tt("prüfen")}</button>}
      {(st === "geprueft" || st === "unbekannt" || (st == null && gemerkt)) && <button type="button" className="linkbtn" style={{ marginLeft: 4 }} onClick={pruefen} aria-label={tt("erneut prüfen")}>↻</button>}
      {gemerkt && <span className="fns" style={{ display: "block" }} data-anker="baustellen-adressen.koordinaten">{fmtKoord(f.lat)}, {fmtKoord(f.lon)}</span>}
    </span>
  );
}

export default function BaustellenAdressenPanel({ weeks = [], stammdaten = {}, mutiereStammdaten = null, drole = "", toast = null }) {
  const [zeigeArchiv, setZeigeArchiv] = useState(false); const [entwurf, setEntwurf] = useState({}); const ohneEntwurf = (name) => setEntwurf((e) => { if (!(name in e)) return e; const n = { ...e }; delete n[name]; return n; });   /* rev 11.11 : une saisie refusée reste à l'écran */ const alleZeilen = useMemo(() => adressZeilen({ weeks, stammdaten }), [weeks, stammdaten]); const archiviert = alleZeilen.filter((z) => istBaustelleArchiviert(stammdaten, z.name)); const zeilen = zeigeArchiv ? alleZeilen : alleZeilen.filter((z) => !istBaustelleArchiviert(stammdaten, z.name));   // audit 10.11 LN m1 : une Baustelle archivée se cache, se montre sur demande
  const stand = adressStand(zeilen); const blAn = feiertagArbeitsortAn();   // T44 (16.11) : la colonne « Bundesland » n'existe que sous lohn:feiertag_arbeitsort AN
  const darf = darfBaustellenAdresseBearbeiten(drole) && typeof mutiereStammdaten === "function"; const darfArchiv = (darfSchreiben("plan", drole, schreibRechteAktuell()) || darfSchreiben("verwaltung", drole, schreibRechteAktuell())) && typeof mutiereStammdaten === "function";
  // T29 12.11 : l'état se relit par une référence TENUE À JOUR — « Rückgängig » clique jusqu'à 8 s plus tard et doit
  // comparer les Stammdaten d'ALORS, pas ceux figés à la naissance de l'offre (garde de `dupRueckgaengig`).
  const sdRef = useRef(stammdaten); useEffect(() => { sdRef.current = stammdaten; }, [stammdaten]);
  const { angebot, anbieten, annehmen } = useRueckgaengig();
  const archivUmschalten = async (name) => { const zurueck = istBaustelleArchiviert(stammdaten, name); if (!await frage({ titel: tt(zurueck ? "Baustelle zurückholen?" : "Baustelle archivieren?"), text: name, details: tt(zurueck ? "Die Baustelle erscheint wieder in den Auswahllisten der App." : "Die Baustelle verschwindet aus den Auswahllisten (Unterkunft, Fahrgemeinschaft, Verwaltung). Nichts wird gelöscht: Plan, Leistungsnachweise, Dateien und Adresse bleiben. Zurückholen geht jederzeit."), gefahr: false, okLabel: tt(zurueck ? "Zurückholen" : "Archivieren") })) return; try { await mutiereStammdaten((sd) => (zurueck ? ohneBaustelleArchiviert(sd, name) : mitBaustelleArchiviert(sd, name, { wer: drole }))); if (!zurueck) n3Emittieren(baustelleEreignis(name));   /* Z1 N3 A5 (n3:q2_reste_1213) : baustellenende à l'archivage, nom haché, jamais attendu (AUS : rien) */ const sagen = tt(zurueck ? "Baustelle zurückgeholt ✓" : "Baustelle archiviert ✓"); const rg = archivAngebot({ holeStammdaten: () => sdRef.current, mutiereStammdaten, name, warArchiviert: zurueck, drole, text: sagen });   /* T29 : AUS → rg vaut null, le toast d'aujourd'hui part tel quel */ if (rg) anbieten(rg); else if (toast) toast(sagen); } catch (e) { if (toast) toast((e && e.message) || tt("Nicht gespeichert."), "warn"); } };

  const schreiben = async (name, felder, gemessen = null) => {
    if (!darf) return;
    try {
      await mutiereStammdaten((sd) => (gemessen ? mitKoordinaten(sd, name, gemessen, felder) : mitBaustellenAdresse(sd, name, felder))); if (!gemessen) ohneEntwurf(name); return true;
    } catch (e) { if (!gemessen) setEntwurf((x) => ({ ...x, [name]: felder }));   // rev 11.11 : le serveur refuse → l'écran revient au serveur, la saisie reste dans son champ (marquée « Nicht gespeichert. »), un nouveau départ du curseur réessaie
      if (toast) toast((e && e.message) || tt("Adresse nicht gespeichert."), "warn"); return false;
    }
  };
  // Les quatre champs d'une ligne se lisent ensemble au départ du curseur :
  // une seule écriture, et seulement si le texte change vraiment.
  const beimVerlassen = (zeile) => (ev) => {
    const tr = ev.target.closest("tr");
    if (!tr || (ev.relatedTarget && tr.contains(ev.relatedTarget))) return;   // Tab vers le champ voisin : pas encore
    const neu = {};
    for (const { k } of FELDER) neu[k] = (tr.querySelector(`input[data-feld="${k}"]`) || {}).value || "";
    if (!adresseGeaendert(neu, zeile.felder)) { ohneEntwurf(zeile.name); return; }   // audit 11.11 : gegen die GEZEIGTEN Felder (alter Text wird beim Durchtabben nicht neu geschrieben)
    schreiben(zeile.name, neu);
  };

  return (
    <div className="stk" data-anker="baustellen-adressen.panel">
      <LeereListeStattZahl quelle="app:stammdaten" leer={!Object.keys(stammdaten.baustellenAdr || {}).length} text="Die Adressen konnten gerade nicht geladen werden. Was hier leer ist, kann eingetragen sein."><div className="hint" data-anker="baustellen-adressen.stand">
        {stand.vollstaendig}/{stand.gesamt} {tt("Adressen vollständig")}
        {stand.fehlt ? ` · ${stand.fehlt} ${tt("ohne Adresse")}` : ""}
        {stand.unvollstaendig ? ` · ${stand.unvollstaendig} ${tt("unvollständig")}` : ""}
        {" — "}{tt("Eine Adresse je Baustelle, für die ganze App: Unterkunft, Fahrgemeinschaft, Kraftstoff, Leistungsnachweis, Material und Karte lesen sie hier.")}
      </div></LeereListeStattZahl>
      {adressVorschlagAn() && !(stammUngelesen() && !Object.keys(stammdaten.baustellenAdr || {}).length) && <AdressVorschlaege zeilen={zeilen} weeks={weeks} stammdaten={stammdaten} darf={darf} drole={drole} uebernehmen={(name, felder) => schreiben(name, felder)} />}<RueckgaengigLeiste angebot={angebot} onZurueck={() => annehmen({ sagen: toast })} anker="baustellen-adressen.rueckgaengig" />
      {!darf ? <div className="hint" role="note" data-anker="baustellen-adressen.nur-lesen">🔒 {tt("Nur lesen — das Recht „Baustellen-Adressen bearbeiten“ fehlt (Stammdaten › Alle Rechte).")}</div> : jeKontoFreigabe("baustellen.adresse_bearbeiten", drole) && <div className="hint" role="note" data-anker="baustellen-adressen.freigegeben">{tt("Freigegeben für dich")}</div>}{archiviert.length > 0 && <div><button type="button" className="btn-ghost sm" data-testid="baustellen-archiv-zeigen" aria-pressed={zeigeArchiv} onClick={() => setZeigeArchiv((v) => !v)}>🗄 {zeigeArchiv ? tt("Archivierte ausblenden") : tt("Archivierte zeigen")} ({archiviert.length})</button></div>}
      {/* r363.6 (O4) : am Telefon Karten statt einer quer rollenden 7-Spalten-Tabelle (tbl-karten + data-lbl) */}
      {zeilen.length ? <div className="table-scroll ts-karten"><table className="tbl tbl-karten">
        <thead><tr><th>{tt("Baustelle")}</th>{FELDER.map((f) => <th key={f.k}>{tt(f.label)}</th>)}{blAn && <th>{tt("Bundesland")}</th>}<th>{tt("Prüfung")}</th><th className="r">{tt("Einsätze")}</th><th>{tt("Archiv")}</th></tr></thead>
        <tbody>{zeilen.map((z) => (
          <tr key={z.name} data-status={z.status}>
            <td className="b">{z.name}{entwurf[z.name] && <span className="wchip amber" data-anker="baustellen-adressen.nicht-gespeichert" style={{ marginLeft: 6 }}>⚠ {tt("Nicht gespeichert.")}</span>}</td>
            {FELDER.map((f) => (
              <td key={f.k} data-lbl={tt(f.label)}><input key={(entwurf[z.name] || z.felder)[f.k] || ""} className="inp cell" data-feld={f.k} aria-label={`${z.name} · ${tt(f.label)}`}
                defaultValue={(entwurf[z.name] || z.felder)[f.k] || ""} placeholder={f.ph} disabled={!darf}
                onBlur={beimVerlassen(z)} /></td>))}{blAn && <td data-lbl={tt("Bundesland")}><JosanWahl className="inp cell" data-feld="bundesland" data-anker="baustellen-adressen.bundesland" aria-label={`${z.name} · ${tt("Bundesland")}`} value={baustellenBundesland(stammdaten, z.name)} disabled={!darf} onChange={(ev) => { const v = ev.target.value; if (darf) Promise.resolve(mutiereStammdaten((sd) => mitBaustellenBundesland(sd, z.name, v))).catch((e) => { if (toast) toast((e && e.message) || tt("Bundesland nicht gespeichert."), "warn"); }); }}><option value="">—</option>{LAENDER.map((l) => <option key={l} value={l}>{l}</option>)}</JosanWahl></td>}
            <td data-lbl={tt("Prüfung")}><PruefZelle key={z.felder.text} zeile={z} darf={darf} schreiben={schreiben} /></td>
            <td className="r fns" data-lbl={tt("Einsätze")}><GeleseneZahl n={z.einsaetze} wochen={weeks} /></td><td data-lbl={tt("Archiv")}><button type="button" className="btn-ghost sm" data-testid="baustelle-archivieren" disabled={!darfArchiv} title={darfArchiv ? "" : tt("Archivieren dürfen nur Profile, die den Plan oder die Verwaltung schreiben.")} onClick={() => archivUmschalten(z.name)}>{istBaustelleArchiviert(stammdaten, z.name) ? `↩ ${tt("Zurückholen")}` : `🗄 ${tt("Archivieren")}`}</button></td>
          </tr>))}</tbody></table></div>
        : <PlanNichtGelesen weeks={weeks} className="hint"><div className="hint">{tt(oderLuecke("Noch keine Baustellen — zuerst einen Einsatzplan importieren."))}</div></PlanNichtGelesen>}
    </div>
  );
}
import { jeKontoFreigabe } from "../../lib/rechte.js";   // Q6 (20261113432720) : « Freigegeben für dich » — import en bas, les lignes du haut sont citées par numéro
import JosanWahl from "../gemeinsam/JosanWahl.jsx"; import GeleseneZahl, { LeereListeStattZahl } from "../gemeinsam/GeleseneZahl.jsx"; import PlanNichtGelesen from "../gemeinsam/PlanNichtGelesen.jsx"; import { feiertagArbeitsortAn, baustellenBundesland, mitBaustellenBundesland, LAENDER } from "../../lib/feiertageLand.js";   // T44 (16.11) : le Land du chantier pour le férié du lieu de travail — import en bas, les lignes du haut sont citées par numéro
import { n3Emittieren, baustelleEreignis } from "../zwillingZustand/n3Emittenten1213.js";   // Z1 N3 A5 — import en bas : aucune ligne du haut ne bouge
import AdressVorschlaege from "./AdressVorschlaege.jsx"; import { adressVorschlagAn } from "./adressVorschlaege.js"; import { stammUngelesen } from "../../lib/quellenGelesen1223.js";   // 23.12.2026 stammdaten:adress_vorschlag_1223 (AUS : absent)
