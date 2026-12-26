// ============================================================
//  24.12.2026 · DIE PLATTFORM « SMART + WILY » — LA CARTE DE NUIT : ce que dit le meilleur plan de cette semaine. PUR.
//  AUCUN calcul à nous : le résultat est celui de la ligne au-dessus de « Plan senden » et de la réponse de Wily
//  (einsatzsteuerung/besterPlan : rechnen.js, sicht.js, josan.js) — le même nombre, les mêmes phrases. Ici, on range :
//   · besser : « +22,5 Stunden mehr besetzt », ce que le plan fait (`satz`), ce qui reste (`danach`), trois gestes au plus sur le fil ;
//              `liste` = la ligne qui ouvre le reste (« Alle 7 Schritte · Noch zu klären: 5 ») : les nombres de la liste qu'elle ouvre ;
//   · bester : « 7,5 Stunden bleiben offen. Dein Plan ist der beste, der heute geht. » ;
//   · ohne   : des Schichten sans personne et sans fonction, que le moteur ne peut pas compter : à régler d'abord ;
//   · voll   : « Diese Woche ist jede Stunde besetzt. Nichts zu tun. » ;
//   · nicht  : pas lu — la raison du moteur, jamais un 0.
// ============================================================
import { alsVorschlag } from "../../../lib/zwilling/alsVorschlag1226.js"; import { tt } from "../../../i18n.js";
import { ohneFunktionAus } from "../../einsatzsteuerung/besterPlan/josan.js";
import { besterPlanSicht, fahrzeugeAus, gesteAus, MEDIZIN_QUELLE, montagHeute, namenAus, ohneNachweise } from "../../einsatzsteuerung/besterPlan/sicht.js";
import { montagVon } from "../../zwillingRegler/verhalten/planZwilling.js"; import { mangelWort } from "./mangel1226.js";

export const SCHRITTE_MAX = 3;
const L = (x) => (Array.isArray(x) ? x : []), s = (x) => String(x ?? "").trim();
const MONAT = ["Jan.", "Feb.", "März", "Apr.", "Mai", "Juni", "Juli", "Aug.", "Sept.", "Okt.", "Nov.", "Dez."];

/** « +22,5 Std. » → ["+22,5", "Stunden"] ; un autre format : le texte tel quel, sans mot. */
export function stundenGross(text) {
  const m = /^(\+?)([\d.,]+)\s*Std\.$/.exec(s(text));
  return m ? [m[1] + m[2], m[2] === "1" ? "Stunde" : "Stunden"] : [s(text), ""];
}

/** « Fr 25.12. » → { wt, tag, monat, nr } ; `nr` : le jour compté depuis 1970, dans l'année la plus proche de maintenant ; illisible : null. */
function tagLesen(t, jetzt) {
  const m = /^(\p{L}{2})\.?\s+(\d{2})\.(\d{2})\.$/u.exec(s(t)); if (!m) return null;
  const jahr = new Date(jetzt).getUTCFullYear(), nr = [jahr - 1, jahr, jahr + 1].map((j) => Date.UTC(j, Number(m[3]) - 1, Number(m[2])) / 864e5).sort((a, b) => Math.abs(a - jetzt / 864e5) - Math.abs(b - jetzt / 864e5))[0];
  return { wt: m[1], tag: Number(m[2]), monat: MONAT[Number(m[3]) - 1] || "", nr };
}
const voll = (d) => `${d.wt} ${d.tag}. ${d.monat}`;
/** Les jours d'un même geste, courts : « Fr 25. Dez. », « Fr 25. bis So 27. Dez. » (ils se suivent), « Fr 25. und So 27. Dez. », « 4 Tage ab Fr 25. Dez. ». */
export function tageWort(tage, jetzt = Date.now()) {
  const roh = [...new Set(L(tage).map(s).filter(Boolean))], l = roh.map((t) => tagLesen(t, jetzt)); if (l.includes(null)) return roh.join(", ");
  l.sort((a, b) => a.nr - b.nr); const [a] = l, z = l[l.length - 1]; if (l.length < 2) return a ? voll(a) : "";
  const folgt = l.every((d, i) => !i || d.nr === l[i - 1].nr + 1); if (!folgt && l.length > 2) return `${l.length} ${tt("Tage ab")} ${voll(a)}`;
  return `${a.monat === z.monat ? `${a.wt} ${a.tag}.` : voll(a)} ${tt(folgt && l.length > 2 ? "bis" : "und")} ${voll(z)}`;
}

