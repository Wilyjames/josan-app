// ============================================================
//  21.11.2026 · CONF2-1 (b) — LA RÉPONSE DONNÉE HORS LIGNE REPASSE PAR LA
//  PORTE DU PLAN.
//
//  Hors ligne, la réponse du Mitarbeiter est écrite dans `state:conf2` et
//  attend dans la file de `storage.js`, qui renvoie la VALEUR telle quelle
//  des heures après — sous la clé de position d'alors. Si la Disposition a
//  renuméroté entre-temps, elle se perdait ou se posait sur la voisine.
//
//  Ici : chaque réponse (ou « Ganze Woche ») partie en file est NOTÉE sur
//  l'appareil (le geste, pas la valeur). Au retour du réseau, avant le renvoi
//  de `state:conf2`, la porte (`aufRejeuTor`) relit la semaine du magasin :
//   · tous les gestes désignent encore leur Schicht : la file part comme hier ;
//   · plan illisible : la clé attend le tour suivant ;
//   · un seul a bougé ou ne se retrouve plus : la saisie en file est retirée
//     (Papierkorb de la file) et CHAQUE geste est rejoué par
//     `bestaetigungRepository.antwort` / `wocheBestaetigen` — la même porte
//     qu'en ligne : clé du moment, ou refus « Der Plan wurde geändert — bitte
//     neu ansehen », dit au Mitarbeiter par sa cloche. Rien au hasard.
//  Seul le compte Mitarbeiter est couvert : la file d'un poste de Disposition
//  porte d'autres gestes sur `state:conf2` que des réponses ; elle part comme
//  hier.
//
//  RÉSERVE DE LA REVUE CTRL (21.11) — LA PORTE NE RETIRE LA FILE QUE SI SES
//  GESTES NOTÉS COUVRENT TOUT L'ÉCART. Retirer l'entrée et ne rejouer que les
//  gestes notés perdait tout ce que la file portait d'autre (une réponse hors
//  ligne donnée clé éteinte, une écriture de `state:conf2` hors de la porte).
//  Chaque geste noté porte donc l'empreinte de la saisie en file JUSTE AVANT
//  lui (`vor` ; `null` : rien n'attendait, la saisie naît de ce geste sur la
//  valeur lue) et JUSTE APRÈS (`nach`). Les notes couvrent tout l'écart si
//  elles forment une chaîne sans trou : la première part de `null`, chacune
//  repart de l'empreinte laissée par la précédente, et la dernière est
//  l'empreinte de la saisie qui attend maintenant. Un seul maillon manquant :
//  la porte ne juge pas, l'entrée reste TELLE QUELLE et la file part comme
//  hier. Rien ne peut être perdu.
// ============================================================
import { ausstehendeSchreibungen, aufRejeuTor, ausstandFuerTorNehmen, ausstandSaisieFuerTor } from "../../lib/storage.js";
import { verlaufAkteur } from "../../lib/verlauf.js";
import { einsatzAmPlan, planWocheLesen, PLAN_GEAENDERT_TEXT } from "./planTor.js";
import { planTorAn } from "./planTorSchalter.js";

const CONF2 = "state:conf2";
export const OHNE_NETZ_KEY = "v2:bestaetigung:antwort_ohne_netz";
let imSpeicher = [];
const lesen = () => {
  try { const r = JSON.parse(localStorage.getItem(OHNE_NETZ_KEY) || "null"); if (Array.isArray(r)) return r; } catch { /* pas de localStorage : la mémoire de l'onglet */ }
  return imSpeicher;
};
const schreiben = (l) => {
  imSpeicher = l;
  try { if (l.length) localStorage.setItem(OHNE_NETZ_KEY, JSON.stringify(l)); else localStorage.removeItem(OHNE_NETZ_KEY); } catch { /* idem */ }
};
const wartet = () => { try { return ausstehendeSchreibungen().some((x) => x.key === CONF2); } catch { return false; } };
const istMa = () => { const a = verlaufAkteur(); return !!a && String(a.drole || "").trim() === "mitarbeiter"; };
const von = () => { const a = verlaufAkteur() || {}; return String(a.maId || a.name || ""); };

/** L'empreinte d'une saisie en file (longueur + djb2) ; `null` : rien n'attend. */
const abdruck = (json) => { if (typeof json !== "string") return null; let h = 5381; for (let i = 0; i < json.length; i++) h = ((h << 5) + h + json.charCodeAt(i)) | 0; return json.length + ":" + (h >>> 0).toString(36); };
const saisie = () => { try { return ausstandSaisieFuerTor(CONF2); } catch { return null; } };
/** JUSTE AVANT l'écriture d'un geste : l'empreinte de ce qui attend déjà (`null` : rien). AUS, ou pas un Mitarbeiter : `undefined`, rien n'est lu. */
export function ohneNetzVorher() {
  if (!planTorAn() || !istMa()) return undefined;
  return abdruck(saisie());
}
/** Les notes couvrent-elles TOUT ce que la saisie `json` porte ? Une chaîne sans trou, de `null` à l'empreinte de `json`. */
export function notenDeckenAlles(noten, json) {
  if (!Array.isArray(noten) || !noten.length || typeof json !== "string") return false;
  let stand = null;
  for (const g of noten) { if (!g || g.vor !== stand || typeof g.nach !== "string") return false; stand = g.nach; }
  return stand === abdruck(json);
}

