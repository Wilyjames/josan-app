// ============================================================
//  AUTO-RES pour DOK (14.12.2026) — clé concept:kette_im_leitstand_1214 (voir ketteImLeitstand.js). Dans le détail d'un
//  maillon ouvert du Leitstand premium, les composants d'hier de la chaîne d'heures, sans composant d'affichage neuf :
//   n° 20  maillon 7 : LvBeobachter (kettePremium/KettePremium.jsx) — l'enveloppe LV estimée, « geschätzt » ;
//   n° 161 maillon 5 : LnFaktenListe (kettePremium/VertragListe.jsx) — LN-Prüfscore et Postfach-Radar, en heures ;
//   n° 167 maillons 2 à 6 qui perdent des heures : SchichtLv (q3/SchichtLv.jsx) — chaque Schicht et sa position du LV,
//          pour le chantier choisi (le plus touché d'abord) ;
//   n° 194 / 361 tout maillon : RegelkreisFrische (conceptReste/RegelkreisFrische.jsx, sous zwilling:concept_reste_1213 comme
//          hier) — fraîcheur et source de chaque objectif du profil qui tient ce maillon (g.profil). Le Kompass est celui
//          que la Lage passe au Leitstand (ses Aufgaben = `faelle`, null = pas lu → « Quelle antwortet nicht ») ; la liste
//          des règles muettes n'arrive pas jusqu'au Leitstand : elle n'est pas montrée ici.
//  Le cadre et les boutons du kit du Leitstand (zpl-*), jetons --tbd-* (clair et sombre), 390 à 2560.
// ============================================================
import { useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { useMitLnFakten } from "../kettePremium/useLnFakten.js";
import { LvBeobachter } from "../kettePremium/KettePremium.jsx";
import { LnFaktenListe } from "../kettePremium/VertragListe.jsx";
import SchichtLv from "../q3/SchichtLv.jsx";
import RegelkreisFrische from "../conceptReste/RegelkreisFrische.jsx";
import { conceptResteAn } from "../conceptReste/schalter.js";
import { PROFIL_REGELKREISE } from "../etape4/profilRegelkreis.js";
import { q3An } from "../q3/schalter.js";
import { std } from "../premium/zahlen.js"; import { pw } from "../../../lib/hotfixPruefenStattVerlust1215.js";
import { ketteImLeitstandRechnen, baustellenMitVerlust } from "./ketteImLeitstand.js";

export const KIL_CSS = `
.zls-kil{display:flex;flex-direction:column;gap:var(--tbd-s3);margin-top:var(--tbd-s3);padding-top:var(--tbd-s3);border-top:1px solid var(--tbd-line-weich);min-width:0;container-type:inline-size}
.zls-kil h4{margin:0;font-size:var(--tbd-t-xs);font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--tbd-muted)}
.zls-kil p{margin:0;font-size:var(--tbd-t-sm);line-height:1.5;color:var(--tbd-body);overflow-wrap:anywhere}
.zls-kil .zkp-teile{display:flex;flex-direction:column;gap:var(--tbd-s2);margin:0;padding:0;list-style:none;min-width:0}
.zls-kil .zkp-teil{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:.25rem var(--tbd-s3);align-items:center;min-width:0;font-size:var(--tbd-t-sm)}
.zls-kil .zkp-teil>span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--tbd-ink);font-weight:600}
.zls-kil .zkp-teil>b{font-variant-numeric:tabular-nums;white-space:nowrap;font-size:var(--tbd-t-xs);color:var(--tbd-body)}
.zls-kil .zkp-balken{grid-column:1/-1;position:relative;display:flex;height:.5rem;min-width:0;border-radius:99rem;background:var(--tbd-line-weich);overflow:visible}
.zls-kil .zkp-b-ist{background:var(--tbd-ink);border-radius:99rem 0 0 99rem}
.zls-kil .zkp-b-offen{background:repeating-linear-gradient(135deg,var(--tbd-warn) 0 .2rem,var(--tbd-warn-fl) .2rem .4rem)}
.zls-kil .zkp-soll{position:absolute;top:-.25rem;bottom:-.25rem;width:.2rem;margin-left:-1px;border-radius:.15rem;background:var(--tbd-gold)}
.zls-kil .kvl{display:flex;flex-direction:column;gap:var(--tbd-s2);min-width:0}
.zls-kil-wahl{display:flex;flex-wrap:wrap;gap:var(--tbd-s2);margin:0;padding:0;list-style:none;min-width:0}
.zls-kil-wahl .zpl-knopf{max-width:100%;white-space:normal;text-align:left}
.zls-kil-wahl .zpl-knopf b{margin-left:var(--tbd-s2);font-variant-numeric:tabular-nums}
@container (max-width:30rem){.zls-kil .zkp-teil{grid-template-columns:minmax(0,1fr)}.zls-kil .zkp-teil>span{white-space:normal}}
`;

/** Le détail d'un maillon ouvert : ce que la chaîne d'heures y montrait. Rien quand ce maillon n'a rien. */
export function KetteImLeitstand({ g, daten, faelle = null, heute = "", einsaetze = [], gemessen = new Set() }) {
  const mitF = useMitLnFakten(daten);
  const nr = g ? g.nr : 0;
  const { lnFakten, lvBeobachter } = useMemo(() => ketteImLeitstandRechnen(mitF, heute, nr), [mitF, heute, nr]);
  const baustellen = useMemo(() => (q3An() ? baustellenMitVerlust(nr, einsaetze, gemessen).slice(0, 6) : []), [nr, einsaetze, gemessen]);
  const kompass = useMemo(() => ({ gelesen: Array.isArray(faelle), aufgaben: Array.isArray(faelle) ? faelle : [], stumm: [] }), [faelle]);
  const frische = !!(g && g.profil && PROFIL_REGELKREISE[g.profil]) && conceptResteAn();
  const [wahl, setWahl] = useState(null);
  const baustelle = baustellen.some((b) => b.baustelle === wahl) ? wahl : (baustellen[0] ? baustellen[0].baustelle : null);
  if (!lnFakten && !lvBeobachter && !baustelle && !frische) return null;
  return (
    <div className="zls-kil" data-anker="zwilling.leitstand.kette_im_leitstand" data-glied={g.key}>
      <style>{KIL_CSS}</style>
      {frische ? <RegelkreisFrische drole={g.profil} kompass={kompass} /> : null}
      {lvBeobachter ? <LvBeobachter lv={lvBeobachter} /> : null}
      {lnFakten ? <LnFaktenListe g={{ nr: 5, lnFakten }} /> : null}
      {baustelle ? (
        <>
          <h4>{tt("Schichten je Baustelle — mit LV-Position")}</h4>
          {baustellen.length > 1 ? (
            <ul className="zls-kil-wahl" aria-label={tt("Baustelle wählen")}>
              {baustellen.map((b) => (
                <li key={b.baustelle}><button type="button" className="zpl-knopf" data-geste="kette-baustelle" aria-pressed={b.baustelle === baustelle}
                  {...(b.baustelle === baustelle ? { "data-haupt": "" } : {})} onClick={() => setWahl(b.baustelle)}>{b.baustelle}<b>{pw("− ")}{std(b.stunden)}</b></button></li>
              ))}
            </ul>
          ) : null}
          <SchichtLv weeks={mitF ? mitF.weeks : null} baustelle={baustelle} heute={heute} lnState={mitF ? mitF.lnState : null} />
        </>
      ) : null}
    </div>
  );
}
