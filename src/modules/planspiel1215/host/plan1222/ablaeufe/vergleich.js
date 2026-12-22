// ============================================================
//  PLANSPIEL · PLAN 1222 · ABLÄUFE — LE RÉEL CONTRE LE MODÈLE (concept §5 « La comparaison avec le modèle », « Les mesures réelles »). PUR.
//  Délai mesuré : netz_messung(30) (étapes fermées suivies par le Netz) ; à défaut, les dates des tâches des dossiers lus.
//  Aucune mesure : « noch nicht gemessen », jamais 0. Des fonctions et des profils, jamais une personne.
// ============================================================
import { DROLE_LABEL } from "../../../../../lib/roles.js";
import { modellVon } from "./zuordnung.js";
import { stundenSumme } from "./stunden.js";
import { FUNKTION_IDS, FUNKTION_TEXT } from "./worte.js";
import { TAG, tagVon, werktageZwischen } from "./zeit.js";

const liste = (v) => (Array.isArray(v) ? v : []);
const ganz = (v) => (typeof v === "number" && Number.isFinite(v) && v >= 0 ? v : null);
const median = (l) => { const s = l.slice().sort((a, b) => a - b); return s.length ? s[Math.ceil(s.length / 2) - 1] : null; };   // percentile_disc(0.5), comme le serveur

/** Les délais des étapes faites, lus sur les tâches (posée → faite) de TOUS les dossiers, finis compris. */
export function ausDossiersMessen(dossiers) {
  const je = new Map();
  for (const e of liste(dossiers && !dossiers.fehler ? dossiers.ketten : null)) {
    const m = e && e.kette && e.kette.kontext && e.kette.kontext.folge && e.kette.kontext.folge.modell;
    if (!m) continue;
    for (const z of liste(e.lage)) {
      const a = z && z.stand === "erledigt" && !liste(z.teile).length ? z.aufgabe : null;
      const von = tagVon(a && a.createdAt), bis = tagVon(a && a.erledigtAm);
      if (!von || !bis || bis < von) continue;
      const zu = modellVon(m.id, Number(z.nr));
      if (!zu.ablauf || !zu.nr) continue;
      const k = `${zu.ablauf}#${zu.nr}`, x = je.get(k) || { tage: [], mitFrist: 0, inFrist: 0 }, frist = String(a.deadline || "").slice(0, 10);
      x.tage.push(werktageZwischen(von, bis));
      if (TAG.test(frist)) { x.mitFrist += 1; if (bis <= frist) x.inFrist += 1; }
      je.set(k, x);
    }
  }
  return je;
}

/** Chaque étape des 53 : délai déclaré contre délai mesuré. */
export function fristenVergleich(modelle, { messung = null, dossiers = null } = {}) {
  const netz = new Map(liste(messung && !messung.fehler ? messung.schritte : null).map((s) => [`${s.ablauf_id}#${s.nr}`, s])), eigen = ausDossiersMessen(dossiers);
  const je = new Map();
  for (const m of modelle) for (const s of m.schritte) {
    const k = `${m.id}#${s.nr}`, n = netz.get(k), e = eigen.get(k);
    const r = n && ganz(n.n) ? { gemessen: ganz(n.median_wt), anzahl: n.n, mitFrist: ganz(n.mit_frist), inFrist: ganz(n.im_soll), quelle: "Messung des Netzes, 30 Tage" }
      : e ? { gemessen: median(e.tage), anzahl: e.tage.length, mitFrist: e.mitFrist, inFrist: e.inFrist, quelle: "Aufgaben der Vorgänge" } : { gemessen: null, anzahl: 0, mitFrist: null, inFrist: null, quelle: null };
    const urteil = r.gemessen == null || s.frist == null ? null : r.gemessen > s.frist ? "langsamer" : r.gemessen < s.frist ? "schneller" : "gleich";
    je.set(k, { ablauf: m.id, nr: s.nr, erklaert: s.frist, ...r, anteil: r.mitFrist ? Math.round((r.inFrist / r.mitFrist) * 100) : null, urteil });
  }
  const alle = [...je.values()], mit = alle.filter((x) => x.mitFrist);
  const g = messung && !messung.fehler && messung.gesamt && ganz(messung.gesamt.mit_frist) ? messung.gesamt : null;
  const mf = g ? g.mit_frist : mit.reduce((a, x) => a + x.mitFrist, 0), inf = g ? g.im_soll : mit.reduce((a, x) => a + x.inFrist, 0);
  return { je, gemessen: alle.filter((x) => x.gemessen != null).length, schritte: alle.length, langsamer: alle.filter((x) => x.urteil === "langsamer").sort((a, b) => (b.gemessen - b.erklaert) - (a.gemessen - a.erklaert)),
    anteilInFrist: mf ? Math.round((inf / mf) * 100) : null };
}

