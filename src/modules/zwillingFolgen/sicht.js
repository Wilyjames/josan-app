// ============================================================
//  24.12.2026 · T2 — DIE FOLGEN VOR JEDER GESTE · ce que la ligne dit, à partir du résultat du moteur (simkern/index.js, rechnen). PUR.
//  Rien n'est recalculé : les heures, les conditions et l'option sont celles du moteur. Ce qui n'est pas lu se tait (null) ou se dit, jamais 0.
//  Les heures « offen » sont celles que CE geste ouvre (summe) ; « danach » est la part de ce geste qui reste après la meilleure option
//  (le moteur rend le reste de toute la fenêtre : celui d'avant le geste en est ôté, avec les mots de Wily, josan/antwort.js#wenn).
// ============================================================
import { optionKosten, euro } from "../planspiel1215/host/plan1222/simkern/kosten.js";
const L = (x) => (Array.isArray(x) ? x : []);
const txt = (x) => (x == null ? "" : String(x)).trim();
/** « 15 Std. », « 7,5 Std. » : comme la ville et Wily (josan/antwort.js#std). */
export const std = (minuten) => `${(Math.round(minuten / 6) / 10).toLocaleString("de-DE")} Std.`;
const mz = (n, eins, viele) => `${n.toLocaleString("de-DE")} ${n === 1 ? eins : viele}`;
const ohnePunkt = (t) => txt(t).replace(/[.\s]+$/, "");

/**
 * @param r      ERGEBNIS du moteur, ou null
 * @param o.geld le profil voit les montants (zwillingNeu/entscheidung/anschluss.js#geldSicht) ; `o.bettJeNacht` : le prix de la maison, ou null
 * @param o.titelVon (option) => son titre, comme dans la ville (direkt/teile/motoren.js#optionsTitel)
 * @returns null (pas lu, ou événement refusé : la ligne se tait)
 *   | { art: "ruhig", satz }                              le geste ne touche aucune Schicht
 *   | { art: "folgen", zahl, was, loesung: { da, satz }, satz, teile: [{ key, label, text }], dazu: [texte], wer: [texte], kosten: satz|"", nichtGelesen: [texte] }
 */
