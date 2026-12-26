// ============================================================
//  PLANSPIEL-FASSUNG · GESTE — DU CHOIX DE LA PAGE AUX GESTES DE L'APP (planspiel1215/host/plan1222/hand, la seule main). LIT seulement.
//  La page dit « cette personne, dans cette Schicht, à cette fonction » ; ici l'app cherche LA case du Wochenplan relu :
//    case vide · personne déjà absente ce jour-là (→ Ersatz) · personne qui manque dans la Probe · personne qui ne reste pas.
//  Pas de case sûre, nom double, autre Baustelle à cette place : rien n'est deviné, la ligne part dans `selbst` avec sa raison.
//  Ce qui reste ouvert (page : NEHMEN.bedingungen ; app : réponse, véhicule refusé) est rendu dans `punkte`, pour être dit AVANT le Ja ; ce qui
//  manque vraiment (personne non placée, lit, véhicule, trajet) est dans `fehlt`.
//  Une personne tenue ailleurs le même jour n'entre qu'après en être sortie. « Plan senden » vient en dernier et est TOUJOURS proposé :
//  la feuille dit ce qui manque, l'humain décide (K7, 24.12.2026 : l'ancienne retenue n'avait été demandée par personne).
// ============================================================
import { ART } from "../../planspiel1215/host/plan1222/hand/_vertrag.js";
import { txt, gleich, datum, tagIso, TAGE } from "../../planspiel1215/host/plan1222/hand/form.js";
import { abwesendGemeldet, planSenden } from "../../planspiel1215/host/plan1222/hand/handgriffe/plan.js";
import { planFrischJetzt } from "../../planspiel1215/host/plan1222/ville-fristen/planFrisch.js";
import { fahrzeug as fzGriff } from "../../planspiel1215/host/plan1222/hand/handgriffe/wege.js";
import { fahrzeugNutzungssperre } from "../../fuhrpark/logic.js";
import { ort } from "./vertrag.js";
import { funktionsCode, funktionsName, funktionsLabel } from "../../../lib/funktionen.js"; import { niemandVorOrt } from "../../../lib/woche.js";
import { alsGetan } from "../vorschlagWort.js";

const klein = (s) => txt(s).toLowerCase().replace(/\s+/g, " "), kennz = (s) => txt(s).toUpperCase().replace(/[^A-Z0-9ÄÖÜ]/g, "");
/** La fonction dite par la page (code, sigle ou nom) = celle de la ligne ? Sans fonction dite : on ne sait pas → non. */
export const gleicheFunktion = (a, b) => { const c = funktionsCode(b); return !!txt(a) && !!c && (funktionsCode(a) === c || [funktionsName(c), funktionsLabel(c)].some((n) => klein(n) === klein(a))); };

/** { name, maId } de la Stammdatei ; { nein } si absent ou si deux personnes portent ce nom. */
export function personFinden(sd, { name, id }) {
  const l = ((sd && sd.mitarbeiter) || []).filter((m) => m && m.name && !m.geloescht);
  const p = id ? l.filter((m) => txt(m.id) === id) : l.filter((m) => klein(m.name) === klein(name));
  return p.length === 1 ? { name: txt(p[0].name), maId: txt(p[0].id) } : { nein: p.length ? `Es gibt ${p.length} Personen mit dem Namen ${name}.` : `${name} steht nicht in den Stammdaten.` };
}

/** « Halle Nord, Do 24.12. · Bett fehlt: 6 Nächte » : la Baustelle, le jour et la chose. « Weg C: 1 Person springt ein: 1 Punkt klären » ne disait rien à qui reçoit
 *  l'Aufgabe, et deux Schichten différentes avaient le même titre : la deuxième était refusée (« Diese Aufgabe ist schon offen », vu en Staging le 23.12.2026). */
function aufgabeTitel(wahl, wochen, eigen, n) {
  const ids = new Set(eigen.flatMap((o) => o.ids || [])), gemeint = wahl.schichten.filter((s) => ids.has(s.id)), l = gemeint.length ? gemeint : wahl.schichten, erste = l[0];
  if (!erste) return n === 1 && txt(eigen[0].titel) ? txt(eigen[0].titel).slice(0, 160) : `${alsGetan(wahl.titel)}: ${n === 1 ? "1 Punkt" : `${n} Punkte`} klären`;
  const w = wochen.get(erste.weekTag), tag = w ? datum(tagIso(w.monday, erste.tag)).slice(0, 6) : "", wo = `${erste.bau || "Schicht"}, ${TAGE[erste.tag].slice(0, 2)}${tag ? ` ${tag}` : ""}${l.length > 1 ? ` und ${l.length === 2 ? "1 weitere Schicht" : `${l.length - 1} weitere Schichten`}` : ""}`;
  return (n === 1 ? `${wo} · ${txt(eigen[0].titel || eigen[0].text).replace(/\s*\([^()]*→[^()]*\)\s*$/, "")}` : `${wo}: ${n} Punkte klären`).slice(0, 160);
}

