// OPTIMUM P1 — LA PREUVE : sur de petites semaines tirées au hasard, le moteur est comparé à une recherche EXHAUSTIVE écrite
// à part. Elle énumère TOUTES les équipes possibles, demande au juge commun de la V2 (gesamtPruefen) si chacune tient, puis
// tous les véhicules, et compte elle-même les coûts. Les trois premières options doivent avoir exactement les mêmes coûts.
import { describe, it, expect } from "vitest";
import { besteKombination, optionAnwenden, arbeitsMinuten } from "../kombination.js";
import { gesamtPruefen } from "../../../../../v2/szenario/gesamt.js";
import { plusTage, isoWoche, tagVon } from "../../../../../v2/kern/zeit.js";
import { MO, min, person, schicht, auto, welt, zugeordnet, zufall } from "./_welt.js";

/** Les heures perdues par un début tardif, minute après minute (la règle des pauses saute : on ne regagne jamais rien en arrivant plus tard). */
const verlust = (d, spaet) => { let v = 0; for (let m = 1; m <= spaet; m += 1) v = Math.max(v, arbeitsMinuten(d) - arbeitsMinuten(d - m)); return v; };
const lex = (a, b) => { for (let i = 0; i < a.length; i += 1) if (a[i] !== b[i]) return a[i] - b[i]; return 0; };

/** Une petite semaine : 2 à 4 Schichten, 4 à 6 candidats, véhicules, lits, trajets, repos, 60 Std. — tout au hasard. */
function szene(samen) {
  const z = zufall(samen), w = (n) => Math.floor(z() * n), ja = (p) => z() < p;
  const F = ["SI", "SA"], ZEIT = [["06:00", "14:00"], ["08:00", "16:00"], ["14:00", "22:00"], ["22:00", "06:00"], ["07:00", "13:00"], ["08:00", "18:00"]];
  const n = 2 + w(3), schichten = [], plan = {}, personen = [], belegt = [], fahrzeuge = [];
  const mitFz = ja(0.6), mitBett = ja(0.5);
  for (let i = 0; i < n; i += 1) {
    const id = `S${i}`, tag = plusTage(MO, w(3)), [von, bis] = ZEIT[w(6)], posten = ja(0.4) ? { SI: 1, SA: 1 } : ja(0.3) ? { SI: 2 } : { [F[w(2)]]: 1 };
    schichten.push(schicht(id, tag, von, bis, posten, { baustelle: `Bau ${w(2)}`, ...(ja(0.2) ? { geschuetzt: true } : {}), ...(mitFz && ja(0.7) ? { fahrzeug: {} } : {}), ...(mitBett && ja(0.6) ? { bett: { naechte: [tag] } } : {}) }));
    plan[id] = [];
    for (const [f, a] of Object.entries(posten)) for (let k = 0; k < a; k += 1) {
      const pid = `alt${i}${f}${k}`;
      personen.push(person(pid, [f], { fuehrerschein: ["gueltig", "ungueltig", "unbekannt"][w(3)] })); plan[id].push([pid, f]);
      if (mitFz && k === 0 && ja(0.5)) { fahrzeuge.push(auto(`Z${pid}`, { sitze: 1 + w(4) })); belegt.push(zugeordnet(`Z${pid}`, pid)); }
    }
  }
  const krank = Object.values(plan).flat().map(([id]) => id).filter(() => ja(0.6)).slice(0, 4);
  const neu = 4 + w(3), wege = [];
  for (let i = 0; i < neu; i += 1) {
    const id = `neu${i}`, fn = F.filter(() => ja(0.65));
    personen.push(person(id, fn.length ? fn : ["SI"], { fuehrerschein: ["gueltig", "ungueltig", "unbekannt"][w(3)], ...(ja(0.25) ? { unsicher: [{ von: 0, bis: 9e10 }] } : {}), ...(ja(0.15) ? { nein: [{ von: min(MO, "00:00"), bis: min(plusTage(MO, 1), "00:00") }] } : {}) }));
    for (const b of [0, 1]) if (ja(0.8)) wege.push({ personId: id, baustelle: `Bau ${b}`, minuten: ja(0.15) ? 200 + w(60) : 10 * w(9) });
    if (ja(0.25)) {                                                          // déjà beaucoup d'heures plus tard dans la semaine
      for (let d = 4; d < 7; d += 1) { const s = schicht(`V${id}${d}`, plusTage(MO, d), "06:00", "22:00", { SI: 1 }); schichten.push(s); plan[s.engagementId] = [[id, personen[personen.length - 1].eigenschaften.funktionen.SI ? "SI" : "SA"]]; if (!personen[personen.length - 1].eigenschaften.funktionen.SI) s.posten = [{ funktion: "SA", anzahl: 1 }]; }
    }
  }
  if (mitFz) for (let i = 0; i < w(3); i += 1) fahrzeuge.push(auto(`frei${i}`, { sitze: ja(0.2) ? null : 1 + w(4) }));
  const haeuser = [0, 1].map((b) => ({ id: `H${b}`, baustelle: `Bau ${b}`, plaetze: 1 + w(2), belegungen: ja(0.5) ? [{ id: `b${b}`, maId: `neu${w(neu)}`, bett: "B1", von: MO, bis: plusTage(MO, 3) }] : [] }));
  return { w: welt(schichten, personen, plan, { fahrzeug: mitFz ? { fahrzeuge, belegt, quellen: {} } : null, betten: mitBett ? { unterkuenfte: haeuser, quellen: {} } : null }), krank, wege, jetzt: ja(0.3) ? min(MO, "05:30") : null };
}

