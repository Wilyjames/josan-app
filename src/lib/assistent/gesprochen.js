// ============================================================
//  JOSAN · GESPROCHENES DEUTSCH (S1-FRAGEN, 23.12.2026, clé josan:zwilling_eins_1223 : l'appelant la lit). PUR.
//  « wer hat noch nich zugesagt », « ham wir », « wer is morgen in beispielh. » : la grammaire lit l'allemand écrit. Ici, et seulement ici, la phrase parlée devient la phrase écrite.
//   · un mot n'est changé que s'il n'a qu'un sens ; une phrase d'une autre langue reste telle quelle (« Who is sick? ») ;
//   · un lieu ou un nom abrégé devient le mot entier seulement si un seul mot de la maison commence ainsi : jamais deviné ;
//   · la bulle montre toujours la phrase de la personne, jamais celle-ci.
// ============================================================
import { normalisieren } from "./lesehilfe.js";

const flach = (t) => normalisieren(String(t == null ? "" : t).replace(/ß/g, "ss"));
const WORTE = Object.freeze({
  nich: "nicht", ned: "nicht", net: "nicht", nichtmehr: "nicht mehr", nix: "nichts", is: "ist", isn: "ist ein", hab: "habe", ham: "haben", hamm: "haben", hamwa: "haben wir", hamma: "haben wir", hamse: "haben sie", hamn: "haben",
  grad: "gerade", heut: "heute", morgn: "morgen", ubermorgn: "übermorgen", jetz: "jetzt", jez: "jetzt", aufm: "auf dem", aufn: "auf den", mitm: "mit dem", furn: "für den", beim: "beim", inner: "in der", vonner: "von der",
  gibts: "gibt es", isses: "ist es", wers: "wer es", wieviele: "wie viele", wieviel: "wie viel", offn: "offen", offne: "offene", fehln: "fehlen", fehlnd: "fehlend", arbeitn: "arbeiten", stundn: "stunden", schichtn: "Schichten", rechnungn: "Rechnungen", leistungsnachweisse: "Leistungsnachweise",
  schafft: "arbeitet", malocht: "arbeitet", ackert: "arbeitet", kreuzt: "kreuzt", autos: "Autos", sprit: "Sprit", nochn: "noch ein", werd: "werde", konnt: "könnte", mussn: "müssen", mussen: "müssen", kriegn: "kriegen", zugesacht: "zugesagt", bezalt: "bezahlt", besezt: "besetzt",
});
const DEUTSCH = /(^| )(wer|wen|wem|was|wo|wie|wieviele?|welche[rsmn]?|wann|warum|wieso|hat|haben|ham|hamwa|hab|fehlt|fehln|gibt|gibts|kann|muss|sind|nich|nicht|noch|kein|keine[nr]?|der|die|das|ist|und)( |$)/;
const FREMD = /(^| )(who|which|how|the|are|does|qui|quoi|est|les|kim|kto|jest|cine|este)( |$)/;
const ORT_VOR = new Set(["in", "auf", "bei", "nach", "aus", "von", "zu", "richtung"]);

/** Le mot entier de la maison que cette abréviation commence, ou null (aucun, ou plusieurs). */
function ganz(kurz, namen) {
  const k = flach(kurz); if (k.length < 4) return null;
  const da = new Map(); for (const n of namen) for (const w of String(n || "").split(/[\s,/]+/)) { const f = flach(w); if (f === k) return null; if (f.length > k.length + 1 && f.startsWith(k)) da.set(f, w); }
  return da.size === 1 ? [...da.values()][0] : null;
}

/** Des tournures entières : la phrase de tous les jours → la question que la maison connaît. Le temps et les noms dits restent. */
const ZEIT = "(?:heute|gerade|jetzt|morgen|übermorgen|diese woche|nächste woche|am \\S+)";
const WENDUNGEN = [
  [/^was (?:kann|darf|können|dürfen) (?:ich|wir)(?: .*)? (?:abrechnen|in rechnung stellen|fakturieren)$/i, "Welche Baustellen haben noch keine Rechnung"],
  [/^wer hat (?:uns )?(?:noch )?(?:immer )?nicht (?:bezahlt|gezahlt|überwiesen)$/i, "Welche Rechnungen sind überfällig"],
  [/^was (?:mach|mache|machen|tu|tue|tun) (?:ich|wir)(?: denn| dann| jetzt)?,? wenn (?:der |die |herr |frau )?(.+?) (ausfällt|fehlt|krank wird|krank ist|nicht kommt)$/i, "Was passiert, wenn $1 $2"],
  [/^wie viele (?:leute|mann|mitarbeiter|personen|kollegen)(?: (?:habe ich|haben wir|sind))?(.*?) (?:dr[ae]u(?:ss|ß)en|unterwegs|im einsatz|auf (?:dem )?bau|auf (?:der )?arbeit)(.*)$/i, "Wer arbeitet$1$2"],
  [new RegExp(`^was (?:steht|liegt|ist)( ${ZEIT})(?: noch)?(?: so)? an$`, "i"), "Wer arbeitet$1"],
  [new RegExp(`^was ist( ${ZEIT}) los$`, "i"), "Wer arbeitet$1"],
];
/** La phrase parlée → la phrase écrite. `woerter` : { baustellen, personen } de la maison (woerterDerWelt), ou null. */
export function schriftlich(text, woerter = null) {
  const roh = String(text == null ? "" : text), f = ` ${flach(roh).replace(/[^a-z0-9]+/g, " ").trim()} `;
  if (!DEUTSCH.test(f) || FREMD.test(f)) return roh;
  const orte = (woerter && woerter.baustellen) || [], leute = (woerter && woerter.personen) || [];
  let vor = "";
  let satz = roh.replace(/([\p{L}\p{N}]+)(\.(?=\s|$|\?))?/gu, (alles, wort, punkt = "") => {
    const w = flach(wort), v = vor; vor = w;
    if (Object.hasOwn(WORTE, w)) return WORTE[w] + punkt;
    if (punkt || ORT_VOR.has(v)) { const g = ORT_VOR.has(v) ? ganz(wort, orte) : ganz(wort, [...orte, ...leute]); if (g) return g; }
    return alles;
  });
  satz = satz.replace(/\bwie viel (?=(?:stunden|leute|schichten|personen|autos|fahrzeuge|rechnungen|baustellen|mitarbeiter|kollegen)\b)/i, "wie viele ");
  const ende = /[?!.\s]*$/.exec(satz)[0], kern = satz.slice(0, satz.length - ende.length);
  for (const [re, neu] of WENDUNGEN) if (re.test(kern)) return `${kern.replace(re, neu).replace(/\s+/g, " ").trim()}?`;
  return satz;
}
