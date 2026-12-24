// MA-3 · 24.12.2026 — CE QUE JOSAN A COMPRIS ARRIVE DANS LE FORMULAIRE DU MITARBEITER.
// « Melde mich für morgen krank » : le brouillon disait 25.12., la Krankmeldung s'ouvrait au jour même ; « neue Handschuhe » ouvrait un formulaire vide.
// La porte (`antragTuer`) pose ici le jour et le mot juste avant d'ouvrir ; le formulaire les prend à sa naissance. Rien n'est envoyé : la personne
// relit, corrige, envoie. Même délai court que « Änderung melden » (ma/profilHilfen.js) : un formulaire ouvert à la main ensuite part comme toujours.
import { isoDay } from "../../lib/dates.js"; import { antragVorlageSetzen } from "../../ma/profilHilfen.js";

const FRIST_MS = 5000;
let vorgabe = null;

const iso = (j, m, t) => { const d = new Date(j, m - 1, t); return d.getMonth() === m - 1 && d.getDate() === t ? isoDay(d) : ""; };

/** Le jour lu par Josan (`lesart.zeit`) → « JJJJ-MM-TT », ou "" quand la phrase ne nomme pas UN jour. Sans année : le jour le plus proche. */
export function tagAusZeit(zeit, jetzt = new Date()) {
  if (!zeit || typeof zeit !== "object") return "";
  if (/^\d{4}-\d{2}-\d{2}$/.test(zeit.iso || "")) return zeit.iso;
  const d = zeit.datum;
  if (d && d.tag && d.monat) {
    if (d.jahr) return iso(+d.jahr < 100 ? 2000 + +d.jahr : +d.jahr, +d.monat, +d.tag);
    const j = jetzt.getFullYear(), nah = [j - 1, j, j + 1].map((x) => iso(x, +d.monat, +d.tag)).filter(Boolean);
    const abstand = (s) => Math.abs(new Date(s + "T12:00:00") - jetzt);
    return nah.sort((a, b) => abstand(a) - abstand(b))[0] || "";
  }
  if (zeit.wochentag != null && zeit.kw == null) {   // 0 = Montag ; aujourd'hui compte
    const vor = (zeit.wochentag - ((jetzt.getDay() + 6) % 7) + 7) % 7;
    return isoDay(new Date(jetzt.getFullYear(), jetzt.getMonth(), jetzt.getDate() + vor + (zeit.naechsteWoche && (jetzt.getDay() + 6) % 7 + vor < 7 ? 7 : 0)));
  }
  return "";
}

/** `args` = ceux de la porte `antragVorbereiten` : { art, zeit, zeitBis, vorlage, betrag }. */
export function vorgabeSetzen(art, args = {}, jetzt = Date.now()) {
  const wort = String((args && args.vorlage) || "").trim(), von = tagAusZeit(args && args.zeit, new Date(jetzt)), bis = tagAusZeit(args && args.zeitBis, new Date(jetzt));
  const text = wort ? wort[0].toUpperCase() + wort.slice(1) : ""; if (art === "sonstige" && text) antragVorlageSetzen(text, jetzt);   // le même relais que « Änderung melden »
  vorgabe = { art, von, bis: von && bis >= von ? bis : "", betrag: +(args && args.betrag) > 0 ? String(+args.betrag) : "", frist: jetzt + FRIST_MS };
}

const LEER = Object.freeze({ von: "", bis: "", betrag: "" });
/** Lu deux fois sous StrictMode : il expire, il ne se vide pas. Un autre formulaire ne reçoit rien. */
export function vorgabeFuer(art, jetzt = Date.now()) { return vorgabe && vorgabe.art === art && jetzt < vorgabe.frist ? vorgabe : LEER; }
