// ============================================================
//  N3 · reste Q2 (13.12.2026), point 1 — LA LIGNE D'UN PAQUET DE GLOCKEN
//  (clé `n3:q2_reste_1213` ; ne se monte que clé AN : NotificationCenter ne
//  produit de ligne-paquet que sous la clé, voir tagesBuendel1213.js).
//
//  « Tankbeleg fehlt · 5× heute » : une ligne, repliée, qui dit le sujet, le
//  nombre, le jour, le plus récent des textes et combien restent non lus. Un
//  clic la déplie : chaque membre redevient la ligne de la cloche qu'il était
//  (`Zeile` = l'`Eintrag` du panneau), avec SES gestes — ouvrir, bestätigen,
//  ablehnen, Erinnerung, Entscheidung ändern. Le paquet n'écrit rien lui-même :
//  il n'a ni id au magasin, ni lesemarke ; il montre.
// ============================================================
import { useState } from "react";
import { tt } from "../../../i18n.js";
import { relZeit, relFrist } from "../logic.js";
import { prioKlasse } from "../../../lib/aktionen.js";
import { textAusTeilen } from "../ereignisse.js"; import { sperrtTun } from "../dokumentSperrt1223.js"; import { infoStandardAn, buendelText } from "../infoStandard1223.js"; import { buendelTagWort, buendelLabel as label, weitereWort } from "../tagesBuendel1213.js";

const buendelLabel = (b, now) => label(b, now, tt);
import "./glockeBuendel1213.css";

const PFEIL = (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
);

export default function BuendelZeile({ b, Zeile, now = new Date(), onOeffnen, onAktion, onKorrigieren, startAuf = false }) {
  const [auf, setAuf] = useState(!!startAuf);   // `startAuf` : le banc rend le paquet déplié (le panneau ne le passe jamais)
  if (!b || typeof b !== "object" || typeof Zeile !== "function") return null;   // rendu nu (aucun paquet, aucune ligne) : rien à peindre — audit-schirm-rendu
  const klasse = prioKlasse(b.prioritaet);
  const frist = b.offen && b.deadline ? relFrist(b.deadline, now) : null;
  const tag = buendelTagWort(b.tag, now);
  const listeId = "nc-bd-" + String(b.id).replace(/[^A-Za-z0-9_-]/g, "_");
  return (
    <div className={"nc-bd p-" + klasse + (b.offen ? " offen" : " ruhig") + (auf ? " auf" : "")}
      data-anker="glocke.buendel" data-anzahl={b.anzahl} data-tag={b.tag}>
      <button type="button" className="nc-bd-kopf" aria-expanded={auf} aria-controls={listeId}
        aria-label={buendelLabel(b, now) + " — " + tt(auf ? "zuklappen" : "aufklappen")}
        onClick={() => setAuf((x) => !x)}>
        <span className="nc-dot" aria-hidden="true" />
        <span className="nc-bd-main">
          <span className="nc-bd-t">
            <span className="nc-bd-titel">{tt(b.titel || b.typ || "")}</span>
            {!b.gemischt && <span className="nc-bd-zahl">{b.anzahl}×</span>}
            <span className="nc-bd-tag">{tt(tag)}</span>
          </span>
          {b.sperrend && b.sperrend.length ? (<>
            {b.sperrend.slice(0, 3).map((n) => <span key={n.id} className="nc-bd-x" data-anker="glocke.buendel-sperrt">{n.textTeile ? textAusTeilen(n.textTeile, tt) : tt(n.text)}</span>)}
            {sperrtTun(b.sperrend[0]) && <span className="nc-bd-x" data-anker="glocke.buendel-tun">{tt(sperrtTun(b.sperrend[0]))}</span>}
          </>) : b.text && <span className="nc-bd-x">{(infoStandardAn() && buendelText(b.mitglieder)) || tt(b.text)}</span>}
          <span className="nc-bd-meta">
            <b data-anker="glocke.buendel-weitere">{weitereWort(b, tt)}</b>
            <span>{tt("zuletzt")} {relZeit(b.created_at, now)}</span>
            {b.ungelesen > 0 && <span className="nc-bd-neu">{b.ungelesen} {tt("ungelesen")}</span>}
            {frist && <span className={"nc-frist" + (frist.ueber ? " ueber" : "")}>⏱ {frist.text}</span>}
          </span>
        </span>
        <span className="nc-bd-pfeil">{PFEIL}</span>
      </button>
      {auf && (
        <div className="nc-bd-liste" id={listeId} role="group" aria-label={buendelLabel(b, now)}>
          {b.mitglieder.map((n) => (
            <Zeile key={n.id} n={n} now={now} onOeffnen={onOeffnen} onAktion={onAktion} onKorrigieren={onKorrigieren} />
          ))}
        </div>
      )}
    </div>
  );
}
