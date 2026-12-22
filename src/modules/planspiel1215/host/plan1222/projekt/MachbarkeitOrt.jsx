// ============================================================
//  PLANSPIEL · MachbarkeitOrt.jsx (C2-KONZEPT-RECHTE, AU-6.2 et AU-6.22, 22.12.2026) — bâtiment « Einsatzleiter » : les justificatifs de
//  faisabilité remis à la Disposition, avec EXACTEMENT les lignes de leur auteur (le même enregistrement, le même affichage).
//  Lecture : les Mitteilungen de ce profil (notificationsRepository.list ; le serveur ne rend que les siennes). Aucun calcul à l'ouverture ;
//  « Mit dem heutigen Plan prüfen » rejoue la même demande.
//  AU-8.3 : devenir un vrai projet est un geste à part — la demande est d'abord rejouée ; si le résultat a changé, il est montré et il faut
//  un nouvel accord ; puis le formulaire de Projekte (rien n'existe avant « Anlegen »). Un refus garde sa raison et n'exécute rien. Clé planspiel:wenn_neues_projekt_1222.
// ============================================================
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { appStand, appStandAbonnieren, appStandVersion } from "../../../../v2/anschluss/appStand.js";
import { aktuellerLeser } from "../../../../v2/anschluss/sicht.js";
import { gesamtImHintergrund, laufWorkerAn } from "../../../../v2/anschluss/laufHintergrund.js";
import { gesamtPruefen } from "../../../../v2/szenario/gesamt.js";
import { verlaufAkteur } from "../../../../../lib/akteurKarte.js";
import { basisLesen, uhrText, NG } from "../../wennEinsModell1222.js";
import { blaetterAus, planKennung, nachpruefen, blattText } from "./nachweisBlatt1222.js";
import { nachweisAblehnen, probeAusAuftrag } from "./auftragNachweis1222.js";
import { neuesProjektOeffnen, darfProjektAnlegen } from "./neuesProjekt1222.js";
import NachweisBlatt from "./NachweisBlatt.jsx";

const imHintergrund = (welt) => (laufWorkerAn() ? gesamtImHintergrund(welt) : new Promise((ok) => setTimeout(ok, 0)).then(() => gesamtPruefen(welt)));
const lesen = async () => { const drole = (verlaufAkteur() || {}).drole; if (!drole) return []; return (await import("../../../../notifications/repository.js")).notificationsRepository.list({ art: "dispo", drole }); };
const CSS = `
.ps1215 .mb-ort{display:grid;gap:.75rem;min-width:0;margin:.75rem 0 0;padding:.75rem;border:1px solid var(--linie,currentColor);border-radius:1rem;background:var(--flaeche);color:var(--tx-body,inherit);font-size:var(--fs-md,.8125rem);line-height:1.45}
.ps1215 .mb-ort h2{margin:0;color:var(--tinte);font-size:var(--fs-lg,.9375rem)}.ps1215 .mb-ort p{margin:0}
.ps1215 .mb-ort>ul{display:grid;gap:.75rem;margin:0;padding:0;list-style:none}.ps1215 .mb-ort>ul>li{display:grid;gap:.5rem;padding:.75rem 0 0;border-top:1px solid var(--linie,currentColor)}
.ps1215 .mb-ort h3{margin:0;color:var(--tinte);font-size:var(--fs-md,.8125rem);overflow-wrap:anywhere}
.ps1215 .mb-ort button{justify-self:start;min-height:2.75rem;padding:.5rem 1rem;border:1px solid var(--linie,currentColor);border-radius:.625rem;background:var(--flaeche-hoch);color:var(--tinte);font:inherit;cursor:pointer}
.ps1215 .mb-ort button:focus-visible{outline:.125rem solid var(--akzent);outline-offset:.125rem}.ps1215 .mb-ort button:disabled{opacity:.5;cursor:default}
.ps1215 .mb-ort form{display:grid;gap:.5rem}.ps1215 .mb-ort label{display:grid;gap:.25rem;color:var(--tinte)}
.ps1215 .mb-ort input{width:100%;min-height:2.75rem;box-sizing:border-box;padding:.5rem .75rem;border:1px solid var(--linie,currentColor);border-radius:.625rem;background:var(--flaeche-hoch);color:var(--tinte);font:inherit}
`;

const ablehnenEcht = (x, grund) => nachweisAblehnen({ wer: { art: "dispo", drole: (verlaufAkteur() || {}).drole }, m: x.m, n: x.n, grund });

