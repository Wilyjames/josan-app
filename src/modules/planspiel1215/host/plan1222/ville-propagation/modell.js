// ============================================================
//  PLANSPIEL 1222 · VILLE-PROPAGATION — LE MODÈLE : un incident et toutes ses suites = UN dossier (concept V2 §12.2). PUR.
//  Rien n'est recalculé : les dossiers, les profils prévenus, les signaux et le critère de fin viennent de v2/propagation
//  (par v2Signale, lesen.js). Le moteur ouvre un dossier par objet source ; ici ces dossiers sont réunis quand ils parlent du même
//  fait :
//    · la même Schicht (sans personne ET sans conducteur ET sans lit = un seul dossier, plusieurs causes) ;
//    · la même personne empêchée sur plusieurs Schichten (cinq jours d'absence = un seul dossier) ;
//    · le lit ou le conducteur qui manque à la même équipe, au même chantier, plusieurs jours (§12.1 : « toutes les nuits, occupants ») ;
//    · le matériel qui manque au même chantier.
//  Seules les Schichten que le fait touche DIRECTEMENT réunissent deux dossiers ; celles atteintes de proche en proche (les autres
//  Schichten des mêmes personnes) sont des suites possibles, elles ne fusionnent rien : sinon toute la semaine serait un dossier.
//  Chaque cause garde son propre dossier dans `teile`. Aucun nom, aucun motif ; un fait d'un domaine que le lecteur ne lit pas est
//  absent. Les heures : chaque Schicht touchée compte une fois.
// ============================================================
import { ereignisDef } from "../../../../v2/propagation/ereignisse.js";
import { FAKT_ART } from "../../../../v2/propagation/dossierSichten1220.js";
import { berlinTeile } from "../../../../v2/kern/zeit.js";
import { DROHT, ORT_VON, PROFIL_NAME, betroffene, pruefenText } from "./orte.js";

export const SEHEN_ALLES = new Set(["chefin", "master", "teamleiter"]);
const F = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 1 });
const zwei = (n) => String(n).padStart(2, "0");
const tagText = (iso) => { const [y, m, d] = String(iso).split("-"); return `${d}.${m}.${y}`; };
const uhr = (t) => `${zwei(t.stunde)}:${zwei(t.minute || 0)}`;
export const stundenText = (min) => (Number.isFinite(min) ? `${F.format(min / 60)} Std.` : "nicht gelesen");
export const wannText = (min) => { if (!Number.isInteger(min)) return null; const t = berlinTeile(min); return `${tagText(t.tag)}, ${uhr(t)} Uhr`; };
export const schichtZeit = (s) => { const a = berlinTeile(s.von), b = berlinTeile(s.bis); return `${tagText(a.tag)}, ${uhr(a)}–${uhr(b)} Uhr`; };

export const uhrText = (min) => (Number.isInteger(min) ? uhr(berlinTeile(min)) : null);

/** Les Schichten que le fait touche lui-même : celles du dossier qui ne sont au bout d'aucun chemin de la propagation. */
export function direkteSchichten(d) {
  const erreicht = new Set((d.pfade || []).map((p) => p[p.length - 1]));
  return (d.engagements || []).filter((e) => !erreicht.has(`engagement:${e}`));
}
/** Depuis une ressource (un véhicule), le premier pas EST la Schicht touchée ; sinon les Schichten directes. */
function treffer(d) {
  const direkt = direkteSchichten(d);
  if (direkt.length) return direkt;
  return [...new Set((d.pfade || []).filter((p) => p.length === 2 && p[0].startsWith("ressource:") && p[1].startsWith("engagement:")).map((p) => p[1].slice(11)))];
}

const domaene = (d) => { const art = String(d.quelle || "").split(":")[0]; return art === "person" ? "verwaltung" : (FAKT_ART[art] || [null, "plan"])[1]; };
/** Ce lecteur peut-il savoir que ce fait existe ? Les droits du Verlauf, par domaine (anschluss/sicht.js) ; l'argent : darfGeld. */
export const darfSehen = (d, L, geldAn, eigene = null) => !!(L && L.gelesen && L.darf && (L.darf[domaene(d)] === true || anMich(d, eigene)) && (!d.geld || geldAn));
/** Le serveur a adressé ce fait à ce lecteur lui-même (sa file du Zwilling) : il le lit déjà là-bas. Toutes les causes doivent l'être. */
const anMich = (d, eigene) => !!eigene && (d.ursachen || []).length > 0 && d.ursachen.every((u) => eigene.has(u.ereignis));

