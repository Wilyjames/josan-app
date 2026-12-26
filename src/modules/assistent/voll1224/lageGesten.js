// LES GESTES DE LA LAGE, DITS À WILY (S2, 24.12.2026 ; ordre du Chef : « Josan doit faire TOUS les Aufträge et gestes »). Clé `josan:zwilling_eins_1223`.
// Deux boutons de la Lage n'avaient pas de phrase : ouvrir le Dossier d'une chose, et « Später ». La chose se trouve dans la MÊME liste que l'écran
// Lage (lageListe), par les mots dits. Le Dossier s'ouvre comme au clic (l'app le crée en l'ouvrant) ; « Später » écrit le même report que le bouton,
// jusqu'à demain matin, après le « Ja », et se reprend.
import { txt, klein, nein } from "../handelnBueroHilfe.js";
import { lageListe } from "../../smart/lageListe.js"; import { geraeteSpeicher } from "../../smart/speicher.js";

export const LAGE_TUER = Object.freeze({ SPAETER: "lageSpaeter" });
const LEER = /^(?:der|die|das|den|dem|des|ein|eine|einen|zu|zum|zur|für|über|von|vom|mit|bei|auf|und|oder|bitte|sache|punkt|fall|zeile|lage|dossier|später|noch|nicht|ist|sind|aus|nach|wegen|also|dass|weil|mal|jetzt)$/u;
const worte = (s) => klein(s).split(/[^\p{L}\p{N}]+/u).filter((w) => w.length >= 3 && !LEER.test(w));
const zeile = (e) => { const wer = txt(e.wer) || txt(e.person); return [txt(e.was), txt(e.kurz), wer !== txt(e.wo) ? wer : "", txt(e.wo), txt(e.wann)].filter(Boolean).join(" · "); };

/** La liste de la Lage de ce profil, ou `null` quand elle n'est pas lue. */
export function lageJetzt(drole, { liste = null } = {}) {
  try { const l = liste || lageListe({ drole, speicher: geraeteSpeicher() }); return l && l.gelesen ? [...(l.eintraege || []), ...(l.danach || [])].filter((e) => e && txt(e.id)) : null; } catch { return null; }
}
/** La chose dite : celle dont le plus de mots sont dans la phrase. `{ eintrag }`, `{ mehrere }` ou `{ keine }`. */
const NUMMER = /[\s,]*\b(?:nummer|nr\.?)\s*(\d{1,2})\b/iu;
export function lageWahl(roh, eintraege) {
  const nr = NUMMER.exec(txt(roh)), rest = txt(roh).replace(NUMMER, ""), r = ohneNummer(rest, eintraege), x = nr && r.mehrere ? r.mehrere[Number(nr[1]) - 1] : null;   // le numéro compte dans la liste que Wily vient de montrer pour les mêmes mots
  return x ? { eintrag: x } : { ...r, rest: rest.replace(/^[\s,:]+|[\s,:]+$/gu, "") };
}
/** Z1 26.12 : « die leere Schicht in Testdorf » ist nie die von Beispielhausen. Das Wort nach in, aus, bei, für, zu, von steht in der Zeile, sonst ist es eine andere Sache. */
const ORT_WORT = /(?:^|\s)(in|aus|bei|für|zu|von|nach)\s+(\p{L}[\p{L}-]{2,})/giu, KEIN_ORT = /^(?:der|die|das|dem|den|des|diese[rmns]?|eine[rmns]?|ein|meine[rm]|unsere[rm]|nummer|später|morgen|heute|fall|sache|vorgang|meldung|problem|baustelle|person|schicht|kunde)$/iu;
const ortPasst = (rest, e) => { const t = klein(`${zeile(e)} ${txt(e.geste)}`); return [...txt(rest).matchAll(ORT_WORT)].every(([, vor, w]) => KEIN_ORT.test(w) || (/^(?:für|zu|von|nach)$/iu.test(vor) && !/^\p{Lu}/u.test(w)) || t.includes(klein(w))); };
function ohneNummer(rest, eintraege) {
  const w = worte(rest); if (!w.length) return eintraege.length === 1 ? { eintrag: eintraege[0] } : { mehrere: eintraege };
  const p = eintraege.map((e) => { const t = klein(`${zeile(e)} ${txt(e.geste)}`); return { e, n: w.filter((x) => t.includes(x)).length }; }).filter((x) => x.n > 0).sort((a, b) => b.n - a.n);
  if (!p.length) return { keine: true }; const beste = p.filter((x) => x.n === p[0].n && ortPasst(rest, x.e)); if (!beste.length) return { keine: true }; return beste.length === 1 ? { eintrag: beste[0].e } : { mehrere: beste.map((x) => x.e) };
}
const auswahl = (l, bsp) => `${l.slice(0, 5).map((e, i) => `${i + 1}. ${zeile(e)}`).join(" ")}${l.length > 5 ? ` und ${l.length - 5} weitere.` : ""} Sag zum Beispiel: ${bsp}`;

