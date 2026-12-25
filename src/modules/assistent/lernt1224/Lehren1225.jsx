// « Was hast du gemeint? » (ZWILLING-SMART-4, 25.12.2026 ; clé josan:wily_trainieren_1225) — dieselbe Tafel unter einer Antwort und im Schirm « Wily trainieren ».
//  Die fünf nächsten zuerst, sonst suchen, sonst die Antwort selbst schreiben. Jede Wahl wird zuerst ausprobiert : man sieht, was Wily danach tut. Gespeichert wird nur der Satz ohne Namen.
import "./lernt.css";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { tt } from "../../../i18n.js";
import { musterVon, merkbar, istGesundheit } from "../../../lib/assistent/wilyLernt1224.js";
import { lerntLehren, lerntZurueck } from "./speicher.js"; import { GRUND } from "./lernWorte1225.js";

const laden = async () => { const Z = await import("./ziele1225.js"), leser = await import("../../../lib/assistent/trainiert/leser1225.js").catch(() => null); return { Z, leser }; };
const DANACH = (p) => (!p ? "" : p.stand === "karte" ? `${tt("Dann öffnet Wily die Karte")} „${tt(p.titel)}“.` : p.stand === "antwort" ? !p.text ? tt("Dann liest Wily genau das und antwortet dir.") : `${tt("Dann antwortet Wily:")} „${p.text}“` : p.stand === "recht" ? tt("Das darf dein Profil nicht. Ein anderer Satz passt besser.") : tt("Damit kann Wily noch nichts anfangen. Wähl bitte etwas anderes."));

