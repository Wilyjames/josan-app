// EINSTELLEN EINFACH 1222 — P1 « Was willst du verbessern? » : un but, où on en est, ce qui est atteignable, les réglages déjà remplis.
import { useEffect, useState } from "react";
import { Knopf, Laden, Leer, Fehler, Zustand } from "../../plan1222/design/Bauteile.jsx";
import { Wirkung, ReglerZeile } from "./Regler.jsx";
import { useLage } from "./useLage.js";
import { gleich, stundenText, wertText } from "./lage.js";
import { zieleOrdnen, zusammenStunden } from "./auswahl.js";

function Weg({ lage, weg, still }) {
  const Z = useLage(lage), r = lage.nach(weg.regler.id) || weg.regler, an = Object.prototype.hasOwnProperty.call(Z.entwurf, r.id), [offen, setOffen] = useState(false);
  const zu = r.fest ? r.fest.satz : r.darf.ja ? "" : r.darf.warum;
  if (!an && gleich(r.heute.wert, weg.wert)) return <li className="e22-weg" data-e22-weg={r.id} data-e22-fertig=""><Zustand zustand="ok" wort="eingestellt" /><p><b>{r.name}</b>: {r.heute.text}</p></li>;
  return (
    <li className="e22-weg" data-e22-weg={r.id} data-e22-an={an ? "" : undefined}>
      <label>
        <input type="checkbox" checked={an} disabled={!!zu || Z.laeuft} onChange={() => (an ? lage.verwerfen([r.id]) : lage.waehlen(r, weg.wert, weg.wirkung))} />
        <span><b>{r.name}</b><span className="e22-vonzu">{r.heute.text} → {wertText(r, an ? Z.entwurf[r.id] : weg.wert)}</span></span>
        {weg.stunden != null ? <em>+ {stundenText(weg.stunden)}</em> : null}
      </label>
      {zu ? <p className="e22-neben">{zu}</p> : still ? null : <Wirkung w={an && !gleich(Z.entwurf[r.id], weg.wert) ? Z.wirkung[r.id] : weg.wirkung} quelle={false} />}
      {!zu ? <button type="button" className="e22-link" aria-expanded={offen} onClick={() => setOffen(!offen)}>{offen ? "Schließen" : "Anderen Wert wählen"}</button> : null}
      {offen ? <ul className="e22-reglerliste"><ReglerZeile lage={lage} regler={r} knapp /></ul> : null}
    </li>
  );
}

