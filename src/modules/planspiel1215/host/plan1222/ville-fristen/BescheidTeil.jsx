// VILLE-FRISTEN — les Bescheide à l'écran (concept V2 §12.3) : ce qui est nouveau, qui doit agir et avant quand, les quatre états, ce qui est devenu inutile.
import { useEffect, useState, useSyncExternalStore } from "react";
import { Knopf, Gesten, Zeichen } from "../design/Bauteile.jsx";
import HandUebernehmen from "../hand/HandUebernehmen.jsx";
import { handgriff } from "../hand/katalog.js";
import { echtePorten } from "../hand/porten.js";
import { MARKEN, markenStand, markenAbonnieren, markenLaden, markeSetzen, markenTorDa } from "../../../../v2/anschluss/marken.js";
import { v2SignalZustaendeAn } from "../../../../v2/anschluss/schalter.js";
import { DROLE_LABEL } from "../../../../../lib/roles.js"; import { fehlerKlartext } from "../../../../../lib/fehlerKlartext.js";
import { bescheidVon, bescheidAktion, ueberfluessig } from "./bescheide.js";

const name = (p) => DROLE_LABEL[p] || p;
const AUFGABE = { offen: "noch nicht übernommen", zugewiesen: "noch nicht übernommen", in_arbeit: "in Arbeit", blockiert: "blockiert", erledigt: "als erledigt gemeldet", unzureichend: "muss nachgebessert werden", geprueft: "geprüft", storniert: "zurückgenommen", verworfen: "verworfen" };

/** La même réponse sur l'Aufgabe du Bescheid : qui l'a donnée voit le même état. Le geste est celui de « Meine Aufgaben ». */
async function aufgabeMit(t, art) {
  const status = { uebernommen: "in_arbeit", ausgefuehrt: "erledigt" }[art];
  if (!t || !status || t.status === status || ["erledigt", "geprueft"].includes(t.status)) return false;
  const p = echtePorten(), a = p.wer(); await (await p.koordination()).todoStatus({ id: t.id, status, wer: a.name, rolle: a.drole }); return true;
}

export function NeuesTeil({ neues, onZeigen, onGesehen }) {
  const { einzeln, neu, weg } = neues;
  if (!einzeln.length && !neu && !weg) return null;
  const rest = [neu ? `${neu} ${einzeln.length ? "weitere " : ""}neue ${neu === 1 ? "Frist" : "Fristen"}` : "", weg ? `${weg} ${weg === 1 ? "Frist ist" : "Fristen sind"} erledigt oder vorbei` : ""].filter(Boolean).join(" · ");
  return (
    <section className="vf-neu" data-vf-neu="" aria-label="Neu seit deinem letzten Blick">
      <h4>Neu seit deinem letzten Blick</h4>
      {einzeln.length ? <ul>{einzeln.map((x) => <li key={x.id}><button type="button" onClick={() => onZeigen(x.id)}><b>{x.titel}</b>{x.was === "neu" ? "Neu" : x.was}. {name(x.wer)} muss handeln bis {x.bis}.</button></li>)}</ul> : null}
      {rest ? <p>{rest}.</p> : null}
      <Gesten><Knopf onClick={onGesehen}>Gesehen</Knopf></Gesten>
    </section>
  );
}

function Zuruecknehmen({ aufgaben, wort, onFertig }) {
  const [stand, setStand] = useState("");
  const los = async () => {
    setStand("laeuft"); const p = echtePorten(), h = handgriff("aufgabe.zuweisen"); let n = 0;
    for (const t of aufgaben) try { await h.rueck({}, { id: t.id }, p); n += 1; } catch (e) { setStand(`${n} von ${aufgaben.length} zurückgenommen. ${fehlerKlartext(e && e.message) || "Das hat nicht geklappt."}`); onFertig(); return; }
    setStand("Zurückgenommen."); onFertig();
  };
  return <><Gesten><Knopf gesperrt={stand === "laeuft" ? "Läuft gerade" : ""} onClick={los}>{wort}</Knopf></Gesten><p className="vf-leise" role="status">{stand === "laeuft" ? "Läuft …" : stand}</p></>;
}

