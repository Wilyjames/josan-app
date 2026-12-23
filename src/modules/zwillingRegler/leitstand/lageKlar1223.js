// ============================================================
//  LAGE KLAR (C2-NICHT-GELESEN, 23.12.2026) — le Chef, devant la Lage : « nicht gemessen » partout, « tt ces erreurs ne doivent plus être ».
//  Un maillon sans heure jugée n'est pas une panne : les Schichten sont finies, la preuve arrive après. Ici, la RAISON que la
//  mesure perdait (wocheMessenVoll retire le maillon) devient une valeur et une phrase : combien d'heures attendent, quoi, qui.
//   warum.art : "wartet" (heures lues, rien encore jugé) · "nicht_geladen" (source tombée) · "kein_stundenbezug" (Bilanz sans
//               LV en heures) · "kommt" (semaine à venir) · "keine_schicht" (aucune Schicht finie)
//  Le calcul ne change pas : `gemessen` reste faux, donc ni perte, ni Engpass, ni Soll. Pas de clé : c'est un défaut. PUR.
// ============================================================

const R1 = (x) => Math.round(x * 10) / 10;
const txt = (v) => (v == null ? "" : String(v)).trim();
export const de = (iso) => (/^\d{4}-\d{2}-\d{2}/.test(txt(iso)) ? `${iso.slice(8, 10)}.${iso.slice(5, 7)}.${iso.slice(0, 4)}` : "");
export const viele = (n, ein, mehr) => `${n} ${n === 1 ? ein : mehr}`;

/** La raison d'un maillon non mesuré. `w` : { vorschau, geladen: {5,6}, stunden: {4,5,6} } de la mesure. */
export function gliedWarum(nr, w) {
  if (!w) return null;
  if (w.vorschau) return { art: "kommt", stunden: 0 };
  if (w.geladen && w.geladen[nr] === false) return { art: "nicht_geladen", stunden: 0 };
  const h = R1((w.stunden && w.stunden[nr]) || 0);
  if (nr === 7 && !(h > 0)) return { art: "kein_stundenbezug", stunden: 0 };
  return h > 0 ? { art: "wartet", stunden: h } : { art: "keine_schicht", stunden: 0 };
}

/** Plusieurs semaines : les heures qui attendent s'additionnent. */
export function warumDazu(a, b) {
  if (!b) return a;
  return a ? { ...a, stunden: Object.fromEntries([4, 5, 6, 7].map((nr) => [nr, (a.stunden[nr] || 0) + (b.stunden[nr] || 0)])) } : b;
}
/**
 * Sans aucune heure nachgewiesen, la Bilanz ne se juge pas (comme kettePremium/wahrheit.js) : sinon la Lage dit en rouge
 * « 415 Std. zu prüfen, 0 von 415 Std. in der Bilanz » alors que la preuve n'est pas encore due. Rend les heures qui attendent.
 */
export function bilanzWegnehmen(jeProjekt) {
  let h = 0;
  for (const m of Object.values(jeProjekt)) {
    const g = m.glieder[7];
    if (g && !(g.stunden - (g.offen || 0) > 0)) { h += g.stunden; delete m.glieder[7]; }
  }
  return h;
}

const WARTET = Object.freeze({
  4: ["warten auf die Meldung", "Eingetragen wird nach der Schicht, ob gearbeitet wurde. Das macht die Einsatzleitung."],
  5: ["warten auf den Nachweis", "Der Leistungsnachweis kommt nach der Schicht. Das LN-Management nimmt ihn an und prüft ihn."],
  6: ["warten auf die Freigabe", "Die Arbeitszeiten werden nach dem Leistungsnachweis geprüft und freigegeben. Das macht das Lohnbüro."],
  7: ["warten auf die Abrechnung", "Auf den Auftrag zählt, was nachgewiesen ist. Das prüft der Projektmanager."],
});
const NICHT_GELADEN = Object.freeze({ 5: "Die Leistungsnachweise wurden", 6: "Die Freigaben der Arbeitszeiten wurden" });
/**
 * La valeur et la phrase d'un maillon sans heure jugée ; null : maillon mesuré, ou raison inconnue (l'appelant garde son texte).
 * @returns { wert, kurz, satz }  wert : ce qui se lit dans la case ; kurz : sous le passage ; satz : une ligne entière
 */
