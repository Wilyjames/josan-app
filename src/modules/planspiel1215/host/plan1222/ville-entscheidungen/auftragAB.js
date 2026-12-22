// ============================================================
//  PLANSPIEL 1222 · K10 — LA MÊME COMMANDE DANS LES DEUX SENS (audit du Chef 22.12, AU-6.20 ; concept V2 7.7).
//  A garde l'équipe nommée et cherche les dates ; B garde la date et cherche l'équipe, les moyens et les renforts.
//  Une impossibilité rend la PREMIÈRE contrainte bloquante et la plus petite modification qui la lève, recalculée avec toute
//  la semaine (v2/szenario/gesamt.js) sur une copie. PUR ; rien n'est réservé.
// ============================================================
import { gesamtPruefen, variante } from "../../../../v2/szenario/gesamt.js";
import { schichtSegment, plusTage } from "../../../../v2/kern/index.js";
import { funktionText } from "../../../../v2/ansicht/szenarienEcht/modell.js";
import { grundText, RUHE_STANDARD } from "../../../../v2/personal/motor.js";
import { nameVon } from "./dienst.js";
import { startPruefen, tagText } from "./auftrag.js";

const liste = (x) => (Array.isArray(x) ? x : []);
const RANG = { bereit: 0, zu_bestaetigen: 1, nicht_moeglich: 2 };
const NEU = "k10-neu-";
/** Statut du lot, nature et priorité : les mêmes valeurs que la saisie du projet (c2/ps-konzept-daten-1222) ; vide = nicht hinterlegt. */
export const ARTEN = Object.freeze({ fest: "fest bestellt", rahmen: "Abruf aus Rahmenvertrag", angefragt: "nur angefragt", hypothese: "nur eine Annahme" });
export const LOS = Object.freeze({ offen: "offen", in_arbeit: "in Arbeit", geliefert: "geliefert", geprueft: "geprüft" });
export const PRIORITAETEN = Object.freeze({ 1: "1, zuerst", 2: "2", 3: "3, wenn Platz ist" });

/** Ce que la nature, la priorité et le statut changent : { punkte[], zuerst: "A"|"B", warum }. */
export function rahmenVon({ art = null, prio = null, los = null }) {
  const P = [];
  if (!art) P.push("Art des Auftrags ist nicht hinterlegt: kläre, ob er fest bestellt oder nur angefragt ist");
  else P.push({ fest: "Fest bestellt: eine Verschiebung braucht das Ja des Kunden", rahmen: "Abruf aus einem Rahmenvertrag: prüfe Termin und Menge im Vertrag", angefragt: "Nur angefragt: anbieten, aber noch niemanden einteilen", hypothese: "Nur eine Annahme: durchspielen, dem Kunden nichts zusagen" }[art]);
  P.push(prio ? `Vertragspriorität ${prio}: schon versprochene Einsätze werden dafür trotzdem nicht geopfert` : "Vertragspriorität ist nicht hinterlegt");
  if (!los) P.push("Stand des Loses ist nicht hinterlegt"); else if (los === "geliefert" || los === "geprueft") P.push(`Das Los ist schon ${LOS[los]}: kläre, ob das ein neuer Auftrag oder Nacharbeit ist`); else P.push(`Das Los ist ${LOS[los]}`);
  const b = art === "fest" || String(prio) === "1";
  return { punkte: P, zuerst: b ? "B" : "A", warum: art === "fest" ? "der Termin ist fest bestellt" : b ? "der Auftrag hat Priorität 1" : art ? "der Termin ist noch nicht bindend" : "die Art des Auftrags ist offen" };
}