/** 26.12 (le Chef, capture de 07:37 : « es muss sich besser sehen, dass es ein Vorschlag ist ») : rien n'est inscrit, donc rien ne se dit comme déjà fait. « 5 Personen springen ein, 1 Fahrzeug wechselt » → « 5 Personen könnten einspringen, 1 Fahrzeug würde wechseln ». */
export { alsVorschlag };
/** Une ligne du plan (sicht.js : une par personne et par jour) → le geste en gras, le reste dessous. Un lit à chercher à côté d'un « springt ein » se lit sous « Noch zu klären », avec son geste. */
function geste(z) {
  const tut = L(z.tut), ein = tut.map((t) => /^springt ein als (.+)$/.exec(t)).find(Boolean), fahrt = tut.find((t) => /^(fährt|Fahrzeug) \S/.test(t)) || "", bett = tut.find((t) => /^Bett /.test(t)) || "", rest = tut.filter((t) => t !== fahrt && t !== bett && !/^springt ein als /.test(t));
  const was = ein ? `${z.wer} ${tt("könnte einspringen")}` : fahrt ? (/^Fahrzeug /.test(fahrt) ? fahrt : `${z.wer} ${tt("könnte")} ${fahrt.replace(/^fährt /, "")} ${tt("fahren")}`) : bett ? [z.wer, tt(bett)].filter(Boolean).join(": ") : [z.wer, tt(rest.shift() || "")].filter(Boolean).join(" ");
  return { was: was.trim(), wo: [ein ? tt(ein[1]) : "", z.ort, z.zeit, ein && fahrt ? `${tt("mit")} ${fahrt.replace(/^(fährt|Fahrzeug) /, "")}` : "", ...rest.map((t) => tt(t))].filter(Boolean).join(" · ") };
}

// ce que le moteur juge pour chaque pas (optimum/kombination.js) ; un mot tombe dès que sa source n'est pas lue, ou qu'il reste à confirmer (« Noch zu klären »)
const PRUEFT = [["Nachweise", ["Qualifikationen", "Mitarbeiter-Dokumente", "Schulungen", MEDIZIN_QUELLE], /Nachweis/], ["Ruhezeit", ["Wochenplan"], /Ruhezeit/], ["Fahrzeug", ["Fahrzeuge"], /Fahrzeug|Fahrer|Führerschein/], ["Bett", ["Unterkünfte"], /Bett|Unterkunft/]];
export function geprueft(V, sicht) {
  const fehlt = L(V && V.nichtGelesen), offen = L(sicht && sicht.klaeren).map((k) => s(k.text));
  return PRUEFT.filter(([, quellen, wort]) => !quellen.some((q) => fehlt.includes(q)) && !offen.some((t) => wort.test(t))).map(([wort]) => wort);
}

/** Le fil : le même geste sur plusieurs jours n'en fait qu'un ; `max` gestes au plus, puis ce qui est vérifié. `liste` : la ligne qui ouvre la liste entière
 *  (BesterPlanZeile), avec SES nombres — tous les pas s'il en manque ici, et ce qui reste à éclaircir ; tout est déjà sur le fil : "" (pas de ligne). */
export function planWeg(V, sicht, { jetzt = Date.now(), max = SCHRITTE_MAX } = {}) {
  const je = new Map(), zeilen = L(sicht && sicht.zeilen), klaeren = L(sicht && sicht.klaeren).length, gut = geprueft(V, sicht);
  for (const z of zeilen) { const id = [z.wer, ...L(z.tut), z.ort, z.zeit].join("|"); if (!je.has(id)) je.set(id, { id, z, tage: [] }); je.get(id).tage.push(z.tag); }
  const nr = (x) => Math.min(...x.tage.map((t) => (tagLesen(t, jetzt) || { nr: Infinity }).nr));
  const alle = [...je.values()].sort((a, b) => nr(a) - nr(b) || 0).map((x) => ({ id: x.id, wann: tageWort(x.tage, jetzt), ...geste(x.z), gut: false }));
  return { schritte: [...alle.slice(0, max), ...(gut.length ? [{ id: "geprueft", wann: tt("Geprüft"), was: gut.map((w) => tt(w)).join(", "), wo: "", gut: true }] : [])],
    liste: [alle.length > max ? `${tt("Alle")} ${zeilen.length} ${tt("Schritte")}` : "", klaeren ? `${tt("Noch zu klären")}: ${klaeren}` : ""].filter(Boolean).join(" · ") };
}

