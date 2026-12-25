// ============================================================
//  DER ZWILLING LÖST · DAS REGISTER (JUMEAU-1, 24.12.2026). PUR : quelles solutions pour une cause, un profil et ces lignes. Contrat : vertrag.js.
//  Les fichiers u-<domaine>.js se trouvent tout seuls : une fenêtre ajoute son fichier et n'écrit rien ici.
//  Jamais une fenêtre sans bouton : chaque cause a au moins « Aufgabe an … » (u-aufgabe.js), et ce bouton devient le principal quand le profil ne peut pas écrire lui-même.
// ============================================================
import { darfSchreiben, schreibRechteAktuell } from "../../roles.js"; import { darfPlanen, ENTSCHEIDET, nurPlaner, planungNurAn, teiltZu } from "../planungNur1225.js";
import { ersatzVorschlag } from "./u-ersatz.js";
import { aufgabeFuer, weitereFuer } from "./u-aufgabe.js"; import { dossierAn } from "./beweis-lauf.js";
import { folgeNach } from "./gelernt.js";
import { gemeintVon, jedeEinmal, seitenIds } from "./meldung.js";
import { URSACHEN, dingeRein, felder, loesungFehler } from "./vertrag.js";

let DATEIEN = {}; try { DATEIEN = import.meta.glob(["./u-*.js", "!./u-*-tueren.js", "!./u-aufgabe.js"], { eager: true }); } catch { /* sans Vite (un banc Node) : loesungenSetzen */ }
const aus = (dateien) => Object.values(dateien).flatMap((m) => (m && Array.isArray(m.LOESUNGEN) ? m.LOESUNGEN : []));
let ALLE = null;
/** Toutes les solutions écrites ; une solution fautive est laissée de côté et dite. */
export function alleLoesungen() {
  if (ALLE) return ALLE; const da = new Set();
  return (ALLE = aus(DATEIEN).filter((l) => { const f = loesungFehler(l); if (!f.length && da.has(l.id)) f.push(`${l.id}: doppelt`); if (f.length) { console.warn("[zwilling-loesen]", f.join(" · ")); return false; } da.add(l.id); return true; }));
}
/** Pour les bancs. */
export const loesungenSetzen = (l) => { ALLE = l; };

/** `wer.liest` : nur rechnen lassen, was ein Vorschlag wäre (ausfuehren.js#wissenLesen) ; ein Druck trägt das nie. */
const zu = (l, wer) => !!l && !darfPlanen(wer.drole) && nurPlaner(l.porte);
export const darf = (l, wer) => { try { return (wer.liest === true || !zu(l, wer)) && (!l.darf || !!l.darf(wer)) && (l.recht === null || l.recht.some((r) => darfSchreiben(r, wer.drole, wer.schreibRechte || schreibRechteAktuell() || undefined))); } catch { return false; } };
/** Was hier nur die Einsatzleitung entscheidet (planungNur1225.js), für ein Profil, das nicht plant. */
const zuVon = (ursache, l1, wer) => (darfPlanen(wer.drole) ? [] : alleLoesungen().filter((l) => zu(l, wer) && l1.some((d) => d.u === l.ursache)).map((l) => ({ loesung: l, dinge: passend(l, l1.filter((d) => d.u === l.ursache), wer) })).filter((x) => x.dinge.length));
/** Der Vorschlag für den, der nicht entscheidet : beim Ersatz die Namen, sonst die Lösung in Worten. "" : es gibt keinen, oder er darf selbst. */
export function vorschlagSatz(ursache, dinge, wer) {
  const z = zuVon(ursache, sachen(ursache, dingeRein(dinge), wer), wer), h = z.find((x) => x.loesung.haupt) || z[0]; if (!h) return ""; if (h.loesung.wissen) return ersatzVorschlag(ursache, dinge);
  return `Vorschlag: ${h.loesung.knopf(h.dinge.length, h.dinge)}. ${ENTSCHEIDET}`;
}
const HART = /-(?:ablehnen|verloren|nein|auszug|weg)$/u;   // JUMEAU-1, 25.12. : fällt der erste Weg weg, rückt nie ein Nein oder ein Verlust an die erste Stelle, eher die Aufgabe
const passend = (l, dinge, wer) => (l.passt ? dinge.filter((d) => { try { return !!l.passt(d, wer, dinge); } catch { return false; } }) : dinge);

