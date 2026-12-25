// ============================================================
//  ZIEL → PLAN · GEPLANT UND WIRKLICH GELAUFEN (ZWILLING-SMART-4, T6 lot 6, 24.12.2026). PUR.
//  Un plan pris par « Ja » laisse au Verlauf ce qu'il a posé (uebernehmenTuer.js : schichten_angelegt, ueber « zwilling », zielPlan, geplant).
//  Ici : cette trace, comparée à la semaine telle qu'elle est maintenant → une phrase par plan, pour LA mémoire (lib/gedaechtnisEins1224).
//  Aucune table, rien n'est écrit. Aucune personne n'est nommée : seulement « x von n ».
//  Une semaine pas lue est dite ; un jour pas encore passé ne compte pas.
// ============================================================
import { isoWoche, plusTage } from "../v2/kern/index.js";
import { montagVon } from "./uebernehmen.js"; import { normOrt } from "../../lib/schichtNorm.js"; import { planStunden, stundenSatz } from "./planStunden1225.js"; import { gebrauchtAus } from "./gebraucht.js"; import { montagVonWeekTag } from "../../lib/dates.js"; import { wocheEntpacken } from "../v2/ziel/lesen/wocheEntpacken.js";

export const PLAN_IST_AKTIONEN = Object.freeze(["schichten_angelegt", "schicht_geloescht", "posten_besetzt", "posten_wieder_frei"]);
export const PLAN_IST_WOCHEN = 8;
const txt = (v) => (v == null ? "" : String(v)).trim(), L = (x) => (Array.isArray(x) ? x : []);
const obj = (v) => (v && typeof v === "object" && !Array.isArray(v) ? v : {});
const tagDe = (iso) => { const m = /^(\d{4})-(\d\d)-(\d\d)/.exec(txt(iso)); return m ? `${m[3]}.${m[2]}.${m[1]}` : ""; };

/** Les plans pris par « Ja », le plus récent d'abord ; `zurueck` : repris par « Rückgängig ». */
export function zielPlaeneAus(eintraege) {
  if (!Array.isArray(eintraege)) return null;
  const meine = eintraege.filter((e) => e && obj(e.details).ueber === "zwilling");
  const weg = meine.filter((e) => (e.aktion === "schicht_geloescht" || e.aktion === "posten_wieder_frei") && obj(e.details).rueckgaengig);
  return meine.filter((e) => (e.aktion === "schichten_angelegt" || e.aktion === "posten_besetzt") && txt(obj(e.details).zielPlan))
    .sort((a, b) => String(b.ts).localeCompare(String(a.ts)))
    .map((e) => { const d = obj(e.details); return { id: String(e.id ?? `${d.woche}|${d.block}|${e.ts}`), ts: e.ts, woche: txt(d.woche), block: d.block, kaesten: L(d.kaesten), baustelle: txt(e.nachher), plan: txt(d.zielPlan), tage: L(d.tage), geplant: d.geplant ? obj(d.geplant) : null, uhrzeit: txt(d.uhrzeit), neu: L(d.neu).length ? L(d.neu)[0] : null, plaetze: L(d.plaetze).filter(Array.isArray),
      zurueck: weg.some((r) => txt(obj(r.details).woche) === txt(d.woche) && obj(r.details).block === d.block && String(r.ts) > String(e.ts)) }; });
}

/** Le Kasten du plan dans la semaine d'aujourd'hui : à sa place, sinon le dernier qui porte le même chantier. Un plan réparti sur plusieurs Kästen (places ouvertes remplies) : leurs lignes réunies. */
function kastenVon(woche, p) {
  const b = L(woche && woche.blocks), traegt = (x) => !!x && L(x.titles).some((t) => normOrt(t) === normOrt(p.baustelle));
  if (p.kaesten.length > 1) { const l = p.kaesten.map((i) => b[i]).filter(traegt); if (l.length) return { pers: l.flatMap((x) => L(x.pers)) }; }
  if (traegt(b[p.block])) return b[p.block];
  return [...b].reverse().find(traegt) || null;
}

/**
 * @param eintraege  les lignes du Verlauf (PLAN_IST_AKTIONEN) ; null : pas lu
 * @param wochen     Map tag → semaine relue (ou null : pas lue)
 * @returns les lignes pour gedaechtnisEins({ plan }) ; null : Verlauf pas lu
 */
