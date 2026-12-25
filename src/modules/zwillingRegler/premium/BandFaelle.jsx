// Z1 · D1 (13.12.2026), 24.12 : les lignes de la bande du module, dans leur propre fichier — BandPremium.jsx et BandImBlock.jsx (seite:ein_block_1224) dessinent les mêmes.
import { genauHin } from "../etape5/genauHin1224.js"; import { useState } from "react";
import { tt } from "../../../i18n.js"; import { ausfallVorbei } from "../../../lib/ausfallVorbei1224.js";   // A1 24.12 : pas de remplaçant pour un jour passé
import { warumKette, warumZeilen, fadenObjekt } from "../etape5/gesten.js"; import { BandFaden } from "../conceptReste/FadenPremium.jsx"; import BandReste from "../conceptReste/BandReste.jsx";
import VerbundenKnopf from "../../smart/components/VerbundenKnopf.jsx"; import AbwesenheitErsatz from "../q2/AbwesenheitErsatz.jsx";   // Z1 Q2 ligne 93 (AUS : rien)
import { ZpAktion, ZpListe, ZpZeile, ZpStatus } from "./Teile.jsx"; import { ohneStundenwert } from "../grenzenL7/ohneStundenwert.js";   // L7 (13.12) : « ohne Stundenwert » (AUS : rien)

const MAX = 4;
const tagKurz = (iso) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ""));
  if (!m) return String(iso || "");
  return `${["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"][new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], 12)).getUTCDay()]} ${m[3]}.${m[2]}.`;
};
const SCHWERE = { rot: "gefahr", orange: "warn", info: "info" };
const KETTE_WORT = Object.freeze({ fakt: "Festgestellt", ursache: "Ursache", ungemessen: "Nicht gemessen", ausloeser: "Auslöser", katalog: "Im Katalog", erstes: "Erstes Ereignis" });

export function ZpWarum({ e, schutz }) {
  const k = warumZeilen(warumKette(e, { schutz }), e.text);
  return (
    <details className="zp-warum" data-geste="warum">
      <summary>{tt("Warum?")}</summary>
      <ol className="zp-ursachen" aria-label={tt("Ursachenkette")}>
        {k.map((x, i) => <li key={i} data-art={x.art}><small className="zp-zeile-meta">{tt(KETTE_WORT[x.art])}{x.eig ? ` · ${tt("von der Geschäftsführung gewählt")}` : ""}</small> {tt(x.text)}</li>)}
      </ol>
    </details>
  );
}

/** « Später » et « Dossier öffnen » de Josan sur la ligne du même cas (seite:ein_block_1224). */
const BandGesten = ({ g }) => (g ? <>{g.spaeter ? <ZpAktion art="leise" data-anker="josan-spaeter" onClick={g.spaeter}>{tt("Später")}</ZpAktion> : null}{g.dossier ? <ZpAktion art="leise" data-anker="josan-dossier" onClick={g.dossier}>{tt("Dossier öffnen")}</ZpAktion> : null}</> : null);

/** Ce que le cas touche, quand aucune Baustelle ne le nomme : l'article, le projet (seite:ein_block_1224). */
const objektNamen = (e) => { const l = (Array.isArray(e.objekte) ? e.objekte : []).map((o) => (typeof o === "string" ? o.trim() : "")).filter(Boolean); return l.length > 2 ? `${l.slice(0, 2).join(", ")} +${l.length - 2}` : l.join(", "); };

/** Les cas de cet écran, l'un sous l'autre, chacun avec ses gestes : la bande et EinBlock.jsx dessinent les mêmes lignes. */
export function BandFaelle({ s, faelle, view, drole, welt, go, reste = null, faden = null, gesten = null, mitObjekt = false }) {
  const [alle, setAlle] = useState(false), lohn = s.schutz === "lohn", sicht = alle ? faelle : faelle.slice(0, MAX);
  const hin = (e) => genauHin(e, view, drole), fuehrt = (e) => { const [v, z] = hin(e); return typeof go === "function" && (!!z || (v !== view && v !== ((e && e.sicht) || view))); }, gehe = (e) => { if (typeof go === "function") go(...hin(e)); };   // 24.12 : l'endroit exact (genauHin1224.js) ; sans endroit, pas de bouton, comme hier
  return (
    <>
      <ZpListe label={tt("Was hier ansteht · nach Wirkung")}>
        {sicht.map((e, i) => {
          const objekt = lohn ? null : fadenObjekt(e, s.faden);
          const stand = e.nichtGemessen ? "ungemessen" : SCHWERE[e.schwere] || "info";
          return (
            <ZpZeile key={e.id} erst={i === 0} data-regel={e.regel} vorne={<ZpStatus stand={stand} />}
              titel={`${tt(e.text)}${e.anzahl > 1 && !lohn ? ` ×${e.anzahl}` : ""}`}
              meta={[mitObjekt && !lohn && !e.baustelle ? objektNamen(e) : "", !lohn && (e.baustelle || e.tag) ? [e.baustelle, e.tag ? tagKurz(e.tag) : ""].filter(Boolean).join(" · ") : e.nichtGemessen ? tt("nicht gemessen") : "", ohneStundenwert(e, lohn) ? tt("ohne Stundenwert") : ""].filter(Boolean).join(" · ")}
              rechts={fuehrt(e) ? <ZpAktion art="leise" data-geste="oeffnen" onClick={() => gehe(e)}>{tt("Öffnen")}</ZpAktion> : null}
              mehr={<div className="zp-chips">{reste && reste.an ? <BandReste e={e} schutz={s.schutz} plan={reste.plan} faelle={s.faelle} fakten={reste.fakten} go={go} jetzt={reste.jetzt} /> : <ZpWarum e={e} schutz={s.schutz} />}{e.regel === "ausfall" && e.zwillingVia === "zustand" && !lohn && !ausfallVorbei(e) ? <AbwesenheitErsatz faktId={e.id} /> : null}{objekt ? <VerbundenKnopf objekt={objekt} welt={welt} profil={drole} onGehZu={(a) => { if (typeof go === "function" && a && a.view) go(a.view, a.anker ? { anker: a.anker } : undefined); }} /> : null}{gesten ? <BandGesten g={gesten(e)} /> : null}{faden && !(mitObjekt && reste && reste.an) ? <BandFaden e={e} schutz={s.schutz} reste={faden} faelle={s.faelle} go={go} /> : null}</div>} />
          );
        })}
      </ZpListe>
      {faelle.length > MAX ? <ZpAktion art="sek" breit data-geste="alle" onClick={() => setAlle(!alle)}>{tt(alle ? "Weniger zeigen" : `Alle ${faelle.length} zeigen`)}</ZpAktion> : null}
    </>
  );
}
