// ============================================================
//  C2-CSS-RESSOURCEN P6b (22.12.2026, compte 2 ; choix (a) de COORD2 07:01Z) — LISTE FERMÉE des compléments de
//  css:v2_reiter_ohne_emoji_1222 dans les hôtes épinglés par d'autres lots (legacy/App.jsx, KraftstoffLeitstand.jsx,
//  UnterkunftBereich.jsx, KraftstoffBereich.jsx). Un complément = l'emoji d'un onglet .seg2 écrit `{reiterEmoji("📥 ")}` au lieu
//  de `📥 `, plus UNE ligne d'import complétée (` import { reiterEmoji } from "…/ohneEmoji1222.js";` en fin de ligne).
//  Les gardes des autres lots comparent `ohneReiterEmoji(aujourd'hui)` à leur base : seuls CES compléments, dans CET ordre et
//  en CE nombre, sont retirés ; tout autre écart reste ROUGE. Un appel en plus, en moins, déplacé ou un emoji changé → l'aide
//  lève (« complément inconnu ») : la garde tombe. Rien n'est lu en base ; aucune paie.
// ============================================================
const IMP = (rel) => ` import { reiterEmoji } from "${rel}/ohneEmoji1222.js";`;
export const REITER_HOTE = Object.freeze({
  "src/legacy/App.jsx": Object.freeze({ imp: IMP("../lib"), reiter: Object.freeze(["📍 ", "📷 ", "📉 ", "⚖️ ", "📄 ", "🏗 ", "🏢 "]) }),
  "src/modules/kraftstoff/components/KraftstoffLeitstand.jsx": Object.freeze({ imp: IMP("../../../lib"),
    reiter: Object.freeze(["📥 ", "⇄ ", "⛽ ", "🧾 ", "🛠 ", "↩ ", "📤 ", "📈 ", "🧭 ", "⚙ "]) }),
  "src/modules/unterkunft/components/UnterkunftBereich.jsx": Object.freeze({ imp: IMP("../../../lib"),
    reiter: Object.freeze(["🧭 ", "📊 ", "🏠 ", "🏗 ", "📄 ", "📅 ", "📍 ", "🛏 ", "📥 "]) }),
  "src/modules/kraftstoff/components/KraftstoffBereich.jsx": Object.freeze({ imp: IMP("../../../lib"), reiter: Object.freeze(["⛽ "]) }),
});
// ============================================================
//  HOTFIX h93c (22.12.2026, compte 2 ; AU-8.2 « Ersatz vorbereiten » ne défait plus ce qu'un collègue vient de changer, commit
//  95c68090306) — 2e LISTE FERMÉE : les SIX compléments de src/legacy/App.jsx, mot pour mot [après, avant]. Six lignes EXISTANTES
//  complétées (96, 377, 2411, 3062, 6936, 12232 : deux imports, `wocheNachziehen`, ses deux passages de props, `onNachziehen` de
//  l'Ersatzkette), aucune ajoutée ; ni motif, ni plage. `ohneReiterEmoji` les défait AVANT les onglets : les six présents, chacun
//  UNE fois → retirés ; aucun (le fichier d'avant le hotfix) → inchangé ; tout autre compte (cinq sur six, un doublon, un
//  complément réécrit) → l'aide lève. Une 7e ligne changée reste dans le texte rendu : la garde qui compare tombe.
//  Banc : komplemente-1222.test.js ④. Rien n'est lu en base ; aucune paie.
// ============================================================
export const AU82_HOTE = Object.freeze({
  "src/legacy/App.jsx": Object.freeze([
    Object.freeze(["umbasierteKonflikteVerwerfen, wocheNachgezogen } from \"../lib/planAntwortUebernehmen.js\";",
      "umbasierteKonflikteVerwerfen } from \"../lib/planAntwortUebernehmen.js\";"]),
    Object.freeze(["planungBackendBereit, wochenLesen, planBasis } from \"../data/repositories/planung.js\";",
      "planungBackendBereit, wochenLesen } from \"../data/repositories/planung.js\";"]),
    Object.freeze(["return{...d,weeks};});},[toast]);const wocheNachziehen=useCallback((tag,gesendet,antwort)=>setData(d=>wocheNachgezogen(d,tag,gesendet,planBasis(tag)||antwort,saveT.current)),[]);   /* AU-8.2 (22.12) : une porte hors de la file (Ersatzkette) a écrit la semaine ; ce qu un collègue y avait déjà changé vient à l écran, sinon l enregistrement suivant le défaisait. Pas un geste : ni bandeau, ni jugement du contrat */",
      "return{...d,weeks};});},[toast]);"]),
    Object.freeze(["planKonflikte,setPlanKonflikte,wocheNachziehen,",
      "planKonflikte,setPlanKonflikte,"]),
    Object.freeze(["planKonflikte,setPlanKonflikte,wocheNachziehen=null,oeffneZiel=null,",
      "planKonflikte,setPlanKonflikte,oeffneZiel=null,"]),
    Object.freeze(["z.uebernehmen(w);})} onNachziehen={(gesendet,wo)=>{if(wocheNachziehen)wocheNachziehen(weekTag,gesendet,wo);}}/* M3 audit-fix 08.12 (6)",
      "z.uebernehmen(w);})}/* M3 audit-fix 08.12 (6)"]),
  ]),
});
const RUF = /\{reiterEmoji\("([^"]*)"\)\}/g;
const norm = (p) => String(p || "").replace(/\\/g, "/");
/** L'hôte nommé par ce chemin (relatif ou absolu), ou null. */
export function reiterHost(pfad) {
  const p = norm(pfad);
  const k = Object.keys(REITER_HOTE).find((h) => p === h || p.endsWith(`/${h}`));
  return k ? REITER_HOTE[k] : null;
}
/** La liste AU-8.2 de l'hôte nommé par ce chemin (relatif ou absolu), ou null. */
export function au82Host(pfad) {
  const p = norm(pfad);
  const k = Object.keys(AU82_HOTE).find((h) => p === h || p.endsWith(`/${h}`));
  return k ? AU82_HOTE[k] : null;
}
/** Le texte d'avant le hotfix h93c : les six compléments AU-8.2 retirés (tous présents, chacun UNE fois). Hors hôte, ou aucun
 *  complément → inchangé. Tout autre compte (cinq sur six, un doublon, un complément réécrit) → lève. */
