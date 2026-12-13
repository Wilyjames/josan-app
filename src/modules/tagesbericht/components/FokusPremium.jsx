// ============================================================
//  Z1 HOTFIX 2 (13.12.2026) — « WAS BEI DIR LIEGT » ULTRA PREMIUM (clé zwilling:fokus_premium_1213, AUS par défaut).
//  Plainte de la propriétaire (capture prod) : des cartes par Vorgang de hauteurs disparates laissent des trous ; on ne voit
//  pas pourquoi une étape est chez elle. Ici, sous la clé seulement (AUS : jamais rendu, l'écran d'hier à l'octet) :
//   · groupé par URGENCE, en retard d'abord : Überfällig · Heute · Diese Woche · Später · Ohne Frist (un groupe vide
//     n'est pas rendu), chaque groupe avec son chiffre ;
//   · UNE carte par étape, toutes de la même structure : bandeau de Frist + POURQUOI (« Dein Profil: X », « In Vertretung
//     für X », « Deine Funktion: … ») ; le fil Ablauf → Schritt n von m (points) ; le titre (3 lignes au plus) ; l'action
//     principale en bas, alignée d'une carte à l'autre (grille auto-fill, cartes étirées : aucune case vide dans une rangée) ;
//   · 390 px : cartes empilées ; 1440 px : une ligne alignée par étape ; 1920 et 2560 px (moniteur 21:9 du bureau) : les
//     groupes côte à côte en colonnes (auto-fit : autant de colonnes que de groupes, jamais de colonne étroite ni de trou) ; clair et sombre par les jetons --tbd-*.
//  Les gestes viennent de MeinZwillingFokus (même fonction `aktion`) : rien de neuf côté serveur.
// ============================================================
import { tt } from "../../../i18n.js";
import StartIcon from "../../smart/components/StartIcon.jsx";
import { fokusStufen, fokusGrund, fristText } from "../meinZwillingFokus.js";

