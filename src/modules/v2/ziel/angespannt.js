// ============================================================
//  V2 · ZIEL · angespannt.js (C2-INVERSE-REEL, I9, 19.12.2026) — « LA NUIT LA PLUS TENDUE » (concept 8.1).
//  Le concept : « garder une solution de repli lors de la nuit la plus tendue ». Le moteur `zielSuche` attend la
//  perturbation dans le mandat (`robustheit`) ; personne ne la cherchait (AUDIT-08, lot proposé n° 2). Ici :
//   · chaque nuit (kern `nacht` : 18–06 Uhr, Europe/Berlin) des `tage` jours à partir de `von` ;
//   · les Schichten qui touchent cette nuit, les fonctions qu'elles demandent, leurs postes encore OUVERTS ;
//   · la RÉSERVE de chaque fonction : les personnes du plan (format R-B) que le juge R-B (`rbPruefer`, même juge que
//     la recherche sur le plan réel) admet sur un poste fictif de cette nuit — repos, absences (sans motif), dispo,
//     chevauchement avec le plan tenu compris ;
//   · le SPIELRAUM d'une fonction = réserve − postes ouverts ; celui de la nuit = le plus petit de ses fonctions.
//  La nuit la plus tendue = le plus petit Spielraum ; à égalité, plus de postes ouverts, puis la plus tôt.
//  Elle devient une PROPOSITION de perturbation (« la Verstärkung de cette nuit sagt ab », l'exemple de mandat.js) :
//  `vorschlag: true`, jamais une décision ; le décideur la garde ou la retire à l'écran.
//  Aucun nom ne sort (identifiants R-B seulement, comptes agrégés). Rien d'inventé : sans plan, `gelesen: false`.
//  PUR : importe ../kern et ./rbPruefer.js. Aucune horloge.
// ============================================================
import { nacht, plusTage, ueberlappt, istIsoTag } from "../kern/index.js";
import { rbPruefer } from "./rbPruefer.js";

/** Une semaine (concept 8.1 : « la nuit la plus tendue de la semaine »). */
export const TAGE_STANDARD = 7;
export const RESERVE_ID = "__reserve__";

const txt = (v) => (v == null ? "" : String(v)).trim();
const liste = (v) => (Array.isArray(v) ? v : []);
const istRb = (r) => !!r && r.typ === "person" && r.eigenschaften && r.eigenschaften.funktionen && typeof r.eigenschaften.funktionen === "object" && !Array.isArray(r.eigenschaften.funktionen);
const istExtern = (r) => txt(r && r.id).startsWith("extern:");
const datumText = (iso) => { const [j, m, t] = String(iso).split("-"); return `${t}.${m}.${j}`; };

/**
 * Chaque personne libre dans UNE seule fonction : d'abord autant de postes ouverts que possible (couplage, chemins augmentants),
 * puis le reste là où la marge est la plus petite. `posten` : [[funktion, offen]] ; → Map(funktion → [urteil]).
 */
function verteilen(posten, personen, urteil) {
  const F = [...posten].sort((a, b) => (a[0] < b[0] ? -1 : 1)), wahl = new Map(F.map(([f]) => [f, []])), offen = new Map(F);
  const kann = personen.map((r) => new Map(F.map(([f]) => [f, urteil(r, f)]).filter(([, u]) => u && u.ok))).map((m, i) => ({ i, m })).filter((x) => x.m.size);
  const setzen = (p, f, gesehen) => {
    if (wahl.get(f).length < offen.get(f)) { wahl.get(f).push(p); return true; }
    for (const q of wahl.get(f)) for (const g of q.m.keys()) {
      if (gesehen.has(g)) continue; gesehen.add(g);
      if (setzen(q, g, gesehen)) { wahl.get(f).splice(wahl.get(f).indexOf(q), 1, p); return true; }
    }
    return false;
  };
  const rest = kann.filter((p) => ![...p.m.keys()].some((f) => setzen(p, f, new Set([f]))));
  for (const p of rest.sort((a, b) => a.m.size - b.m.size || a.i - b.i)) {
    const f = [...p.m.keys()].sort((a, b) => (wahl.get(a).length - offen.get(a)) - (wahl.get(b).length - offen.get(b)) || (a < b ? -1 : 1))[0];
    wahl.get(f).push(p);
  }
  return new Map([...wahl].map(([f, l]) => [f, l.map((p) => p.m.get(f))]));
}

/**
 * @param zustand  { engagements, ressourcen, bestehend, quellen, regeln } (forme de realZustand)
 * @param o.von    « AAAA-MM-JJ » : la première nuit
 * @param o.tage   nombre de nuits (défaut 7)
 * @param o.pruefer  juge injecté (bancs) ; défaut : rbPruefer sur les postes fictifs de réserve
 * @param o.einmal   true (fix:krise_reserve_echt_1222) : une personne qui sait deux fonctions compte UNE fois, là où elle manque le plus
 * @returns { gelesen, naechte[], angespannt|null, stoerung|null, text }
 */
