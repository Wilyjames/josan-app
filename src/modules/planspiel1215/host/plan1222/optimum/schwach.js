// ============================================================
//  PLANSPIEL · PLAN 1222 · OPTIMUM · M.5 — WO ES REISST : chaque personne, véhicule et maison retiré à son tour, avec les VRAIS
//  remplaçants du moteur P1 (concept V2 §8.3, « fragilité »). PUR. Un point est fragile si, même avec la meilleure combinaison,
//  des heures sont perdues. Ce que le plan ne tient déjà pas aujourd'hui n'est pas compté : ce n'est pas la faute de ce point.
//
//  schwachstellen(welt, { jetzt, bis, max = 400, …opt de P1 }) → ERGEBNIS
//  schwachstellenLauf(welt, opt)  → générateur : rend { fertig, von } après chaque point (l'écran peut respirer), puis ERGEBNIS
//  ERGEBNIS = { schreibt: false, geprueft, vollstaendig (false : `max` atteint ou une recherche interrompue), nichtGelesen,
//    punkte: [{ art: "person"|"fahrzeug"|"haus", id, schichten, minutenBetroffen, minutenVerloren, minutenBedingt, einzelpunkt, knapp,
//               baustellen: [nom], engagementIds, funktionen, grund, text }],     les fragiles seulement, la perte la plus lourde d'abord
//               + minutenGedeckt (ce qui tient encore, avec le meilleur remplacement), ersatz: [{ art: "person"|"fahrzeug"|"haus", id, funktion?,
//                 gueltig (true : le titre vaut pendant toute la Schicht ; null : à prüfen — sa vraie date : l'appelant, dans le registre), engagementId }], letzteAbfahrt (minute : après, des heures se perdent) | null,
//                 fahrtNichtGelesen, rueckfall: { minutenVerloren, begrenzt, text } | null      si ce remplaçant tombe aussi (seulement s'il y en a un)
//    gedeckt: [mêmes champs],                                                      les Ausfälle qu'un vrai remplaçant couvre entièrement
//    baustellen: [{ baustelle, punkte, minuten }],                                 pour la carte
//    satz }
//  `knapp` : rien n'est perdu, mais tout ce qui sauve est encore à confirmer. Aucun nom, aucun id dans les textes.
// ============================================================
import { besteKombination } from "./kombination.js";
import { liste, txt, netto, verlustBei } from "./weltStoerung.js";
import { istSegment, ueberlappt, stundenText } from "../../../../v2/kern/zeit.js";

const cmp = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
const WORT = { person: "Fällt diese Person aus", fahrzeug: "Fällt dieses Fahrzeug aus", haus: "Fällt diese Unterkunft weg" };

/** Ce qui se perd de `neu` avec la meilleure option de K : { verloren, bedingt, weg, wahl }. */
function bilanz(K, neu, art) {
  const o = K.optionen[0], wahl = new Map(o ? o.wahl.map((w) => [w.engagementId, w]) : []), weg = [];
  let verloren = 0, bedingt = 0;
  for (const b of neu) {
    const w = wahl.get(b.engagementId), ok = w && w.zustand !== "nicht_moeglich";
    const v = ok ? verlustBei(w.segment, w.beginn - w.segment.von) * (b.minuten / netto(b.segment)) : art === "haus" ? 0 : b.minuten;
    verloren += v; if (v) weg.push(b);
    if ((ok && w.zustand !== "bereit") || (!ok && art === "haus")) bedingt += b.minuten - v;   // une maison perdue : un lit à chercher, pas une Schicht perdue
  }
  return { verloren, bedingt, weg, wahl };
}
/** Les vrais remplaçants d'une option, avec la fin de leur Nachweis pour cette fonction. */
function ersatzVon(neu, wahl, leute) {
  const ersatz = []; let abfahrt = null, ungelesen = false;
  const dazu = (x) => { if (!ersatz.some((y) => y.art === x.art && y.id === x.id && y.funktion === x.funktion)) ersatz.push(x); };
  for (const b of neu) {
    const w = wahl.get(b.engagementId); if (!w || w.zustand === "nicht_moeglich") continue;
    for (const x of w.besetzung.filter((y) => y.neu)) {
      const r = leute.get(x.personId), q = r && r.eigenschaften && r.eigenschaften.funktionen && r.eigenschaften.funktionen[x.funktion];
      const g = liste(q && q.gueltig).filter((t) => istSegment(t) && t.von <= w.segment.von && t.bis >= w.segment.bis);
      dazu({ art: "person", id: x.personId, funktion: x.funktion, gueltig: g.length ? true : null, engagementId: w.engagementId });
      if (x.unterkunft && x.unterkunft.art === "frei" && x.unterkunft.hausId) dazu({ art: "haus", id: x.unterkunft.hausId, gueltig: null, engagementId: w.engagementId });
      const m = x.fahrt && x.fahrt.minuten;
      if (m == null) ungelesen = true; else abfahrt = Math.min(abfahrt == null ? Infinity : abfahrt, w.segment.von - m);
    }
    if (w.fahrzeug && w.fahrzeug.fahrzeugId && ["neu", "uebergabe"].includes(w.fahrzeug.art)) dazu({ art: "fahrzeug", id: w.fahrzeug.fahrzeugId, gueltig: null, engagementId: w.engagementId });
  }
  return { ersatz, letzteAbfahrt: abfahrt, fahrtNichtGelesen: ungelesen };
}

