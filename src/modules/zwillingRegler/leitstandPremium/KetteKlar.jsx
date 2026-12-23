// ============================================================
//  LAGE KLAR (C2-NICHT-GELESEN, 23.12.2026) — les parties de KetteKopf qui disent en mots ce que la frise ne disait pas : la raison de
//  chaque étape sans heure, la période vide, les sept nombres au téléphone (la frise n'y a ni nom ni nombre), « bis jetzt » et
//  la semaine entière. Textes et règles : leitstand/lageKlar1223.js. Pas de clé : c'est un défaut.
// ============================================================
import { tt } from "../../../i18n.js";
import { gliedKlar, klarOeffnet, ganzeWocheSatz } from "../leitstand/lageKlar1223.js";
import { GLIED_VIEW } from "../q1Konzept/regelschleife.js";
import { Teil } from "../premium/leitstandBausteine.jsx";

export const KETTE_KLAR_CSS = `.zkk-tel{display:none;margin:.5rem 0 0;padding:0;list-style:none}
.zkk-tel>li{display:flex;align-items:baseline;justify-content:space-between;gap:.75rem;padding:.35rem 0;border-top:1px solid var(--linie-weich);font-size:var(--fs-sm);color:var(--tx-body)}
.zkk-tel b{color:var(--tinte);font-variant-numeric:tabular-nums;white-space:nowrap}
@container zp (max-width:35rem){.zkk-tel{display:block}}
.zkk-klar{display:flex;flex-direction:column;gap:.5rem;margin:0;padding:0;list-style:none;min-width:0}
.zkk-klar>li{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:.35rem .75rem;padding:.6rem .75rem;border:1px solid var(--linie-weich);border-radius:.75rem;font-size:var(--fs-sm);line-height:1.45;color:var(--tx-body)}
.zkk-klar>li>span{flex:1 1 18rem;min-width:0}
.zkk-leer{margin:0;font-size:var(--fs-md);line-height:1.5;color:var(--tinte)}
`;
const Tor = ({ geste, text, view, onGehZu }) => (onGehZu ? <button type="button" className="zpl-knopf" data-geste={geste} onClick={() => onGehZu({ view, anker: null })}>{tt(text)}</button> : null);

/** Aucune Schicht finie dans la période : ce qui est prévu et quand vient le premier chiffre. */
export function KetteLeer({ satz, css = "", onGehZu = null }) {
  return (
    <section className="zpl-karte zkk" aria-label={tt("Die sieben Glieder")} data-anker="zwilling.leitstand.kette" data-kopf="" data-leer="">
      <style>{css}</style>
      <Teil auge="Kette der Stunde" titel={tt("Jede beauftragte Stunde bis in die Bilanz")} />
      <p className="zkk-leer">{tt(satz)}</p>
      <div><Tor geste="lage-plan" text="Wochenplan öffnen" view="plan" onGehZu={onGehZu} /></div>
    </section>
  );
}

export const GanzeWoche = ({ ganz, fmt }) => (ganz ? <p className="zpl-leise" data-anker="zwilling.leitstand.kette.woche">{tt(ganzeWocheSatz(ganz, fmt))}</p> : null);

/** Au téléphone : les sept étapes avec leur nom et leur nombre. */
export const TelefonListe = ({ glieder }) => (
  <ol className="zkk-tel" aria-hidden="true">{glieder.map((g) => (
    <li key={g.id}><span>{g.nr}. {g.name}{/^≈/.test(g.gross || "") ? ` (${tt("geschätzt")})` : ""}</span><b>{g.gross == null ? "—" : g.gross}</b></li>))}</ol>
);

/** Une ligne par étape sans heure : combien attend, quoi, qui, et l'accès (jamais vers la paie). */
export function KlarZeilen({ kette, fmt, onGehZu = null }) {
  const klar = kette.glieder.map((g) => ({ g, k: gliedKlar(g, fmt) })).filter((x) => x.k);
  if (!klar.length) return null;
  return (
    <ul className="zkk-klar" data-anker="zwilling.leitstand.kette.klar">{klar.map(({ g, k }) => (
      <li key={g.nr} data-glied={g.key} data-grund={g.warum.art}><span><b>{tt(g.label)}:</b> {tt(k.satz)}</span>
        {klarOeffnet(g.nr) && g.warum.art !== "nicht_geladen" ? <Tor geste="lage-glied" text="Öffnen" view={g.nr === 7 ? "projekte" : GLIED_VIEW[g.nr]} onGehZu={onGehZu} /> : null}</li>))}</ul>
  );
}
