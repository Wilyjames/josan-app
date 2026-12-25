// 25.12.2026 (JUMEAU-2) : DER LOHN-SCHRITT LÖST SICH HIER. Die Knöpfe des Registers (lib/zwilling/loesen/u-lohn-schritte.js) an der Karte « Lohn-Monat » und in jedem offenen Schritt des Blatts, dazu « Im Zwilling ansehen ».
//  Nach dem Druck rückt der Monat zum nächsten Schritt weiter ; was gerade geschah, bleibt mit « Rückgängig » stehen. Schalter aus, Schritt nicht gelesen : der Knopf der Seite (`neben`) wie bisher.
import { useEffect, useState } from "react";
import Loesungen from "../../../components/loesen/Loesungen.jsx";
import ImZwilling from "../../../components/loesen/ImZwilling.jsx";
import { beweisWeg, erledigtLegen, erledigtLesen, schluessel } from "../../../components/loesen/erledigt.js";
import { loestAn } from "../../../components/loesen/schalter.js";
import { werJetzt, zuruecknehmen } from "../../../lib/zwilling/loesen/ausfuehren.js";
import { loesungenFuer } from "../../../lib/zwilling/loesen/register.js";
import { tt } from "../../../i18n.js";

/** Ein offener Schritt der Kette → { ursache, dinge } für die Knöpfe ; erledigt, wartend, nicht gelesen oder ohne eigene Lösung für dieses Profil : null. */
// eslint-disable-next-line react-refresh/only-export-components
export function lohnLoesen(k, s, wer = werJetzt()) {
  if (!k || k.geschlossen || !s || !["offen", "haengt"].includes(s.stand) || !wer.drole) return null;
  const dinge = [{ id: `lohnschritt:${s.id}`, name: `${k.name} · ${s.name}`, grund: s.grund.join(", "), frist: k.bis ? { am: k.bis, warum: "Dann ist Gehaltstag" } : null }], l = loesungenFuer("lohn", dinge, wer);
  return l.some((x) => !x.loesung.aufgabe) ? { ursache: "lohn", dinge } : null;
}

/** Was in dieser Sitzung gedrückt wurde, mit dem Grund von damals : wer die Karte verlässt und zurückkommt, findet sonst « eingetragen » statt der Knöpfe. */
const GEDRUECKT = new Map();
const grundVon = (l) => l && l.dinge[0].id + "|" + l.dinge[0].grund;
/** Was der letzte Druck getan hat, solange der Schritt (oder der nächste) schon wieder seine Knöpfe zeigt. */
function Eben({ e, weg }) {
  const [laeuft, setLaeuft] = useState(false), [nein, setNein] = useState("");
  const zurueck = async () => { if (laeuft) return; setLaeuft(true); setNein(""); const r = await zuruecknehmen(e.zurueck, e.getan, werJetzt()).catch(() => null); if (r && r.getan.length) weg(); else { setNein((r && r.text) || tt("Das ging gerade nicht. Bitte noch einmal.")); setLaeuft(false); } };
  return <div className="loes-ganz" data-anker="loesen"><div className="loes fertig" role="status" data-loesen="fertig"><i aria-hidden="true" /><p><b>{e.text}</b>{e.zurueck ? <button type="button" className="loes-link" data-loesen="zurueck" disabled={laeuft} aria-busy={laeuft || undefined} onClick={zurueck}>{tt("Rückgängig")}</button> : null}{e.namen && e.namen.length ? <small>{[...new Set(e.namen)].slice(0, 6).join(", ")}</small> : null}{e.hinweis ? <small>{e.hinweis}</small> : null}</p></div>{nein ? <p className="loes-w nein" role="status">{nein}</p> : null}</div>;
}

export default function LohnLoesen({ k, s, neben = null, stadt = false, an = loestAn, zuerst = null }) {
  const jetzt = an() ? lohnLoesen(k, s) : null, id = s ? `lohnschritt:${s.id}` : "", [war, setWar] = useState(() => GEDRUECKT.get(id) || null), [eben, setEben] = useState(null), nun = grundVon(jetzt), vor = grundVon(war);
  const danach = (r) => { if (r.zurueckgenommen) { GEDRUECKT.delete(id); setWar(null); } else if (r.getan && r.getan.length && jetzt) { GEDRUECKT.set(id, jetzt); setWar(jetzt); setEben(null); } };
  // der Monat ist neu gelesen und weiter : das Ergebnis wird eine Zeile, und was noch offen ist, hat sofort wieder seine Knöpfe
  useEffect(() => { if (!war || vor === nun) return; const ort = schluessel("lohn", war.dinge, werJetzt()), f = erledigtLesen(ort); beweisWeg(ort); GEDRUECKT.delete(war.dinge[0].id); queueMicrotask(() => { erledigtLegen(ort, null); setEben(f); setWar(null); }); }, [vor, nun, war]);
  const reihe = <>{neben}{stadt && jetzt ? <ImZwilling loesen={jetzt} titel={s.grund.map((g) => tt(g)).join(", ") || tt(s.name)} ort={k.name} zuerst={zuerst} /> : null}</>;
  if (!jetzt && !eben) return neben;
  return <div className="abn-loesen">
    {eben ? <Eben e={eben} weg={() => setEben(null)} /> : null}
    {jetzt ? <Loesungen ursache="lohn" dinge={jetzt.dinge} neben={reihe} sonst={neben} onErledigt={danach} /> : neben}
  </div>;
}
