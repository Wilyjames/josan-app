// ============================================================
//  24.12.2026 · T3 (SMART-ZWILLING-TIEF-1224) — DER ZWILLING PROBT MORGEN : chaque panne d'UN jour jouée d'avance, un plan B gardé.
//  PUR : ni réseau, ni horloge, ni écriture. AUCUN deuxième moteur : chaque panne est UN appel de `rechnen` (SIMKERN), le calcul de la
//  ville, de « Wer kann einspringen? » et de la ligne avant un geste. Le plan B EST `optionen[0]` de cet appel, avec ses `aktionen`.
//
//  Qui est joué : chaque personne inscrite ce jour-là, chaque véhicule qu'une de ces personnes tient, chaque maison où l'une d'elles dort
//  (les mêmes trois listes que « Wo es reißt », optimum/schwach.js). Personne n'est écarté par une estimation : tout est joué.
//
//  probeLauf(EIN, { tag, merk }) → générateur : { fertig, von } après chaque panne (l'appelant peut respirer), puis PROBE
//  probeRechnen(EIN, opt) → PROBE, d'un trait
//  PROBE = { vertrag, schreibt: false, gelesen, grund, heute, tag, jetzt, geprueft: { person, fahrzeug, haus },
//            plaene: [PLAN]   une ligne par panne jouée, la plus lourde d'abord,
//            zahl: { bereit, hand, teil, ohne, ruhig }, ohneRechnung: [{ key, art, grund }], nichtGelesen: [texte], satz }
//  PLAN  = { key « art:id », art, id, tag, ereignis (celui donné à `rechnen`), zustand, schichten, minutenVerlust, minutenRest,
//            bestaetigungOffen, option: { id, titel, satz, stunden, schritte, aktionen, handarbeit, warum } | null, ohneOption, abdruck }
//    zustand  « bereit » : le plan B rend toutes les heures que la panne ouvre et Wily sait l'exécuter · « hand » : il les rend, mais
//             tout est à faire à la main (un lit à chercher) · « teil » : une partie · « ohne » : rien ne sauve ·
//             « ruhig » : cette panne n'ouvre aucune heure ce jour-là, aucun plan n'est nécessaire.
//  planPruefen(EIN, plan) : AU MOMENT de la panne, le même appel avec les données de cette minute ; `gleich` dit si le plan de la nuit tient.
//  Aucun nom dans un texte ; les `aktionen` portent ce que la main exige (simkern/_vertrag.js).
// ============================================================
import { rechnen } from "../planspiel1215/host/plan1222/simkern/index.js";
import { wocheHolen } from "../planspiel1215/host/plan1222/optimum/zwillingModell.js";
import { berlinMinuten, plusTage, tagVon, ueberlappt, istSegment, istIsoTag, stundenText } from "../v2/kern/zeit.js";

export const PROBE_VERTRAG = 1;
const liste = (v) => (Array.isArray(v) ? v : []);
const txt = (v) => (v == null ? "" : String(v)).trim();
const cmp = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
const ART_FOLGE = ["person", "fahrzeug", "haus"];
const nichts = (grund, mehr = {}) => ({ vertrag: PROBE_VERTRAG, schreibt: false, gelesen: false, grund, heute: null, tag: null, jetzt: null,
  geprueft: { person: 0, fahrzeug: 0, haus: 0 }, plaene: [], zahl: { bereit: 0, hand: 0, teil: 0, ohne: 0, ruhig: 0 }, nichtGelesen: [], satz: "", ...mehr });

/** Le jour en mots : heute, morgen, sinon la date. */
export function tagWort(tag, heute) {
  if (tag === heute) return "heute";
  if (tag === plusTage(heute, 1)) return "morgen";
  const [, m, t] = String(tag).split("-");
  return `den ${t}.${m}.`;
}

/** L'événement donné au moteur pour une panne (les champs de simkern/_vertrag.js, FELDER). */
export function ereignisVon(art, id, tag, bis = tag) {
  if (art === "person") return { art: "ausfall", personId: id, von: tag, bis };
  if (art === "fahrzeug") return { art: "panne", fahrzeugId: id, von: tag, ...(bis ? { bis } : {}) };   // bis null : une panne dont personne ne connaît la fin
  return { art: "unterkunft_weg", hausId: id };
}

