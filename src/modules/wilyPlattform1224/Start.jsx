// ============================================================
//  24.12.2026 · DIE PLATTFORM « SMART + WILY » — « START », SOUS LE CHAMP DE WILY : « HEUTE IM BLICK » (plan 10-BAU-APP §4.1).
//  Trois cartes au plus, dans l'ordre de `useBlick` (daten/blick.js) : ce qui est chez la personne, qui est en Einsatz, puis les
//  lignes du jour de son métier. RIEN N'EST COMPTÉ ICI. Une carte ouvre ce qu'elle compte (`onOeffnen`) ; sa ligne Smart fait ce
//  qu'elle dit (`onSmart`). « Alle anzeigen » ouvre la liste entière : l'onglet « Heute ».
//  Une épingle de la scène ouvre ses choses ici, au-dessus des cartes : autant de lignes que son nombre (daten/orte.js#ortSachen),
//  les lignes de la liste commune (zwillingNeu/kern/Karten.jsx), avec le geste que Wily sait faire ; de là, une porte vers sa maison du Zwilling.
//  La liste commune éteinte (sa clé) ou un compte sans profil de bureau : aucune carte, donc rien — ni cadre vide, ni 0.
//  Les props sont le contrat `ctx` (ctx.js#ctxBauen).
// ============================================================
import { useContext, useEffect, useRef } from "react";
import { QueryClientContext } from "@tanstack/react-query";
import { mitGeste } from "../assistent/components/HeuteListe.jsx";
import { Zn, ZnEintrag, ZnGruppe, ZnKnopf } from "../zwillingNeu/kern/Karten.jsx";
import Abschnitt from "./teile/Abschnitt.jsx";
import BlickKarte from "./teile/BlickKarte.jsx";
import BlickPlatz from "./teile/BlickPlatz.jsx";
import { ortGruppe, useBlick, useOrt, wilyAuftrag } from "./daten/index.js";
import { KARTEN_MAX } from "./daten/blick.js";
import { ortWaehlen } from "./daten/ortWahl.js";
import { profilVon, tagWort, zeitVon } from "./daten/quellen.js";

/** Les choses d'une maison : chaque ligne ouvre son endroit ; ce que Wily sait faire est son bouton (la phrase part chez lui, le « Ja » reste à la personne). */
function OrtListe({ ctx, ort }) {
  const { tt, tueren, stellen, kontext } = ctx, ref = useRef(null), n = ort.sachen.length;
  const opt = { profil: profilVon(ctx), jetzt: zeitVon(ctx).getTime(), schreibRechte: (kontext && kontext.schreibRechte) || null };
  const oeffnen = (z) => (tueren && tueren.gehZu ? tueren.gehZu(z) : false), mit = (e) => (wilyAuftrag(e, opt) ? mitGeste(e, opt.profil, (a) => stellen(a.satz), opt) : e);
  useEffect(() => { if (ref.current) ref.current.scrollIntoView({ block: "nearest", behavior: "smooth" }); }, [ort.id]);
  return (
    <div ref={ref} data-anker="wily.ort" data-ort={ort.id} data-zahl={n}>
      <Abschnitt titel={tt(ort.name)} neben={`${n} ${tt(n === 1 ? "Sache" : "Sachen")} ${tt(ort.mitlesen ? "zum Mitlesen" : "bei dir")}`} tat={tt("Im Zwilling öffnen")} onTat={ort.inDerStadt}>
        <Zn>
          <ol className="zn-liste">{ort.sachen.map(({ eintraege: l }) => (l.length > 1
            ? <ZnGruppe wieGestern key={l[0].id} gruppe={ortGruppe(ort.liste, l)} eintraege={l} oeffnen={oeffnen} />
            : <ZnEintrag wieGestern key={l[0].id} eintrag={mit(l[0])} oeffnen={oeffnen} />))}</ol>
          <ZnKnopf onClick={ort.schliessen}>{tt("Schließen")}</ZnKnopf>
        </Zn>
      </Abschnitt>
    </div>
  );
}

function HeuteImBlick(ctx) {
  const { tt, setReiter } = ctx, karten = useBlick(ctx), ort = useOrt(ctx);
  useEffect(() => () => ortWaehlen(null), []);   // « Start » quitté : plus aucune épingle ouverte
  if (!karten.length) return null;
  const leer = karten[0].stand === "laedt" ? Math.max(0, KARTEN_MAX - karten.length) : 0;   // la liste se lit encore : la rangée garde ses trois places, rien ne se déplace quand les nombres arrivent
  return (
    <>
      {ort ? <OrtListe ctx={ctx} ort={ort} /> : null}
      <Abschnitt titel={tt("Heute im Blick")} neben={tagWort(ctx)} tat={tt("Alle anzeigen")} onTat={() => setReiter("heute")}>
        <div className="wpl-blick" data-anker="wily.blick" data-karten={karten.length}>{karten.map((k) => <BlickKarte key={k.id} {...k} />)}{Array.from({ length: leer }, (_, i) => <BlickPlatz key={`platz-${i}`} />)}</div>
      </Abschnitt>
    </>
  );
}

/** Le mot de bienvenue de l'app répète le salut de la scène : il se tait tant que « Start » est là (comme l'écran du premier jour, App.jsx).
 *  Sans la source de données de l'app (rendu statique d'un banc), le chapitre se tait au lieu de tomber (comme LageZiele.jsx). */
export default function Start(ctx) {
  return <><style>{".wtoast{display:none}"}</style>{useContext(QueryClientContext) ? <HeuteImBlick {...ctx} /> : null}</>;
}