export async function uebersetzen(wahl, p) {
  const f = p.fenster();
  if (!f || !f.stammdaten || !(f.stammdaten.mitarbeiter || []).length || !(f.weeks || []).length || typeof f.updateWeek !== "function") return { nichtGelesen: "Der Wochenplan und die Stammdaten sind hier noch nicht geladen.", aktionen: [], selbst: [], punkte: [], fehlt: [] };
  // T2 (24.12) : nach einer gelöschten Zeile stehen die Bestätigungen auf dem Server schon an ihrem neuen Platz, der Bildschirm kennt noch den alten : die Sendeliste nannte Leute zu viel,
  // und das « Ja » musste zweimal gegeben werden. Darum neu lesen, bevor die Liste gezeigt wird. Nicht lesbar : die Liste von eben, am « Ja » wie immer geprüft.
  if (typeof p.antwortenFrisch === "function") for (const t of new Set(wahl.schichten.filter((s) => s.personen.length).map((s) => s.weekTag))) await p.antwortenFrisch(t).catch((e) => console.warn("[geste] Bestätigungen", e && e.message));
  const m = await p.plan(), wochen = new Map(), selbst = [], pas = [], luecken = new Map(), steht = new Map();   // semaine → ce qui manque encore, dit avant le Ja
  const fehltNoch = (weekTag, was) => luecken.set(weekTag, [...new Set([...(luecken.get(weekTag) || []), was])]);
  const woche = async (tag) => { if (!wochen.has(tag)) wochen.set(tag, (await p.woche(tag)) || null); return wochen.get(tag); };
  const zeilen = (w, block, tag) => (((w.blocks || [])[block] || {}).pers || []).map((_, pi) => { const l = m.lage(w, { block, tag, pi }) || {}; return { pi, wer: txt(l.abwesender), funktion: txt(l.funktion) }; });
  const amTag = (w, tag, name) => (w.blocks || []).some((x, b) => !niemandVorOrt((((x || {}).days || [])[tag] || {}).status) && zeilen(w, b, tag).some((z) => gleich(z.wer, name)));   // T2 (24.12) : une Schicht « Storniert » n'occupe personne, la règle de l'app (antraege/logic.js#schonEingeplantAmTag)

  for (const s of wahl.schichten) {
    const w = await woche(s.weekTag), tag = w ? tagIso(w.monday, s.tag) : "", wo = `${s.bau || "Schicht"}, ${TAGE[s.tag]}${tag ? `, ${datum(tag)}` : ""}`, schirm = { view: "plan", weekTag: s.weekTag, bi: s.block };
    const von = (text, grund, plan = true) => { selbst.push({ text, grund, ziel: schirm }); if (plan) fehltNoch(s.weekTag, `${text.replace(/^(.*?) einplanen: .*$/, "$1")} ist noch nicht eingeplant`); };
    const satz = (q) => `${q.name} einplanen: ${wo}${q.funktion ? ` (${q.funktion})` : ""}`;
    if (!s.personen.length) continue;
    if (!w) { s.personen.forEach((q) => von(satz(q), "Diese Woche ist nicht gelesen.")); continue; }
    const titel = txt((((w.blocks || [])[s.block] || {}).titles || [])[s.tag]);
    if (!titel || (s.bau && klein(titel) !== klein(s.bau))) { s.personen.forEach((q) => von(satz(q), titel ? `An dieser Stelle steht im Wochenplan jetzt ${titel}.` : "An dieser Stelle steht im Wochenplan keine Schicht mehr.")); continue; }
    const z = zeilen(w, s.block, s.tag), weg = new Set(), wegF = [...(s.platzWeg || [])]; let neuN = 0;
    const fehlt = (n) => wahl.faelltAus.some((x) => gleich(x.name, n) && x.von <= tag && tag <= x.bis), bleibt = (n) => s.bleiben && s.bleiben.some((x) => gleich(x, n));
    const springt = new Set(s.personen.map((q) => klein(q.name)));
    for (const q of s.personen) {
      const wer = personFinden(f.stammdaten, q);
      if (wer.nein) { von(satz(q), wer.nein); continue; }
      if (z.some((x) => gleich(x.wer, wer.name))) { steht.set(s.weekTag, [...(steht.get(s.weekTag) || []), wer.name]); continue; }   // déjà au plan, par exemple par quelqu'un d'autre entre-temps ; l'envoi, lui, manque peut-être encore (plus bas)
      const frei = z.filter((x) => !weg.has(x.pi) && gleicheFunktion(q.funktion, x.funktion) && !springt.has(klein(x.wer)));
      const krank = (x) => abwesendGemeldet(Array.isArray(f.antraege) ? f.antraege : [], x.wer, tag);
      // `genau` (« Der Zwilling löst ») : seulement elle, ou une place vide ; un Antrag encore ouvert d'une autre personne ne la fait pas remplacer
      // d'abord la personne que le cas nomme : une autre, malade le même jour dans la même Schicht, n'est pas celle que ce choix remplace
      const x = frei.find((y) => y.wer && fehlt(y.wer)) || (wahl.genau ? null : frei.find((y) => y.wer && krank(y))) || frei.find((y) => !y.wer) || frei.find((y) => s.bleiben && y.wer && !bleibt(y.wer));
      // T2 (24.12) : la ligne de ce poste vient d'être supprimée en entier : elle revient libre au bout du Kasten, avec le même Ja (hand/handgriffe/besetzen.js#zeileZurueck)
      const neu = x ? -1 : wegF.findIndex((fkt) => gleicheFunktion(q.funktion, fkt));
      // 25.12. (MA-TELEFON, Lot 29) : in dieser Schicht fehlt der Posten, und keine Zeile ist frei : mit `genau` kommt eine dazu, wie bei Wily (lib/assistent/planTuer.js), statt « trägst du selbst ein »
      // Nur, wenn in der Schicht noch dieselben Leute stehen wie beim Rechnen (`wahl.da`) : « keine Zeile frei » heißt sonst, dass inzwischen jemand den Platz genommen hat, und es stünde einer zu viel da (gesehen von Z4)
      const damals = (wahl.genau && wahl.da && wahl.da[s.id]) || null, gekommen = damals ? z.filter((y) => y.wer && !fehlt(y.wer) && !krank(y) && !springt.has(klein(y.wer)) && !damals.some((n) => gleich(n, y.wer))).map((y) => y.wer) : [];
      if (!x && neu < 0 && gekommen.length) { von(satz(q), `Inzwischen ist ${gekommen[0]} dort eingeteilt.`); continue; }
      const dazu = !x && neu < 0 && damals ? txt(q.funktion) : "";
      if (neu >= 0 || dazu) {
        const neueZeile = dazu || wegF.splice(neu, 1)[0], pi = z.length + neuN; neuN += 1;
        pas.push({ text: satz(q), ziel: schirm, rein: wer.name, raus: "", wt: `${s.weekTag}|${s.tag}`, weekTag: s.weekTag, drin: amTag(w, s.tag, wer.name),
          aktion: { art: ART.besetzen, objekt: { typ: "schicht", id: s.id, name: s.bau }, werte: { weekTag: s.weekTag, block: s.block, tag: s.tag, pi, name: wer.name, maId: wer.maId, neueZeile }, basis: { person: "" } } });
        continue;
      }
      if (!x) { von(satz(q), "Die App findet dafür keinen eindeutigen Platz im Wochenplan."); continue; }
      weg.add(x.pi);
      const platz = { weekTag: s.weekTag, block: s.block, tag: s.tag, pi: x.pi }, objekt = { typ: "schicht", id: s.id, name: s.bau };
      pas.push({ text: satz(q), ziel: schirm, rein: wer.name, raus: x.wer, wt: `${s.weekTag}|${s.tag}`, weekTag: s.weekTag, drin: amTag(w, s.tag, wer.name),
        aktion: x.wer && krank(x) ? { art: ART.ersatz, objekt, werte: { ...platz, abwesender: x.wer, ersatz: wer.name, ersatzMaId: wer.maId }, basis: { abwesender: x.wer } }
          : { art: ART.besetzen, objekt, werte: { ...platz, name: wer.name, maId: wer.maId, ...(x.wer ? { statt: x.wer } : {}) }, basis: { person: x.wer } } });
    }
  }
  // l'ordre de l'app : sortir d'abord, entrer ensuite ; deux personnes qui s'échangent restent à la main
  const fertig = [], rest = [...pas];
  for (let i = 0; i >= 0;) { i = rest.findIndex((x) => !x.drin || fertig.some((y) => y.wt === x.wt && gleich(y.raus, x.rein))); if (i >= 0) fertig.push(rest.splice(i, 1)[0]); }
  for (const x of rest) { selbst.push({ text: x.text, grund: `${x.rein} ist an diesem Tag schon woanders eingeplant.`, ziel: x.ziel }); fehltNoch(x.weekTag, `${x.rein} ist noch nicht eingeplant`); }

  const aktionen = fertig.map((x) => x.aktion);
  const alle = [...new Set(wahl.schichten.map((s) => s.weekTag))], punkte = [];
  aktionen.push(...await fahrzeuge(wahl, p, f, selbst, fehltNoch, woche));
  for (const o of wahl.offen) if (o.vorSenden) for (const t of o.ids && o.ids.length ? new Set(o.ids.map((i) => ort(i).weekTag)) : alle) fehltNoch(t, o.titel || o.text);
  // l'app sait elle-même qu'aucune de ces personnes n'a répondu à cette place : la demande part avec le plan
  const senden = new Set([...fertig.map((x) => x.weekTag), ...(wahl.nurSenden || [])]), nichtDran = [];
  // déjà au plan, mais l'app dit que cette personne attend encore son plan : l'envoi est un pas ouvert, il est nommé (panne au milieu, l'autre finit)
  for (const [weekTag, namen] of steht) {
    const l = await planFrischJetzt(weekTag, p) ? await planSenden.lesen({ weekTag }, p).catch(() => null) : null, wartet = l ? l.namen.split(", ").filter((n) => namen.some((x) => gleich(x, n))) : [];
    if (!l && !senden.has(weekTag)) selbst.push({ text: "Plan senden", grund: "Die App weiß gerade nicht, ob der Plan schon gesendet ist. Bitte im Wochenplan prüfen.", ziel: { view: "plan", weekTag } });
    if (wartet.length) { senden.add(weekTag); nichtDran.push(...wartet); }
  }
  const warten = [...new Set([...fertig.map((x) => x.rein), ...nichtDran])];
  if (warten.length) punkte.push({ z: "w", name: "Zusage", titel: `${warten.join(", ")} ${warten.length === 1 ? "hat" : "haben"} noch nicht zugesagt`, text: "Die Anfrage geht erst mit „Plan senden“ hinaus." });
  punkte.push(...wahl.offen.map((o) => ({ z: o.z, hand: o.hand, name: o.name, titel: o.titel || o.text, text: o.titel && o.titel !== o.text ? o.text : "" })));
  for (const weekTag of senden) aktionen.push({ art: ART.planSenden, objekt: { typ: "woche", id: weekTag }, werte: { weekTag }, basis: {} });
  const erst = Math.min(...wahl.schichten.map((s) => s.von).filter((v) => v != null)), bis = [erst, wahl.frist].find((v) => Number.isFinite(v) && v * 60000 > p.jetzt().getTime()), frist = bis ? new Date(bis * 60000).toISOString() : "";
  // une Aufgabe pour ce que quelqu'un doit faire ; « noch zu bestätigen » est dit, sans charger personne (sauf le lit : il faut l'attribuer)
  const zuTun = wahl.offen.filter((x) => x.hand || x.z === "f" || (x.z === "w" && x.profil === "unterkunft"));
  for (const profil of new Set(zuTun.map((x) => x.profil))) {
    const eigen = zuTun.filter((x) => x.profil === profil), l = [...new Set(eigen.map((x) => (x.titel && x.titel !== x.text ? `${x.titel}. ${x.text}` : x.text)))];
    aktionen.push({ art: ART.aufgabe, objekt: { typ: "aufgabe", id: profil }, werte: { besitzerRolle: profil, titel: aufgabeTitel(wahl, wochen, eigen, l.length), beschreibung: `Aus dem Digitalen Zwilling.\n${l.map((t) => `- ${t}`).join("\n")}`, prioritaet: "wichtig", ...(frist ? { deadline: frist } : {}) }, basis: {} });
  }
  aktionen.forEach((a, i) => { a.id = `f${i + 1}`; });
  return { aktionen, selbst, punkte, fehlt: senden.size ? [...new Set([...luecken].filter(([t]) => senden.has(t)).flatMap(([, l]) => l))] : [] };
}