/** Les personnes qui peuvent tenir chaque fonction, d'abord celles qui la tiennent le plus souvent au plan : { code: [{ id, wer, mal }] }. */
export function teamKandidaten(h, welt, posten) {
  const mal = new Map(); for (const z of liste(welt.personal.zuteilungen)) { const k = `${z.rolle}|${z.ressourceId}`; mal.set(k, (mal.get(k) || 0) + 1); }
  return Object.fromEntries(Object.entries(posten).filter(([, n]) => n > 0).map(([code]) => [code, liste(welt.personal.ressourcen).filter((r) => { const F = r.eigenschaften && r.eigenschaften.funktionen, q = F && F[code]; return mal.has(`${code}|${r.id}`) || (q && (liste(q.gueltig).length || liste(q.offen).length)); })
    .map((r) => ({ id: r.id, wer: nameVon(h.w, r.id), mal: mal.get(`${code}|${r.id}`) || 0 })).sort((a, b) => b.mal - a.mal || (a.wer < b.wer ? -1 : 1))]));
}
/** L'équipe de départ : par fonction les plus habitués, chaque personne une seule fois (la fonction la plus rare choisit d'abord). */
export function teamStart(K, posten) {
  const weg = new Set(), T = {}; for (const code of Object.keys(K).sort((a, b) => K[a].length - posten[a] - (K[b].length - posten[b]) || (a < b ? -1 : 1))) { T[code] = K[code].filter((p) => !weg.has(p.id)).slice(0, posten[code]).map((p) => p.id); T[code].forEach((id) => weg.add(id)); }
  return T;
}
export const teamVoll = (team, posten) => Object.entries(posten).every(([c, n]) => liste(team[c]).length === n) && new Set(Object.values(team).flat()).size === Object.values(team).flat().length;

const einsaetze = (welt, E, iso) => { const [von, bis] = E.uhr.split("-"); return Array.from({ length: E.tage }, (_, i) => ({ engagementId: `${NEU}${iso}#${i + 1}`, baustelle: "Neuer Auftrag", segment: schichtSegment(plusTage(iso, i), von, bis), geschuetzt: false,
  posten: Object.entries(E.posten).filter(([, n]) => n > 0).map(([funktion, anzahl]) => ({ funktion, anzahl, pflicht: true })), ...(E.fahrzeug && welt.fahrzeug ? { fahrzeug: {} } : {}) })); };

