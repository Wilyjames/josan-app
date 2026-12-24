// ============================================================
//  24.12.2026 · T2 — DIE FOLGEN VOR JEDER GESTE · du geste de l'écran à l'événement du moteur (simkern/_vertrag.js, EREIGNIS). PUR.
//  Un geste que le moteur ne sait pas jouer rend null : la ligne se tait, l'écran reste celui d'hier.
//  Aucune donnée de santé ne sort d'ici : le moteur reçoit « nicht einsetzbar » et des dates, jamais une raison.
// ============================================================
import { effektiveZelle } from "../../lib/schichtKern.js";
import { markenVon } from "../../lib/tagMarken.js";
const txt = (x) => (x == null ? "" : String(x)).trim();
const iso = (x) => { const m = /^(\d{4}-\d{2}-\d{2})/.exec(txt(x)); return m ? m[1] : ""; };
/** Le jour d'un Einsatz de l'app ({ monday, tag }) en « AAAA-MM-JJ » de Berlin, ou "". */
const einsatzTag = (e) => {
  const t = e && e.monday != null && Number.isInteger(+e.tag) ? new Date(e.monday).getTime() + (+e.tag) * 864e5 : NaN;
  return Number.isFinite(t) ? new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(t)) : iso(e && e.datum);
};
const abwesend = (art, a) => {
  const von = a ? iso(a.von) : "", bis = a ? iso(a.bis || a.von) : "", id = a ? personId(a) : "";
  if (!id || !von || !bis || bis < von) return null;
  return { ereignisse: [{ art, personId: id, von, bis }], wer: txt(a.name), ziel: txt(a.name) ? { ausfall: { wie: "person", name: txt(a.name) } } : null };
};
/** Une case du Wochenplan : par sa date (l'écran) ou par le nom de sa semaine (le bandeau du plan), son bloc et son jour (0 = lundi). */
const zelle = ({ datum, woche, block, tag }) => {
  if (!Number.isInteger(block) || !Number.isInteger(tag) || block < 0 || tag < 0 || tag > 6) return null;
  return iso(datum) ? { datum: iso(datum), block, tag } : txt(woche) ? { woche: txt(woche), block, tag } : null;
};
/** « 7.00 - 15:00 » → { von: "07:00", bis: "15:00" }, ou null : pas une plage d'heures. */
export const zeitspanne = (t) => { const m = /^\s*(\d{1,2})[:.](\d{2})\s*-\s*(\d{1,2})[:.](\d{2})\s*$/.exec(txt(t)); if (!m || +m[1] > 23 || +m[3] > 23 || +m[2] > 59 || +m[4] > 59) return null; const z = (h, mi) => `${String(+h).padStart(2, "0")}:${mi}`; return { von: z(m[1], m[2]), bis: z(m[3], m[4]) }; };
/** L'id de la personne comme l'app la connaît ; sans fiche : « name:… », que le moteur retrouve si le nom est unique. */
export const personId = ({ maId = "", name = "" } = {}) => txt(maId) || (txt(name) ? `name:${txt(name)}` : "");

