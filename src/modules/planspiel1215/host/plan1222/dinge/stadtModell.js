// ============================================================
//  PLANSPIEL · PLAN 1222 · DINGE — UN OBJET TOUCHÉ → CE QUE LA VILLE ALLUME. PUR (ni document, ni window).
//  La ville garde ses lieux : gares « g1 ».. « g7 », conditions « bed.<key> », profils « prof.<key> », maisons « bau.<id> »
//  (docs/planspiel-1215/plan). Ici : quels lieux, et quels traits entre eux, pour l'objet choisi (graph.js anleuchten).
//  Un trait rouge ou orange dit une vraie cause d'arrêt de CETTE Schicht ; un trait vert une condition tenue ; gris : pas lue.
//  Aucun nom de personne sur la carte : « 1 Person doppelt verlangt ».
// ============================================================
import { adressSchluessel } from "../../../../../lib/baustellen-adresse.js";
import { ZUSTAND, ART, txt, liste, minuten } from "./_form.js";
import { anleuchten } from "./graph.js";
import { istFrei } from "./antwort.js";

export const MAX_HAEUSER = 8, MAX_KONFLIKTE = 12;
const OHNE_NAME = "bau.ohne-name";

/** Les maisons de la ville (PL_APP.baustellen) ↔ les noms du plan : la même norme de nom que la ville. */
export function bauTafel(baustellen) {
  const buch = {}, ids = new Map(), namen = new Map();
  for (const w of liste(baustellen && baustellen.wochen)) for (const b of [...liste(w && w.mit), ...liste(w && w.ohne)]) {
    const n = txt(b && b.name); if (!n || !b.id) continue;
    const k = adressSchluessel({ baustellenAdr: buch }, n); if (!Object.prototype.hasOwnProperty.call(buch, k)) buch[k] = 1;
    if (!ids.has(k)) ids.set(k, b.id); if (!namen.has(b.id)) namen.set(b.id, n);
  }
  const id = (name) => { const n = txt(name); return !n || n === "—" ? OHNE_NAME : ids.get(adressSchluessel({ baustellenAdr: buch }, n)) || null; };
  return { id, name: (x) => namen.get(x) || null };
}
/** Les noms écrits dans le plan pour cette maison (deux graphies d'un même chantier : une seule maison). */
export const namenAmHaus = (graph, tafel, bau) => [...new Set(liste(graph && graph.welt.schichten).map((s) => txt(s.baustelle)))].filter((n) => tafel.id(n) === bau);

const wortKonflikt = (k) => (k.art === "person" ? "1 Person doppelt verlangt" : k.art === "fahrzeug" ? "1 Fahrzeug doppelt verlangt" : `${ART[k.art].eins}: ${k.kurz}`);
function konfliktLinien(graph, tafel, nur = null) {
  const je = new Map();
  for (const k of graph.geteilt) {
    if (!k.konflikt) continue;
    for (const [a, b] of k.paare) {
      if (nur && !nur.has(a) && !nur.has(b)) continue;
      const von = tafel.id(graph.dinge.get(a).roh.baustelle), nach = tafel.id(graph.dinge.get(b).roh.baustelle);
      if (!von || !nach || von === nach) continue;
      const key = [von, nach].sort().join(">"), x = je.get(key) || { von, nach, zustand: "rot", dinge: new Set(), text: wortKonflikt(k) };
      x.dinge.add(k.ding); if (x.dinge.size > 1) x.text = `${x.dinge.size} Dinge doppelt verlangt`;
      je.set(key, x);
    }
  }
  return [...je.values()].map(({ dinge, ...x }) => ({ ...x, zahl: dinge.size })).sort((a, b) => b.zahl - a.zahl || (a.von + a.nach < b.von + b.nach ? -1 : 1));
}

/** Rien de choisi (question « Baustellen ») : seulement ce que deux Baustellen se disputent. */
export const konflikteInDerStadt = (graph, tafel) => { const l = konfliktLinien(graph, tafel); return { haeuser: [...new Set(l.slice(0, MAX_KONFLIKTE).flatMap((x) => [x.von, x.nach]))], orte: [], linien: l.slice(0, MAX_KONFLIKTE), mehr: Math.max(0, l.length - MAX_KONFLIKTE) }; };

