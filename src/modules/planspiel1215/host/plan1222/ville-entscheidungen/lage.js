// ============================================================
//  PLANSPIEL 1222 · K10 — « DIE LAGE WIEDERHERSTELLEN » (concept V2 1.2, 7.3 à 7.6, 7.9).
//  Entrée : une personne du plan tombe, pour un Einsatz ou pour le reste de la semaine lue.
//  Sortie : des options encore utiles, chacune avec son degré de certitude, son dernier instant et ce que l'attente coûte.
//  Chaque option est la semaine ENTIÈRE recalculée (v2/szenario/gesamt.js#gesamtPruefen) sur une copie : une personne reprise
//  ailleurs n'est jamais comptée deux fois. PUR ; rien n'est écrit, personne n'est prévenu.
// ============================================================
import { gesamtPruefen, variante } from "../../../../v2/szenario/gesamt.js";
import { letzterMoment, uhrText } from "../../../../v2/resilienz/letzterMoment.js";
import { funktionText, mitJahr } from "../../../../v2/ansicht/szenarienEcht/modell.js";
import { grundText } from "../../../../v2/personal/motor.js";
import { schichtSegment, berlinTeile, plusTage, tagVon } from "../../../../v2/kern/index.js";
import { DOMAENE_NAME } from "../../../../v2/anschluss/gesamtEcht.js";
import { nameVon, std } from "./dienst.js";
import { stufeVon, gewissheit } from "./gewissheit.js";
import { tagText } from "./auftrag.js";

const liste = (x) => (Array.isArray(x) ? x : []);
const domaeneText = (d) => ({ projekt: "Angaben zum Projekt", inventar: "Gerät", anfahrt: "Anfahrt", ...DOMAENE_NAME }[d] || "Eine weitere Pflicht");
const RANG = { bereit: 0, zu_bestaetigen: 1, nicht_moeglich: 2 };
export const MAX_ANDERE = 2, MAX_TAGE_SPAETER = 3;

/** Les Einsätze où la personne tombe : celui choisi, ou tous ceux qu'elle tient encore dans la semaine lue. */
export function betroffen(m, { einsatz, person, rest }, jetzt = 0) {
  const Z = m.zeilen.filter((z) => (rest || z.id === einsatz) && z.posten.some((p) => p.fest && p.id === person)).sort((a, b) => a.von - b.von), kommt = Z.filter((z) => z.von > jetzt);
  return rest && kommt.length ? kommt : Z;   // reste de la semaine : un service déjà commencé n'empêche pas de sauver les suivants
}
/** Le véhicule de la personne tombée passe à son équipe pour ces services ; le reste du temps il reste chez elle. */
function wagenFrei(belegt, person, Z) {
  return liste(belegt).flatMap((b) => { const T = b && b.personId === person ? Z.filter((z) => z.segment.von < b.segment.bis && b.segment.von < z.segment.bis) : []; if (!T.length) return [b];
    const out = []; let von = b.segment.von; for (const z of T) { if (z.segment.von > von) out.push({ ...b, segment: { ...b.segment, von, bis: z.segment.von } }); out.push({ ressourceId: b.ressourceId, engagementId: z.id, segment: { ...z.segment } }); von = Math.max(von, z.segment.bis); }
    if (von < b.segment.bis) out.push({ ...b, segment: { ...b.segment, von, bis: b.segment.bis } }); return out; });
}
export const hatWagen = (welt, person, Z) => !!(welt.fahrzeug && liste(welt.fahrzeug.belegt).some((b) => b && b.personId === person && Z.some((z) => z.segment.von < b.segment.bis && b.segment.von < z.segment.bis)) && liste(welt.engagements).some((e) => e.fahrzeug && Z.some((z) => z.id === e.engagementId)));
/** La semaine sans cette personne sur ces services : absente (jamais un motif), ses postes redeviennent ouverts. */
export function mitAusfall(welt, person, Z) {
  const ids = new Set(Z.map((z) => z.id));
  return variante(welt, { aendern: (w) => {
    w.personal.ressourcen = liste(w.personal.ressourcen).map((r) => (r.id === person ? { ...r, eigenschaften: { ...r.eigenschaften, sperren: [...liste(r.eigenschaften && r.eigenschaften.sperren), ...Z.map((z) => ({ ...z.segment }))] } } : r));
    w.personal.zuteilungen = liste(w.personal.zuteilungen).filter((z) => !(z.ressourceId === person && ids.has(z.engagementId)));
    if (w.fahrzeug) w.fahrzeug.belegt = wagenFrei(w.fahrzeug.belegt, person, Z);
    for (const e of w.engagements) if (ids.has(e.engagementId) && e.fahrzeug && e.fahrzeug.fahrer) { const F = e.fahrzeug.fahrer.filter((f) => f.personId !== person); if (F.some((f) => f.fuehrerschein === "gueltig")) e.fahrzeug.fahrer = F; else delete e.fahrzeug.fahrer; }   // le permis du remplaçant n'est pas lu : à confirmer, jamais supposé
  } });
}
const jeVon = (r, id) => r.jeEngagement.find((x) => x.engagementId === id);

