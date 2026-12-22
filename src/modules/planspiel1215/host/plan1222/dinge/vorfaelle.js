// ============================================================
//  PLANSPIEL · PLAN 1222 · DINGE — LES INCIDENTS DE LA SEMAINE, CHACUN UNE FOIS (audit du Chef, « Urgences » et recette 05:40). PUR.
//  « Un incident peut toucher cinq métiers et ne compter qu'une fois. » La clé d'un incident est sa CAUSE, pas ses alertes :
//   · une personne qui manque (absente, a refusé)        → un incident, sur toutes ses Schichten de la semaine ;
//   · un poste sans personne connue                      → un incident par Schicht et par Funktion ;
//   · une personne dont la réponse manque                → un incident (une personne à joindre), orange, jamais une perte ;
//   · un véhicule en panne, un logement plein, un matériel qui manque, un double emploi → un incident par objet, pas par Schicht ;
//   · une condition bloquée ou en attente sans cause plus précise → un incident par Schicht et par condition.
//  Trajet et logement d'une Schicht à qui il manque quelqu'un sont des SUITES : nommées, pas comptées ; elles ne se ferment que
//  quand leur propre condition est en ordre. Chaque heure va à un seul incident (le plus grave d'abord) : la somme des incidents
//  = les heures touchées, jamais trois fois 7,5. Le motif d'une absence n'est ni lu ni montré.
//  → { liste [{ id, art, zustand, ding, glied | null, bedingung | null, profile[], schichten[], stunden, beruehrt, folgen[], frist }], rot, orange, stunden }
// ============================================================
import { BEDINGUNGEN, GLIEDER, liste, zahl, did, cmp, minuten } from "./_form.js";
import { istFrei } from "./antwort.js";
import { istGelaufen, nachbarnVon } from "./graph.js";
import { postenLage } from "./lage.js";

const PROFIL_BED = Object.fromEntries(BEDINGUNGEN.map((b) => [b.key, b.profil])), PROFIL_GLIED = Object.fromEntries(GLIEDER.map((g) => [g.nr, g.profil]));
const FOLGE = new Set(["fahrt", "unterkunft"]), OBJEKT = { fahrzeug: "fahrzeuge", unterkunft: "unterkuenfte", material: "material" };
const RANG = { fehlt: 0, leer: 1, doppelt: 2, ding: 3, nachweis: 4, bedingung: 5, antwort: 6 };

