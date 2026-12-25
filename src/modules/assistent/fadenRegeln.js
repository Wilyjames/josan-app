// ============================================================
//  11.11.2026 · AUDIT DU MODULE — LES RÈGLES DU FIL, À PART DE L'ÉCRAN.
//
//  Quatre décisions que `AssistentFrage.jsx` prenait dans son rendu, et qui
//  étaient fausses dans un cas chacune. Elles vivent ici, pures, pour qu'un
//  banc les mesure sans DOM (banc : `__tests__/audit-1111-faden-regeln`).
// ============================================================
import { kontoHandelnAn } from "./handelnKonto.js";
import { gefallenerSchritt } from "../../lib/assistent/auftragLauf.js";

const txt = (v) => String(v == null ? "" : v);

/**
 *  LA PHRASE QUE LE MOTEUR A LUE. Une question reformulée par l'IA garde à
 *  l'écran les mots de la personne (`text`), mais la lecture (`verstanden`,
 *  les précisions) est celle de la phrase reformulée (`kiSatz`). Corriger ou
 *  préciser sur les mots d'origine reposait la phrase que le moteur n'avait
 *  PAS comprise : la correction se perdait et l'IA repartait.
 */
export const lesartSatz = (eintrag) => txt(eintrag && (eintrag.kiSatz || eintrag.satz || eintrag.text));

/**
 *  Où `stueck` se trouve dans `satz`, sans égard à la casse — SANS passer
 *  toute la phrase en minuscules : « İ » (turc, une des six langues) devient
 *  DEUX caractères en minuscules, et tout ce qui suit glissait d'un cran.
 */
export function stelleOhneCase(satz, stueck) {
  const s = txt(satz), a = txt(stueck), klein = a.toLowerCase();
  if (!a) return -1;
  for (let i = 0; i + a.length <= s.length; i++) {
    if (s.slice(i, i + a.length).toLowerCase() === klein) return i;
  }
  return -1;
}

/** La question avec le morceau corrigé à sa place ; ajouté au bout quand le
 *  morceau ne s'y trouve pas mot pour mot. */
export function korrigierteFrage(satz, alt, neu) {
  const s = txt(satz), a = txt(alt), n = txt(neu);
  const i = stelleOhneCase(s, a);
  return i < 0 ? `${s} ${n}` : s.slice(0, i) + n + s.slice(i + a.length);
}

/**
 *  « War das hilfreich? » se pose sous une RÉPONSE. L'attente de l'IA
 *  (« Josan denkt nach … ») porte `art: "antwort"` pour se peindre comme une
 *  réponse, mais ce n'en est pas une : on ne juge pas une attente.
 */
export const zeigtRueckmeldung = (x) => !!(x && x.f && x.f.art === "antwort" && !x.denkt);

/**
 *  CE QUE L'ÉCRAN DIT APRÈS « Ja, fragen » (le relais, SMART §7.3).
 *
 *  Le livre des ordres rend `{ ok, refus, bericht, spur }`. L'écran en
 *  faisait `{ ok, art: "relais", refus }` — et sa ligne de résultat ne sait
 *  dire que `art: "meldung"` ou un `refus` : un relais PARTI ne montrait
 *  rien, et un relais REFUSÉ par une porte non plus (le motif est dans
 *  l'étape tombée du compte rendu, pas dans `refus`). Le bouton paraissait
 *  mort dans les deux cas.
 */
export function relaisErgebnis(r) {
  const bericht = r && Array.isArray(r.bericht) ? r.bericht : [];
  if (r && r.ok) return { ok: true, art: "meldung", spur: r.spur !== false, refus: null, bericht };
  const gefallen = [gefallenerSchritt(bericht)].find((b) => b && b.refus && b.refus.text);
  const refus = (r && r.refus && r.refus.text ? r.refus : null) || (gefallen ? gefallen.refus : null)
    || { code: "tuer_verweigert", text: "Die Tür hat den Schritt abgelehnt." };
  return { ok: false, art: "relais", spur: false, refus, bericht };
}

/**
 *  DIE UNTERHALTUNG (MA-2, 24.12.2026) — la bulle garde les mots de la personne (« und am Dienstag? ») ; `satz` est la phrase que Josan a posée.
 *  `worte` : phrase posée → mots dits. Une entrée reposée à la même place (`ersetzt`) garde les siens.
 */
export function mitWorten(neu, alt, worte) {
  if (!Array.isArray(neu) || !worte || !worte.size) return neu;
  const vor = new Map((alt || []).filter((x) => x && x.satz).map((x) => [x.id, x]));
  return neu.map((x) => { if (!x || x.satz || (alt || []).includes(x)) return x; const v = vor.get(x.id), z = v ? (x.text === v.satz ? v.text : null) : worte.get(x.text); return z && z !== x.text ? { ...x, satz: x.text, text: z } : x; });
}

/** « Schick Max Muster eine Nachricht: … » : l'ordre se lit dans ce qui précède le texte. Le texte peut parler d'une absence ou d'un Einsatz sans devenir un autre ordre. null : pas une telle phrase. */
export const briefKopf = (satz) => { const m = /^(Schick .+? eine Nachricht): \S/u.exec(txt(satz)); return m && !/^Schick (?:den |der )?(?:Mitfahrern?|Besatzung)(?!\p{L})/iu.test(m[1]) && kontoHandelnAn() ? m[1] : null; };   // die Mitfahrer eines Autos sind nicht die eine Person (S5 25.12) : « Besatzung informieren »