function Ein({ x, b, rechnen, jetztMin, ablehnen, projekt, darf, neuLaden }) {
  const n = x.n;
  const [offen, setOffen] = useState(false), [laeuft, setLaeuft] = useState(null), [neu, setNeu] = useState(undefined), [grund, setGrund] = useState(null), [meldung, setMeldung] = useState(null);
  const gelesen = b && b.gelesen && b.von === n.woche, gleich = gelesen && planKennung(b) === n.kennung, vorbei = jetztMin >= n.beginn, offenNoch = gelesen && !vorbei && !x.nein;
  const pruefen = async (was) => { setLaeuft(was); setMeldung(null); const r = await nachpruefen(b, n, rechnen, { um: jetztMin }).catch(() => null); setNeu(r); setLaeuft(null); return r; };
  const oeffnen = () => setMeldung(projekt(probeAusAuftrag(n.auftrag)).grund);
  const vorbereiten = async () => { if (neu && !neu.gleich) { oeffnen(); return; } const r = await pruefen("projekt"); if (r && r.gleich) oeffnen(); };   // jugé au moment de l'accord
  const nein = async () => { setLaeuft("nein"); const r = await ablehnen(x, grund); setLaeuft(null); setMeldung(r.grund); if (r.ok) { setGrund(null); neuLaden(); } };
  return (
    <li data-machbarkeit={n.kennung} data-plan-gleich={gelesen ? String(gleich) : ""}>
      <h3>{gelesen ? blattText(b, n).titel : `Neuer Auftrag, geprüft am ${uhrText(n.um)}`}</h3>
      {x.nein ? <p role="status" data-machbarkeit-nein="">{`Abgelehnt. Grund: ${x.nein}`}</p>
        : <p role="status">{vorbei ? "Abgelaufen: Der Beginn ist vorbei." : !gelesen ? `Woche des Nachweises: ${NG}.` : gleich ? `Gilt noch: Der Plan ist seit ${uhrText(n.um)} unverändert.` : `Der Plan hat sich seit ${uhrText(n.um)} geändert. Bitte neu prüfen.`}</p>}
      {gelesen ? <button type="button" aria-expanded={offen} onClick={() => setOffen(!offen)}>{offen ? "Nachweis schließen" : "Ganzen Nachweis zeigen"}</button> : null}
      {gelesen && offen ? <NachweisBlatt b={b} n={n} /> : null}
      {offenNoch ? <button type="button" data-machbarkeit-pruefen="" disabled={!!laeuft} onClick={() => pruefen("pruefen")}>{laeuft === "pruefen" ? "Wird gerechnet …" : "Mit dem heutigen Plan prüfen"}</button> : null}
      {neu === null ? <p role="alert">Diese Anfrage lässt sich mit dem heutigen Plan nicht mehr rechnen.</p> : neu ? <>
        <p role="status" data-machbarkeit-neu={String(neu.gleich)}>{neu.gleich ? `Neu geprüft: Das Ergebnis ist dasselbe.${neu.ungelesen && neu.ungelesen.length ? ` Dein Profil liest nicht: ${neu.ungelesen.join(", ")}.` : ""}` : `Neu geprüft: Das Ergebnis ist anders${neu.anders ? ` (${neu.anders} ${neu.anders === 1 ? "Zeile" : "Zeilen"})` : ""}. So sieht es heute aus:`}</p>
        {neu.gleich ? null : <NachweisBlatt b={b} n={neu.neu} />}</> : null}
      {offenNoch && darf ? <button type="button" data-machbarkeit-projekt="" disabled={!!laeuft} onClick={vorbereiten}>{laeuft === "projekt" ? "Wird geprüft …" : neu && !neu.gleich ? "Mit dem neuen Ergebnis als Projekt vorbereiten" : "Als neues Projekt vorbereiten"}</button> : null}
      {offenNoch && grund === null ? <button type="button" data-machbarkeit-ablehnen="" onClick={() => setGrund("")}>Ablehnen</button> : null}
      {offenNoch && grund !== null ? <form onSubmit={(e) => { e.preventDefault(); nein(); }}>
        <label>Grund der Ablehnung<input type="text" maxLength={200} value={grund} onChange={(e) => setGrund(e.target.value)} /></label>
        <button type="submit" disabled={!!laeuft || !grund.trim()}>{laeuft === "nein" ? "Wird gespeichert …" : "Ablehnen und Grund senden"}</button>
        <button type="button" onClick={() => setGrund(null)}>Abbrechen</button></form> : null}
      {meldung ? <p role="alert">{meldung}</p> : null}
    </li>);
}

export function MachbarkeitOrt({ heute = undefined, profil = null, stand = undefined, leser = undefined, laden = lesen, rechnen = imHintergrund, start = null, jetztMin = null, projekt = neuesProjektOeffnen, darf = darfProjektAnlegen(), ablehnen = ablehnenEcht }) {
  useSyncExternalStore(appStandAbonnieren, appStandVersion, appStandVersion);
  const [liste, setListe] = useState(start), [fehler, setFehler] = useState(false), [uhr] = useState(() => jetztMin ?? Math.floor(Date.now() / 60000));
  const [runde, setRunde] = useState(0);
  useEffect(() => { if (start) return undefined; let weg = false; laden().then((l) => { if (!weg) setListe(blaetterAus(l)); }, () => { if (!weg) setFehler(true); }); return () => { weg = true; }; }, [runde]);   // eslint-disable-line react-hooks/exhaustive-deps
  const st = stand === undefined ? appStand() : stand, L = leser === undefined ? aktuellerLeser() : leser, tag = heute || new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Berlin" }).format(new Date());
  const lage = (n) => `${n.woche}|${!!n.teilbar}|${!!n.netto}`;   // la même semaine, comptée comme l'auteur l'a comptée
  const wochen = useMemo(() => new Map([...new Map((liste || []).map((x) => [lage(x.n), x.n]))].map(([k, n]) => [k, basisLesen(st, { heute: tag, jetzt: uhr, profil, montag: n.woche, leser: L, teilbar: !!n.teilbar, netto: !!n.netto })])), [liste, st, L, tag, profil, uhr]);
  return (
    <section className="mb-ort" data-planspiel-machbarkeit="" aria-label="Machbarkeit neuer Aufträge">
      <style>{CSS}</style>
      <h2>Machbarkeit neuer Aufträge</h2>
      {fehler ? <p role="alert">{`Mitteilungen: ${NG}.`}</p> : !liste ? <p role="status">Lädt …</p> : !liste.length ? <p>Kein Nachweis abgegeben. Unter „Wenn?“ › „Neuer Auftrag“ gibt „An die Disposition geben“ einen Nachweis hierher.</p>
        : <ul>{liste.map((x) => <Ein key={`${x.m}|${x.n.um}`} x={x} b={wochen.get(lage(x.n))} rechnen={rechnen} jetztMin={uhr} projekt={projekt} darf={darf} ablehnen={ablehnen} neuLaden={() => setRunde((k) => k + 1)} />)}</ul>}
    </section>
  );
}