/** Les conducteurs sans permis dont la place s'ouvre : véhicule demandé, personne d'autre du team (les malades partis) n'a de permis valable. */
function geloest({ w, krank, ohneSchein = [] }) {
  const fs = new Map(w.personal.ressourcen.map((r) => [r.id, r.eigenschaften.fuehrerschein]));
  return w.engagements.filter((e) => e.fahrzeug).flatMap((e) => {
    const team = w.personal.zuteilungen.filter((z) => z.engagementId === e.engagementId && !krank.includes(z.ressourceId)).map((z) => z.ressourceId);
    return team.some((id) => fs.get(id) === "gueltig" && !ohneSchein.includes(id)) ? [] : team.filter((id) => ohneSchein.includes(id)).map((id) => ({ id, e }));
  });
}
/** La même semaine, plus : des lits au nom des malades, et des conducteurs qui perdent leur permis. */
function szenePlus(samen) {
  const s = szene(samen), z = zufall(samen + 77777), ja = (p) => z() < p;
  s.krank = s.krank.filter(() => ja(0.5));
  if (s.w.betten) for (const u of s.w.betten.unterkuenfte) for (const id of s.krank) if (u.belegungen.length < u.plaetze && ja(0.6)) u.belegungen.push({ id: `k${id}`, maId: id, bett: `B${u.belegungen.length + 1}x`, von: MO, bis: plusTage(MO, 3) });
  // la moitié des semaines : presque toutes les Schichten demandent un lit, les maisons sont petites, quelques candidats ont déjà le leur
  if (s.w.betten && ja(0.5)) {
    for (const e of s.w.engagements) if (e.engagementId.startsWith("S") && ja(0.8)) e.bett = { naechte: [tagVon(e.segment.von)] };
    for (const u of s.w.betten.unterkuenfte) { u.plaetze = 1 + (ja(0.5) ? 1 : 0); u.belegungen = u.belegungen.slice(0, 1); if (u.plaetze > u.belegungen.length && ja(0.6)) u.belegungen.push({ id: `n${u.id}`, maId: ja(0.5) ? "neu0" : "neu1", bett: "B9", von: MO, bis: plusTage(MO, 3) }); }
  }
  s.ohneSchein = s.w.personal.ressourcen.filter((r) => r.id.startsWith("alt") && !s.krank.includes(r.id) && ja(0.6)).map((r) => r.id);
  return s;
}

