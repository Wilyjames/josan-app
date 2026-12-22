// ============================================================
//  PLANSPIEL · PLAN 1222 · DINGE — LE GRAPHE DES OBJETS RÉELS DE LA SEMAINE, et « toucher un objet allume le reste » (concept §2).
//  PUR. Entrée : `welt` (forme ci-dessous, construite par ausApp.js depuis l'état commun et la semaine déjà jugée, ou _probe.js).
//
//  welt = {
//    gelesenAm, kw, von, bis, heute,                  jours ISO ; `heute` vient de l'appelant (aucune horloge ici)
//    gelesen { projekte, lv, nachtraege, fahrzeuge, unterkuenfte, material, nachweise, ln, vorgaenge }    bool : source lue ?
//    projekte   [{ id, name, baustellen[], glieder[7] | null (stand.projekte[].glieder), huelle { stunden, quelle } | null,
//                  lv [{ nr, text, einheit, soll, verbraucht, codes[] }] | null, schwelle (0..1 | null), nachtraege [{ id, name, status }] | null }]
//    schichten  [{ id, baustelle, projekt (id | null), datum, von, bis (minutes epoch | null), zeit ("22:00–06:00" | null),
//                  einsaetze [{ id, funktion, stunden, stufen { 2..7: "ja"|"offen"|"nein"|null } }],      une ligne = un Einsatz de stand.schichten
//                  posten    [{ funktion, person (id | null), kandidaten [{ person, art: "sofort"|"klaeren"|"anderswo", gruende[] }] | null }],
//                  bedingungen { [key]: { zustand, text } }, fahrzeuge [id], unterkuenfte [id], material [{ id, menge }],
//                  ln { zustand, text } | null }]
//    personen [{ id, name | null }]   fahrzeuge [{ id, name, zustand, text }]   unterkuenfte [{ id, name, plaetze }]
//    material [{ id, name, frei }]    nachweise [{ id, person, name, ablauf, zustand }]
//    lnFristTage (jours jusqu'au LN, Frist réglée) | null
//    vorgaenge  [{ id, ablauf, titel, zustand, bezug [id d'objet] }] | null     dossiers en cours (fenêtre ABLAEUFE)
//  }
//  Une personne sans nom transmis est « eine Person » : comptée, jamais nommée (concept §2, plan C).
//
//  graph = { welt, dinge: Map(id → Ding), nachbarn: Map(id → Map(id → art de l'arête)), geteilt: Konflikt[] }
//  Ding  = { id, art, name, zustand, gruende [{ text, zustand, profil, glied?, bedingung?, ding? }], stunden | null, roh }
// ============================================================
import { ART, GLIEDER, BEDINGUNGEN, ABLAEUFE_GLIED, ABLAEUFE_BEDINGUNG, ZUSTAND, NG, txt, liste, zahl, cmp, did, artVon, minuten, schlechtester, zustandGueltig, tagText, datum, anzahl } from "./_form.js";
import { geteilteRessourcen } from "./geteilt.js";
import { ANTWORT, istFrei } from "./antwort.js";

export const EINE_PERSON = "eine Person";
const PROFIL_GLIED = Object.fromEntries(GLIEDER.map((g) => [g.nr, g.profil]));
const PROFIL_BED = Object.fromEntries(BEDINGUNGEN.map((b) => [b.key, b.profil]));
const NAME_BED = Object.fromEntries(BEDINGUNGEN.map((b) => [b.key, b.label]));

/** Les heures d'une Schicht : Σ de ses Einsätze, en minutes entières. null si aucun Einsatz n'est lu. */
export const schichtMinuten = (s) => (liste(s.einsaetze).length ? s.einsaetze.reduce((n, e) => n + minuten(e.stunden), 0) : null);
export const schichtZeit = (s) => `${tagText(s.datum)}${s.zeit ? `, ${s.zeit}` : ""}`;
export const personName = (graph, id) => { const d = graph.dinge.get(did("person", id)); return d ? d.name : EINE_PERSON; };