// ---- 1. le Dossier d'une chose : il s'ouvre, comme au clic --------------------------------------------------------
const DOSSIER = /^(?:bitte\s+)?(?:(?:leg|erstell|eröffne|öffne|mach|zeig)\S*\s+(?:mir\s+)?(?:(?:ein|das|den)\s+)?dossier\b(?:\s+an\b)?\s*(?:(?:für|zu|zum|zur|über|von)\s+)?(.*?)(?:\s+an)?|mach\S*\s+(?:daraus|aus\s+(.+?))\s+ein\s+dossier)[.!]*$/iu;
/** Un Dossier naît d'un fait de la file ; un cas calculé (« fall »), une tâche ou un Ablauf ouvert n'en ont pas (kern/liste.js). */
const mitDossier = (e) => e.art !== "fall" && e.regel !== "aufgabe" && e.regel !== "ablauf";
/** Z1 26.12 : la même demande, dite librement (« Neues Dossier für Übungstal », « Mach eine neue Akte für die Baustelle auf »). Une question reste une question ; « Akte » seule est celle d'une personne. */
const D_NICHT = /^(?:wie|wo|was|wer|wann|warum|wieso|welche\S*|gibt|ist|sind|hat|haben|kann\s+ich|darf|soll|muss)\b|\b(?:ln|lnw|projekt\p{L}*|sipla|personal|fahrzeug)[-\s]?(?:dossier|akte)\b|\b(?:ins|im|in\s+(?:das|dem|die|der)|aus\s+(?:dem|der)|vom)\s+(?:dossier|akte|mappe)\b|\b(?:das|dieses|unser|mein|die|diese)\s+(?:dossier|akte|mappe)\b|\bkein\p{L}*\s+(?:\p{L}+\s+)?(?:dossier|akte)\b|\b(?:nicht|seh\p{L}*|lesen|lösung|bestätig\p{L}*|verschieb\p{L}*|vertag\p{L}*|weiter|schließ\p{L}*|lösch\p{L}*|häng\p{L}*|lad|lade|gib|schick\p{L}*)\b/iu;
const D_WORT = /\bdossier\b/iu, D_AKTE = /\b(?:akte|mappe)\b/iu, D_AKTE_SACHE = /\b(?:baustelle|sache|vorgang|fall|auftrag|meldung)\b/iu, D_TUN = /\b(?:leg\p{L}*|anleg\p{L}*|anzulegen|eröffn\p{L}*|aufmach\p{L}*|mach\p{L}*|erstell\p{L}*|starte?|bau|neu\p{L}*|brauch\p{L}*|will|möcht\p{L}*|setz|fang)\b|^öffne\b/iu;
const D_WEG = /^(?:bitte|mal|mir|uns|doch|kannst|könntest|würdest|du|ich|brauche?|will|möchte|neu|neue|neues|neuen|ein|eine|einen|dossier|akte|mappe|an|auf|auch|gleich|jetzt|dafür|davon|daraus|draus|dazu|wir|müssen|muss|das|die|der|den|eigenes?|eigene|festhalten|baustelle|meldung|vorgang|auftrag|wily|leg\p{L}*|anleg\p{L}*|anzulegen|eröffn\p{L}*|öffne\p{L}*|aufmach\p{L}*|mach\p{L}*|erstell\p{L}*|starte?\p{L}*|bau|setz|fang|möchten|kein|neuer|nein|haben)$/iu;
export function dossierFrei(q) {
  const t = txt(q).replace(/^(?:kannst|könntest|würdest|könnten|würden)\s+(?:du|sie)\s+(.+?)\??$/iu, "$1"); if (/\?$/u.test(t) || D_NICHT.test(t) || !D_TUN.test(t)) return null;
  if (!D_WORT.test(t) && !(D_AKTE.test(t) && D_AKTE_SACHE.test(t))) return null;
  return t.split(/[\s,.!:;]+/u).filter((w) => w && !D_WEG.test(w)).join(" ");
}
/** `null` : une autre phrase. `{ oeffne }` : le Dossier de la chose. `{ frage }` : laquelle ? */
export function dossierKurz(q, kontext, o = {}) {
  const t = DOSSIER.exec(txt(q)), frei = t ? null : dossierFrei(q), m = t || (frei === null ? null : [q, frei]); if (!m || !kontext || !kontext.drole || kontext.drole === "mitarbeiter") return null;
  const alle = lageJetzt(kontext.drole, o), l = alle && alle.filter(mitDossier); if (!l) return { frage: "Die Lage ist gerade nicht gelesen. Öffne sie einmal, dann lege ich das Dossier an." };
  if (!l.length) return { frage: "In deiner Lage steht gerade nichts, was ein Dossier haben kann. Ein Dossier gehört zu einer Meldung aus der Lage." };
  const bsp = (w) => `Leg ein Dossier an zu ${w ? `${w}, ` : ""}Nummer 1`, r = lageWahl(m[1] || m[2] || "", l);
  if (r.eintrag) return { oeffne: { dossierId: txt((r.eintrag.ids || [])[0]) || txt(r.eintrag.id) }, eintrag: r.eintrag };
  return { frage: r.keine ? `Dazu steht nichts in deiner Lage. Dort steht: ${auswahl(l, bsp(""))}` : `Zu welcher Sache? ${auswahl(r.mehrere, bsp(r.rest))}` };
}

