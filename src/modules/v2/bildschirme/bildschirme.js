// ============================================================
//  V2 · BILDSCHIRME · bildschirme.js (compte 2, fenêtre C2-AUDIT-02-03, 19.12.2026) — les quatre écarts du chapitre 02
//  (« Ce que montrent les écrans ») relevés par docs/plan-1217/audit/AUDIT-02-03.md, que zeit/lage.js ne couvre pas :
//   2.1 Entscheidungen & Abläufe · ablaeufeNachDossier : les étapes ouvertes regroupées par dossier ; processus, étapes
//       et décisions comptés SÉPARÉMENT, jamais additionnés ; une étape sans échéance n'est jamais « verspätet ».
//   2.1 Mein digitaler Zwilling · dreiListen : « meine fälligen Pflichten », « geteilte Blockaden, die meine Hilfe
//       brauchen », « weitere sichtbare Fälle » — trois comptes indépendants, aucun total.
//   2.4 Prognose gegen Ist · prognoseGegenIst : la prévision comparée SÉPARÉMENT au plan relu plus tard et à l'exécution
//       documentée ; on dit laquelle des deux est disponible ; les deux écarts ne sont jamais fondus.
//   2.5 Limites de la photographie · katalogeVergleichen : deux inventaires (actions, lignes de catalogue, entrées
//       d'autonomie) comparés par IDENTIFIANTS ; une quote seulement si unité et filtre sont les mêmes.
//  Rien lu → « nicht gelesen » ; rien de mesurable → « nicht gemessen » ; jamais 0 inventé. Aucun nom de personne :
//  les entrées portent des identifiants et des profils. Dates en jours ISO (AAAA-MM-JJ, jour de Berlin donné par l'hôte).
//  PUR : aucun import, aucune horloge, aucune clé (la porte est ./schalter.js, concept:v2_bildschirme_1219, AUS).
// ============================================================

export const NICHT_GELESEN = "nicht gelesen";
export const NICHT_GEMESSEN = "nicht gemessen";

const txt = (v) => (v == null ? "" : String(v)).trim();
const ISO = /^\d{4}-\d{2}-\d{2}$/;
const istTag = (v) => typeof v === "string" && ISO.test(v);
const zahl = (v) => (typeof v === "number" && Number.isFinite(v) ? v : null);
const de = (x) => (Math.round(x * 10) / 10).toLocaleString("de-DE", { maximumFractionDigits: 1 });
const mehr = (n, eins, viele) => `${n} ${n === 1 ? eins : viele}`;

// ------------------------------------------------------------ 2.1 · Entscheidungen & Abläufe
export const ARTEN = Object.freeze(["prozess", "schritt", "entscheidung"]);

/**
 * @param eintraege [{ id, art: "prozess"|"schritt"|"entscheidung", dossier?, ablauf?, faelligAm?: "AAAA-MM-JJ", erledigt? }]
 * @param o.heute   le jour de Berlin (AAAA-MM-JJ) ; absent → « verspätet » non mesuré
 * → { stand, prozesse, schritte: { offen, verspaetet, ohneFrist }, entscheidungen: {…}, dossiers: [...], ohneDossier, text }
 */