export default function Lehren({ satz, muster: musterFest = null, als = null, drole = null, person = "", kontext = null, welt = null, woerter = null, regelt = false, onStellen = null, sofort = true, onFertig = null, onZu, tun = laden, lehren = lerntLehren, zurueck = lerntZurueck }) {
  const id = useId(), muster = useMemo(() => musterFest || musterVon(satz, woerter).muster, [musterFest, satz, woerter]), merk = merkbar(satz || muster, muster);
  const [M, setM] = useState(null), [nah, setNah] = useState(null), [such, setSuch] = useState(""), [wahl, setWahl] = useState(null), [vor, setVor] = useState(null), [art, setArt] = useState("wahl"), [text, setText] = useState(""), [dazu, setDazu] = useState(null), [kreis, setKreis] = useState("alle"), [stand, setStand] = useState(null), [wort, setWort] = useState(""), [dann, setDann] = useState(null), lauf = useRef(0);
  useEffect(() => { let lebt = true; tun().then(async (m) => { if (!lebt) return; setM(m); const l = await m.Z.naechste(satz || muster, { drole, woerter, als, leser: m.leser }); if (lebt) setNah(l.slice(0, 5)); }).catch(() => { if (lebt) { setNah([]); setWort("Die Liste ist gerade nicht geladen. Schließ das hier und versuch es noch einmal."); } }); return () => { lebt = false; }; }, []);   // eslint-disable-line react-hooks/exhaustive-deps -- eine Tafel, ein Satz
  const treffer = M && such.trim().length > 1 ? M.Z.suchen(such, M.Z.zieleFuer(drole, person)) : null;
  const bau = (z) => { const o = { drole, woerter, jetzt: new Date() }; return satz ? M.Z.bauen(z, satz, o) : M.Z.bauenAusMuster(z, muster, o); };
  const pruefen = async (z) => { const n = (lauf.current += 1), b = bau(z); setWahl({ z, b }); setVor(b ? null : { stand: "fehlt" }); setWort(""); if (!b) return; let p; try { p = await M.Z.probe(b.satz, { drole, person, welt, kontext }); } catch { p = { stand: "nein" }; } if (lauf.current === n) setVor(p); };
  const fertig = (r, frage, was) => {
    const ok = r && r.ok; if (!ok && was === "antwort") { setStand(null); setWort(r ? GRUND[r.grund] || "Das wurde nicht gespeichert." : "Das wurde nicht gespeichert. Versuch es gleich noch einmal."); return; }
    setStand("fertig"); setWort(ok ? (r.alle ? "Gemerkt. Ab jetzt versteht Wily das bei allen." : "Gemerkt für dich. Die Geschäftsführung sieht deinen Vorschlag und entscheidet, ob es für alle gilt.") : r === undefined ? "" : `${tt("Für später nicht gemerkt.")} ${tt((r && GRUND[r.grund]) || "Versuch es gleich noch einmal.")}`);
    if (onFertig) onFertig({ ok: !!ok, alle: !!(ok && r.alle) }); if (onStellen && frage) { if (sofort) onStellen(frage); else setDann(frage); }
  };
  const merken = async () => { if (stand) return; const { z, b } = wahl; if (!merk || !b.heisst) { fertig(undefined, b.satz, "wahl"); return; } setStand("laeuft"); fertig(await lehren({ muster, heisst: b.heisst, ziel: z.id }), b.satz, "wahl"); };
  const antworten = async () => { if (stand) return; const t = text.trim(); if (/\d/u.test(t)) { setWort(GRUND.zahl); return; } if (istGesundheit(t)) { setWort(GRUND.gesundheit); return; } setStand("laeuft"); fertig(await lehren({ muster, antwort: t, heisst: dazu && dazu.b ? dazu.b.heisst : null, kreis: regelt ? kreis : "alle" }), null, "antwort"); };
  const weg = async () => { setStand("laeuft"); const ok = await zurueck(muster, regelt); setStand(ok ? "weg" : "fertig"); setWort(ok ? "Zurückgenommen. Wily liest den Satz wieder wie vorher." : "Das wurde nicht zurückgenommen."); if (ok && onFertig) onFertig({ ok: true, weg: true }); };
  const Knopf = ({ z }) => <button type="button" className="wlt-ziel" data-ziel={z.id} aria-pressed={!!wahl && wahl.z.id === z.id} onClick={() => (art === "antwort" ? (setDazu((d) => (d && d.z.id === z.id ? null : { z, b: bau(z) })), setSuch("")) : pruefen(z))}><b>{tt(z.titel)}</b><span>{tt(z.art === "frage" ? "Frage" : "Auftrag")}</span></button>;
  if (stand === "fertig" || stand === "weg") return <div className="wlt-tafel" data-anker="wily-lehren" role="status"><p>{tt(wort || "Alles klar.")}</p><div className="wlt-akt">{dann && stand === "fertig" ? <button type="button" className="btn-prim" data-anker="wily-lehren.jetzt" onClick={() => onStellen(dann)}>{tt("Jetzt so ausführen")}</button> : null}{stand === "fertig" && /^Gemerkt/u.test(wort) ? <button type="button" className="btn-ghost" data-anker="wily-lehren.zurueck" onClick={weg}>{tt("Rückgängig")}</button> : null}<button type="button" className="btn-ghost" data-anker="wily-lehren.zu" onClick={onZu}>{tt("Schließen")}</button></div></div>;
  const suche = <label className="wlt-feld" htmlFor={`${id}s`}><span>{tt(art === "antwort" ? "Dazu eine Frage zeigen, die die Zahlen von heute liest (freiwillig)" : "Oder suchen")}</span><input id={`${id}s`} className="inp" type="search" data-anker="wily-lehren.suche" value={such} maxLength={80} placeholder={tt("zum Beispiel Urlaub, Bus, Rechnung")} onChange={(e) => setSuch(e.target.value)} /></label>;
  const liste = treffer ? (treffer.length ? <div className="wlt-ziele" data-anker="wily-lehren.treffer">{treffer.map((z) => <Knopf key={z.id} z={z} />)}</div> : <p className="wlt-leise">{tt("Dazu kenne ich nichts. Schreib die Antwort selbst.")}</p>) : null;
  return (
    <div className="wlt-tafel" data-anker="wily-lehren" role="group" aria-label={tt("Was hast du gemeint?")}>
      <div className="wlt-reiter" role="tablist"><button type="button" role="tab" aria-selected={art === "wahl"} onClick={() => { setArt("wahl"); setWort(""); setSuch(""); }}>{tt("Was hast du gemeint?")}</button><button type="button" role="tab" data-anker="wily-lehren.schreiben" aria-selected={art === "antwort"} onClick={() => { setArt("antwort"); setWort(""); setSuch(""); setWahl(null); }}>{tt("So soll Wily antworten")}</button></div>
      {!merk ? <p className="wlt-leise" data-anker="wily-lehren.nur-jetzt">{tt(istGesundheit(satz || muster) ? "Etwas über die Gesundheit merkt sich Wily nicht. Deine Wahl gilt nur für dieses Mal." : "Diesen Satz kann sich Wily nicht merken. Deine Wahl gilt nur für dieses Mal.")}</p> : null}
      {art === "wahl" ? <>
        {nah === null ? <p className="wlt-leise">{tt("Wird gelesen …")}</p> : nah.length ? <div className="wlt-ziele" data-anker="wily-lehren.nah">{nah.map((z) => <Knopf key={z.id} z={z} />)}</div> : null}
        {suche}{liste}
        {wahl ? <div className="wlt-probe" data-anker="wily-lehren.probe" role="status">
          <p>{vor === null ? tt("Wily probiert es aus …") : vor.stand === "fehlt" ? tt("Dafür fehlt etwas in deinem Satz, zum Beispiel die Person oder der Tag. Sag den Auftrag bitte noch einmal ganz.") : DANACH(vor)}</p>
          {vor && (vor.stand === "karte" || vor.stand === "antwort") ? <div className="wlt-akt"><button type="button" className="btn-prim" data-anker="wily-lehren.merken" disabled={stand === "laeuft"} title={stand === "laeuft" ? tt("Wird gespeichert …") : ""} onClick={merken}>{tt(stand === "laeuft" ? "Wird gespeichert …" : !merk || !wahl.b.heisst ? "Ja, das meine ich" : regelt ? "Stimmt, für alle merken" : "Stimmt, merk dir das")}</button></div> : null}
          {vor && merk && wahl.b && !wahl.b.heisst ? <p className="wlt-leise">{tt("Der Auftrag nennt etwas, das nur heute gilt. Wily macht es jetzt, merkt es sich aber nicht.")}</p> : null}
        </div> : null}
      </> : <>
        <label className="wlt-feld" htmlFor={`${id}t`}><span>{tt("Deine Antwort, so wie Wily sie geben soll")}</span><textarea id={`${id}t`} className="inp" rows={3} maxLength={400} data-anker="wily-lehren.antwort" value={text} placeholder={tt("zum Beispiel: Das macht bei uns die Verwaltung. Schreib ihr eine Aufgabe.")} onChange={(e) => { setText(e.target.value); setWort(""); }} /></label>
        <p className="wlt-leise">{tt("Ohne Zahlen und ohne Namen: beides ändert sich.")}</p>
        {dazu ? <p className="wlt-dazu" data-anker="wily-lehren.dazu">{tt("Darunter steht der Knopf")} „{tt(dazu.z.titel)}“. <button type="button" className="btn-ghost" onClick={() => setDazu(null)}>{tt("Weg damit")}</button></p> : <>{suche}{liste}</>}
        {regelt ? <fieldset className="wlt-kreis"><legend>{tt("Wer bekommt diese Antwort?")}</legend>{[["alle", "Alle, auch die Mitarbeiter-App"], ["buero", "Nur das Büro"]].map(([k, w]) => <label key={k}><input type="radio" name={`${id}k`} checked={kreis === k} onChange={() => setKreis(k)} />{tt(w)}</label>)}</fieldset> : null}
        {text.trim() ? <div className="wlt-probe" data-anker="wily-lehren.probe"><p>{tt("Dann antwortet Wily:")} „{text.trim()}“</p></div> : null}
        <div className="wlt-akt"><button type="button" className="btn-prim" data-anker="wily-lehren.antwort-merken" disabled={stand === "laeuft" || text.trim().length < 8 || !merk} title={stand === "laeuft" ? tt("Wird gespeichert …") : !merk ? tt("Diesen Satz kann sich Wily nicht merken.") : text.trim().length < 8 ? tt("Schreib zuerst die Antwort.") : ""} onClick={antworten}>{tt(stand === "laeuft" ? "Wird gespeichert …" : regelt ? "Stimmt, merken" : "Stimmt, merk dir das")}</button></div>
      </>}
      {wort ? <p className="wlt-meldung" role="alert" data-anker="wily-lehren.wort">{tt(wort)}</p> : null}
      {onZu ? <div className="wlt-akt"><button type="button" className="btn-ghost" data-anker="wily-lehren.zu" onClick={onZu}>{tt("Schließen")}</button></div> : null}
    </div>
  );
}