/** L'exhaustif : toutes les équipes × tous les véhicules ; les coûts comptés ici, la faisabilité dite par le juge commun. */
function allesProbieren({ w, krank, wege, jetzt, ohneSchein = [], beweglich = [] }) {
  const weg = new Set(krank), zut = w.personal.zuteilungen, los = geloest({ w, krank, ohneSchein });
  const istLos = (id, eid) => los.some((l) => l.id === id && l.e.engagementId === eid);
  const mobil = new Set(beweglich);                                          // non confirmées : l'équipe peut changer, jamais rester incomplète
  const war = (id, eid) => mobil.has(eid) && zut.some((z) => z.engagementId === eid && z.ressourceId === id);   // déjà dans cette équipe
  const E = w.engagements.filter((e) => mobil.has(e.engagementId) || zut.some((z) => z.engagementId === e.engagementId && (weg.has(z.ressourceId) || istLos(z.ressourceId, z.engagementId))));
  const bleibt = zut.filter((z) => !mobil.has(z.engagementId) && !weg.has(z.ressourceId) && !istLos(z.ressourceId, z.engagementId));
  const leute = w.personal.ressourcen.filter((r) => !weg.has(r.id));
  const fs = new Map(w.personal.ressourcen.map((r) => [r.id, ohneSchein.includes(r.id) ? "ungueltig" : r.eigenschaften.fuehrerschein || "unbekannt"]));
  const W = new Map(wege.map((x) => [`${x.personId}|${x.baustelle}`, x.minuten]));
  const platz = (e) => e.posten.flatMap((p) => { const da = bleibt.filter((z) => z.engagementId === e.engagementId && z.rolle === p.funktion).length; return Array.from({ length: p.anzahl - da }, () => p.funktion); });
  const teams = (e) => {                                                     // toutes les équipes de remplacement (ensembles par fonction)
    let l = [[]];
    for (const f of platz(e)) l = l.flatMap((t) => leute.filter((r) => r.eigenschaften.funktionen[f] && !t.some((x) => x.id === r.id) && !(t.length && t[t.length - 1].f === f && t[t.length - 1].id > r.id)).map((r) => [...t, { id: r.id, f }]));
    return mobil.has(e.engagementId) ? l : [...l, null];
  };
  const fzWeg = (z, e) => z.personId && (weg.has(z.personId) || los.some((l) => l.id === z.personId && l.e.segment.von <= e.segment.von && e.segment.bis <= l.e.segment.bis));
  const F = w.fahrzeug ? w.fahrzeug.fahrzeuge : [];
  const ergebnisse = new Map();
  const bewerten = (wahl) => {
    // le juge commun : l'équipe complète, sans que personne d'autre ne soit proposé
    const an = E.filter((_, i) => wahl[i]);
    const neu = an.flatMap((e) => wahl[E.indexOf(e)].map((x) => ({ ressourceId: x.id, engagementId: e.engagementId, rolle: x.f, segment: e.segment })));
    const g = gesamtPruefen({ engagements: w.engagements.filter((e) => !E.includes(e) || an.includes(e)).map(({ fahrzeug, bett, ...e }) => { void fahrzeug; void bett; return e; }), personal: { ...w.personal, ressourcen: leute, zuteilungen: [...bleibt.filter((z) => !E.some((e, i) => e.engagementId === z.engagementId && !wahl[i])), ...neu] } });
    // une personne qui reste sur une Schicht laissée ouverte est tout de même occupée
    const alleSegs = [...bleibt, ...neu];
    for (const x of neu) for (const y of alleSegs) if (x !== y && x.ressourceId === y.ressourceId && (x.segment.von < y.segment.bis + 660 && y.segment.von < x.segment.bis + 660)) return;
    for (const e of an) { const j = g.personal.verdikte.find((v) => v.engagementId === e.engagementId); if (j.gruende.some((k) => k.code === "PLAN_POSTEN_WIEDER_OFFEN") || j.zustand === "nicht_moeglich") return; }
    const std = new Map();
    for (const z of alleSegs) { const s = isoWoche(tagVon(z.segment.von)).woche, k = `${z.ressourceId}|${s}`; std.set(k, (std.get(k) || 0) + arbeitsMinuten(z.segment.bis - z.segment.von)); }
    if (neu.some((x) => std.get(`${x.ressourceId}|${isoWoche(tagVon(x.segment.von)).woche}`) > 3600)) return;
    // par Schicht : ce que coûte l'équipe, puis les véhicules (toutes les répartitions) et les lits
    const je = an.map((e) => {
      const t = wahl[E.indexOf(e)], n = e.posten.reduce((s, p) => s + p.anzahl, 0), d = e.segment.bis - e.segment.von;
      const team = [...t.map((x) => x.id), ...bleibt.filter((z) => z.engagementId === e.engagementId).map((z) => z.ressourceId)];
      const spaet = Math.max(0, ...t.map((x) => (jetzt == null || istLos(x.id, e.engagementId) || war(x.id, e.engagementId) ? 0 : jetzt + (W.get(`${x.id}|${e.baustelle}`) || 0) - e.segment.von)));
      let offen = g.personal.verdikte.find((v) => v.engagementId === e.engagementId).zustand !== "bereit", brauchen = 0;
      for (const x of t) {
        if (istLos(x.id, e.engagementId) || war(x.id, e.engagementId)) continue;   // le conducteur sans permis est déjà sur place
        const m = W.get(`${x.id}|${e.baustelle}`), noetig = m > 180 || (e.bett && m == null);
        if (!noetig) continue;
        if (!w.betten) { offen = true; continue; }
        const nacht = e.bett ? e.bett.naechte[0] : tagVon(e.segment.von);
        if (w.betten.unterkuenfte.some((u) => u.belegungen.some((b) => !weg.has(b.maId) && b.maId === x.id && b.von <= nacht && nacht <= b.bis))) continue;
        offen = true; brauchen += 1;
      }
      if (e.bett && !w.betten) offen = true;
      return { e, t, team, n, d, spaet, lohn: arbeitsMinuten(d), weg: verlust(d, spaet), wieVorher: t.every((x) => war(x.id, e.engagementId)), offen, brauchen, nacht: e.bett ? e.bett.naechte[0] : tagVon(e.segment.von) };
    });
    if (je.some((x) => x.spaet >= x.d)) return;
    // les lits : par maison et par nuit
    let suchen = 0, frei = 0;
    const gruppen = new Map();
    for (const x of je) if (x.brauchen) { const k = `${x.e.baustelle}|${x.nacht}`; gruppen.set(k, { x, n: (gruppen.get(k) ? gruppen.get(k).n : 0) + x.brauchen }); }
    for (const { x, n } of gruppen.values()) {
      const u = w.betten.unterkuenfte.find((h) => h.baustelle === x.e.baustelle);
      // les équipes du plan qui restent cette nuit-là sur ce chantier et n'ont pas de lit à leur nom en prennent un
      const andere = new Set(w.engagements.filter((e) => e.bett && e.baustelle === x.e.baustelle && e.bett.naechte.includes(x.nacht)).flatMap((e) => bleibt.filter((z) => z.engagementId === e.engagementId).map((z) => `${e.engagementId}|${z.ressourceId}`)));
      const k = Math.max(0, u.plaetze - u.belegungen.filter((b) => !weg.has(b.maId)).length - andere.size);
      suchen += Math.max(0, n - k); frei += Math.min(n, k);
    }
    const mitFz = je.filter((x) => x.e.fahrzeug);
    const fzWahl = (i, genommen) => {
      if (i === mitFz.length) return [[]];
      const x = mitFz[i], ok = x.team.some((id) => fs.get(id) === "gueltig"), vielleicht = x.team.some((id) => fs.get(id) === "unbekannt");
      const out = [];
      if (!w.fahrzeug) return fzWahl(i + 1, genommen).map((r) => [{ offen: true, wechsel: 0 }, ...r]);
      if (ok || vielleicht) for (const f of F) {
        const s = f.eigenschaften.sitze;
        if (s != null && s < x.n) continue;
        const bel = w.fahrzeug.belegt.filter((z) => z.ressourceId === f.id && !fzWeg(z, x.e));
        if (bel.some((z) => !x.team.includes(z.personId))) continue;
        if (genommen.some((y) => y.f === f.id && y.seg.von < x.e.segment.bis && x.e.segment.von < y.seg.bis)) continue;
        for (const r of fzWahl(i + 1, [...genommen, { f: f.id, seg: x.e.segment }])) out.push([{ offen: s == null || !ok, wechsel: bel.length ? 0 : 1 }, ...r]);
      }
      return out;                                                            // sans véhicule : la Schicht est perdue = une autre équipe `null`, déjà énumérée
    };
    for (const fz of fzWahl(0, [])) {
      const v = Array(9).fill(0);
      E.forEach((e, i) => { if (!wahl[i]) { const n = e.posten.reduce((s, p) => s + p.anzahl, 0) * arbeitsMinuten(e.segment.bis - e.segment.von); v[1] += n; if (e.geschuetzt) v[0] += n; } });
      for (const x of je) {
        const f = mitFz.includes(x) ? fz[mitFz.indexOf(x)] : null;
        v[1] += x.weg * x.n; if (x.e.geschuetzt) v[0] += x.weg * x.n;
        if ((x.offen || (f && f.offen)) && !x.wieVorher) v[2] += (x.lohn - x.weg) * x.n;
        if (f) v[6] += f.wechsel;
        for (const y of x.t) { if (istLos(y.id, x.e.engagementId) || war(y.id, x.e.engagementId)) continue; if (mobil.has(x.e.engagementId)) v[3] += 1; const m = W.get(`${y.id}|${x.e.baustelle}`); if (m == null) v[7] += 1; else v[8] += m; }
      }
      v[4] = suchen; v[5] = frei;
      const sig = E.map((e, i) => (wahl[i] ? wahl[i].map((x) => `${x.f}:${x.id}`).sort().join("+") : "-")).join("|");
      if (!ergebnisse.has(sig) || lex(v, ergebnisse.get(sig)) < 0) ergebnisse.set(sig, v);
    }
  };
  const lauf = (i, wahl) => { if (i === E.length) { if (wahl.some((t, i) => t && !mobil.has(E[i].engagementId))) bewerten(wahl); return; } for (const t of teams(E[i])) lauf(i + 1, [...wahl, t]); };
  lauf(0, []);
  return [...ergebnisse.values()].sort(lex);
}

