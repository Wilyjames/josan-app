// ============================================================
//  Z1 · C-reste (13.12.2026) — R3 : « UN SEUL ÉTAT, TOUS LES ÉCRANS LISENT LA MÊME FILE » (concept A ch. 5 cap. 1,
//  ch. 7 raccordement 1 ; clé zwilling:concept_reste_1213, et la file : zwilling:ein_zustand_1213).
//  La Lage lit déjà la file unique (entscheidungenFuer = file locale + file du serveur, étape 2) et, avec le raccord 7,
//  porte « Mein Zwilling ». Restaient deux écrans qui ne voyaient que le Netz :
//   · « Mein digitaler Zwilling » (vue seule) : sous ses étapes, « Auch in deiner Liste » — ce que la file unique porte
//     pour toi en dehors du Netz (Kompass, assistants de fix4, événements), le même texte, la même Frist. Pas dans la
//     Lage (eingebettet) : le Kompass l'y montre déjà ;
//   · le Netz-Cockpit : « Nichts wartet auf dich » n'est dit que si la file unique est vide pour toi aussi ; sinon
//     « Im Netz wartet nichts — in deiner Liste stehen noch N Punkte. »
//  File non lue (clé de la file éteinte, serveur muet) : rien n'est affirmé, l'écran d'hier. Aucune donnée de paie :
//  le serveur filtre (faits protégés servis aux seuls titulaires), et seuls titre, Frist et sorte sont montrés.
// ============================================================
import { useSyncExternalStore } from "react";
import { tt } from "../../../i18n.js";
import { zustandAn, zustandStand, zustandVersion, zustandAbonnieren, faktAlsEintrag } from "../../zwillingZustand/zustand.js";
import { conceptResteAn } from "./schalter.js";
import { netzAllesErledigtWahr } from "./wahrheit.js";

const QUELLE = Object.freeze({ kompass: "Kompass", assistent: "Assistent", ereignis: "Ereignis" });
const RANG = { rot: 0, orange: 1, info: 2 };
const datumDe = (iso) => (/^\d{4}-\d{2}-\d{2}/.test(String(iso || "")) ? `${String(iso).slice(8, 10)}.${String(iso).slice(5, 7)}.` : "");

/** Les faits ouverts de la file unique pour ce compte, hors étapes du Netz (déjà montrées par l'écran du Netz). */
export function gemeinsamOffen(stand) {
  if (!stand || !Array.isArray(stand.fakten)) return null;
  return stand.fakten.filter((f) => f && f.id && f.quelle !== "netz")
    .map((f) => ({ ...faktAlsEintrag(f, new Set()), quelle: f.quelle }))
    .sort((a, b) => (RANG[a.schwere] ?? 3) - (RANG[b.schwere] ?? 3) || String(a.frist || "9").localeCompare(String(b.frist || "9")));
}

function useGemeinsam(stand) {
  useSyncExternalStore(zustandAbonnieren, zustandVersion, zustandVersion);
  if (stand !== undefined) return gemeinsamOffen(stand);
  return conceptResteAn() && zustandAn() ? gemeinsamOffen(zustandStand()) : null;
}