export function lichtInDerStadt(graph, id, tafel) {
  const a = anleuchten(graph, id); if (!a) return null;
  const haeuser = [...new Set((a.art === "baustelle" ? [graph.dinge.get(id).name] : a.schichten.map((s) => graph.dinge.get(s).roh.baustelle)).map((n) => tafel.id(n)).filter(Boolean))];
  const orte = [...new Set([...a.glieder.map((g) => `g${g.nr}`), ...a.bedingungen.map((b) => `bed.${b.key}`), ...a.profile.map((p) => `prof.${p.key}`)])].filter((o) => o !== "prof.lohn");
  const linien = new Map(), dazu = (von, nach, zustand, text) => { if (!von || !nach || von === nach || von === "prof.lohn") return; const k = `${von}>${nach}`, alt = linien.get(k); if (!alt || ZUSTAND[zustand].rang > ZUSTAND[alt.zustand].rang) linien.set(k, { von, nach, zustand, text }); };
  // chaque cause d'arrêt : du lieu qui bloque vers la maison, et de qui doit agir vers ce lieu
  for (const s of a.schichten) {
    const d = graph.dinge.get(s), haus = tafel.id(d.roh.baustelle);
    for (const g of [...d.gruende, ...liste(graph.dinge.get(`ln:${d.roh.id}`)?.gruende)]) {
      const ort = g.bedingung ? `bed.${g.bedingung}` : g.glied ? `g${g.glied}` : null; if (!ort) continue;
      dazu(ort, haus, g.zustand, g.code !== "geteilt" ? g.text.split(":")[0] : g.ding.startsWith("person:") || g.ding.startsWith("fahrzeug:") ? "doppelt verlangt" : g.text.split(": ").pop()); dazu(`prof.${g.profil}`, ort, g.zustand, "");
    }
  }
  // une seule Schicht : aussi ce qui tient déjà et ce qui n'est pas lu
  if (a.schichten.length === 1 && haeuser.length === 1) {
    for (const b of a.bedingungen) if (b.zustand === "ok" || b.zustand === "unbekannt") dazu(`bed.${b.key}`, haeuser[0], b.zustand, "");
    for (const g of a.glieder) dazu(`g${g.nr}`, haeuser[0], "ok", "");
  } else for (const g of a.glieder) if (g.wie === "selbst") for (const h of haeuser.slice(0, 1)) dazu(`g${g.nr}`, h, "ok", "");
  const sicht = new Set(haeuser.slice(0, MAX_HAEUSER)), konflikt = konfliktLinien(graph, tafel, new Set(a.schichten));
  for (const k of konflikt.slice(0, MAX_HAEUSER)) { sicht.add(k.von); sicht.add(k.nach); }
  const l = [...[...linien.values()].filter((x) => !x.nach.startsWith("bau.") || sicht.has(x.nach)), ...konflikt.filter((k) => sicht.has(k.von) && sicht.has(k.nach))]
    .sort((x, y) => ZUSTAND[x.zustand].rang - ZUSTAND[y.zustand].rang);   // les traits graves dessinés en dernier, au-dessus
  return { haeuser: [...sicht], orte, linien: l, mehr: Math.max(0, haeuser.length - MAX_HAEUSER) };
}

const haengt = (e, nr) => !!e.stufen && (e.stufen[nr] === "nein" || e.stufen[nr] === "offen");
/** Les heures arrêtées à UN maillon : jusqu'au jour où compte la gare (le même nombre qu'elle : verloren, offen), puis la suite de la semaine.
 *  Après ce jour, une étape qui n'est pas encore due (4, 5) n'est pas une attente. */
export function zahlAmGlied(graph, nr) {
  const w = graph.welt, je = { verloren: [], offen: [], danach: [] };
  for (const d of graph.dinge.values()) if (d.art === "schicht") for (const e of d.roh.einsaetze || []) {
    if (!haengt(e, nr)) continue;
    const nein = e.stufen[nr] === "nein", spaeter = !!w.istBis && d.roh.datum > w.istBis;
    if (!spaeter) je[nein ? "verloren" : "offen"].push(e); else if (nein || nr <= 3) je.danach.push(e);
  }
  // des heures arrivées juste avant ce maillon, mais que l'état commun n'a pas lues ici : la gare dit « nicht gelesen », nous aussi
  const ng = [...graph.dinge.values()].some((d) => d.art === "schicht" && !!w.istBis && d.roh.datum <= w.istBis && (d.roh.einsaetze || []).some((e) => e.stufen && e.stufen[nr] == null && e.stufen[nr - 1] === "ja"));
  const z = (l) => ({ n: l.length, stunden: l.reduce((n, e) => n + minuten(e.stunden), 0) / 60 });
  return { text: (w.istBis && w.istText) || null, gelesen: !ng, verloren: z(je.verloren), offen: z(je.offen), danach: z(je.danach), frei: z([...je.verloren, ...je.offen, ...je.danach].filter((e) => nr === 3 && e.antwort && istFrei(e.antwort.art))) };
}