// ---- 2. « Später » : la chose revient demain matin --------------------------------------------------------------
const SPAETER = /^(?:bitte\s+)?(?:später\s*[:,]?\s+(.+?)|vertag\S*\s+(.+?)(?:\s+auf\s+(?:später|morgen))?|(?:das|die\s+sache)\s+(.+?)\s+(?:mache?\s+ich\s+)?später|(?:leg|verschieb|schieb)\S*\s+die\s+sache\s+(.+?)\s+auf\s+(?:später|morgen))[.!]*$/iu;
async function spaeterLesen(o) {
  const m = SPAETER.exec(o.satz), drole = o.kontext && o.kontext.drole; const l = lageJetzt(drole, o.lage ? { liste: o.lage } : {});
  if (!l) return { halt: "Die Lage ist gerade nicht gelesen. Es wird nichts verschoben." }; if (!l.length) return { halt: "In deiner Lage steht gerade nichts." };
  const bsp = (w) => `Später: ${w ? `${w}, ` : ""}Nummer 1`, r = lageWahl(txt(m[1] || m[2] || m[3] || m[4]).replace(/^(?:die\s+)?sache\s+/iu, "").replace(/[„“”"»«]/gu, ""), l);
  if (!r.eintrag) return { halt: r.keine ? `Dazu steht nichts in deiner Lage. Dort steht: ${auswahl(l, bsp(""))}` : `Welche Sache soll warten? ${auswahl(r.mehrere, bsp(r.rest))}` };
  const e = r.eintrag, f = (e.spaeter || []).filter((x) => x && txt(x.id)); if (!f.length) return { halt: "Diese Sache lässt sich nicht verschieben.", zeilen: [["Sache", zeile(e)]] };
  const nr = NUMMER.exec(o.satz); return { zeilen: [["Sache", `${nr ? `Nummer ${nr[1]}: ` : ""}${zeile(e)}`], ["Kommt wieder", "morgen früh, oder sofort, wenn sich etwas ändert"]], offen: ["Die Sache bleibt offen. Sie verschwindet nur bis morgen aus deiner Lage."],
    schritt: { porte: LAGE_TUER.SPAETER, args: { fakten: f, wer: txt(o.kontext.person && o.kontext.person.name) || drole }, text: "Die Sache bis morgen früh aus der Lage nehmen" } };
}
export const LAGE_GESTEN = Object.freeze([{ id: "lage-spaeter", titel: "Später", auftrag: "aufgabe-zuweisen", ansichten: null, re: SPAETER, passt: (s, welt, k) => !/\b(?:entscheidung|kompass)/iu.test(s) && (!k || (k.drole !== "mitarbeiter" && !(k.drole === "fahrgemeinschaft" && /\b(?:auto|wagen|bus)\b/iu.test(s)))), lesen: spaeterLesen }]);

const melden = () => { try { if (typeof window !== "undefined") window.dispatchEvent(new Event("josan:smart-konto")); } catch { /* sans fenêtre : la liste se relit à la minute */ } };
export const lageTueren = () => ({
  [LAGE_TUER.SPAETER]: async ({ fakten = [], wer = null } = {}) => {
    const A = await import("../../../lib/smart/aufschub.js"), sp = geraeteSpeicher(), vor = A.aufschuebeLesen(sp); if (vor === null) return nein("nicht_gelesen", "Die Liste „Später“ ist nicht gelesen. Es wurde nichts verschoben.");
    const nach = A.spaeter(sp, { aufgabe: fakten.length > 1 ? { ...fakten[0], gleiche: fakten } : fakten[0], wer }); if (!nach) return nein("nicht_geschrieben", "Die Sache ließ sich nicht verschieben.");
    melden(); return { ok: true, neu: nach.slice(vor.length).map((x) => ({ id: x.id, zeit: x.zeit })) };
  },
  lageSpaeterZurueck: async ({ ergebnis } = {}) => {
    const A = await import("../../../lib/smart/aufschub.js"), sp = geraeteSpeicher(), l = A.aufschuebeLesen(sp), weg = (ergebnis && ergebnis.neu) || []; if (l === null || !weg.length) return nein("nichts", "Hier ist nichts zurückzunehmen.");
    const rest = l.filter((x) => !weg.some((y) => y.id === x.id && y.zeit === x.zeit)); try { sp.setItem(A.AUFSCHUB_KEY, JSON.stringify(rest)); } catch { return nein("nicht_geschrieben", "Die Sache ließ sich nicht zurückholen."); }
    melden(); return { ok: true };
  },
});