export function gliedKlar(g, fmt) {
  const w = g && !g.gemessen ? g.warum : null;
  if (!w) return null;
  if (w.art === "wartet" && WARTET[g.nr]) {
    const [was, wer] = WARTET[g.nr];
    return { wert: fmt(0), kurz: `${fmt(w.stunden)} ${was}`, satz: `${fmt(w.stunden)} aus beendeten Schichten ${was}. ${wer}` };
  }
  if (w.art === "nicht_geladen") return { wert: "nicht geladen", kurz: "", satz: `${NICHT_GELADEN[g.nr] || "Diese Daten wurden"} nicht geladen. Bitte die Seite neu laden; bleibt es so, hilft der Administrator.` };
  if (w.art === "kein_stundenbezug") return { wert: "ohne LV-Stunden", kurz: "", satz: "Kein Auftrag dieser Woche hat Stunden im Leistungsverzeichnis, darum gibt es hier nichts abzurechnen. Die Positionen trägt der Projektmanager ein." };
  if (w.art === "kommt") return { wert: "kommt noch", kurz: "", satz: "Diese Woche hat noch nicht begonnen." };
  return { wert: fmt(0), kurz: "", satz: "Noch keine bestätigte Schicht ist zu Ende." };
}
/** Le modèle d'un maillon non mesuré dit aussi son module (GLIED_VIEW) ; la paie (6) n'est jamais ouverte d'ici. */
export const klarOeffnet = (nr) => nr !== 6 && nr >= 4;

export const plusTage = (iso, n) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
/**
 * Le Chef, 23.12 : la Lage dit 415 Std., le Planspiel 1.155,6 pour la même semaine. Le même calcul, deux fenêtres : ici « bis jetzt »
 * (Schichten finies), là-bas la semaine entière. Les deux se disent. `alles` : la même mesure (ketteVoll) sur la semaine entière.
 * null : la semaine est finie, les deux nombres sont le même.
 */
export function ganzeWoche(alles, jetzt) {
  const h = (k, nr) => { const g = k && k.glieder ? k.glieder[nr - 1] : null; return g && g.gemessen ? g.wirksam : null; };
  const a = { beauftragt: h(alles, 1), bestaetigt: h(alles, 3) }, j = { beauftragt: h(jetzt, 1), bestaetigt: h(jetzt, 3) };
  return a.beauftragt == null || a.beauftragt === (j.beauftragt || 0) ? null : { woche: a, jetzt: j };
}
export const ganzeWocheSatz = (g, fmt) => (!g ? "" : `Bis jetzt zählen nur beendete Schichten: ${fmt(g.jetzt.beauftragt || 0)} beauftragt, ${fmt(g.jetzt.bestaetigt || 0)} bestätigt. Ganze Woche: ${fmt(g.woche.beauftragt)} beauftragt, ${fmt(g.woche.bestaetigt || 0)} bestätigt.`);

/** La phrase d'une Baustelle : « Heute 4 Personen, 06:00 bis 16:00. Diese Woche 20 Schichten für 6 Personen. » */
export function projektStandSatz(s) {
  if (!s) return "";
  const w = s.woche, h = s.heute;
  if (!w.schichten) return "Diese Woche ist hier niemand eingeplant.";
  const zeit = h.von && h.bis ? `, ${h.von} bis ${h.morgen ? "morgen " : ""}${h.bis}` : "";
  return `${h.schichten ? `Heute ${viele(h.personen, "Person", "Personen")}${zeit}.` : "Heute ist hier niemand eingeplant."} Diese Woche ${viele(w.schichten, "Schicht", "Schichten")} für ${viele(w.personen, "Person", "Personen")}.`;
}

/** Les trois causes d'un bilan sans verdict : la marque, la phrase commune, le module qui la règle. */
export const BILANZ_GRUND = Object.freeze({
  erster_ln: { marke: "Wartet auf Leistungsnachweis", view: "ln", knopf: "Leistungsnachweise öffnen",
    satz: (n) => `${n === 1 ? "Für diese Baustelle" : `Für diese ${n} Baustellen`} ist noch kein Leistungsnachweis abgerechnet. Nach der Schicht nimmt das LN-Management ihn an, dann zählen die Stunden auf den Auftrag. Danach steht hier, ob der Auftrag reicht.` },
  lv_ohne_stunden: { marke: "Auftrag ohne Stunden", view: "projekte", knopf: "Projekte öffnen",
    satz: (n) => `${n === 1 ? "Diese Baustelle hat" : `Diese ${n} Baustellen haben`} im Leistungsverzeichnis keine Position in Stunden. Der Projektmanager trägt sie im Projekt ein.` },
  beginnt: { marke: "Hat noch nicht begonnen", view: null, knopf: "", satz: () => "Der Auftrag hat noch nicht begonnen. Gezählt wird ab dem ersten Tag." },
});
export const beginntSatz = (iso) => (de(iso) ? `Beginnt am ${de(iso)}.` : "");
