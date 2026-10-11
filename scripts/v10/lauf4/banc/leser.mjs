// ============================================================
//  LAUF 4 · LE BANC · LES LECTEURS (Wortlaut 540, concept §4.1 point 2).
//
//  Un geste dit qui doit relire son effet, et où : `lesen: [{ profil, schirm,
//  anker, wert?, zustand?, ref? }]`. Le banc relit chaque entrée deux fois :
//    1. par le LECTEUR du module (la porte de lecture de l'app, ou le lecteur
//       partagé de messung.js quand il existe : `lohnMonat`,
//       `bueroMonatJeMitarbeiter`), qui rend { wert, zustand } ;
//    2. par le BALISAGE de l'écran du rôle quand le banc sait le rendre
//       (schirme.mjs), où l'ANCRE doit se trouver et la valeur se lire.
//  Une entrée est verte quand le lecteur rend la valeur et le statut attendus,
//  et, si l'écran est rendu, quand l'ancre y est et y dit la même chose.
//
//  L'objet relu : `ref` de l'entrée, sinon l'eingabe du geste (maId,
//  baustelle, datum, schicht), sinon l'acteur quand c'est un Mitarbeiter.
//
//  POURQUOI `weltLesen` ET NON `mondeJusqua` : `mondeJusqua(bis)` (messung.js:40)
//  REBÂTIT le monde (weltBauen + kalenderSpielen) avant de le mesurer ; le banc
//  du LAUF 4, lui, mesure le monde que ses gestes ont écrit. `weltLesen` lit
//  donc, par les mêmes portes et dans le même ordre que messung.js:43-63, les
//  seuls champs que `lohnMonat` et `bueroMonatJeMitarbeiter` consomment. Le
//  jour où messung.js sépare la mesure de la construction, ce bloc disparaît.
// ============================================================
import { sGet } from "../../../../src/lib/storage.js";
import { allEinsaetze } from "../../../../src/lib/woche.js";
import { dayDate } from "../../../../src/lib/dates.js";
import { planungRepository } from "../../../../src/data/repositories/planung.js";
import { bestaetigungRepository } from "../../../../src/modules/bestaetigung/repository.js";
import { wochenStatus } from "../../../../src/modules/bestaetigung/logic.js";
import { bueroRepository } from "../../../../src/modules/lohn/buero.js";
import { sonstigeAntraegeRepository } from "../../../../src/modules/antraege/repository.js";
import { verwaltungRepository } from "../../../../src/modules/verwaltung/repository.js";
import { stammdatenLesenNorm, maVon } from "../../../../src/__tests__/vt2609/welt/welt.js";
import { lohnMonat, bueroMonatJeMitarbeiter } from "../../../../src/__tests__/vt2609/welt/messung.js";
import { einsatzFinden, wocheVon } from "./aufrufer.mjs";
import { schirmRendern, ankerFinden, sichtbar, zeilenMit } from "./schirme.mjs";
import { wertGleich } from "../vergleich.mjs";

/** Le libellé d'écran d'un statut de Bestätigung (SchichtBestaetigung.jsx:30-36). */
export const ZUSTAND_LABEL = Object.freeze({
  bestaetigt: "bestätigt", abgelehnt: "abgelehnt", pendeln: "unsicher", geaendert: "neu zu bestätigen", offen: "offen",
});
const fold = (s) => String(s == null ? "" : s).normalize("NFC").toLowerCase()
  .replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss").trim();
/** Un statut attendu (« bestätigt ») égale-t-il un statut lu (code ou libellé) ? */
export const zustandGleich = (soll, ist) => {
  if (soll == null) return true;
  const s = fold(soll);
  return [ist && ist.code, ist && ist.label, typeof ist === "string" ? ist : null].filter(Boolean).some((x) => fold(x) === s);
};

/** Le monde que lisent les lecteurs de messung.js, lu sans le rebâtir. */
export async function weltLesen() {
  const index = await planungRepository.listWeeks();
  const weeks = [];
  for (const tag of index || []) weeks.push(await planungRepository.readWeek(tag));
  const sd = await stammdatenLesenNorm();
  const data = { weeks, stammdaten: sd };
  const einsaetze = allEinsaetze(data).map((e) => ({ ...e, date: dayDate(e.monday, e.tag) })).filter((e) => e.date);
  const u = await verwaltungRepository.uebersicht();
  return {
    weeks, sd, data, einsaetze,
    ist: await sGet("state:ist", {}),
    konfig: await sGet("state:lohnkonfig", {}),
    antraege: await sGet("state:antraege", []),
    sonstige: (await sonstigeAntraegeRepository.uebersicht()).antraege || [],
    schulungen: u.schulungen || [],
    buero: await bueroRepository.liste(),
  };
}