/** Ses heures qui comptent : sans les Einsätze qui tombent (maillon 2 « nein »), comme la liste et le Leitstand. */
const faelltAus = (e) => !!e.stufen && e.stufen[2] === "nein";
export function einsatzZahl(schichten) {
  const alle = schichten.flatMap((s) => liste(s.einsaetze)), da = alle.filter((e) => !faelltAus(e)), summe = (l) => l.reduce((n, e) => n + minuten(e.stunden), 0) / 60;
  return { einsaetze: da.length, stunden: summe(da), ausfall: alle.length - da.length, ausfallStunden: summe(alle.filter(faelltAus)) };
}
/** Elle a eu lieu : ses conditions ne peuvent plus l'arrêter ; restent la preuve et ce qui a manqué. */
export const istGelaufen = (s) => { const da = liste(s.einsaetze).filter((e) => !faelltAus(e)); return da.length > 0 && da.every((e) => e.stufen && e.stufen[4] === "ja"); };

/** L'état d'une Schicht et ses motifs, un par un : couverture, confirmation, conditions, double emploi. */
function schichtGruende(s) {
  const g = [];
  const leer = liste(s.posten).filter((p) => !p.person);
  if (leer.length) g.push({ code: "unbesetzt", zustand: "rot", glied: 2, profil: PROFIL_GLIED[2], text: `Nicht besetzt: ${leer.map((p) => txt(p.funktion) || "Funktion").join(", ")}` });
  const stufe = (nr, wert) => liste(s.einsaetze).filter((e) => e.stufen && e.stufen[nr] === wert).length;
  // la réponse de chacun : un refus libère le poste, un retard non
  const ohneZusage = liste(s.einsaetze).filter((e) => e.stufen && (e.stufen[3] === "nein" || e.stufen[3] === "offen")), abgesagt = ohneZusage.filter((e) => e.antwort && istFrei(e.antwort.art)).length;
  const wort = [...new Set(ohneZusage.filter((e) => e.antwort && e.antwort.art !== "ja" && !istFrei(e.antwort.art)).map((e) => ANTWORT[e.antwort.art]))];
  const n2 = stufe(2, "nein"), n3 = ohneZusage.length - abgesagt, n4 = stufe(4, "nein");
  if (n2) g.push({ code: "ausfall", zustand: "rot", glied: 2, profil: PROFIL_GLIED[2], text: `${anzahl(n2, "Einsatz fällt aus", "Einsätze fallen aus")}` });
  if (abgesagt) g.push({ code: "abgesagt", zustand: "rot", glied: 3, profil: PROFIL_GLIED[3], text: `Ersatz fehlt, abgesagt oder abwesend: ${anzahl(abgesagt, "Einsatz", "Einsätze")}` });
  if (n3) g.push({ code: "unbestaetigt", zustand: "offen", glied: 3, profil: PROFIL_GLIED[3], text: `Noch nicht bestätigt: ${anzahl(n3, "Einsatz", "Einsätze")}${wort.length ? ` (${wort.join(", ")})` : ""}` });
  if (n4) g.push({ code: "nicht_durchgefuehrt", zustand: "rot", glied: 4, profil: PROFIL_GLIED[4], text: `Nicht durchgeführt: ${anzahl(n4, "Einsatz", "Einsätze")}` });
  if (!istGelaufen(s)) for (const b of BEDINGUNGEN) {
    const x = s.bedingungen && s.bedingungen[b.key];
    if (x && (x.zustand === "rot" || x.zustand === "offen")) g.push({ code: "bedingung", zustand: x.zustand, bedingung: b.key, profil: b.profil, text: `${NAME_BED[b.key]}: ${txt(x.text) || ZUSTAND[x.zustand].wort}` });
  }
  return g;
}

