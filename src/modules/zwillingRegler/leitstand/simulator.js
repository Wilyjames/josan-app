// ============================================================
//  Z1 · CORRECTIONS APRÈS L'AUDIT (13.12.2026) — LE SIMULATEUR COMMUN, NOUVELLES SORTES (clé zwilling:leitstand_voll_1213 ;
//  concept ch. 13 « Simuler avant d'agir », ch. 15 Regler). Pur.
//  Une seule entrée, `simulieren(art, eingaben, ctx)`, une seule forme de résultat (deux colonnes « heute » / « simuliert »,
//  des lignes comparables), pour comparer deux scénarios côte à côte :
//   · « frist », « vertretung »   → le serveur d'hier (zwilling_szenario_vorschau), mis en lignes ici (vorschauZeilen) ;
//   · « ausfall_personal » (cas dur : « drei Sipo krank ») → sur le plan de la semaine : n personnes d'une fonction
//     manquent ; la chaîne (Geplant, Bestätigt) avant / après, les Schichten sans personne, les chantiers touchés ;
//   · « plan_baustelle » (« Was wäre, wenn » du plan) → un chantier ne travaille pas : heures et Schichten retirées ;
//   · « ablauf_ausfall » → le « Was wäre, wenn » du Netz (tagesbericht/wasWaere.js#ausfallSzenario), repris tel quel ;
//   · « fahrgemeinschaft » → les Szenarien de la Fahrgemeinschaft (fahrgemeinschaft/szenarien.js#szenarienFuer), repris.
//  Rien n'est écrit : simuler ne change jamais rien. Aucun nom de personne dans le résultat ; aucune paie.
// ============================================================
import { ketteVoll } from "./kette.js";
import { ausfallSzenario } from "../../tagesbericht/wasWaere.js";
import { szenarienFuer } from "../../fahrgemeinschaft/szenarien.js";

const txt = (v) => (v == null ? "" : String(v)).trim();
const R1 = (x) => Math.round(x * 10) / 10;

export const SIM_ARTEN = Object.freeze([
  { key: "ausfall_personal", label: "Personal fällt aus", satz: "Mehrere Personen einer Funktion fehlen in der Woche." },
  { key: "plan_baustelle", label: "Baustelle fällt aus", satz: "Eine Baustelle arbeitet in der Woche nicht." },
  { key: "vertretung", label: "Büro fehlt", satz: "Profile fehlen; der Katalog wird über die Vertretung verteilt.", server: true },
  { key: "ablauf_ausfall", label: "Funktion im Ablauf fehlt", satz: "Die Abläufe in Arbeit, wenn eine Funktion fehlt." },
  { key: "fahrgemeinschaft", label: "Fahrgemeinschaft", satz: "Die Szenarien der Fahrgemeinschaft für eine Fahrt." },
]);

/** Une semaine sans certaines cases (copie : la semaine d'origine n'est jamais touchée). `weg(e)` : la case disparaît. */
function wocheOhne(week, weg) {
  const kopie = JSON.parse(JSON.stringify(week));
  for (const [bi, b] of (kopie.blocks || []).entries()) {
    for (const [pi, p] of (b.pers || []).entries()) {
      for (const d of Object.keys((p && p.perDay) || {})) {
        if (weg({ block: bi, person: pi, tag: Number(d), pd: p.perDay[d], titel: (b.titles || [])[d] })) delete p.perDay[d];
      }
    }
  }
  return kopie;
}

function ketteZeilen(vor, nach) {
  const g = (k, nr) => (k.kette.glieder[nr - 1].gemessen ? k.kette.glieder[nr - 1].wirksam : null);
  const zeilen = [1, 2, 3].map((nr) => ({ key: `glied:${nr}`, label: ["Beauftragt", "Geplant", "Bestätigt"][nr - 1], einheit: "h", heute: g(vor, nr), simuliert: g(nach, nr), hoeherBesser: true }));
  zeilen.push({ key: "schichten", label: "Schichten mit Person", einheit: "", heute: vor.einsaetze.filter((x) => x.geplant).length, simuliert: nach.einsaetze.filter((x) => x.geplant).length, hoeherBesser: true });
  return zeilen;
}