/** Ce qui reste après le plan : des heures, des Schichten que le moteur ne compte pas (les mots de la ligne de « Plan senden »), ou plus rien. */
function rest(o, ohne) {
  const nicht = !ohne ? "" : ohne.zahl === 1 ? tt("Nicht mitgerechnet: 1 Schicht ohne Person und ohne Funktion.") : `${tt("Nicht mitgerechnet")}: ${ohne.zahl} ${tt("Schichten ohne Person und ohne Funktion.")}`;
  return [o.minutenOffen > 0 ? `${o.stunden.offen} ${tt("blieben offen.")}` : "", nicht].filter(Boolean).join(" ") || tt("Danach ist diese Woche keine Schicht mehr offen.");
}

/**
 * @param R  ce que rend `besterPlanRechnen` ({ V, stand, titelVon }) ou null
 * @returns { art, ueber, zahl, einheit, satz, danach, schritte, liste, sicht, ohne, uebernehmbar } — `sicht` seulement pour « besser » (la pièce et son « Übernehmen » la prennent telle quelle)
 */
export function planKarte(R, { jetzt = Date.now(), mangel = null } = {}) {
  const V = R && R.V, stand = R && R.stand, basis = { ueber: tt("Smart · Vorschlag für diese Woche"), zahl: null, einheit: "", danach: "", schritte: [], liste: "", sicht: null, ohne: null, uebernehmbar: false };
  if (!V || V.gelesen !== true || !V.lage || !V.lage.danach) return { ...basis, art: "nicht", satz: V && V.grund ? tt(V.grund) : `${tt("Nicht gelesen")}: ${tt("Wochenplan")}` };
  const woche = L(stand && stand.weeks).find((w) => { try { return String(montagVon(w)) === montagHeute(jetzt); } catch { return false; } });
  const sicht = besterPlanSicht(V, { name: namenAus(stand), fahrzeug: fahrzeugeAus(stand), titelVon: (R && R.titelVon) || ((o) => o.titel), wochenTag: s(woche && woche.tag) }), ohne = ohneFunktionAus(stand, jetzt), ungeprueft = tt(ohneNachweise(V));
  if (sicht && sicht.art === "besser") {
    const o = V.optionen[0], [zahl, wort] = stundenGross(sicht.zahl), titel = sicht.titel ? `${alsVorschlag(tt(sicht.titel))}.` : "", dann = [rest(o, ohne), mangelWort(mangel), ungeprueft].filter(Boolean).join(" ");
    return { ...basis, art: "besser", zahl, einheit: wort ? `${tt(wort)} ${tt("mehr möglich")}` : tt("mehr möglich"), satz: titel || dann, danach: titel ? dann : "", ...planWeg(V, sicht, { jetzt }), sicht, ohne, uebernehmbar: !!gesteAus(V, sicht, { ruf: "probe" }) };
  }
  if (ohne) return { ...basis, art: "ohne", satz: tt(ohne.satz), danach: ungeprueft, ohne };   // jamais « der beste » à côté d'un trou que le moteur ne voit pas (josan.js)
  if (sicht) { const [zahl, wort] = stundenGross(V.lage.danach.stunden && V.lage.danach.stunden.offen); return { ...basis, art: "bester", zahl: wort ? zahl : null, einheit: wort ? `${tt(wort)} ${tt(zahl === "1" ? "bleibt offen" : "bleiben offen")}` : "", satz: mangel ? tt("Dafür ist niemand verfügbar.") : tt(sicht.satz), danach: [mangelWort(mangel), ungeprueft].filter(Boolean).join(" ") }; }
  return { ...basis, art: "voll", satz: tt(V.ueberblick || "Diese Woche ist jede Stunde besetzt. Nichts zu tun."), danach: ungeprueft };
}