/** La charge par titulaire et le goulot : qui retient le plus. → { traeger: [..], engpass, ohneVertretung: [..] } */
export function traegerVergleich(punkte, { traeger, messung = null, stand = null } = {}) {
  const dauer = new Map(liste(messung && !messung.fehler ? messung.funktionen : null).map((f) => [f.funktion_id, f]));
  const je = new Map(FUNKTION_IDS.map((f) => [f, { key: f, art: "funktion", name: FUNKTION_TEXT[f], punkte: [] }]));
  for (const p of liste(punkte)) {
    const f = p.schritt.funktion && !String(p.schritt.funktion).startsWith("profil:") ? p.schritt.funktion : null, k = f || (p.schritt.profile[0] ? `profil:${p.schritt.profile[0]}` : null);
    if (!k) continue;
    if (!je.has(k)) je.set(k, { key: k, art: f ? "funktion" : "profil", name: f ? FUNKTION_TEXT[f] || p.traeger.name : DROLE_LABEL[p.schritt.profile[0]] || p.schritt.profile[0], punkte: [] });
    je.get(k).punkte.push(p);
  }
  const l = [...je.values()].map((x) => {
    const t = traeger.je.get(x.key) || null, d = dauer.get(x.key) || null, haengt = x.punkte.filter((p) => p.zustand !== "gruen");
    return { key: x.key, art: x.art, name: x.name, offen: punkte ? x.punkte.length : null, verspaetet: punkte ? x.punkte.filter((p) => p.zustand === "orange").length : null, blockiert: punkte ? x.punkte.filter((p) => p.zustand === "rot").length : null,
      stunden: stundenSumme(haengt, stand).wert, besetzt: t ? t.besetzt : null, vertretung: t ? t.vertretung : null, tageOhne: t ? t.tageOhne : null, tage: t ? t.tage : null, median: d ? ganz(d.median_wt) : null, dossiers: x.punkte.map((p) => p.id) };
  });
  const last = (x) => (x.verspaetet || 0) + (x.blockiert || 0);   // garde:null-ok tri du goulot ; l'écran montre null (« nicht gelesen »)
  const eng = l.filter((x) => last(x) > 0).sort((a, b) => (b.stunden ?? -1) - (a.stunden ?? -1) || last(b) - last(a) || (b.offen - a.offen) || a.name.localeCompare(b.name, "de"))[0] || null;
  return { traeger: l, engpass: eng ? { key: eng.key, name: eng.name, haengt: last(eng), stunden: eng.stunden, satz: `Knappste Stelle bei ${eng.name}: ${last(eng)} ${last(eng) === 1 ? "Vorgang hängt" : "Vorgänge hängen"}${eng.stunden ? `, ${zahlText(eng.stunden)} Std.` : ""}` } : null,
    niemand: traeger.gelesen && traeger.werktag ? l.filter((x) => x.besetzt === false) : traeger.gelesen ? [] : null,
    ohneVertretung: traeger.gelesen ? l.filter((x) => x.vertretung === false) : null };
}
export const zahlText = (n) => (n == null ? "nicht gelesen" : n.toLocaleString("de-DE", { maximumFractionDigits: 2 }));
