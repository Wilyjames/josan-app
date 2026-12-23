// ============================================================
//  Z1 · Q6 (13.12.2026) — la carte unique « vom Fakt zur Prognose » (concept 16.4 / 16.6), dans le Leitstand premium,
//  clé zwilling:q6_konzept_1213. Trois temps sur une carte : le fait (cette semaine), la prévision (semaine prochaine,
//  même cause + chaîne), les options classées avec UN bouton principal. Calculs : q6/prognose.js.
// ============================================================
import { leerSatz, QUELLE } from "../../../lib/planUngelesen.js"; import { tt } from "../../../i18n.js";
import { DROLE_LABEL } from "../../../lib/roles.js";
import { ZpAktion } from "../premium/Teile.jsx";
import { std } from "../premium/zahlen.js"; import { chiffres1216An } from "../../../lib/hotfixChiffres1216.js";

const profilName = (p) => tt(DROLE_LABEL[p] || p);

export function FaktenPrognoseKarte({ fp, option, onGehZu }) {
  if (!fp || !fp.fakt) return null;
  const { fakt: a, prognose: p } = fp;
  const ca = (x) => (x && x.stundenArt === "geschaetzt" ? "≈ " : "");
  return (
    <section className="zpl-karte zls-fp" aria-label={tt("Vom Fakt zur Prognose")} data-anker="zwilling.leitstand.fakt-prognose" data-regel={a.regel}>
      <div className="zls-fp-drei">
        <div className="zls-fp-teil" data-teil="fakt">
          <span className="zls-fp-auge">{tt("Fakt · diese Woche")}</span>
          <b>{tt(a.text)}</b>
          <span className="zls-fp-zahl" data-ton="gefahr">{a.stunden != null ? `${ca(a)}${std(a.stunden)}` : `${a.faelle} ${tt(a.faelle === 1 ? "Fall" : "Fälle")}`}</span>
          <small>{[a.stunden != null ? tt("in Gefahr") : "", ...a.profile.map(profilName), a.alter ? tt(a.alter) : ""].filter(Boolean).join(" · ")}</small>
        </div>
        <span className="zls-fp-pfeil" aria-hidden="true">→</span>
        <div className="zls-fp-teil" data-teil="prognose">
          <span className="zls-fp-auge">{tt("Prognose · nächste Woche")}</span>
          {p ? (
            <>
              <b>{p.gleich ? tt("Dieselbe Ursache trifft wieder geplante Schichten.") : tt("Dieselbe Ursache trifft keine geplante Schicht.")}</b>
              {p.gleich || !chiffres1216An() ? <span className="zls-fp-zahl" data-ton={p.gleich ? "gefahr" : "ok"}>{p.gleich ? `${ca(p.gleich)}${std(p.gleich.stunden)}` : "0 Std."}</span> : null}{/* FIX-CHIFFRES 16.12 G13 (hotfix:chiffres_1216) : jamais un « 0 Std. » écrit en dur ; AUS : comme hier */}
              <small>{`${p.zeitraum ? `${p.zeitraum}: ` : ""}${tt("Beauftragt")} ${std(p.basis)}`}{p.eng ? (chiffres1216An() ? ` · ${tt("noch offen bei")} „${tt(p.eng.label)}“: ${std(p.eng.verlust)} (${tt("kein Verlust, die Woche kommt erst")})` : ` · ${tt("Engpass")}: ${tt(p.eng.label)} (− ${std(p.eng.verlust)})`) : ` · ${tt("kein Engpass im Plan")}`}</small>
            </>
          ) : (
            <>
              <b>{tt(leerSatz("Keine Prognose", QUELLE.plan))}</b>
              <small>{tt(leerSatz("Die nächste Woche ist noch nicht geplant — keine Zahl wird geschätzt.", QUELLE.plan))}</small>
            </>
          )}
        </div>
        <div className="zls-aus-optionen zls-fp-optionen">
        {a.optionen.map((o, i) => i === 0
          ? <ZpAktion key={`${o.text}:${i}`} data-geste="fakt-prognose-option" disabled={!onGehZu} onClick={() => option(a, o, i)}>{tt(o.text)}</ZpAktion>
          : <button key={`${o.text}:${i}`} type="button" className="zpl-knopf" data-geste="fakt-prognose-option" title={onGehZu ? undefined : tt("Von hier aus lässt sich kein Bildschirm öffnen.")} disabled={!onGehZu} onClick={() => option(a, o, i)}>{tt(o.text)}</button>)}
        </div>
      </div>
    </section>
  );
}
