// FONCTIONS-1, 24.12.2026 — die Liste unter « In diesen Kosten fehlt … » : je Eintrag ein Feld. Enter speichert und geht zum nächsten ; am Telefon, dessen Zifferntasten kein Enter haben,
//  tut es der Knopf neben dem Feld. Die Türen und das « Rückgängig » : ../kostenEintragen1224.js. Die Liste bleibt stehen, wie sie geöffnet wurde : eine gespeicherte Zeile springt nicht weg.
import JosanWahl from "../../gemeinsam/JosanWahl.jsx"; import { useRef, useState } from "react"; import "./wirtschaftLageStil.js";
import { tt } from "../../../i18n.js"; import { euro, uid } from "../../../lib/format.js";
import DatumFeld from "../../../components/DatumFeld.jsx"; import JosanWahl from "../../gemeinsam/JosanWahl.jsx"; import { kostenPlausibelFrage } from "../../fuhrpark/logic.js";
import { felderVon, hatFeld, zeilePruefen, zeileSpeichern, betragLesen, NEU_WORT } from "../kostenEintragen1224.js";

const sagen = (e) => String((e && e.message) || "") || "Nicht gespeichert. Bitte noch einmal versuchen.";

function Feld({ f, wert, setzen, enter, name, wahl, falsch, sperre, meldungId }) {
  const gemein = { "data-feld": f.k, "aria-label": `${tt(f.label)}, ${name}`, "aria-invalid": falsch || undefined, "aria-describedby": falsch ? meldungId : undefined, disabled: sperre, value: wert || "", onChange: (ev) => setzen(ev.target.value), onKeyDown: (ev) => { if (ev.key === "Enter") { ev.preventDefault(); enter(ev.currentTarget); } } };
  if (f.art === "tag") return <DatumFeld className="inp" {...gemein} />;
  if (f.art === "wahl") return <JosanWahl className="inp" {...gemein}><option value="">{tt(f.label)}</option>{(f.wahl || wahl || []).map(([v, t]) => <option key={v} value={v}>{f.wahl ? tt(t) : t}</option>)}</JosanWahl>;
  if (f.art === "geld") return <span className="ke-geld"><input className="inp num" type="text" inputMode="decimal" enterKeyHint="next" autoComplete="off" placeholder="0,00" {...gemein} /><span aria-hidden="true">€</span></span>;
  return <input className="inp" type="text" inputMode={f.art === "zahl" ? "decimal" : undefined} enterKeyHint="next" autoComplete="off" placeholder={tt(f.label)} {...gemein} />;
}

function Zeile({ e, name, zusatz, autos, drole, schreibRechte, weiter, gespeichert, hin }) {
  const [w, setW] = useState({}), [stand, setStand] = useState({ art: "offen" }), ruf = useRef(uid()), hoch = useRef(null), F = felderVon(e), neu = e.art.startsWith("neu:");
  const fertig = stand.art === "fertig", laeuft = stand.art === "laeuft", voll = F.some((f) => String(w[f.k] || "").trim()), meldungId = `ke-${e.art.replace(":", "-")}-${e.id}`;
  const speichern = async (li) => {
    if (laeuft || fertig) return; const p = zeilePruefen(e, w);
    if (p === null) { weiter(li); return; }   // leer bleibt leer
    if (p) { setStand({ art: "fehler", feld: p.k, text: p.text }); const x = li.querySelector(`[data-feld="${p.k}"]`); if (x) x.focus(); return; }
    const frage = kostenPlausibelFrage(betragLesen(w.betrag)); if (frage && hoch.current !== w.betrag) { hoch.current = w.betrag; setStand({ art: "fehler", feld: "betrag", text: frage }); return; }
    setStand({ art: "laeuft" }); weiter(li);
    try { const zurueck = await zeileSpeichern(e, w, { drole, schreibRechte, ruf: ruf.current }); setStand({ art: "fertig", zurueck }); gespeichert(e); } catch (x) { setStand({ art: "fehler", text: sagen(x) }); }
  };
  const enter = (feld) => { const li = feld.closest("li"), l = [...li.querySelectorAll("[data-feld]")], n = l[l.indexOf(feld) + 1]; if (n && !(zeilePruefen(e, w) === null && !neu && F.length > 1)) n.focus(); else speichern(li); };
  const zurueck = async () => { const z = stand.zurueck; setStand({ art: "laeuft" }); try { await z(); ruf.current = uid(); hoch.current = null; setStand({ art: "offen", text: "Zurückgenommen." }); gespeichert(e); } catch (x) { setStand({ art: "fertig", zurueck: z, text: sagen(x) }); } };
  return (
    <li className={`ke-zeile${F.length > 1 ? " ke-mehr" : ""}`} data-stand={stand.art} data-art={e.art}>
      <span className="ke-name">{hin ? <button type="button" onClick={hin}>{name}</button> : <b>{name}</b>}{zusatz ? <small>{zusatz}</small> : null}</span>
      {fertig ? <span className="ke-fertig"><b>{euro(betragLesen(w.betrag))}</b> <span>{[w.name, tt(e.art.endsWith("psa") ? "gespeichert, zählt ab der Lieferung" : "gespeichert")].filter(Boolean).join(", ")}</span></span>
        : <span className="ke-felder">{F.map((f) => <Feld key={f.k} f={f} name={name} wert={w[f.k]} wahl={(autos || []).map((a) => [a.id, a.name])} falsch={stand.art === "fehler" && stand.feld === f.k} sperre={laeuft} meldungId={meldungId} enter={enter}
          setzen={(v) => { setW((a) => ({ ...a, [f.k]: v })); if (stand.art !== "offen" || stand.text) setStand({ art: "offen" }); }} />)}</span>}
      <span className="ke-tat">{fertig ? <button type="button" className="btn" data-anker="statistik.kosten-eintragen-zurueck" onClick={zurueck}>{tt("Rückgängig")}</button>
        : voll ? <button type="button" className="btn ok" data-anker="statistik.kosten-eintragen-speichern" disabled={laeuft} onClick={(ev) => speichern(ev.currentTarget.closest("li"))}>{tt(laeuft ? "Speichert" : "Speichern")}</button> : null}</span>
      <span className="ke-meldung" id={meldungId} role="status" data-ton={stand.art === "fehler" || (fertig && stand.text) ? "fehler" : undefined}>{stand.text ? tt(stand.text) : ""}</span>
    </li>
  );
}