let gedeckelt = 0;
const einer = (samen, bauen = szene) => {
  const s = bauen(samen), stoerung = { ohnePersonen: s.krank, ohneFuehrerschein: s.ohneSchein || [] }, los = geloest(s);
  if (!s.krank.length && !los.length) return null;
  const soll = allesProbieren(s);
  const r = besteKombination(s.w, stoerung, { wege: s.wege, jetzt: s.jetzt });
  expect(r.suche.vollstaendig, `Szene ${samen}`).toBe(true);
  expect(r.optionen.map((o) => Object.values(o.kosten)), `Szene ${samen}`).toEqual(soll.slice(0, 3));
  for (const o of r.optionen) {
    // les minutes annoncées sont celles du coût ; le juge commun accepte chaque Schicht de l'option
    expect(o.minuten.verloren, `Szene ${samen}`).toBe(o.kosten.verloren);
    expect(o.minuten.bedingt, `Szene ${samen}`).toBe(o.kosten.bedingt);
    for (const x of o.wahl) expect(x.zustand, `Szene ${samen}`).not.toBe("nicht_moeglich");
    // aucune Einteilung du plan n'a bougé
    const nach = optionAnwenden(s.w, stoerung, o).personal.zuteilungen;
    for (const z of s.w.personal.zuteilungen) if (!s.krank.includes(z.ressourceId) && !los.some((l) => l.id === z.ressourceId && l.e.engagementId === z.engagementId)) expect(nach.some((y) => y.ressourceId === z.ressourceId && y.engagementId === z.engagementId && y.rolle === z.rolle), `Szene ${samen}`).toBe(true);
  }
  // un plafond de lits : les meilleures parmi les seules combinaisons qui le respectent
  if (s.w.betten && soll.length > 1 && soll[0][4] > 0) {
    const max = soll[0][4] - 1, eng = besteKombination(s.w, stoerung, { wege: s.wege, jetzt: s.jetzt, bettenMax: max });
    expect(eng.optionen.map((o) => Object.values(o.kosten)), `Szene ${samen}, höchstens ${max} Betten`).toEqual(soll.filter((v) => v[4] <= max).slice(0, 3));
    gedeckelt += 1;
  }
  return { los: los.length, optionen: r.optionen.length, moeglich: soll.length, verloren: r.optionen[0] ? r.optionen[0].kosten.verloren : null };
};

