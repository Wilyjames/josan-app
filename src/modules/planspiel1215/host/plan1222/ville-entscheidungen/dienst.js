// ============================================================
//  PLANSPIEL 1222 · K10 — « DEN DIENST HALTEN » (concept V2 1.2, 7.3 à 7.6) : chaque Einsatz à venir de la semaine lue, son
//  équipe ENTIÈRE prouvée, le degré de certitude, et le chemin pour lever ce qui manque.
//  Aucun calcul neuf d'affectation : v2/anschluss/echt.js#lauf a déjà résolu toute la semaine ensemble (une personne ne tient
//  qu'un poste à la fois, 11 Std. de repos) ; ici on lit cette solution. PUR : semaine, droits et heure sont donnés.
// ============================================================
import { teamPruefen } from "../../../../v2/personal/equipe.js";
import { personalBedarf } from "../../../../v2/szenario/gesamt.js";
import { GRUND, grundText, RUHE_STANDARD } from "../../../../v2/personal/motor.js";
import { funktionText, mitJahr, doppelt } from "../../../../v2/ansicht/szenarienEcht/modell.js";
import { namenFuer, EINE_PERSON } from "../../../../v2/anschluss/namenSicht.js";
import { DOMAENE_NAME } from "../../../../v2/anschluss/gesamtEcht.js";
import { stufeVon, gewissheit } from "./gewissheit.js";

export const LAGEN = Object.freeze({
  verhindert: { wort: "verhindert", zeichen: "✕", farbe: "rot", satz: "Das Team kann so nicht arbeiten." },
  pruefen: { wort: "zu prüfen", zeichen: "?", farbe: "offen", satz: "Eine Zusage oder eine Angabe fehlt." },
  fragil: { wort: "bereit, ohne Reserve", zeichen: "!", farbe: "offen", satz: "Fällt eine bestimmte Person aus, ist kein sicherer Ersatz frei." },
  bereit: { wort: "bereit", zeichen: "✓", farbe: "ok", satz: "Das ganze Team steht, Ersatz ist frei." },
});
const FOLGE = ["verhindert", "pruefen", "fragil", "bereit"];
const liste = (x) => (Array.isArray(x) ? x : []);
const txt = (v) => (v == null ? "" : String(v)).trim();
export const std = (min) => `${(Math.round((min / 60) * 10) / 10).toLocaleString("de-DE")} Std.`;
const nah = (a, b) => a.von - RUHE_STANDARD < b.bis && b.von - RUHE_STANDARD < a.bis;

/** Le nom d'une personne selon la règle des noms de l'app ; jamais un identifiant. */
export const nameVon = (w, id) => { const p = w.tafel && w.tafel.personen ? w.tafel.personen.get(String(id)) : null; return p ? namenFuer(p, w.profil, w.selbst) : EINE_PERSON; };
/** L'entrée du moteur personnel pour toute la semaine lue (la même que celle de `lauf`). */
export const eingabeVon = (l) => ({ ...(l.welt.personal || {}), bedarfe: liste(l.welt.engagements).map(personalBedarf), schnell: true });

/**
 * Ni titre ni fonction inscrite : « nicht gesperrt » n'est pas « kann das » (7.4). 23.12. (ohne Sperre kein Blockieren) : un titre échu, ou absent chez
 * qui exerce la fonction (`mit`), n'écarte plus ; la raison reste écrite à côté du nom.
 */
export const ohneNachweis = (k, mit = false) => !!k && !mit && liste(k.gruende).includes(GRUND.NACHWEIS_FEHLT_OFFEN);
/** Les personnes vraiment libres pour un poste : admises, et sans autre service au même moment (repos compris). */
function freieVon(p, segment, belegt) {
  return liste(p.kandidaten).filter((k) => k.zulaessig && k.ressourceId !== p.ressourceId && !liste(belegt.get(k.ressourceId)).some((s) => nah(s, segment)));
}

function schritte({ posten, domaenen }) {
  const S = [];
  for (const p of posten) {
    if (!p.wer) S.push({ was: !p.frei && p.ohneNachweis ? `${p.funktion}: ${p.ohneNachweis} ${p.ohneNachweis === 1 ? "freie Person hat" : "freie Personen haben"} keinen gültigen Nachweis in der App. Nachweis eintragen oder Verstärkung suchen.` : p.frei ? `${p.funktion}: ${p.frei} ${p.frei === 1 ? "Person ist" : "Personen sind"} frei. Eine davon einteilen.` : `${p.funktion}: niemand ist frei. Verstärkung suchen oder den Termin verschieben.`, ansicht: "plan", wort: "Wochenplan" });
    else if (!p.fest) S.push({ was: `${p.funktion}: ${p.planWer ? `${p.planWer} steht im Plan, kann so aber nicht arbeiten. ` : ""}${p.wer} würde passen. Der Vorschlag steht noch nicht im Plan.`, ansicht: "plan", wort: "Wochenplan" });
    else if (!p.sicher) S.push({ was: `${p.funktion}: ${p.wer} — ${p.vorbehalt || "Bestätigung fehlt"}.`, ansicht: "unbest", wort: "Nicht bestätigt" });
  }
  const ZIEL = { fahrzeug: ["fuhrpark", "Fuhrpark"], bett: ["unterkunft", "Unterkunft"], material: ["material", "Material"] };
  for (const d of domaenen) if (d.stand === "fehlt" || d.stand === "offen") S.push({ was: `${d.name}: ${d.satz}`, ansicht: ZIEL[d.id][0], wort: ZIEL[d.id][1] });
  return S;
}

