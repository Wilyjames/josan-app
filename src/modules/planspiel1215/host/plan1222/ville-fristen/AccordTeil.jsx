// VILLE-FRISTEN — sous un pas de « Übernehmen » : ce qui a changé (vorher → jetzt), le nouveau Ja pour ce pas, et une autre solution s'il est pris.
import { useEffect, useState } from "react";
import { Knopf, Gesten } from "../design/Bauteile.jsx";
import { alternativen, hatAlternative } from "./alternative.js";
import { stilSetzen } from "./stil.js";

function Andere({ s, porten, laeuft, ersetzen }) {
  const [l, setL] = useState(undefined);
  const suchen = () => { setL("laeuft"); alternativen(s, porten).then((x) => setL(x), (e) => { console.warn("[ville-fristen] Alternative:", e && e.message); setL(null); }); };
  if (l === undefined) return <Gesten><Knopf gesperrt={laeuft ? "Läuft gerade" : ""} onClick={suchen}>Andere Lösung suchen</Knopf></Gesten>;
  return <div role="status" className="vf-andere">{l === "laeuft" ? <p>Wird gesucht …</p> : l === null ? <p>Andere Lösungen: nicht gelesen.</p> : !l.length ? <p>Gerade gibt es keine andere Lösung.</p>
    : <><p>Stattdessen möglich. Reserviert ist noch nichts:</p><Gesten>{l.map((o) => <Knopf key={o.name + o.neben} gesperrt={laeuft ? "Läuft gerade" : ""} onClick={() => ersetzen(s.id, o.werte)}>{o.name}{o.neben ? ` · ${o.neben}` : ""}</Knopf>)}</Gesten></>}</div>;
}

export default function AccordTeil({ s, weg = false, accord, vorher, laeuft, porten }) {
  useEffect(() => { stilSetzen(); }, []);
  if (weg) return null;   // laissé de côté : aucun Ja ne vaut pour ce pas
  const ae = s.aenderungen || [], ja = accord.ja.includes(s.id), wartet = vorher && accord.wartet.get(s.id), neu = s.accord === "neu";
  const pris = vorher && hatAlternative(s.art) && !(s.lage && (s.lage.zweites || s.lage.schein)) && (s.stand === "gesperrt" || (neu && ae.some((x) => x.zeile === "bestand")));
  if (!ae.length && !wartet && !pris && !(vorher && accord.runde && s.stand === "bereit" && !neu)) return null;
  return (
    <div className="vf-accord" data-vf-accord={neu ? "neu" : "gilt"}>
      {ae.length ? <ul aria-label="Was sich geändert hat">{ae.map((x) => <li key={x.feld}><span>{x.name}: </span>{x.alt ? <><s>{x.alt}</s> <span aria-hidden="true">→</span><span className="vf-nur-ton"> jetzt </span> </> : null}<strong>{x.neu}</strong></li>)}</ul> : null}
      {ae.length && !neu ? <p>Nur die Bezeichnung ist neu. Dein Ja gilt weiter.</p> : null}
      {vorher && accord.runde && !ae.length && s.stand === "bereit" && !neu ? <p>Nichts geändert. Dein Ja gilt weiter.</p> : null}
      {wartet ? <p>Wartet auf « {wartet} ».</p> : null}
      {vorher && neu && s.stand === "bereit" ? <Gesten><Knopf aria-pressed={ja} gesperrt={laeuft ? "Läuft gerade" : ""} onClick={() => accord.stimmen(s.id)} data-vf-neues-ja="">{ja ? "Zugestimmt" : "Trotzdem zustimmen"}</Knopf></Gesten> : null}
      {pris ? <Andere s={s} porten={porten} laeuft={laeuft} ersetzen={accord.ersetzen} /> : null}
    </div>
  );
}
