// ============================================================
//  AUTO-RES pour DOK (15.12.2026) — hotfix:kette_kopf_1215 (voir ketteKopf.js). La Kette der Stunde EN TÊTE du Leitstand
//  premium, horizontale, au style de l'ancienne chaîne de StundenKette (zsk : 7 cartes côte à côte, n° en pastille,
//  la valeur en grand, le goulot en fond et bord rouges). Chaque maillon montre ce que montrait la colonne d'aujourd'hui
//  (n°, nom, profil, barre Ist contre Soll avec son repère, valeur en Std., « Soll x % » / « geschätzt » / « nicht
//  gemessen ») ; la perte entre deux maillons reste écrite entre eux. Aucun calcul : `kette`, `soll`, `basis` viennent
//  de leitstandRechnen ; le détail d'un maillon ouvert (`detail`) est celui d'aujourd'hui, en pleine largeur dessous.
//  Jetons --tbd-*, clair et sombre ; 390 : une colonne ; 1440 et plus : une ligne.
// ============================================================
import { tt } from "../../../i18n.js";
import { DROLE_LABEL } from "../../../lib/roles.js";
import { sollJeGlied } from "../stundenKette.js";
import { Teil, Balken } from "../premium/leitstandBausteine.jsx";
import { std, anteil } from "../premium/zahlen.js";

export const KETTE_KOPF_CSS = `
.zkk{display:flex;flex-direction:column;gap:var(--tbd-s4);min-width:0;container-type:inline-size;container-name:zkk}
.zkk-kette{display:grid;grid-template-columns:minmax(0,1fr);gap:var(--tbd-s2);margin:0;padding:0;list-style:none;min-width:0}
@container zkk (min-width:40rem){.zkk-kette{grid-template-columns:repeat(4,minmax(0,1fr));row-gap:var(--tbd-s3)}}
@container zkk (min-width:60rem){.zkk-kette{grid-template-columns:repeat(7,minmax(0,1fr))}}
.zkk-kette>li{position:relative;display:flex;flex-direction:column;gap:.25rem;min-width:0}
.zkk-drop{display:block;min-height:1.1rem;font-size:var(--tbd-t-xs);font-weight:650;line-height:1.3;font-variant-numeric:tabular-nums;color:var(--tbd-muted);overflow-wrap:anywhere}
.zkk-drop[data-ton=verlust],.zkk-drop[data-ton=engpass]{color:var(--tbd-gefahr)}
.zkk-drop[data-ton=null]{color:var(--tbd-ok)}
.zkk-glied{position:relative;display:flex;flex:1 1 auto;flex-direction:column;gap:.4rem;width:100%;min-width:0;box-sizing:border-box;padding:var(--tbd-s3);border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r-l);background:var(--tbd-bg);color:inherit;font:inherit;text-align:left;cursor:pointer;transition:border-color var(--tbd-tr),box-shadow var(--tbd-tr)}
.zkk-glied:hover{border-color:var(--tbd-line)}
.zkk-glied:focus-visible{outline:.125rem solid var(--tbd-ring);outline-offset:.125rem}
.zkk-glied[aria-expanded=true]{border-color:var(--tbd-ink);box-shadow:var(--tbd-schatten-hoch)}
.zkk-glied[data-engpass]{border-color:color-mix(in oklab,var(--tbd-gefahr) 55%,var(--tbd-line));background:var(--tbd-gefahr-fl)}
.zkk-glied[data-engpass][aria-expanded=true]{border-color:var(--tbd-gefahr)}
.zkk-glied[data-leer]{border-style:dashed}
.zkk-kopf{display:flex;align-items:center;justify-content:space-between;gap:.4rem;min-height:1.25rem;min-width:0;font-size:var(--tbd-t-xs);font-weight:650;letter-spacing:.02em;color:var(--tbd-muted)}
.zkk-kopf>span:first-child{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.zkk-nr{display:inline-flex;align-items:center;justify-content:center;flex:none;width:1.25rem;height:1.25rem;border-radius:99rem;border:1px solid var(--tbd-line-weich);background:var(--tbd-card);font-variant-numeric:tabular-nums}
.zkk-glied[data-engpass] .zkk-nr{background:var(--tbd-gefahr);border-color:transparent;color:var(--tbd-card)}
.zkk-ist{font-size:var(--tbd-t-xl);font-weight:700;line-height:1.1;font-variant-numeric:tabular-nums;color:var(--tbd-ink);white-space:nowrap}
.zkk-ist[data-leer]{font-size:var(--tbd-t-sm);font-weight:600;color:var(--tbd-muted)}
.zkk-unter{font-size:var(--tbd-t-xs);font-weight:600;line-height:1.3;color:var(--tbd-body)}
.zkk-glied[data-engpass] .zkk-unter{color:var(--tbd-gefahr)}
.zkk-glied .zpl-balken{margin-top:auto}
.zkk-profil{font-size:var(--tbd-t-xs);line-height:1.3;color:var(--tbd-muted);overflow-wrap:anywhere}
.zkk-detail{min-width:0}
.zkk-detail>.zls-detail{margin:0}
@container zkk (min-width:60rem){.zkk-kette>li+li .zkk-glied::before{content:"";position:absolute;top:50%;left:calc(-1 * var(--tbd-s2) - 1px);width:var(--tbd-s2);border-top:1px solid var(--tbd-line)}}
@container zkk (max-width:39.99rem){.zkk-glied{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;column-gap:var(--tbd-s3)}.zkk-glied>.zkk-kopf,.zkk-glied>.zpl-balken,.zkk-glied>.zkk-profil{grid-column:1/-1}.zkk-ist{grid-row:2}.zkk-unter{grid-row:2;text-align:right}}
.zls-raster[data-kopf]{grid-template-columns:minmax(0,1fr)}
@container zkk (min-width:40rem){.zkk-kette>li{display:grid;grid-row:span 2;grid-template-rows:subgrid;row-gap:.25rem}}
@container zpl (min-width:62.5rem){.zls-raster[data-kopf]{grid-template-columns:minmax(0,1.25fr) minmax(0,1fr)}.zls-raster[data-kopf]>.zls-rechts{grid-column:auto;display:flex;flex-direction:column}}
`;