const CSS = `
.zgl{display:flex;flex-direction:column;gap:var(--tbd-s3,10px);margin:var(--tbd-s4,14px) 0 0;padding:var(--tbd-s4,14px) var(--tbd-s5,18px);border:1px solid var(--linie-weich);border-radius:16px;background:var(--flaeche);color:var(--tinte);min-width:0;container-type:inline-size;container-name:zgl}
.zgl>header{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:4px 12px;min-width:0}
.zgl h3{margin:0;font-size:var(--fs-xl);font-weight:750;letter-spacing:-.01em}
.zgl header small{font-size:var(--fs-sm);color:var(--tx-muted)}
.zgl-zahl{font-size:var(--fs-3xl);font-weight:750;font-variant-numeric:tabular-nums;line-height:1}
.zgl ul{display:grid;grid-template-columns:minmax(0,1fr);gap:8px;margin:0;padding:0;list-style:none}
@container zgl (min-width:900px){.zgl ul{grid-template-columns:repeat(2,minmax(0,1fr))}}
@container zgl (min-width:1500px){.zgl ul{grid-template-columns:repeat(3,minmax(0,1fr))}}
.zgl li{display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:4px 10px;min-width:0;padding:10px 12px;border:1px solid var(--linie-weich);border-radius:12px;background:var(--grund)}
.zgl li i{width:10px;height:10px;border-radius:999px;background:var(--st-info,var(--akzent))}
.zgl li[data-schwere=rot] i{background:var(--st-gefahr)}.zgl li[data-schwere=orange] i{background:var(--st-warn)}
.zgl li b{font-size:var(--fs-md);font-weight:650;overflow-wrap:anywhere}
.zgl li small{grid-column:2/-1;font-size:var(--fs-sm);color:var(--tx-muted)}
.zgl li em{font-style:normal;font-size:var(--fs-sm);font-weight:650;white-space:nowrap;color:var(--tx-body)}
.zgl-mehr{margin:0;font-size:var(--fs-sm);color:var(--tx-muted)}
`;

/** « Auch in deiner Liste » sous « Mein digitaler Zwilling » (vue seule). `stand` : bancs et scènes. */
export function GemeinsameListe({ stand = undefined }) {
  const liste = useGemeinsam(stand);
  if (!liste || !liste.length) return null;
  const n = liste.length;
  return (
    <section className="zgl" data-anker="zwilling.gemeinsame-liste" aria-label={tt("Auch in deiner Liste")}>
      <style>{CSS}</style>
      <header>
        <h3>{tt("Auch in deiner Liste")}</h3>
        <span><span className="zgl-zahl">{n}</span> <small>{tt(n === 1 ? "Punkt aus der gemeinsamen Liste" : "Punkte aus der gemeinsamen Liste")} · {tt("Kompass, Assistenten, Ereignisse")}</small></span>
      </header>
      <ul>
        {liste.slice(0, 9).map((e) => (
          <li key={e.id} data-schwere={e.schwere} data-quelle={e.quelle}>
            <i aria-hidden="true" />
            <b>{tt(e.text)}</b>
            <em>{e.frist ? `${tt("Frist")} ${datumDe(e.frist)}` : ""}</em>
            <small>{tt(QUELLE[e.quelle] || e.quelle)}{e.baustelle ? ` · ${e.baustelle}` : ""}</small>
          </li>
        ))}
      </ul>
      {n > 9 ? <p className="zgl-mehr">{tt("und")} {n - 9} {tt("weitere — alle in der Lage")}</p> : null}
    </section>
  );
}

/** La vue « Mein digitaler Zwilling » avec la file unique (vue seule) ; clé éteinte, ou intégrée à la Lage : l'écran d'hier. */
export function mitGemeinsamerListe(Schirm) {
  function MeinZwillingEinZustand(props) {
    if (!conceptResteAn() || (props && props.eingebettet)) return <Schirm {...props} />;
    return <><Schirm {...props} /><GemeinsameListe /></>;
  }
  return MeinZwillingEinZustand;
}

/** Le texte vide du Netz-Cockpit, vrai (C3 + R3). `leer` : le texte d'hier. */
export function NetzLeerWahr({ sicht, leer, stand = undefined }) {
  const liste = useGemeinsam(stand);
  if (!netzAllesErledigtWahr(sicht)) return tt("Nichts wartet auf dich — aber nicht alles ist erledigt.");
  if (liste && liste.length) return `${tt("Im Netz wartet nichts auf dich — in deiner Liste stehen noch")} ${liste.length} ${tt(liste.length === 1 ? "Punkt." : "Punkte.")}`;
  return leer;
}