export function graphBauen(welt) {
  const w = welt && typeof welt === "object" ? welt : {};
  const dinge = new Map(), nachbarn = new Map();
  const setze = (d) => { if (!dinge.has(d.id)) { dinge.set(d.id, d); nachbarn.set(d.id, new Map()); } return dinge.get(d.id); };
  const verbinde = (a, b, art) => { if (a !== b && nachbarn.has(a) && nachbarn.has(b)) { nachbarn.get(a).set(b, art); nachbarn.get(b).set(a, art); } };
  const ding = (a, id, name, zustand, roh, extra = {}) => setze({ id: did(a, id), art: a, name: txt(name) || ART[a].eins, zustand: zustandGueltig(zustand), gruende: [], stunden: null, roh, ...extra });

  // les ressources d'abord, puis ce qui les demande : une arête vers un objet non lu ne s'invente pas
  for (const p of liste(w.personen)) ding("person", p.id, p.name || EINE_PERSON, "ok", p);
  for (const f of liste(w.fahrzeuge)) { const d = ding("fahrzeug", f.id, f.name, f.zustand || "ok", f); if (d.zustand === "rot" || d.zustand === "offen") d.gruende.push({ code: "fahrzeug", zustand: d.zustand, bedingung: "fahrzeug", profil: "fuhrpark", text: txt(f.text) || ZUSTAND[d.zustand].wort }); }
  for (const u of liste(w.unterkuenfte)) ding("unterkunft", u.id, u.name, "ok", u);
  for (const m of liste(w.material)) ding("material", m.id, m.name, zahl(m.frei) == null ? "unbekannt" : "ok", m);
  for (const p of liste(w.projekte)) {
    const d = ding("projekt", p.id, p.name, "ok", p);
    for (const x of liste(p.lv)) { const l = ding("lv", `${p.id}|${x.nr}`, `${txt(x.nr)} ${txt(x.text)}`, "ok", { ...x, projekt: p.id }); verbinde(d.id, l.id, "lv"); }
  }
  for (const n of liste(w.nachweise)) {
    const z = zustandGueltig(n.zustand), d = ding("nachweis", n.id, n.name, z, n);
    if (z === "rot" || z === "offen") d.gruende.push({ code: "nachweis", zustand: z, bedingung: "person_regel", profil: "verwaltung", text: n.ablauf ? `${txt(n.name)}: gültig bis ${datum(n.ablauf)}` : `${txt(n.name)}: ${ZUSTAND[z].wort}` });
    if (n.person) verbinde(d.id, did("person", n.person), "nachweis");
  }
  for (const s of liste(w.schichten)) {
    const min = schichtMinuten(s), b = txt(s.baustelle) || "Baustelle ohne Namen";
    const d = ding("schicht", s.id, `${b} · ${schichtZeit(s)}`, "ok", s, { stunden: min == null ? null : min / 60 });
    d.gruende.push(...schichtGruende(s));
    const o = ding("baustelle", b, b, "ok", { name: b });
    verbinde(d.id, o.id, "ort");
    if (s.projekt != null && dinge.has(did("projekt", s.projekt))) { verbinde(d.id, did("projekt", s.projekt), "projekt"); verbinde(o.id, did("projekt", s.projekt), "projekt"); }
    for (const p of liste(s.posten)) if (p.person) { ding("person", p.person, EINE_PERSON, "ok", { id: p.person, name: null }); verbinde(d.id, did("person", p.person), "eingeteilt"); }
    for (const f of liste(s.fahrzeuge)) verbinde(d.id, did("fahrzeug", f), "faehrt");
    for (const u of liste(s.unterkuenfte)) verbinde(d.id, did("unterkunft", u), "wohnt");
    for (const m of liste(s.material)) verbinde(d.id, did("material", m.id), "braucht");
    if (s.ln) {
      const l = ding("ln", s.id, `Leistungsnachweis · ${b} · ${tagText(s.datum)}`, s.ln.zustand, { ...s.ln, schicht: s.id }, { stunden: min == null ? null : min / 60 });
      if (l.zustand === "rot" || l.zustand === "offen") l.gruende.push({ code: "ln", zustand: l.zustand, glied: 5, profil: "lnb", text: txt(s.ln.text) || "Leistungsnachweis fehlt" });
      verbinde(d.id, l.id, "ln");
    }
    // la fonction d'un poste → la position LV qui la paie (codes du LV du projet)
    if (s.projekt != null) for (const x of nachbarnVon({ nachbarn }, did("projekt", s.projekt), "lv")) {
      const codes = liste(dinge.get(x).roh.codes); if (codes.length && liste(s.posten).some((p) => codes.includes(txt(p.funktion).split(/\s+/)[0]))) verbinde(d.id, x, "lv");
    }
  }

  const graph = { welt: w, dinge, nachbarn, geteilt: [] };
  // le double emploi rougit la ressource ET chaque Schicht qui la demande
  graph.geteilt = geteilteRessourcen(graph);
  for (const k of graph.geteilt) {
    if (!k.konflikt) continue;
    const bed = ART[k.art].bedingungen[0], profil = k.art === "person" ? PROFIL_GLIED[2] : PROFIL_BED[bed];
    const r = dinge.get(k.ding); r.gruende.push({ code: "geteilt", zustand: "rot", profil, text: k.text });
    for (const id of k.schichten) if (!istGelaufen(dinge.get(id).roh)) dinge.get(id).gruende.push({ code: "geteilt", zustand: "rot", profil, ding: k.ding, ...(k.art === "person" ? { glied: 2 } : { bedingung: bed }), text: `${r.name}: ${k.kurz}` });
  }
  for (const d of dinge.values()) if (d.gruende.length) d.zustand = schlechtester([d.zustand, ...d.gruende.map((x) => x.zustand)]);
  // une Schicht dont une condition n'est pas lue n'est pas « in Ordnung » : elle le dit
  for (const d of dinge.values()) if (d.art === "schicht" && d.zustand === "ok") {
    const ng = BEDINGUNGEN.filter((b) => { const x = d.roh.bedingungen && d.roh.bedingungen[b.key]; return !x || x.zustand === "unbekannt"; });
    d.ungelesen = ng.map((b) => b.label);
  }
  // Baustelle, puis projet : l'état le plus grave de leurs Schichten, leurs heures (chaque heure une fois)
  for (const a of ["baustelle", "projekt"]) for (const d of dinge.values()) if (d.art === a) {
    const sch = nachbarnVon(graph, d.id).filter((id) => artVon(id) === "schicht").map((id) => dinge.get(id));
    d.schichten = sch.length;
    d.stunden = sch.length ? sch.reduce((n, x) => n + minuten(x.stunden), 0) / 60 : null;
    d.zaehler = zaehlen(sch);
    d.zustand = sch.length ? schlechtester(sch.map((x) => x.zustand)) : "ohne";
  }
  return graph;
}