/** Ce qui tient déjà cette personne au plan à ce moment (repos compris) : un service promis n'est jamais rouvert pour la commande. */
function gebunden(h, welt, id, seg) {
  const z = liste(welt.personal.zuteilungen).filter((x) => x.ressourceId === id && x.segment && x.segment.von - RUHE_STANDARD < seg.bis && seg.von - RUHE_STANDARD < x.segment.bis).sort((a, b) => a.segment.von - b.segment.von)[0]; if (!z) return null;
  const v = liste(h.verdikte).find((x) => x.engagementId === z.engagementId), wo = v && v.baustelle ? ` (${v.baustelle})` : "";   // un lieu hors des droits n'est pas nommé
  return z.segment.von < seg.bis && seg.von < z.segment.bis ? `arbeitet da schon für einen versprochenen Einsatz${wo}` : `hätte weniger als 11 Std. Ruhe zu einem versprochenen Einsatz${wo}`;
}
/** A, un départ : cette équipe exacte peut-elle ? Sinon la première personne ou le premier moyen qui bloque, et l'échange qui suffirait. */
export function teamAnTag(h, welt, basis, E, team, iso) {
  const neue = einsaetze(welt, E, iso), ids = new Set(neue.map((e) => e.engagementId));
  const r = gesamtPruefen(variante(welt, { plusEngagements: neue, aendern: (w) => { w.personal.zuteilungen = [...liste(w.personal.zuteilungen), ...neue.flatMap((e) => Object.entries(team).flatMap(([rolle, L]) => L.filter((id) => !gebunden(h, welt, id, e.segment)).map((ressourceId) => ({ ressourceId, engagementId: e.engagementId, segment: { ...e.segment }, rolle }))))]; } }));
  const X = r.jeEngagement.filter((x) => ids.has(x.engagementId)), sperren = [], zusagen = new Set(), tausch = new Map();
  X.forEach((x, i) => { const tag = tagText(plusTage(iso, i)), P = x.domaene.personal.detail.teams.flatMap((t) => t.posten);
    for (const [code, L] of Object.entries(team)) { const da = P.filter((p) => p.funktion === code), fest = new Set(da.filter((p) => p.fest).map((p) => p.ressourceId)), frei = da.filter((p) => !p.fest);
      for (const id of L) { const k = liste(da[0] && da[0].kandidaten).find((y) => y.ressourceId === id), wer = nameVon(h.w, id), g = [...new Set(liste(k && k.gruende))].filter((c) => c !== "IN_LOESUNG_ANDERSWO").map((c) => grundText(c, funktionText(code))).join(", ");
        if (fest.has(id)) { if (k && !k.sicher && g) zusagen.add(`${wer} (${funktionText(code)}): ${g}`); continue; }
        const ersatz = frei.shift(); sperren.push({ tag, wer, text: `${wer} (${funktionText(code)}) am ${tag}: ${gebunden(h, welt, id, x.segment) || (k && !k.zulaessig && g ? g : "ist an diesem Tag nicht frei")}` });
        if (!tausch.has(id)) tausch.set(id, { wer, durch: new Set() }); tausch.get(id).durch.add(ersatz && ersatz.ressourceId ? nameVon(h.w, ersatz.ressourceId) : ""); } }
    if (x.domaene.fahrzeug && x.domaene.fahrzeug.zustand === "nicht_moeglich") sperren.push({ tag, text: `Fahrzeug mit Fahrer am ${tag}: keines frei` }); });
  const vorher = new Map(basis.jeEngagement.map((x) => [x.engagementId, x.zustand])), leidet = r.jeEngagement.filter((x) => !ids.has(x.engagementId) && RANG[x.zustand] > RANG[vorher.get(x.engagementId)]).length;
  const T = [...tausch.values()], moeglich = T.every((t) => ![...t.durch].includes(""));
  return { iso, tag: tagText(iso), geht: !sperren.length && !leidet && X.every((x) => x.zustand !== "nicht_moeglich"), bereit: X.every((x) => x.zustand === "bereit"), sperre: sperren[0] ? sperren[0].text : leidet ? `${leidet} ${leidet === 1 ? "schon versprochener Einsatz würde" : "schon versprochene Einsätze würden"} leiden` : "", zusagen: [...zusagen],
    tausch: T.length && moeglich && X.every((x) => x.zustand !== "nicht_moeglich") && !leidet ? T.map((t) => `${t.wer} durch ${[...t.durch].join(" und ")} ersetzen`) : null };
}
/** A, la conclusion : les dates possibles, la plus proche du souhait, sinon le plus petit échange trouvé. */
export function antwortA(S, wunsch) {
  const fern = (x) => Math.abs((Date.parse(x.iso) - Date.parse(wunsch)) / 864e5), nah = (a, b) => fern(a) - fern(b) || (a.iso < b.iso ? -1 : 1);
  const gut = S.filter((x) => x.geht).sort(nah), am = S.find((x) => x.iso === wunsch) || null, erst = gut[0] || null, tausch = S.filter((x) => x.tausch).sort((a, b) => a.tausch.length - b.tausch.length || nah(a, b))[0] || null;
  const kleinste = erst ? (erst.iso === wunsch ? "Keine: dein Team kann am Wunschtermin." : `Beginn ${erst.tag} statt ${tagText(wunsch)}. Das Team bleibt gleich.`) : tausch ? `${tausch.tausch.join(", ")}, dann geht es am ${tausch.tag}.` : "Keine gefunden. In den gelesenen Wochen geht es mit diesem Team auch mit Tausch nicht.";
  return { art: !erst ? "nein" : erst.bereit ? "ja" : "bedingt", wort: !erst ? "Mit diesem Team kein Termin" : `${gut.length} von ${S.length} Tagen möglich`, erster: erst, termine: gut.map((x) => x.iso).sort().map(tagText), sperre: am && !am.geht ? am.sperre : !erst && S[0] ? S[0].sperre : "",
    kleinste, auchTausch: am && !am.geht && am.tausch && erst ? `Oder am Wunschtermin bleiben: ${am.tausch.join(", ")}.` : "", bedingungen: erst ? erst.zusagen : [], tage: S };
}