/** Les gestes que la pièce sait jouer. `daten` : ce que l'écran tient déjà, rien n'est lu ici. */
export const GESTEN = Object.freeze({
  /** Urlaub genehmigen (Verwaltung) : la personne n'est pas là de `von` à `bis`. */
  urlaub({ antrag } = {}) { return abwesend("ausfall", antrag && typeof antrag === "object" ? antrag : null); },
  /** Krankmeldung bestätigen : la même absence, jouée comme le moteur joue une maladie. Aucune raison, aucun détail ne passe. */
  krank({ antrag } = {}) { return abwesend("krank", antrag && typeof antrag === "object" ? antrag : null); },
  /** Rückmeldung erfassen : si la personne REFUSE sa semaine, elle manque à chacune de ses Schichten encore ouvertes (un événement par jour). */
  bestaetigung({ einsaetze } = {}) {
    const l = (Array.isArray(einsaetze) ? einsaetze : []).filter((e) => e && txt(e.status) !== "Storniert"), wer = [...new Set(l.map((e) => txt(e.name)).filter(Boolean))];
    const id = wer.length === 1 ? personId({ maId: l[0].maId, name: wer[0] }) : "";
    // l'Einsatz de l'écran porte sa semaine (week.tag) et son jour (0 = lundi), pas de date : rechnen.js#mitZelle la lit dans la semaine chargée
    const tage = new Map(); for (const e of l) { const d = einsatzTag(e), z = !d && txt(e.weekTag) && Number.isInteger(e.tag) && e.tag >= 0 && e.tag <= 6 ? { woche: txt(e.weekTag), tag: e.tag } : null; if (d) tage.set(d, { von: d, bis: d }); else if (z) tage.set(`${z.woche}|${z.tag}`, { zelle: z }); }
    if (!id || !tage.size) return null;
    return { ereignisse: [...tage.keys()].sort().map((k) => ({ art: "ausfall", personId: id, ...tage.get(k) })), wer: wer[0], fall: "Wenn abgelehnt", ziel: { ausfall: { wie: "person", name: wer[0] } } };
  },
  /** Präsenz feststellen · la personne est notée « abwesend » : elle manque à sa Schicht de ce jour (`datum`). Le motif écrit par le bureau ne passe pas. */
  praesenz_fehlt({ datum, name = "", maId = "" } = {}) {
    const q = abwesend("ausfall", { name, maId, von: datum, bis: datum });
    return q ? { ...q, fall: `${txt(name)} fehlt` } : null;
  },
  /** Fuhrpark · ein Fahrzeug geht in die Werkstatt oder wird stillgelegt : il manque à partir d'aujourd'hui (ou de `von`), comme une panne. */
  fahrzeug_aus({ fahrzeugId, kennzeichen = "", von = "", bis = "" } = {}) {
    const id = txt(fahrzeugId); if (!id) return null;
    return { ereignisse: [{ art: "panne", fahrzeugId: id, ...(iso(von) ? { von: iso(von) } : {}), ...(iso(bis) ? { bis: iso(bis) } : {}) }], wer: txt(kennzeichen), ziel: txt(kennzeichen) ? { ausfall: { wie: "fahrzeug", name: txt(kennzeichen) } } : null };
  },
  /** Unterkunft · Vertrag beenden : la maison n'est plus là pour l'équipe qui y dort. */
  unterkunft_ende({ hausId, name = "" } = {}) {
    const id = txt(hausId); if (!id) return null;
    return { ereignisse: [{ art: "unterkunft_weg", hausId: id }], wer: txt(name), ziel: null };
  },
  /** Wochenplan · eine Schicht absagen (Status « Storniert » ou Ausfallschicht) : la Schicht sort du plan. `block`, `tag` : sa case dans la semaine de `datum`. */
  schicht_absagen({ datum, woche, block, tag, baustelle = "", vorher = null } = {}) {
    const c = zelle({ datum, woche, block, tag }); if (!c) return null;
    return { ereignisse: [{ art: "plan_aenderung", schicht: c, faelltAus: true, ...(vorher ? { vorher } : {}) }], wer: txt(baustelle), fall: vorher ? "Die Schicht ist abgesagt" : "Wenn die Schicht ausfällt", ziel: null };
  },
  /** Wochenplan · die Uhrzeit einer Schicht wurde geändert (`alt` → `neu`, « 07:00-15:00 ») : le moteur rejoue le changement sur la Schicht d'avant. */
  schicht_zeit({ datum, woche, block, tag, alt, neu, baustelle = "" } = {}) {
    const c = zelle({ datum, woche, block, tag }), a = zeitspanne(alt), n = zeitspanne(neu);
    if (!c || !a || !n || (a.von === n.von && a.bis === n.bis)) return null;
    return { ereignisse: [{ art: "plan_aenderung", schicht: c, von: n.von, bis: n.bis, vorher: { uhrzeit: `${a.von}-${a.bis}` } }], wer: txt(baustelle), fall: `Neue Zeit ${n.von}–${n.bis} statt ${a.von}–${a.bis}`, ziel: null };
  },
  /** Wochenplan · une personne a été retirée d'un Kasten (`tage` : 0 = lundi). Le moteur rejoue le retrait sur l'équipe d'avant (`pers`, les lignes du Kasten avant le geste). */
  person_weg({ woche, block, name, maId = "", tage, pers } = {}) {
    const id = personId({ maId, name }), t = Array.isArray(tage) ? tage.filter((d) => zelle({ woche, block, tag: d })) : [];
    if (!id || !t.length || !Array.isArray(pers)) return null;
    return { ereignisse: t.map((tag) => ({ art: "ausfall", personId: id, zelle: { woche: txt(woche), tag }, zeilen: { woche: txt(woche), block, pers } })), wer: txt(name), fall: `Ohne ${txt(name)}`, ziel: null };
  },
});
export const GESTEN_NAMEN = Object.freeze(Object.keys(GESTEN));

/** @returns { ereignisse, wer, ziel, fall? } | null. `ziel` : ce que la ville ouvre (josan/post.js#zielRein) ; `fall` : l'issue que la ligne décrit quand le geste en a deux. */
export function ereignisseAus(geste, daten) {
  const f = GESTEN[geste]; if (!f) return null;
  try { return f(daten || {}); } catch { return null; }
}
/** L'empreinte d'un geste : le même geste ne se recalcule pas à chaque rendu. */
export const gesteSchluessel = (q) => (q ? JSON.stringify(q.ereignisse) : "");

/**
 * Le geste que le bandeau du Wochenplan vient d'enregistrer (lib/planung/planWirkung.js : { tag, aenderungen: [{ pfad, alt, neu }] }), pour le moteur.
 * Seulement ce qu'il sait rejouer, dans UNE case : l'heure d'une Schicht, ou une Schicht passée à « Storniert ». Le reste : null, le bandeau d'hier.
 * @returns { geste, daten } | null
 */
