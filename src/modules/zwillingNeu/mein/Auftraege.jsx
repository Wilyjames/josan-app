// ZWILLING NEU · Z1 — les ordres du Zwilling, groupés par sujet : un geste pour tout le groupe (toujours confirmé), et chaque ordre un clic plus loin.
// Rien n'est lu ni écrit ici : `laden(gruppe)` rend les ordres d'un groupe, `alle(gruppe, art, liste, weiter)` fait le geste commun, `einer(art, auftrag)` un seul.
import { useState } from "react";
import { tt } from "../../../i18n.js";
import { ZnKnopf } from "../kern/Karten.jsx";
import { uhrzeitBerlin } from "../../zwillingRegler/vernetzung/auftragText.js";
import { Hinweis, Laedt, Reihe } from "./Reihe.jsx";

const STAND = { einspruch_frist: "läuft von selbst", wartet_ja: "wartet auf ein Ja", vorschlag: "nur ein Vorschlag", faellig: "wird gleich ausgeführt", fehler: "nicht gelungen" };
const ALLE = { ja: "Alle ausführen", nein: "Alle verwerfen", stopp: "Alle stoppen" };
const FRAGE = { ja: "Alle auf einmal ausführen? Jeder lässt sich danach einzeln rückgängig machen.", nein: "Alle verwerfen? Das gilt für das ganze Büro und lässt sich nicht zurückholen.", stopp: "Alle stoppen? Der Zwilling führt sie dann nicht aus. Das gilt für das ganze Büro." };
const EINER = { einspruch_frist: "Einspruch", wartet_ja: "Nein", vorschlag: "Verwerfen" };
const inhalt = (a) => Object.entries(a.entwurf || {}).filter(([, v]) => v !== null && v !== "").map(([k, v]) => `${k}: ${v}`).join(" · ");

function Gruppe({ g, mindestens, laeuft, laden, alle, einer }) {
  const [auf, setAuf] = useState(false), [frage, setFrage] = useState(false), [liste, setListe] = useState(undefined), [fertig, setFertig] = useState(0);
  const zeig = g.auftraege || liste;   // undefined : pas encore lu ; null : nicht gelesen
  const oeffnen = async () => { setAuf(true); if (!g.auftraege && !Array.isArray(liste)) { setListe(undefined); setListe(await laden(g)); } };
  // un Ja vaut pour ce que la personne a sous les yeux : seulement les ordres lus. Verwerfen et Stoppen n'écrivent rien au métier : tous les numéros du groupe.
  const ziel = g.sammel === "ja" ? (Array.isArray(zeig) ? zeig : []) : g.ids.map((id) => ({ id, status: g.status })), warte = g.sammel === "ja" && zeig === undefined;
  const los = async () => { setFertig(0); await alle(g, ziel, setFertig); setFrage(false); setListe(undefined); setAuf(false); };
  // le grand bouton : exécuter ce qui attend un Ja ; rejeter ou arrêter en bloc ne se propose qu'en petit, après « Ansehen »
  const viele = !!g.sammel && g.anzahl > 1, breit = viele && g.sammel === "ja", fragen = () => { setFrage(true); if (g.sammel === "ja") oeffnen(); };
  return (
    <li className="zn-ordnung" data-gruppe={g.id}>
      <div className="zn-gruppe">
        <b>{mindestens ? <small>{tt("mindestens")} </small> : null}{g.anzahl}</b>
        <span>{tt(g.thema)}<small>{tt(STAND[g.status])}{g.bis ? `, ${tt("ab")} ${uhrzeitBerlin(g.bis)}` : ""}</small></span>
        {breit ? <ZnKnopf disabled={laeuft} data-geste={`zn-alle-${g.sammel}`} onClick={fragen}>{tt(ALLE[g.sammel])}</ZnKnopf> : <ZnKnopf data-geste="zn-ansehen" onClick={oeffnen}>{tt("Ansehen")}</ZnKnopf>}
      </div>
      {frage ? <div className="zn-frage" role="group" aria-label={tt(ALLE[g.sammel])}>
        <p>{tt(FRAGE[g.sammel])}{!warte && ziel.length < g.anzahl ? ` ${tt("Es sind mehr, als auf einmal gehen; dieser Schritt nimmt")} ${ziel.length}.` : ""}</p>
        {laeuft ? <Hinweis role="status">{fertig} {tt("von")} {ziel.length} {tt("erledigt")}</Hinweis> : <span><ZnKnopf haupt disabled={warte || !ziel.length} data-geste="zn-alle-ja-wirklich" onClick={los}>{tt("Ja")}, {ziel.length || g.anzahl} {tt(g.sammel === "ja" ? "ausführen" : g.sammel === "nein" ? "verwerfen" : "stoppen")}</ZnKnopf> <ZnKnopf onClick={() => setFrage(false)}>{tt("Abbrechen")}</ZnKnopf></span>}
      </div> : null}
      {breit && !auf ? <button type="button" className="zn-link" data-geste="zn-ansehen" onClick={oeffnen}>{tt("Einzeln ansehen")}</button> : null}
      {viele && !breit && !frage ? <button type="button" className="zn-link" disabled={laeuft} data-geste={`zn-alle-${g.sammel}`} onClick={fragen}>{tt(ALLE[g.sammel])}</button> : null}
      {auf ? zeig === undefined ? <Laedt /> : zeig === null ? <Hinweis role="alert">{tt("Diese Aufträge ließen sich nicht lesen. Bitte noch einmal öffnen.")}</Hinweis> : <>
        <ul className="zn-reihen">{zeig.map((a, i) => <Reihe key={a.id} data-auftrag={a.id} was={`${tt("Auftrag")} ${i + 1}`} unter={inhalt(a)}
          knopf={EINER[a.status] ? <span>{a.status === "wartet_ja" ? <ZnKnopf disabled={laeuft} data-geste="zn-ja" onClick={() => einer("ja", a)}>{tt("Ja, ausführen")}</ZnKnopf> : null} <ZnKnopf disabled={laeuft} data-geste="zn-nein" onClick={() => einer("nein", a)}>{tt(EINER[a.status])}</ZnKnopf></span> : null} />)}</ul>
        {zeig.length < g.anzahl ? <Hinweis>{zeig.length} {tt("von")} {g.anzahl} {tt("gelesen, die neuesten zuerst.")}</Hinweis> : null}
        <button type="button" className="zn-link" onClick={() => { setAuf(false); setListe(undefined); }}>{tt("Schließen")}</button></> : null}
    </li>
  );
}
export default function Auftraege({ vorschlaege, ...p }) {
  const zeile = (g) => <Gruppe key={g.id} g={g} mindestens={vorschlaege.mindestens} {...p} />, mein = vorschlaege.gruppen.filter((g) => g.meins), andere = vorschlaege.gruppen.filter((g) => !g.meins);
  return <>
    {mein.length ? <ul className="zn-liste">{mein.map(zeile)}</ul> : <Hinweis>{tt(andere.length ? "Für dich ist kein Vorschlag offen." : "Kein Vorschlag offen.")}</Hinweis>}
    {andere.length ? <details className="zn-mehr" data-anker="zn.vorschlaege.andere"><summary>{tt("Bei anderen im Büro")}: {andere.reduce((n, g) => n + g.anzahl, 0)}</summary><ul className="zn-liste">{andere.map(zeile)}</ul></details> : null}
  </>;
}