export function folgenSicht(r, { geld = false, bettJeNacht = null, titelVon = (o) => o.titel, wer: person = "" } = {}) {
  if (!r || r.gelesen !== true || !r.lage || !r.summe) return null;
  if (!L(r.ereignisse).length) return null;
  // le moteur nomme toute Schicht qui CHANGE, même quand seule son heure bouge : une suite, c'est une heure ouverte, une personne perdue ou un état qui bascule
  const minuten = r.summe.minuten, S = L(r.schichten).filter((x) => x && (x.minutenOffen > 0 || L(x.verloren).length > 0 || x.vorher !== x.danach));
  if (!(minuten > 0) && !S.length) return { art: "ruhig", satz: "Keine geplante Schicht betroffen. Der Plan bleibt, wie er ist." };
  // une Schicht annulée n'est pas « offen » : ses heures sortent de l'Auftrag et son équipe est libre. Qui doit le savoir vient du moteur (profile).
  if (minuten > 0 && S.length && S.every((s) => s && s.danach === "faellt_weg")) {
    const team = new Set(S.flatMap((s) => L(s.personen)).map(String)), frei = team.size, wen = L(r.profile).filter((p) => p && p.rolle === "betroffen").map((p) => txt(p.label)).filter(Boolean);
    // l'équipe libérée peut-elle tenir une Schicht ouverte ailleurs ? Seulement si l'option du moteur emploie vraiment l'une d'elles
    const x = L(r.optionen)[0], hilft = x && x.minutenGerettet > 0 && L(x.schritte).some((q) => q && team.has(String(q.personId || ""))), offen = hilft ? x.lage.minutenOffen : 0;
    const freiSatz = frei ? `${mz(frei, "Person wird", "Personen werden")} frei.` : "", wohin = hilft ? `Beste Lösung für andere offene Schichten: ${ohnePunkt(titelVon(x))}. ${offen ? `Danach bleiben in der Woche ${std(offen)} offen.` : "Danach ist alles besetzt."}` : wen.length ? `Betroffen: ${wen.join(", ")}.` : "";
    const was = "fallen aus dem Auftrag", satz = [freiSatz, wohin].filter(Boolean).join(" ");
    return { art: "folgen", zahl: std(minuten), was, loesung: { da: !!hilft, satz }, satz: `${std(minuten)} ${was}. ${satz}`.trim(), teile: [], dazu: [],
      wer: L(r.profile).map((p) => txt(p && p.grund)).filter(Boolean).slice(0, 6), kosten: hilft && geld ? kostenSatz(x, bettJeNacht) : "", nichtGelesen: L(r.nichtGelesen).map(txt).filter(Boolean) };
  }
  const o = L(r.optionen)[0] || null, vorher = r.lage.vorher.minutenOffen;
  const rest = o ? Math.max(0, o.lage.minutenOffen - vorher) : null;
  // le moteur compte l'heure par Schicht : une Schicht déjà ouverte avant le geste n'ouvre aucune heure de plus, mais elle perd une personne. Dit ainsi, jamais « 0 Std. »
  const schon = !(minuten > 0), n = S.length;
  const zahl = schon ? mz(n, "Schicht", "Schichten") : std(minuten);
  // le moteur compte l'heure de toute l'équipe de la Schicht. Quand UNE personne manque (wer), sa part est dite à côté : chaque nombre porte son mot.
  const eigen = txt(person) && !schon ? eigeneMinuten(S) : 0, team = eigen > 0 && eigen < minuten;
  const was = schon ? (n === 1 ? "ist schon offen und verliert noch eine Person" : "sind schon offen und verlieren noch eine Person") : team ? `im Team offen in ${mz(n, "Schicht", "Schichten")}, davon ${std(eigen)} von ${txt(person)}` : `offen in ${mz(n, "Schicht", "Schichten")}`;
  const danach = schon ? (o && o.lage.minutenOffen < vorher ? (o.lage.minutenOffen ? `Danach bleiben in der Woche ${std(o.lage.minutenOffen)} offen.` : "Danach ist alles besetzt.") : "") : rest ? `Davon bleiben ${std(rest)} offen.` : "Davon bleibt nichts offen.";
  const loesung = o && o.minutenGerettet > 0
    ? { da: true, satz: `Beste Lösung: ${ohnePunkt(titelVon(o))}.${danach ? ` ${danach}` : ""}` }
    : { da: false, satz: `Dafür gibt es heute keinen Ersatz${r.ohneOption && txt(r.ohneOption.text) ? `: ${ohnePunkt(r.ohneOption.text)}.` : "."}` };
  // ce que le geste rend rouge, condition par condition (Fahrzeug, Fahrt, Unterkunft, Material, Nachweis …) : les phrases du moteur
  const teile = L(r.bedingungen).filter((b) => b && b.neuRot).map((b) => ({ key: b.key, label: b.label, text: L(b.saetze).slice(0, 2).join(" ") || `${mz(b.faelle, "Schicht", "Schichten")}.` }));
  // ce que la meilleure option entraîne en plus (lit à chercher, clés du véhicule, Leistungsnachweis déjà déposé) : dit, jamais caché
  const dazu = o ? [...L(o.effekte).map((e) => txt(e && e.text)), ...L(o.handarbeit).map((h) => txt(h && h.text))].filter(Boolean).filter((t, i, l) => l.indexOf(t) === i) : [];
  // qui en entend parler, et pourquoi : la propagation du moteur, la ligne la plus lourde d'abord
  const wer = L(r.profile).map((p) => txt(p && p.grund)).filter(Boolean).slice(0, 6);
  return { art: "folgen", zahl, was, loesung, satz: `${zahl} ${was}. ${loesung.satz}`, teile, dazu, wer,
    kosten: geld && o ? kostenSatz(o, bettJeNacht) : "", nichtGelesen: L(r.nichtGelesen).map(txt).filter(Boolean) };
}
/** La part des personnes que le geste retire : la Schicht compte « minuten » pour toute son équipe (celles qui restent + celles perdues), à parts égales.
 *  Une part qui ne tombe pas juste à la minute n'est pas dite (0). */
export function eigeneMinuten(S) {
  let m = 0;
  for (const s of L(S)) {
    const v = new Set(L(s && s.verloren).map(String)), alle = new Set([...L(s && s.personen).map(String), ...v]);
    if (!v.size) continue;
    const je = s.minuten / alle.size; if (!Number.isInteger(je)) return 0;
    m += je * v.size;
  }
  return m;
}
/** Le coût de l'option, pour qui voit les montants : les nuits à chercher (comptées par le moteur) au prix de la maison. Sans prix lu : les nuits seules, aucun montant, jamais 0. */
export function kostenSatz(o, bettJeNacht = null) {
  const k = optionKosten(o, { bettJeNacht }), p = L(k.posten)[0];
  if (!p) return "";
  const n = `${mz(p.menge, "Nacht", "Nächte")} Unterkunft`;
  return k.vollstaendig && k.summeCt > 0 ? `Mehrkosten: ${euro(k.summeCt)} (${n} zu ${euro(Math.round(bettJeNacht * 100))}).` : `${n} zu suchen.`;
}

