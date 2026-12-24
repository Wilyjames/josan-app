// ============================================================
//  C2-EINSTELLEN (23.12.2026) — « Ausgefüllte Liste einlesen » : fichier → « Das ändert sich » → un Ja par feuille → « Rückgängig ».
//  Clé `stammdaten:liste_einlesen_1223` (AUS : jamais monté). Classes existantes seulement. Le fichier ne quitte pas l'appareil : il se lit ici.
//  Props : sd, drole, mutiereStammdaten, onZiel, toast ; `tueren` (lectures et portes) et `startMappe` : bancs et scène.
// ============================================================
import { useRef, useState } from "react";
import { tt } from "../../../i18n.js";
import { frage } from "../../../lib/frage.js"; import { fehlerKlartext } from "../../../lib/fehlerKlartext.js";
import { heuteIso } from "../../../lib/dates.js";
import { logEreignis, verlaufAkteur } from "../../../lib/verlauf.js";
import { schreibRechteAktuell } from "../../../lib/roles.js";
import { listeLesen, mappeAusDatei } from "./lesen.js";
import { listePruefen } from "./pruefen.js";
import { blattSchreiben, umkehren } from "./schreiben.js";
import { darfBlatt } from "./schalter.js";
import { sprungId } from "../stammSchirm.js"; import { hinMelden } from "../StammFalten.jsx";

const TUEREN = { mappe: mappeAusDatei, portale: async (o) => (await import("./tueren.js")).portale(o) };
const CHIP = { aendern: ["blau", "ändert sich"], gleich: ["gruen", "steht schon so"], fehler: ["rot", "stimmt nicht"], hinweis: ["orange", "von Hand"] };
const still = async (fn) => { try { return await fn(); } catch { return null; } };

