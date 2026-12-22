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
//  stufe null = l'objet n'a pas de place à lui (une personne est dessinée dans sa Schicht) ; il s'ouvre par les liens.
//  Une pièce : leerArt (facultatif) « erledigt » | « nichts » | « quelle » : pourquoi elle est vide ; moebel = l'un de MOEBEL ; text = ce qui s'y fait ; tafel = [{ kurz, anzahl }] (seulement des nombres lus).
// ============================================================
export const ARTEN = Object.freeze({ person: ["Person", "Personen"], schicht: ["Schicht", "Schichten"], baustelle: ["Baustelle", "Baustellen"], fahrzeug: ["Fahrzeug", "Fahrzeuge"], bett: ["Unterkunft", "Unterkünfte"], material: ["Material", "Materialien"],
  beleg: ["Beleg", "Belege"], dokument: ["Dokument", "Dokumente"], antrag: ["Antrag", "Anträge"], nachricht: ["Nachricht", "Nachrichten"], rechnung: ["Rechnung", "Rechnungen"], signal: ["Signal", "Signale"], pruefung: ["Prüfung", "Prüfungen"], projekt: ["Projekt", "Projekte"], ablauf: ["Ablauf", "Abläufe"],
  bereich: ["Bereich", "Bereiche"], schritt: ["Schritt", "Schritte"], auftrag: ["Auftrag", "Aufträge"], funktion: ["Funktion", "Funktionen"] });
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
export const nichtGelesenText = (m) => (m.nichtGelesen || []).map((x) => (typeof x === "string" ? x : x && x.name)).filter(Boolean);
/** Pourquoi une pièce est vide (audit du Chef, 22.12) : l'étape est faite, rien n'y est attendu, ou sa source n'est pas lue. */
export const LEER_WORT = Object.freeze({ erledigt: "erledigt", nichts: "nichts erwartet", quelle: "nicht gelesen" });   // pas « Quelle » : la ville réécrit ce mot partout (host/planspiel.gen.js)
/** `spaeter` = des objets se tiennent dans une pièce suivante. « erledigt » seulement si la pièce le dit, ou si le travail est passé plus loin. */
export function leerArt(s, spaeter) {
  if (s.leerArt) return s.leerArt;
  const t = `${s.leer || ""} ${s.leerSatz || ""}`;
  if (/nicht (alles )?gelesen|sieht nur|nur für .* lesbar/i.test(t)) return "quelle";
  if (/(^|\s)(jedes?|jeder|alles?) /i.test(t)) return "erledigt";
  return spaeter && /Gerade hält hier/.test(t) && !/abfahrt|einsatz/i.test(s.name) ? "erledigt" : "nichts";
}
/** La porte d'une pièce arrêtée : la cause et le rôle qui l'ouvre, du plus grave ; `mehr` = les autres arrêts. */
export const rolleVon = (o) => o.verantwortlich || (o.tuer && o.tuer.wer) || (o.punkte && o.punkte[0] && o.punkte[0].zustaendig) || null;
function haltVon(objekte) {
  const h = objekte.filter((o) => o.zustand === "blockiert"); if (!h.length) return null;
  return { objekte: h, grund: h[0].kurz || h[0].grund, wer: [...new Set(h.map(rolleVon).filter(Boolean))], mehr: h.length - 1 };
}
/** Les pièces dans l'ordre, chacune avec ses objets, le plus grave d'abord ; le meuble d'une pièce muette vient de ce qui s'y trouve. */
export function raeumeVon(m) {
  const ng = nichtGelesenText(m), letzte = m.achse.stufen.reduce((n, s, i) => (m.objekte.some((o) => o.stufe === s.id) ? i : n), -1);
  return m.achse.stufen.map((s, i) => {
    const objekte = m.objekte.filter((o) => o.stufe === s.id).sort((a, b) => RANG[a.zustand] - RANG[b.zustand] || tag(a.frist).localeCompare(tag(b.frist)));
    const je = {}; for (const o of objekte) je[o.art] = (je[o.art] || 0) + 1;
    const haupt = Object.entries(je).sort((a, b) => b[1] - a[1])[0], h = objekte.filter((o) => typeof o.stunden === "number");
    return { ...s, nr: i + 1, objekte, je, stunden: h.length ? Math.round(h.reduce((a, o) => a + o.stunden, 0) * 10) / 10 : null, moebel: s.moebel || (haupt && NACH_ART[haupt[0]]) || "buero",
      zu: objekte.some((o) => o.zustand === "blockiert"), halt: haltVon(objekte), leerArt: objekte.length ? undefined : leerArt(s, letzte > i), ng };
  });
}
/** La deuxième ligne d'une pièce : son étape et le nombre d'objets ; vide : pourquoi. */
export const zeileText = (r) => (r.schritt ? `${r.schritt}: ${r.objekte.length ? r.objekte.length.toLocaleString("de-DE") : LEER_WORT[r.leerArt]}` : inhaltText(r));
/** « 7 Schichten, 2 Fahrzeuge » ; vide : pourquoi. */
export const inhaltText = (r) => (r.objekte.length ? Object.entries(r.je).map(([a, n]) => zahlWort(n, a)).join(", ") : LEER_WORT[r.leerArt]);
/** La raison entière d'une pièce vide, pour sa fiche. */
export function leerText(r) {
  const w = LEER_WORT[r.leerArt], t = [r.leerSatz, r.leer].find((x) => x && !/^(gerade leer|nicht gelesen|leer, nicht alles gelesen)$/.test(x));
  const quelle = r.leerArt === "quelle" && r.ng.length ? `${r.ng.slice(0, 3).join(", ")}${r.ng.length > 3 ? ` und ${r.ng.length - 3} weitere` : ""}` : null;
  return [`${w[0].toUpperCase()}${w.slice(1)}`, quelle || t || (r.leerArt === "erledigt" ? "hier ist alles durch" : "hier steht gerade nichts an")].join(": ");
}
