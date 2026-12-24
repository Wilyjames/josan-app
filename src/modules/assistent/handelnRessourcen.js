// ============================================================
//  JOSAN · FUHRPARK, KRAFTSTOFF UND MATERIAL, WIE MAN SPRICHT (A4, 24.12.2026) — clé `josan:zwilling_eins_1223` (appelés par handelnBuero.js seulement).
//
//  Essayé dans la vraie app : « Gib Max den Kleinwagen 8 » préparait une NOUVELLE « Den Kleinwagen 8 », « Lehn die Anfrage ab » citait le
//  Regelkreis, « Der Bus 5 ist wieder ganz » n'était pas compris. Ici ces phrases trouvent leur geste.
//
//  Presque tous montrent les faits et ouvrent l'écran : l'argent, la remise, l'état d'un véhicule restent une DÉCISION de la personne, là où
//  elle la prend déjà (la règle de handelnBueroMehr.js). Aucun droit ne change. Josan n'envoie rien à Lexoffice, jamais.
// ============================================================
import { STUFE } from "../../lib/assistent/auftraege.js";
import { ansichtenVon } from "../../lib/roles.js";
import { fahrzeugeImSatz, fahrzeugWort } from "../../lib/assistent/fahrzeugImSatz.js";
import { anzeigeTag, berlinTag } from "../../lib/dates.js";
import { personenImSatz } from "./handelnEmpfaenger.js";
import { txt, klein, homonym, maVon } from "./handelnBueroHilfe.js";

const WAGEN = "(?:\\p{L}*(?:fahrzeug|auto|wagen|transporter|bus|kombi|sprinter|bulli|vito|caddy|crafter)|lkw|pkw)";
const DING = /(?:funk|gsm|weste|helm|leucht|lampe|laterne|kabel|horn|hörner|flagge|kegel|bake|gitter|schild|megafon|akku|warnger|atws|koffer|werkzeug|erdung|absperr)\p{L}*/iu;
const B = "^(?:bitte\\s+)?", ab = (s) => new RegExp(B + s, "iu"), EINFACH = (s) => !/\?\s*$/u.test(s) && !/:\s/u.test(s);
/** « Gib Max Bescheid, dass der Bus später kommt » reste une nouvelle. */
const KEINE_GABE = /\b(?:bescheid|nachricht|aufgabe|info\p{L}*|dass|frei|weiter|durch)\b/iu;
const rolle = (k, r) => !!k && k.drole === r;
const sieht = (k, v) => { try { return (ansichtenVon(k && k.drole) || []).includes(v); } catch { return false; } };
const quelle = (welt, q) => (welt && welt.wissen ? welt.wissen[q] : null) || null;
const autosVon = (welt) => { const q = quelle(welt, "r_fuhrpark"); return q && Array.isArray(q.fahrzeuge) ? q.fahrzeuge : null; };
const hatWagen = (s, welt) => new RegExp(`(?:^|[^\\p{L}])${WAGEN}(?![\\p{L}])`, "iu").test(s) || fahrzeugeImSatz(s, autosVon(welt)).length > 0;
const nameVon = (o, id) => txt((maVon(o.welt).find((m) => txt(m.id) === txt(id)) || {}).name);
const oeffnen = (view, text) => ({ porte: "gehZu", args: { ziel: view, view }, text });
const NEUER = /\b(?:dem|den|der)\s+(?:neuen|neue)\b/iu;

/** « dem Neuen » : personne ne s'appelle ainsi, et Josan ne devine pas qui c'est. */
export const werIstNeu = (satz) => (NEUER.test(satz) ? "Josan weiß nicht, wen du mit „dem Neuen“ meinst. Sag bitte den Namen." : null);
/** « Gib Max den Kleinwagen 8 », « Gib ihm den Schlüssel » : une remise de véhicule, jamais une nouvelle. */
export const FAHRZEUG_GEBEN = ab(`(?:weise|gib|teile)\\b.*(?:(?:^|[^\\p{L}])${WAGEN}(?![\\p{L}])|schlüssel)`);
export const fahrzeugGeben = (s, welt, kontext) => EINFACH(s) && !KEINE_GABE.test(s) && (!/schlüssel/iu.test(s) || (sieht(kontext, "fzzuord") && !/wohnung|zimmer|unterkunft|haus|lager/iu.test(s)));