/**
 * @param w         szenarienEcht/modell.js#wocheLesen
 * @param verdikte  anschluss/echt.js#echteVerdikte, déjà filtrés par anschluss/sicht.js#verdikteSicht
 * @param o.jetzt   minute epoch ; o.gelesen : l'heure de lecture en texte
 */
export function dienstModell(w, verdikte, { jetzt = 0, gelesen = "", pruefen = teamPruefen } = {}) {
  if (!w || !w.gelesen) return { gelesen: false };
  const { l } = w, sicht = new Map(liste(verdikte).map((v) => [v.engagementId, v]));
  const belegt = new Map();
  for (const z of liste(l.r.zuteilungen)) belegt.set(z.ressourceId, [...(belegt.get(z.ressourceId) || []), z.segment]);
  let beweis; try { beweis = pruefen(eingabeVon(l)); } catch { beweis = null; }
  const maengel = liste(beweis && beweis.mangelNachweise).filter((m) => m.posten.every((p) => sicht.has(p.engagementId)));
  const mangelBei = new Map(); for (const m of maengel) for (const p of m.posten) if (!mangelBei.has(p.engagementId)) mangelBei.set(p.engagementId, m);
  const orte = new Map(liste(l.a.eingabe.bedarfe).map((b) => [b.engagementId, `${txt(b.baustelle) || "Baustelle ohne Namen"}, ${mitJahr(b.segment)}`]));
  const mangelSatz = (m) => `${m.posten.length} Posten brauchen zur selben Zeit ${m.posten.length} verschiedene Personen, möglich ${m.personen.length === 1 ? "ist nur 1" : `sind nur ${m.personen.length}`}.`;
  const fnVon = new Map(liste(l.welt && l.welt.personal && l.welt.personal.ressourcen).map((r) => [String(r.id), (r.eigenschaften && r.eigenschaften.funktionen) || {}]));
  const mitFn = (id, code) => { const f = fnVon.get(String(id)), q = f && f[code]; return !!(q && q.mitFunktion); };
  const zeilen = []; let vorbei = 0;
  for (const v of liste(l.r.verdikte)) {
    const s = sicht.get(v.engagementId); if (!s || !l.woche.has(v.engagementId)) continue;
    if (v.segment.bis <= jetzt) { vorbei += 1; continue; }
    const je = liste(l.g.jeEngagement).find((x) => x.engagementId === v.engagementId), pruef = (l.pruef && l.pruef[v.engagementId]) || {};
    const posten = v.detail.teams.flatMap((t) => t.posten).map((p) => {
      const k = p.ressourceId ? liste(p.kandidaten).find((x) => x.ressourceId === p.ressourceId) : null;
      const alle = freieVon(p, v.segment, belegt), frei = alle.filter((x) => !ohneNachweis(x, mitFn(x.ressourceId, p.funktion))), weg = !p.fest && ohneNachweis(k, k && mitFn(k.ressourceId, p.funktion));   // `weg` : une proposition sans titre n'en est pas une
      return { id: weg ? null : p.ressourceId, funktion: funktionText(p.funktion), code: p.funktion, wer: p.ressourceId && !weg ? nameVon(w, p.ressourceId) : null, fest: !!p.fest, sicher: !!p.sicher && !weg,
        fragbar: !!k && !weg && liste(k.gruende).includes(GRUND.VERFUEGBARKEIT_OFFEN), ohneNachweis: alle.length - frei.length + (weg ? 1 : 0),
        frei: frei.length, freiSicher: frei.filter((x) => x.sicher).length, freiIds: frei.map((x) => x.ressourceId), moeglich: liste(p.kandidaten).filter((x) => x.zulaessig).length,
        vorbehalt: k && !k.sicher && !weg ? [...new Set(liste(k.gruende))].filter((g) => g !== "IN_LOESUNG_ANDERSWO").map((g) => grundText(g, funktionText(p.funktion))).join(", ") : "" };
    });
    // le plan nomme quelqu'un que le moteur n'admet plus (repos, double emploi, absence) : ce n'est pas un poste vide
    const imPlan = liste(l.a.eingabe.zuteilungen).filter((z) => z.engagementId === v.engagementId && !z.zweitfunktion && !posten.some((p) => p.fest && p.id === z.ressourceId && p.code === String(z.rolle)));
    for (const p of posten) { if (p.fest) continue; const i = imPlan.findIndex((z) => String(z.rolle) === p.code); if (i >= 0) p.planWer = nameVon(w, imPlan.splice(i, 1)[0].ressourceId); }
    const domaenen = ["fahrzeug", "bett", "material"].map((d) => {
      const x = je && je.domaene ? je.domaene[d] : null, q = pruef[d] || {};
      if (!q.geprueft || !x) return { id: d, name: DOMAENE_NAME[d], stand: /nicht gelesen/.test(txt(q.grund)) || !q.grund ? "ungelesen" : "kein", satz: txt(q.grund) || "nicht gelesen" };
      return { id: d, name: DOMAENE_NAME[d], stand: x.zustand === "bereit" ? "ok" : x.zustand === "nicht_moeglich" ? "fehlt" : "offen", satz: x.zustand === "bereit" ? "geprüft" : x.zustand === "nicht_moeglich" ? "reicht für diesen Dienst nicht" : "noch zu bestätigen" };
    });
    const ungelesen = Object.keys(s.quellen || {}).filter((k) => s.quellen[k] !== "gelesen").sort();
    const offen = posten.filter((p) => !p.wer), vorgeschlagen = posten.some((p) => p.wer && !p.fest);
    const m = mangelBei.get(v.engagementId), leer = offen.find((p) => !p.moeglich);
    // une proposition du moteur n'est pas une affectation (7.6) : l'Einsatz reste ouvert au plan réel
    const zustand = s.zustand === "bereit" && (vorgeschlagen || offen.length) ? "zu_bestaetigen" : s.zustand, imPlanLeer = offen.length > 0 || vorgeschlagen;
    const stufe = stufeVon({ zustand, codes: v.gruende.map((g) => g.code), ungelesen, vollstaendig: l.r.suche.vollstaendig, belegt: !!m || !!leer, andere: v.zustand !== "nicht_moeglich" });
    const lage = zustand === "nicht_moeglich" || imPlanLeer ? "verhindert" : zustand !== "bereit" ? "pruefen" : posten.some((p) => !p.freiSicher) ? "fragil" : "bereit";
    const planGrund = liste(s.gruende).filter((g) => /steht im Plan auf|doppelt|gleichzeitig/.test(g));   // déjà filtrés par sicht.js
    const weg = schritte({ posten, domaenen }), wann = mitJahr(v.segment);
    zeilen.push({ id: v.engagementId, baustelle: s.baustelle, wann, von: v.segment.von, segment: v.segment, lage, lageSatz: vorgeschlagen && !offen.length && zustand !== "nicht_moeglich" ? posten.some((p) => p.planWer) ? "Jemand im Plan kann so nicht arbeiten, ein Ersatz liegt vor." : "Im Plan fehlt jemand, ein Vorschlag liegt vor." : LAGEN[lage].satz, planGrund, posten, domaenen, weg, stunden: std(posten.length * (v.segment.bis - v.segment.von)), minuten: posten.length * (v.segment.bis - v.segment.von),
      gewissheit: gewissheit(stufe, { wann, gelesen, ungelesen, bedingungen: weg.map((x) => x.was.replace(/\.$/, "")), mangel: m ? mangelSatz(m) : leer ? `Für ${leer.funktion} ist zu dieser Zeit niemand einsetzbar.` : offen.length ? `In der gemeinsamen Lösung bleibt offen: ${offen.map((p) => p.funktion).join(", ")}.` : domaenen.filter((d) => d.stand === "fehlt").map((d) => `${d.name} ${d.satz}.`).join(" ") }) });
  }
  zeilen.sort((a, b) => FOLGE.indexOf(a.lage) - FOLGE.indexOf(b.lage) || a.von - b.von);
  const P = zeilen.flatMap((z) => z.posten), n = (f) => P.filter(f).length;
  return {
    gelesen: true, zeilen, vorbei, zahl: Object.fromEntries(FOLGE.map((k) => [k, zeilen.filter((z) => z.lage === k).length])),
    stundenBereit: std(zeilen.filter((z) => z.lage === "bereit" || z.lage === "fragil").reduce((s, z) => s + z.minuten, 0)), stundenAlle: std(zeilen.reduce((s, z) => s + z.minuten, 0)),
    kontrolle: { posten: P.length, gesperrt: n((p) => !!p.planWer), imPlan: n((p) => p.wer && p.fest), vorgeschlagen: n((p) => p.wer && !p.fest), ohne: n((p) => !p.wer), bestaetigung: n((p) => p.wer && !p.sicher),
      teams: zeilen.length, teamsVoll: zeilen.filter((z) => z.posten.every((p) => p.wer)).length },
    doppelt: doppelt(w),
    maengel: maengel.map((m) => ({ funktionen: [...new Set(m.posten.map((p) => p.funktion))], satz: mangelSatz(m), wo: [...new Set(m.posten.map((p) => `${funktionText(p.funktion)}: ${orte.get(p.engagementId) || "ein Einsatz"}`))], wer: m.personen.map((id) => nameVon(w, id)) })),
    suche: l.r.suche.vollstaendig ? "Die ganze Woche ist vollständig durchgerechnet." : "Die Suche hat ihre Grenze erreicht. Gezeigt wird die beste gefundene Lösung, das ist kein Beweis.",
  };
}
