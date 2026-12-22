// ============================================================
//  EINSTELLEN EINFACH 1222 — « NUR FÜR … ANDERS » (AU-9.6) : la même Frist pour un client, une Baustelle ou un profil.
//  Rien de neuf côté écriture : chaque portée est un réglage du catalogue (reglerNurFuer / reglerFuerKunde) posé dans le même
//  brouillon, donc le même « Übernehmen » et le même « Rückgängig ». Un client = chacune de ses Baustellen connues ; c'est dit.
// ============================================================
import { useState } from "react";
import { Knopf } from "../../plan1222/design/Bauteile.jsx";
import { DROLE_LABEL } from "../../../../../lib/roles.js";
import { gleich, schritt, wertText } from "./lage.js";
import { useLage } from "./useLage.js";

const ARTEN = [["kunde", "einen Kunden"], ["projekt", "eine Baustelle"], ["profil", "ein Profil"]], SUCHE_AB = 8;

function Kunde({ lage, gruppe }) {
  const Z = useLage(lage), je = gruppe.regler.map((r) => lage.nach(r.id) || r), erst = je[0], neu = Object.prototype.hasOwnProperty.call(Z.entwurf, erst.id);
  const alle = je.every((r) => gleich(r.heute.wert, erst.heute.wert)), wert = neu ? Z.entwurf[erst.id] : erst.heute.wert;
  const setzen = (d) => { const w = schritt(erst, wert, d); for (const r of je) lage.waehlen(r, w); };
  if (!gruppe.darf.ja) return <p className="e22-neben">{gruppe.darf.warum}</p>;
  return (
    <div className="e22-regler" data-e22-kunde="">
      <p className="e22-satz">{gruppe.satz}</p>
      <div className="e22-zahl" role="group" aria-label={`${gruppe.name}: ${gruppe.kunde}`}>
        <button type="button" className="e22-pm" aria-label="weniger" disabled={Z.laeuft || (typeof wert === "number" && wert <= erst.grenzen.min)} onClick={() => setzen(-1)}>−</button>
        <output className="e22-wert" aria-live="polite">{!neu && !alle ? "verschieden" : wertText(erst, wert)}</output>
        <button type="button" className="e22-pm" aria-label="mehr" disabled={Z.laeuft || (typeof wert === "number" && wert >= erst.grenzen.max)} onClick={() => setzen(1)}>+</button>
      </div>
      <p className="e22-neben">{gruppe.hinweis}</p>
    </div>
  );
}

export function NurFuer({ lage, regler, Zeile }) {
  const P = lage.porten, [offen, setOffen] = useState(false), [art, setArt] = useState(null), [wer, setWer] = useState(null), [suche, setSuche] = useState("");
  if (!P.nurFuer || regler.art !== "frist" || regler.fest || !regler.darf.ja || !regler.frist || regler.frist.portee !== "firma") return null;
  if (!offen) return <button type="button" className="e22-link" data-e22-nurfuer="" aria-expanded="false" onClick={() => setOffen(true)}>Nur für einen Kunden, eine Baustelle oder ein Profil anders</button>;
  const kunden = P.kunden(), baustellen = P.baustellen(), moeglich = { projekt: !!(baustellen && baustellen.length && P.nurFuer(regler, { projekt: baustellen[0] })), profil: !!P.nurFuer(regler, { profil: "einsatzleiter" }) };
  moeglich.kunde = moeglich.projekt && !!(kunden && kunden.length);
  const namen = art === "kunde" ? kunden.map((k) => [k.kunde, k.kunde]) : art === "projekt" ? baustellen.map((b) => [b, b]) : art === "profil" ? Object.keys(DROLE_LABEL).filter((p) => p !== "lohn" && P.nurFuer(regler, { profil: p })).map((p) => [p, DROLE_LABEL[p]]) : [];
  const treffer = namen.filter(([, n]) => n.toLowerCase().includes(suche.trim().toLowerCase())), r = wer == null ? null : art === "kunde" ? P.fuerKunde(regler, wer) : P.nurFuer(regler, { [art]: wer });
  const zu = () => { setOffen(false); setArt(null); setWer(null); setSuche(""); };
  return (
    <div className="e22-nurfuer">
      <h4>Nur für wen?</h4>
      {ARTEN.some(([k]) => moeglich[k]) ? <div className="e22-reihe" role="group" aria-label="Nur für wen?">{ARTEN.filter(([k]) => moeglich[k]).map(([k, n]) => <Knopf key={k} aria-pressed={art === k} data-e22-fuer={k} onClick={() => { setArt(k); setWer(null); setSuche(""); }}>{n}</Knopf>)}</div>
        : <p className="e22-neben">Diese Einstellung gibt es nur für den ganzen Betrieb.</p>}
      {art && wer == null ? <>
        {namen.length > SUCHE_AB ? <label className="e22-grund">Suchen<input type="search" value={suche} onChange={(e) => setSuche(e.target.value)} /></label> : null}
        <ul className="e22-namen">{treffer.slice(0, 20).map(([id, n]) => <li key={id}><button type="button" className="e22-wahl" onClick={() => setWer(id)}><span>{n}</span><b>wählen</b></button></li>)}</ul>
        {treffer.length > 20 ? <p className="e22-neben">{treffer.length - 20} weitere. Bitte suchen.</p> : !treffer.length ? <p className="e22-neben">Nichts gefunden.</p> : null}
      </> : null}
      {wer != null ? <><p><b>{(namen.find(([id]) => id === wer) || [])[1]}</b> <button type="button" className="e22-link" onClick={() => setWer(null)}>ändern</button></p>
        {!r ? <p className="e22-neben">Hier lässt sich das nicht einzeln einstellen.</p> : art === "kunde" ? <Kunde lage={lage} gruppe={r} /> : <ul className="e22-reglerliste"><Zeile lage={lage} regler={lage.nach(r.id) || r} knapp /></ul>}</> : null}
      <button type="button" className="e22-link" onClick={zu}>Schließen</button>
    </div>
  );
}