/** Le repli (le remplaçant tombe aussi) : une recherche courte, pour que l'écran ne se fige pas ; coupée, la perte est un maximum et c'est dit. */
const RUECKFALL_KNOTEN = 8000;
export function* schwachstellenLauf(welt = {}, opt = {}) {
  const { jetzt, bis, max = 400, ...rest } = opt;
  if (!Number.isInteger(jetzt) || !Number.isInteger(bis) || bis <= jetzt) throw new TypeError("schwachstellen: `jetzt` und `bis` fehlen (Minuten)");
  const f = { von: jetzt, bis }, E = liste(welt.engagements).filter((e) => e && istSegment(e.segment) && e.segment.bis > jetzt && ueberlappt(e.segment, f));
  const da = new Set(E.map((e) => e.engagementId)), zut = liste(welt.personal && welt.personal.zuteilungen).filter((z) => z && da.has(z.engagementId));
  const P = { ...rest, jetzt, nebenwirkungen: false };
  // ce qui ne tient déjà pas, avant toute panne
  const heute = E.length ? besteKombination(welt, {}, { ...P, umfang: E.map((e) => e.engagementId), anzahl: 1 }) : null;
  const schonOffen = new Set(heute ? heute.betroffen.map((b) => b.engagementId) : []);
  const team = new Set(zut.map((z) => z.ressourceId));
  const proben = [
    ...[...team].sort(cmp).map((id) => ({ art: "person", id, stoerung: { ohnePersonen: [{ id, ...f }] } })),
    ...[...new Set(liste(welt.fahrzeug && welt.fahrzeug.belegt).filter((z) => z && z.personId && team.has(z.personId) && istSegment(z.segment) && ueberlappt(z.segment, f)).map((z) => z.ressourceId))].sort(cmp).map((id) => ({ art: "fahrzeug", id, stoerung: { ohneFahrzeuge: [{ id, ...f }] } })),
    ...liste(welt.betten && welt.betten.unterkuenfte).filter((u) => u && liste(u.belegungen).some((b) => b && team.has(txt(b.maId)))).map((u) => u.id).sort(cmp).map((id) => ({ art: "haus", id, stoerung: { ohneHaeuser: [id] } })),
  ];
  const punkte = [], gedeckt = [], nichtGelesen = new Set(), leute = new Map(liste(welt.personal && welt.personal.ressourcen).map((r) => [r.id, r])); let vollstaendig = proben.length <= max, fertig = 0;
  const von = Math.min(max, proben.length);
  for (const x of proben.slice(0, max)) {
    const K = besteKombination(welt, x.stoerung, { ...P, umfang: "betroffen", anzahl: 1 });
    fertig += 1;
    if (!K.suche.vollstaendig) vollstaendig = false;
    for (const q of K.nichtGelesen) nichtGelesen.add(q);
    const neu = K.betroffen.filter((b) => da.has(b.engagementId) && !schonOffen.has(b.engagementId));
    if (neu.length) {
      const { verloren, bedingt, weg, wahl } = bilanz(K, neu, x.art);
      const minutenBetroffen = neu.reduce((n, b) => n + b.minuten, 0), knapp = !verloren && bedingt === minutenBetroffen;
      const E1 = ersatzVon(neu, wahl, leute), mehr = { minutenGedeckt: minutenBetroffen - verloren, ...E1, rueckfall: null };
      const wieder = E1.ersatz.filter((y) => y.art !== "haus" || x.art === "haus");
      if (wieder.length) {   // et si ce remplaçant tombe aussi ?
        yield { fertig: fertig - 1, von };
        const nimm = (a) => wieder.filter((y) => y.art === a).map((y) => ({ id: y.id, ...f }));
        const K2 = besteKombination(welt, { ohnePersonen: [...liste(x.stoerung.ohnePersonen), ...nimm("person")], ohneFahrzeuge: [...liste(x.stoerung.ohneFahrzeuge), ...nimm("fahrzeug")], ohneHaeuser: [...liste(x.stoerung.ohneHaeuser), ...nimm("haus").map((y) => y.id)] }, { ...P, umfang: "betroffen", anzahl: 1, grenzeKnoten: Math.min(RUECKFALL_KNOTEN, Number.isFinite(P.grenzeKnoten) ? P.grenzeKnoten : Infinity) }), knapp2 = !K2.suche.vollstaendig;
        const v2 = bilanz(K2, K2.betroffen.filter((b) => neu.some((y) => y.engagementId === b.engagementId)), x.art).verloren;
        mehr.rueckfall = { minutenVerloren: v2, begrenzt: knapp2, text: v2 > verloren ? `Fällt auch der Ersatz aus, gehen ${knapp2 ? "höchstens " : ""}${stundenText(v2)} verloren.` : verloren ? "Fällt auch der Ersatz aus, geht nicht mehr verloren." : "Auch dafür gibt es einen zweiten Ersatz." };
      }
      if (!verloren && !knapp) gedeckt.push({ art: x.art, id: x.id, schichten: neu.length, minutenBetroffen, minutenVerloren: 0, minutenBedingt: bedingt, einzelpunkt: false, knapp: false,
        baustellen: [...new Set(neu.map((b) => txt(b.baustelle)).filter(Boolean))].sort(cmp), engagementIds: neu.map((b) => b.engagementId), funktionen: [...new Set(neu.flatMap((b) => b.offen.map((y) => y.funktion)))].sort(cmp), grund: null,
        text: `${WORT[x.art]}, hält alles mit Ersatz: ${stundenText(minutenBetroffen)} bleiben gedeckt.`, ...mehr });
      if (verloren || knapp) {
        const g = (verloren ? weg : neu).map((b) => K.offen.find((y) => y.engagementId === b.engagementId)).filter(Boolean).flatMap((y) => y.gruende.map((z) => z.text));
        const n = verloren ? weg.length : neu.length, xs = verloren ? weg : neu;
        punkte.push({ art: x.art, id: x.id, schichten: n, minutenBetroffen, minutenVerloren: verloren, minutenBedingt: bedingt, einzelpunkt: verloren > 0, knapp, ...mehr,
          baustellen: [...new Set(xs.map((b) => txt(b.baustelle)).filter(Boolean))].sort(cmp), engagementIds: xs.map((b) => b.engagementId), funktionen: [...new Set(xs.flatMap((b) => b.offen.map((y) => y.funktion)))].sort(cmp),
          grund: g[0] || null, text: `${WORT[x.art]}, ${verloren ? `gehen ${stundenText(verloren)} in ${n} ${n === 1 ? "Schicht" : "Schichten"} verloren` : `${n === 1 ? "ist 1 Schicht" : `sind ${n} Schichten`} nur mit offener Bestätigung zu halten`}.` });
      }
    }
    yield { fertig, von };
  }
  punkte.sort((a, b) => b.minutenVerloren - a.minutenVerloren || b.minutenBedingt - a.minutenBedingt || cmp(a.art, b.art) || cmp(a.id, b.id));
  const je = new Map();
  for (const p of punkte) if (p.einzelpunkt) for (const b of p.baustellen) { const y = je.get(b) || { baustelle: b, punkte: 0, minuten: 0 }; y.punkte += 1; y.minuten = Math.max(y.minuten, p.minutenVerloren); je.set(b, y); }
  const einzel = punkte.filter((p) => p.einzelpunkt).length;
  return { schreibt: false, geprueft: fertig, vollstaendig, nichtGelesen: [...nichtGelesen].sort(), punkte, gedeckt, baustellen: [...je.values()].sort((a, b) => b.minuten - a.minuten || cmp(a.baustelle, b.baustelle)),
    satz: !fertig ? "Niemand ist in diesem Zeitraum eingeteilt: nichts zu prüfen." : einzel ? `${einzel} von ${fertig} geprüften Ausfällen kosten Stunden, auch mit dem besten Ersatz.` : `Keiner der ${fertig} geprüften Ausfälle kostet Stunden: für jeden gibt es eine Lösung.` };
}
export function schwachstellen(welt, opt) { const l = schwachstellenLauf(welt, opt); let r = l.next(); while (!r.done) r = l.next(); return r.value; }