export default function ListeEinlesen({ sd, drole = null, mutiereStammdaten, onZiel = null, toast = () => {}, tueren = TUEREN }) {
  const [liste, setListe] = useState(null), [fehler, setFehler] = useState(null), [laeuft, setLaeuft] = useState(null), [fertig, setFertig] = useState({}), [alles, setAlles] = useState({});
  const datei = useRef(null);

  const lesen = async (d) => {
    if (!d) return; setLaeuft("lesen"); setFehler(null); setFertig({});
    try {
      const [mappe, p] = await Promise.all([tueren.mappe(d), tueren.portale({ drole, heute: heuteIso() })]);
      const blaetter = listeLesen(mappe);
      if (blaetter.every((b) => b.fehler)) throw new Error(tt("Das ist nicht die Liste „Fehlende Daten“. Bitte die Datei nehmen, die aus der App kam."));
      const [verwaltung, fuhrpark, standard, unterkunft, material, statistik, regler, baustellen] = await Promise.all([() => p.verwaltung.uebersicht(), () => p.fuhrpark.uebersicht(), () => p.standardLaden({ neu: true }), () => p.unterkunft.lesen(), () => p.material.uebersicht(), () => p.statistik.uebersicht(), () => p.regler.laden(), () => p.baustellen()].map(still));
      setListe({ name: d.name, blaetter: listePruefen(blaetter, { sd, verwaltung, fuhrpark, standard, unterkunft, material, statistik, regler, baustellen, heute: heuteIso() }) });
    } catch (e) { setListe(null); setFehler(tt(fehlerKlartext(e)) || tt("Diese Datei ist nicht lesbar.")); } finally { setLaeuft(null); if (datei.current) datei.current.value = ""; }
  };
  const ports = async () => { const p = await tueren.portale({ drole, heute: heuteIso() }); return { ...p, mutiereStammdaten, akteur: (verlaufAkteur() || {}).name || null, drole, schreibRechte: schreibRechteAktuell(), logEreignis: (x) => { Promise.resolve(logEreignis(x)).catch(() => {}); } }; };
  const spurBlatt = (p, b, n, zurueck) => { const z = { domaene: "stammdaten", ref: b.id, nachher: `${b.name}: ${n}`, details: { blatt: b.name, anzahl: n } }; if (zurueck) p.logEreignis({ ...z, aktion: "liste_zurueckgenommen" }); else p.logEreignis({ ...z, aktion: "liste_eingelesen" }); };
  const uebernehmen = async (b, taten) => {
    if (!(await frage({ titel: `${tt(b.name)}: ${tt("jetzt übernehmen?")}`, text: taten.length === 1 ? tt("Ein Wert wird geändert.") : `${taten.length} ${tt("Werte werden geändert.")}`, details: tt("Du kannst es danach zurücknehmen."), gefahr: false, okLabel: tt("Ja, übernehmen") }))) return;
    setLaeuft(b.id);
    try { const p = await ports(), r = await blattSchreiben(taten, p), n = r.filter((x) => x.ok).length; if (n) spurBlatt(p, b, n, false); setFertig((f) => ({ ...f, [b.id]: { taten, r } }));
      toast(`${n} ${tt("von")} ${taten.length} ${tt("Werten übernommen")}.`, n === taten.length ? "ok" : "warn"); } finally { setLaeuft(null); }
  };
  const zurueck = async (b) => {
    const f = fertig[b.id], um = umkehren(f.taten, f.r); setLaeuft(b.id);
    try { const p = await ports(), r = await blattSchreiben(um, p, { zurueck: true }), n = r.filter((x) => x.ok).length; if (n) spurBlatt(p, b, n, true);
      const nicht = new Map(r.filter((x) => !x.ok).map((x) => [x.id, x.grund]));
      setFertig((q) => ({ ...q, [b.id]: { ...f, zurueck: true, r: f.r.map((x) => (nicht.has(x.id) ? { ...x, grund: nicht.get(x.id) } : { ...x, ok: false, grund: x.ok ? tt("Zurückgenommen.") : x.grund })) } }));
      toast(`${n} ${tt("von")} ${um.length} ${tt("Werten zurückgenommen")}.`, n === um.length ? "ok" : "warn"); } finally { setLaeuft(null); }
  };

  const oeffnen = (z) => {
    if (z.art !== "adressen") { onZiel({ view: "stamm", name: z.name, id: z.id }); return; }
    const el = document.getElementById(sprungId("adressen")); hinMelden(el); if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  const zeile = (a, erg) => {
    const [farbe, wort] = erg ? (erg.ok ? ["gruen", "übernommen"] : ["orange", "nicht übernommen"]) : CHIP[a.stand];
    return (
      <li key={a.id} className="kf-item" data-anker="stammdaten.liste.zeile" data-id={a.id} data-stand={erg ? (erg.ok ? "ok" : "nein") : a.stand}>
        <div className="kf-item-h"><b className="kf-item-t">{a.wer || `${tt("Zeile")} ${a.nr}`}</b><span className={`kf-chip ${farbe}`}>{tt(wort)}</span></div>
        <div>{tt(a.feld)}{a.alt || a.neu ? <>: {a.alt && a.stand !== "gleich" ? <><span className="muted">{a.alt}</span> <span aria-label={tt("wird zu")}>→</span> </> : null}<b>{a.neu || a.alt}</b></> : null}</div>
        {(erg ? erg.grund : a.satz) ? <div className="fns">{tt(erg ? erg.grund : a.satz)}</div> : null}
        {a.bemerkung ? <div className="fns">{tt("Bemerkung aus der Liste")}: {a.bemerkung}</div> : null}
        <div className="fns">{tt("Zeile")} {a.nr}{a.ziel && (onZiel || a.ziel.art === "adressen") ? <> <button type="button" className="linkbtn" onClick={() => oeffnen(a.ziel)}>{tt(a.ziel.art === "austritt" ? "Mitarbeiter öffnen" : a.ziel.art === "adressen" ? "Adressen öffnen" : "Mitarbeiter öffnen")}</button></> : null}</div>
      </li>);
  };
  const blatt = (b) => {
    if (b.fehler) return <section key={b.id} className="stk" data-anker="stammdaten.liste.blatt" data-blatt={b.id}><h4>{tt(b.name)}</h4><div className="hint" role="note">{tt(b.fehler)}</div></section>;
    const n = (s) => b.aenderungen.filter((x) => x.stand === s).length, taten = b.aenderungen.filter((x) => x.tat), f = fertig[b.id], darf = darfBlatt(b.id, drole), erg = new Map(f ? f.r.map((x) => [x.id, x]) : []);
    const da = b.aenderungen.filter((x) => x.stand !== "gleich"), zeigen = alles[b.id] ? b.aenderungen : da.slice(0, 20);
    return (
      <section key={b.id} className="stk" data-anker="stammdaten.liste.blatt" data-blatt={b.id}>
        <h4>{tt(b.name)}</h4>
        <div className="hint">{b.aenderungen.length ? [[n("aendern"), "ändern sich", "ändert sich"], [n("fehler"), "stimmen nicht", "stimmt nicht"], [n("hinweis"), "bitte von Hand", "bitte von Hand"], [n("gleich"), "stehen schon so", "steht schon so"]].filter((x) => x[0]).map((x) => `${x[0]} ${tt(x[0] === 1 ? x[2] : x[1])}`).join(" · ") : tt("Hier wurde nichts ausgefüllt.")}</div>
        {zeigen.length ? <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: "0.6rem" }}>{zeigen.map((a) => zeile(a, erg.get(a.id)))}</ul> : null}
        {b.aenderungen.length > zeigen.length ? <button type="button" className="btn-ghost sm" onClick={() => setAlles((x) => ({ ...x, [b.id]: true }))}>{tt("Alle zeigen")} ({b.aenderungen.length})</button> : null}
        <div className="rowbtns">
          {taten.length && !f && darf ? <button type="button" className="btn-prim" disabled={!!laeuft} data-anker="stammdaten.liste.ja" onClick={() => uebernehmen(b, taten)}>{laeuft === b.id ? tt("Wird gespeichert …") : `${tt("Ja, übernehmen")} (${taten.length})`}</button> : null}
          {f && !f.zurueck && f.r.some((x) => x.ok) ? <button type="button" className="btn-ghost" disabled={!!laeuft} data-anker="stammdaten.liste.zurueck" onClick={() => zurueck(b)}>{tt("Rückgängig")}</button> : null}
          {taten.length && !darf ? <span className="fns">{tt(b.id === "mitarbeiter" ? "Das übernimmt die Verwaltung, die Geschäftsführung oder der Administrator." : b.id === "fahrzeuge" ? "Das übernimmt der Fuhrpark, die Geschäftsführung oder der Administrator." : "Das übernimmt die Geschäftsführung oder der Administrator.")}</span> : null}
        </div>
      </section>);
  };

  return (
    <div className="stk" data-anker="stammdaten.liste_einlesen">
      <div className="rowbtns">
        <input ref={datei} type="file" accept=".xlsx" hidden data-anker="stammdaten.liste.datei" onChange={(e) => lesen(e.target.files && e.target.files[0])} />
        <button type="button" className={liste ? "btn-ghost" : "btn-prim"} disabled={!!laeuft} onClick={() => datei.current && datei.current.click()}>{laeuft === "lesen" ? tt("Wird gelesen …") : tt(liste ? "Andere Datei wählen" : "Datei wählen")}</button>
        {liste ? <span className="fns">{liste.name}</span> : null}
      </div>
      {fehler ? <div className="hint" role="alert">{tt(fehler)}</div> : null}
      {liste ? <><h3>{tt("Das ändert sich")}</h3>{liste.blaetter.map(blatt)}</> : <div className="hint">{tt("Erst siehst du, was sich ändert. Geschrieben wird erst nach deinem Ja, Blatt für Blatt.")}</div>}
    </div>
  );
}