/** Lit une semaine recalculée : état des Einsätze visés, équipe, et les autres Einsätze qui en souffrent. */
function lesen(h, basis, r, Z, orte, { neu = null } = {}) {
  const X = Z.map((z) => jeVon(r, z.id)).filter(Boolean), P = X.map((x) => x.domaene.personal), eigene = new Set(Z.map((z) => z.id));
  const zustand = X.reduce((a, x) => (RANG[x.zustand] > RANG[a] ? x.zustand : a), "bereit");
  const posten = X.flatMap((x, i) => P[i].detail.teams.flatMap((t) => t.posten).map((p) => { const k = p.ressourceId ? liste(p.kandidaten).find((y) => y.ressourceId === p.ressourceId) : null;
    return { einsatz: x.engagementId, wann: mitJahr(x.segment), funktion: funktionText(p.funktion), code: p.funktion, id: p.ressourceId || null, wer: !p.ressourceId ? null : p.ressourceId === neu ? "Verstärkung von außen" : nameVon(h.w, p.ressourceId), sicher: !!p.sicher,
      vorbehalt: k && !p.sicher && p.ressourceId !== neu ? [...new Set(liste(k.gruende))].filter((g) => g !== "IN_LOESUNG_ANDERSWO").map((g) => grundText(g, funktionText(p.funktion))).join(", ") : "" }; }));
  const vorher = new Map(basis.jeEngagement.map((x) => [x.engagementId, x.zustand]));
  const andere = [...new Set(r.jeEngagement.filter((x) => !eigene.has(x.engagementId) && RANG[x.zustand] > RANG[vorher.get(x.engagementId) || "nicht_moeglich"]).map((x) => orte.get(x.engagementId) || "ein anderer Einsatz"))];
  const ungelesen = [...new Set(P.flatMap((v) => Object.keys(v.quellen || {}).filter((q) => v.quellen[q] !== "gelesen")))].sort();
  const leer = P.some((v) => v.detail.teams.some((t) => t.posten.some((p) => !p.ressourceId && !p.kandidaten.some((k) => k.zulaessig))));
  const stufe = stufeVon({ zustand: zustand === "bereit" && andere.length ? "zu_bestaetigen" : zustand, codes: P.flatMap((v) => v.gruende.map((g) => g.code)), ungelesen, vollstaendig: r.personal.suche.vollstaendig, belegt: leer, andere: X.some((x) => x.blockiert.some((d) => d !== "personal")) });
  const sperre = [...new Set(X.flatMap((x) => x.blockiert.filter((d) => d !== "personal")))].map((d) => domaeneText(d)), pruefen = [...new Set(X.flatMap((x) => x.offen.filter((d) => d !== "personal")))].map((d) => domaeneText(d));   // ce qui bloque et n'est pas une personne
  return { zustand, posten, andere, ungelesen, stufe, sperre, pruefen, gehalten: X.filter((x) => x.zustand !== "nicht_moeglich").length, minuten: X.filter((x) => x.zustand !== "nicht_moeglich").reduce((n, x) => n + x.minuten.gefordert, 0) };
}