export function angespanntesteNacht(zustand = {}, { von, tage = TAGE_STANDARD, pruefer = null, einmal = false } = {}) {
  const engs = liste(zustand.engagements);
  if (!istIsoTag(txt(von)) || !engs.length) {
    return Object.freeze({ gelesen: false, naechte: [], angespannt: null, stoerung: null, text: "nicht gelesen: kein Plan für diese Woche geladen" });
  }
  const personen = liste(zustand.ressourcen).filter(istRb);
  const extern = liste(zustand.ressourcen).filter(istExtern);
  const offenJe = new Map();                                    // engagementId → [{ id, funktion }]
  for (const r of extern) {
    const e = txt(liste(r.eigenschaften && r.eigenschaften.zulaessig)[0]);
    const l = offenJe.get(e) || []; l.push({ id: r.id, funktion: txt(liste(r.eigenschaften && r.eigenschaften.funktionen)[0]) }); offenJe.set(e, l);
  }

  // 1. les nuits et leurs Schichten ; postes fictifs de réserve (un par nuit et fonction, sur l'étendue des Schichten)
  const naechte = [];
  const phantome = [];
  for (let i = 0; i < Math.max(0, Math.trunc(tage)); i += 1) {
    const tag = plusTage(von, i);
    const seg = nacht(tag).segment;
    const im = engs.filter((e) => e && e.segment && ueberlappt(e.segment, seg));
    const je = new Map();                                       // funktion → { von, bis, bedarf, offen, externIds }
    for (const e of im) {
      for (const p of liste(e.posten)) {
        const f = txt(p.funktion); if (!f || !(p.anzahl > 0)) continue;
        const x = je.get(f) || { von: e.segment.von, bis: e.segment.bis, bedarf: 0, offen: 0, externIds: [] };
        x.von = Math.min(x.von, e.segment.von); x.bis = Math.max(x.bis, e.segment.bis); x.bedarf += p.anzahl;
        je.set(f, x);
      }
      for (const o of offenJe.get(txt(e.engagementId)) || []) {
        const x = je.get(o.funktion); if (x) { x.offen += 1; x.externIds.push(o.id); }
      }
    }
    for (const [f, x] of je) phantome.push({ engagementId: `${RESERVE_ID}:${tag}:${f}`, baustelle: "Reserve", segment: { von: x.von, bis: x.bis }, posten: [{ funktion: f, anzahl: 1, pflicht: true }], tag, funktion: f });
    naechte.push({ tag, segment: seg, schichten: im.length, je });
  }

  // 2. le juge : UN appel pour tous les postes fictifs (16.4 : ne juger que ce qui sert)
  const kandidaten = personen.filter((r) => phantome.some((p) => r.eigenschaften.funktionen[p.funktion]));
  const richter = pruefer || rbPruefer({ engagements: phantome, ressourcen: kandidaten, zuteilungen: liste(zustand.bestehend), quellen: zustand.quellen || {}, regeln: zustand.regeln || {} });

  const zeilen = naechte.map((n) => {
    const verteilt = einmal ? verteilen([...n.je].map(([f, x]) => [f, x.offen]), kandidaten, (r, f) => {
      const e = phantome.find((p) => p.tag === n.tag && p.funktion === f);
      return r.eigenschaften.funktionen[f] ? richter.person(r, e, { funktion: f, art: "person", segment: e.segment }) : null;
    }) : null;
    const funktionen = [...n.je].map(([f, x]) => {
      const e = phantome.find((p) => p.tag === n.tag && p.funktion === f);
      let frei = 0, sicher = 0;
      if (verteilt) for (const u of verteilt.get(f)) { frei += 1; if (!u.unsicher) sicher += 1; }
      else for (const r of kandidaten) {
        if (!r.eigenschaften.funktionen[f]) continue;
        const u = richter.person(r, e, { funktion: f, art: "person", segment: e.segment });
        if (u && u.ok) { frei += 1; if (!u.unsicher) sicher += 1; }
      }
      return { funktion: f, bedarf: x.bedarf, offen: x.offen, reserve: frei, sicher, spielraum: frei - x.offen, externIds: [...x.externIds].sort() };
    }).sort((a, b) => a.spielraum - b.spielraum || (a.funktion < b.funktion ? -1 : 1));
    const eng = funktionen[0] || null;
    return { tag: n.tag, datum: datumText(n.tag), segment: n.segment, schichten: n.schichten, funktionen,
      spielraum: eng ? eng.spielraum : null, offen: funktionen.reduce((s, f) => s + f.offen, 0), engpass: eng ? eng.funktion : null };
  });

  const mitDienst = zeilen.filter((z) => z.spielraum != null);
  if (!mitDienst.length) {
    return Object.freeze({ gelesen: true, naechte: zeilen, angespannt: null, stoerung: null, text: "Keine Nachtschicht in dieser Woche: keine angespannte Nacht vorzuschlagen." });
  }
  const angespannt = [...mitDienst].sort((a, b) => a.spielraum - b.spielraum || b.offen - a.offen || (a.tag < b.tag ? -1 : 1))[0];
  const f = angespannt.funktionen[0];
  const ids = [...new Set(angespannt.funktionen.flatMap((x) => x.externIds))].sort();
  const reserveSatz = `${f.reserve} ${f.reserve === 1 ? "Person" : "Personen"} ${f.funktion} frei, ${f.offen} ${f.offen === 1 ? "Posten" : "Posten"} offen`;
  const stoerung = {
    id: `angespannt:${angespannt.tag}`, art: "ausfall", ids, nacht: angespannt.tag, vorschlag: true,
    text: ids.length
      ? `Vorschlag: In der angespanntesten Nacht (${angespannt.datum}) sagt die Verstärkung ab. Hält der Plan trotzdem? (${reserveSatz})`
      : `Vorschlag: Die angespannteste Nacht ist der ${angespannt.datum} (${reserveSatz}); dort hängt nichts an einer Verstärkung.`,
  };
  return Object.freeze({ gelesen: true, naechte: zeilen, angespannt, stoerung,
    text: `Angespannteste Nacht: ${angespannt.datum}, Engpass ${f.funktion}: ${reserveSatz}. Vorschlag, keine Entscheidung.` });
}