export function zaehlen(dinge) {
  const z = { rot: 0, offen: 0, unbekannt: 0, ok: 0, ohne: 0 };
  for (const d of dinge) z[d.zustand] += 1;
  return z;
}
export function nachbarnVon(graph, id, art = null) {
  const m = graph.nachbarn.get(id); if (!m) return [];
  const out = []; for (const [k, a] of m) if (!art || a === art) out.push(k);
  return out;
}
/** L'id d'un objet depuis ce qu'un autre morceau connaît : id complet, id nu (« p1 »), ou id d'un Einsatz de l'état commun. */
export function dingId(graph, art, id) {
  const x = txt(id); if (!graph || !x) return null;
  if (graph.dinge.has(x)) return x;
  if (graph.dinge.has(did(art, x))) return did(art, x);
  if (art !== "schicht") return null;
  const s = dingeDerArt(graph, "schicht").find((d) => liste(d.roh.einsaetze).some((e) => e.id === x));
  return s ? s.id : null;
}
export const artVonDing = (graph, id) => (graph.dinge.has(id) ? graph.dinge.get(id).art : null);
export const dingeDerArt = (graph, art) => [...graph.dinge.values()].filter((d) => d.art === art);

// ------------------------------------------------------------
//  TOUCHER UN OBJET (concept §2) : ses maillons, ses profils, ses Abläufe, ses conditions, ses objets — en un seul geste.
//  `selbst` = ce que l'objet touche lui-même ; `ueber` = ce qu'il touche par une Schicht ou par un objet voisin.
// ------------------------------------------------------------
/** Les Schichten d'un objet : lui-même, ses voisines, ou (un Nachweis) celles de sa personne. */
export function schichtenVon(graph, id) {
  const a = artVon(id);
  if (a === "schicht") return [id];
  if (a === "nachweis") return [...new Set(nachbarnVon(graph, id).flatMap((p) => nachbarnVon(graph, p, "eingeteilt")))];
  return nachbarnVon(graph, id).filter((x) => artVon(x) === "schicht");
}