/** L'objet relu par une entrée de `lesen`. */
export function zielVon(l, ctx) {
  const e = { ...((ctx.geste && ctx.geste.eingabe) || {}), ...((l && l.ref) || {}) };
  if (!e.maId && ctx.akteur && ctx.akteur.maId) e.maId = ctx.akteur.maId;
  if (!e.datum) e.datum = ctx.tag;
  return e;
}

/** La Schicht d'un homme et son statut de Bestätigung, comme le plan les montre. */
async function schichtLesen(z) {
  const f = await einsatzFinden({ maId: z.maId, baustelle: z.baustelle, datum: z.datum, schicht: z.schicht || null });
  if (f.monde) return { gefunden: false, motif: f.monde };
  const { conf, conf2 } = await bestaetigungRepository.list(f.tag);
  // `list` repose la porte de confirmation (repository.js:133) : on relit la
  // semaine APRÈS, pour que `wirk` dise ce que la paie voit maintenant.
  const g = await einsatzFinden({ maId: z.maId, baustelle: z.baustelle, datum: z.datum, schicht: z.schicht || null });
  const st = wochenStatus(g.week, conf, conf2).get(g.e.id);
  const code = (st && st.st) || "offen";
  return { gefunden: true, e: g.e, status: st || null, wert: g.e.uhrzeit, zustand: { code, label: ZUSTAND_LABEL[code] || code } };
}

// ------------------------------------------------------------
//  Un lecteur par écran ; chacun rend { gefunden, wert, zustand, motif?, roh? }
// ------------------------------------------------------------
export const LESER = {
  async plan(l, ctx) { return schichtLesen(zielVon(l, ctx)); },
  async bestaetigung(l, ctx) { return schichtLesen(zielVon(l, ctx)); },
  async wochenplan(l, ctx) { return schichtLesen(zielVon(l, ctx)); },
  async durchfuehrung(l, ctx) {
    const r = await schichtLesen(zielVon(l, ctx));
    if (!r.gefunden) return r;
    const code = r.e.durchgefuehrt ? "durchgefuehrt" : "offen";
    return { ...r, zustand: { code, label: r.e.durchgefuehrt ? "durchgeführt" : "offen" } };
  },
  // Le Büro : une entrée (homme, jour), ou le mois entier quand `ref.monat` est dit.
  async buero(l, ctx) {
    const z = zielVon(l, ctx);
    if (z.monat) {
      const W = await weltLesen();
      const m = bueroMonatJeMitarbeiter(W, z.monat)[z.maId];
      if (!m) return { gefunden: false, motif: `aucune ligne Büro de ${z.maId} en ${z.monat}` };
      return { gefunden: true, wert: l.feld ? m[l.feld] : m.stunden, zustand: null, roh: m };
    }
    const e = (await bueroRepository.liste()).find((x) => x.maId === z.maId && x.datum === z.datum);
    if (!e) return { gefunden: false, motif: `aucune entrée Büro de ${z.maId} le ${z.datum}` };
    const code = e.geprueft ? "geprueft" : "erfasst";
    return { gefunden: true, wert: e.stunden, zustand: { code, label: e.geprueft ? "geprüft" : "erfasst" }, roh: e };
  },
  // Le Lohn-Monat du moteur (berechneLohnMonat par lohnMonat de messung.js).
  async "lohn-monat"(l, ctx) {
    const z = zielVon(l, ctx);
    const monat = z.monat || String(z.datum).slice(0, 7);
    const W = await weltLesen();
    const res = await lohnMonat(W, monat);
    const A = (res.rows || []).find((r) => r.maId === z.maId);
    if (!A) return { gefunden: false, motif: `${z.maId} n'a pas de ligne au Lohn-Monat ${monat}` };
    const feld = l.feld || "einsatzStd";
    return { gefunden: true, wert: A[feld], zustand: null, roh: { feld, count: A.count, einsatzStd: A.einsatzStd, grund: A.grund, brutto: A.brutto } };
  },
  // Les demandes « sonstige » (Vorschuss…) d'un homme, la dernière du type dit.
  async vorschuss(l, ctx) {
    const z = zielVon(l, ctx);
    const typ = z.typ || "vorschuss";
    const { antraege = [] } = await sonstigeAntraegeRepository.uebersicht();
    const seine = antraege.filter((a) => a.mitarbeiterId === z.maId && a.typ === typ);
    if (!seine.length) return { gefunden: false, motif: `aucune demande « ${typ} » de ${z.maId}` };
    const a = seine[seine.length - 1];
    return { gefunden: true, wert: a.betrag, zustand: { code: a.status, label: a.status }, roh: { id: a.id, status: a.status, betrag: a.betrag } };
  },
};
LESER.antraege = LESER.vorschuss;