/** Après une écriture réussie : si elle attend dans la file, le geste est noté, avec l'empreinte de la file avant (`vor`) et après lui. */
export function ohneNetzMerken(art, args, ts, vor) {
  if (!planTorAn() || !args || !istMa() || !wartet()) return;   // AUS : rien n'est noté
  const { tag, name, maId = null, schichtKey, status, grund = null, snap, quelle, gesteTs = null, baustelle, ziel, faellige, alleSchichten } = args;
  const kette = { vor: vor === undefined ? "?" : vor, nach: abdruck(saisie()) };   // `vor` inconnu : maillon manquant, la porte ne jugera pas
  const bisher = vor === null ? lesen().filter((g) => !g || g.von !== von()) : lesen();   // rien n'attendait : mes notes d'une file déjà partie ne valent plus
  const note = art === "woche"
    ? { art, von: von(), ts, ...kette, args: { tag, name, maId, faellige, alleSchichten } }
    : { art: "schicht", von: von(), ts, ...kette, args: { tag, name, maId, schichtKey, status, grund, snap, quelle, gesteTs, baustelle, ziel } };
  const letzte = bisher[bisher.length - 1];   // le trou (21.11) : la file sérielle rejoue le MÊME geste après une Kollision — un maillon qui le prolonge remplace le précédent, la chaîne reste sans trou
  if (letzte && letzte.art === note.art && letzte.von === note.von && letzte.nach === note.vor && JSON.stringify(letzte.args) === JSON.stringify(note.args))
    schreiben([...bisher.slice(0, -1), { ...note, vor: letzte.vor, ts: letzte.ts || note.ts }]);
  else schreiben([...bisher, note]);
}
/** CONF2-1 (b), le trou (21.11) : la réponse GARDÉE — l'écriture a levé (« Kollision (veraltet) ») MAIS la saisie en file a changé
 *  depuis `vor` : elle partira au retour du réseau, elle est donc notée comme une réponse réussie. Rien de gardé (empreinte
 *  inchangée : refus, ou rejeu du même geste par la file sérielle) : rien de noté. AUS, ou pas un Mitarbeiter : `vor` vaut undefined, rien. */
export function ohneNetzGehaltenMerken(art, args, ts, vor) {
  if (vor === undefined || !planTorAn() || !istMa() || !wartet()) return;
  if (abdruck(saisie()) === vor) return;
  ohneNetzMerken(art, args, ts, vor);
}
export function _ohneNetzFuerBank() { return lesen(); }
export function _ohneNetzLeeren() { schreiben([]); }

const zuPruefen = (g) => (g.art === "woche"
  ? ((g.args.faellige || []).filter((f) => f && f.snap).map((f) => ({ name: g.args.name, maId: f.maId || g.args.maId, schichtKey: f.schichtKey, snap: f.snap })))
  : (g.args.snap ? [g.args] : []));

/** Inscrit la porte ; `repo` = le repository sérialisé, `melde` = la cloche (best-effort). */
export function conf2RejeuTorEinrichten(repo, melde) {
  return aufRejeuTor(CONF2, async () => {
    const alle = lesen();
    if (!alle.length) return false;
    if (!planTorAn()) return false;                           // éteint entre-temps : la file part comme hier
    if (!wartet()) { schreiben([]); return false; }           // la file est partie : plus rien à juger
    if (!istMa()) return false;
    const meine = alle.filter((g) => g && g.von === von());
    if (!meine.length) return false;                          // les gestes d'un autre compte : pas ici
    const json = saisie();
    if (!notenDeckenAlles(meine, json)) return false;         // réserve CTRL : la file porte autre chose que mes gestes notés — elle part TELLE QUELLE, comme hier
    const wochen = new Map();
    let bewegt = false;
    for (const g of meine) {
      if (!wochen.has(g.args.tag)) wochen.set(g.args.tag, await planWocheLesen(g.args.tag));
      const week = wochen.get(g.args.tag);
      if (week === undefined) return true;                    // plan illisible : au tour suivant
      for (const z of zuPruefen(g)) { const r = einsatzAmPlan(week, z); if (r && (r.refus || r.key !== z.schichtKey)) bewegt = true; }
    }
    if (!bewegt) return false;                                // chaque clé désigne encore sa Schicht
    if (saisie() !== json) return false;                      // la saisie a changé pendant la lecture du plan : plus jugée, elle part comme hier
    if (!ausstandFuerTorNehmen(CONF2, "CONF2-1: Plan geändert — Antworten über das Plan-Tor neu gespielt", json)) return true;
    schreiben(alle.filter((g) => !meine.includes(g)));
    for (const g of meine) {
      try {
        if (g.art === "woche") await repo.wocheBestaetigen(g.args);
        else await repo.antwort({ ...g.args, rejeuTs: g.ts || g.args.gesteTs || null });
      } catch (e) {
        const a = g.args, z = a.ziel || {};
        if (melde && a.maId) melde({ an: "ma:" + a.maId, typ: "bestaetigung_zurueckgenommen",
          id: `conf2-plan-geaendert:${a.tag}:${a.schichtKey || "woche"}`, prioritaet: "hoch",
          titel: PLAN_GEAENDERT_TEXT,
          text: `${a.baustelle ? a.baustelle + " · " : ""}Woche ${a.tag}: Deine Antwort von unterwegs wurde nicht übernommen (${String((e && e.message) || e)}).`,
          ziel: { view: "plan", weekTag: a.tag, ...(z.bi != null ? { bi: z.bi, tag: z.tag } : {}) } });
        else console.warn("[bestaetigung] Antwort ohne Netz nicht übernommen", String((e && e.message) || e));
      }
    }
    return true;
  }, { an: () => planTorAn() && lesen().length > 0 });   // AUS, ou aucun geste noté : storage ne passe même pas par la porte
}
