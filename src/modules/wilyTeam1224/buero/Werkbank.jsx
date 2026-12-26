// ============================================================
//  25.12.2026 · « FRAG WILY » IM TEAM DES BÜROS — LA TABLE DE TRAVAIL (ordre du Chef : « tout ce que Smart et Wily peuvent faire, il faut également l'intégrer dans Team » ; clé team:wily_buero_1225).
//  Au grand écran à droite de la conversation, au téléphone sous les questions de l'accueil. Trois pièces, celles de l'app, montées telles quelles avec le même contrat `ctx` (wilyPlattform1224/ctx.js) :
//   · « Smart » : ce qui attend une décision de ce profil, ses solutions, « Ja, übernehmen », ce qui a été résolu (SmartReiter.jsx) ;
//   · « Aufträge » : ce qui attend un « Ja », ce que Wily a fait, les ordres permanents et les rappels (AuftraegeReiter.jsx) ; « Ansehen » pose la carte dans CETTE conversation ;
//   · « Digitaler Zwilling » : les maisons où quelque chose attend, et les vues qui servent à ce métier (metier.js).
//  Rien n'est calculé, décidé ni écrit ici ; les droits sont ceux de chaque pièce. Ce que Team ne sait pas montrer (« Heute ») s'ouvre sur l'écran « Wily ».
// ============================================================
import { Suspense, useEffect } from "react";
import { faul } from "../../../components/FaulerBildschirm.jsx";
import { tt } from "../../../i18n.js";
import { auftraegeLesen } from "../../../lib/assistent/auftraege.js";
import { KONTO_EREIGNIS } from "../../smart/auftragRepository.js";
import { geraeteSpeicher } from "../../smart/speicher.js";
import { ctxBauen } from "../../wilyPlattform1224/ctx.js";
import { orteVon } from "../../wilyPlattform1224/daten/orte.js";
import { useGemeinsameListe } from "../../wilyPlattform1224/daten/liste.js";
import { HIER_TEAM } from "../../wilyPlattform1224/daten/smartDossier.js";
import { profilVon } from "../../wilyPlattform1224/daten/quellen.js";
import { stadtTuer } from "../../wilyPlattform1224/stadtTuer.js";
import { briefLegen } from "../../wilyPlattform1224/zustand.js";
import "../../wilyPlattform1224/stil/grund.css";
import { TEAM_REITER } from "./Leiste.jsx";
import "./werkbank.css";

const Smart = faul(() => import("../../wilyPlattform1224/SmartReiter.jsx"), { still: true }), Auftraege = faul(() => import("../../wilyPlattform1224/AuftraegeReiter.jsx"), { still: true }), Blick = faul(() => import("../../wilyPlattform1224/Start.jsx"), { still: true });

/** Des portes vers le Zwilling, en pastilles ; aucune : rien. */
export function Links({ l, geh, titel = null, ...p }) {
  if (!l.length) return null;
  return <div className="wtb-links" {...p}>{titel ? <h3>{tt(titel)}</h3> : null}<div>{l.map((x) => <button key={x.id} type="button" className="wtb-ort" data-anker="team.wily.zwilling.link" data-wohin={x.id} onClick={() => geh(x.ziel)}>{tt(x.wort)}</button>)}</div></div>;
}
/** Les maisons où quelque chose attend ce profil, avec leur nombre ; un clic ouvre la ville dessus. */
function Orte({ ctx, geh }) {
  const orte = orteVon(useGemeinsameListe(ctx), profilVon(ctx));
  return orte.length ? <div className="wtb-orte">{orte.map((o) => <button key={o.id} type="button" className="wtb-ort" data-ort={o.id} data-rot={o.rot ? "" : undefined} aria-label={`${tt(o.name)}: ${o.zahl} ${tt(o.zahl === 1 ? "Sache" : "Sachen")}`} onClick={() => geh({ haus: o.id })}><span>{tt(o.name)}</span><b>{o.zahl}</b></button>)}</div> : null;
}

/** Un ordre donné ou fait dans la conversation change le livre sur CETTE page, et personne ne le dit : la liste d'à côté le relit (le signal que ses propres gestes envoient déjà). */
const buchStand = () => { try { return (auftraegeLesen(geraeteSpeicher()) || []).map((a) => `${a.id}:${a.stand}`).join("|"); } catch { return ""; } };
function useBuchFolgt(halter) {
  useEffect(() => {
    let war = buchStand(), t = 0;
    const lies = () => { const neu = buchStand(); if (neu === war) return; war = neu; try { window.dispatchEvent(new CustomEvent(KONTO_EREIGNIS)); } catch { /* hors navigateur */ } };
    const weg = halter.hoere(() => { clearTimeout(t); t = setTimeout(lies, 250); }); return () => { clearTimeout(t); weg(); };
  }, [halter]);
}

/** `ziehe` (team:wily_alles_1226) : le chat ouvre lui-même « Heute » ; absent : l'écran « Wily », comme hier. */
export default function Werkbank({ props, stelle, ziehe = null, halter, links, geh }) {
  useBuchFolgt(halter);
  const ctx = { ...ctxBauen({ props, reiter: "smart", stellen: (satz, mehr) => { if (stelle.current) stelle.current(satz, mehr); },
    setReiter: (id) => { if (id === "stadt") { stadtTuer(ctx); return; } if (ziehe && ziehe.current && TEAM_REITER.includes(id)) { ziehe.current(id); return; } briefLegen({ reiter: id }); if (props.tueren && props.tueren.gehZu) props.tueren.gehZu({ view: "assistent" }); } }), ...(ziehe ? { hier: HIER_TEAM } : {}) };
  return (
    <aside className="wtb-bank" data-anker="team.wily.werkbank" aria-label={tt("Für dich vorbereitet")}>
      {ziehe ? <div className="wpl wtb-teil" data-wpl="start"><Suspense fallback={null}><Blick {...ctx} reiter="start" /></Suspense></div> : null}
      <div className="wpl wtb-teil" data-wpl="smart"><Suspense fallback={null}><Smart {...ctx} /></Suspense></div>
      <div className="wpl wtb-teil" data-wpl="auftraege"><Suspense fallback={null}><Auftraege {...ctx} reiter="auftraege" /></Suspense></div>
      {links.length ? <section className="wtb-teil wtb-stadt" data-anker="team.wily.stadt" aria-label={tt("Digitaler Zwilling")}><h3>{tt("Digitaler Zwilling")}</h3><Orte ctx={ctx} geh={geh} /><Links l={links} geh={geh} data-ort="start" /></section> : null}
    </aside>
  );
}
