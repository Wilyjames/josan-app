// ============================================================
//  PLANSPIEL · PLAN 1222 · OPTIMUM · M.5 — WO ES REISST : chaque personne, véhicule et maison retiré à son tour, avec les VRAIS
//  remplaçants du moteur P1 (concept V2 §8.3, « fragilité »). PUR. Un point est fragile si, même avec la meilleure combinaison,
//  des heures sont perdues. Ce que le plan ne tient déjà pas aujourd'hui n'est pas compté : ce n'est pas la faute de ce point.
//
//  schwachstellen(welt, { jetzt, bis, max = 400, …opt de P1 }) → ERGEBNIS
//  schwachstellenLauf(welt, opt)  → générateur : rend { fertig, von, punkte (jusqu’ici) } après chaque point (l'écran peut respirer), puis ERGEBNIS
//  ERGEBNIS = { schreibt: false, geprueft, vollstaendig (false : `max` atteint ou une recherche interrompue), nichtGelesen,
//    punkte: [{ art: "person"|"fahrzeug"|"haus", id, schichten, minutenBetroffen, minutenVerloren, minutenBedingt, einzelpunkt, knapp,
//               baustellen: [nom], engagementIds, funktionen, grund, text }],     les fragiles seulement, la perte la plus lourde d'abord
//    baustellen: [{ baustelle, punkte, minuten }],                                 pour la carte
//    satz }
//  `knapp` : rien n'est perdu, mais tout ce qui sauve est encore à confirmer. Aucun nom, aucun id dans les textes.
// ============================================================
import { besteKombination } from "./kombination.js";
import { liste, txt, netto, verlustBei } from "./weltStoerung.js";
import { istSegment, ueberlappt, stundenText } from "../../../../v2/kern/zeit.js";

const cmp = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
const WORT = { person: "Fällt diese Person aus", fahrzeug: "Fällt dieses Fahrzeug aus", haus: "Fällt diese Unterkunft weg" };