/** `liste` : die Einträge ohne Betrag ; `neu` : "fuhrpark" | "unterkunft" | "schulungen" | "psa" (eine neue Zeile am Ende) ; `wort(e)` → [Name, Zusatz] ; `hin(e)` : zum Schirm des Eintrags, wo `darf(e)` ; `nurLesen` : die Namen ohne Felder. */
export default function KostenEintragen({ titel, liste = [], neu = null, autos = [], wort, hin = null, darf = () => false, nurLesen = false, schirm = null, drole, schreibRechte, gespeichert = () => {}, zu = null }) {
  const [neue, setNeue] = useState(["n0"]);
  const weiter = (li) => { const ul = li.closest("ul"), alle = [...ul.querySelectorAll("li")], n = alle.slice(alle.indexOf(li) + 1).map((x) => x.querySelector("[data-feld]:not(:disabled)")).find(Boolean); if (n) n.focus(); };
  const dabei = (e) => { if (e.art.startsWith("neu:")) setNeue((l) => (l.at(-1) === e.id ? [...l, `n${l.length}`] : l)); gespeichert(); };
  const gemein = { drole, schreibRechte, weiter, autos };
  return (
    <section className="kosten-eintragen" aria-label={tt(titel)} data-anker="statistik.kosten-eintragen">
      <header><h3>{tt(titel)}</h3><p>{nurLesen ? "" : tt("Leer lassen, was du nicht weißt. Es wird nichts geschätzt.")}</p>{schirm ? <button type="button" className="btn" onClick={schirm.auf}>{tt(schirm.text)}</button> : null}{zu ? <button type="button" className="btn" onClick={zu}>{tt("Schließen")}</button> : null}</header>
      <ul>
        {liste.map((e) => { const [name, zusatz] = wort(e); return !nurLesen && hatFeld(e) ? <Zeile key={e.id} e={e} name={name} zusatz={zusatz} hin={hin && darf(e) ? () => hin(e) : null} gespeichert={dabei} {...gemein} />
          : <li key={e.id} className="ke-zeile" data-stand="schirm"><span className="ke-name">{hin && darf(e) ? <button type="button" onClick={() => hin(e)}>{name}</button> : <b>{name}</b>}<small>{[zusatz, nurLesen ? "" : tt("nur im eigenen Bereich änderbar")].filter(Boolean).join(", ")}</small></span></li>; })}
        {neu ? neue.map((id) => <Zeile key={id} e={{ art: `neu:${neu}`, id }} name={tt(NEU_WORT[neu])} gespeichert={dabei} {...gemein} />) : null}
      </ul>
    </section>
  );
}
