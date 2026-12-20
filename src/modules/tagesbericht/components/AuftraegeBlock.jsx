// ============================================================
//  TAGESBERICHT · G1 — LE BLOC « AUFTRÄGE » DU JOUR (personne de bureau ; clé tagesbericht:auftrag).
//  Monté par MeinTagesbericht, onglet Tag, hors lecture, SEULEMENT quand tagesberichtAuftragAn() est vrai :
//  clé AUS, rien n'est monté, aucune requête ne part.
//  Ce que la personne voit : les Aufträge adressés à SES fonctions ce jour-là (le serveur décide : titulaire
//  toujours ; remplaçant si la fonction est « zu vertreten » ou après 4 h sans quittance) — titre (du todo),
//  fonction, Frist, l'état ; « Vertretung » pour un remplaçant, JAMAIS la raison de l'absence.
//  « Übernehmen » (aujourd'hui seulement) : la quittance au serveur, puis le todo (porteur + in Bearbeitung).
//  « Erledigt melden » se fait là où vit la tâche : Meine Aufgaben (le cycle existant, Prüfung par la GF).
//  Rien n'est rendu quand il n'y a aucun Auftrag. Texte brut, aucune couleur en dur, cibles 44 px.
// ============================================================
import { useCallback, useEffect, useState } from "react";
import { tt } from "../../../i18n.js";
import { auftraegeLaden, auftragQuittieren } from "../auftragDienst.js";
import { ZUSTAND_TEXT, fristText, offeneFuerMich } from "../auftrag.js";

const ZUSTAND_KLASSE = Object.freeze({
  ueberfaellig: "tb-auftrag-zustand tb-auftrag-zustand--ueberfaellig",
  ohne_quittung: "tb-auftrag-zustand tb-auftrag-zustand--ohne-quittung",
  uebernommen: "tb-auftrag-zustand tb-auftrag-zustand--uebernommen",
});

/** @param {{ datum: string, heute: string }} props */
export default function AuftraegeBlock({ datum, heute }) {
  const [daten, setDaten] = useState(null);
  const [fehler, setFehler] = useState(null);
  const [laeuft, setLaeuft] = useState(null);
  const [meldung, setMeldung] = useState(null);
  const [runde, setRunde] = useState(0);

  useEffect(() => {
    let lebt = true;
    Promise.resolve().then(() => auftraegeLaden({ datum })).then((r) => {
      if (!lebt) return;
      if (r && typeof r.fehler === "string") { setFehler(r.fehler); setDaten(null); } else { setFehler(null); setDaten(r); }
    }, () => { if (lebt) setFehler(tt("Aufträge konnten nicht geladen werden.")); });
    return () => { lebt = false; };
  }, [datum, runde]);

  const uebernehmen = useCallback(async (id) => {
    setLaeuft(id);
    setMeldung(null);
    const r = await auftragQuittieren({ id });
    setLaeuft(null);
    if (r && typeof r.fehler === "string") setMeldung({ id, text: r.fehler, fehler: true, nochmal: r.schritt === "aufgabe" });
    else setMeldung({ id, text: tt("Übernommen — die Aufgabe steht in Meine Aufgaben."), fehler: false });
    setRunde((n) => n + 1);
  }, []);

  if (fehler) return <p className="tb-fehler" role="alert">{fehler}</p>;
  // audit G (28.11, 20261128160000) : seulement les Aufträge que CE compte voit selon la règle ⑥ (`als` posé). Un compte
  //  bureau les reçoit tous ainsi ; une Leitung qui porte une fonction (Administrator) reçoit tous les Aufträge, `als`
  //  posé seulement sur les siens — jamais ceux des autres fonctions avec un « Übernehmen » qui refuse.
  const liste = offeneFuerMich(((daten && daten.auftraege) || []).filter((a) => a && a.als));
  if (!liste.length) return null;
  const heuteOffen = datum === heute;

  return (
    <section className="tb-auftrag" aria-label={tt("Aufträge")} data-anker="tagesbericht.auftraege">
      <header className="tb-auftrag-kopf">
        <h3>{tt("Aufträge")}</h3>
        <span>{tt("an deine Funktionen")}</span>
      </header>
      {daten && daten.aufgabenGelesen === false ? <p className="tb-fehler" role="alert" data-anker="tagesbericht.auftraege.aufgaben-nicht-gelesen">{tt("Die Aufgaben konnten nicht gelesen werden — der Stand der Aufträge ist nicht sicher.")}</p> : null}
      <ul className="tb-auftrag-liste">
        {liste.map((a) => {
          const vertretung = a.als === "vertretung";
          const meins = !!(a.empfang && a.empfang.von_mir);
          const darf = heuteOffen && !a.empfang;   // un Auftrag en retard se quittance aussi
          const m = meldung && meldung.id === a.id ? meldung : null;
          return (
            <li key={a.id} className={vertretung ? "tb-auftrag-karte tb-auftrag-karte--vertretung" : "tb-auftrag-karte"} data-auftrag={a.id}>
              <p className="tb-auftrag-titel">{a.titel || tt("Auftrag")}</p>
              <p className="tb-auftrag-meta">
                <span>{a.funktion}{vertretung ? ` · ${tt("Vertretung")}` : ""}</span>
                <span>{tt("Frist")}: {fristText(a.frist)}</span>
                {ZUSTAND_TEXT[a.zustand] ? <span className={ZUSTAND_KLASSE[a.zustand] || "tb-auftrag-zustand"}>{tt(ZUSTAND_TEXT[a.zustand])}</span> : null}
              </p>
              {a.empfang ? (
                <p className="tb-auftrag-meta">{meins ? tt("Von dir übernommen") : (a.empfang.art === "vertretung" ? tt("Von der Vertretung übernommen") : tt("Übernommen"))}</p>
              ) : null}
              <div className="tb-auftrag-aktion">
                {darf ? (
                  <button type="button" className="tb-knopf tb-knopf-prim" disabled={laeuft === a.id} onClick={() => uebernehmen(a.id)}>
                    {laeuft === a.id ? tt("Wird übernommen …") : tt("Übernehmen")}
                  </button>
                ) : null}
                {m && m.nochmal ? (
                  <button type="button" className="tb-knopf" onClick={() => uebernehmen(a.id)}>{tt("Erneut versuchen")}</button>
                ) : null}
              </div>
              {m ? <p className={m.fehler ? "tb-fehler" : "tb-gespeichert"} role={m.fehler ? "alert" : "status"}>{m.text}</p> : null}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