const JE_TRUPP = ["unterkunft_weg", "fahrer_fehlt"];
/** Union-find sur les Schichten touchées et sur les personnes (`sperre`, `leute` : { schichtId: [ressourceId] }, jamais montrés). */
function gruppen(dossiers, { sperre = {}, leute = {}, schichten = {} }) {
  const vater = new Map(dossiers.map((d) => [d.id, d.id]));
  const w = (x) => { while (vater.get(x) !== x) x = vater.get(x); return x; };
  const je = new Map();
  for (const d of dossiers) {
    const T = treffer(d), marken = T.map((e) => `s:${e}`);
    if ((d.ursachen || []).some((u) => u.typ === "nicht_verfuegbar" || u.typ === "fahrer_fehlt")) for (const e of T) for (const r of sperre[e] || []) marken.push(`r:${r}`);
    for (const typ of JE_TRUPP) if ((d.ursachen || []).some((u) => u.typ === typ)) for (const e of T) for (const r of leute[e] || []) marken.push(`${typ}:${r}|${(schichten[e] || {}).baustelle}`);
    if ((d.ursachen || []).some((u) => u.typ === "material_fehlt")) for (const e of T) if ((schichten[e] || {}).baustelle) marken.push(`material:${schichten[e].baustelle}`);
    for (const m of marken) { if (!je.has(m)) { je.set(m, d.id); continue; } const a = w(je.get(m)), b = w(d.id); if (a !== b) vater.set(b, a); }
  }
  const G = new Map();
  for (const d of dossiers) { const k = w(d.id); if (!G.has(k)) G.set(k, []); G.get(k).push(d); }
  return [...G.values()];
}

/**
 * @param roh { dossiers, signale, abschluss?, schichten: { [id]: { baustelle, von, bis } }, woche: Set, sperre } (lesen.js) ; null = pas lu
 * @param o   { profil, L (leserAus), geld (darfGeld), hatOrt, markenGelesen }
 * → null (nicht gelesen) | { vorgaenge: [Vorgang], jeTyp: { [typ]: n }, schichten }
 */
