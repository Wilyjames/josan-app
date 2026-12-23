// ============================================================
//  AUTO-RES pour DOK (15.12.2026) — hotfix:kette_kopf_1215 (voir ketteKopf.js). La Kette der Stunde EN TÊTE du Leitstand
//  premium, horizontale : la frise ZpKette du Leitstand premium D1 (premium/LeitstandPremium.jsx, « avant, très beau »),
//  le MÊME composant (premium/Teile.jsx, intouché) et la MÊME feuille (premium/stil.js, intouchée) : 7 pastilles reliées par
//  un trait, la forme dit l'état (rond = sans perte, losange = perte, carré rouge = Engpass, pointillé = nicht gemessen),
//  sous chaque pastille le nom et le chiffre fort. Les données des pastilles : celles de premium/LeitstandPremium.jsx
//  l.74-90 (`dGlieder`, recopiées sans rien changer), sauf la perte du passage, qui quitte le pied de la pastille pour
//  être écrite SUR LA FLÈCHE (« où sont les flèches ? ») : le trait se termine par une pointe → (rouge quand elle entre dans
//  le goulot). Aucun calcul neuf : `kette`, `soll` viennent de leitstandRechnen. Un clic sur une pastille ouvre le détail
//  d'aujourd'hui (`detail`, gliedAuf de LeitstandPremium) en pleine largeur dessous ; 390 : les pastilles seules (le
//  pied de ZpKette ≤ 560), les flèches, et le chiffre du maillon ouvert sous la frise. Jetons de l'app, aucun px hors 1px.
// ============================================================
import { tt } from "../../../i18n.js";
import { gliedAnzeige } from "../leitstand/kette.js";
import { gliedKlar } from "../leitstand/lageKlar1223.js"; import { KETTE_KLAR_CSS, KetteLeer, KlarZeilen, TelefonListe, GanzeWoche } from "./KetteKlar.jsx"; import { Teil } from "../premium/leitstandBausteine.jsx"; import { chiffresLageAn, ketteGemessen } from "../../../lib/hotfixChiffresLage1215.js";   /* REPRISE 15.12 hotfix:chiffres_lage_1215 (L8) */
import { Zp, ZpKette } from "../premium/Teile.jsx";
import { std } from "../premium/zahlen.js"; import { pruefenAn, pw, mitPruefen, passageText, verlustText, unterSollText } from "../../../lib/hotfixPruefenStattVerlust1215.js";

