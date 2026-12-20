// ============================================================
//  08.11.2026 · KOMM-2 (a) tête 2 — « Aufgaben » dans Team (côté Dispo).
//  Maquette team-app : la même liste que le module Aufgaben (Für mich · Von mir
//  vergeben · An Abteilungen · Alle). Porte : useMeineTodos (même cache
//  React-Query que koordination) ; « Für meine Abteilung übernehmen » =
//  fuerAbteilungUebernehmen → todoSpeichern (porte `todoFehler`). Une ligne
//  ouvre le module (« Meine Aufgaben », vue `todos`) si le profil l'a.
//  Aucun droit ajouté ; aucune ligne d'App.jsx.
// ============================================================
import { useMemo, useState } from "react";
import { tt } from "../../../i18n.js"; import { DROLE_LABEL } from "../../../lib/roles.js";
import { useMeineTodos } from "../hooks.js"; import { LeseFehlerHinweis } from "../../../components/LeseFehler.jsx";
import { abteilungsUebernahme } from "../teamAufgabe.js";
import { TEAM_AUFGABEN_FILTER, teamAufgabenAnsicht } from "../teamAufgabenAnsicht.js";

const fristText = (iso) => { const d = iso ? new Date(iso) : null; return d && !Number.isNaN(d.getTime()) ? d.toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit" }) : ""; };

export default function TeamAufgaben({ ich, toast, go = null, darfModul = false, nurLesen = false, useTodos = useMeineTodos }) {
  const wer = useMemo(() => ({ rolle: (ich && ich.drole) || "", id: (ich && ich.kontoId) || "" }), [ich]);
  const t = useTodos(wer);   // banc : un faux hook se passe en `useTodos`
  const [filter, setFilter] = useState("mir");
  const [laeuft, setLaeuft] = useState(false);
  const ansicht = useMemo(() => teamAufgabenAnsicht(t.alleTodos, filter, { kontoId: wer.id, drole: wer.rolle }), [t.alleTodos, filter, wer]);
  const uebernehmen = async (id) => {
    // MOD-TODO 10 — le geste relit le magasin avant d'écrire (voir `abteilungsUebernahme`).
    setLaeuft(true);
    try {
      const lesen = async () => (typeof t.frischeTodos === "function" ? t.frischeTodos() : t.alleTodos);
      await abteilungsUebernahme({ id, ich: { kontoId: wer.id, name: (ich && ich.name) || "", drole: wer.rolle }, lesen, speichern: t.todoSpeichern });
      if (toast) toast(tt("Übernommen"));
    } catch (e) { if (toast) toast((e && e.message) || tt("Nicht gespeichert"), "err"); } finally { setLaeuft(false); }
  };
  return (
    <section className="dt-anforderungen dt-aufgaben" aria-label={tt("Aufgaben")} data-anker="team.aufgaben">
      <div className="dt-anf-leiste"><h2>{tt("Aufgaben")}</h2>
        {darfModul && typeof go === "function" && <button type="button" className="btn sm" onClick={() => go("todos")} data-anker="team.aufgaben.modul">{tt("Im Modul Aufgaben öffnen")}</button>}</div>
      <p className="dt-anf-notiz dt-anf-lead">{tt("Dieselbe Liste wie im Modul Aufgaben. Aufgaben an eine Abteilung sieht jeder in dieser Abteilung, bis einer sie übernimmt.")}</p>
      <div className="dt-chips" role="group" aria-label={tt("Filter")}>
        {TEAM_AUFGABEN_FILTER.map((f) => <button key={f.k} type="button" className="dt-chip" aria-pressed={filter === f.k} onClick={() => setFilter(f.k)} data-anker={"team.aufgaben.filter." + f.k}>
          {tt(f.label)}{ansicht.zaehler[f.k] ? " · " + ansicht.zaehler[f.k] : ""}</button>)}
      </div>
      {t.laedt && <p className="dt-keine" aria-busy="true">{tt("Wird geladen …")}</p>}
      {!t.laedt && t.leseFehler && <LeseFehlerHinweis fehler onErneut={t.refresh} className="dt-keine" text={tt("Aufgaben nicht gelesen — die Liste ist also nicht unbedingt leer.")} />}{/* M3 audit-fix 08.12 (11) */}
      {!t.laedt && !t.leseFehler && !ansicht.zeilen.length && <p className="dt-keine" data-anker="team.aufgaben.leer">{tt("Keine Aufgabe.")}</p>}
      <ul className="dt-anf-liste">{ansicht.zeilen.map((z) => (
        <li key={z.id} className={"dt-anf" + (z.ueberfaellig ? " u" : "")} data-anker={"team.aufgabe." + z.id}>
          <div className="dt-anf-kopf" role="group" aria-label={z.titel}>
            <span className="dt-anf-text"><b>{z.titel}</b>
              <small>{z.id} · {tt(z.statusLabel)}{z.traeger ? " · " + (z.abteilung ? tt("Abteilung") + " " : "") + tt(DROLE_LABEL[z.traeger] || z.traeger) : ""}{z.ausTeam ? " · " + tt("aus Team") : ""}</small></span>
            {z.frist && <span className={"dt-anf-frist" + (z.ueberfaellig ? " u" : "")}>{z.ueberfaellig ? tt("Überfällig") : fristText(z.frist)}</span>}
          </div>
          {!nurLesen && z.uebernehmbar && <div className="dt-anf-detail"><div className="dt-anf-aktionen">
            <button type="button" className="btn sm pri" disabled={laeuft} onClick={() => uebernehmen(z.id)} data-anker={"team.aufgabe.uebernehmen." + z.id}>{tt("Für meine Abteilung übernehmen")}</button></div></div>}
        </li>))}</ul>
    </section>);
}
