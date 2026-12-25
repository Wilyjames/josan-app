// ============================================================
//  JUMEAU-2 (24.12.2026) — LES RETOURS DE LA BESTÄTIGUNG : reprendre une semaine, reprendre un retour WhatsApp, clore un cas.
//  Chaque geste passe par SA porte de toujours ; ici on garde en plus le bild d'avant (lib/rueckBild1224.js), et
//  l'inverse le remet. Une réponse arrivée entre-temps n'est jamais écrasée : le retour refuse et le dit.
//  La reprise reposait « bitte bestätigen » chez la personne : la réponse revenue, cette cloche s'éteint.
// ============================================================
import { sGet, sSet, seriellesRepository } from "../../lib/storage.js";
import { torWache } from "../../lib/torwache.js";
import { queryClient } from "../../data/queryClient.js";
import { clean } from "../../lib/format.js";
import { logEreignis } from "../../lib/verlauf.js";
import { bildVon, zurueckAus, sagbar, RUECK_TEXT } from "../../lib/rueckBild1224.js";
import { schichtenGlockenErledigen } from "../notifications/repository.js"; import { glockenErledigt } from "../notifications/erledigtSieben1223.js";
import { CONF2_KEY, RUECK_KEY, FAELLE_KEY, bestaetigungTueren1224 } from "./repository.js";
import { wKeySuchen } from "./homonymSchluessel.js";

const arr = (x) => (Array.isArray(x) ? x : []);
const beantwortet = (e) => !!(e && e.st && e.st !== "offen");
const frisch = () => { for (const k of ["bestaetigung", "unbestaetigt"]) queryClient.invalidateQueries({ queryKey: [k] }); };
const spure = (e) => logEreignis({ domaene: "bestaetigung", ...e }).catch(() => {});
/** Une semaine est rangée sous une clé ; ce qui compte pour le retour, ce sont ses réponses. */
const confZurueck = (jetzt, bild) => { if (bild.weg && jetzt) throw sagbar(RUECK_TEXT.geaendert); return zurueckAus(jetzt, bild); };
async function glockenStill(tag, name, schichten) {
  try {
    const { offeneEinsaetze } = await import("./zurueckGlocke.js");   // à la demande, comme repository.js : l'écran de confirmation n'en a pas besoin au démarrage
    const { eins, maId } = await offeneEinsaetze({ tag, name, schichtKeys: Object.keys(schichten || {}).filter((k) => beantwortet(schichten[k])) });
    if (maId && eins.length) await schichtenGlockenErledigen(eins.map((e) => ({ maId, ziel: { weekTag: tag, block: e.block, tag: e.tag } })));
  } catch (e) { console.warn("[bestaetigung] Glocke nach Rückgängig", e); }
}

