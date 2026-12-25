// ============================================================
//  PLANSPIEL-FASSUNG · JOSAN ANTWORTET IN DER STADT — LE MESSAGE (page ↔ app). PUR. Rien n'est écrit, rien n'est ouvert d'ici.
//    page → app : { art: "josan-hier", nr, text, fall?: { id, titel }, hier?: { haus, name, raum?, tag?, dossier?, faelle? } }      hier : was auf dem Schirm steht (hier1225.js ; clé zwilling:wily_antwortet_1225)
//    app → page : { von: "josan-app", art: "josan-hier-stand", nr, stand: "liest" }      reçue ; la réponse se calcule
//                 { …, stand: "antwort", antwort: ANTWORT }
//                 Derselbe nr kann mehrmals kommen : zuerst die Karte, dann « Ausgeführt ». fragen[].haupt : der volle Knopf ; ein Druck schickt `frage` zurück.
//    page → app : { art: "josan-hier-fragen-lesen", hier? }      app → page : { von: "josan-app", art: "josan-hier-fragen", fragen: [3 textes] }
//                 { …, stand: "nein" }      la ville ne sait pas répondre à cela : la page ouvre l'assistant, comme avant (josan/anschluss.js)
//    ANTWORT : { titel, saetze: [texte], karten: [{ name, zahl, zeilen: [texte] }], grenzen: [texte], knoepfe: [{ text, ziel }], fragen: [{ text, frage }],
//                quelle: { art, haus?, raum? }, gelesen: ISO | null, alt: true quand c'est une ancienne lecture }
//      zeig? : { fall } | { haus } : la page y va d'elle-même, sans bouton (clé zwilling:stadt_sprechen_1224, seite/stadt-sprechen.js)
//      ziel : { fall } | { ausfall: { wie, name } } | { haus, raum? } | { motor: 0…8 } : ce que la page sait ouvrir elle-même (seite/josan.js#ziel).
//  La réponse vient du cerveau de Josan (josan/antwort.js, compte 4), sur la lecture que la page montre : même lecture, même calcul, même nombre.
// ============================================================
import { hierRein } from "./hier1225.js";
export const FRAGE = "josan-hier", STAND = "josan-hier-stand", MARKE = "josan-planspiel-josan-an", FRAGE_MAX = 300, FRAGEN_LESEN = "josan-hier-fragen-lesen", FRAGEN = "josan-hier-fragen";
const L = (x) => (Array.isArray(x) ? x : []), T = (x, n) => (typeof x === "string" ? x.trim().slice(0, n) : "");

/** Relue champ par champ. null : ce n'est pas une question de la page. */
export function frageRein(d) {
  if (!d || typeof d !== "object" || d.art !== FRAGE || typeof d.text !== "string" || !Number.isFinite(d.nr)) return null;
  const text = d.text.replace(/\s+/g, " ").trim(), f = d.fall; if (!text || text.length > FRAGE_MAX) return null;
  return { nr: d.nr, text, fall: f && typeof f === "object" && typeof f.id === "string" && /^[a-z0-9][a-z0-9._:-]{0,119}$/i.test(f.id) ? { id: f.id, titel: T(f.titel, 200) } : null, ...(d.hier ? { hier: hierRein(d.hier) } : {}) };
}
function zielRein(z) {
  if (!z || typeof z !== "object") return null;
  if (typeof z.fall === "string" && z.fall) return { fall: z.fall };
  if (z.ausfall && ["person", "fahrzeug"].includes(z.ausfall.wie) && T(z.ausfall.name, 200)) return { ausfall: { wie: z.ausfall.wie, name: T(z.ausfall.name, 200) } };
  if (Number.isInteger(z.motor) && z.motor >= 0 && z.motor <= 8) return { motor: z.motor };
  return typeof z.haus === "string" && z.haus ? { haus: z.haus, ...(T(z.raum, 80) ? { raum: T(z.raum, 80) } : {}) } : null;
}
/** La réponse de Josan ({ saetze, gesten, vorschlaege }) → ce que la page montre. null : rien à dire, donc l'assistant. */
export function formen(f, { quelle, gelesen, alt = false, dazu = [] }) {
  // le cas ouvert a déjà sa page dans la ville, avec les heures de toute l'équipe : pas une deuxième carte ici
  const s = L(f && f.saetze).filter((x) => x && x.block !== "zwilling_fall"), kopf = s.find((x) => x.kopf && T(x.text, 900)); if (!kopf) return null;
  const rest = s.filter((x) => x !== kopf), karten = rest.filter((x) => x.karte).map((x) => ({ name: T(x.karte.name, 300), zahl: T(x.karte.pastille, 60), zeilen: String(x.karte.zeile || "").split("\n").map((z) => T(z, 500)).filter(Boolean) }));
  const knoepfe = L(f.gesten).flatMap((g) => { const z = zielRein(g && g.ziel); return z ? [{ text: T(g.text, 200).replace(/^Im Planspiel öffnen: /, "Öffnen: "), ziel: z }] : []; });
  return { titel: T(kopf.text, 900), saetze: rest.filter((x) => !x.karte && !x.grenze).map((x) => T(x.text, 900)).filter(Boolean), karten, grenzen: [...dazu, ...rest.filter((x) => x.grenze).map((x) => T(x.text, 900))].filter(Boolean),
    knoepfe, fragen: L(f.vorschlaege).flatMap((v) => (v && T(v.text, 200) && T(v.frage, FRAGE_MAX) ? [{ text: T(v.text, 200), frage: T(v.frage, FRAGE_MAX) }] : [])), quelle, gelesen: Number.isFinite(gelesen) ? new Date(gelesen).toISOString() : null, alt };
}