const profilName = (p) => tt(DROLE_LABEL[p] || p);

/**
 * @param kette   leitstandRechnen(...).kette        @param soll  leitstandRechnen(...).soll
 * @param basis   heldSatz(r).basis                    @param offen / setOffen  le maillon ouvert (état de la vue)
 * @param detail  (g) → le détail d'aujourd'hui (GliedDetail, PremiumDrill, KetteImLeitstand)
 */
export function KetteKopf({ kette, soll = {}, basis = null, offen = null, setOffen = () => {}, detail = () => null }) {
  if (!kette || !Array.isArray(kette.glieder)) return null;
  const og = offen != null ? kette.glieder.find((g) => g.nr === offen) : null;
  return (
    <section className="zpl-karte zkk" aria-label={tt("Die sieben Glieder")} data-anker="zwilling.leitstand.kette" data-kopf="">
      <style>{KETTE_KOPF_CSS}</style>
      <Teil auge="Kette der Stunde" titel={tt("Jede beauftragte Stunde bis in die Bilanz")}
        rechts={<p className="zpl-legende" aria-hidden="true"><span><i className="zpl-b-ist" />{tt("Ist")}</span><span><i className="zpl-l-soll" />{tt("Soll")}</span></p>} />
      <ol className="zkk-kette">
        {kette.glieder.map((g) => {
          const s = soll[g.nr];
          const eng = kette.engpass === g.nr;
          const auf = offen === g.nr;
          const wert = g.offen > 0 ? g.ist : g.wirksam;
          return (
            <li key={g.nr} data-glied={g.key}>
              {g.nr > 1 && g.gemessen ? <span className="zkk-drop" data-ton={eng ? "engpass" : g.verlust ? "verlust" : "null"}>{g.verlust ? `− ${std(g.verlust)}${eng ? ` · ${tt("Engpass")}` : ""}` : tt("ohne Verlust")}{g.offen > 0 ? ` · ${std(g.offen)} ${tt("noch nicht erfasst")}` : ""}</span>
                : <span className="zkk-drop" data-ton="leer" aria-hidden="true" />}
              <button type="button" className="zkk-glied" aria-expanded={auf} data-glied={g.key} {...(eng ? { "data-engpass": "" } : {})} {...(!g.gemessen ? { "data-leer": "" } : {})}
                onClick={() => setOffen(auf ? null : g.nr)}>
                <span className="zkk-kopf"><span title={tt(g.label)}>{tt(g.label)}</span><span className="zkk-nr" aria-hidden="true">{g.nr}</span></span>
                {g.gemessen ? <span className="zkk-ist">{std(wert)}</span> : <span className="zkk-ist" data-leer="">—</span>}
                <span className="zkk-unter">{!g.gemessen ? tt("nicht gemessen") : g.geschaetzt ? tt("geschätzt") : s && g.nr > 1 ? `${tt("Soll")} ${anteil(s.wert)}` : basis ? anteil(g.wirksam / basis) : ""}</span>
                <Balken basis={basis || 1} ist={g.gemessen ? wert : 0} offen={g.gemessen && g.offen > 0 ? g.offen : 0} leer={!g.gemessen} soll={s && basis != null && g.nr > 1 ? sollJeGlied(basis, s.wert) : null}
                  istTon={eng ? "gefahr" : "ist"} label={g.gemessen ? `${tt("Ist")} ${std(wert)}` : tt("nicht gemessen")} />
                <span className="zkk-profil">{profilName(g.profil)}</span>
              </button>
            </li>
          );
        })}
      </ol>
      {og ? <div className="zkk-detail" data-anker="zwilling.leitstand.kette.offen" data-glied={og.key}>{detail(og)}</div> : null}
    </section>
  );
}
