// ============================================================
//  PLANSPIEL 1222 · ville-chiffres — « WARTET » N'EST PAS « ÜBERFÄLLIG » (concept V2 6.5). PUR.
//  Le jugement est celui de v2/zeit/zahlen.js#fristStand et #reihenfolge. Les échéances sont celles de l'app :
//   2, 3 : le début de la Schicht (après, la réponse ne sert plus) ;
//   4, 5 : la fin de la Schicht + le délai du Leitstand (conceptReste/totzeit.js : constat 24 h, LN 72 h).
//  Un LN refusé demande une correction, quelle que soit la date. Une étape sans source lue est « zu prüfen », jamais rouge.
// ============================================================
import { fristStand, reihenfolge } from "../../../../v2/zeit/zahlen.js";
import { TOTZEIT_SCHLEIFEN } from "../../../../zwillingRegler/conceptReste/totzeit.js";
import { DROLE_LABEL } from "../../../../../lib/roles.js";
import { GLIEDER, minuten } from "../stunde/_vertrag.js";
import { schichtZeit } from "./zeit.js";

const NACH_H = Object.fromEntries(TOTZEIT_SCHLEIFEN.filter((x) => x.key !== "ruecklauf").map((x) => [x.glied, x.grenzeH]));
export const FRIST_GLIEDER = Object.freeze([2, 3, 4, 5]);
export const fristRegel = (nr) => (nr === 2 || nr === 3 ? "bis zum Beginn der Schicht" : NACH_H[nr] ? `${NACH_H[nr]} Std. nach dem Ende der Schicht` : null);
export const STAENDE = Object.freeze(["ueberfaellig", "korrektur", "wartet", "zu_pruefen", "erledigt", "verloren"]);

/** Une Schicht à un maillon → { stand, faelligAm, text } | null (l'étape ne la concerne pas : perdue avant). */
export function schichtFrist(s, nr, jetzt, { lnStand = null, beobachtbar = true } = {}) {
  const z = schichtZeit(s), st = s.stufen || {}; if (!z) return null;
  for (let k = 2; k < nr; k += 1) if (st[k] === "nein") return null;
  if (nr > 2 && !s.besetzt) return null;
  const faelligAm = nr <= 3 ? z.beginn : z.ende + NACH_H[nr] * 60;
  if (nr === 4 && st[4] === "nein") return { stand: "verloren", faelligAm, text: "als nicht durchgeführt festgestellt" };
  const f = fristStand({ faelligAm, eingegangen: nr === 2 ? s.besetzt && st[2] !== "nein" : st[nr] === "ja", abgelehnt: nr === 5 && lnStand === "abgelehnt",
    beobachtbar: beobachtbar || faelligAm > jetzt, verantwortlich: DROLE_LABEL[GLIEDER[nr - 1].profil] || "" }, jetzt);
  return { stand: f.stand, faelligAm, text: f.text };
}

/** Par maillon : { nr, regel, [stand]: { minuten, liste[{ s, faelligAm }] } } ; `gezaehlt` : seulement les Schichten que compte l'Ist de la gare. */
export function fristenJeGlied(stand, jetzt, { lnStandVon = () => null } = {}) {
  return FRIST_GLIEDER.map((nr) => {
    const g = stand.glieder[nr - 1], sieht = g.messung.ist != null || g.offenStunden != null;
    const aus = { nr, label: g.label, profil: g.profil, regel: fristRegel(nr) };
    for (const k of STAENDE) aus[k] = { minuten: 0, gezaehlt: 0, liste: [] };
    for (const s of stand.schichten) {
      const f = schichtFrist(s, nr, jetzt, { lnStand: lnStandVon(s), beobachtbar: sieht }); if (!f) continue;
      const x = aus[f.stand], m = minuten(s.stunden); x.minuten += m; if (s.gezaehlt) x.gezaehlt += m; x.liste.push({ s, faelligAm: f.faelligAm });
    }
    for (const k of STAENDE) aus[k].liste.sort((a, b) => a.faelligAm - b.faelligAm);
    return aus;
  });
}

/** « Was zuerst? » : ce qui devient irréversible dans l'heure passe devant l'écart le plus grand ; la règle qui a décidé est écrite. */
export function wasZuerst(stand, vorUns, jetzt, n = 5) {
  const faelle = [
    ...vorUns.teams.map((t) => ({ id: t.erste.id, art: "team", team: t, abweichung: t.minuten, unumkehrbarAb: t.beginn })),
    ...stand.glieder.filter((g) => g.messung.abstandStunden > 0 && !g.nochNichtFaellig).map((g) => ({ id: `g${g.nr}`, art: "glied", glied: g, abweichung: minuten(g.messung.abstandStunden), unumkehrbarAb: null })),
  ];
  return reihenfolge(faelle, jetzt).slice(0, n);
}