export function UeberfluessigTeil({ optionen, todos, onFertig }) {
  const l = ueberfluessig(optionen, todos); if (!l.length) return null;
  return <section className="vf-neu" data-vf-ueberfluessig=""><h4>Nicht mehr nötig</h4><ul>{l.map((t) => <li key={t.id}>{t.titel} ({name(t.besitzerRolle)})</li>)}</ul><p>Die Lösung ist da oder der Dienst ist vorbei. {l.length === 1 ? "Dieser Bescheid ist" : "Diese Bescheide sind"} noch offen.</p><Zuruecknehmen aufgaben={l} wort={l.length === 1 ? "Bescheid zurücknehmen" : "Bescheide zurücknehmen"} onFertig={onFertig} /></section>;
}

export function BescheidTeil({ z, stadt, todos }) {
  const marken = useSyncExternalStore(markenAbonnieren, markenStand, markenStand), profil = stadt.profil(), ich = profil === z.wer;
  const [geben, setGeben] = useState(false), [fehler, setFehler] = useState(""), [da, setDa] = useState(markenTorDa()), [laeuft, setLaeuft] = useState("");
  useEffect(() => { if (!ich || !v2SignalZustaendeAn()) return undefined; let lebt = true;
    import("../../../../v2/anschluss/SignalMarken.jsx").then((m) => m.torLaden()).then((ok) => (ok ? markenLaden(profil) : false)).then((ok) => { if (lebt) setDa(ok === true); }, () => { if (lebt) setDa(false); });
    return () => { lebt = false; }; }, [ich, profil]);
  const b = bescheidVon(z, { marken: ich && da ? marken : null, todos }); if (!b) return null;
  const setzen = (art) => { setLaeuft(art); setFehler(""); markeSetzen(b.dossier, profil, art, { jetztIso: new Date().toISOString() }).then(async (r) => { if (!r.ok) { setFehler("Nicht gespeichert. Bitte noch einmal versuchen."); return; } if (await aufgabeMit(b.aufgabe, art)) stadt.bestand.lesen(); }).catch((e) => setFehler(`Dein Stand ist gespeichert, die Aufgabe nicht: ${fehlerKlartext(e && e.message) || "bitte noch einmal versuchen"}`)).finally(() => setLaeuft("")); };
  if (geben) return <div className="vf-bescheid"><HandUebernehmen eingebettet titel="Bescheid geben" aktionen={[{ id: "bescheid", ...bescheidAktion(z) }]} onFertig={() => stadt.bestand.lesen()} onZu={() => setGeben(false)} /></div>;
  return (
    <div className="vf-bescheid" data-vf-bescheid={b.zustand || ""}>
      <h4>{ich ? "Du musst handeln" : `${name(b.an)} muss handeln`}</h4>
      <p>{`Bis ${b.bis.text}. `}{ich ? "" : !b.gelesen ? "Aufgaben: nicht gelesen." : b.aufgabe ? `Bescheid ist raus: ${AUFGABE[b.aufgabe.status] || b.aufgabe.status}.` : b.alte.length ? "Der Bescheid nennt noch den alten Stand." : "Noch kein Bescheid gegeben."}</p>
      {b.hinweis ? <p>{b.hinweis}</p> : null}
      {(ich && da) || b.aufgabe ? <ul className="vf-stufen" aria-label="Stand">{MARKEN.filter((m) => m.art !== "gelesen" || ich).map((m) => <li key={m.art} data-da={b.marken[m.art] ? "" : undefined}><Zeichen zustand={b.marken[m.art] ? "ok" : "neutral"} />{m.wort}{b.marken[m.art] ? "" : <span className="vf-nur-ton">: noch nicht</span>}</li>)}</ul> : null}
      {ich && da ? <Gesten>{MARKEN.filter((m) => !b.marken[m.art]).map((m) => <Knopf key={m.art} data-vf-marke={m.art} gesperrt={laeuft ? "Wird gespeichert" : ""} onClick={() => setzen(m.art)}>{m.wort}</Knopf>)}</Gesten> : null}
      {ich && !da ? <p className="vf-leise">Dein Stand dazu: nicht gelesen.</p> : null}
      {!ich && b.gelesen && !b.aufgabe ? <Gesten><Knopf onClick={() => setGeben(true)}>{b.alte.length ? "Neuen Bescheid geben" : "Bescheid geben"}</Knopf></Gesten> : null}
      {b.alte.length ? <Zuruecknehmen aufgaben={b.alte} wort="Alten Bescheid zurücknehmen" onFertig={() => stadt.bestand.lesen()} /> : null}
      <p className="vf-leise" role="status">{fehler}</p>
    </div>
  );
}
