// ZWILLING NEU · Z1 — les ordres du Zwilling, groupés par sujet : un geste pour tout le groupe (toujours confirmé), et chaque ordre un clic plus loin.
// Rien n'est lu ni écrit ici : `laden(gruppe)` rend les ordres d'un groupe, `alle(gruppe, art, liste, weiter)` fait le geste commun, `einer(art, auftrag)` un seul.
import { useState } from "react";
import { tt } from "../../../i18n.js";
import { ZnKnopf } from "../kern/Karten.jsx";
import { uhrzeitBerlin } from "../../zwillingRegler/vernetzung/auftragText.js";
import { berlinJetzt, deTag } from "../kern/zeit.js";
import { darfEntscheiden, inhaltVon, zahl } from "./auftraege.js";
import { zusatzGeste } from "../../../lib/vernetzung/pflege1223.js";
import { Antwort, hier, Hinweis, Laedt, mitAntwort, Reihe, wo } from "./Reihe.jsx";

// un nombre a toujours son mot et son état : [un, plusieurs]
const STAND = { einspruch_frist: ["Auftrag, läuft von selbst", "Aufträge, laufen von selbst"], wartet_ja: ["Auftrag wartet auf ein Ja", "Aufträge warten auf ein Ja"], vorschlag: ["Vorschlag, noch offen", "Vorschläge, noch offen"], faellig: ["Auftrag, wird gleich ausgeführt", "Aufträge, werden gleich ausgeführt"], fehler: ["Auftrag, nicht gelungen", "Aufträge, nicht gelungen"] };
// un Bereich arrêté retient ce qui partirait seul ; Stopp pas lu : on ne promet pas « gleich »
const HALT = ["Auftrag, angehalten, bis der Bereich wieder startet", "Aufträge, angehalten, bis der Bereich wieder startet"];
const standWort = (g) => { const i = g.anzahl === 1 ? 0 : 1; return g.angehalten > 0 && g.angehalten >= g.anzahl ? tt(HALT[i]) : g.angehalten > 0 ? `${tt(STAND[g.status][i])}, ${tt("davon")} ${g.angehalten} ${tt("angehalten, bis der Bereich wieder startet")}` : g.angehalten === null ? `${tt(g.status === "faellig" ? ["Auftrag, bereit", "Aufträge, bereit"][i] : STAND[g.status][i])}. ${tt("Nicht gelesen, ob der Bereich gestoppt ist")}` : tt(STAND[g.status][i]); };
const WORT = { vorschlag: ["Vorschlag", "Vorschläge"] }, wortVon = (g, n) => zahl(n, ...(WORT[g.status] || ["Auftrag", "Aufträge"]));
const ALLE = { ja: "Alle ausführen", nein: "Alle verwerfen", stopp: "Alle stoppen" };
const FRAGE = { ja: "Alle auf einmal ausführen? Jeder lässt sich danach einzeln rückgängig machen.", nein: "Alle verwerfen? Das gilt für das ganze Büro und lässt sich nicht zurückholen.", stopp: "Alle stoppen? Der Zwilling führt sie dann nicht aus. Das gilt für das ganze Büro." };
const EINER = { einspruch_frist: "Einspruch", wartet_ja: "Nein", vorschlag: "Verwerfen" };

