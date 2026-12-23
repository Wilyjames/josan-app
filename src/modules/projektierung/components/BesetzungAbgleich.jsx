// ============================================================
//  PROJEKTIERUNG · BESETZUNG VOR SCHICHTBEGINN
//
//  Demande du propriétaire, 17.11.2026 : avant le début de la Schicht, le
//  personnel posé est comparé au Sicherungsplan — nombre, fonctions,
//  qualifications valables — et l'Einsatzleitung est avertie d'un écart
//  avant que quiconque entre dans la voie.
//
//  Cet écran montre le même verdict que la cloche : les Schichten de la Kalenderwoche en
//  cours et de la suivante qui citent un Sicherungsplan projeté, chacune
//  avec son état, ses rôles (posé / exigé) et, en cas d'écart, la phrase qui
//  dit quoi corriger. Deux composants :
//    · `BesetzungAbgleichAnsicht` : la vue, sans chargement (au banc) ;
//    · `BesetzungAbgleich` (défaut) : charge les dossiers concernés, calcule.
//  Le calcul : besetzungAbgleich.js ; l'avertissement part de la coque
//  (SchichtProjektierung.jsx, `ProjektierungAnschluss`).
// ============================================================
import { useEffect, useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { berlinTag } from "../../../lib/dates.js";
import { ABGLEICH_MAX_DOSSIERS, ABGLEICH_STAND, ABGLEICH_WORT, abgleichGesamt, abgleichKandidaten, abgleichSatz } from "../besetzungAbgleich.js";
import { tagDe } from "../meldungen.js";
import { ROLLE_WORT } from "../hinweisTextWochenplan.js";
import { besetzungVorschlagAn } from "../schalter.js";
import { darfSchreiben, schreibRechteAktuell } from "../../../lib/roles.js";
import BesetzungVorschlag from "./BesetzungVorschlag.jsx";
import { useVorschlagKontext } from "../vorschlagKontext.js";

const STAND_CHIP = { passt: "kf-chip gruen", abweichung: "kf-chip orange", nicht_besetzt: "kf-chip orange", offen: "kf-chip grau" };
const URTEIL = (z) => (!z.geprueft ? "leer" : z.abweichung ? "abweichung" : z.nichtBesetzt || z.offen ? "offen" : "entspricht");
const WANN = (n) => (n === 0 ? tt("heute") : n === 1 ? tt("morgen") : n === 2 ? tt("übermorgen") : n > 2 ? `${tt("in")} ${n} ${tt("Tagen")}` : "");

/**
 * @param {object} p
 * @param {{schichten:Array, zaehler:object}|null} p.gesamt   rendu par `abgleichGesamt()` ; null = pas encore calculé
 * @param {boolean} [p.laedt]
 * @param {boolean} [p.fehler]       un dossier n'a pas pu être lu
 * @param {boolean} [p.ohneRegister] le registre des titres n'est pas lu ici
 * @param {Function} [p.oeffneZiel]  la porte de navigation de la coque (vers le Kasten du Wochenplan)
 * @param {Function} [p.onOeffnen]   ouvre la Projektierung d'un dossier (id)
 * @param {Function} [p.vorschlag]   (schicht) → les postes du plan et la proposition (Baustein 4) ; absent = comme avant
 */
export function BesetzungAbgleichAnsicht({ gesamt = null, laedt = false, fehler = false, ohneRegister = false, hausFehlt = false, uebrig = 0, oeffneZiel, onOeffnen, vorschlag = null }) {
  const z = (gesamt && gesamt.zaehler) || { geprueft: 0, passt: 0, abweichung: 0, nichtBesetzt: 0, offen: 0 };
  const schichten = (gesamt && gesamt.schichten) || [];
  // Rien n'a pu être lu : ce n'est pas « keine Schicht ». Une partie manque : pas de vert d'ensemble.
  const ungelesen = fehler && !z.geprueft;
  const urteil = ungelesen || ((fehler || uebrig > 0) && URTEIL(z) === "entspricht") ? "offen" : URTEIL(z);
  return (
    <section className="sec" data-anker="projektierung-abgleich" data-urteil={laedt ? "wird" : urteil}>
      <div className="sec-h"><span className="sec-t">{tt("BESETZUNG VOR SCHICHTBEGINN · ABGLEICH MIT DEM SICHERUNGSPLAN")}</span></div>
      <div className="sec-b">
        <div className="pj-urteil" data-anker="projektierung-abgleich-urteil" data-urteil={laedt ? "leer" : urteil}>
          <div className="pj-urteil-text">
            <span className="pj-urteil-satz">{laedt ? tt("Die Besetzung der nächsten Schichten wird geprüft …") : ungelesen ? tt("Die Besetzung konnte nicht geprüft werden.") : tt(abgleichSatz(z))}</span>
            <span className="pj-urteil-unter">{tt("Geprüft wird jede Schicht dieser und der nächsten Kalenderwoche, mindestens 7 Tage voraus, die einen Sicherungsplan mit Projektierung nennt: Anzahl, Funktionen und gültige Qualifikationen der eingeteilten Personen. Jede Änderung im Wochenplan wird sofort neu geprüft. Bei einer Abweichung wird die Einsatzleitung in der Glocke gewarnt, bevor jemand ins Gleis geht.")}</span>
          </div>
        </div>
        {fehler && <div className="hint" data-anker="projektierung-abgleich-fehler"><span className="pj-achtung">{tt("Nicht alle Dossiers konnten gelesen werden.")}</span>{" "}{tt("Die betroffenen Schichten sind hier nicht geprüft.")}</div>}
        {uebrig > 0 && <div className="hint" data-anker="projektierung-abgleich-uebrig"><span className="pj-achtung">{uebrig} {tt(uebrig === 1 ? "weiterer Sicherungsplan ist hier nicht geprüft." : "weitere Sicherungspläne sind hier nicht geprüft.")}</span>{" "}{tt("Geprüft werden die mit der nächsten Schicht zuerst.")}</div>}
        {hausFehlt && <div className="hint" data-anker="projektierung-abgleich-haus-fehlt"><span className="pj-achtung">{tt("Die Rechenregeln des Hauses konnten nicht gelesen werden.")}</span>{" "}{tt("Geprüft wurde mit den Standardwerten.")}</div>}{/* audit modA 08.12 */}
        {ohneRegister && schichten.length > 0 && <div className="hint" data-anker="projektierung-abgleich-ohne-register">{tt("Die Nachweise der Mitarbeiter (Personal → Dokumente & Befähigungen) sind hier noch nicht geladen: Geprüft sind Anzahl und Funktionen, die Qualifikationen noch nicht.")}</div>}
        {schichten.length > 0 && <ul className="pj-abgleich-liste">
          {schichten.map((s) => (
            <li key={`${s.nummer}|${s.schluessel}`} className="pj-abgleich-zeile" data-anker="projektierung-abgleich-schicht" data-stand={s.stand}>
              <div className="pj-abgleich-wann">
                <span className="pj-abgleich-tag tnum">{tagDe(s.datum)}</span>
                <span className="pj-abgleich-zeit">{[s.kw ? `${tt("KW")} ${s.kw}` : null, WANN(s.tageBis) || null, s.uhrzeit || null].filter(Boolean).join(" · ")}</span>
              </div>
              <div className="pj-abgleich-was">
                <span className="pj-abgleich-ort">{s.baustelle || tt("Schicht ohne Bezeichnung")}</span>
                <span className="pj-abgleich-plan">{tt("Sicherungsplan")} <b className="tnum">{s.nummer}</b></span>
                {s.rollen.length > 0 && <span className="pj-abgleich-rollen">
                  {s.rollen.map((r) => (
                    <span key={r.rolle} className={"pj-abgleich-rolle" + (r.gedeckt ? "" : " fehlt")}>{tt(ROLLE_WORT[r.rolle] || r.rolle)} <b className="tnum">{r.ist}/{r.soll == null ? "?" : `${r.mindestens ? "≥ " : ""}${r.soll}`}</b></span>))}
                </span>}
                {/* Une Schicht encore vide : la ligne des rôles (0/2) dit déjà tout. */}
                {s.stand !== ABGLEICH_STAND.NICHT_BESETZT && s.saetze.map((satz, i) => <span key={i} className="pj-abgleich-satz">{tt(satz)}</span>)}
              </div>
              <div className="pj-abgleich-stand">
                <span className={STAND_CHIP[s.stand] || "kf-chip grau"}>{tt(ABGLEICH_WORT[s.stand] || s.stand)}</span>
                <span className="pj-abgleich-gesten no-print">
                  {oeffneZiel && s.ziel && <button type="button" className="pj-knopf klein" data-anker="projektierung-abgleich-wochenplan" onClick={() => oeffneZiel(s.ziel)}>{tt(s.stand === ABGLEICH_STAND.PASST ? "Schicht öffnen" : "Im Wochenplan klären")}</button>}
                  {onOeffnen && s.dossierId && <button type="button" className="pj-knopf klein" data-anker="projektierung-abgleich-projektierung" onClick={() => onOeffnen(s.dossierId)}>{tt("Projektierung")}</button>}
                </span>
              </div>
              {vorschlag && (s.stand === ABGLEICH_STAND.ABWEICHUNG || s.stand === ABGLEICH_STAND.NICHT_BESETZT) ? vorschlag(s) : null}
            </li>))}
        </ul>}
      </div>
    </section>
  );
}

/**
 * @param {object} p
 * @param {Array}  p.weeks        `data.weeks`
 * @param {Array}  p.eintraege    les lignes d'index des dossiers (la liste du module)
 * @param {Array|null} [p.qualis] le registre des titres ; null = non lu
 * @param {string} [p.heute]      le jour courant, ISO (sinon le jour de Berlin)
 * @param {object} [p.data]  @param {Array} [p.antraege]  @param {object} [p.verf]  les sources du Planungsassistent (Baustein 4)
 * @param {Function} [p.updateWeek]  @param {string} [p.drole]  @param {Function} [p.toast]
 * @param {Function} [p.onErgebnis]  reçoit le verdict (`abgleichGesamt()`, null tant qu'il se calcule) — Baustein 5
 */
export default function BesetzungAbgleich(p) {
  // Clé éteinte : le composant d'avant, sans un hook de plus.
  return besetzungVorschlagAn() ? <MitVorschlag {...p} /> : <Abgleich {...p} />;
}

/** Baustein 4 : le même Abgleich, avec sous chaque Schicht incomplète les postes du plan et la proposition. */
function MitVorschlag(p) {
  const ctxFuer = useVorschlagKontext({ data: p.data, antraege: p.antraege, verf: p.verf, qualis: p.qualis });
  const tag = p.heute || berlinTag(new Date());
  const darf = typeof p.updateWeek === "function" && darfSchreiben("plan", p.drole, schreibRechteAktuell());
  const vorschlag = (s) => <BesetzungVorschlag schicht={s} weeks={p.weeks || []} ctxFuer={ctxFuer} darf={darf} heute={tag} updateWeek={p.updateWeek} oeffneZiel={p.oeffneZiel} toast={p.toast} />;
  return <Abgleich {...p} vorschlag={vorschlag} />;
}

function Abgleich({ weeks, eintraege, qualis = null, heute = null, oeffneZiel, onOeffnen, vorschlag = null, onErgebnis = null }) {
  const tag = heute || berlinTag(new Date());
  const alleKandidaten = useMemo(() => abgleichKandidaten({ weeks, eintraege, heute: tag, hoechstens: Infinity }), [weeks, eintraege, tag]);
  const kandidaten = useMemo(() => alleKandidaten.slice(0, ABGLEICH_MAX_DOSSIERS), [alleKandidaten]);
  const schluessel = kandidaten.map((k) => `${k.id}@${k.version}`).join(",");
  const [gelesen, setGelesen] = useState({ schluessel: "", dossiers: [], haus: {}, fehlend: 0, rechnen: null });
  useEffect(() => {
    if (!schluessel) return undefined;
    let lebt = true;
    (async () => {
      try {
        const [{ projektierungRepository }, { abgleichLaden, abgleichRechnen }] = await Promise.all([import("../repository.js"), import("../besetzungAbgleichLaden.js")]);
        const r = await abgleichLaden(kandidaten, projektierungRepository);
        if (lebt) setGelesen({ schluessel, ...r, rechnen: abgleichRechnen });
      } catch { if (lebt) setGelesen({ schluessel, dossiers: [], haus: {}, fehlend: kandidaten.length, hausFehlt: false, rechnen: null }); }
    })();
    return () => { lebt = false; };
    // `kandidaten` est porté par `schluessel` : la liste ne se recharge que si elle change vraiment.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [schluessel]);
  const bereit = gelesen.schluessel === schluessel;
  const register = Array.isArray(qualis) ? qualis : null;
  const gesamt = useMemo(() => {
    if (!schluessel) return abgleichGesamt([]);
    if (!bereit || !gelesen.rechnen) return null;
    return abgleichGesamt(gelesen.rechnen({ dossiers: gelesen.dossiers, haus: gelesen.haus, weeks, qualis: register, heute: tag }));
  }, [schluessel, bereit, gelesen, weeks, register, tag]);
  const ansicht = <BesetzungAbgleichAnsicht gesamt={gesamt} uebrig={alleKandidaten.length - kandidaten.length} laedt={Boolean(schluessel) && !bereit} fehler={bereit && gelesen.fehlend > 0} hausFehlt={bereit && gelesen.hausFehlt === true} ohneRegister={!register} oeffneZiel={oeffneZiel} onOeffnen={onOeffnen} vorschlag={vorschlag} />;
  // Baustein 5 : « Heute zu tun » lit le même verdict, sans le recalculer. Sans `onErgebnis` : l'écran d'avant, sans un hook de plus.
  return onErgebnis ? <><ErgebnisMelder gesamt={gesamt} onErgebnis={onErgebnis} />{ansicht}</> : ansicht;
}

function ErgebnisMelder({ gesamt, onErgebnis }) {
  useEffect(() => { onErgebnis(gesamt); }, [gesamt, onErgebnis]);
  return null;
}