/** Les pannes à jouer pour `tag` : { gelesen, grund, proben: [{ art, id }] }. Seulement ce qui est encore à venir. */
export function probenVon(EIN, tag, merk = null) {
  const E = EIN || {};
  if (!istIsoTag(E.heute) || !istIsoTag(tag)) return { gelesen: false, grund: "Der Tag fehlt.", proben: [] };
  const w = wocheHolen({ ...E, heute: tag, jetzt: Number.isInteger(E.jetzt) ? E.jetzt : berlinMinuten(E.heute, "00:00") }, merk);
  if (!w.gelesen) return { gelesen: false, grund: w.grund, proben: [] };
  const fenster = { von: berlinMinuten(tag, "00:00"), bis: berlinMinuten(plusTage(tag, 1), "00:00") };
  const E1 = liste(w.welt.engagements).filter((e) => e && istSegment(e.segment) && e.segment.bis > w.jetzt && tagVon(e.segment.von) === tag);
  const da = new Set(E1.map((e) => e.engagementId));
  const team = new Set(liste(w.welt.personal && w.welt.personal.zuteilungen).filter((z) => z && da.has(z.engagementId)).map((z) => String(z.ressourceId)));
  const wagen = new Set(liste(w.welt.fahrzeug && w.welt.fahrzeug.belegt).filter((z) => z && z.personId && team.has(String(z.personId)) && istSegment(z.segment) && ueberlappt(z.segment, fenster)).map((z) => String(z.ressourceId)));
  const haeuser = liste(w.welt.betten && w.welt.betten.unterkuenfte).filter((u) => u && liste(u.belegungen).some((b) => b && team.has(txt(b.maId)))).map((u) => String(u.id));
  return { gelesen: true, grund: null, proben: [
    ...[...team].sort(cmp).map((id) => ({ art: "person", id })),
    ...[...wagen].sort(cmp).map((id) => ({ art: "fahrzeug", id })),
    ...[...new Set(haeuser)].sort(cmp).map((id) => ({ art: "haus", id })),
  ] };
}

/** L'empreinte d'un plan B : ce qui serait exécuté, dans l'ordre. Deux plans égaux ont la même. */
export function abdruckVon(option) {
  return option ? JSON.stringify(liste(option.aktionen).map((a) => [a.art, a.objekt, a.werte])) : "";
}

/** Qui ou quoi entre dans ce plan : les remplaçants (une personne tombée), les véhicules (un véhicule tombé) ; "" : rien que l'app sache inscrire. */
const wegVon = (art, o) => { const [a, k] = art === "person" ? ["plan.ersatz", "ersatzMaId"] : art === "fahrzeug" ? ["fahrzeug.zuordnen", "fahrzeugId"] : ["", ""];
  return [...new Set(liste(o && o.aktionen).filter((x) => x && x.art === a && x.werte && txt(x.werte[k])).map((x) => txt(x.werte[k])))].sort(cmp).join("+"); };
/** Les autres chemins, deux au plus : un autre nom que le premier, et aussi bien couvert que lui. → rangs dans r.optionen. */
export function andereWege(art, optionen) {
  const l = liste(optionen), da = new Set([wegVon(art, l[0])]), aus = []; if (da.has("")) return aus;
  for (let i = 1; i < l.length && aus.length < 2; i += 1) { const w = wegVon(art, l[i]); if (!w || da.has(w) || l[i].lage.minutenOffen > l[0].lage.minutenOffen) continue; da.add(w); aus.push({ nr: i, titel: l[i].titel, aktionen: l[i].aktionen }); }
  return aus;
}