export const FOKUS_PREMIUM_CSS = `
.tb-mzf .tb-wbl{display:flex;flex-direction:column;gap:var(--tbd-s6);min-width:0}
.tb-mzf .tb-wbl-stufe{display:flex;flex-direction:column;gap:var(--tbd-s3);min-width:0;container-type:inline-size;container-name:wbl}
@container mzf (min-width:1500px){.tb-mzf .tb-wbl{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,24rem),1fr));align-items:start;gap:var(--tbd-s5)}}
.tb-mzf .tb-wbl-stufe-kopf{display:flex;flex-wrap:wrap;align-items:baseline;gap:var(--tbd-s1) var(--tbd-s3);min-width:0;padding-bottom:var(--tbd-s2);border-bottom:1px solid var(--tbd-line-weich)}
.tb-mzf .tb-wbl-stufe-kopf>h3{display:inline-flex;align-items:center;gap:var(--tbd-s2);margin:0;font-size:var(--tbd-t-lg);font-weight:700;letter-spacing:-.005em;color:var(--tbd-ink)}
.tb-mzf .tb-wbl-stufe-kopf>h3::before{content:"";flex:none;width:10px;height:10px;border-radius:999px;background:var(--tbd-muted)}
.tb-mzf .tb-wbl-stufe[data-stufe=ueberfaellig] .tb-wbl-stufe-kopf>h3::before{background:var(--tbd-gefahr)}
.tb-mzf .tb-wbl-stufe[data-stufe=heute] .tb-wbl-stufe-kopf>h3::before{background:var(--tbd-warn)}
.tb-mzf .tb-wbl-stufe[data-stufe=woche] .tb-wbl-stufe-kopf>h3::before{background:var(--tbd-gold)}
.tb-mzf .tb-wbl-anzahl{display:inline-flex;align-items:center;justify-content:center;min-width:28px;height:28px;padding:0 var(--tbd-s2);box-sizing:border-box;border-radius:999px;background:var(--tbd-bg);border:1px solid var(--tbd-line-weich);color:var(--tbd-ink);font-size:var(--tbd-t-sm);font-weight:700;font-variant-numeric:tabular-nums}
.tb-mzf .tb-wbl-stufe[data-stufe=ueberfaellig] .tb-wbl-anzahl{background:var(--tbd-gefahr-fl);border-color:transparent;color:var(--tbd-gefahr)}
.tb-mzf .tb-wbl-stufe[data-stufe=heute] .tb-wbl-anzahl{background:var(--tbd-warn-fl);border-color:transparent;color:var(--tbd-warn)}
.tb-mzf .tb-wbl-stufe-satz{font-size:var(--tbd-t-sm);color:var(--tbd-body)}
.tb-mzf .tb-wbl-raster{display:flex;flex-direction:column;gap:var(--tbd-s3);margin:0;padding:0;list-style:none;min-width:0}
.tb-mzf .tb-wbl-karte{position:relative;display:grid;grid-template-columns:minmax(0,1fr);grid-template-areas:"wann" "inhalt" "fuss";gap:var(--tbd-s3);min-width:0;box-sizing:border-box;padding:var(--tbd-s4) var(--tbd-s4) var(--tbd-s4) calc(var(--tbd-s4) + 4px);border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r-l);background:var(--tbd-card);box-shadow:var(--tbd-schatten);overflow:hidden;transition:box-shadow var(--tbd-tr),border-color var(--tbd-tr)}
.tb-mzf .tb-wbl-karte::before{content:"";position:absolute;inset:0 auto 0 0;width:4px;background:var(--tbd-line)}
.tb-mzf .tb-wbl-karte[data-status=ueberfaellig]::before{background:var(--tbd-gefahr)}
.tb-mzf .tb-wbl-karte[data-status=heute]::before{background:var(--tbd-warn)}
.tb-mzf .tb-wbl-karte[data-status=woche]::before{background:var(--tbd-gold)}
.tb-mzf .tb-wbl-karte:hover{border-color:var(--tbd-line);box-shadow:var(--tbd-schatten-hoch)}
.tb-mzf .tb-wbl-oben{grid-area:wann;display:flex;flex-wrap:wrap;align-items:center;align-content:flex-start;gap:var(--tbd-s2);min-width:0}
.tb-mzf .tb-wbl-inhalt{grid-area:inhalt;display:flex;flex-direction:column;gap:6px;min-width:0}
.tb-mzf .tb-wbl-frist{display:inline-flex;align-items:center;gap:6px;min-height:26px;padding:0 var(--tbd-s2);border-radius:999px;border:1px solid var(--tbd-line);background:var(--tbd-bg);color:var(--tbd-body);font-size:var(--tbd-t-xs);font-weight:700;font-variant-numeric:tabular-nums;white-space:nowrap}
.tb-mzf .tb-wbl-frist[data-status=ueberfaellig]{border-color:transparent;background:var(--tbd-gefahr-fl);color:var(--tbd-gefahr)}
.tb-mzf .tb-wbl-frist[data-status=heute]{border-color:transparent;background:var(--tbd-warn-fl);color:var(--tbd-warn)}
.tb-mzf .tb-wbl-grund{display:inline-flex;align-items:center;min-width:0;max-width:100%;min-height:26px;padding:0 var(--tbd-s2);box-sizing:border-box;border-radius:999px;background:var(--tbd-gold-blass);color:var(--tbd-gold-tief);font-size:var(--tbd-t-xs);font-weight:650;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.tb-mzf .tb-wbl-grund[data-vertretung]{background:var(--tbd-info-fl);color:var(--tbd-info)}
.tb-mzf .tb-wbl-faden{display:flex;flex-wrap:wrap;align-items:center;gap:var(--tbd-s1) var(--tbd-s3);min-width:0}
.tb-mzf .tb-wbl-ablauf{min-width:0;max-width:100%;font-size:var(--tbd-t-sm);font-weight:600;color:var(--tbd-body);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.tb-mzf .tb-wbl-schritte{display:flex;align-items:center;gap:var(--tbd-s2);min-width:0;font-size:var(--tbd-t-xs);color:var(--tbd-muted);font-variant-numeric:tabular-nums;white-space:nowrap}
.tb-mzf .tb-wbl-punkte{display:flex;align-items:center;gap:4px;margin:0;padding:0;list-style:none;min-width:0;flex:none}
.tb-mzf .tb-wbl-punkte>li{flex:none;width:16px;height:6px;border-radius:999px;background:var(--tbd-line-weich)}
.tb-mzf .tb-wbl-punkte>li[data-stand=fertig]{background:color-mix(in oklab,var(--tbd-gold) 55%,var(--tbd-line-weich))}
.tb-mzf .tb-wbl-punkte>li[data-stand=jetzt]{width:24px;background:var(--tbd-gold)}
.tb-mzf .tb-wbl-titel{margin:0;font-size:var(--tbd-t-md);font-weight:650;line-height:1.4;color:var(--tbd-ink);overflow-wrap:break-word;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden}
.tb-mzf .tb-wbl-meta{margin:0;min-width:0;font-size:var(--tbd-t-xs);color:var(--tbd-muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.tb-mzf .tb-wbl-fuss{grid-area:fuss;display:flex;align-items:center;gap:var(--tbd-s2);min-width:0;padding-top:var(--tbd-s3);border-top:1px solid var(--tbd-line-weich)}
.tb-mzf .tb-wbl-fuss>.tb-mzf-aktion{flex:1 1 auto;margin-left:0;min-width:0}
.tb-mzf .tb-wbl-fuss .tb-mzf-knopf{flex:1 1 auto;min-height:40px;border-color:transparent;background:var(--tbd-ink);color:var(--tbd-card)}
.tb-mzf .tb-wbl-fuss .tb-mzf-knopf:hover:not(:disabled){border-color:transparent;background:color-mix(in oklab,var(--tbd-ink) 84%,var(--tbd-ok));color:var(--tbd-card)}
.tb-mzf .tb-wbl-fuss .tb-mzf-kenntnis{flex:1 1 auto;justify-content:flex-start;gap:var(--tbd-s2);min-height:40px;padding:0;border:0;border-radius:0;color:var(--tbd-body);font-weight:600;letter-spacing:0;white-space:normal}
.tb-mzf .tb-wbl-fuss .tb-mzf-kenntnis::before{content:"i";display:inline-flex;align-items:center;justify-content:center;flex:none;width:20px;height:20px;border-radius:999px;background:var(--tbd-bg);border:1px solid var(--tbd-line);font-size:var(--tbd-t-xs);font-weight:700;color:var(--tbd-body)}
@container wbl (min-width:760px){
.tb-mzf .tb-wbl-karte{grid-template-columns:10rem minmax(0,1fr) 15rem;grid-template-areas:"wann grund fuss" "wann inhalt fuss";grid-template-rows:auto auto;align-items:center;gap:var(--tbd-s2) var(--tbd-s5);padding:var(--tbd-s4) var(--tbd-s5) var(--tbd-s4) calc(var(--tbd-s5) + 4px)}
.tb-mzf .tb-wbl-oben{display:contents}
.tb-mzf .tb-wbl-frist{grid-area:wann;justify-self:start;min-height:30px;padding:0 var(--tbd-s3);font-size:var(--tbd-t-sm)}
.tb-mzf .tb-wbl-grund{grid-area:grund;justify-self:start;align-self:end}
.tb-mzf .tb-wbl-inhalt{align-self:start}
.tb-mzf .tb-wbl-fuss{padding-top:0;border-top:0;padding-left:var(--tbd-s5);border-left:1px solid var(--tbd-line-weich);align-self:stretch}
}
.tb-mzf .tb-wbl-ruhe{display:flex;flex-direction:column;align-items:center;gap:var(--tbd-s3);padding:var(--tbd-s7) var(--tbd-s5);border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r-xl);background:linear-gradient(180deg,color-mix(in oklab,var(--tbd-ok) 6%,var(--tbd-card)),var(--tbd-card) 70%);box-shadow:var(--tbd-schatten);text-align:center}
.tb-mzf .tb-wbl-ruhe-ikon{display:inline-flex;align-items:center;justify-content:center;width:72px;height:72px;border-radius:999px;background:var(--tbd-ok-fl);color:var(--tbd-ok)}
.tb-mzf .tb-wbl-ruhe h3{margin:0;font-size:var(--tbd-t-xl);font-weight:700;color:var(--tbd-ink)}
.tb-mzf .tb-wbl-ruhe p{margin:0;max-width:34rem;font-size:var(--tbd-t-sm);line-height:1.55;color:var(--tbd-body)}
@media(pointer:coarse){.tb-mzf .tb-wbl-fuss .tb-mzf-knopf,.tb-mzf .tb-wbl-fuss .tb-mzf-kenntnis{min-height:var(--tap,44px)}}
@media(max-width:640px){.tb-mzf .tb-wbl{gap:var(--tbd-s5)}.tb-mzf .tb-wbl-karte{padding:var(--tbd-s3) var(--tbd-s3) var(--tbd-s3) calc(var(--tbd-s3) + 4px)}.tb-mzf .tb-wbl-ruhe{padding:var(--tbd-s6) var(--tbd-s4)}}
`;

