// M8.ma · nuit 21.11.2026 · lot d'alignement n°148 (M3 q9r8) — DELTA NOMMÉ des bancs qui lisent le texte d'App.jsx / MaPlan.jsx.
// Sous la clé ma:sakra_maid_1121 (AUS par défaut), le compteur « LN fehlt » d'App et la garde « gestes du jour » de MaPlan
// passent au juge maId. Leur texte change ; leur comportement sous AUS ne change pas (banc du lot).
// Comme t36 E1 (_n148-maplan.js) : le banc ramène CES endroits, et SEULEMENT eux, à leur forme d'avant, puis juge comme hier.
// Chaque `neu` doit se trouver EXACTEMENT `anzahl` fois, sinon le banc tombe : le delta ne peut ni masquer une absence
// ni couvrir un double. Lecteurs : audit-perf-20261104/zahlfeld-reste (accord M3 q9r8), ln/__tests__/e5-heute-und-antraege-zaehlen-gleich,
// aud-d07-g2-003-sakra-abgesagt ③ et audit-g2/g2-app-quelle (même ligne de MaPlan).
export const N148_QUELLE = [
  { neu: "const lnFehlt=useMaLnOffen({data,name,antraege,maId:me&&me.id})||[];",
    alt: "const lnFehlt=useMaLnOffen({data,name,antraege})||[];", anzahl: 1 },
  { neu: 'const maLnOffen=useMaLnOffen({data,name,antraege,maId:(!viewAs&&(maId||(konto&&konto.mitarbeiter_id)))||""});',
    alt: "const maLnOffen=useMaLnOffen({data,name,antraege});", anzahl: 1 },
  { neu: '{isToday&&sak&&sakraBinIch(sak,{eins:all,block:e.block,tag:d},name,me&&me.id)&&!abwT&&bst.st!=="abgelehnt"&&(()=>{',
    alt: '{isToday&&sak&&gleicherName(sak.name,name)&&!abwT&&bst.st!=="abgelehnt"&&(()=>{', anzahl: 1 },
];
/** Ramène chaque `neu` à son `alt` ; lève si un `neu` n'apparaît pas exactement `anzahl` fois. */
export function mitN148Delta(text, liste = N148_QUELLE) {
  let t = text;
  for (const { neu, alt, anzahl } of liste) {
    const n = t.split(neu).length - 1;
    if (n !== anzahl) throw new Error(`delta n°148 : « ${neu.slice(0, 60)} » trouvé ${n}× (attendu ${anzahl}×)`);
    t = t.split(neu).join(alt);
  }
  return t;
}