export function* schwachstellenLauf(welt = {}, opt = {}) {
  const { jetzt, bis, max = 400, ...rest } = opt;
  if (!Number.isInteger(jetzt) || !Number.isInteger(bis) || bis <= jetzt) throw new TypeError("schwachstellen: `jetzt` und `bis` fehlen (Minuten)");
  const f = { von: jetzt, bis }, E = liste(welt.engagements).filter((e) => e && istSegment(e.segment) && e.segment.bis > jetzt && ueberlappt(e.segment, f));
  const da = new Set(E.map((e) => e.engagementId)), zut = liste(welt.personal && welt.personal.zuteilungen).filter((z) => z && da.has(z.engagementId));
  const P = { ...rest, jetzt, nebenwirkungen: false };
  // ce qui ne tient déjà pas, avant toute panne
  const heute = E.length ? besteKombination(welt, {}, { ...P, umfang: E.map((e) => e.engagementId), nurBetroffen: true }) : null;
  const schonOffen = new Set(heute ? heute.betroffen.map((b) => b.engagementId) : []);
  const team = new Set(zut.map((z) => z.ressourceId));
  // la règle de la maison, à la minute : une Schicht qui tourne déjà finit normalement (les heures faites ne se perdent pas) ;
  // la panne supposée maintenant vaut pour les Schichten qui n'ont pas commencé
  const segVon = new Map(E.map((e) => [e.engagementId, e.segment]));
  const abP = (id) => Math.min(bis - 1, Math.max(jetzt, ...zut.filter((z) => z.ressourceId === id && segVon.get(z.engagementId).von < jetzt).map((z) => segVon.get(z.engagementId).bis)));
  const halterVon = (id) => new Set(liste(welt.fahrzeug && welt.fahrzeug.belegt).filter((z) => z && z.ressourceId === id && z.personId && istSegment(z.segment) && z.segment.von <= jetzt && z.segment.bis > jetzt).map((z) => z.personId));
  const abF = (id) => { const h = halterVon(id); return Math.min(bis - 1, Math.max(jetzt, ...E.filter((e) => e.fahrzeug && e.segment.von < jetzt && zut.some((z) => z.engagementId === e.engagementId && h.has(z.ressourceId))).map((e) => e.segment.bis))); };
  const proben = [
    ...[...team].sort(cmp).map((id) => ({ art: "person", id, stoerung: { ohnePersonen: [{ id, von: abP(id), bis }] } })),
    ...[...new Set(liste(welt.fahrzeug && welt.fahrzeug.belegt).filter((z) => z && z.personId && team.has(z.personId) && istSegment(z.segment) && ueberlappt(z.segment, f)).map((z) => z.ressourceId))].sort(cmp).map((id) => ({ art: "fahrzeug", id, stoerung: { ohneFahrzeuge: [{ id, von: abF(id), bis }] } })),
    ...liste(welt.betten && welt.betten.unterkuenfte).filter((u) => u && liste(u.belegungen).some((b) => b && team.has(txt(b.maId)))).map((u) => u.id).sort(cmp).map((id) => ({ art: "haus", id, stoerung: { ohneHaeuser: [id] } })),
  ];
  const punkte = [], jeOrt = [], nichtGelesen = new Set(); let vollstaendig = proben.length <= max, fertig = 0;
  const von = Math.min(max, proben.length);
  for (const x of proben.slice(0, max)) {
    const K = besteKombination(welt, x.stoerung, { ...P, umfang: "betroffen", anzahl: 1, kurz: true });
    fertig += 1;
    if (!K.suche.vollstaendig) vollstaendig = false;
    for (const q of K.nichtGelesen) nichtGelesen.add(q);
    const neu = K.betroffen.filter((b) => da.has(b.engagementId) && !schonOffen.has(b.engagementId));
    if (neu.length) {
      const o = K.optionen[0], wahl = new Map(o ? o.wahl.map((w) => [w.engagementId, w]) : []);
      let verloren = 0, bedingt = 0; const weg = [], jeBau = new Map();
      for (const b of neu) {
        const w = wahl.get(b.engagementId), ok = w && w.zustand !== "nicht_moeglich";
        const v = ok ? verlustBei(w.segment, w.beginn - w.segment.von) * (b.minuten / netto(b.segment)) : x.art === "haus" ? 0 : b.minuten;
        verloren += v; if (v) { weg.push(b); const ort = txt(b.baustelle); if (ort) jeBau.set(ort, (jeBau.get(ort) || 0) + v); }
        if ((ok && w.zustand !== "bereit") || (!ok && x.art === "haus")) bedingt += b.minuten - v;   // une maison perdue : un lit à chercher, pas une Schicht perdue
      }
      const minutenBetroffen = neu.reduce((n, b) => n + b.minuten, 0), knapp = !verloren && bedingt === minutenBetroffen;
      if (verloren || knapp) {
        const g = (verloren ? weg : neu).map((b) => K.offen.find((y) => y.engagementId === b.engagementId)).filter(Boolean).flatMap((y) => y.gruende.map((z) => z.text));
        const n = verloren ? weg.length : neu.length, xs = verloren ? weg : neu;
        jeOrt.push(jeBau); punkte.push({ art: x.art, id: x.id, schichten: n, minutenBetroffen, minutenVerloren: verloren, minutenBedingt: bedingt, einzelpunkt: verloren > 0, knapp,
          baustellen: [...new Set(xs.map((b) => txt(b.baustelle)).filter(Boolean))].sort(cmp), engagementIds: xs.map((b) => b.engagementId), funktionen: [...new Set(xs.flatMap((b) => b.offen.map((y) => y.funktion)))].sort(cmp),
          grund: g[0] || null, text: `${WORT[x.art]}, ${verloren ? `gehen ${stundenText(verloren)} in ${n} ${n === 1 ? "Schicht" : "Schichten"} verloren` : `${n === 1 ? "ist 1 Schicht" : `sind ${n} Schichten`} nur mit offener Bestätigung zu halten`}.` });
      }
    }
    yield { fertig, von, punkte };
  }
  // chaque chantier : ses heures à lui (la pire panne), pas la perte entière d'une personne qui manque aussi ailleurs
  const ortVon = new Map(punkte.map((p, i) => [p, jeOrt[i]]));
  punkte.sort((a, b) => b.minutenVerloren - a.minutenVerloren || b.minutenBedingt - a.minutenBedingt || cmp(a.art, b.art) || cmp(a.id, b.id));
  const je = new Map();
  for (const p of punkte) if (p.einzelpunkt) for (const b of p.baustellen) { const y = je.get(b) || { baustelle: b, punkte: 0, minuten: 0 }; y.punkte += 1; y.minuten = Math.max(y.minuten, ortVon.get(p).get(b) || 0); je.set(b, y); }
  const einzel = punkte.filter((p) => p.einzelpunkt).length;
  return { schreibt: false, geprueft: fertig, vollstaendig, nichtGelesen: [...nichtGelesen].sort(), punkte, baustellen: [...je.values()].sort((a, b) => b.minuten - a.minuten || cmp(a.baustelle, b.baustelle)),
    satz: !fertig ? "Niemand ist in diesem Zeitraum eingeteilt: nichts zu prüfen." : einzel ? `${einzel} von ${fertig} geprüften Ausfällen kosten Stunden, auch mit dem besten Ersatz.` : `Keiner der ${fertig} geprüften Ausfälle kostet Stunden: für jeden gibt es eine Lösung.` };
}
export function schwachstellen(welt, opt) { const l = schwachstellenLauf(welt, opt); let r = l.next(); while (!r.done) r = l.next(); return r.value; }
