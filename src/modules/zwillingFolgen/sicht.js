// ============================================================
//  24.12.2026 · T2 — DIE FOLGEN VOR JEDER GESTE · ce que la ligne dit, à partir du résultat du moteur (simkern/index.js, rechnen). PUR.
//  Rien n'est recalculé : les heures, les conditions et l'option sont celles du moteur. Ce qui n'est pas lu se tait (null) ou se dit, jamais 0.
//  Les heures « offen » sont celles que CE geste ouvre (summe) ; « danach » est la part de ce geste qui reste après la meilleure option
//  (le moteur rend le reste de toute la fenêtre : celui d'avant le geste en est ôté, avec les mots de Wily, josan/antwort.js#wenn).
// ============================================================
import { gleicherName } from "../../lib/format.js";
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

/** Les Schichten qu'un geste laisse plus ouvertes qu'avant : la même semaine jugée avant (`vor`) et après (`nach`). `ids` : des Schichten nouvelles (copiées), comptées en entier. */
export function nachherOffen(vor, nach, ids = []) {
  if (!vor || !nach || vor.gelesen !== true || nach.gelesen !== true) return [];
  const alt = new Map(L(vor.woche).map((x) => [x.schichtId, x.minutenOffen]));
  return L(nach.woche).map((x) => ({ ...x, mehr: ids.includes(x.schichtId) ? x.minutenOffen : alt.has(x.schichtId) ? x.minutenOffen - alt.get(x.schichtId) : 0 })).filter((x) => x.mehr > 0);
}
const grundVon = (x) => L(x && x.gruende).map((g) => ohnePunkt(g && g.text)).filter(Boolean).join(", ");
/** La ligne d'un geste jugé « avant / après » : les heures qu'il ouvre, la meilleure option du moteur pour ces Schichten (`r`), ou la raison quand il n'y en a pas. */
function nachherZeile(offen, was, nach, { r = null, titelVon = (o) => o.titel, geld = false, bettJeNacht = null } = {}) {
  const minuten = offen.reduce((s, x) => s + x.mehr, 0), o = L(r && r.optionen)[0] || null, da = !!(o && o.minutenGerettet > 0), grund = grundVon(offen[0]);
  const danach = da ? new Map(L(o.woche).map((x) => [x.schichtId, x.minutenOffen])) : null, rest = da ? offen.reduce((s, x) => s + Math.min(x.mehr, danach.has(x.schichtId) ? danach.get(x.schichtId) : x.minutenOffen), 0) : 0;
  const satz = da ? `Beste Lösung: ${ohnePunkt(titelVon(o))}. ${rest ? `Davon bleiben ${std(rest)} offen.` : "Davon bleibt nichts offen."}` : grund ? `Grund: ${grund}.` : "";
  return { art: "folgen", zahl: std(minuten), was, loesung: { da, satz }, satz: `${std(minuten)} ${was}. ${satz}`.trim(),
    teile: offen.slice(0, 6).map((x, i) => ({ key: `nachher-${i}`, label: txt(x.baustelle) || "Schicht", text: `${std(x.mehr)} offen${grundVon(x) ? `: ${grundVon(x)}` : ""}.` })),
    dazu: [], wer: [], kosten: da && geld ? kostenSatz(o, bettJeNacht) : "", nichtGelesen: L(nach.nichtGelesen).map(txt).filter(Boolean) };
}
/**
 * « Jour copié » : ce que la copie laisse ouvert, à partir du moteur avant (`vor`) et après (`nach`), sans événement. PUR.
 * @param ids  les Schichten copiées (« semaine|bloc|jour ») ; `mit.r` : le même moteur, qui cherche pour les Schichten ouvertes par la copie
 * @returns null (pas lu, ou aucune Schicht copiée dans la fenêtre lue) | { art: "ruhig", satz } | { art: "folgen", … }
 */
