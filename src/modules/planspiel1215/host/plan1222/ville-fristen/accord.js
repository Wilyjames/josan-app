// ============================================================
//  VILLE-FRISTEN — LA RELECTURE JUSTE AVANT, ET LE NOUVEL ACCORD (concept V2 §14.3, §16.8, G.15). PUR.
//  Branché dans hand/index.js (« Übernehmen », la seule main) et hand/HandUebernehmen.jsx ; clé planspiel:ville_fristen_1222.
//   · ce qui a changé est montré champ par champ (vorher → jetzt), rangé dans la ligne du tableau 16.8 qui s'applique ;
//   · un simple libellé garde l'accord ; tout le reste demande un nouveau Ja POUR CE PAS SEULEMENT, les autres gardent le leur ;
//   · un pas qui dépend d'un pas non accordé attend avec lui (« Plan senden » après « Ersatz », la place de voiture du remplaçant…).
//  La décision par ligne est celle de la V2 (v2/anschluss/neuberechnen.js entscheidung168), jamais une deuxième table.
// ============================================================
import { entscheidung168 } from "../../../../v2/anschluss/neuberechnen.js";

const txt = (v) => (v == null ? "" : String(v)).trim(), klein = (v) => txt(v).toLowerCase();
const Z = "zeit_quali", B = "bestand", F = "befund", R = "recht", L = "bezeichnung";
/** Champ de `lage` → [nom à l'écran (null : jamais montré tel quel), ligne 16.8]. */
const PERSON = { name: ["Eingeplant", Z], datum: ["Tag", Z], von: ["Beginn", Z], bis: ["Ende", Z], status: ["Zusage", F] };
const HAUS = { haus: ["Unterkunft", L], plaetze: ["Plätze", B], belegt: ["Belegt", B], person: ["Person", L], von: ["Ab", B], bis: ["Bis", B], bett: ["Bett", B] };
const FAHRT = { fahrt: ["Fahrt", Z], plaetze: ["Plätze", B], besetzt: ["Besetzt", B], dabei: ["Fährt schon mit", F], fahrer: ["Fahrer", L], fahrerId: [null, B] };
const REGLER = { heute: ["Jetzt eingestellt", F], darf: ["Dein Recht", R], art: [null, R], ok: [null, F], nein: ["Hinweis", F] };
const FELDER = {
  "plan.ersatz": { abwesender: ["Eingeplant", Z], funktion: ["Funktion", Z], datum: ["Tag", Z], uhrzeit: ["Uhrzeit", Z], baustelle: ["Baustelle", L], sid: [null, Z] },
  "plan.senden": { offen: ["Personen ohne aktuellen Plan", Z], namen: ["Geht an", Z] }, "schicht.bestaetigen": { ...PERSON, uhrzeit: ["Uhrzeit", Z], baustelle: ["Baustelle", L] },
  "fahrzeug.zuordnen": { fahrzeug: ["Fahrzeug", L], maId: [null, B], person: ["Fahrzeug ist bei", L], zweites: ["Schon ein Fahrzeug", B], schein: ["Führerschein", Z], tuev: ["TÜV", Z] },
  "fahrt.mitfahren": FAHRT, "fahrt.aussteigen": FAHRT, "fahrt.fahrer": FAHRT, "unterkunft.belegen": HAUS, "unterkunft.aendern": HAUS, "unterkunft.ausziehen": HAUS,
  "nachtrag.erfassen": { projekt: ["Projekt", L], gleiche: ["Gleiche Nachträge", F] }, "nachtrag.status": { betreff: ["Nachtrag", L], status: [null, F], stand: ["Stand", F], neu: ["Neuer Stand", L], weg: [null, F] },
  "antrag.entscheiden": { typ: ["Art", F], status: ["Stand", F], name: ["Person", L], recht: ["Dein Recht", R] }, "ln.anfordern": { titel: ["Baustelle", L], key: [null, Z], an: ["Geht an", Z], mahnungen: ["Erinnerungen", F] },
  "material.ausgeben": { artikel: ["Artikel", L], einheit: ["Einheit", B], bewegungen: ["Buchungen zu diesem Artikel", B], baustelleDa: ["Baustelle im Wochenplan", Z], geplant: ["Person dort eingeplant", Z] },
  "aufgabe.zuweisen": { gleiche: ["Gleiche offene Aufgaben", F] },
  "regler.vertretung": REGLER, "regler.soll": REGLER, "regler.frist": REGLER, "regler.selbst": REGLER, "regler.autonomie": REGLER,
};
/** Un champ caché ne montre jamais un identifiant : la phrase dit ce que cela veut dire. */
const STILL = { sid: ["Schicht", "eine andere als vorher"], maId: ["Fahrzeug", "jetzt bei jemand anderem"], fahrerId: ["Fahrer", "jetzt jemand anderes"], key: ["Baustelle", "eine andere als vorher"] };
const WORT = { bestaetigt: "zugesagt", abgelehnt: "abgelehnt", offen: "offen", genehmigt: "genehmigt", pruefung: "in Prüfung" };
export const wertText = (v) => { if (v === true) return "ja"; if (v === false) return "nein"; const t = txt(v), m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(t); return m ? `${m[3]}.${m[2]}.${m[1]}` : WORT[t] || t || "leer"; };