/** UNE panne → son PLAN. Le seul calcul : `rechnen`. */
export function einePanne(EIN, { art, id }, tag, merk = null, bis = tag, anzahl = 1) {
  const ereignis = ereignisVon(art, id, tag, bis), key = `${art}:${id}`;
  const r = rechnen(EIN, [ereignis], { anzahl, ...(bis ? { bis } : {}), ...(merk ? { merk } : {}) });
  if (!r.gelesen || liste(r.abgelehnt).length) {
    return { plan: null, key, art, id, grund: r.gelesen ? txt(r.abgelehnt[0] && r.abgelehnt[0].grund) || "Dieser Ausfall lässt sich nicht rechnen." : r.grund, nichtGelesen: liste(r.nichtGelesen) };
  }
  // le prix a choisi : qui ne voit pas les montants calcule sans lui et trouve l'autre plan ; l'empreinte garde les deux (merken.js, planMarke)
  const rOhne = r.preisZaehlt ? rechnen({ ...EIN, preise: null }, [ereignis], { anzahl: 1, ...(bis ? { bis } : {}), ...(merk ? { merk } : {}) }) : null;
  const vorher = r.lage.vorher.minutenOffen, verlust = Math.max(0, r.lage.danach.minutenOffen - vorher), o = r.optionen[0] || null;
  const rest = o ? Math.max(0, o.lage.minutenOffen - vorher) : verlust;
  const zustand = !verlust ? "ruhig" : !o || rest >= verlust ? "ohne" : rest ? "teil" : liste(o.aktionen).length ? "bereit" : "hand";
  const option = o && zustand !== "ruhig" ? { id: o.id, titel: o.titel, satz: o.satz, stunden: o.stunden, schritte: o.schritte, aktionen: o.aktionen, handarbeit: o.handarbeit, warum: o.warum } : null;
  return { plan: { key, art, id, tag, ...(bis !== tag ? { bis } : {}), ereignis, zustand, schichten: liste(r.schichten).filter((s) => s.danach !== s.vorher).length, minutenVerlust: verlust, minutenRest: rest,
    bestaetigungOffen: !!o && o.minutenSicher < o.minutenGerettet, option, ohneOption: zustand === "ohne" || zustand === "teil" ? r.ohneOption || null : null, abdruck: abdruckVon(option), ...(rOhne && rOhne.optionen[0] && option ? { abdruckOhne: abdruckVon(rOhne.optionen[0]) } : {}), ...(option && anzahl > 1 ? { andere: andereWege(art, r.optionen) } : {}) },
  key, art, id, grund: null, nichtGelesen: liste(r.nichtGelesen), ergebnis: r };
}

const mz = (n, eins, viele) => (n === 1 ? eins : viele);
/** La ligne du matin. `zahl` : { bereit, teil, ohne, ruhig } ; `von` : combien de pannes ont été jouées. */
export function probeSatz({ zahl, von, tag, heute }) {
  const wann = tagWort(tag, heute), Wann = wann.charAt(0).toUpperCase() + wann.slice(1);
  if (!von) return `Für ${wann} ist niemand eingeplant. Nichts zu proben.`;
  const teile = [];
  if (zahl.bereit) teile.push(`Für ${wann} ${mz(zahl.bereit, "liegt 1 Ersatzplan", `liegen ${zahl.bereit} Ersatzpläne`)} bereit.`);
  if (zahl.hand) teile.push(`Für ${mz(zahl.hand, "1 Ausfall", `${zahl.hand} Ausfälle`)} steht der Weg fest, er ist von Hand zu gehen.`);
  if (zahl.teil) teile.push(`${mz(zahl.teil, "1 Ausfall hat", `${zahl.teil} Ausfälle haben`)} nur eine Teillösung.`);
  if (zahl.ohne) teile.push(`Für ${mz(zahl.ohne, "1 Ausfall", `${zahl.ohne} Ausfälle`)} gibt es noch keine Lösung.`);
  if (!teile.length) teile.push(`${Wann} öffnet kein einzelner Ausfall eine Schicht.`);
  return teile.join(" ");
}

const SCHWERE = { ohne: 0, teil: 1, hand: 2, bereit: 3, ruhig: 4 };
export function* probeLauf(EIN, { tag = null, merk = null } = {}) {
  const E = EIN || {};
  if (!istIsoTag(E.heute)) return nichts("Der heutige Tag fehlt.");
  const der = istIsoTag(tag) ? tag : plusTage(E.heute, 1);
  if (der < E.heute) return nichts("Dieser Tag ist vorbei.", { heute: E.heute, tag: der });
  const P = probenVon(E, der, merk);
  if (!P.gelesen) return nichts(P.grund, { heute: E.heute, tag: der });
  const plaene = [], nichtGelesen = new Set(), ohneRechnung = [], geprueft = { person: 0, fahrzeug: 0, haus: 0 };
  let fertig = 0;
  for (const x of P.proben) {
    const e = einePanne(E, x, der, merk);
    fertig += 1; geprueft[x.art] += 1;
    for (const q of e.nichtGelesen) nichtGelesen.add(q);
    if (e.plan) plaene.push(e.plan); else ohneRechnung.push({ key: e.key, art: e.art, grund: e.grund });
    yield { fertig, von: P.proben.length };
  }
  plaene.sort((a, b) => SCHWERE[a.zustand] - SCHWERE[b.zustand] || b.minutenVerlust - a.minutenVerlust || ART_FOLGE.indexOf(a.art) - ART_FOLGE.indexOf(b.art) || cmp(a.id, b.id));
  const zahl = { bereit: 0, hand: 0, teil: 0, ohne: 0, ruhig: 0 };
  for (const p of plaene) zahl[p.zustand] += 1;
  return { vertrag: PROBE_VERTRAG, schreibt: false, gelesen: true, grund: null, heute: E.heute, tag: der, jetzt: Number.isInteger(E.jetzt) ? E.jetzt : null,
    geprueft, plaene, ohneRechnung, zahl, nichtGelesen: [...nichtGelesen], satz: probeSatz({ zahl, von: P.proben.length, tag: der, heute: E.heute }) };
}