/** Eine Aufgabe, deren Sachen daneben stehen (V7) : sie zählt nicht als eigene Sache. */
const kopf = (d, l) => /^aufgabe:/u.test(d.id) && l.some((x) => x.fuer !== undefined && (x.von || []).includes(d.id));
/** « Anderer Grund » : ces boutons passent la main ; la chose elle-même, quand elle est connue, a mieux. */
const ALLGEMEIN = new Set(["anders", "kenntnis"]);
/** Les choses telles qu'on agit dessus : une alerte sans bouton à elle devient sa chose (meldung.js), avec la cause de cette chose (`u`). */
export function sachen(ursache, l0, wer) {
  return jedeEinmal(l0.flatMap((d) => { if (/^aufgabe:./u.test(d.id)) return [{ ...d, u: ursache }, ...gemeintVon(ursache, d).filter((x) => Object.hasOwn(URSACHEN, x.u))]; const g = gemeintVon(ursache, d); if (!(g.length && ALLGEMEIN.has(ursache)) && alleLoesungen().some((l) => l.ursache === ursache && passend(l, [d], wer).length)) return [{ ...d, u: ursache }]; return g.length ? g : [{ ...d, u: ursache }]; }));
}
/** Wird mit diesen Dingen etwas zugeteilt (Fahrzeug, Bett, Fahrt ; FONCTIONS-1) ? Die Tür der Auswahl (`quelle`) nennt dann in der Aufgabe, was frei ist. */
function zuteilungVon(l1, wer) {
  const je = l1.map((d) => alleLoesungen().filter((l) => l.ursache === d.u && l.haupt && teiltZu(l) && passend(l, [d], wer).length)); if (!je.length || je.some((x) => !x.length)) return null;
  const was = teiltZu(je[0][0]); if (!je.every((x) => x.some((l) => teiltZu(l) === was))) return null;
  const quelle = (l) => alleLoesungen().filter((x) => x.porte === l.porte && x.ursache === l.ursache).flatMap(felder).map((f) => f.quelle).find(Boolean) || "";
  return { was, wahl: l1.map((d, i) => [d.id, quelle(je[i].find((l) => teiltZu(l) === was))]).filter(([, q]) => q) };
}
/** Wer entscheidet hier ? null : wie immer. `gibt` : die Einsatzleitung, sie bekommt die Aufgabe. Sonst : sie hat entschieden, darf es aber nicht selbst eintragen (Fahrzeug) ; der Dienst bekommt es zum Eintragen. */
function plantHier(ursache, l0, l1, wer, leer = false) {
  if (!planungNurAn()) return null; const zut = zuteilungVon(l1, wer);
  if (darfPlanen(wer.drole)) return zut && !alleLoesungen().some((l) => teiltZu(l) === zut.was && darf(l, wer) && passend(l, l1.filter((d) => d.u === l.ursache), wer).length) ? { gibt: false, satz: "Im Auftrag der Einsatzleitung: bitte eintragen.", ...zut } : null;
  const z = zuVon(ursache, l1, wer); return z.some((x) => x.loesung.haupt) || (leer && z.length) ? { gibt: true, satz: vorschlagSatz(ursache, l0, wer), ...zut } : null;
}
/** Ist die Aufgabe hier der richtige Weg selbst, nicht ein Notbehelf ? (Die Einsatzleitung entscheidet, oder sie hat entschieden.) Dann trägt auch die Zeile diesen Knopf. */
export const planAufgabe = (ursache, dinge, wer) => { const l0 = dingeRein(dinge); return !!l0.length && !!plantHier(ursache, l0, sachen(ursache, l0, wer), wer); };
/**
 * Les solutions d'une cause pour ce profil et ces choses : la principale d'abord. Chaque entrée : { loesung, dinge } ; `dinge` = celles où elle vaut.
 * @param zeile true : pour UNE ligne (einzeln ou nurEinzeln)
 * @param geht (loesung, ding, zeile) → false : la lecture a dit que l'appui n'aboutirait pas (ausfuehren.js#machbarLesen)
 */