/**
 * « Plan senden » : ce que l'envoi déclenche, pour la carte du meilleur plan (einsatzsteuerung/besterPlan). PUR.
 * @param V   le résultat du moteur pour la semaine telle qu'elle est (vorschlagen), ou null : les heures ne sont pas dites
 * @param i   l'aperçu d'hier (zwillingRegler/etape5/impakt.js#planSendenImpakt), ou null : personne n'attend son plan, rien à dire
 * @returns null | { kopf, offen, satz, wer: [texte], nichtGelesen: [texte] }
 */
export function sendenSicht(V, i) {
  const o = i && L(i.optionen)[0], p = o ? L(o.punkte) : [], personen = p[0] && Number.isInteger(p[0].zahl) ? p[0].zahl : 0, schichten = i && Number.isInteger(i.schichten) ? i.schichten : 0;
  if (!(personen > 0)) return null;
  const kopf = `${mz(personen, "Person bekommt", "Personen bekommen")} den Plan.${schichten ? ` ${mz(schichten, "Schicht wartet", "Schichten warten")} danach auf Bestätigung.` : ""}`;
  const d = V && V.gelesen === true && V.lage ? V.lage.danach : null;
  const offen = !d ? "" : d.minutenOffen > 0 ? `${std(d.minutenOffen)} ${d.schichtenOffen ? `bleiben offen in ${mz(d.schichtenOffen, "Schicht", "Schichten")}` : "bleiben offen"}.` : "Alles ist besetzt.";
  const problem = p.find((x) => x && x.art === "rot");
  return { kopf, offen, satz: [kopf, offen].filter(Boolean).join(" "),
    wer: [...(problem ? [`${mz(problem.zahl, "Schicht geht", "Schichten gehen")} mit Problem-Status hinaus.`] : []), ...L(o.betroffen).map((b) => (b && txt(b.label) && txt(b.was) ? `${txt(b.label)}: ${txt(b.was)}.` : "")).filter(Boolean)],
    nichtGelesen: L(V && V.nichtGelesen).map(txt).filter(Boolean) };
}

/**
 * « Jour copié » : ce que la copie laisse ouvert, à partir du moteur avant (`vor`) et après (`nach`), sans événement. PUR.
 * @param ids  les Schichten copiées (« semaine|bloc|jour »)
 * @returns null (pas lu, ou aucune Schicht copiée dans la fenêtre lue) | { art: "ruhig", satz } | { art: "folgen", … }
 */
export function kopieSicht(vor, nach, ids) {
  if (!vor || !nach || vor.gelesen !== true || nach.gelesen !== true) return null;
  const alt = new Map(L(vor.woche).map((x) => [x.schichtId, x])), neu = L(nach.woche), dabei = neu.filter((x) => ids.includes(x.schichtId));
  if (!dabei.length) return null;
  const offen = dabei.filter((x) => x.minutenOffen > 0), sonst = neu.filter((x) => !ids.includes(x.schichtId) && alt.has(x.schichtId) && x.minutenOffen > alt.get(x.schichtId).minutenOffen);
  if (!offen.length && !sonst.length) return { art: "ruhig", satz: `${mz(dabei.length, "kopierte Schicht ist", "kopierte Schichten sind")} besetzt.` };
  const minuten = offen.reduce((s, x) => s + x.minutenOffen, 0) + sonst.reduce((s, x) => s + x.minutenOffen - alt.get(x.schichtId).minutenOffen, 0);
  const wo = [offen.length ? mz(offen.length, "kopierten Schicht", "kopierten Schichten") : "", sonst.length ? mz(sonst.length, "anderen Schicht", "anderen Schichten") : ""].filter(Boolean).join(" und ");
  const grund = (x) => L(x.gruende).map((g) => ohnePunkt(g && g.text)).filter(Boolean).join(", "), erste = [...offen, ...sonst][0], satz = grund(erste) ? `Grund: ${grund(erste)}.` : "";
  return { art: "folgen", zahl: std(minuten), was: `offen in ${wo}`, loesung: { da: false, satz }, satz: `${std(minuten)} offen in ${wo}. ${satz}`.trim(),
    teile: [...offen, ...sonst].slice(0, 6).map((x, i) => ({ key: `kopie-${i}`, label: txt(x.baustelle) || "Schicht", text: `${std(x.minutenOffen)} offen${grund(x) ? `: ${grund(x)}` : ""}.` })),
    dazu: [], wer: [], kosten: "", nichtGelesen: L(nach.nichtGelesen).map(txt).filter(Boolean) };
}
