// ============================================================
//  08.11.2026 · LAUF 4 · B1-r2 — Team MA · « Für dich · Gesendet » (EI-12), sur la PALETTE MA (rejet C.rel-k4, M1).
//  Composants de la palette : .mx-tph, .mx-tl-head, .mx-tseg, .mx-sec-h, .mx-sub (.mx-cav, .mx-steps2 .mx-on/.mx-no).
//  Données : gesendetGruppen (gesendetAnsicht + antragZiel), inchangé. Abgelehnt (décision de B) : carte grisée,
//  motif visible, SANS bouton, étape sur --st-gefahr (.mx-no de la palette).
// ============================================================
import { Fragment } from "react";
import "./team-b1.css";
import { gesendetZahl } from "./gesendetGruppen.js";
import I from "./Ikon.jsx";
import { P } from "./teamIkonen.js";

export default function TeamGesendet({ gruppen = [], zahlen = {}, offen = null, onTab = () => {}, onSeg = () => {}, onOeffne = () => {}, onAntraege = () => {}, nurLesen = false }) {
  const z = { chats: 0, fuerDich: 0, mitteilungen: 0, ...zahlen };
  const seg = [["list", "Chats", z.chats], ["todo", "Für dich", z.fuerDich], ["bell", "Mitteilungen", z.mitteilungen]];
  return (
    <div className="mx-tph mx-team">
      <div className="mx-tl-head">
        <b>{"Für dich"}</b>
        <button type="button" className="mx-einr" data-a="w-sheet" data-v="menu" onClick={onAntraege} disabled={nurLesen}><I d={P.plus} />{"Anträge & Belege"}</button>
      </div>
      <div className="mx-tseg" role="group" aria-label="Team">
        {seg.map(([v, l, n]) => (
          <button type="button" key={v} data-a="w-tab" data-v={v} aria-pressed={v === "todo" ? "true" : "false"} onClick={() => onTab(v)}>
            {l}{n > 0 && <i>{n}</i>}
          </button>
        ))}
      </div>
      <div className="mx-tseg mx-team-seg2" role="tablist">
        <button type="button" role="tab" data-a="w-seg2" data-v="open" aria-selected="false" aria-pressed="false" onClick={() => onSeg("open")}>{offen == null ? "Offen" : `Offen · ${offen}`}</button>
        <button type="button" role="tab" data-a="w-seg2" data-v="sent" aria-selected="true" aria-pressed="true">{`Gesendet · ${gesendetZahl(gruppen)}`}</button>
      </div>
      <div className="mx-tl-body">
        {gruppen.map((g) => (
          <Fragment key={g.label || "-"}>
            <div className="mx-sec-h mx-team-abt">
              <span className="mx-cav t lg" style={{ "--c": g.farbe }}>{g.kurz}</span>
              <h3>{g.label}</h3>
            </div>
            {g.eintraege.map((k) => {
              const innen = (<>
                <span className="mx-cav" style={{ "--c": "var(--st-info)" }}><I d={P.antrag} /></span>
                <span className="mx-tx">
                  <b>{k.titel}</b>
                  <small>{k.an}</small>
                  {k.grund && <small className="mx-team-grund">{k.grund}</small>}
                  <span className="mx-steps2">
                    {k.schritte.map((l, i) => (
                      <span className={k.abgelehnt && i === 2 ? "mx-no" : i <= k.st ? "mx-on" : undefined} key={i}><i />{l}</span>
                    ))}
                  </span>
                </span>
              </>);
              return k.abgelehnt
                ? <div className="mx-sub mx-team-aus" data-v={k.id} key={k.id}>{innen}</div>
                : <button type="button" className="mx-sub" data-a="w-open" data-v={k.id} key={k.id} onClick={() => onOeffne(k)}>{innen}</button>;
            })}
          </Fragment>
        ))}
      </div>
    </div>
  );
}