export function loesungenFuer(ursache, dinge, wer, { zeile = false, geht = null } = {}) {
  const l0 = dingeRein(dinge); if (!l0.length) return [];
  const l1 = sachen(ursache, l0, wer);
  const l = alleLoesungen().filter((l) => l1.some((d) => d.u === l.ursache) && darf(l, wer) && (!zeile || l.einzeln || l.nurEinzeln) && (!l.nurEinzeln || (l0.length === 1 && l1.filter((d) => !kopf(d, l1)).length === 1))).map((l) => ({ loesung: l, dinge: passend(l, l1.filter((d) => d.u === l.ursache), wer).filter((d) => (!d.fuer || (!l.aufgabe && !/aufgabe/iu.test(String(l.porte)))) && (!geht || geht(l, d, zeile))) })).filter((x) => x.dinge.length);
  const plant = plantHier(ursache, l0, l1, wer, !l.length), auf = aufgabeFuer(ursache, l0, wer, plant), alle0 = auf && !l.some((x) => x.loesung.aufgabe) ? [...l, { loesung: auf, dinge: l0 }] : l;
  const alle = zeile || !alle0.length || !dossierAn() ? alle0 : [...alle0, ...weitereFuer(ursache, l0, wer, alle0.length, plant).map((loesung) => ({ loesung, dinge: l0 }))];   // zwilling:dossier_1225 : eine Lösung und zwei andere Wege, in jedem Fenster
  // la principale : la première du fichier ; une autre la remplace si elle règle plus de choses et d'autres choses (9 Nachweise avant 1 TÜV). Dans une fenêtre à plusieurs causes, ses alternatives la suivent
  const rang = (x) => (HART.test(x.loesung.id) ? 2 : x.loesung.aufgabe ? 1 : 0), gemischt = l1.some((d) => d.u !== ursache), erste = alle.find((x) => x.loesung.haupt), schon = new Set(erste ? erste.dinge.map((d) => d.id) : []);
  const beste = alle.reduce((b, x) => (b && x.loesung.haupt && x.dinge.length > b.dinge.length && !x.dinge.some((d) => schon.has(d.id)) ? x : b), erste); let i = beste ? alle.indexOf(beste) : alle.reduce((b, x, k) => (rang(x) < rang(alle[b]) ? k : b), 0);
  // V7 : bei dem Dienst, der dran ist, löst der erste Knopf die Sache selbst ; wer nur wartet, erinnert zuerst
  if (l1.some((d) => kopf(d, l1)) && l0.every((d) => /^aufgabe:/u.test(d.id))) { const mein = (x) => x.loesung.haupt && x.dinge.some((d) => d.fuer && d.fuer === wer.drole), selbst = (x) => x.loesung.haupt && x.dinge.some((d) => kopf(d, l1)), k = alle.some(mein) ? alle.findIndex(mein) : alle.findIndex(selbst); if (k >= 0) i = k; }
  if (plant && plant.gibt && auf) { const k = alle.findIndex((x) => x.loesung === auf); if (k >= 0) i = k; }   // die Einsatzleitung entscheidet : die Aufgabe an sie steht vorn, nicht der zweitbeste Weg
  const nah = (x) => (x.haupt ? 2 : gemischt && x.loesung.ursache === alle[i].loesung.ursache ? 1 : 0); return alle.map((x, k) => ({ ...x, haupt: k === i })).sort((a, b) => nah(b) - nah(a));
}
/** Une solution par son nom, pour ce profil ; null : inconnue, ou pas à lui. */
export const loesungMit = (id, ursache, dinge, wer) => { const l0 = dingeRein(dinge); return loesungenFuer(ursache, dinge, wer, { zeile: true }).concat(loesungenFuer(ursache, dinge, wer), l0.length && /^weiter-/u.test(id) ? weitereFuer(ursache, l0, wer, 0, plantHier(ursache, l0, sachen(ursache, l0, wer), wer)).map((loesung) => ({ loesung, dinge: l0 })) : []).find((x) => x.loesung.id === id) || null; };