// Sur la feuille de ZpKette (premium/stil.js l.49-66 et 176-185, intouchée) : le trait d'un maillon part à 17 px du centre
// de la pastille d'avant et s'arrête à 17 px du centre de la sienne, à 21 px du haut (≤ 560 : 15 px, 19 px). La pointe se
// pose au bout de ce trait ; 1 rem = 16 px (index.html), d'où 1.0625rem, 1.375rem (centre du trait de 2), .9375rem, 1.25rem.
// Le losange (pastille de 32, tournée de 45°) atteint 22,6 px du centre (≤ 560 : 19,8) : sa pointe s'arrête à 1.42rem (1.25rem).
export const KETTE_KOPF_CSS = `
.zkk{display:flex;flex-direction:column;gap:var(--tbd-s3);min-width:0}
.zkk>.zp{gap:0}
.zkk .zp-glied:not(:first-child)::after{content:"";position:absolute;top:calc(1.375rem - .375rem);right:calc(50% + 1.0625rem);width:.6rem;height:.75rem;clip-path:polygon(0 0,100% 50%,0 100%);background:var(--tx-muted);pointer-events:none}
.zkk .zp-glied[data-stand=warn]::after{right:calc(50% + 1.42rem);background:color-mix(in oklab,var(--st-gefahr) 60%,var(--tx-muted))}
.zkk .zp-glied[data-stand=gefahr]::after{background:var(--st-gefahr)}
.zkk .zp-glied[data-stand=ungemessen]::after{background:color-mix(in oklab,var(--tx-muted) 45%,transparent)}
.zkk .zp-glied-name{overflow-wrap:break-word;hyphens:auto}
.zkk-pfeile{display:grid;grid-template-columns:repeat(14,minmax(0,1fr));align-items:end;margin:0;padding:0 0 .2rem;list-style:none;min-width:0}
.zkk-pfeile>li{display:flex;justify-content:center;min-width:0;padding:0 .25rem;text-align:center;font-size:var(--fs-xs);font-weight:700;line-height:1.3;color:var(--tx-muted);font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
.zkk-pfeile>li[data-ton=ok]{color:var(--st-ok)}
.zkk-pfeile>li[data-ton=gefahr]{color:var(--st-gefahr)}
.zkk-pfeile>li[data-engpass]{font-weight:800}
.zkk-offen-zahl{display:none;margin:.5rem 0 0;font-size:var(--fs-sm);font-weight:650;color:var(--tx-body);font-variant-numeric:tabular-nums}
.zkk-offen-zahl>b{font-size:var(--fs-xl);font-weight:800;color:var(--tinte)}
@container zp (max-width:35rem){.zkk .zp-glied:not(:first-child)::after{top:calc(1.25rem - .3rem);right:calc(50% + .9375rem);width:.5rem;height:.6rem}.zkk .zp-glied[data-stand=warn]::after{right:calc(50% + 1.25rem)}.zkk-pfeile{display:none}.zkk-offen-zahl{display:block}}
${KETTE_KLAR_CSS}.zkk-detail{min-width:0}
.zls-raster[data-kopf]{grid-template-columns:minmax(0,1fr)}
@container zpl (min-width:62.5rem){.zls-raster[data-kopf]{grid-template-columns:minmax(0,1.25fr) minmax(0,1fr)}.zls-raster[data-kopf]>.zls-rechts{grid-column:auto;display:flex;flex-direction:column}}
`;

const fmt = (h) => std(h);

/** Les pastilles de ZpKette : premium/LeitstandPremium.jsx l.74-90, à l'identique (fuss compris). */
export function dGlieder(kette, soll = {}, offen = null, setOffen = () => {}) {
  return kette.glieder.map((g) => {
    const so = soll[g.nr];
    const stand = !g.gemessen ? "ungemessen" : kette.engpass === g.nr ? "gefahr" : g.nr > 1 && g.verlust ? "warn" : "ok";
    const kl = gliedKlar(g, fmt); const oa = g.offen > 0 ? mitPruefen(gliedAnzeige(g, fmt), g, fmt) : null;
    const fuss = !g.gemessen ? (kl ? tt(kl.kurz) : "") : g.nr === 1 ? (g.geschaetzt ? tt("geschätzt") : "") : oa ? tt(oa.fuss) : g.verlust ? (pruefenAn() ? passageText(g, fmt) : `− ${fmt(g.verlust)}`) : tt(pw("ohne Verlust"));
    return {
      id: g.key, nr: g.nr, name: tt(g.label), stand, gross: oa ? fmt(oa.wert) : g.gemessen ? `${g.geschaetzt && g.nr > 3 ? "≈ " : ""}${fmt(g.wirksam)}` : kl ? tt(kl.wert) : null, wort: !!kl && !/\d/.test(kl.wert), fuss, fussTon: oa && g.nr > 1 ? oa.ton : g.gemessen && g.nr > 1 ? (g.verlust ? "gefahr" : "ok") : undefined,
      offen: offen === g.nr, onClick: () => { setOffen(offen === g.nr ? null : g.nr); },
      aria: `${g.nr}. ${tt(g.label)}: ${oa ? `${fmt(oa.wert)} · ${tt(oa.fuss)}` : g.gemessen ? fmt(g.wirksam) : kl ? [kl.wert, kl.kurz].filter(Boolean).map((x) => tt(x)).join(" · ") : tt("nicht gemessen")}${so && so.nieErreicht && g.gemessen ? ` · ${tt("nie erreicht")}` : ""}`,
    };
  });
}

