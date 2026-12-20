// ============================================================
//  C2-MA-OPTIONEN · MaOptionen.jsx — concept 10.5 (l. 804) : sur la carte MA, « signaler un empêchement » et « demander une
//  clarification » comme options DIRECTES (audit AUDIT-10-5-12, lot L4).
//  Clé concept:v2_ma_optionen_1219 (AUS : `maOptionenDazu` rend null — rien monté, rien lu).
//  Chaque option ouvre le GESTE RÉEL existant de l'app, passé par l'hôte dans `q` :
//    « Verhinderung melden » → q.onTab("antr") : l'écran Anträge de l'app Mitarbeiter (Krankmeldung, Sonstiger Antrag…) ;
//    « Rückfrage stellen »  → q.onChat()       : le Team-Chat de l'app Mitarbeiter.
//  La V2 n'écrit rien, n'envoie rien, ne crée aucun Antrag : elle ouvre l'écran. Aucun motif d'absence n'est demandé ni affiché.
//  Geste absent (q sans onTab / onChat) → bouton désactivé, avec la raison. Vue empruntée (nurLesen) : rien.
//  Monté par le relais de la carte terrain (V2TerrainMa.jsx#v2TerrainHeld, ligne existante complétée).
// ============================================================
import { tt } from "../../../../i18n.js";
import { maOptionenAn } from "./schalter.js";

export const ANTRAG_TAB = "antr";
export const MA_OPTIONEN_TEXTE = Object.freeze({
  titel: "Etwas passt nicht?",
  verhinderung: "Verhinderung melden", verhinderungSub: "Öffnet deine Anträge",
  rueckfrage: "Rückfrage stellen", rueckfrageSub: "Öffnet den Team-Chat",
  fehlt: "Gerade nicht möglich",
});

/** Le modèle (pur) : les deux options, chacune avec son geste réel ou `null` s'il manque. */
export function maOptionen(q) {
  const onTab = q && typeof q.onTab === "function" ? q.onTab : null;
  const onChat = q && typeof q.onChat === "function" ? q.onChat : null;
  return [
    { id: "verhinderung", wort: MA_OPTIONEN_TEXTE.verhinderung, sub: MA_OPTIONEN_TEXTE.verhinderungSub, geste: onTab ? () => onTab(ANTRAG_TAB) : null },
    { id: "rueckfrage", wort: MA_OPTIONEN_TEXTE.rueckfrage, sub: MA_OPTIONEN_TEXTE.rueckfrageSub, geste: onChat ? () => onChat() : null },
  ];
}

const IKON = {
  verhinderung: <><circle cx="10" cy="10" r="7" fill="none" stroke="currentColor" strokeWidth="1.6" /><path d="M5.2 14.8l9.6-9.6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></>,
  rueckfrage: <><path d="M3.5 4.5h13v8.5h-7l-3.5 3v-3h-2.5z" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" /><path d="M8.3 7.4a1.8 1.8 0 1 1 2.4 1.7c-.5.2-.7.5-.7 1v.3" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" /><circle cx="10" cy="11.6" r=".7" fill="currentColor" /></>,
};

export const MAO_CSS = `
.v2mao{margin:-.25rem 0 .75rem}
.v2mao h4{margin:0 0 .5rem;font-size:var(--fs-sm);font-weight:700;color:var(--tx-muted)}
.v2mao-reihe{display:grid;grid-template-columns:1fr 1fr;gap:.5rem}
.v2mao-k{display:flex;align-items:center;gap:.5rem;min-height:2.75rem;width:100%;padding:.5rem .75rem;border:1px solid var(--linie);border-radius:.875rem;background:var(--flaeche);color:var(--tinte);font:inherit;text-align:left;cursor:pointer}
.v2mao-k:hover{border-color:var(--akzent)}
.v2mao-k:focus-visible{outline:.125rem solid var(--fokus,var(--akzent-tx));outline-offset:.125rem}
.v2mao-k:disabled{opacity:.55;cursor:not-allowed}
.v2mao-k svg{flex:none;width:1.25rem;height:1.25rem;color:var(--akzent-tx)}
.v2mao-k b{display:block;font-size:var(--fs-sm);font-weight:700}
.v2mao-k small{display:block;font-size:var(--fs-xs);color:var(--tx-muted)}
@media (max-width:22rem){.v2mao-reihe{grid-template-columns:1fr}}
`;

/** La vue (pure, testable) : deux boutons, mot + icône, cibles ≥ 2.75rem, en bas de la carte (zone du pouce). */
export function MaOptionenKarte({ optionen }) {
  if (!optionen || !optionen.length) return null;
  return (
    <section className="v2mao" aria-label={tt(MA_OPTIONEN_TEXTE.titel)} data-anker="v2.ma.optionen">
      <style>{MAO_CSS}</style>
      <h4>{tt(MA_OPTIONEN_TEXTE.titel)}</h4>
      <div className="v2mao-reihe">
        {optionen.map((o) => (
          <button key={o.id} type="button" className="v2mao-k" data-geste={`v2mao-${o.id}`} disabled={!o.geste}
            title={o.geste ? undefined : tt(MA_OPTIONEN_TEXTE.fehlt)} onClick={() => { if (o.geste) o.geste(); }}>
            <svg viewBox="0 0 20 20" aria-hidden="true">{IKON[o.id]}</svg>
            <span><b>{tt(o.wort)}</b><small>{tt(o.sub)}</small></span>
          </button>
        ))}
      </div>
    </section>
  );
}

/** Le relais (appelé par V2TerrainMa.jsx#v2TerrainHeld). Clé AUS ou vue empruntée : null. */
export function maOptionenDazu(p = {}) {
  if (!maOptionenAn() || !p || p.nurLesen || (p.q && p.q.nurLesen)) return null;
  return <MaOptionenKarte optionen={maOptionen(p.q)} />;
}
