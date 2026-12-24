// S3-PROFILE (23.12.2026) — « Dein Abend » du Mitarbeiter, dans Heute, à partir de 16 h (Berlin). Clé josan:zwilling_eins_1223 ; AUS : rien.
import { useInsertionEffect } from "react";
import { tt } from "../../../i18n.js"; import { anzeigeTag } from "../../../lib/dates.js";
import { treffpunktOhneWort, treffpunktTeile } from "../../../lib/treffpunkt.js";
import { zwillingEinsAn } from "../../planspielFassung/josan/schalter.js";
import { maAbend, maGeaendert } from "./maAbend.js";
import { profilTagStil } from "./stil.js";
import { tagKurz } from "./tagWorte.js";

/** `offen` : { gelesen, anzahl } de la liste de Heute, la même que la personne lit dessous. « Alles bereit » seulement quand elle est lue et vide. */
export function MaAbendAnsicht({ a, onPlan = null, offen = null }) {
  useInsertionEffect(() => { profilTagStil(); }, []);
  if (!a) return null;
  return (
    <section className="pt" data-anker="profil.ma.abend" aria-labelledby="pt-ma-t">
      <div className="pt-kopf"><h3 id="pt-ma-t">{tt("Morgen")}</h3><span className="pt-leise">{tagKurz(a.tag)}</span></div>
      {!a.gelesen ? <p className="pt-leise">{tt("Dein Plan ist nicht gelesen.")}</p>
        : !a.schichten.length ? <p>{tt("Morgen hast du keine Schicht.")}</p>
          : <ul>{a.schichten.map((s, i) => <li key={i}><div className={`pt-z pt-${s.unbestaetigt ? "gelb" : "ok"}`}><span className="pt-w">
            <b>{[s.uhrzeit || tt("ohne Uhrzeit"), s.baustelle].filter(Boolean).join(" · ")}</b>
            <span className="pt-leise">{tt("Treffpunkt")}: {treffpunktOhneWort(treffpunktTeile(s.treffpunkt || "").text) || tt("noch nicht eingetragen")}</span>
          </span></div></li>)}</ul>}
      {a.tun.length ? <><h4>{tt("Heute noch zu tun")}</h4><ul>{a.tun.map((t) => { const x = <span className="pt-w"><b>{tt(t.text)}</b>{t.wo ? <span className="pt-leise">{t.wo}</span> : null}</span>;
        return <li key={t.id} data-tun={t.id}>{onPlan ? <button type="button" className="pt-z pt-gelb" onClick={onPlan}>{x}<span className="pt-n">{t.zahl || ""}</span></button> : <div className="pt-z pt-gelb">{x}</div>}</li>; })}</ul></>
        : a.gelesen && a.schichten.length && a.kompassGelesen && offen && offen.gelesen && offen.anzahl === 0 ? <p>{tt("Für morgen ist alles bereit.")}</p> : null}
      {a.gelesen && a.schichten.length && !a.kompassGelesen ? <p className="pt-leise">{tt("Nicht gelesen")}: {tt("was für die Schicht noch fehlt")}</p> : null}
    </section>
  );
}
/** « Geändert seit deiner Bestätigung » : la Schicht, et ce qui a changé, avant → maintenant (la liste que Bestätigung garde). */
export function MaGeaendertAnsicht({ l, onPlan = null, onSchicht = null }) {
  useInsertionEffect(() => { profilTagStil(); }, []);
  if (!l || !l.length) return null;
  return (
    <section className="pt" data-anker="profil.ma.geaendert" aria-labelledby="pt-mg-t">
      <div className="pt-kopf"><h3 id="pt-mg-t">{tt("Geändert seit deiner Bestätigung")}</h3></div>
      <ul>{l.slice(0, 5).map((s) => { const x = <span className="pt-w"><b>{[tagKurz(s.tag), s.uhrzeit || tt("ohne Uhrzeit"), s.baustelle].filter(Boolean).join(" · ")}</b>
        {(s.was || []).map((w) => <span key={w.feld} className="pt-leise">{tt(w.feld)}: <s>{anzeigeTag(w.alt)}</s> → <b>{anzeigeTag(w.neu)}</b></span>)}</span>;
        const auf = onSchicht && s.ziel && s.ziel.weekTag != null ? () => onSchicht(s.ziel) : onPlan; return <li key={s.id}>{auf ? <button type="button" className="pt-z pt-gelb" onClick={auf}>{x}</button> : <div className="pt-z pt-gelb">{x}</div>}</li>; })}
        {l.length > 5 ? <li className="pt-leise">+{l.length - 5} {tt("weitere")}</li> : null}</ul>
    </section>
  );
}
/** « Morgen », sous la carte de la Schicht (MaHeute.jsx, `abend`) : au-dessus, elle poussait « Feierabend » vers le bas. AUS : rien. */
export function MaAbendKarte({ lage, data, person, jetzt, onPlan, offen }) {
  if (!zwillingEinsAn()) return null;
  return <MaAbendAnsicht a={maAbend({ lage, data, person, jetzt: jetzt instanceof Date ? jetzt : new Date() })} onPlan={onPlan} offen={offen} />;
}
export default function MaAbend({ data, person, jetzt, onPlan, onSchicht = null }) {
  if (!zwillingEinsAn()) return null;
  const zeit = jetzt instanceof Date ? jetzt : new Date();
  return <MaGeaendertAnsicht l={maGeaendert({ data, person, jetzt: zeit })} onPlan={onPlan} onSchicht={onSchicht} />;
}
