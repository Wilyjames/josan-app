// ============================================================
//  PROJEKTIERUNG · TOUTES LES SCHICHTEN DU PLAN, EN UN GESTE (écran)
//
//  Concept d'optimisation, Baustein 2 (17.11.2026) : les jours que le
//  Sicherungsplan couvre, rangés par Kalenderwoche ; le planificateur coche
//  ceux où l'on travaille, un bouton les crée au Wochenplan. Un jour qui ne
//  peut pas être créé reste visible, avec sa raison en toutes lettres.
//  Le calcul et les refus : schichtenSerie.js. L'écriture passe par le chemin
//  de la maison (`updateWeek`), comme la Schicht d'un seul jour.
//  Monté par PlanungAusSipla seulement quand la clé
//  `projektierung:schichten_serie` est allumée.
// ============================================================
import { useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { logEreignis } from "../../../lib/verlauf.js";
import { Zeichen } from "./Zeichen.jsx";
import { arbeitszeiten } from "../wochenplanBindung.js";
import { SERIE_GRUND, serieAusPlan, serieTage } from "../schichtenSerie.js";
import { kontrolleSatz } from "../hinweisTextKontrolle.js";
import { datumDe } from "../hinweisTextWochenplan.js";
import { nachAntwort } from "../wochenplanAntwort1224.js"; import { WARTET_TEXT } from "../../../lib/ehrlicheRueckmeldung.js";

const TAGE = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];
const GRUND_KURZ = { [SERIE_GRUND.SCHON]: "schon angelegt", [SERIE_GRUND.WOCHE]: "Woche fehlt im Wochenplan", [SERIE_GRUND.GELTUNG]: "außerhalb der Gültigkeit" };

/**
 * @param {object} p
 * @param {object} p.dossier
 * @param {object} p.soll       `planKontrolle().soll`
 * @param {Array}  p.schichten  `planKontrolle().schichten` (les jours déjà planifiés)
 * @param {Array}  p.weeks      `data.weeks`
 * @param {string} p.heute      jour ISO
 * @param {boolean} p.darf      le profil écrit le Wochenplan
 * @param {boolean} [p.beispiel]
 * @param {object|string} p.akteur
 * @param {Function} p.updateWeek
 * @param {Function} [p.toast]
 */
