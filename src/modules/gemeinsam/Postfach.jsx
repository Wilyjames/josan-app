// ============================================================
//  WORTLAUT 525 ③ — LA COQUE COMMUNE DU POSTFACH, À L'ÉCRAN (concept
//  docs/KONZEPT-POSTFACH-PRO-PROFIL-2026-10-09.md §3). M2.reste-non-fait,
//  12.11.2026. Un domaine lui passe ses sources (déjà à la forme
//  { ok, eintraege, grund }) ; la coque fait les lectures « Zu erledigen » et
//  « Nach Zeitraum », dit chaque source muette par son nom et sa cause (aucun
//  zéro inventé), et rend le geste à l'appelant (`onGeste`) : elle n'ouvre
//  rien elle-même, elle ne copie aucun dossier.
// ============================================================
import { useMemo, useState } from "react"; import { leerSatz, zahlOderStrich } from "../../lib/planUngelesen.js";
import { secIkone } from "./SecIkone.jsx";
import { tt } from "../../i18n.js";
import { postfach, DRINGLICHKEIT_WORT, POSTFACH_STAND } from "./postfachLogik.js";

const CHIP = { ueberfaellig: "wchip red", heute: "wchip amber", diese_woche: "wchip amber", spaeter: "wchip slate", ohne_frist: "wchip slate" };
const STAND_WORT = { neu: "neu", in_arbeit: "in Arbeit", erledigt: "erledigt" };

function Zeile({ e, onGeste, quellenName }) {
  return (
    <li className="lnp-akt" data-anker="postfach.eintrag" data-art={e.art || ""} data-stand={e.stand}>
      <span className="lnp-label">{e.titel}</span>
      {e.dringlichkeit && <span className={CHIP[e.dringlichkeit] || "wchip slate"}>{tt(DRINGLICHKEIT_WORT[e.dringlichkeit])}</span>}
      <span className={e.stand === POSTFACH_STAND.ERLEDIGT ? "wchip green" : "wchip slate"}>{tt(STAND_WORT[e.stand] || e.stand)}</span>
      {e.herkunft && <span className="lnp-hinweis">{tt(quellenName ? quellenName(e) : e.herkunft)}</span>}
      {e.geste && onGeste && <button type="button" className="btn-ghost" data-anker="postfach.geste"
        onClick={() => onGeste(e.geste, e)}>→ {tt("Öffnen")}</button>}
    </li>
  );
}

export default function Postfach({ titel, anker = "postfach", quellen = [], quellenLabel = {}, heuteIso = "", onGeste = null, ikone = "📥" }) {
  const box = useMemo(() => postfach(quellen, { heuteIso }), [quellen, heuteIso]);
  const [lesart, setLesart] = useState("zu");
  return (
    <section className="sec" data-anker={anker}>
      <div className="sec-h"><span className="sec-n">{secIkone(ikone)}</span>
        <span className="sec-t">{tt(titel)}</span>
        {box.n != null && <span className="lnp-zahl" data-anker="postfach.zahl">{zahlOderStrich(box.n)}</span>}</div>
      <div className="sec-b">
        {box.stumm.map((s) => (
          <div key={s.id} className="lnp-refus" role="status" data-anker="postfach.stumm" data-quelle={s.id}>
            {tt("Eine Quelle dieses Postfachs hat nicht geantwortet")}: {tt(quellenLabel[s.id] || s.id)} — {tt(s.grund)}
          </div>
        ))}
        <div className="seg2 no-print" role="tablist">
          <button type="button" role="tab" className={lesart === "zu" ? "on" : ""} aria-selected={lesart === "zu"}
            onClick={() => setLesart("zu")}>{tt("Zu erledigen")}</button>
          <button type="button" role="tab" className={lesart === "zeit" ? "on" : ""} aria-selected={lesart === "zeit"}
            onClick={() => setLesart("zeit")}>{tt("Nach Zeitraum")}</button>
        </div>
        {lesart === "zu" && (box.zuErledigen.length
          ? <ul className="lnp-liste" data-anker="postfach.zu-erledigen">{box.zuErledigen.map((e) => <Zeile key={e.id} e={e} onGeste={onGeste} />)}</ul>
          : <div className="empty">{box.stumm.length ? tt("Nichts aus den Quellen, die geantwortet haben.") : tt(leerSatz("Nichts zu erledigen."))}</div>)}
        {lesart === "zeit" && (box.nachZeitraum.length
          ? box.nachZeitraum.map((g) => (
            <div key={g.monat} className="lnp-gruppe" data-anker="postfach.zeitraum">
              <div className="lnp-g-kopf">{g.monat === "ohne Datum" ? tt("ohne Datum") : `${g.monat.slice(5, 7)}.${g.monat.slice(0, 4)}`} · {g.n}</div>
              <ul className="lnp-liste">{g.eintraege.map((e) => <Zeile key={e.id} e={e} onGeste={onGeste} />)}</ul>
            </div>))
          : <div className="empty">{tt(leerSatz("Keine Einträge."))}</div>)}
      </div>
    </section>
  );
}
