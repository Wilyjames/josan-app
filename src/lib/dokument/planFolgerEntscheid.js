// ============================================================
//  R3.4 · 28.10.2026 (perf boot, coordination) — LE MENU ATTEND DE SAVOIR SI
//  LE planFolger LIT LE CATALOGUE.
//  Bank : au 1er démarrage d'un profil LN, les têtes du menu (RPC, ≈ 42 % du
//  catalogue sur Staging) PLUS le catalogue du planFolger pesaient plus que
//  l'ancien catalogue seul (que le menu et le planFolger partageaient par le
//  tampon de lecture). La règle : le planFolger dit, une fois par session, s'il
//  passe (il lira le catalogue) ou s'il saute ; la PREMIÈRE lecture des têtes
//  l'attend (borne `WARTE_MS`) et, s'il passe, dérive les têtes du catalogue
//  — la même lecture, partagée. Sinon (saute, ou rien dit dans la borne) : RPC.
//  Module léger : il reste dans le chunk de la coque.
// ============================================================
export const WARTE_MS = 6000;
let entscheid = null;          // null : rien dit · true : passe · false : saute
let warten = [];
let verbraucht = false;

/** Le planFolger de cette session : `true` = il passe (lit le catalogue). */
export function planFolgerEntscheidMelden(laeuft) {
  if (entscheid !== null) return;
  entscheid = !!laeuft;
  const w = warten; warten = [];
  for (const f of w) f(entscheid);
}

/** Pour la PREMIÈRE lecture des têtes de la session : `true` si le planFolger
 *  passe (dériver du catalogue), `false` sinon (saute, borne dépassée, déjà servi). */
export function katalogFuerKoepfeTeilen(ms = WARTE_MS) {
  if (verbraucht) return Promise.resolve(false);
  verbraucht = true;
  if (entscheid !== null) return Promise.resolve(entscheid);
  return new Promise((res) => {
    const t = setTimeout(() => { warten = warten.filter((f) => f !== fertig); res(false); }, ms);
    const fertig = (e) => { clearTimeout(t); res(e); };
    warten.push(fertig);
  });
}

/** Pour les bancs. */
export function _planFolgerEntscheidVergessen() { entscheid = null; warten = []; verbraucht = false; }