// ---- lire ce qui est dit -----------------------------------------------------------
function werIm(o) { const neu = werIstNeu(o.satz); const { personen, mehrdeutig } = personenImSatz(o.satz.replace(/:\s/u, " "), maVon(o.welt)); return mehrdeutig.length ? { halt: homonym(mehrdeutig) } : personen.length > 1 ? { halt: "Bitte nur eine Person nennen." } : { person: personen[0] || null, neu: personen[0] ? null : neu }; }
function autoIm(o) {
  const l = autosVon(o.welt); if (!l) return { halt: "Die Fahrzeuge sind nicht gelesen." };
  const f = fahrzeugeImSatz(o.satz, l); return f.length === 1 ? { f: f[0] } : { halt: f.length ? `Mehrere Fahrzeuge passen: ${f.slice(0, 5).map(fahrzeugWort).join(" · ")}. Nenn bitte das Kennzeichen.` : "Welches Fahrzeug? Nenn bitte das Kennzeichen oder den Namen aus der Fahrzeugliste." };
}
/** Le conducteur d'aujourd'hui : l'attribution datée, sinon la fiche (la règle de l'écran). */
async function fahrerHeute(o, f) { const { mitarbeiterFuerFahrzeugAm } = await import("../fuhrpark/logic.js"); const z = mitarbeiterFuerFahrzeugAm((quelle(o.welt, "r_fuhrpark") || {}).zuordnungen || [], f.id, berlinTag(o.jetzt)); return txt(z ? z.mitarbeiterId : f.mitarbeiterId); }
async function kopfVon(o, f) { const { statusInfo } = await import("../fuhrpark/logic.js"); const id = await fahrerHeute(o, f); return [["Fahrzeug", fahrzeugWort(f)], ["Status", statusInfo(f.status).label], ["Fährt heute", id ? nameVon(o, id) || "Name fehlt" : "niemand"]]; }

// ---- Fuhrpark --------------------------------------------------------------------------
async function wegnehmenLesen(o) {
  const l = autosVon(o.welt); if (!l) return { halt: "Die Fahrzeuge sind nicht gelesen." }; const p = werIm(o); if (p.halt || p.neu) return { halt: p.halt || p.neu };
  const genannt = fahrzeugeImSatz(o.satz, l); const da = []; for (const f of genannt.length ? genannt : l) if (!f.deletedAt) { const id = await fahrerHeute(o, f); if (id && (!p.person || id === p.person.maId)) da.push({ f, id }); }
  if (!p.person && !genannt.length) return { halt: "Wem soll das Fahrzeug weggenommen werden? Sag bitte den Namen oder das Fahrzeug." };
  if (!da.length) return { halt: p.person ? `${p.person.name} hat heute kein Fahrzeug.` : "Dieses Fahrzeug hat heute niemand." };
  return { zeilen: da.map(({ f, id }) => [nameVon(o, id) || "Name fehlt", fahrzeugWort(f)]), schritt: oeffnen("fzzuord", "„Auto ↔ Mitarbeiter“ öffnen; wegnehmen tust du dort") };
}
async function kaputtLesen(o) {
  const a = autoIm(o); if (a.halt) return a; const zeilen = await kopfVon(o, a.f);
  const [{ fahrzeugFrei }, { fahrzeugNutzungssperre }] = await Promise.all([import("../fuhrpark/planBedarf.js"), import("../fuhrpark/logic.js")]); const heute = berlinTag(o.jetzt), q = quelle(o.welt, "r_fuhrpark");
  const frei = q.fahrzeuge.filter((f) => f && !f.deletedAt && f.id !== a.f.id && !["werkstatt", "stillgelegt"].includes(f.status) && !fahrzeugNutzungssperre(f, new Date(`${heute}T12:00:00`)) && fahrzeugFrei({ fahrzeug: f, zuordnungen: q.zuordnungen || [], von: heute, bis: heute }));
  return { zeilen: [...zeilen, ["Heute frei", frei.length ? frei.slice(0, 5).map(fahrzeugWort).join(" · ") : "kein anderes Fahrzeug"]], schritt: oeffnen("fzereignis", "Die Ereignisse öffnen; die Panne trägst du dort ein") };
}
async function ganzLesen(o) {
  const a = autoIm(o); if (a.halt) return a; const zeilen = await kopfVon(o, a.f); const q = quelle(o.welt, "r_fuhrpark");
  const offen = Array.isArray(q.ereignisse) ? q.ereignisse.filter((e) => e && !e.deletedAt && e.typ === "panne" && e.fahrzeugId === a.f.id && e.panneStatus !== "erledigt" && e.status !== "erledigt") : null;
  zeilen.push(["Offene Pannen", offen === null ? "nicht gelesen" : offen.length ? offen.map((e) => (e.datum ? anzeigeTag(txt(e.datum).slice(0, 10)) : "ohne Datum")).join(" · ") : "keine"]);
  if (offen && !offen.length && !["werkstatt", "stillgelegt"].includes(a.f.status)) return { halt: "Dieses Fahrzeug ist in der App schon verfügbar. Es ist nichts zu ändern.", zeilen };
  return { zeilen, schritt: offen && offen.length ? oeffnen("fzereignis", "Die Ereignisse öffnen; die Panne schließt du dort ab") : oeffnen("fzliste", "Die Fahrzeugliste öffnen; den Status änderst du dort") };
}