function Gruppe({ g, platz, meldung, mindestens, laeuft, laden, alle, einer, onZiel }) {
  const [auf, setAuf] = useState(false), [frage, setFrage] = useState(false), [liste, setListe] = useState(undefined), [fertig, setFertig] = useState(0);
  const zeig = g.auftraege || (Array.isArray(liste) && g.ids.length ? liste.filter((a) => g.ids.includes(a.id)) : liste);   // un ordre réglé quitte la liste ouverte ; undefined : pas encore lu ; null : nicht gelesen
  const oeffnen = async () => { setAuf(true); if (!g.auftraege && !Array.isArray(liste)) { setListe(undefined); setListe(await laden(g)); } };
  // clé zwilling:ja_nur_zustaendige_1223 : un groupe mêlé (« teils ») se lit d'abord, et le geste commun ne prend que les ordres que cette personne décide
  const erstLesen = g.sammel === "ja" || g.darf === "teils", meine = Array.isArray(zeig) ? zeig.filter(darfEntscheiden) : [], fremd = Array.isArray(zeig) ? zeig.length - meine.length : 0;
  // un Ja vaut pour ce que la personne a sous les yeux : seulement les ordres lus. Verwerfen et Stoppen n'écrivent rien au métier : tous les numéros du groupe.
  const ziel = erstLesen ? meine : g.ids.map((id) => ({ id, status: g.status })), warte = erstLesen && zeig === undefined;
  const los = async () => { setFertig(0); await alle(g, ziel, setFertig, platz); setFrage(false); setListe(undefined); setAuf(false); };
  // le grand bouton : exécuter ce qui attend un Ja ; rejeter ou arrêter en bloc ne se propose qu'en petit, après « Ansehen »
  const viele = !!g.sammel && g.anzahl > 1 && g.darf !== false && !(fremd && !meine.length), breit = viele && g.sammel === "ja", fragen = () => { setFrage(true); if (erstLesen) oeffnen(); };
  // la réponse : sous la ligne de l'ordre touché si la liste est ouverte, sinon sous le groupe
  const eigen = hier(meldung, platz.liste) && meldung.wo.id === g.id, inReihe = eigen && !!meldung.wo.reihe && auf && Array.isArray(zeig);
  const reihe = (a, i) => { const hin = { ...platz, reihe: wo(g.id, a.id, i) }, inhalt = a.worauf || inhaltVon(a.entwurf), mehr = zusatzGeste(a), seit = a.erstellt_am ? `${tt("vorgeschlagen am")} ${deTag(berlinJetzt(Date.parse(a.erstellt_am)).tag)}` : "";
    return <Reihe key={a.id} data-auftrag={a.id} was={inhalt || `${tt("Auftrag")} ${i + 1}`} unter={[inhalt ? "" : tt("Der Zwilling hat dazu nichts weiter notiert"), a.status === "fehler" && a.ergebnis && a.ergebnis.text ? tt(a.ergebnis.text) : "", seit, !darfEntscheiden(a) && g.darf !== false && a.entscheidet ? tt(a.entscheidet) : ""].filter(Boolean).join(" · ")}
      knopf={(EINER[a.status] || mehr) && darfEntscheiden(a) ? <span className="zn-paar">{mehr === "stammdaten" ? <ZnKnopf data-geste="zn-stammdaten" onClick={() => onZiel({ pfad: "/stamm" }, a, hin)}>{tt("Stammdaten öffnen")}</ZnKnopf> : mehr ? <ZnKnopf disabled={laeuft} data-geste={mehr === "fehler" ? "zn-noch-einmal" : "zn-ja"} onClick={() => einer(mehr === "fehler" ? "noch_einmal" : "vorschlag_ja", a, hin)}>{tt(mehr === "fehler" ? "Noch einmal" : "Ja, ausführen")}</ZnKnopf> : null}{a.status === "wartet_ja" ? <ZnKnopf disabled={laeuft} data-geste="zn-ja" onClick={() => einer("ja", a, hin)}>{tt("Ja, ausführen")}</ZnKnopf> : null}<ZnKnopf disabled={laeuft} data-geste="zn-nein" onClick={() => einer(mehr === "fehler" ? "verwerfen" : "nein", a, hin)}>{tt(EINER[a.status] || "Verwerfen")}</ZnKnopf></span> : null} />; };
  return (
    <li className="zn-ordnung" data-gruppe={g.id}>
      <div className="zn-gruppe">
        <b>{mindestens ? <small>{tt("mindestens")} </small> : null}{g.anzahl}</b>
        <span>{tt(g.thema)}<small>{standWort(g)}{g.bis && !(g.angehalten >= g.anzahl) ? `, ${tt("ab")} ${uhrzeitBerlin(g.bis)} ${tt("Uhr")}` : ""}</small></span>
        {breit ? <ZnKnopf disabled={laeuft} data-geste={`zn-alle-${g.sammel}`} onClick={fragen}>{tt(ALLE[g.sammel])}</ZnKnopf> : <ZnKnopf data-geste="zn-ansehen" onClick={oeffnen}>{tt("Ansehen")}</ZnKnopf>}
      </div>
      {g.darf === false ? <Hinweis data-entscheidet="">{tt(g.entscheidet)}</Hinweis> : null}
      {frage ? <div className="zn-frage" role="group" aria-label={tt(ALLE[g.sammel])}>
        <p>{tt(FRAGE[g.sammel])}{!warte && fremd ? ` ${tt("Davon entscheidest du")} ${wortVon(g, meine.length)}. ${tt("Die anderen bleiben, wie sie sind.")}` : !warte && ziel.length < g.anzahl ? ` ${tt("Es sind mehr, als auf einmal gehen; dieser Schritt nimmt")} ${wortVon(g, ziel.length)}.` : ""}</p>
        {laeuft ? <Hinweis role="status">{fertig} {tt("von")} {wortVon(g, ziel.length)} {tt("erledigt")}</Hinweis> : <span><ZnKnopf haupt disabled={warte || !ziel.length} data-geste="zn-alle-ja-wirklich" onClick={los}>{tt("Ja")}, {wortVon(g, ziel.length || g.anzahl)} {tt(g.sammel === "ja" ? "ausführen" : g.sammel === "nein" ? "verwerfen" : "stoppen")}</ZnKnopf> <ZnKnopf onClick={() => setFrage(false)}>{tt("Abbrechen")}</ZnKnopf></span>}
      </div> : null}
      {eigen && !inReihe ? <Antwort meldung={meldung} /> : null}
      {breit && !auf ? <button type="button" className="zn-link" data-geste="zn-ansehen" onClick={oeffnen}>{tt("Einzeln ansehen")}</button> : null}
      {viele && !breit && !frage ? <button type="button" className="zn-link" disabled={laeuft} data-geste={`zn-alle-${g.sammel}`} onClick={fragen}>{tt(ALLE[g.sammel])}</button> : null}
      {auf ? zeig === undefined ? <Laedt /> : zeig === null ? <Hinweis role="alert">{tt("Diese Aufträge ließen sich nicht lesen. Bitte noch einmal öffnen.")}</Hinweis> : <>
        <ul className="zn-reihen">{mitAntwort(g.id, zeig, reihe, inReihe ? { ...meldung, wo: meldung.wo.reihe } : null)}</ul>
        {zeig.length < g.anzahl ? <Hinweis>{zeig.length} {tt("von")} {wortVon(g, g.anzahl)} {tt("gelesen, die neuesten zuerst.")}</Hinweis> : null}
        <button type="button" className="zn-link" onClick={() => { setAuf(false); setListe(undefined); }}>{tt("Schließen")}</button></> : null}
    </li>
  );
}
export default function Auftraege({ vorschlaege, ...p }) {
  const { meldung } = p, zeilen = (name, l) => mitAntwort(name, l, (g, i) => <Gruppe key={g.id} g={g} platz={wo(name, g.id, i)} mindestens={vorschlaege.mindestens} {...p} />, meldung, { selbst: true }), mein = vorschlaege.gruppen.filter((g) => g.meins), andere = vorschlaege.gruppen.filter((g) => !g.meins);
  return <>
    {mein.length || hier(meldung, "mein") ? <ul className="zn-liste">{zeilen("mein", mein)}</ul> : null}
    {mein.length ? null : <Hinweis>{tt(andere.length ? "Für dich ist kein Vorschlag offen." : "Kein Vorschlag offen.")}</Hinweis>}
    {andere.length ? <details className="zn-mehr" data-anker="zn.vorschlaege.andere"><summary>{tt("Noch offen bei anderen im Büro")}: {zahl(andere.reduce((n, g) => n + g.anzahl, 0), "Auftrag", "Aufträge")}</summary><ul className="zn-liste">{zeilen("andere", andere)}</ul></details> : hier(meldung, "andere") ? <Antwort meldung={meldung} /> : null}
  </>;
}