/** Une petite semaine tendue : deux ou trois Schichten qui se touchent, des équipes qui savent plusieurs fonctions, peu de personnes
 *  libres et presque toutes d'une seule fonction. Les Schichten non touchées sont, le plus souvent, non confirmées. */
function szeneTausch(samen) {
  const z = zufall(samen + 55555), w = (n) => Math.floor(z() * n), ja = (p) => z() < p, F = ["SI", "SA", "HIB"], ZEIT = [["06:00", "14:00"], ["08:00", "18:00"], ["07:00", "13:00"]];
  const schichten = [], personen = [], plan = {}, krank = [], beweglich = [], n = 2 + w(2);
  for (let i = 0; i < n; i += 1) {
    const id = `S${i}`, [von, bis] = ZEIT[w(3)], f = ja(0.35) ? [F[w(3)], F[w(3)]] : [F[w(3)]], posten = {};
    for (const x of f) posten[x] = (posten[x] || 0) + 1;
    schichten.push(schicht(id, ja(0.85) ? MO : plusTage(MO, 1), von, bis, posten, { baustelle: `Bau ${w(2)}`, ...(ja(0.2) ? { geschuetzt: true } : {}) }));
    plan[id] = f.map((x, k) => { const pid = `alt${i}${k}`; personen.push(person(pid, [...new Set([x, ...(ja(0.7) ? [F[w(3)]] : [])])], { fuehrerschein: "gueltig" })); return [pid, x]; });
    if (i === 0 || ja(0.3)) krank.push(plan[id][w(f.length)][0]); else if (ja(0.85)) beweglich.push(id);
  }
  for (let i = 0; i < 1 + w(3); i += 1) personen.push(person(`neu${i}`, [F[w(3)]], ja(0.25) ? { unsicher: [{ von: 0, bis: 9e12 }] } : {}));
  const wege = personen.flatMap((p) => [0, 1].filter(() => ja(0.85)).map((b) => ({ personId: p.id, baustelle: `Bau ${b}`, minuten: 5 * w(18) })));
  return { w: welt(schichten, personen, plan), krank, beweglich, wege, jetzt: ja(0.3) ? min(MO, "05:30") : null };
}
const einTausch = (samen) => {
  const s = szeneTausch(samen);
  if (!s.krank.length || !s.beweglich.length) return null;
  const soll = allesProbieren(s), ohne = allesProbieren({ ...s, beweglich: [] });
  const r = besteKombination(s.w, { ohnePersonen: s.krank }, { wege: s.wege, jetzt: s.jetzt, beweglich: s.beweglich });
  expect(r.suche.vollstaendig, `Tausch ${samen}`).toBe(true);
  expect(r.optionen[0] ? Object.values(r.optionen[0].kosten) : null, `Tausch ${samen}`).toEqual(soll[0] || null);
  for (const o of r.optionen) for (const x of o.wahl) expect(x.zustand, `Tausch ${samen}`).not.toBe("nicht_moeglich");
  return { besser: !!soll[0] && (!ohne[0] || soll[0][1] < ohne[0][1]) };
};