export function Ziel({ lage, ziel, onZurueck, zusammenSetzen }) {
  const Z = useLage(lage), [wege, setWege] = useState(null), [nr, setNr] = useState(0);
  useEffect(() => {
    let lebt = true;
    lage.porten.wege(ziel.id).then((w) => {
      if (!lebt) return; setWege(w || { fehler: true });
      // déjà rempli par le Zwilling, sauf si la main a déjà un brouillon ; jamais coché d'avance : ce qui lui donnerait plus de liberté
      if (w && w.beste && !Object.keys(lage.stand().entwurf).length) for (const s of w.beste.schritte) { const x = w.wege.find((y) => y.regler.id === s.reglerId); if (x && x.regler.gruppe !== "kontrolle") lage.waehlen(lage.nach(x.regler.id) || x.regler, s.wert, gleich(x.wert, s.wert) ? x.wirkung : null); }
    }, () => { if (lebt) setWege({ fehler: true }); });
    return () => { lebt = false; };
  }, [lage, ziel.id, nr]);
  const h = wege && !wege.fehler ? zusammenStunden(wege, Z.entwurf, gleich) : null, satz = h ? `${h.genau ? "Bringt" : "Bringt mindestens"} ${stundenText(h.stunden)} pro Woche` : null;
  useEffect(() => { zusammenSetzen(satz); return () => zusammenSetzen(null); }, [satz, zusammenSetzen]);
  const stumm = !!(wege && !wege.fehler && wege.wege.length > 1 && wege.wege.every((w) => w.wirkung && !w.wirkung.berechenbar && w.wirkung.grund === wege.wege[0].wirkung.grund));   // la même phrase partout : dite une fois
  const quelle = wege && !wege.fehler ? (wege.wege.find((w) => w.wirkung && w.wirkung.stunden && w.wirkung.stunden.quelle) || { wirkung: {} }).wirkung.stunden : null;
  const s = lage.porten.stand() || {}, m = (/^ziel\.g(\d)$/.exec(ziel.id) && (s.glieder || []).find((g) => `g${g.nr}` === ziel.ort)?.messung) || null, offen = m && m.soll != null && m.ist != null && m.abstandStunden != null ? Math.max(0, m.soll - m.ist - m.abstandStunden) : 0;
  const max = m && m.soll ? Math.max(m.soll, m.ist || 0) : 0, best = wege && wege.beste && wege.beste.stunden != null ? wege.beste.stunden : null;
  return (
    <div className="e22-ziel">
      <button type="button" className="e22-link" onClick={onZurueck}>← Alle Ziele</button>
      <h3>{ziel.satz}</h3>
      <dl className="e22-lage">
        <div><dt>Heute fehlen</dt><dd data-e22-leer={ziel.abstandStunden == null ? "" : undefined}>{stundenText(ziel.abstandStunden) || "nicht gelesen"}</dd></div>
        <div><dt>Erreichbar</dt><dd data-e22-leer={best == null ? "" : undefined}>{best != null ? `+ ${stundenText(best)}` : wege ? "nicht berechenbar" : "…"}</dd></div>
      </dl>
      {max && m.ist != null ? (
        <div className="e22-balken" role="img" aria-label={`${stundenText(m.ist)} von ${stundenText(m.soll)}${best != null ? `, erreichbar ${stundenText(Math.min(m.soll, m.ist + best))}` : ""}`}>
          <i style={{ width: `${(m.ist / max) * 100}%` }} />{best != null ? <u style={{ left: `${(m.ist / max) * 100}%`, width: `${(Math.min(best, max - m.ist) / max) * 100}%` }} /> : null}
          <p><span>{stundenText(m.ist)} geschafft{offen >= 0.1 ? `, ${stundenText(offen)} unterwegs` : ""}</span><span>Ziel {stundenText(m.soll)}</span></p>
        </div>
      ) : null}
      {!wege ? <Laden>Der Zwilling rechnet die Wege durch …</Laden> : wege.fehler ? <Fehler titel="Die Wege konnten nicht gerechnet werden."><Knopf onClick={() => { setWege(null); setNr(nr + 1); }}>Noch einmal</Knopf></Fehler>
        : wege.wege.length ? <><h4 className="e22-zwischen">{wege.beste ? "Das hilft. Der Vorschlag ist schon angekreuzt." : "Das schlägt der Zwilling vor. Kreuze an, was gelten soll."}</h4>{stumm ? <Wirkung w={wege.wege[0].wirkung} /> : null}<ul className="e22-wege">{wege.wege.map((w) => <Weg key={w.regler.id} lage={lage} weg={w} still={stumm} />)}</ul>{quelle ? <p className="e22-neben">{quelle.art === "gemessen" ? "Gemessen" : "Geschätzt"}: {quelle.quelle}. Die Wirkungen überschneiden sich, zusammen ist es weniger als die Summe.</p> : null}</>
          : <Leer titel="Für dieses Ziel gibt es gerade nichts einzustellen."><p>Die Ursache liegt nicht an einer Frist oder einer Vertretung.</p></Leer>}
    </div>
  );
}

export function Ziele({ lage, onWahl }) {
  useLage(lage);
  const l = zieleOrdnen(lage.porten.ziele());
  if (!l.length) return <Leer titel="Die Ziele sind noch nicht gelesen."><p>Sobald die Woche gelesen ist, stehen sie hier.</p></Leer>;
  return (
    <>
      <h3>Was willst du verbessern?</h3>
      <ul className="e22-ziele">{l.map((z, i) => (
        <li key={z.id}><button type="button" data-e22-ziel={z.id} data-e22-erst={i === 0 && z.abstandStunden > 0 ? "" : undefined} onClick={() => onWahl(z)}><span>{z.satz}</span><em data-e22-leer={z.abstandStunden == null ? "" : undefined}>{z.abstandStunden == null ? "nicht gelesen" : z.abstandStunden > 0 ? <><b>{stundenText(z.abstandStunden)}</b> fehlen</> : "erreicht"}</em></button></li>
      ))}</ul>
    </>
  );
}