export function vorgaengeBilden(roh, { profil = null, L = null, geld = false, hatOrt = () => true, markenGelesen = false } = {}) {
  if (!roh || !Array.isArray(roh.dossiers) || !L || !L.gelesen) return null;
  const S = roh.schichten || {}, inWoche = (id) => !!S[id] && (!roh.woche || roh.woche.has(id));
  const sichtbar = roh.dossiers.filter((d) => d && d.id && (d.ursachen || []).some((u) => ereignisDef(u.typ)) && darfSehen(d, L, geld, roh.eigene));
  const sig = new Map((roh.signale || []).map((s) => [`${s.dossierId}|${s.an && s.an.profil}`, s]));
  const aus = [];
  for (const g of gruppen(sichtbar, roh)) {
    const ursachen = new Map();
    for (const d of g) for (const u of d.ursachen) { const def = ereignisDef(u.typ); if (!def) continue; const x = ursachen.get(u.typ) || { typ: u.typ, titel: def.titel, ort: ORT_VON[u.typ], anzahl: 0, meldungen: 0 }; x.anzahl += 1; x.meldungen += u.meldungen || 1; ursachen.set(u.typ, x); }
    const U = [...ursachen.values()].map((u) => ({ ...u, ort: hatOrt(u.ort) ? u.ort : "zw.tuerme" })), defs = U.map((u) => ereignisDef(u.typ));
    // qui : le rôle le plus fort l'emporte (handelt > reagiert > prüft)
    const rolle = new Map(), stark = { handelt: 3, reagiert: 2, prueft: 1 }, setze = (p, r) => { if (p !== "lohn" && PROFIL_NAME[p] && (stark[rolle.get(p)] || 0) < stark[r]) rolle.set(p, r); };
    for (const d of g) { const h = (roh.signale || []).find((s) => s.dossierId === d.id && s.handeln === "du"); for (const p of d.reagieren || []) setze(p, (h ? h.an.profil : d.reagieren[0]) === p ? "handelt" : "reagiert"); }
    for (const def of defs) betroffene(def).prueft.forEach((p) => setze(p, "prueft"));
    if (!SEHEN_ALLES.has(profil) && !rolle.has(profil)) continue;
    const direkt = [...new Set(g.flatMap(treffer))].filter((id) => S[id]), folge = [...new Set(g.flatMap((d) => d.engagements || []))].filter((id) => !direkt.includes(id) && inWoche(id));
    const schichten = direkt.map((id) => ({ id, baustelle: L.darf.plan ? S[id].baustelle : null, zeit: schichtZeit(S[id]), von: S[id].von, vorbei: Number.isInteger(roh.jetzt) && S[id].bis <= roh.jetzt,
      gruende: U.filter((u) => g.some((d) => d.ursachen.some((x) => x.typ === u.typ) && treffer(d).includes(id))).map((u) => u.titel),
      ersatz: (roh.sperre || {})[id] && (roh.verdikt || {})[id] ? roh.verdikt[id] !== "nicht_moeglich" : null, minuten: S[id].bis - S[id].von })).sort((a, b) => a.von - b.von);
    const fristen = g.map((d) => d.frist).filter(Number.isInteger), kommt = fristen.filter((f) => !Number.isInteger(roh.jetzt) || f > roh.jetzt), frist = kommt.length ? Math.min(...kommt) : fristen.length ? Math.min(...fristen) : null;
    const offenS = schichten.filter((s) => !s.vorbei);
    const orte = [...new Set(schichten.map((s) => s.baustelle).filter((x) => x && x !== "—"))];
    const profile = [...rolle].map(([id, r]) => {
      const zst = g.map((d) => sig.get(`${d.id}|${id}`)).filter(Boolean).map((s) => s.zustand);
      const z = zst.length && (markenGelesen && id === profil || zst.some((x) => x !== "neu")) ? ["neu", "gelesen", "uebernommen", "ausgefuehrt", "ergebnis_geprueft"].find((k) => zst.includes(k)) : null;
      return { id, name: PROFIL_NAME[id], rolle: r, ort: hatOrt(`prof.${id}`) ? `prof.${id}` : null, zustand: z };
    }).sort((a, b) => stark[b.rolle] - stark[a.rolle]);
    const teile = g.map((d) => d.id).sort();
    const akt = (roh.abschluss || []).filter((a) => a && teile.includes(a.dossierId));
    aus.push({ id: teile[0], teile, typen: Object.fromEntries(g.map((d) => [d.id, d.ursachen.map((u) => u.typ).filter(ereignisDef)])), titel: U.map((u) => u.titel).join(" · "), wo: orte.length > 2 ? `${orte.slice(0, 2).join(", ")} und ${orte.length - 2} weitere` : orte.join(", "),
      ursachen: U, ort: U[0].ort, schichten, minuten: offenS.length ? offenS.reduce((n, s) => n + s.minuten, 0) : null, offen: offenS.length, vorbei: schichten.length > 0 && !offenS.length, folge: folge.length, profile,
      pruefen: pruefenText(defs.flatMap((d) => d.pruefen)), abschluss: [...new Set(defs.map((d) => d.abschluss))], frist, fristText: frist == null ? null : `${kommt.length ? "bis" : "überfällig seit"} ${wannText(frist)}`,
      prioritaet: g.some((d) => d.prioritaet), zu: akt.length === teile.length && akt.every((a) => a.stand === "abgeschlossen") });
  }
  aus.sort((a, b) => a.vorbei - b.vorbei || b.prioritaet - a.prioritaet || (a.frist ?? Infinity) - (b.frist ?? Infinity) || (b.minuten || 0) - (a.minuten || 0) || a.id.localeCompare(b.id));
  const jeTyp = {}; for (const v of aus) for (const u of v.ursachen) jeTyp[u.typ] = (jeTyp[u.typ] || 0) + 1;
  return { vorgaenge: aus, jeTyp, schichten: new Set(aus.flatMap((v) => v.schichten.map((s) => s.id))).size };
}

const ROLLE_TEXT = { handelt: "handelt", reagiert: "", prueft: "" };
/** Les traits de la carte (forme de PL.karte.bezuege) : du lieu du fait vers chaque profil touché ; les autres causes y mènent. */
export function linien(v, ort = v && v.ort) {
  if (!v) return [];
  const L = v.ursachen.filter((u) => u.ort !== ort).map((u) => ({ von: u.ort, nach: ort, art: "fehlt", text: u.titel }));
  const droht = v.offen ? v.ursachen.map((u) => DROHT[u.typ]).find(Boolean) : null; if (droht && droht !== ort) L.unshift({ von: ort, nach: droht, art: "fehlt", text: `${stundenText(v.minuten)} gefährdet` });
  for (const p of v.profile) if (p.ort && p.ort !== ort) L.push({ von: ort, nach: p.ort, art: p.rolle === "handelt" ? "handelt" : "stoerung", text: ROLLE_TEXT[p.rolle], leise: p.rolle === "prueft" });
  return L;
}
/** Le trajet d'un des 17 événements, sans cas : le chemin seulement. */
export const linienWeg = (w, hatOrt = () => true) => [...w.reagieren.map((p, i) => [p, i ? "stoerung" : "handelt", i ? "" : "handelt", false]), ...w.prueft.map((p) => [p, "stoerung", "", true])]
  .map(([p, art, text, leise]) => ({ von: w.ort, nach: `prof.${p}`, art, text, leise })).filter((l) => l.von !== l.nach && hatOrt(l.nach));