// ---- Kraftstoff --------------------------------------------------------------------------
const lexLesen = async () => ({ zeilen: [["An Lexoffice", "Josan schickt nichts dorthin"]], schritt: oeffnen("fuel", "Kraftstoff öffnen; freigeben tust du dort, Beleg für Beleg") });
async function lohnLesen(o) { const p = werIm(o); if (p.halt || p.neu) return { halt: p.halt || p.neu }; return { zeilen: [["Person", p.person ? p.person.name : "nicht genannt"], ["Lohn", "Josan zieht nichts ab"]], schritt: oeffnen("fuel", "Kraftstoff öffnen; dort schlägst du den Abzug vor, die Lohnbuchhaltung prüft ihn") }; }

// ---- Material --------------------------------------------------------------------------------
const artName = (a) => txt(txt(a && a.name).replace(/\s*\([^)]*\)\s*$/u, "")) || txt(a && a.name);
const inventar = (welt) => { const q = quelle(welt, "r_material"); return q && Array.isArray(q.inventar) ? q.inventar.filter((a) => a && !a.deletedAt && !a.archiviert && txt(a.name)) : null; };
/** « Warnleuchten » dit « Warnleuchte » ; le nom le plus long gagne. */
function artikelIm(satz, welt) { const s = ` ${klein(satz).replace(/[^\p{L}\d]+/gu, " ")} `; const l = (inventar(welt) || []).filter((a) => new RegExp(` ${klein(artName(a)).replace(/[^\p{L}\d]+/gu, " ").trim()}\\p{L}{0,2} `, "u").test(s)); const max = Math.max(0, ...l.map((a) => artName(a).length)); return l.filter((a) => artName(a).length === max); }
const hatDing = (s, welt) => (DING.test(s) || artikelIm(s, welt).length > 0) && !hatWagen(s, welt);
const dingWort = (s) => (DING.exec(s) ? txt((new RegExp(`\\p{L}*${DING.source}`, "iu").exec(s) || [])[0]) : "");
export const MATERIAL_GEBEN = ab("(?:gib|händige?)\\b");
export const materialGeben = (s, welt) => EINFACH(s) && !KEINE_GABE.test(s) && hatDing(s, welt);
/** « eine Warnweste », « zehn Helme » : la quantité dite en mots. */
const ZAHL = { ein: 1, eine: 1, einen: 1, zwei: 2, drei: 3, vier: 4, fünf: 5, sechs: 6, sieben: 7, acht: 8, neun: 9, zehn: 10, zwölf: 12, zwanzig: 20 };
export const mitZiffern = (satz) => txt(satz).replace(/(^|\s)(eine[n]?|ein|zwei|drei|vier|fünf|sechs|sieben|acht|neun|zehn|zwölf|zwanzig)(?=\s+\p{L})/giu, (_, v, w) => `${v}${ZAHL[klein(w)]}`);
/** L'article dit n'est pas dans l'inventaire : la phrase le dit, avec son nom. */
export function artikelFehlt(satz, welt) { const inv = inventar(welt); if (!inv || artikelIm(satz, welt).length) return null; const w = dingWort(satz); return w ? `„${w}“ steht nicht im Material.${/^(?:bitte\s+)?(?:gib|händig|bestell|kauf|order|bereite)/iu.test(satz) ? " Leg den Artikel dort zuerst an." : ""}` : null; }
async function standVon(o, a) { const { artikelStand, traegerAnteile } = await import("../material/logic.js"); const B2 = quelle(o.welt, "r_material").bewegungen || []; const s = artikelStand(a, B2); const bei = Object.entries(s.jeBaustelle || {}).filter(([, m]) => m > 0).flatMap(([baustelle, menge]) => traegerAnteile(B2, { artikelId: a.id, baustelle, menge }).anteile.map((t) => ({ name: txt(t.name), menge: t.menge, ort: baustelle === "—" ? "" : baustelle }))); return { lager: s.imLager, bei }; }
const zahl = (n) => String(n).replace(".", ","); const beiWort = (l) => l.map((t) => `${zahl(t.menge)} bei ${t.name || "ohne Namen"}${t.ort ? ` (${t.ort})` : ""}`).join(" · ");
async function artikelZeilen(o) {
  if (!inventar(o.welt)) return { halt: "Das Material ist nicht gelesen." }; const l = artikelIm(o.satz, o.welt); const fehlt = artikelFehlt(o.satz, o.welt); if (fehlt) return { halt: fehlt };
  if (l.length !== 1) return { halt: l.length ? "Mehrere Artikel heißen so. Bitte im Material selbst auswählen." : "Welcher Artikel? Nenn ihn bitte so wie im Material." };
  const s = await standVon(o, l[0]); return { a: l[0], s, zeilen: [["Artikel", txt(l[0].name)], ["Im Lager", zahl(s.lager)], ["Ausgegeben", s.bei.length ? beiWort(s.bei) : "nichts"]] };
}
const defektLesen = async (o) => { const x = await artikelZeilen(o); return x.halt ? { halt: x.halt } : { zeilen: x.zeilen, schritt: oeffnen("material", /weg|verschwund|verlor|geklaut|gestohl/iu.test(o.satz) ? "Das Material öffnen; den Verlust buchst du dort" : "Das Material öffnen; den Schaden buchst du dort") }; };
const bestellenLesen = async (o) => { const x = await artikelZeilen(o); return x.halt ? { halt: `${x.halt} Bestellen kann die App nicht.` } : { zeilen: [...x.zeilen, ["Bestellen", "kann die App nicht"]], schritt: oeffnen("material", "Das Material öffnen; den neuen Bestand trägst du dort nach der Lieferung ein") }; };
async function zurueckLesen(o) {
  const inv = inventar(o.welt); if (!inv) return { halt: "Das Material ist nicht gelesen." }; const p = werIm(o); if (p.halt || p.neu) return { halt: p.halt || p.neu }; const l = artikelIm(o.satz, o.welt); const fehlt = artikelFehlt(o.satz, o.welt); if (fehlt) return { halt: fehlt };
  const q = quelle(o.welt, "r_material"), offen = (q.rueckgaben || []).filter((r) => r && r.status === "pruefung" && (!p.person || klein(r.maName) === klein(p.person.name)) && (!l.length || l.some((a) => a.id === r.artikelId))), pruefen = offen.length; const zeilen = [];
  if (pruefen) return { zeilen: offen.slice(0, 8).map((r) => [txt(r.maName) || "Ohne Namen", [`${zahl(r.menge)} × ${artName(inv.find((a) => a.id === r.artikelId)) || "Artikel"}`, txt(r.baustelle)].filter(Boolean).join(", ")]), schritt: oeffnen("matverfolgung", "Material-QR öffnen; die Rückgabe prüfst du dort") };
  for (const a of l.length ? l : inv) { const s = await standVon(o, a); const bei = s.bei.filter((t) => !p.person || klein(t.name) === klein(p.person.name)); if (bei.length) zeilen.push([txt(a.name), beiWort(bei)]); }
  if (!zeilen.length) return { halt: p.person ? `${p.person.name} hat ${l.length ? "das nicht" : "kein Material"}.` : "Davon ist gerade nichts ausgegeben." };
  return { zeilen: zeilen.slice(0, 8), schritt: oeffnen("matverfolgung", "Material-QR öffnen; die Rückgabe buchst du dort") };
}