/** Les écarts entre deux états lus d'un même geste : [{ feld, name, alt, neu, zeile }]. Seuls les champs de `alt` sont comparés. */
export function aenderungenVon(art, alt, neu) {
  const T = FELDER[art] || {}, out = [], n = neu || {};
  for (const k of Object.keys(alt || {})) {
    if (klein(alt[k]) === klein(n[k])) continue;
    const [name, z0] = T[k] || ["Angabe", F], zeile = z0 === L && txt(alt[k]) && !txt(n[k]) ? B : z0;   // un nom devenu vide : l'objet n'est plus là
    out.push(name ? { feld: k, name, alt: wertText(alt[k]), neu: wertText(n[k]), zeile } : { feld: k, name: null, zeile });
  }
  // un changement caché n'est dit que s'il n'a pas de voisin visible qui le dise déjà
  const sichtbar = out.filter((x) => x.name), still = out.filter((x) => !x.name);
  if (still.some((x) => x.feld === "maId" || x.feld === "fahrerId")) for (const x of sichtbar) if (x.feld === "person" || x.feld === "fahrer") x.zeile = B;   // la personne derrière le nom a changé, pas son écriture
  if (sichtbar.length || !still.length) return sichtbar;
  return still.slice(0, 1).map((x) => { const [name, satz] = STILL[x.feld] || ["Stand", "anders als vorher"]; return { ...x, name, alt: "", neu: satz }; });
}
/** « gilt » : l'accord tient (rien, ou un simple libellé) ; « neu » : ce pas demande un nouveau Ja. */
export const accordVon = (aenderungen) => (entscheidung168((aenderungen || []).map((x) => x.zeile), { folgenGeaendert: true }) === "beibehalten" ? "gilt" : "neu");

/** `b` a-t-il un sens sans `a` ? Le plan envoyé, la case et la place du remplaçant dépendent du remplacement. */
export function haengtAb(a, b) {
  if (!a || !b || a === b || a.art !== "plan.ersatz") return false;
  const x = (a.aktion || a).werte || {}, y = (b.aktion || b).werte || {};
  if (b.art === "plan.senden") return txt(x.weekTag) === txt(y.weekTag);
  if (["weekTag", "block", "tag", "pi"].every((k) => txt(x[k]) !== "" && txt(x[k]) === txt(y[k]))) return true;
  return !!txt(x.ersatz) && [y.name, y.mitarbeiterName, y.fahrerName, y.empfaenger].some((n) => klein(n) === klein(x.ersatz));
}
/** Quels pas partent : prêts, non écartés, accordés, et dont l'appui part aussi. → { ids:Set, wartet:Map(id → titre du pas attendu) } */
export function wasGeht(schritte, { ohne = [], zugestimmt = [] } = {}) {
  const weg = new Set(ohne), ja = new Set(zugestimmt), ids = new Set(), wartet = new Map();
  for (const s of schritte || []) if (s.stand === "bereit" && !weg.has(s.id) && (s.accord !== "neu" || ja.has(s.id))) ids.add(s.id);
  for (let noch = true; noch;) { noch = false; for (const s of schritte || []) if (ids.has(s.id)) { const auf = schritte.find((a) => a !== s && !ids.has(a.id) && a.stand !== "erledigt" && haengtAb(a, s)); if (auf) { ids.delete(s.id); wartet.set(s.id, auf.titel); noch = true; } } }
  return { ids, wartet };
}
/** La phrase en tête quand la relecture a trouvé quelque chose ; "" : rien à dire. */
export function accordSatz(schritte, zugestimmt = []) {
  const neu = (schritte || []).filter((s) => s.accord === "neu"), offen = neu.filter((s) => s.stand === "bereit" && !zugestimmt.includes(s.id)).length, gilt = (schritte || []).filter((s) => s.stand === "bereit" && s.accord !== "neu").length;
  if (!neu.length) return "";
  const a = `${neu.length === 1 ? "Ein Schritt hat" : `${neu.length} Schritte haben`} sich seit deiner Prüfung geändert.`;
  const b = offen ? ` ${offen === 1 ? "Er braucht" : `${offen} brauchen`} ein neues Ja.` : "", c = gilt ? ` ${gilt === 1 ? "Ein Schritt gilt" : `${gilt} Schritte gelten`} weiter.` : "";
  return a + b + c;
}

/** Ce que la lage du geste ne dit pas encore et que 16.8 nomme : l'horaire et le lieu de la Schicht. */
export async function lageErgaenzen(art, w, p, lage) {
  if (!lage || (art !== "plan.ersatz" && art !== "schicht.bestaetigen") || typeof p.woche !== "function") return lage;
  const woche = await p.woche(w.weekTag), k = woche && Array.isArray(woche.blocks) ? woche.blocks[Number(w.block)] : null, d = k && k.days ? k.days[Number(w.tag)] : null;
  return d ? { ...lage, uhrzeit: txt(d.uhrzeit), baustelle: txt((k.titles || [])[Number(w.tag)]) } : lage;
}
