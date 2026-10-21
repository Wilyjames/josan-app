// ============================================================
//  07.10.2026 · Wortlaut 374, concept §8.1 — LA SOLLBESETZUNG D'UNE BAUSTELLE.
//
//  On décrit une fois l'équipe requise (« 1 × 150 SA, 2 × 100 SI ») ; chaque
//  Schicht de la Baustelle se compare à elle, et une fonction requise qui
//  manque rend la Schicht incomplète (rouge foncé, Wortlaut 374/375), nommée
//  avec ce qui manque : « 100 SI · 1 fehlt ». Une fonction en trop n'est PAS
//  un manque : elle ne colore rien.
//
//  STOCKAGE : `soll` sur le Kasten, `[{ funktion, anzahl }]`, posé seulement
//  quand il en reste une ligne après normalisation (clé `sl` au stockage) ;
//  un Kasten sans Sollbesetzung se relit sans en gagner une.
// ============================================================
import { clean } from "./format.js";
import { normFunktion } from "./funktionen.js";

// 21.10.2026 (Wortlaut 553) — UNE FONCTION SE LIT DANS SON ÉCRITURE OFFICIELLE.
// La Sollbesetzung garde le LIBELLÉ tapé (« 1 × 200 ARB »), et les Schichten
// se relisent dans l'écriture du jour (« 200 HELFER ») : comparés tels quels,
// le Soll ne trouvait plus personne et chaque Schicht se peignait incomplète,
// « 200 ARB · 1 fehlt ». Même défaut depuis BE → BAE (07.10). Les deux côtés
// passent donc par `normFunktion` ; une écriture que le catalogue ne connaît
// pas garde son texte, elle ne disparaît pas du Soll.
const fnLesen = (f) => normFunktion(f) || clean(f);

/** La forme normalisée, ou `null` quand il ne reste rien. Les doublons d'une
 *  même fonction s'additionnent ; un nombre absent, nul ou négatif tombe. */
export function sollNormalisieren(roh) {
  if (!Array.isArray(roh)) return null;
  const summe = new Map();
  for (const x of roh) {
    const f = fnLesen(x && x.funktion);
    const n = Math.floor(Number(x && x.anzahl));
    if (!f || !Number.isFinite(n) || n <= 0) continue;
    summe.set(f, (summe.get(f) || 0) + Math.min(n, 99));
  }
  const out = [...summe].map(([funktion, anzahl]) => ({ funktion, anzahl }));
  return out.length ? out : null;
}

/** Ce qui manque à la Schicht (Kasten `b`, jour `d`) face à sa Sollbesetzung :
 *  `[{ funktion, soll, ist, fehlt }]`, vide quand tout est là. Une personne
 *  compte pour sa Funktion ET sa Zweitfunktion (17.09.2026 : « une personne,
 *  deux fonctions »), et seulement si elle a un nom (l'homme qui part,
 *  Wortlaut 376). */
export function sollAbgleich(b, d) {
  const soll = sollNormalisieren(b && b.soll);
  if (!soll) return [];
  const ist = new Map();
  for (const p of (b.pers || [])) {
    const x = p && p.perDay && p.perDay[d];
    if (!x || !(clean(x.abgerechnet) || clean(x.gemeldet))) continue;
    // DEFAUT S085-1 — UNE PERSONNE NE COMPTE QU UNE FOIS PAR FONCTION.
    // Quand `funktion` et `zweitfunktion` portent LE MEME code — saisie en
    // double, ligne recopiee —, la personne comptait DEUX fois pour cette
    // fonction. Sur un Soll de 2 × 100 SI, un seul homme a « 100 SI /
    // 100 SI » suffisait : `sollAbgleich` rendait [] et le deuxieme homme
    // manquant ne se signalait plus. Un ensemble ote le doublon ; les deux
    // fonctions DIFFERENTES d une personne comptent toujours chacune pour une
    // (17.09.2026, « une personne, deux fonctions »).
    for (const f of new Set([fnLesen(x.funktion), fnLesen(x.zweitfunktion)])) {
      if (f) ist.set(f, (ist.get(f) || 0) + 1);
    }
  }
  const out = [];
  for (const s of soll) {
    const n = ist.get(s.funktion) || 0;
    if (n < s.anzahl) out.push({ funktion: s.funktion, soll: s.anzahl, ist: n, fehlt: s.anzahl - n });
  }
  return out;
}

/** « 1 × 150 SA, 2 × 100 SI » */
export function sollText(soll) {
  return (sollNormalisieren(soll) || []).map((s) => `${s.anzahl} × ${s.funktion}`).join(", ");
}