const ZEIGEN = { stufe: STUFE.ZEIGEN, auftrag: "oeffnen" }, FZ = { ...ZEIGEN, recht: ["fuhrpark"] }, KF = { ...ZEIGEN, ansichten: ["fuel"], recht: ["kraftstoff"] }, MT = { ...ZEIGEN, recht: ["material"] };
export const GESTEN_RESSOURCEN = Object.freeze([
  { id: "fz_weg", titel: "Fahrzeug wegnehmen", ...FZ, ansichten: ["fzzuord"], re: ab("(?:nimm|entzieh\\S*|hol\\S*)\\s.*\\b(?:weg|ab|zurück)[.!]*$"), passt: (s, w) => EINFACH(s) && hatWagen(s, w), lesen: wegnehmenLesen },
  { id: "fz_kaputt", titel: "Panne eintragen", ...FZ, ansichten: ["fzereignis"], re: /\b(?:springt\s+nicht\s+an|kaputt|defekt|panne|liegen\s*geblieben|platten|streikt|qualmt)\b/iu, passt: (s, w, k) => rolle(k, "fuhrpark") && EINFACH(s) && !/^(?:wer|wie|was|wann|wo|welche|ist|hat|war|warum)/iu.test(s) && !/^(?:bitte\s+)?(?:schreib|schick|sag|informier)/iu.test(s) && hatWagen(s, w), lesen: kaputtLesen },
  { id: "fz_ganz", titel: "Fahrzeug wieder verfügbar", ...FZ, ansichten: ["fzliste"], re: /\b(?:wieder\s+(?:ganz|heil|fertig|da|in\s+ordnung|fahrbereit|ok|einsatzbereit)|repariert|aus\s+der\s+werkstatt\s+zurück)\b/iu, passt: (s, w) => EINFACH(s) && !/^(?:wer|wie|was|wann|wo|welche|ist|hat|war|warum|schreib|schick|sag)/iu.test(s) && hatWagen(s, w), lesen: ganzLesen },
  { id: "kf_lex", titel: "Belege an Lexoffice", ...KF, re: ab("(?:schick|send|lad|übertrag|buch|gib)\\S*\\s.*\\blex(?:office|ware)?\\b"), passt: EINFACH, lesen: lexLesen },
  { id: "kf_lohn", titel: "Abzug vom Lohn", ...KF, re: ab("(?:zieh|behalt)\\S*\\s.*\\b(?:lohn|gehalt)\\b.*\\b(?:ab|ein)[.!]*$"), passt: (s, w, k) => EINFACH(s) && (rolle(k, "kraftstoff") || /tank|sprit|kraftstoff/iu.test(s)), lesen: lohnLesen },
  { id: "mt_zurueck", titel: "Rückgabe buchen", ...MT, ansichten: ["matverfolgung"], re: ab("(?:(?:hol|nimm)\\S*\\s.*\\b(?:zurück|rückgaben?\\b.*\\ban)|(?:buch|prüf)\\S*\\s.*\\brückgaben?)[.!]*$"), passt: (s, w) => EINFACH(s) && (/rückgabe/iu.test(s) || hatDing(s, w) || /\bmaterial\b/iu.test(s)) && !hatWagen(s, w), lesen: zurueckLesen },
  { id: "mt_defekt", titel: "Schaden oder Verlust", ...MT, ansichten: ["material"], re: /\b(?:ist|sind)\s+(?:\S+\s+)?(?:weg|verschwunden|verloren(?:\s+gegangen)?|geklaut|gestohlen|kaputt|defekt)[.!]*$/iu, passt: (s, w) => EINFACH(s) && !/^(?:bitte\s+)?(?:wer|wie|was|wann|wo|welche|ist|hat|warum|schreib|schick|sag|frag|informier|gib)/iu.test(s) && hatDing(s, w), lesen: defektLesen },
  { id: "mt_bestellen", titel: "Material nachbestellen", ...MT, ansichten: ["material"], re: ab("(?:bestell|kauf|order)\\S*\\s"), passt: (s, w) => EINFACH(s) && hatDing(s, w), lesen: bestellenLesen },
]);
/** Une décision sur une Tankanfrage, dite avec ou sans le mot « Tank ». */
export const TANK_ENTSCHEIDEN = ab("(?:(?:lehn|bewillig|genehmig|prüf|entscheid)\\S*\\s.*anfragen?\\b|gib\\s.*anfragen?\\b.*\\bfrei\\b|(?:zahl|überweis)\\S*\\s.*(?:tankgeld|spritgeld)\\b)");
export const tankEntscheiden = (s, welt, k) => !/\?\s*$/u.test(s) && !/fahrzeug|auto|material|urlaub|stunden/iu.test(s) && (/tank|sprit|kraftstoff/iu.test(s) || rolle(k, "kraftstoff"));

const ohnePunkt = (s) => txt(s).replace(/[.!]+$/u, "");
/** La phrase est un ordre d'ici : ni une nouvelle à écrire, ni une question. `unterwegs.js` la laisse passer. */
export function ressourcenOrdre(roh, welt = null, kontext = null) {
  const s = ohnePunkt(roh); if (!s || s.length > 300) return false;
  return (FAHRZEUG_GEBEN.test(s) && fahrzeugGeben(s, welt, kontext)) || (MATERIAL_GEBEN.test(s) && materialGeben(s, welt)) || (TANK_ENTSCHEIDEN.test(s) && tankEntscheiden(s, welt, kontext)) || GESTEN_RESSOURCEN.some((g) => g.re.test(s) && g.passt(s, welt, kontext));
}