/**
 * @param art       une clé de SIM_ARTEN
 * @param eingaben  selon la sorte
 * @param ctx       { week, opt (options de ketteVoll), netz: { modelle, funktionen, laufend, zuordnungen, heute }, fahrt: { eingabe, regeln } }
 * @returns { art, zeilen:[{key,label,einheit,heute,simuliert,hoeherBesser}], betroffen:[…], fehler? }
 */
export function simulieren(art, eingaben = {}, ctx = {}) {
  const r = simulierenRoh(art, eingaben, ctx || {});
  return ctx && ctx.modus === SIM_UEBUNG ? alsUebung(r) : r;
}

// Q10 (13.12) · L'ÜBUNGSWELT DU TUTORIEL (audit konzept-A, organe simulation « Übungswelt », M4.7 « entraînement sans
// modification ») : le même simulateur, en modus « training » = Übung. Une Übung n'est jamais annehmbar ; sans `ctx.modus`
// le résultat est celui d'hier, au caractère près (qui décide du modus : leitstand/uebung.js, clé zwilling:leitstand_voll_1213).
export const SIM_UEBUNG = "training";
export const alsUebung = (r) => (r && typeof r === "object" ? { ...r, modus: SIM_UEBUNG, annehmbar: false } : r);

function simulierenRoh(art, eingaben, ctx) {
  if (art === "ausfall_personal" || art === "plan_baustelle") {
    if (!ctx.week) return { art, fehler: "plan_fehlt", zeilen: [] };
    const vor = ketteVoll([ctx.week], { ...(ctx.opt || {}), vorschau: true });
    let weg;
    const betroffen = new Set();
    if (art === "ausfall_personal") {
      const fn = txt(eingaben.funktion);
      const n = Math.max(1, Math.min(20, Math.trunc(Number(eingaben.anzahl) || 1)));
      const stunden = new Map();
      for (const x of vor.einsaetze) if (x.geplant && txt(x.e.funktion) === fn) stunden.set(txt(x.e.name), (stunden.get(txt(x.e.name)) || 0) + x.stunden);
      const raus = new Set([...stunden].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).slice(0, n).map(([name]) => name));
      const zellen = new Set();
      for (const x of vor.einsaetze) {
        if (!raus.has(txt(x.e.name)) || txt(x.e.funktion) !== fn) continue;
        betroffen.add(x.baustelle);
        const t = String(x.e.id || "").split("_").slice(-3);   // « tag_bloc_jour_personne » : la case du plan
        if (t.length === 3) zellen.add(`${t[0]}_${t[1]}_${t[2]}`);
      }
      // la case perd sa personne : retirée du plan (le besoin reste, sans personne)
      weg = ({ block, tag, person }) => zellen.has(`${block}_${tag}_${person}`);
    } else {
      const b = txt(eingaben.baustelle);
      weg = ({ titel }) => txt(titel) === b;
      betroffen.add(b);
    }
    const nach = ketteVoll([wocheOhne(ctx.week, weg)], { ...(ctx.opt || {}), vorschau: true });
    const zeilen = ketteZeilen(vor, nach);
    if (art === "ausfall_personal") zeilen[0].simuliert = zeilen[0].heute;   // la commande reste : seule la personne manque
    if (art === "ausfall_personal") zeilen.push({ key: "offen", label: "Schichten ohne Person", einheit: "", heute: 0, simuliert: Math.max(0, zeilen[3].heute - zeilen[3].simuliert), hoeherBesser: false });
    return { art, zeilen, betroffen: [...betroffen].filter(Boolean).sort() };
  }
  if (art === "ablauf_ausfall") {
    const n = ctx.netz || {};
    const r = ausfallSzenario({ ...n, funktionId: eingaben.funktionId, abTag: Number(eingaben.abTag) || 0, tage: Number(eingaben.tage) || 10, heute: n.heute });
    if (!r || r.gueltig === false) return { art, fehler: "nicht_gelesen", zeilen: [] };
    const zahl = (x) => (Array.isArray(x) ? x.length : Number(x) || 0);
    return { art, zeilen: [
      { key: "schritte", label: "Schritte in der Zeit", einheit: "", heute: 0, simuliert: zahl(r.schritte), hoeherBesser: false },
      { key: "ablaeufe", label: "Abläufe betroffen", einheit: "", heute: 0, simuliert: zahl(r.ablaeufe), hoeherBesser: false },
    ], betroffen: [], satz: r.satz || null };
  }
  if (art === "fahrgemeinschaft") {
    const f = ctx.fahrt || {};
    const l = szenarienFuer(f.eingabe || eingaben, f.regeln || null);
    const liste = l && Array.isArray(l.szenarien) ? l.szenarien : [];
    return { art, zeilen: liste.map((s) => ({ key: `sz:${s.id}`, label: `Szenario ${s.id}`, einheit: "", heute: null, simuliert: Number(s.fahrzeuge) || 0, hoeherBesser: false })),
      betroffen: [], empfohlen: l ? l.empfohlen : null };
  }
  return { art, fehler: "unbekannt", zeilen: [] };
}