const roh = {
  async wocheZuruecknehmen(tag, name, grund) {
    const vor = await sGet(CONF2_KEY, {}), k = wKeySuchen(vor, tag, name, null);
    if (!k || !(k in vor)) return { k: null, bild: null };
    await bestaetigungTueren1224.woche.zuruecknehmen(tag, name, grund);
    const nach = await sGet(CONF2_KEY, {});
    return { k, bild: bildVon(vor[k], nach[k] || null, { ohne: ["ts"] }) };
  },
  async wocheZurueckstellen({ tag, name, k, bild, wer = null, grund } = {}) {
    if (!clean(grund)) throw new Error("Grund ist Pflicht");
    const conf2 = await sGet(CONF2_KEY, {}), neu = confZurueck(conf2[k] || null, bild);
    await sSet(CONF2_KEY, { ...conf2, [k]: neu });
    await spure({ aktion: "bestaetigung_zurueckgestellt", akteur: wer, vorher: "offen", nachher: "bestaetigt", grund: clean(grund), ref: { tag, name } });
    await glockenStill(tag, name, neu.schichten); frisch();
    return neu;
  },
  async rueckmeldungZuruecknehmen(args) {
    const [vorR, vorC] = await Promise.all([sGet(RUECK_KEY, []), sGet(CONF2_KEY, {})]);
    const r = await bestaetigungTueren1224.rueck.zuruecknehmen(args);
    if (!r) throw sagbar("Diese Rückmeldung ist nicht übernommen. Nichts zurückgenommen.");
    const [nachR, nachC] = await Promise.all([sGet(RUECK_KEY, []), sGet(CONF2_KEY, {})]);
    const von = (l) => arr(l).find((x) => x && x.id === args.id) || null, k = Object.keys(nachC || {}).find((x) => nachC[x] !== (vorC || {})[x] && JSON.stringify(nachC[x]) !== JSON.stringify((vorC || {})[x])) || null;
    return { rueck: bildVon(von(vorR), von(nachR)), k, conf: k ? bildVon(vorC[k] || {}, nachC[k], { ohne: ["ts"] }) : null };
  },
  async rueckmeldungZurueckstellen({ id, rueck, k, conf, wer = null, grund } = {}) {
    if (!clean(grund)) throw new Error("Grund ist Pflicht");
    const [all, conf2] = await Promise.all([sGet(RUECK_KEY, []), sGet(CONF2_KEY, {})]);
    const alt = arr(all).find((x) => x && x.id === id) || null, neu = zurueckAus(alt, rueck), woche = conf && k ? confZurueck(conf2[k] || null, conf) : null;   // les deux jugés avant la première écriture
    if (woche) await sSet(CONF2_KEY, { ...conf2, [k]: woche });
    await sSet(RUECK_KEY, arr(all).map((x) => (x && x.id === id ? neu : x)));
    await spure({ aktion: "whatsapp_rueckmeldung_zurueckgestellt", akteur: wer, vorher: "zurueckgenommen", nachher: "validiert", grund: clean(grund), ref: { tag: neu.tag, name: neu.name, rueckId: id } });
    if (woche) await glockenStill(neu.tag, neu.name, woche.schichten); frisch();
    return neu;
  },
  /** Z4 25.12. : la Zusage d'une personne absente, levée après un Ja (abwesenheitAbgleichen avec `nur`), et sa réponse d'avant ; ni le nom ni le motif de l'absence n'y sont : le retour retrouve l'entrée par la semaine, la Schicht et l'heure écrite. null : le conflit n'existe plus, rien n'est écrit. */
  async abwesenheitAufheben(args) {
    const r = await bestaetigungTueren1224.rueck.abwesenheitAbgleichen(args), f = arr(r && r.faelle)[0], v = arr(r && r.vorher)[0];
    return f && v ? { fallId: f.id, tag: args.week.tag, schichtKey: v.schichtKey, alt: v.alt, ts: v.ts } : null;
  },
  async abwesenheitZurueckstellen({ fallId, tag, schichtKey, alt, ts, wer = null, grund } = {}) {
    if (!clean(grund)) throw new Error("Grund ist Pflicht");
    const [conf2, faelle] = await Promise.all([sGet(CONF2_KEY, {}), sGet(FAELLE_KEY, [])]), k = Object.keys(conf2).find((x) => { const e = x.startsWith(`${tag}_`) && conf2[x] && conf2[x].schichten && conf2[x].schichten[schichtKey]; return e && e.ts === ts; }), w = k && conf2[k], jetzt = w && w.schichten && w.schichten[schichtKey], fall = arr(faelle).find((x) => x && x.id === fallId) || null;
    if (!jetzt || !alt || jetzt.ts !== ts) throw sagbar(RUECK_TEXT.geaendert);   // eine Antwort, die inzwischen kam, wird nie überschrieben
    await sSet(CONF2_KEY, { ...conf2, [k]: { ...w, ts: new Date().toISOString(), schichten: { ...w.schichten, [schichtKey]: alt } } });
    if (fall && fall.status !== "entschieden") await bestaetigungTueren1224.rueck.fallErledigt(fallId, wer);
    if (fall) glockenErledigt([`abwesenheit-konflikt:${fall.tag}:${fall.schichtKey}`, `abwesenheit-konflikt-ma:${fall.tag}:${fall.schichtKey}`]);
    await spure({ aktion: "abwesenheit_abgleich_zurueckgenommen", akteur: wer, vorher: "aufgehoben", nachher: "bestaetigt", grund: clean(grund), ref: { ...(fall ? { tag: fall.tag, name: fall.name } : {}), fallId } });
    frisch(); return alt;
  },
  async fallErledigt(id, wer) {
    const von = (l) => arr(l).find((x) => x && x.id === id) || null, vor = von(await sGet(FAELLE_KEY, []));
    if (!vor) throw sagbar("Diesen Fall gibt es nicht mehr. Nichts erledigt.");
    await bestaetigungTueren1224.rueck.fallErledigt(id, wer);
    return { bild: bildVon(vor, von(await sGet(FAELLE_KEY, []))) };
  },
  async fallWiederOeffnen({ id, bild, wer = null, grund } = {}) {
    if (!clean(grund)) throw new Error("Grund ist Pflicht");
    const all = arr(await sGet(FAELLE_KEY, [])), alt = all.find((x) => x && x.id === id) || null, neu = zurueckAus(alt, bild);
    if (all.some((x) => x && x.id !== id && x.status !== "entschieden" && x.tag === neu.tag && x.name === neu.name && x.schichtKey === neu.schichtKey)) throw sagbar("Der Fall ist schon wieder offen. Nichts geändert.");
    await sSet(FAELLE_KEY, all.map((x) => (x && x.id === id ? neu : x)));
    await spure({ aktion: "planungs_fall_wieder_offen", akteur: wer, vorher: "entschieden", nachher: neu.status || "offen", grund: clean(grund), ref: { tag: neu.tag, name: neu.name, fallId: id } });
    frisch();
    return neu;
  },
};
export const bestaetigungRueckweg = seriellesRepository(CONF2_KEY, roh, { wache: torWache("bestaetigung") });