export function planIstAus(eintraege, wochen, { heute }) {
  const plaene = zielPlaeneAus(eintraege); if (!plaene) return null;
  return plaene.map((p) => {
    const w = wochen instanceof Map && wochen.get(p.woche) ? wocheEntpacken(wochen.get(p.woche)) || wochen.get(p.woche) : null, mo = w ? montagVon(w) : null, kw = mo ? `KW ${isoWoche(mo).woche}` : p.woche;
    const kopf = `${p.baustelle}, ${kw}, Plan ${p.plan}`, basis = { id: p.id, seit: txt(p.ts).slice(0, 10), gilt: null };
    if (p.zurueck) return { ...basis, text: `${kopf}: eingetragen und wieder zurückgenommen`, stand: "zurückgenommen" };
    if (!w || !mo) return { ...basis, text: `${kopf}: die Woche ist nicht gelesen`, stand: "nicht gelesen", zaehlt: false };
    if (!p.geplant) return { ...basis, text: `${kopf}: eingetragen`, stand: "nicht gemessen", beleg: "Wer geplant war, ist zu diesem Plan nicht festgehalten." };
    const k = kastenVon(w, p);
    if (!k) return { ...basis, text: `${kopf}: die Baustelle steht nicht mehr im Plan`, stand: "gemessen" };
    let n = 0, gehalten = 0, gelaufen = 0, kommt = 0;
    for (const [d, ids] of Object.entries(p.geplant)) {
      if (plusTage(mo, +d) >= heute) { kommt += L(ids).length; continue; }
      for (const id of L(ids)) {
        n++;
        const z = L(k.pers).map((r) => r && r.perDay && r.perDay[+d]).find((x) => x && txt(x.maId) === txt(id));
        if (!z) continue; gehalten++;
        if (txt(z.abgerechnet) && (!txt(z.abMaId) || txt(z.abMaId) === txt(id))) gelaufen++;
      }
    }
    if (!n) return { ...basis, text: `${kopf}: noch nicht gelaufen`, stand: "läuft noch", zaehlt: false, beleg: `Beginnt am ${tagDe(mo)}.` };
    const anders = n - gehalten, einsatz = (x) => (x === 1 ? "Einsatz" : "Einsätze");
    //  un « Ja » d'avant le 25.12 n'a pas laissé d'heures : sa phrase reste celle des Einsätze
    const std = planStunden(p, w, mo, heute), einsaetze = `${gehalten} von ${n} geplanten ${n === 1 ? "Einsatz blieb" : "Einsätzen blieben"} wie geplant${anders ? `, ${anders} ${anders === 1 ? "wurde" : "wurden"} umbesetzt oder gestrichen` : ""}`;
    return { ...basis, text: `${kopf}: ${std ? stundenSatz(std) : einsaetze}`,
      stand: kommt ? "läuft noch" : "gemessen", beleg: [std ? `${einsaetze}.` : null, `${gelaufen} von ${gehalten} sind abgerechnet.`, kommt ? `${kommt} ${einsatz(kommt)} kommen noch.` : null].filter(Boolean).join(" ") };
  });
}

/** Le lundi d'une étiquette de semaine : « 21.12-27.12.26 » (la maison) ou un jour ISO. */
const montagVonTag = (tag) => { const m = montagVonWeekTag(tag); return m ? `${m.getFullYear()}-${String(m.getMonth() + 1).padStart(2, "0")}-${String(m.getDate()).padStart(2, "0")}` : montagVon({ tag }); };
/** Les plans de ce chantier dans une semaine entièrement derrière nous, le plus récent d'abord ; les plans repris ne comptent pas. */
const vergangen = (plaene, baustelle, heute) => L(plaene).filter((p) => !p.zurueck && p.geplant && normOrt(p.baustelle) === normOrt(baustelle)).map((p) => ({ p, mo: montagVonTag(p.woche) }))
  .filter((x) => x.mo && plusTage(x.mo, 6) < heute).sort((x, y) => y.mo.localeCompare(x.mo)).map((x) => x.p);
/** L'étiquette de la semaine à relire, ou null. */
export const planErfahrungWoche = (plaene, baustelle, heute) => vergangen(plaene, baustelle, heute)[0]?.woche || null;
/**
 * Ce que le dernier plan de ce chantier a donné, pour la proposition suivante.
 * @returns null ou { montag, kw, geplant, gelaufen, offen (minutes), gebraucht: gebrauchtAus(…) } — des nombres, jamais une personne
 */
export function planErfahrungAus(plaene, woche, baustelle, heute) {
  const tag = planErfahrungWoche(plaene, baustelle, heute), w = woche ? wocheEntpacken(woche) : null, mo = w ? montagVon(w) : null; if (!tag || !mo) return null;
  const l = vergangen(plaene, baustelle, heute).filter((p) => p.woche === tag).map((p) => planStunden(p, w, mo, heute)).filter(Boolean); if (!l.length) return null;
  const sum = (f) => l.reduce((n, x) => n + x[f], 0);
  return { montag: mo, kw: isoWoche(mo).woche, geplant: sum("geplant"), gelaufen: sum("gelaufen"), offen: sum("offen"), gebraucht: gebrauchtAus([w], baustelle, heute) };
}