export default function SchichtenSerie({ dossier, soll, schichten = [], weeks = [], heute, darf = false, beispiel = false, akteur = null, updateWeek, toast, stammdaten = null }) {
  const belegt = useMemo(() => schichten.filter((s) => s && !s.entfaellt && s.datum).map((s) => s.datum), [schichten]);
  const zeiten = useMemo(() => arbeitszeiten(dossier && dossier.modell), [dossier]);
  const liste = useMemo(() => serieTage({ soll, zeiten, heute, weeks, belegt, stammdaten, namen: [...schichten.map((s) => s && s.baustelle), soll && soll.ort && soll.ort.adresse].filter(Boolean) }), [soll, zeiten, heute, weeks, belegt, stammdaten, schichten]);
  const [wahl, setWahl] = useState(null);          // null = la présélection du plan
  const [meldung, setMeldung] = useState(null);
  const [laeuft, setLaeuft] = useState(false);
  const moeglich = liste.tage.filter((t) => !t.grund);
  const gewaehlt = useMemo(() => {
    const frei = new Set(liste.tage.filter((t) => !t.grund).map((t) => t.datum));
    return wahl ? new Set([...wahl].filter((d) => frei.has(d))) : new Set(liste.tage.filter((t) => t.vorwahl).map((t) => t.datum));
  }, [wahl, liste]);
  if (!liste.tage.length) return null;

  const umschalten = (datum) => { const neu = new Set(gewaehlt); if (neu.has(datum)) neu.delete(datum); else neu.add(datum); setWahl(neu); setMeldung(null); };
  const setze = (filter) => { setWahl(new Set(moeglich.filter(filter).map((t) => t.datum))); setMeldung(null); };
  const wochen = [];
  for (const t of liste.tage) { const letzte = wochen[wochen.length - 1]; if (letzte && letzte.kw === t.kw) letzte.tage.push(t); else wochen.push({ kw: t.kw, tage: [t] }); }
  const n = gewaehlt.size;
  const gesperrt = laeuft || !darf || beispiel || n === 0;
  const warum = beispiel ? kontrolleSatz({ code: "anlegen_beispiel" }) : !darf ? kontrolleSatz({ code: "anlegen_kein_recht" }) : laeuft ? "Die Schichten werden gerade angelegt." : n === 0 ? "Bitte zuerst die Tage wählen." : "";

  const anlegen = () => {
    if (gesperrt) return;
    const r = serieAusPlan({ soll, tage: [...gewaehlt], heute, weeks, darf, beispiel, akteur: akteur && akteur.name ? akteur.name : akteur, belegt });
    if (r.fehler) { setMeldung({ code: r.fehler, fehler: true }); return; }
    setLaeuft(true);
    for (const w of r.wochen) updateWeek(w.weekTag, w.mutator);
    nachAntwort(updateWeek, { toast, text: `${r.angelegt} ${tt(r.angelegt === 1 ? "Schicht im Wochenplan angelegt." : "Schichten im Wochenplan angelegt.")}`, dann: (art) => {   // P1 24.12 : après la réponse du serveur
    setLaeuft(false); if (art === "nein") { setMeldung(null); return; }
    for (const w of r.wochen) {
      // Le même trait au journal que le « + » du Wochenplan, avec sa source (comme la Schicht d'un seul jour).
      const woche = weeks.find((x) => x && x.tag === w.weekTag);
      const block = woche && Array.isArray(woche.blocks) ? woche.blocks.length : 0;
      logEreignis({ domaene: "plan", aktion: "kasten_angelegt", ref: w.weekTag, vorher: null, nachher: `Kasten ${block + 1}`,
        details: { woche: w.weekTag, block, tage: w.tage, quelle: "projektierung", sipla: soll.nummer } }).catch(() => {});
    }
    setMeldung(art === "wartet" ? { wartet: true } : { angelegt: r.angelegt, wochen: r.wochen.length, uebersprungen: r.uebersprungen.length, uhrzeitOffen: !r.uhrzeit });
    setWahl(new Set());
    } });
  };

  return (
    <div className="pj-serie no-print" data-anker="projektierung-serie" data-tage={liste.tage.length} data-moeglich={moeglich.length}>
      <div className="pj-serie-kopf">
        <span className="pj-serie-titel">{tt("Mehrere Schichten auf einmal anlegen")}</span>
        <span className="pj-serie-satz">{tt(liste.quelle === "arbeitszeit" ? "Die Tage aus Abschnitt 1.4 des Sicherungsplans." : "Die Tage der Gültigkeit des Sicherungsplans.")}{" "}
          {datumDe(liste.von)} – {datumDe(liste.bis)}{liste.gekuerzt ? ` · ${tt("gezeigt werden die ersten")} ${liste.tage.length} ${tt("Tage")}` : ""}.{" "}
          {tt("Bitte die Tage ankreuzen, an denen gearbeitet wird. Je Woche entsteht ein Kasten, ohne Personal.")}</span>
      </div>
      <div className="pj-serie-wahl">
        <button type="button" className="pj-knopf klein wahl" data-anker="projektierung-serie-alle" onClick={() => setze(() => true)}>{tt("Alle Tage")}</button>
        <button type="button" className="pj-knopf klein wahl" data-anker="projektierung-serie-werktage" onClick={() => setze((t) => t.wt < 5)}>{tt("Montag bis Freitag")}</button>
        <button type="button" className="pj-knopf klein wahl" data-anker="projektierung-serie-keine" onClick={() => setze(() => false)}>{tt("Keine")}</button>
      </div>
      <div className="pj-serie-wochen">
        {wochen.map((w) => (
          <div key={`${w.kw}-${w.tage[0].datum}`} className="pj-serie-woche" data-anker="projektierung-serie-woche">
            <span className="pj-serie-kw tnum">{tt("KW")} {w.kw}</span>
            {w.tage.every((t) => t.grund === SERIE_GRUND.WOCHE)
              ? <span className="pj-serie-woche-satz" data-anker="projektierung-serie-woche-fehlt">{tt("Diese Woche ist im Wochenplan noch nicht angelegt. Sobald sie dort besteht, lassen sich ihre Tage hier wählen.")}</span>
              : <div className="pj-serie-tage">
              {w.tage.map((t) => (
                <label key={t.datum} className={"pj-serie-tag" + (t.grund ? " aus" : gewaehlt.has(t.datum) ? " an" : "")} data-anker="projektierung-serie-tag" data-datum={t.datum} data-wt={t.wt} data-grund={t.grund || undefined}
                  title={t.grund ? tt(kontrolleSatz({ code: t.grund })) : undefined}>
                  <input type="checkbox" checked={!t.grund && gewaehlt.has(t.datum)} disabled={Boolean(t.grund)} onChange={() => umschalten(t.datum)} />
                  <span className="pj-serie-tag-name">{tt(TAGE[t.wt])} <span className="tnum">{datumDe(t.datum).slice(0, 6)}</span></span>
                  {t.grund || t.feiertag ? <span className="pj-serie-tag-grund">{tt(t.grund ? GRUND_KURZ[t.grund] || "nicht möglich" : "Feiertag")}</span> : null}
                </label>))}
            </div>}
          </div>))}
      </div>
      <div className="pj-serie-fuss">
        <button type="button" className="btn-prim pj-haupt" data-anker="projektierung-serie-anlegen" disabled={gesperrt} title={warum ? tt(warum) : ""} onClick={anlegen}>
          <Zeichen art="plus" />{n === 1 ? tt("1 Schicht im Wochenplan anlegen") : `${n} ${tt("Schichten im Wochenplan anlegen")}`}</button>
        {(!darf || beispiel) && <span className="fns">{tt(warum)}</span>}
      </div>
      {meldung && <div className="hint" data-anker="projektierung-serie-meldung" data-angelegt={meldung.angelegt ?? 0}>
        {meldung.wartet ? tt(WARTET_TEXT) : meldung.fehler
          ? <><span className="pj-achtung">{tt("Nicht angelegt")}</span>{" "}{tt(kontrolleSatz({ code: meldung.code }))}</>
          : <><b>{meldung.angelegt} {tt(meldung.angelegt === 1 ? "Schicht angelegt" : "Schichten angelegt")}</b>{" · "}{meldung.wochen} {tt(meldung.wochen === 1 ? "Woche" : "Wochen")}
            {meldung.uebersprungen > 0 ? <>{" · "}{meldung.uebersprungen} {tt("übersprungen")}</> : null}{". "}
            {tt("Ohne Personal: Bitte das Personal im Wochenplan setzen; die Kontrolle zeigt, was noch fehlt.")}
            {meldung.uhrzeitOffen ? <>{" "}{tt(kontrolleSatz({ code: "anlegen_uhrzeit_offen" }))}</> : null}</>}
      </div>}
    </div>
  );
}