/** B : la date est tenue ; ce qui manque est ajouté un par un sur la copie jusqu'à ce que l'équipe entière tienne. */
export function antwortB(h, welt, basis, E, iso) {
  const x = startPruefen(h, welt, basis, E, iso), segs = einsaetze(welt, E, iso).map((e) => e.segment), mittel = []; let y = x, w = welt;
  const erste = x.team.flatMap((t) => t.posten.filter((p) => !p.wer).map((p) => `${p.funktion} am ${t.tag}: niemand mehr frei`))[0] || (x.autoFehlt.length ? `Fahrzeug mit Fahrer am ${x.autoFehlt[0]}: keines frei` : x.schlechter.length ? `Ein versprochener Einsatz würde leiden: ${x.schlechter[0]}` : "");
  for (let runde = 0; runde < 3 && (y.zustand === "nicht_moeglich" || y.schlechter.length); runde++) {
    const je = {}; for (const t of y.team) { const n = {}; for (const p of t.posten) if (!p.wer) n[p.code] = (n[p.code] || 0) + 1; for (const c of Object.keys(n)) je[c] = Math.max(je[c] || 0, n[c]); }
    const plus = Object.entries(je).flatMap(([code, n]) => Array.from({ length: n }, () => ({ code }))), auto = !plus.length && y.autoFehlt.length && !mittel.some((m) => m.art === "fahrzeug"); if (!plus.length && !auto) break;
    for (const p of plus) mittel.push({ art: "person", code: p.code, funktion: funktionText(p.code) }); if (auto) mittel.push({ art: "fahrzeug" });
    w = variante(w, { plusRessourcen: plus.map((p, i) => ({ id: `${NEU}p${runde}-${i}`, typ: "person", eigenschaften: { fiktiv: true, funktionen: { [p.code]: { gueltig: segs.map((s) => ({ ...s })) } }, sperren: [], nein: [], unsicher: [] } })),
      plusFahrzeuge: auto ? [{ id: `${NEU}f`, typ: "fahrzeug", verfuegbar: [{ ...segs[0], bis: segs[segs.length - 1].bis }], eigenschaften: { sitze: 9 } }] : [] });
    y = startPruefen(h, w, basis, E, iso);
  }
  const geht = y.zustand !== "nicht_moeglich" && !y.schlechter.length, n = {}; for (const m of mittel) if (m.art === "person") n[m.funktion] = (n[m.funktion] || 0) + 1;
  const mittelText = [...Object.entries(n).map(([f, z]) => `${z} × ${f} als Verstärkung`), ...(mittel.some((m) => m.art === "fahrzeug") ? ["1 Fahrzeug mit Fahrer mieten"] : [])];
  return { iso, tag: tagText(iso), art: !geht ? "nein" : mittel.length || y.zustand !== "bereit" ? "bedingt" : "ja", wort: !geht ? "Auch mit Verstärkung nicht möglich" : mittel.length ? "Nur mit zusätzlichen Mitteln" : y.zustand === "bereit" ? "Mit eigenen Leuten möglich" : "Mit eigenen Leuten, unter Bedingungen",
    sperre: erste, kleinste: !geht ? `${mittelText.length ? `${mittelText.join(", ")} reichen nicht. ` : ""}Hier hilft nur ein anderer Termin oder ein kleinerer Auftrag.` : mittel.length ? `${mittelText.join(", ")}. Damit ist die ganze Woche nachgerechnet.` : "Keine: es fehlt niemand.", mittel: mittelText,
    vollstaendig: y.stufe !== "abgebrochen" && x.stufe !== "abgebrochen", bedingungen: geht ? [...new Set(y.team.flatMap((t) => t.posten.filter((p) => p.wer && !p.sicher && !String(p.id).startsWith(NEU)).map((p) => `${p.wer} (${p.funktion}): ${p.vorbehalt || "Bestätigung fehlt"}`)))] : [],
    team: y.team.map((t) => ({ ...t, posten: t.posten.map((p) => ({ ...p, wer: String(p.id || "").startsWith(NEU) ? "Verstärkung von außen" : p.wer })) })) };
}