describe("le moteur = la recherche exhaustive", () => {
  it("les échanges : une Schicht non confirmée prête quelqu'un et reste complète ; l'échange sauve des heures quand il le peut", () => {
    let n = 0, besser = 0;
    for (let i = 1; i <= (Number(process.env.OPTIMUM_SZENEN) || 75) * 20; i += 1) { const x = einTausch(i + (Number(process.env.OPTIMUM_AB) || 0)); if (!x) continue; n += 1; if (x.besser) besser += 1; }
    expect(n).toBeGreaterThan(40); expect(besser).toBeGreaterThan(10);
  }, 600000);
  for (let b = 0; b < 4; b += 1) it(`semaines ${b * 75 + 1} à ${b * 75 + 75}`, () => {
    let n = 0, mitWahl = 0, knapp = 0;
    for (let i = b * 75 + 1; i <= b * 75 + 75; i += 1) { const x = einer(i); if (!x) continue; n += 1; if (x.moeglich > 1) mitWahl += 1; if (x.verloren > 0) knapp += 1; }
    expect(n).toBeGreaterThan(40); expect(mitWahl).toBeGreaterThan(20); expect(knapp).toBeGreaterThan(0);   // le banc n'est pas vide
  }, 60000);
  it("75 semaines avec des permis perdus et des lits rendus", () => {
    let n = 0, mitSchein = 0;
    for (let i = 1; i <= (Number(process.env.OPTIMUM_SZENEN) || 75); i += 1) { const x = einer(i + (Number(process.env.OPTIMUM_AB) || 0), szenePlus); if (!x) continue; n += 1; if (x.los) mitSchein += 1; }
    expect(n).toBeGreaterThan(40); expect(mitSchein).toBeGreaterThan(10); expect(gedeckelt).toBeGreaterThan(5);
  }, 600000);
});