export function kopieSicht(vor, nach, ids, mit = {}) {
  if (!vor || !nach || vor.gelesen !== true || nach.gelesen !== true) return null;
  const dabei = L(nach.woche).filter((x) => ids.includes(x.schichtId)); if (!dabei.length) return null;
  const alle = nachherOffen(vor, nach, ids), offen = alle.filter((x) => ids.includes(x.schichtId)), sonst = alle.filter((x) => !ids.includes(x.schichtId));
  if (!alle.length) return { art: "ruhig", satz: `${mz(dabei.length, "kopierte Schicht ist", "kopierte Schichten sind")} besetzt.` };
  const wo = [offen.length ? mz(offen.length, "kopierten Schicht", "kopierten Schichten") : "", sonst.length ? mz(sonst.length, "anderen Schicht", "anderen Schichten") : ""].filter(Boolean).join(" und ");
  return nachherZeile([...offen, ...sonst], `offen in ${wo}`, nach, mit);
}
/** « Schichttausch » : ce que l'échange change à la Besetzung. `id` : la Schicht échangée ; pas dans la fenêtre lue : null. */
export function tauschSicht(vor, nach, id, mit = {}) {
  if (!vor || !nach || vor.gelesen !== true || nach.gelesen !== true) return null;
  const s = L(nach.woche).find((x) => x.schichtId === id); if (!s) return null;
  const offen = nachherOffen(vor, nach), a = L(vor.woche).find((x) => x.schichtId === id), wer = txt(mit.wer) || "der Kollege";
  if (!offen.length && mit.gesperrt) return { art: "ruhig", ton: "nein", satz: `${wer} kann diese Schicht nicht übernehmen: der Tausch ist gesperrt.` };
  if (!offen.length) return { art: "ruhig", satz: a && a.minutenOffen > s.minutenOffen ? `Mit ${wer} ist die Schicht besser besetzt: ${std(a.minutenOffen - s.minutenOffen)} weniger offen.` : `Mit ${wer} bleibt der Plan so besetzt wie jetzt.` };
  return nachherZeile(offen, mit.gesperrt ? `offen, wenn die Schicht abgegeben wird: für ${wer} ist der Tausch gesperrt` : `mit ${wer} offen in ${mz(offen.length, "Schicht", "Schichten")}`, nach, mit);
}
/** Une personne sur deux Baustellen à la même heure : sa place libérée sur l'une (`ids`), ce qui la comble. `rest` : les minutes qui restent ouvertes, pour choisir laquelle elle garde. */
export function zweiOrteSicht(nach, ids, mit = {}) {
  if (!nach || nach.gelesen !== true) return null;
  const M = new Set(ids), offen = L(nach.woche).filter((x) => x && M.has(x.schichtId) && x.minutenOffen > 0).map((x) => ({ ...x, mehr: x.minutenOffen })); if (!offen.length) return null;
  const z = nachherZeile(offen, `ungeklärt in ${mz(offen.length, "Schicht", "Schichten")}`, nach, mit), o = L(mit.r && mit.r.optionen)[0], je = new Map(L(o && o.woche).map((x) => [x.schichtId, x.minutenOffen]));
  return { ...z, rest: offen.reduce((s, x) => s + (z.loesung.da && je.has(x.schichtId) ? je.get(x.schichtId) : x.minutenOffen), 0) };
}
/** L'app refuserait d'inscrire cet échange au plan : le motif de sa règle, avant la décision. */
export function tauschNein(v, texte = {}, mit = null) {
  const g = v && v.grund, wer = txt(v && v.wer), wo = txt(v && v.wo);
  // T2 lot 20 : la place porte déjà quelqu'un d'autre : l'échange est fait, ou l'Ersatz est trouvé (« Übernehmen » d'avant, ou à la main). La demande, elle, attend encore.
  if ((g === "anderer" || (g === "abgerechnet" && mit)) && wer && !(mit && mit.von && gleicherName(wer, mit.von))) { const m = mit || {}; return m.ziel && gleicherName(wer, m.ziel) ? { art: "ruhig", satz: `${wer} steht schon für ${txt(m.von) || "die Person"} im Plan.` } : { art: "ruhig", ersatz: wer, satz: `Ersatz ist gefunden: ${wer} steht schon für ${txt(m.von) || "die Person"} im Plan. Dieser Tausch ist nicht mehr nötig.` }; }
  const t = g === "doppelt" && wer ? `${wer} ist an diesem Tag schon eingeplant${wo ? ` (${wo})` : ""}` : g === "abgerechnet" && wer ? `Die Schicht ist schon auf ${wer} abgerechnet` : ohnePunkt((texte || {})[g]) || "Die Schicht steht nicht mehr an ihrer Stelle im Plan";
  return { art: "ruhig", ton: "nein", satz: `${t}. Dieser Tausch lässt sich nicht in den Plan eintragen.` };
}