/**
 * @param kette   leitstandRechnen(...).kette        @param soll  leitstandRechnen(...).soll
 * @param offen / setOffen  le maillon ouvert (état de la vue)
 * @param detail  (g) → le détail d'aujourd'hui (GliedDetail, PremiumDrill, KetteImLeitstand)
 */
export function KetteKopf({ kette, soll = {}, offen = null, setOffen = () => {}, detail = () => null, leer = null, ganz = null, onGehZu = null }) {
  if (!kette || !Array.isArray(kette.glieder)) return null;
  if (leer && !ketteGemessen(kette)) return <KetteLeer satz={leer.satz} css={KETTE_KOPF_CSS} onGehZu={onGehZu} />;   /* LAGE KLAR 23.12 : une phrase, pas sept fois « nicht gemessen » */  const og = offen != null ? kette.glieder.find((g) => g.nr === offen) : null;
  const gl = dGlieder(kette, soll, offen, setOffen);
  const pastillen = gl.map((g) => (g.nr > 1 ? { ...g, fuss: "" } : g));   // la perte du passage passe sur la flèche
  const engpass = kette.engpass ? kette.glieder[kette.engpass - 1] : null;
  const legende = engpass ? `${tt("Engpass")}: ${engpass.nr}. ${tt(engpass.label)} · ${pruefenAn() ? (kette.engpassLuecke != null ? unterSollText(kette.engpassLuecke, tt(engpass.label), fmt) : verlustText(engpass, fmt, kette.glieder[engpass.nr - 2])) : `− ${fmt(kette.engpassLuecke != null ? kette.engpassLuecke : engpass.verlust)}${kette.engpassLuecke != null ? ` ${tt("unter Soll")}` : ""}`}` : chiffresLageAn() && !ketteGemessen(kette) ? tt("Noch keine Stunde gemessen.") : tt("engpassLuecke" in kette ? "Kein Glied liegt unter seinem Soll." : pw("Kein Glied verliert Stunden."));
  const og2 = og ? gl[og.nr - 1] : null;
  return (
    <section className="zpl-karte zkk" aria-label={tt("Die sieben Glieder")} data-anker="zwilling.leitstand.kette" data-kopf="">
      <style>{KETTE_KOPF_CSS}</style>
      <Teil auge="Kette der Stunde" titel={tt("Jede beauftragte Stunde bis in die Bilanz")} />
      <GanzeWoche ganz={ganz} fmt={fmt} /><Zp anker="zwilling.leitstand.kette.frise">
        <ol className="zkk-pfeile" aria-hidden="true">
          {gl.filter((g) => g.nr > 1).map((g) => (
            <li key={g.nr} className="zkk-pfeil" data-von={g.nr - 1} data-nach={g.nr} data-ton={g.stand === "ungemessen" ? "leer" : g.fussTon || "ok"}
              {...(g.stand === "gefahr" ? { "data-engpass": "" } : {})} style={{ gridColumn: `${2 * g.nr - 2} / ${2 * g.nr}` }}>
              {g.fuss}{g.stand === "gefahr" ? ` · ${tt("Engpass")}` : ""}
            </li>
          ))}
        </ol>
        <ZpKette label={tt("Die sieben Glieder")} glieder={pastillen} legende={legende} />
        <TelefonListe glieder={gl} />{og2 ? <p className="zkk-offen-zahl" data-glied={og2.id}>{og2.nr}. {og2.name} · <b>{og2.gross == null ? tt("nicht gemessen") : og2.gross}</b>{og2.fuss ? ` · ${og2.fuss}` : ""}</p> : null}
      </Zp>
      <KlarZeilen kette={kette} fmt={fmt} onGehZu={onGehZu} />{og ? <div className="zkk-detail" data-anker="zwilling.leitstand.kette.offen" data-glied={og.key}>{detail(og)}</div> : null}
    </section>
  );
}