function Punkte({ nr, anzahl }) {
  const n = Number(nr); const a = Number(anzahl);
  if (!Number.isFinite(n) || !Number.isFinite(a) || a <= 0 || n < 1) return null;
  const teile = Math.min(a, 8);
  return (
    <div className="tb-wbl-schritte" aria-label={`${tt("Schritt")} ${n} ${tt("von")} ${a}`}>
      <ol className="tb-wbl-punkte" aria-hidden="true">
        {Array.from({ length: teile }, (_, i) => <li key={i} data-stand={i + 1 < n ? "fertig" : i + 1 === n ? "jetzt" : "offen"} />)}
      </ol>
      <span>{tt("Schritt")} {n} {tt("von")} {a}</span>
    </div>
  );
}

/** Une carte : pourquoi, le fil Ablauf → étape, le titre, l'action principale. */
function Karte({ e, heute, aktion }) {
  const g = fokusGrund(e);
  const datenAttr = e.art === "netz" ? { "data-vorgang": e.z.vorgang } : e.art === "auftrag" ? { "data-auftrag": e.z.id } : { "data-aufgabe": e.z.aufgabe_id };
  const faden = e.art === "auftrag" ? (e.z.funktion ? `${tt("Auftrag")} · ${e.z.funktion}` : tt("Auftrag")) : e.vorgang;
  const meta = e.art !== "auftrag" && e.z.funktion && !g.text.includes(e.z.funktion) ? `${tt("Funktion")}: ${e.z.funktion}` : "";
  return (
    <li className="tb-wbl-karte" data-status={e.status} data-art={e.art} data-vorgang-name={e.vorgang} {...datenAttr}>
      <div className="tb-wbl-oben">
        <span className="tb-wbl-frist" data-status={e.status}>{fristText(e, heute)}</span>
        <span className="tb-wbl-grund" data-grund="" title={g.text} {...(g.vertretung ? { "data-vertretung": "" } : {})}>{g.text}</span>
      </div>
      <div className="tb-wbl-inhalt">
        <div className="tb-wbl-faden">
          <span className="tb-wbl-ablauf" title={faden}>{faden}</span>
          {e.art !== "auftrag" ? <Punkte nr={e.nr} anzahl={e.anzahl} /> : null}
        </div>
        <h4 className="tb-wbl-titel" title={e.titel}>{e.titel}</h4>
        {meta ? <p className="tb-wbl-meta" title={meta}>{meta}</p> : null}
      </div>
      <div className="tb-wbl-fuss">{aktion(e)}</div>
    </li>
  );
}