/** Le résultat du serveur (frist, vertretung) mis dans la même forme. */
export function vorschauZeilen(art, r, modus = null) {
  if (modus === SIM_UEBUNG) return alsUebung(vorschauZeilen(art, r));
  if (!r || r.fehler) return { art, fehler: "nicht_gelesen", zeilen: [] };
  if (art === "vertretung") {
    const zeilen = [{ key: "ohne", label: "Zeilen ohne Empfänger", einheit: "", heute: r.heute.ohne_empfaenger, simuliert: r.simuliert.ohne_empfaenger, hoeherBesser: false }];
    for (const p of Object.keys(r.simuliert.je_profil || {})) if (r.heute.je_profil[p] !== r.simuliert.je_profil[p]) zeilen.push({ key: `p:${p}`, label: p, einheit: "", heute: r.heute.je_profil[p], simuliert: r.simuliert.je_profil[p], hoeherBesser: null, profil: true });
    return { art, zeilen, betroffen: r.abwesend || [] };
  }
  if (art === "frist") return { art, zeilen: (r.modelle || []).map((m) => ({ key: m.modell, label: m.name, einheit: "", heute: m.heute && m.heute.spaet, simuliert: m.simuliert && m.simuliert.spaet, hoeherBesser: false })), betroffen: [] };
  return { art, fehler: "unbekannt", zeilen: [] };
}

/** Deux scénarios côte à côte : pour chaque ligne commune, la valeur de A, celle de B, et lequel est meilleur. */
export function vergleichen(a, b) {
  const keys = [...new Set([...(a && a.zeilen ? a.zeilen.map((z) => z.key) : []), ...(b && b.zeilen ? b.zeilen.map((z) => z.key) : [])])];
  return keys.map((k) => {
    const za = a && a.zeilen ? a.zeilen.find((z) => z.key === k) : null;
    const zb = b && b.zeilen ? b.zeilen.find((z) => z.key === k) : null;
    const ref = za || zb;
    const va = za ? za.simuliert : null, vb = zb ? zb.simuliert : null;
    let besser = null;
    if (va != null && vb != null && va !== vb && ref.hoeherBesser != null) besser = (ref.hoeherBesser ? va > vb : va < vb) ? "a" : "b";
    return { key: k, label: ref.label, einheit: ref.einheit, profil: !!ref.profil, heute: ref.heute, a: va, b: vb, besser };
  });
}

export const delta = (z) => (z && z.heute != null && z.simuliert != null ? R1(z.simuliert - z.heute) : null);