export function anleuchten(graph, id) {
  const d = graph.dinge.get(id);
  if (!d) return null;
  const A = ART[d.art];
  const glieder = new Map(A.glieder.map((nr) => [nr, "selbst"])), bedingungen = new Map(A.bedingungen.map((k) => [k, "selbst"]));
  const dazu = (m, k) => { if (!m.has(k)) m.set(k, "ueber"); };
  const dinge = new Set(nachbarnVon(graph, id));
  const schichten = schichtenVon(graph, id);
  const einzel = d.art === "schicht" || d.art === "ln";
  for (const s of schichten) {
    dinge.add(s);
    const x = graph.dinge.get(s).roh;
    if (d.art !== "lv") for (const nr of ART.schicht.glieder) dazu(glieder, nr);
    if (x.ln) dazu(glieder, 5);
    if (einzel && nachbarnVon(graph, s, "lv").length) dazu(glieder, 1);   // sa position LV : le contrat qui la paie
    // les conditions une par une : seulement celles que la Schicht demande vraiment
    if (einzel || d.art === "baustelle" || d.art === "projekt") for (const b of BEDINGUNGEN) { const c = x.bedingungen && x.bedingungen[b.key]; if (c && c.zustand !== "ohne") dazu(bedingungen, b.key); }
    if (einzel) for (const n of nachbarnVon(graph, s)) dinge.add(n);
  }
  if (d.art === "schicht") for (const p of nachbarnVon(graph, id, "eingeteilt")) for (const n of nachbarnVon(graph, p, "nachweis")) dinge.add(n);
  dinge.delete(id);
  const profile = new Map([[A.profil, "selbst"]]);
  for (const [nr, wie] of glieder) if (wie === "selbst" || !profile.has(PROFIL_GLIED[nr])) profile.set(PROFIL_GLIED[nr], wie);
  for (const [k, wie] of bedingungen) if (wie === "selbst" || !profile.has(PROFIL_BED[k])) profile.set(PROFIL_BED[k], wie);

  // les Abläufe EN COURS qui concernent l'objet ou une de ses Schichten ; sans lecture : « nicht gelesen », jamais « aucun »
  const V = Array.isArray(graph.welt.vorgaenge) ? graph.welt.vorgaenge : null;
  const nah = new Set([id, ...schichten]); if (einzel) for (const n of dinge) nah.add(n);
  const laufend = V ? V.filter((v) => liste(v.bezug).some((b) => nah.has(b))).map((v) => ({ id: v.id, ablauf: v.ablauf, titel: txt(v.titel) || txt(v.ablauf), zustand: zustandGueltig(v.zustand) })) : null;
  const vorlagen = [...new Set([...[...glieder.keys()].sort((x, y) => x - y).flatMap((nr) => ABLAEUFE_GLIED[nr]), ...[...bedingungen.keys()].flatMap((k) => ABLAEUFE_BEDINGUNG[k])])];
  return {
    id, art: d.art, name: d.name, zustand: d.zustand,
    glieder: GLIEDER.filter((g) => glieder.has(g.nr)).map((g) => ({ nr: g.nr, key: g.key, label: g.label, wie: glieder.get(g.nr) })),
    bedingungen: BEDINGUNGEN.filter((b) => bedingungen.has(b.key)).map((b) => ({ key: b.key, label: b.label, wie: bedingungen.get(b.key), ...bedingungZustand(graph, schichten, b.key) })),
    profile: [...profile].map(([key, wie]) => ({ key, wie })),
    ablaeufe: { gelesen: !!V, laufend, vorlagen, text: V ? (laufend.length ? null : "Kein laufender Ablauf") : `Laufende Abläufe: ${NG}` },
    dinge: [...dinge].sort(cmp), schichten,
  };
}
/** Une condition d'une Schicht, double emploi compris : un véhicule demandé à deux endroits n'est pas « in Ordnung ». */
export function bedingungVon(d, key) {
  const x = (d.roh.bedingungen && d.roh.bedingungen[key]) || { zustand: "unbekannt", text: NG };
  const g = d.gruende.find((y) => y.code === "geteilt" && y.bedingung === key);
  return g && x.zustand !== "rot" ? { zustand: "rot", text: g.text } : x;
}
function bedingungZustand(graph, schichten, key) {
  const l = schichten.map((s) => bedingungVon(graph.dinge.get(s), key));
  if (!l.length) return { zustand: "unbekannt", text: NG };
  const z = schlechtester(l.map((x) => x.zustand));
  const treffer = l.filter((x) => x.zustand === z);
  return { zustand: z, text: l.length === 1 ? txt(l[0].text) || ZUSTAND[z].wort : `${ZUSTAND[z].wort}: ${anzahl(treffer.length, "Schicht", "Schichten")} von ${l.length}` };
}