/** Le balisage d'un écran confronté à l'ancre et à la valeur attendues. */
async function balisagePruefen(l, gelesen, z) {
  const ziel = { e: gelesen.e || null, status: gelesen.status || null, maId: z.maId };
  const r = await schirmRendern(l.schirm, ziel);
  if (!r.gerendert) return { gerendert: false, motif: r.motif, fehler: !!r.fehler };
  if (l.schirm === "buero") {
    const ma = maVon(z.maId);
    const zeilen = ma ? zeilenMit(r.html, ma.name) : [];
    const ok = zeilen.some((z) => (l.wert == null || wertGleich(z["Std."], l.wert))
      && (l.zustand == null || (fold(l.zustand) === "geprueft" ? /✓/.test(z.Validiert || "") : !/✓/.test(z.Validiert || ""))));
    // BueroTab ne porte pas d'ancre sur ses lignes : l'ancre demandée doit être une ancre de l'écran.
    const ankerDa = ankerFinden(r.html, l.anker).length > 0;
    return { gerendert: true, komponente: r.komponente, anker: ankerDa, zeilen, ok: ok && ankerDa,
      motif: !ankerDa ? `ancre « ${l.anker} » absente de ${r.komponente}` : ok ? null : "la ligne du Büro ne dit pas la valeur attendue" };
  }
  const stuecke = ankerFinden(r.html, l.anker);
  if (!stuecke.length) return { gerendert: true, komponente: r.komponente, anker: false, ok: false, motif: `ancre « ${l.anker} » absente de ${r.komponente}` };
  // Une liste (plusieurs pièces sous la même ancre) : il suffit qu'UNE pièce dise tout.
  const passt = (stueck) => {
    const t = sichtbar(stueck);
    const status = (stueck.match(/data-status="([^"]+)"/) || [])[1];
    const zahlen = (t.match(/-?\d[\d.]*,\d+|-?\d+(?:\.\d+)?/g) || []);
    return (l.zustand == null || fold(t).includes(fold(l.zustand)) || (status && fold(status) === fold(l.zustand)))
      && (l.wert == null || fold(t).includes(fold(l.wert)) || zahlen.some((x) => wertGleich(x, l.wert)));
  };
  const text = sichtbar(stuecke.join(" "));
  const ok = stuecke.some(passt);
  return { gerendert: true, komponente: r.komponente, anker: true, text, ok, motif: ok ? null : `l'ancre « ${l.anker} » dit « ${text} »` };
}

/** Relit une entrée de `lesen`. Rend la ligne de preuve du lecteur. */
export async function lesenPruefen(l, ctx) {
  const out = { profil: l.profil, schirm: l.schirm, anker: l.anker, soll: { wert: l.wert ?? null, zustand: l.zustand ?? null } };
  const leser = LESER[l.schirm];
  if (!leser) return { ...out, ok: false, fehlt: "leser", motif: `aucun lecteur au banc pour l'écran « ${l.schirm} »` };
  let g;
  try { g = await leser(l, ctx); }
  catch (e) { return { ...out, ok: false, fehlt: "leser", motif: `le lecteur « ${l.schirm} » a levé : ${e.message}` }; }
  // « absent » : le geste affirme que l'objet n'est PAS là (un refus n'a rien écrit,
  // une Schicht non confirmée n'entre pas au Lohn-Monat).
  if (l.zustand === "absent") {
    return { ...out, gelesen: { wert: g.gefunden ? g.wert ?? null : null, zustand: g.gefunden ? "présent" : "absent" },
      quelle: "lecteur", ok: !g.gefunden, motif: g.gefunden ? `présent alors qu'il devait être absent (${JSON.stringify(g.wert)})` : null };
  }
  if (!g.gefunden) return { ...out, ok: false, gelesen: null, monde: true, motif: g.motif };
  const wertOk = l.wert == null || wertGleich(g.wert, l.wert);
  const zustandOk = zustandGleich(l.zustand, g.zustand);
  out.gelesen = { wert: g.wert ?? null, zustand: g.zustand ? g.zustand.label : null };
  out.quelle = "lecteur";
  out.balisage = await balisagePruefen(l, g, zielVon(l, ctx));
  out.ok = wertOk && zustandOk && (!out.balisage.gerendert || out.balisage.ok);
  if (!out.ok) {
    out.motif = !wertOk ? `valeur lue ${JSON.stringify(g.wert)}, attendue ${JSON.stringify(l.wert)}`
      : !zustandOk ? `statut lu « ${out.gelesen.zustand} », attendu « ${l.zustand} »`
      : `balisage : ${out.balisage.motif}`;
  }
  return out;
}

/** La semaine d'une date, pour les preuves. */
export { wocheVon };
