// ============================================================
//  PLANSPIEL · ÜBUNG AUF DER KOPIE DIESER MINUTE — le bloc, sous « Probe auf der echten Woche » (WennSimulation1221.jsx le monte,
//  clé planspiel:uebung_minute_1222 AN seulement). « Übung starten » fige la semaine lue à cette minute : une relecture de l'app
//  ne change plus le cas. Josan pose un vrai cas, la personne répond, le calcul de l'app répond ensuite. La copie et les réponses
//  vivent en mémoire (`merk`, elles survivent aux repeintures du tiroir) et partent avec « Übung beenden ». Rien n'est écrit.
//  N'importe rien de la V2 : l'hôte donne la semaine et le moteur.
// ============================================================
import { useState } from "react";
import { ANTWORTEN, aufgabenAus, auswerten } from "../lesen/uebung1222.js";

const uhrText = (d) => { try { return new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" }).format(d).replace(",", ", um").concat(" Uhr"); } catch { return ""; } };

export function UebungMinute({ woche, personen, ausfall, heute = "", merk = {}, jetzt = () => new Date() }) {
  const [u, setU0] = useState(merk.uebung || null);   // { zeit, aufgaben, grund, nr, antworten, geloest }
  const setU = (x) => { merk.uebung = x; setU0(x); };
  const starten = () => { const w = woche; setU({ zeit: uhrText(jetzt()), ...aufgabenAus(personen(w), (k) => ausfall(w, k), { heute }), nr: 0, antworten: {}, geloest: false }); };
  if (!u) return (
    <div data-planspiel-uebung="">
      <h4 className="pl-h4">Übung</h4>
      <p className="pl-satz klein">Josan friert die Woche dieser Minute ein und stellt dir einen echten Fall. Am Plan ändert sich nichts.</p>
      <button type="button" className="pl-kn" data-uebung="start" onClick={starten}>Übung starten</button>
    </div>
  );
  const a = u.aufgaben[u.nr] || null, r = a && u.geloest ? auswerten(a, u.antworten) : null, alle = a && a.zeilen.every((_, i) => u.antworten[i]);
  return (
    <div data-planspiel-uebung="laeuft">
      <h4 className="pl-h4">Übung</h4>
      <p className="pl-satz klein" data-uebung-kopie="">{`Kopie vom ${u.zeit}. Der echte Plan bleibt, wie er ist.`}</p>
      {!a ? <p className="pl-satz" data-uebung-leer="">{u.grund}</p> : <>
        <p className="pl-satz" data-uebung-fall="">{`Fall ${u.nr + 1} von ${u.aufgaben.length}: ${a.name} fällt aus. Findet sich für jede Schicht ein Ersatz?`}</p>
        <div className="pl-liste">
          {a.zeilen.map((z, i) => { const x = r && r.zeilen[i]; return (
            <div key={i} className="pl-z pl-wenn-z" role="group" aria-label={`${z.wo} · ${z.wann}`} data-zustand={x ? (x.ok ? "bereit" : "nicht_moeglich") : undefined}>
              <span>{`${z.wo} · ${z.wann}`}</span>
              {x ? <p className="pl-wenn-w" data-uebung-loesung={x.ok ? "ok" : "falsch"}>{`${x.ok ? "Richtig" : "Anders gerechnet"} · deine Antwort: ${x.deine} · Josan: ${x.gerechnet} · ${x.warum}`}</p>
                : <div className="pl-liste">{ANTWORTEN.map(([id, t]) => <button key={id} type="button" className="pl-z" aria-pressed={u.antworten[i] === id} data-uebung-antwort={id} onClick={() => setU({ ...u, antworten: { ...u.antworten, [i]: id } })}><span>{t}</span></button>)}</div>}
            </div>); })}
        </div>
        {r ? <p className="pl-satz" role="status" data-uebung-stand="">{`${r.richtig} von ${r.von} richtig. Gerechnet wie „Jemand fällt aus“, auf deiner Kopie.`}</p>
          : <button type="button" className="pl-kn haupt" data-uebung="loesen" disabled={!alle} title={alle ? undefined : "Erst jede Zeile beantworten."} onClick={() => setU({ ...u, geloest: true })}>Mit Josan vergleichen</button>}
        {r && a.nichtGelesen.length ? <p className="pl-hinweis">{`Nicht gelesen: ${a.nichtGelesen.join(", ")}`}</p> : null}
        {r && u.nr + 1 < u.aufgaben.length ? <button type="button" className="pl-kn" data-uebung="weiter" onClick={() => setU({ ...u, nr: u.nr + 1, antworten: {}, geloest: false })}>Nächster Fall</button> : null}
      </>}
      <button type="button" className="pl-kn" data-uebung="ende" onClick={() => setU(null)}>Übung beenden</button>
    </div>
  );
}
