// ============================================================
//  C2-PS-INTERIEURS-3 · 22.12.2026 — LE CONTRAT des intérieurs dessinés (CONTRAT-INNEN-1222, clé planspiel:innen_modell_1222). PUR.
//  Un domaine rend : { frage, antwort?, leer?, verweigert?, achse: { art, stufen: [{ id, name, text?, moebel? }] }, objekte, nichtGelesen }.
//  stufen = les PIÈCES du bâtiment, dans l'ordre du travail ; objekte = ce qui se tient dans les pièces. Un objet :
//  { id, art, name, stufe, zustand, grund, verantwortlich, frist, stunden, links, bedingungen, fuenf, gesten } et, facultatif :
//   · kurz   ce que dit la deuxième ligne de son étiquette (« Do · 21:00 ») ; sinon son motif ;
//   · bild   de quoi le dessiner : Schicht { leute: ["da"|"offen"|"weg"|"leer"], nacht }, bett { plaetze, belegt } ;
//   · weg    son propre chemin : [{ name, text, zustand: "ja"|"offen"|"nein"|"ng"|"entfaellt", wer }] ;
//   · punkte plusieurs motifs : [{ titel, ursache, zustaendig, frist, stunden, schwere }] ; unter (sous-titre) ; innen { ziel, titel }.
//   · hand   l'objet tel que l'app le connaît { typ, id, status? … } : ses gestes « Übernehmen » se font dans la fiche (plan1222/hand/ausInnen.js).
//   · antwortFehlt   une personne : les ids de ses Schichten à venir sans réponse (refuser est une réponse) ; absent = réponses non lues (_w1.js).
//  stufe null = l'objet n'a pas de place à lui (une personne est dessinée dans sa Schicht) ; il s'ouvre par les liens.
//  worte (facultatif, sur le modèle) : les mots des quatre états quand « noch offen » serait faux, par exemple pour du passé ; tous les quatre.
//  Une pièce : moebel = l'un de MOEBEL ; text = ce qui s'y fait ; tafel = [{ kurz, anzahl }] (seulement des nombres lus).
// ============================================================
export const ARTEN = Object.freeze({ person: ["Person", "Personen"], schicht: ["Schicht", "Schichten"], baustelle: ["Baustelle", "Baustellen"], fahrzeug: ["Fahrzeug", "Fahrzeuge"], bett: ["Unterkunft", "Unterkünfte"], material: ["Material", "Materialien"],
  beleg: ["Beleg", "Belege"], dokument: ["Dokument", "Dokumente"], antrag: ["Antrag", "Anträge"], nachricht: ["Nachricht", "Nachrichten"], rechnung: ["Rechnung", "Rechnungen"], signal: ["Signal", "Signale"], pruefung: ["Prüfung", "Prüfungen"], projekt: ["Projekt", "Projekte"], ablauf: ["Ablauf", "Abläufe"] });
export const ZUSTAENDE = Object.freeze(["blockiert", "offen", "ohne", "ok"]);
export const MOEBEL = Object.freeze(["tafel", "buero", "telefon", "hof", "gleis", "akten", "betten", "regal", "bank", "schalter", "runde", "tresor", "fach", "pult"]);
export const ZUSTAND_WORT = Object.freeze({ blockiert: "kommt nicht weiter", offen: "noch offen", ohne: "ohne Stand", ok: "in Ordnung" });
export const zahlWort = (n, art) => { const w = ARTEN[art] || ["Eintrag", "Einträge"]; return `${n.toLocaleString("de-DE")} ${n === 1 ? w[0] : w[1]}`; };
const NACH_ART = { schicht: "gleis", baustelle: "gleis", fahrzeug: "hof", bett: "betten", material: "regal", person: "bank", nachricht: "telefon", signal: "tafel", projekt: "tafel", antrag: "schalter" };

/** Les écarts au contrat, en clair ; [] = tenu. Pour les bancs de chaque domaine. */
export function vertragFehler(m) {
  const f = [];
  if (!m || typeof m !== "object") return ["kein Modell"];
  if (typeof m.frage !== "string" || !m.frage.trim().endsWith("?")) f.push("frage");
  const st = m.achse && Array.isArray(m.achse.stufen) ? m.achse.stufen : null;
  if (!st) return [...f, "achse.stufen"];
  const ids = new Set(st.map((s) => s.id)); if (ids.size !== st.length) f.push("stufen doppelt");
  for (const s of st) if (s.moebel && !MOEBEL.includes(s.moebel)) f.push(`moebel ${s.moebel}`);
  const da = new Set();
  for (const o of Array.isArray(m.objekte) ? m.objekte : (f.push("objekte"), [])) {
    if (da.has(o.id)) f.push(`doppelt ${o.id}`); da.add(o.id);
    if (!ARTEN[o.art]) f.push(`${o.id}: art ${o.art}`);
    if (!ZUSTAENDE.includes(o.zustand)) f.push(`${o.id}: zustand ${o.zustand}`);
    if (o.stufe != null && !ids.has(o.stufe)) f.push(`${o.id}: stufe ${o.stufe}`);
    if (!o.name) f.push(`${o.id}: name`);
    if (o.zustand === "blockiert" && !o.grund) f.push(`${o.id}: blockiert ohne Grund`);
  }
  if (!Array.isArray(m.nichtGelesen)) f.push("nichtGelesen");
  return f;
}

const RANG = { blockiert: 0, offen: 1, ohne: 2, ok: 3 };
const tag = (f) => (typeof f === "string" && /^\d{2}\.\d{2}\.\d{4}/.test(f) ? f.slice(6, 10) + f.slice(3, 5) + f.slice(0, 2) : "9");
/** Les pièces dans l'ordre, chacune avec ses objets, le plus grave d'abord ; le meuble d'une pièce muette vient de ce qui s'y trouve. */
export function raeumeVon(m) {
  return m.achse.stufen.map((s, i) => {
    const objekte = m.objekte.filter((o) => o.stufe === s.id).sort((a, b) => RANG[a.zustand] - RANG[b.zustand] || tag(a.frist).localeCompare(tag(b.frist)));
    const je = {}; for (const o of objekte) je[o.art] = (je[o.art] || 0) + 1;
    const haupt = Object.entries(je).sort((a, b) => b[1] - a[1])[0], h = objekte.filter((o) => typeof o.stunden === "number");
    return { ...s, nr: i + 1, objekte, je, stunden: h.length ? Math.round(h.reduce((a, o) => a + o.stunden, 0) * 10) / 10 : null, moebel: s.moebel || (haupt && NACH_ART[haupt[0]]) || "buero",
      zu: objekte.some((o) => o.zustand === "blockiert") };
  });
}
/** La deuxième ligne d'une pièce : son étape et le nombre d'objets ; vide : pourquoi. */
export const zeileText = (r) => (r.schritt ? `${r.schritt}: ${r.objekte.length ? r.objekte.length.toLocaleString("de-DE") : r.leer || "gerade leer"}` : inhaltText(r));
/** « 7 Schichten, 2 Fahrzeuge » ; vide : pourquoi. */
export const inhaltText = (r) => (r.objekte.length ? Object.entries(r.je).map(([a, n]) => zahlWort(n, a)).join(", ") : r.leer || "gerade leer");
export const nichtGelesenText = (m) => (m.nichtGelesen || []).map((x) => (typeof x === "string" ? x : x && x.name)).filter(Boolean);