/**
 * Les options d'une perte, à calculer une par une : { ok, titel, …, rechnen: [() => option|null] }.
 * @param o.welt la semaine sans les personnes sans titre (auftrag.js#weltMitNachweis) ; o.basis : gesamtPruefen(welt)
 */
export function lageVorbereiten(h, m, eingabe, { welt, basis }) {
  const Z = betroffen(m, eingabe, h.jetzt); if (!Z.length) return { ok: false, grund: "Diese Person steht hier nicht mehr im Plan." };
  const wer = nameVon(h.w, eingabe.person), wagen = hatWagen(welt, eingabe.person, Z), ohne = mitAusfall(welt, eingabe.person, Z), orte = new Map(m.zeilen.map((z) => [z.id, `${z.baustelle}, ${z.wann}`]));
  const luecken = Z.flatMap((z) => z.posten.filter((p) => p.fest && p.id === eingabe.person).map((p) => ({ z, p }))), erste = Z[0];
  const lm = letzterMoment({ beginn: erste.von, jetzt: h.jetzt }), bis = lm.zustand === "nicht_moeglich" ? "Der Dienst hat schon begonnen." : `Nützlich bis ${uhrText(erste.von)}, noch ${std(lm.margeMin)}. Die Anfahrt ist nicht eingerechnet.`;
  const alle = Z.reduce((n, z) => n + z.minuten, 0), teamText = Z.length === 1 ? `das ganze Team mit ${std(alle)}` : `${Z.length} ganze Teams mit zusammen ${std(alle)}`;
  const option = (art, titel, L, B = [], extra = {}) => { const offen = L.posten.filter((p) => !p.wer), zusagen = L.posten.filter((p) => p.wer && !p.sicher && p.vorbehalt).map((p) => `${p.wer} (${p.funktion}): ${p.vorbehalt}`);
    const bedingungen = [...B, ...(wagen ? [`Fahrzeug von ${wer} an das Team übergeben, Führerschein der neuen Person prüfen`] : []), ...new Set(zusagen), ...L.pruefen.filter((d) => !wagen || d !== DOMAENE_NAME.fahrzeug).map((d) => `${d}: noch zu bestätigen`), ...L.andere.map((a) => `Vorher klären, sonst leidet: ${a}`)], stufe = L.stufe === "bereit" && (B.length || wagen) ? "bedingt" : L.stufe;
    return { art, titel, zustand: L.zustand, stufe, bedingungen, andere: L.andere, posten: L.posten, gehalten: L.gehalten, von: Z.length, gehaltenText: L.sperre.length && !offen.length ? `Personen komplett, aber es fehlt: ${L.sperre.join(", ")}` : `${std(L.minuten)} von ${std(alle)} gehalten`, bis,
      gewissheit: gewissheit(stufe, { wann: erste.wann, gelesen: h.gelesen, ungelesen: L.ungelesen, bedingungen: bedingungen.length ? ["alle Punkte unten"] : [], mangel: offen.length || L.sperre.length ? `Es fehlt: ${[...new Set([...offen.map((p) => `${p.funktion} (${p.wann})`), ...L.sperre])].join(", ")}.` : "" }), ...extra }; };
  let gemeinsam = null;
  const schonDa = new Set();
  const rechnen = [() => { gemeinsam = lesen(h, basis, gesamtPruefen(ohne), Z, orte);
    const E = luecken.map(({ z, p }) => gemeinsam.posten.find((x) => x.einsatz === z.id && x.code === p.code && x.wer && !z.posten.some((q) => q.fest && q.id === x.id))).filter(Boolean), namen = [...new Set(E.map((x) => x.wer))]; E.forEach((x) => schonDa.add(x.id));
    return option("ersatz", namen.length ? `Ersatz einteilen: ${namen.join(", ")}` : "Ersatz einteilen", gemeinsam); }];
  if (luecken.length === 1) {
    const { z, p } = luecken[0], versuch = (id, w) => gesamtPruefen(variante(w, { aendern: (x) => { x.personal.zuteilungen = [...liste(x.personal.zuteilungen), { ressourceId: id, engagementId: z.id, segment: { ...z.segment }, rolle: p.code }]; } }));
    for (let i = 0; i < MAX_ANDERE; i++) rechnen.push(() => { const id = liste(p.freiIds).find((x) => !schonDa.has(x) && x !== eingabe.person); if (!id) return null; schonDa.add(id);
      return option("anderer", `Anderer Ersatz: ${nameVon(h.w, id)}`, lesen(h, basis, versuch(id, ohne), Z, orte)); });
    rechnen.push(() => { const neu = "k10-verstaerkung", w = variante(ohne, { plusRessourcen: [{ id: neu, typ: "person", eigenschaften: { fiktiv: true, funktionen: { [p.code]: { gueltig: [{ ...z.segment }] } }, sperren: [], nein: [], unsicher: [] } }] });
      return option("verstaerkung", "Verstärkung von außen holen", lesen(h, basis, versuch(neu, w), Z, orte, { neu }), [`Eine Person mit gültigem Nachweis für ${p.funktion} finden. Ob ein Partner frei ist, ist nicht gelesen`]); });
    rechnen.push(() => { const a = berlinTeile(z.segment.von), b = berlinTeile(z.segment.bis);
      for (let n = 1; n <= MAX_TAGE_SPAETER; n++) { const tag = plusTage(tagVon(z.segment.von), n); if (tag > h.w.bis) break;
        const seg = schichtSegment(tag, a.uhr, b.uhr), w = variante(ohne, { aendern: (x) => { x.engagements = x.engagements.map((e) => { if (e.engagementId !== z.id) return e; const neu = { ...e, segment: seg }; delete neu.bett; return neu; }); x.personal.zuteilungen = x.personal.zuteilungen.filter((y) => y.engagementId !== z.id);
          for (const r of x.personal.ressourcen) if (r.id === eingabe.person) r.eigenschaften.sperren.push({ ...seg }); } });   // son retour n'est pas connu : elle ne compte pas non plus ce jour-là
        const L = lesen(h, basis, gesamtPruefen(w), Z, orte); if (L.zustand === "nicht_moeglich" || L.andere.length) continue;
        return option("termin", `Termin verschieben auf ${tagText(tag)}`, L, ["Der Kunde muss dem neuen Termin zustimmen", "Unterkunft und Sperrzeiten für den neuen Tag prüfen"]); }
      return null; });
  }
  const vorher = lesen(h, basis, basis, Z, orte).sperre;
  return { ok: true, wer, vorher: vorher.length ? `Schon ohne diesen Ausfall fehlt hier: ${vorher.join(", ")}. Ein Ersatz allein reicht deshalb nicht.` : "", titel: `${wer} fällt aus`, einsaetze: Z.map((z) => `${z.baustelle}, ${z.wann}`), funktionen: [...new Set(luecken.map(({ p }) => p.funktion))], bis, abgelaufen: lm.zustand === "nicht_moeglich",
    warten: `Wenn du nichts tust, steht ab ${uhrText(erste.von)} ${teamText} still: ohne ${[...new Set(luecken.map(({ p }) => p.funktion))].join(", ")} darf niemand aus dem Team anfangen.`.replace(/, steht (.*) Teams/, ", stehen $1 Teams"), rechnen };
}
/** Du plus sûr au moins sûr ; à certitude égale, d'abord ce qui ne touche aucun autre Einsatz. */
export const ordnen = (O) => { const S = ["bereit", "bedingt", "quellen", "abgebrochen", "unvereinbar"]; return O.map((o, i) => [o, i]).sort(([a, i], [b, j]) => S.indexOf(a.stufe) - S.indexOf(b.stufe) || a.andere.length - b.andere.length || a.bedingungen.length - b.bedingungen.length || i - j).map(([o]) => o); };