export function ablaeufeNachDossier(eintraege, { heute = null } = {}) {
  if (!Array.isArray(eintraege)) return { stand: NICHT_GELESEN, text: `Abläufe ${NICHT_GELESEN}`, dossiers: [] };
  const offen = eintraege.filter((e) => e && txt(e.id) && ARTEN.includes(e.art) && e.erledigt !== true);
  const messbar = istTag(heute);
  const spaet = (e) => (messbar && istTag(e.faelligAm) ? e.faelligAm < heute : false);
  const zaehlen = (art) => {
    const l = offen.filter((e) => e.art === art);
    return { offen: l.length, verspaetet: messbar ? l.filter(spaet).length : null, ohneFrist: l.filter((e) => !istTag(e.faelligAm)).length };
  };
  const prozesseIds = new Set([...offen.filter((e) => e.art === "prozess").map((e) => txt(e.id)), ...offen.filter((e) => e.art !== "prozess" && txt(e.ablauf)).map((e) => txt(e.ablauf))]);
  const gruppen = new Map();
  for (const e of offen) {
    if (e.art === "prozess") continue;
    const d = txt(e.dossier);
    if (!d) continue;
    if (!gruppen.has(d)) gruppen.set(d, { dossier: d, schritte: 0, entscheidungen: 0, verspaetet: messbar ? 0 : null, ablaeufe: new Set(), ids: [] });
    const g = gruppen.get(d);
    g[e.art === "schritt" ? "schritte" : "entscheidungen"] += 1;
    if (messbar && spaet(e)) g.verspaetet += 1;
    if (txt(e.ablauf)) g.ablaeufe.add(txt(e.ablauf));
    g.ids.push(txt(e.id));
  }
  const dossiers = [...gruppen.values()]
    .map((g) => ({ dossier: g.dossier, schritte: g.schritte, entscheidungen: g.entscheidungen, verspaetet: g.verspaetet, prozesse: g.ablaeufe.size, ids: g.ids.sort() }))
    .sort((a, b) => (b.verspaetet ?? 0) - (a.verspaetet ?? 0) || (a.dossier < b.dossier ? -1 : a.dossier > b.dossier ? 1 : 0));
  const schritte = zaehlen("schritt"), entscheidungen = zaehlen("entscheidung");
  const ohneDossier = offen.filter((e) => e.art !== "prozess" && !txt(e.dossier)).length;
  const sp = (z) => (z.verspaetet == null ? `verspätet ${NICHT_GEMESSEN}` : `${z.verspaetet} verspätet`);
  return {
    stand: "gelesen", prozesse: prozesseIds.size, schritte, entscheidungen, dossiers, ohneDossier,
    text: [`${mehr(schritte.offen, "offener Schritt", "offene Schritte")} · ${sp(schritte)}`,
      `${mehr(entscheidungen.offen, "offene Entscheidung", "offene Entscheidungen")} · ${sp(entscheidungen)}`,
      `${mehr(prozesseIds.size, "Ablauf", "Abläufe")}`, `${mehr(dossiers.length, "Dossier", "Dossiers")}${ohneDossier ? ` · ${ohneDossier} ohne Dossier` : ""}`].join(" · "),
  };
}

// ------------------------------------------------------------ 2.1 · Mein digitaler Zwilling, trois listes
export const LISTEN = Object.freeze([
  { key: "faellig", titel: "Meine fälligen Pflichten" },
  { key: "hilfe", titel: "Geteilte Blockaden, die meine Hilfe brauchen" },
  { key: "weitere", titel: "Weitere sichtbare Fälle" },
]);

/**
 * @param punkte [{ id, profil (porteur), blockiert?, hilfeVon?: [profil], faelligAm?, erledigt? }]
 * @param o.ich   les profils du compte (ids) ; o.heute le jour de Berlin
 * → { stand, listen: [{ key, titel, anzahl, ids }], text }   — trois comptes, jamais additionnés.
 */
export function dreiListen(punkte, { ich = [], heute = null } = {}) {
  const meine = new Set((Array.isArray(ich) ? ich : [ich]).map(txt).filter(Boolean));
  if (!Array.isArray(punkte) || !meine.size) {
    return { stand: NICHT_GELESEN, listen: LISTEN.map((l) => ({ ...l, anzahl: null, ids: [] })), text: `Eigene Aufgaben ${NICHT_GELESEN}` };
  }
  const messbar = istTag(heute);
  const auf = { faellig: [], hilfe: [], weitere: [] };
  for (const p of punkte) {
    if (!p || !txt(p.id) || p.erledigt === true) continue;
    const eigen = meine.has(txt(p.profil));
    const hilfe = !eigen && p.blockiert === true && (Array.isArray(p.hilfeVon) ? p.hilfeVon : []).map(txt).some((x) => meine.has(x));
    if (eigen && messbar && istTag(p.faelligAm) && p.faelligAm <= heute) auf.faellig.push(txt(p.id));
    else if (hilfe) auf.hilfe.push(txt(p.id));
    else auf.weitere.push(txt(p.id));
  }
  const listen = LISTEN.map((l) => ({ ...l, anzahl: l.key === "faellig" && !messbar ? null : auf[l.key].length, ids: auf[l.key].sort() }));
  return { stand: "gelesen", listen, text: listen.map((l) => `${l.titel}: ${l.anzahl == null ? NICHT_GEMESSEN : l.anzahl}`).join(" · ") };
}

// ------------------------------------------------------------ 2.4 · Prognose gegen Ist, deux références
const VERGLEICHE = Object.freeze([
  { key: "plan", titel: "gegen den später gelesenen Plan" },
  { key: "ausfuehrung", titel: "gegen die dokumentierte Ausführung" },
]);

/**
 * @param o.prognose     { stunden, woche } la prévision gardée ; absente → « keine Prognose gespeichert »
 * @param o.plan         { stunden, gelesen } le plan relu après coup
 * @param o.ausfuehrung  { stunden, gelesen } l'exécution documentée
 * @param o.abgeschlossen la semaine est-elle close ? sinon aucune comparaison
 * @param o.einheit      l'unité des valeurs dans les textes (défaut « Std. » ; « Schichten », « Personen » pour les cartes de la Vorausblick)
 * → { stand, vergleiche: [{ key, titel, stand, abweichung, text }], verfuegbar: [key], text }
 */