/** Les Schichten arrêtées ou en attente à une gare, à une condition ou chez un profil → [{ id, name, zustand, text, stunden }]. */
export function dingeAmOrt(graph, ort) {
  const g = /^g([1-7])$/.exec(ort), b = /^bed\.(\w+)$/.exec(ort), p = /^prof\.(\w+)$/.exec(ort);
  if (!g && !b && !p) return null;
  const hier = (x) => (g ? x.glied === Number(g[1]) : b ? x.bedingung === b[1] : x.profil === p[1]), out = new Map();
  for (const d of graph.dinge.values()) {
    if (d.art !== "schicht" && d.art !== "ln") continue;
    const l = d.gruende.filter(hier); if (!l.length) continue;
    const s = d.art === "ln" ? graph.dinge.get(`schicht:${d.roh.schicht}`) : d, x = l.reduce((u, v) => (ZUSTAND[v.zustand].rang > ZUSTAND[u.zustand].rang ? v : u)), alt = out.get(s.id);
    if (!alt || ZUSTAND[x.zustand].rang > ZUSTAND[alt.zustand].rang) out.set(s.id, { id: s.id, name: s.name, zustand: x.zustand, text: x.text, frueher: !!graph.welt.istBis && s.roh.datum <= graph.welt.istBis, stunden: g ? s.roh.einsaetze.filter((e) => haengt(e, Number(g[1]))).reduce((n, e) => n + minuten(e.stunden), 0) / 60 || null : s.stunden });
  }
  return [...out.values()].sort((u, v) => ZUSTAND[v.zustand].rang - ZUSTAND[u.zustand].rang || (v.stunden || 0) - (u.stunden || 0) || (u.id < v.id ? -1 : 1));
}

/** Une gare touchée (« 7,5 Std. ») : la ville isole les Baustellen des Schichten qui y sont arrêtées ; d'abord celles que la gare compte déjà. */
export function lichtAmBahnhof(graph, ort, tafel) {
  const l = dingeAmOrt(graph, ort) || [], jetzt = l.filter((x) => x.frueher), zeigen = jetzt.length ? jetzt : l, je = new Map();
  for (const x of zeigen) { const h = tafel.id(graph.dinge.get(x.id).roh.baustelle); if (h && (!je.has(h) || ZUSTAND[x.zustand].rang > ZUSTAND[je.get(h).zustand].rang)) je.set(h, x); }
  if (!je.size) return null;
  const haeuser = [...je.keys()].slice(0, MAX_HAEUSER), profile = [...new Set(zeigen.flatMap((x) => graph.dinge.get(x.id).gruende.filter((g) => `g${g.glied}` === ort).map((g) => `prof.${g.profil}`)))].filter((p) => p !== "prof.lohn");
  return { haeuser, orte: [ort, ...profile], linien: haeuser.map((h) => ({ von: ort, nach: h, zustand: je.get(h).zustand, text: je.get(h).text.split(":")[0] })), mehr: je.size - haeuser.length };
}

/** Un mot par chose : la liste d'hier appelle « Schicht » l'heure d'UNE personne ; ici une Schicht est une équipe un jour, et cette ligne-là un
 *  « Einsatz ». Seuls les nombres écrits devant le mot changent de nom, dans le texte, jamais dans une balise. */
export const einWort = (html) => String(html || "").replace(/(^|>)([^<]*)/g, (_, a, t) => a + t.replace(/(\d) Schichten\b/g, "$1 Einsätze").replace(/(^|\D)1 Schicht\b/g, "$11 Einsatz").replace(/^Schichten \(geplant\)/, "Einsätze (geplant)").replace(/^alle Schichten bestätigt/, "alle Einsätze bestätigt"));
/** Toute la fiche d'une Baustelle, tête comprise ; le nom, les ids et les fonctions restent tels quels. */
export const einWortFiche = (b) => Object.fromEntries(Object.entries(b).map(([k, v]) => [k, k === "name" || k === "id" ? v : typeof v === "string" ? einWort(v) : Array.isArray(v) ? v.map((x) => (typeof x === "string" ? einWort(x) : x)) : v]));