/** Le corps premium : les groupes d'urgence. `aktion(e)` rend les gestes de la carte (ceux de MeinZwillingFokus). */
export function FokusStufen({ eintraege = [], heute = "", aktion = () => null }) {
  const stufen = fokusStufen(eintraege);
  return (
    <div className="tb-wbl" data-anker="mein-zwilling.premium" data-premium="ja">
      <style>{FOKUS_PREMIUM_CSS}</style>
      {stufen.map((s) => (
        <section key={s.stufe} className="tb-wbl-stufe" data-stufe={s.stufe} aria-label={`${tt(s.titel)}: ${s.eintraege.length}`}>
          <header className="tb-wbl-stufe-kopf">
            <h3>{tt(s.titel)}</h3>
            <span className="tb-wbl-anzahl">{s.eintraege.length}</span>
            <span className="tb-wbl-stufe-satz">{tt(s.satz)}</span>
          </header>
          <ul className="tb-wbl-raster">
            {s.eintraege.map((e) => <Karte key={e.key} e={e} heute={heute} aktion={aktion} />)}
          </ul>
        </section>
      ))}
    </div>
  );
}

/** L'état vide premium. */
export function FokusRuhe({ titel, satz, zusatz = null, anker = "mein-zwilling.ruhe" }) {
  return (
    <section className="tb-wbl-ruhe" data-anker={anker} data-premium="ja" aria-label={titel}>
      <style>{FOKUS_PREMIUM_CSS}</style>
      <span className="tb-wbl-ruhe-ikon"><StartIcon name="kreishaken" groesse={36} /></span>
      <h3>{titel}</h3>
      <p>{satz}</p>
      {zusatz}
    </section>
  );
}

/** Le composant par défaut : le corps premium (l'audit de rendu le peint sans props ; clé AUS : jamais monté). */
export default FokusStufen;