export function vorfaelleVon(graph, { jetzt = null } = {}) {
  const je = new Map();
  const merke = (id, neu, s, posten = []) => {
    const v = je.get(id) || { id, glied: null, bedingung: null, ...neu, profile: new Set(), teile: new Map(), folgen: new Map(), frist: null };
    if (neu.zustand === "rot") v.zustand = "rot";
    v.profile.add(neu.profil); const t = v.teile.get(s.id) || new Map(); for (const p of posten) t.set(p.nr, p); v.teile.set(s.id, t);
    const f = posten.map((p) => p.bis ?? (p.antwort ? zahl(p.antwort.frist) : null)).concat(neu.art === "antwort" ? [] : [zahl(s.beginnMs)]).filter((x) => x != null);   // avant quand il faut décider
    if (f.length) v.frist = Math.min(v.frist ?? Infinity, ...f);
    je.set(id, v); return v;
  };
  const doppelt = new Map();   // Schicht → les objets demandés deux fois
  for (const k of liste(graph.geteilt)) if (k.konflikt) for (const x of k.schichten) { if (!doppelt.has(x)) doppelt.set(x, []); doppelt.get(x).push(k); }

  for (const s of liste(graph.welt.schichten)) {
    if (istGelaufen(s) || (jetzt != null && zahl(s.endeMs) != null && jetzt > s.endeMs)) continue;   // passé : plus rien à décider
    const posten = postenLage(s), luecken = [];
    for (const p of posten) {
      if (p.art === "ja") continue;
      if (p.art === "leer" || istFrei(p.art)) luecken.push(p.person ? merke(`fehlt:${p.person}`, { art: "fehlt", zustand: "rot", ding: did("person", p.person), glied: 2, profil: PROFIL_GLIED[2] }, s, [p]) : merke(`leer:${s.id}|${p.gruppe}`, { art: "leer", zustand: "rot", ding: did("schicht", s.id), glied: 2, profil: PROFIL_GLIED[2] }, s, [p]));
      else merke(`antwort:${p.person}`, { art: "antwort", zustand: "offen", ding: did("person", p.person), glied: 3, profil: PROFIL_GLIED[3] }, s, [p]);
    }
    const eng = doppelt.get(did("schicht", s.id)) || [];
    for (const k of eng) merke(`doppelt:${k.ding}`, { art: "doppelt", zustand: "rot", ding: k.ding, bedingung: k.art === "person" ? null : k.art, profil: k.art === "person" ? PROFIL_GLIED[2] : PROFIL_BED[k.art] }, s, k.art === "person" ? posten.filter((p) => did("person", p.person) === k.ding) : posten);
    for (const b of BEDINGUNGEN) {
      const x = s.bedingungen && s.bedingungen[b.key]; if (!x || (x.zustand !== "rot" && x.zustand !== "offen")) continue;
      const kopf = { zustand: x.zustand, bedingung: b.key, profil: b.profil };
      // la cause nommée d'abord : le double emploi, l'objet lui-même en panne, le Nachweis périmé d'une personne de l'équipe
      if (eng.some((k) => k.art === b.key)) continue;
      const kaputt = liste(s[OBJEKT[b.key]]).map((o) => did(b.key, o && o.id != null ? o.id : o)).filter((id) => { const d = graph.dinge.get(id); return d && d.roh && d.roh.zustand === "rot"; });
      if (kaputt.length) { for (const id of kaputt) merke(`ding:${id}`, { ...kopf, art: "ding", ding: id }, s, posten); continue; }
      if (b.key === "person_regel") {
        const alt = posten.filter((p) => p.person && nachbarnVon(graph, did("person", p.person), "nachweis").some((n) => graph.dinge.get(n).zustand === "rot"));
        if (alt.length) { for (const p of alt) merke(`nachweis:${p.person}`, { ...kopf, art: "nachweis", ding: did("person", p.person) }, s, [p]); continue; }
      }
      if (luecken.length && FOLGE.has(b.key)) { for (const v of luecken) { v.folgen.set(`${s.id}|${b.key}`, { schicht: did("schicht", s.id), bedingung: b.key, zustand: x.zustand }); v.profile.add(b.profil); } continue; }
      merke(`bedingung:${s.id}|${b.key}`, { ...kopf, art: "bedingung", ding: did("schicht", s.id) }, s, posten);
    }
  }

  const rot = (v) => (v.zustand === "rot" ? 0 : 1), roh = [...je.values()].sort((a, b) => rot(a) - rot(b) || RANG[a.art] - RANG[b.art] || (a.frist ?? Infinity) - (b.frist ?? Infinity) || cmp(a.id, b.id));
  const vergeben = new Set(); let gesamt = 0;
  const out = roh.map((v) => {
    let eigen = 0, alle = 0;
    for (const [sid, teile] of v.teile) for (const [nr, p] of teile) { const m = minuten(p.stunden), k = `${sid}|${nr}`; alle += m; if (!vergeben.has(k)) { vergeben.add(k); eigen += m; } }
    gesamt += eigen;
    return { id: v.id, art: v.art, zustand: v.zustand, ding: v.ding, glied: v.glied, bedingung: v.bedingung, profile: [...v.profile].filter(Boolean), schichten: [...v.teile.keys()].map((x) => did("schicht", x)), stunden: eigen / 60, beruehrt: alle / 60, folgen: [...v.folgen.values()], frist: v.frist };
  });
  return { liste: out, rot: out.filter((v) => v.zustand === "rot").length, orange: out.filter((v) => v.zustand !== "rot").length, stunden: gesamt / 60 };
}
