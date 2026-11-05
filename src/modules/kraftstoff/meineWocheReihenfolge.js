import { montagVonWeekTag } from "../../lib/dates.js";

// ============================================================
//  05.11.2026 · Business-Audit, lot E2 — AUD-D11-410 (côté Verbrauch).
//  Mesuré (g3b, staging) : plan_woche_lesen ×13 à l'ouverture de « Meine
//  Woche ». `nachKw` ne lit que les étiquettes « KW41-2026 » ; les semaines
//  de la maison s'appellent « 02.11-08.11.26 » (weekTagFor) : elles restaient
//  donc toutes dans l'ordre de plan:index — la plus ANCIENNE d'abord — et la
//  boucle lisait une à une les treize semaines avant d'arriver à celle du
//  jour. Dans VerbrauchMeineWoche.jsx, AVANT la boucle : la semaine dont le lundi porte aujourd'hui
//  passe en tête, puis les semaines datées de la plus récente à la plus
//  ancienne ; le reste garde l'ordre de `nachKw` (inchangé). La boucle et sa
//  règle (première semaine qui contient aujourd'hui) ne changent pas : une
//  seule lecture quand la semaine existe. Banc :
//  src/__tests__/audit-e2/aud-d11-410-meine-woche-eine-lesung.test.jsx
// ============================================================
export function heuteZuerst(tags, heute) {
  const liste = Array.isArray(tags) ? tags : [];
  const montagIso = (t) => {
    const d = montagVonWeekTag(t);
    return d ? `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}` : "";
  };
  const plus6 = (iso) => { const d = new Date(iso + "T12:00:00"); d.setDate(d.getDate() + 6); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
  const datiert = [], rest = [];
  for (const t of liste) { const m = montagIso(t); if (m) datiert.push({ t, m }); else rest.push(t); }
  const enthaelt = (x) => !!heute && x.m <= heute && heute <= plus6(x.m);
  datiert.sort((a, b) => (enthaelt(b) - enthaelt(a)) || (a.m < b.m ? 1 : a.m > b.m ? -1 : 0));
  return [...datiert.map((x) => x.t), ...rest];
}