export const orteVon = (l, ort) => [...new Set([ort, ...l.flatMap((x) => [x.von, x.nach])].filter(Boolean))];

/** Ce qui vient d'arriver entre deux lectures : un dossier du moteur qui n'existait pas. Première lecture ou lecture manquante : rien.
 *  → [{ v, art: "neu" | "dazu", titel, ort }] : le titre et le lieu de ce qui est NOUVEAU (« dazu » : une suite de plus dans un dossier déjà ouvert). */
export function geradePassiert(alt, neu) {
  if (!alt || !neu) return [];
  const da = new Set(alt.vorgaenge.flatMap((v) => v.teile));
  return neu.vorgaenge.filter((v) => !v.vorbei && v.teile.some((t) => !da.has(t))).map((v) => {   // une Schicht déjà passée n'arrive pas « gerade »
    const typen = new Set(v.teile.filter((t) => !da.has(t)).flatMap((t) => v.typen[t] || [])), U = v.ursachen.filter((u) => typen.has(u.typ));
    return { v, art: v.teile.some((t) => da.has(t)) ? "dazu" : "neu", titel: (U.length ? U : v.ursachen).map((u) => u.titel).join(" · "), ort: (U[0] || v.ursachen[0]).ort };
  });
}
/** Ce qui s'est réglé entre deux lectures : [{ v, titel, offen }] ; `offen` = le dossier où d'autres causes restent (null : tout est réglé).
 *  Une cause n'est réglée que si elle ne reste nulle part dans ce qui était son dossier. Une Schicht passée n'est pas un règlement. */
export function geradeErledigt(alt, neu) {
  if (!alt || !neu) return [];
  const da = new Map(neu.vorgaenge.flatMap((v) => v.teile.map((t) => [t, v])));
  return alt.vorgaenge.map((v) => {
    if (v.vorbei) return null;
    const rest = v.teile.filter((t) => da.has(t)); if (rest.length === v.teile.length) return null;
    const bleibt = new Set(rest.flatMap((t) => da.get(t).ursachen.map((u) => u.typ))), weg = v.ursachen.filter((u) => !bleibt.has(u.typ));
    return weg.length ? { v, titel: weg.map((u) => u.titel).join(" · "), offen: rest.length ? da.get(rest[0]) : null } : null;
  }).filter(Boolean).sort((a, b) => !!a.offen - !!b.offen);
}
export const DRINGEND_MIN = 24 * 60;
/** Les Urgences (audit §3, indicateur 3) : les incidents UNIQUES qui ont une échéance. rot : l'échéance est passée, ou elle tombe dans les 24 h, ou le moteur dit
 *  « Priorität » ; orange : elle vient plus tard. Un incident compte une fois, quel que soit le nombre de métiers et de causes ; ses heures
 *  aussi, même quand deux incidents touchent la même Schicht. Sans échéance : à part. null = pas lu. */
export function dringende(stand, jetzt) {
  if (!stand) return null;
  const rot = [], orange = [], ohneFrist = [], je = new Map();
  for (const v of stand.vorgaenge) { if (v.vorbei) continue; (v.prioritaet || (v.frist != null && v.frist - jetzt <= DRINGEND_MIN) ? rot : v.frist != null ? orange : ohneFrist).push(v); }
  for (const v of [...rot, ...orange]) for (const s of v.schichten) if (!s.vorbei) je.set(s.id, s.minuten);
  const l = [...rot, ...orange], fristen = l.map((v) => v.frist).filter((f) => f != null && f > jetzt);
  return { rot, orange, ohneFrist, anzahl: l.length, minuten: je.size ? [...je.values()].reduce((a, b) => a + b, 0) : null, naechste: fristen.length ? Math.min(...fristen) : null };
}
/** Combien d'incidents ouverts à chaque lieu : { [ort]: n }. */
export function offenJeOrt(stand) { const o = {}; for (const v of (stand && stand.vorgaenge) || []) if (!v.vorbei) for (const ort of new Set(v.ursachen.map((u) => u.ort))) o[ort] = (o[ort] || 0) + 1; return o; }
/** L'étiquette d'un pont : jamais « in Ordnung » ni « frei » là où un incident est ouvert. */
export const brueckenZeilen = (zeilen, n) => (n ? zeilen.map((z) => (z && (z[0] === "in Ordnung" || z[0] === "frei") ? [n === 1 ? "1 Vorfall offen" : `${n} Vorfälle offen`, "z-gelb"] : z)) : zeilen);
export const vorgangVon = (stand, id) => (stand && id ? stand.vorgaenge.find((v) => v.teile.includes(id)) || null : null);