export function ohneAu82(text, pfad) {
  const l = au82Host(pfad);
  const t = String(text);
  if (!l) return t;
  const n = l.map(([neu]) => t.split(neu).length - 1);
  if (n.every((x) => x === 0)) return t;
  if (n.some((x) => x !== 1)) throw new Error(`${pfad} : complément inconnu du hotfix h93c AU-8.2 (présents ${JSON.stringify(n)}, attendu ${l.length} fois 1)`);
  return l.reduce((s, [neu, alt]) => s.replace(neu, () => alt), t);
}
/** Une LIGNE de diff (sans son « + ») : les compléments AU-8.2 qu'elle porte retirés. */
export function zeileOhneAu82(zeile, pfad) {
  const l = au82Host(pfad);
  let z = String(zeile);
  if (!l) return z;
  for (const [neu, alt] of l) if (z.includes(neu)) z = z.replace(neu, () => alt);
  return z;
}
/** Le texte d'hier : les compléments connus retirés (AU-8.2 d'abord, puis les onglets). Hors hôte → inchangé. Texte d'hier (aucun
 *  complément) → inchangé. Compléments présents mais pas EXACTEMENT ceux de la liste (nombre, ordre, emoji, import) → lève. */
export function ohneReiterEmoji(text, pfad) {
  const h = reiterHost(pfad);
  const t = ohneAu82(text, pfad);
  if (!h) return t;
  const rufe = [...t.matchAll(RUF)].map((m) => m[1]);
  const imp = t.split(h.imp).length - 1;
  if (rufe.length === 0 && imp === 0) return t;
  if (imp !== 1 || rufe.length !== h.reiter.length || rufe.some((e, i) => e !== h.reiter[i])) {
    throw new Error(`${pfad} : complément inconnu de css:v2_reiter_ohne_emoji_1222 (import ×${imp}, onglets ${JSON.stringify(rufe)})`);
  }
  return t.replace(h.imp, "").replace(RUF, (_, e) => e);
}
/** Une LIGNE de diff (sans son « + ») : les compléments connus retirés (emoji de la liste de cet hôte seulement). */
export function zeileOhneReiterEmoji(zeile, pfad) {
  const h = reiterHost(pfad);
  if (!h) return au82Host(pfad) ? zeileOhneAu82(zeile, pfad) : zeile;
  return zeileOhneAu82(zeile, pfad).replace(h.imp, "").replace(RUF, (m, e) => (h.reiter.includes(e) ? e : m));
}
/** Les compléments au format des listes fermées [neu, alt] (outil K-R8, _komplemente.js) : l'import, puis chaque appel connu,
 *  puis les six compléments AU-8.2 de l'hôte s'il en porte. */
export function reiterKomplementListe(pfad) {
  const h = reiterHost(pfad);
  const au = (au82Host(pfad) || []).map(([neu, alt]) => [neu, alt]);   // hotfix h93c : les six compléments AU-8.2, même format [neu, alt]
  if (!h) return au;
  return [[h.imp, ""], ...[...new Set(h.reiter)].map((e) => [`{reiterEmoji("${e}")}`, e]), ...au];
}
