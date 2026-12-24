// Z5 · 23.12.2026 — KRANK GEMELDET : « HEUTE » LE DIT, ET NE DEMANDE PLUS RIEN POUR LA SCHICHT.
// Joué à 05:15 : après « Krankmeldung gesendet », Heute restait « Beginn in 1 Std. 45 », « Schichtbereit », « PSA bestätigen »,
// « Präsenz deines Teams melden ». Clé `ma:krank_heute_1223` (AUS sinon).
// Seulement SA propre Krankmeldung, et seulement sur son écran : le plan et le bureau attendent toujours la confirmation.
import { tt } from "../../i18n.js";
import { schalterAn } from "../../lib/schalterKarte.js";
import { clean, gleicherName } from "../../lib/format.js";
import { isoDay } from "../../lib/dates.js";
import { schichtPhase } from "../maHeute/logic.js"; import WartetAufNetz from "../../components/WartetAufNetz.jsx";

export const KRANK_HEUTE_SCHALTER = "ma:krank_heute_1223";
export const krankHeuteAn = () => { try { return schalterAn(KRANK_HEUTE_SCHALTER) === true; } catch { return false; } };
const WARTET = ["eingereicht", "in_pruefung", "rueckfrage"];
const mein = (a, meId, name) => !!a && a.typ === "krank" && (clean(a.maId) && clean(meId) ? clean(a.maId) === clean(meId) : gleicherName(a.name, name));

/** Pour cet écran, sa Krankmeldung qui attend compte comme confirmée. AUS : la liste telle quelle. */
export function mitEigenerKrankmeldung(liste, meId, name) {
  if (!Array.isArray(liste) || !krankHeuteAn()) return liste;
  return liste.map((a) => (mein(a, meId, name) && WARTET.includes(a.status) ? { ...a, status: "genehmigt" } : a));
}
/** Sa Krankmeldung qui couvre ce jour : { bestaetigt, um } ou null. Une confirmée passe avant une qui attend. */
export function krankAm(liste, meId, name, zeit) {
  const t = isoDay(zeit), l = (Array.isArray(liste) ? liste : []).filter((a) => mein(a, meId, name) && (a.status === "genehmigt" || WARTET.includes(a.status))
    && clean(a.von).slice(0, 10) <= t && (clean(a.bis) || clean(a.von)).slice(0, 10) >= t);
  const a = l.find((x) => x.status === "genehmigt") || l[0];
  if (!a) return null;
  const d = new Date(a.erstellt || "");
  return { id: a.id, bestaetigt: a.status === "genehmigt", um: !isNaN(d) && isoDay(d) === t ? d.toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" }) : "" };
}
/** MA-1 24.12 (J9 de MA-RECETTE) : encore sur le téléphone, elle n'est pas « gesendet » et personne ne plante um ; la phrase d'avant revient seule quand elle est partie. */
const Unterwegs = ({ id, children }) => <WartetAufNetz schluessel="state:antraege" id={id} klasse="" wort="wartet auf Netz, die Einsatzleitung weiß es noch nicht">{children}</WartetAufNetz>;
/** L'en-tête de Heute ce jour-là (`nachtLaeuft` : la Schicht de la veille court encore, elle garde l'en-tête et ceci vient dessous) ; null (clé éteinte, pas malade) : l'en-tête d'hier. */
export function krankHeld(liste, meId, name, zeit, nachtLaeuft = false) {
  const k = krankHeuteAn() ? krankAm(liste, meId, name, zeit) : null;
  if (!k) return null;
  if (nachtLaeuft) return (
    <section className="mx-card" data-anker="heute.krank" data-stand={k.bestaetigt ? "bestaetigt" : "wartet"} data-nacht="">
      <div className="mx-sec-h"><h3>{tt("Krank gemeldet")}</h3></div>
      <p className="mx-lage-leer">{tt("Das gilt nach deiner laufenden Schicht. Vergiss den Feierabend nicht.")} {k.bestaetigt ? tt("Die Einsatzleitung hat bestätigt.") : <Unterwegs id={k.id}>{tt("Die Einsatzleitung bestätigt noch und plant um.")}</Unterwegs>}</p>
    </section>);
  return (
    <section className="mx-hero" data-anker="heute.krank" data-stand={k.bestaetigt ? "bestaetigt" : "wartet"}>
      <div className="mx-k">{tt("Heute")}</div>
      <h2>{tt("Krank gemeldet")}</h2>
      <p className="mx-hp">{k.bestaetigt ? tt("Die Einsatzleitung hat bestätigt. Du musst heute nicht zur Schicht.")
        : <Unterwegs id={k.id}>{k.um ? `${tt("Gesendet um")} ${k.um}. ` : ""}{tt("Die Einsatzleitung bestätigt noch und plant um.")}</Unterwegs>}</p>
      <p className="mx-hp">{tt("Gute Besserung!")}</p>
    </section>);
}
/** Où « Krank gemeldet » se met : à la place de l'en-tête, ou dessous tant que la Schicht de nuit commencée la veille (`vortag`) court encore. */
export function krankTeile(liste, meId, name, zeit, s0) {
  const nacht = !!(s0 && s0.vortag && schichtPhase(s0, zeit).phase === "laeuft"), k = krankHeld(liste, meId, name, zeit, nacht);
  return { kopf: nacht ? null : k, darunter: nacht ? k : null };
}