export function prognoseGegenIst({ prognose = null, plan = null, ausfuehrung = null, abgeschlossen = false, einheit = "Std." } = {}) {   // einheit (20.12, concept:v2_prognose_ist_1220) : défaut « Std. » = la sortie d'hier, au caractère près
  const p = prognose && zahl(prognose.stunden);
  if (p == null) return { stand: "keine_prognose", vergleiche: [], verfuegbar: [], text: "Keine Prognose gespeichert" };
  if (abgeschlossen !== true) return { stand: "offen", vergleiche: [], verfuegbar: [], text: "Woche noch nicht abgeschlossen · kein Vergleich" };
  const quellen = { plan, ausfuehrung };
  const vergleiche = VERGLEICHE.map(({ key, titel }) => {
    const q = quellen[key];
    const ist = q && q.gelesen === true ? zahl(q.stunden) : null;
    if (ist == null) return { key, titel, stand: NICHT_GELESEN, abweichung: null, text: `${titel}: ${NICHT_GELESEN}` };
    const ab = Math.round((ist - p) * 10) / 10;
    return { key, titel, stand: "verglichen", abweichung: ab, text: `${titel}: Prognose ${de(p)} ${einheit} · Ist ${de(ist)} ${einheit} · Abweichung ${ab > 0 ? "+" : ""}${de(ab)} ${einheit}` };
  });
  const verfuegbar = vergleiche.filter((v) => v.stand === "verglichen").map((v) => v.key);
  const wer = verfuegbar.length === 2 ? "beide Vergleiche verfügbar" : verfuegbar.length === 1 ? `nur ${VERGLEICHE.find((v) => v.key === verfuegbar[0]).titel} verfügbar` : "kein Vergleich verfügbar";
  return { stand: verfuegbar.length ? "verglichen" : NICHT_GELESEN, vergleiche, verfuegbar, text: `${wer} · getrennt, nie zusammengezählt` };
}

// ------------------------------------------------------------ 2.5 · inventaires comparés par identifiants
/**
 * @param a, b { name, einheit, filter?, stand?, ids: [string] }
 * → { stand, gemeinsam, nurA, nurB, quote: { wert, text } , hinweise: [...], text }
 */
export function katalogeVergleichen(a, b) {
  const lesbar = (k) => k && Array.isArray(k.ids) && txt(k.einheit);
  if (!lesbar(a) || !lesbar(b)) return { stand: NICHT_GELESEN, gemeinsam: null, nurA: null, nurB: null, quote: { wert: null, text: NICHT_GEMESSEN }, hinweise: [], text: `Inventar ${NICHT_GELESEN}` };
  const A = new Set(a.ids.map(txt).filter(Boolean)), B = new Set(b.ids.map(txt).filter(Boolean));
  const gemeinsam = [...A].filter((x) => B.has(x)).length;
  const nurA = A.size - gemeinsam, nurB = B.size - gemeinsam;
  const hinweise = [];
  if (txt(a.einheit) !== txt(b.einheit)) hinweise.push(`Einheiten verschieden: ${txt(a.einheit)} / ${txt(b.einheit)}`);
  if (txt(a.filter) !== txt(b.filter)) hinweise.push(`Filter verschieden: ${txt(a.filter) || "ohne"} / ${txt(b.filter) || "ohne"}`);
  if (txt(a.stand) !== txt(b.stand)) hinweise.push(`Stand verschieden: ${txt(a.stand) || "unbekannt"} / ${txt(b.stand) || "unbekannt"}`);
  const vergleichbar = txt(a.einheit) === txt(b.einheit) && txt(a.filter) === txt(b.filter) && A.size > 0;
  const quote = vergleichbar
    ? { wert: Math.round((gemeinsam / A.size) * 1000) / 10, text: `${gemeinsam} von ${A.size} ${txt(a.einheit)} aus „${txt(a.name)}“ auch in „${txt(b.name)}“` }
    : { wert: null, text: `keine Abdeckungsquote: ${A.size ? "Einheit oder Filter verschieden" : "leeres Inventar"}` };
  return { stand: "gelesen", gemeinsam, nurA, nurB, quote, hinweise,
    text: `${gemeinsam} gemeinsame Kennungen · ${nurA} nur in „${txt(a.name)}“ · ${nurB} nur in „${txt(b.name)}“` };
}