/** Un bouton, en mots et sans fonction : ce que l'écran montre (KNOPF du contrat). `gelernt` : pourquoi il est monté (gelernt.js). */
export function knopfVon({ loesung: l, dinge, haupt = !!l.haupt, gelernt = "" }) {
  const n = dinge.length, f = felder(l).map((e, i) => ({ id: e.id || `f${i}`, art: e.art, wort: e.wort, vor: typeof e.vor === "function" ? e.vor(dinge) ?? "" : e.vor || "", ...(e.wahl ? { wahl: e.wahl(dinge) } : {}), quelle: !!e.quelle, ...(e.frei ? { frei: true } : {}) }));
  return { id: l.id, knopf: l.knopf(n, dinge), kurz: (typeof l.kurz === "function" ? l.kurz(n, dinge) : l.kurz) || l.knopf(n, dinge), wirkung: l.wirkung(n, dinge), haupt: !!haupt, n, dinge: seitenIds(dinge), ...(gelernt ? { gelernt } : {}), ...(f.length ? { eingabe: f } : {}), ...(l.bestaetigen ? { bestaetigen: typeof l.bestaetigen === "function" ? l.bestaetigen(n, dinge) : l.bestaetigen } : {}) };
}
const OBEN = 6;
/** Tout ce qu'une fenêtre montre : { knoepfe, zeilen: { [ding.id]: [KNOPF] } }. Une ligne ne porte que ses propres gestes ; la tâche seulement si elle n'a rien d'autre. `gelernt` : les choix de cette personne (gelernt.js) ; null : l'ordre du registre. */
export function knoepfeFuer(ursache, dinge, wer, { zeilen = true, geht = null, gelernt = null } = {}) {
  const l = dingeRein(dinge), je = {}, nach = (x) => folgeNach(x, gelernt, ursache, wer); if (zeilen) for (const d of l) { const z = loesungenFuer(ursache, [d], wer, { zeile: true, geht }); je[d.id] = nach(z).map(knopfVon); }
  const oben = loesungenFuer(ursache, l, wer, { geht }), h = oben.find((x) => x.haupt), fremd = oben.some((x) => x.dinge.some((d) => d.u && d.u !== ursache && x.loesung.ursache !== ursache));
  // Meldungen mit verschiedenen Sachen in einem Fenster : oben der volle Knopf, seine Alternativen und der beste Weg der anderen, höchstens sechs ; alles andere steht auf seiner Zeile
  const eng = () => { const e = oben.filter((x) => x.haupt || x.loesung.haupt || x.loesung.ursache === h.loesung.ursache).slice(0, OBEN); if (e.length >= 3 || !dossierAn()) return e;
    const mehr = [...e, ...oben.filter((x) => !e.includes(x) && !HART.test(x.loesung.id))].slice(0, 3); return [...mehr, ...weitereFuer(ursache, l, wer, mehr.length, plantHier(ursache, l, sachen(ursache, l, wer), wer)).filter((w) => !mehr.some((x) => x.loesung.id === w.id)).map((loesung) => ({ loesung, dinge: l }))]; };
  // nie ein einziger Weg : bleibt nur der volle Knopf, steht die Aufgabe daneben (JUMEAU-3, 25.12., « 5 Rückläufe warten »)
  const zeigt = fremd && l.length > 1 ? eng() : nach(oben);
  return { knoepfe: (zeigt.length > 1 ? zeigt : [...zeigt, ...oben.filter((x) => x.loesung.aufgabe && !zeigt.some((z) => z.loesung.id === x.loesung.id))]).map(knopfVon), zeilen: je };
}