export function ausPlanAenderung(stand) {
  const l = stand && !stand.rueckgaengig && Array.isArray(stand.aenderungen) ? stand.aenderungen : [], woche = txt(stand && stand.tag);
  const weg = woche && l.length ? personWeg(stand, woche) : null; if (weg) return weg;
  const in1 = l.filter((a) => a && Array.isArray(a.pfad) && a.pfad.length === 5 && a.pfad[0] === "blocks" && a.pfad[2] === "days");
  if (!woche || !in1.length) return null;
  const block = Number(in1[0].pfad[1]), tag = Number(in1[0].pfad[3]);
  if (in1.some((a) => Number(a.pfad[1]) !== block || Number(a.pfad[3]) !== tag)) return null;   // plusieurs cases : un autre geste (copie d'un jour …)
  const zeit = in1.find((a) => a.pfad[4] === "uhrzeit"), status = in1.find((a) => a.pfad[4] === "status");
  if (status && txt(status.neu) === "Storniert" && txt(status.alt) !== "Storniert") return { geste: "schicht_absagen", daten: { woche, block, tag, vorher: { status: txt(status.alt) } } };
  if (zeit && zeitspanne(zeit.alt) && zeitspanne(zeit.neu)) return { geste: "schicht_zeit", daten: { woche, block, tag, alt: txt(zeit.alt), neu: txt(zeit.neu) } };
  return null;
}

// ---- les personnes d'une semaine, case par case (la règle de l'app : lib/schichtKern.js#effektiveZelle, « abgerechnet » avant « gemeldet »)
const besetzung = (w) => {
  const out = new Map();
  (Array.isArray(w && w.blocks) ? w.blocks : []).forEach((b, bi) => ((b && b.pers) || []).forEach((z) => ((z && z.perDay) || []).forEach((c, d) => {
    const e = effektiveZelle(c); if (e.name) out.set(`${bi}|${d}|${e.name.toLowerCase()}`, { block: bi, tag: d, name: e.name, maId: e.maId });
  })));
  return out;
};
/** UNE personne sort d'UN Kasten et personne n'y entre : { geste: "person_weg" }. Remplacée, déplacée, ou encore ailleurs le même jour : null (le moteur jouerait une absence qui n'en est pas une). */
function personWeg(stand, woche) {
  const alt = besetzung(stand.altWoche), neu = besetzung(stand.neuWoche), raus = [...alt].filter(([k]) => !neu.has(k)).map(([, v]) => v);
  if (!raus.length || [...neu.keys()].some((k) => !alt.has(k))) return null;
  const { block, name, maId } = raus[0], n = name.toLowerCase();
  if (raus.some((x) => x.block !== block || x.name.toLowerCase() !== n)) return null;
  const tage = raus.map((x) => x.tag).sort((a, b) => a - b);
  if ([...neu.values()].some((x) => x.name.toLowerCase() === n && tage.includes(x.tag))) return null;
  // la place est-elle encore là (une ligne sans nom, avec sa fonction) ? Une ligne supprimée en entier n'a plus de place : « Übernehmen » ne saurait pas où inscrire
  const frei = ((stand.neuWoche.blocks[block] || {}).pers || []).map((z) => (z && z.perDay) || []);
  const platz = tage.every((d) => frei.some((p) => p[d] && !effektiveZelle(p[d]).name && txt(p[d].funktion)));
  // la fonction que cette personne tenait, jour par jour : la feuille « Übernehmen » rend la place avec elle
  const alteZeilen = stand.altWoche.blocks[block].pers || [], plaetze = Object.fromEntries(tage.map((d) => { const z = alteZeilen.find((x) => x && x.perDay && x.perDay[d] && effektiveZelle(x.perDay[d]).name.toLowerCase() === n); return [d, z ? txt(z.perDay[d].funktion) : ""]; }));
  return { geste: "person_weg", daten: { woche, block, name, maId, tage, platz, plaetze, pers: stand.altWoche.blocks[block].pers } };
}
/** Un jour vient d'être dupliqué : les cases qui portent maintenant la marque « kopiertVon » (lib/tagDuplizieren.js) et ne la portaient pas, ou qui viennent d'être recopiées. [] sinon. */
export function kopierteZellen(stand) {
  if (!stand || stand.rueckgaengig || !stand.altWoche || !stand.neuWoche || !Array.isArray(stand.neuWoche.blocks)) return [];
  const marke = (w, b, d) => markenVon((((w.blocks || [])[b] || {}).days || [])[d]).kopiertVon, out = [];
  stand.neuWoche.blocks.forEach((b, bi) => ((b && b.days) || []).forEach((D, d) => {
    const altD = (((stand.altWoche.blocks || [])[bi] || {}).days || [])[d];
    if (D !== altD && marke(stand.neuWoche, bi, d) != null && (marke(stand.altWoche, bi, d) !== marke(stand.neuWoche, bi, d) || txt((D || {}).uhrzeit) !== txt((altD || {}).uhrzeit))) out.push({ block: bi, tag: d });
  }));
  return out;
}