export function probeRechnen(EIN, opt = {}) {
  const lauf = probeLauf(EIN, opt);
  for (;;) { const s = lauf.next(); if (s.done) return s.value; }
}

/** Le plan gardé pour cette panne, ou null. */
export function planFuer(probe, { art, id }) {
  return (probe && liste(probe.plaene).find((p) => p.art === art && String(p.id) === String(id))) || null;
}

/**
 * AU MOMENT de la panne : le même calcul, avec l'entrée de cette minute. Rien n'est repris de la nuit sans être rejoué.
 * `plan` : { art, id, tag, bis?, zustand?, abdruck? }. Sans `abdruck` (l'appareil n'en garde qu'une empreinte courte), `vergleich` vaut « neu »
 * et l'appelant compare lui-même (planSatz).
 * → { gelesen, grund, plan (celui de maintenant), gleich, vergleich: "gleich" | "anders" | "neu", satz }
 */
export function planPruefen(EIN, plan, opt = {}) {
  const r = { ...planPruefenMitErgebnis(EIN, plan, opt) };
  delete r.ergebnis;
  return r;
}
/** La phrase d'un plan rejoué. `vergleich` : gleich (le plan de la nuit tient) · anders (il a changé) · neu (aucun plan gardé pour cette panne). */
export function planSatz(p, vergleich) {
  const kern = p.zustand === "ruhig" ? "Dieser Ausfall öffnet keine Schicht." : p.zustand === "ohne" ? `${stundenText(p.minutenVerlust)} werden offen, und es gibt noch keine Lösung.`
    : p.zustand === "teil" ? `${stundenText(p.minutenVerlust)} werden offen. Der Ersatzplan rettet einen Teil, ${stundenText(p.minutenRest)} bleiben offen.`
      : p.zustand === "hand" ? `${stundenText(p.minutenVerlust)} werden offen. Der Weg steht fest, er ist von Hand zu gehen.`
        : `${stundenText(p.minutenVerlust)} werden offen. Der Ersatzplan deckt alles${p.bestaetigungOffen ? ", eine Bestätigung steht noch aus" : ""}.`;
  const vorn = vergleich === "gleich" ? "Der Ersatzplan von heute Nacht ist gerade neu geprüft und hält." : vergleich === "anders" ? "Seit heute Nacht hat sich etwas geändert, der Ersatzplan ist neu gerechnet." : "Gerade mit dem Stand dieser Minute gerechnet.";
  return `${vorn} ${kern}`;
}
/** … avec l'ERGEBNIS entier de `rechnen` (`ergebnis`) : ce que la feuille « Übernehmen » lit pour bâtir son geste. */
export function planPruefenMitErgebnis(EIN, plan, { merk = null, anzahl = 1 } = {}) {
  if (!plan || !plan.art) return { gelesen: false, grund: "Kein Plan zum Prüfen.", plan: null, gleich: false, vergleich: "neu", satz: "", ergebnis: null };
  const e = einePanne(EIN, { art: plan.art, id: plan.id }, plan.tag, merk, plan.bis === null ? null : plan.bis || plan.tag, anzahl);
  if (!e.plan) return { gelesen: false, grund: e.grund, plan: null, gleich: false, vergleich: "neu", satz: "", ergebnis: null };
  const p = e.plan, vergleich = plan.abdruck === undefined ? "neu" : p.zustand === plan.zustand && p.abdruck === plan.abdruck ? "gleich" : "anders";
  return { gelesen: true, grund: null, plan: p, gleich: vergleich === "gleich", vergleich, ergebnis: e.ergebnis, satz: planSatz(p, vergleich) };
}