/** Un véhicule changé → « Fahrzeug zuordnen » à son conducteur ; un même véhicule deux fois dans le choix : la première Schicht décide. */
async function fahrzeuge(wahl, p, f, selbst, fehltNoch, woche) {
  const mit = wahl.schichten.filter((s) => s.fahrzeug); if (!mit.length) return [];
  const u = await Promise.resolve().then(async () => (await p.fuhrpark()).uebersicht()).catch(() => null), l = u && Array.isArray(u.fahrzeuge) ? u.fahrzeuge : null, aus = [], je = new Map();
  for (const s of mit) {
    const q = s.fahrzeug, nein = (grund) => { fehltNoch(s.weekTag, `Fahrzeug ${q.name} ist noch nicht übergeben`); if (!selbst.some((x) => x.fz === q.name && x.grund === grund)) selbst.push({ fz: q.name, text: `Fahrzeug ${q.name} übergeben${q.fahrer ? ` an ${q.fahrer}` : ""}: ${s.bau || "Schicht"}, ${TAGE[s.tag]}`, grund, ziel: { view: "fzzuord" } }); };
    if (!l) { nein("Der Fuhrpark ist nicht gelesen."); continue; }
    const t = l.filter((x) => (q.id ? txt(x.id) === q.id : kennz(x.kennzeichen) && kennz(q.name).includes(kennz(x.kennzeichen))));
    if (t.length !== 1) { nein(t.length ? "Dieses Kennzeichen gibt es mehrmals." : "Dieses Fahrzeug steht nicht im Fuhrpark."); continue; }
    if (!q.fahrer) { nein("Die Probe nennt keinen Fahrer."); continue; }
    const wer = personFinden(f.stammdaten, { name: q.fahrer, id: q.fahrerId });
    if (wer.nein) { nein(wer.nein); continue; }
    if (je.has(t[0].id)) { if (je.get(t[0].id) !== wer.maId) nein("Das Fahrzeug geht in diesem Weg später an eine andere Person. Diese Übergabe machst du an dem Tag."); continue; }
    je.set(t[0].id, wer.maId);
    if (txt(t[0].mitarbeiterId) === wer.maId) continue;   // il l'a déjà
    // le Fuhrpark le refusera (droit, TÜV, permis, deuxième véhicule) : c'est dit avant le Ja
    const pw = await woche(s.weekTag), fuer = pw ? tagIso(pw.monday, s.tag) : "", tagW = fuer ? { fuer } : {};   // der Tag, für den der Weg das Fahrzeug will : das Blatt sagt ihn, der Wechsel selbst gilt sofort
    const w = { fahrzeugId: t[0].id, mitarbeiterId: wer.maId, mitarbeiterName: wer.name, ...tagW }, lage = await fzGriff.lesen(w, { ...p, accord: true }).catch(() => null);
    // la personne tient encore un véhicule qui ne peut plus rouler (TÜV) : c'est lui que ce choix remplace, il est rendu d'abord. Un véhicule en règle reste : le refus est dit
    const alt = lage && lage.zweites ? l.find((x) => txt(x.id) === lage.zweitesId && txt(x.mitarbeiterId) === wer.maId && fahrzeugNutzungssperre(x, p.jetzt())) : null;
    const frei = alt ? { art: ART.fahrzeug, objekt: { typ: "fahrzeug", id: alt.id, name: txt(alt.kennzeichen) }, werte: { fahrzeugId: alt.id, mitarbeiterId: "", mitarbeiterName: "", ...tagW }, basis: { maId: wer.maId } } : null;
    if (frei) aus.push(frei);
    const refus = lage ? fzGriff.pruefen(w, lage, { davor: frei ? [frei] : [] }) : "nicht gelesen";
    if (refus || !p.darf("fuhrpark", p.wer().drole)) fehltNoch(s.weekTag, `Fahrzeug ${q.name} kann nicht übergeben werden`);
    aus.push({ art: ART.fahrzeug, objekt: { typ: "fahrzeug", id: t[0].id, name: q.name }, werte: w, basis: { maId: txt(t[0].mitarbeiterId) } });
  }
  return aus;
}
