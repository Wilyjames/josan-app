// ============================================================
//  24.12.2026 · DIE PLATTFORM « SMART + WILY » — « AUCH BEREIT » : ce que Smart tient prêt à côté du plan. PUR, aucun compte à nous.
//   · « Falls morgen jemand ausfällt » : les plans de rechange de la nuit (zwillingNacht/probe.js : son nombre, ses phrases) ;
//   · « Entscheidungen » : celles que la page « Entscheidungen » montre ouvertes (zwillingNeu/entscheidung/modell.js), même nombre ;
//   · « Heute allein erledigt » : ce que le Zwilling a fait sans « Ja » (zwillingBericht/bericht.js), et ce qu'il annonce.
//  Chaque nombre ouvre la pièce qui montre ce qu'il compte. Pas lu : `stand: "ungelesen"` et « Nicht gelesen: … ». Rien à dire : pas de carte.
// ============================================================
import { tt } from "../../../i18n.js";
import { wannWort } from "./quellen.js"; import { mangelWort } from "./mangel1226.js";
import { ohneNachweise } from "../../einsatzsteuerung/besterPlan/ungeprueft1226.js";

const L = (x) => (Array.isArray(x) ? x : []), s = (x) => String(x ?? "").trim();
const karte = (id, ueber, x) => ({ id, ueber: tt(ueber), zahl: null, wort: "", zeile: "", stand: "gelesen", ...x });
const NACHT = "Falls morgen jemand ausfällt", ENTSCHEIDEN = "Entscheidungen", BERICHT = "Heute allein erledigt";
export const TITEL = Object.freeze({ nacht: NACHT, entscheidungen: ENTSCHEIDEN, bericht: BERICHT });

export const nichtGelesenKarte = (id, was) => karte(id, TITEL[id], { stand: "ungelesen", zeile: `${tt("Nicht gelesen")}: ${tt(was)}` });
export const rechnetKarte = (id) => karte(id, TITEL[id], { stand: "laedt", zeile: tt("Wird gerechnet …") });

/** Les pannes sans plan prêt, en une phrase et dans les mots de la pièce (« 4 Ausfälle von Hand zu regeln ») ; aucune : "". Le plus grave d'abord, rien n'est tu. */
function ohnePlan(z) {
  const teile = [[z.ohne, "noch ohne Lösung"], [z.teil, "nur mit einer Teillösung"], [z.hand, "von Hand zu regeln"]].filter(([n]) => n > 0);
  return teile.length ? `${teile.map(([n, w], i) => [n, i ? "" : tt(n === 1 ? "Ausfall" : "Ausfälle"), tt(w)].filter(Boolean).join(" ")).join(", ")}.` : "";
}
/** La répétition de demain (`probeHolen().probe`) : les plans prêts en chiffre, le reste en une phrase ; aucun plan et rien à régler : la phrase de l'écran. */
export function nachtKarte(probe, mangel = null) {
  if (!probe || !probe.gelesen) return nichtGelesenKarte("nacht", "Wochenplan");
  const z = probe.zahl || {}, n = Number(z.bereit) || 0, rest = [ohnePlan(z), mangelWort(mangel)].filter(Boolean).join(" "), mit = (t) => [t, tt(ohneNachweise(probe))].filter(Boolean).join(" ");
  return n ? karte("nacht", NACHT, { zahl: n, wort: tt(n === 1 ? "Ersatzplan" : "Ersatzpläne"), zeile: mit(rest || tt("Für jede Schicht von morgen steht der Ersatz.")) }) : karte("nacht", NACHT, { zeile: mit(rest || tt(s(probe.satz))) });
}

/** Les décisions ouvertes (`entscheidungen(…)` de la page) ; on lit encore : null. La phrase : ce qui est à la personne, ce qui presse — les mots de la page (Entscheidungen.jsx#lageWort). */
export function entscheidungKarte(E) {
  if (E === null) return nichtGelesenKarte("entscheidungen", "offene Entscheidungen");
  if (!E || E.vorlaeufig) return null;
  const l = L(E.offen), n = l.length, zahl = (f) => l.filter(f).length;
  if (!n) return L(E.nichtGelesen).length ? nichtGelesenKarte("entscheidungen", E.nichtGelesen.slice(0, 2).join(", ")) : null;
  const vorbei = zahl((e) => e.vorbei), teile = [[zahl((e) => e.meine), "bei dir"], vorbei ? [vorbei, "überfällig"] : [zahl((e) => e.dringend && !e.vorbei), "in den nächsten 24 Stunden"]].filter(([k]) => k > 0);
  const satz = teile.map(([k, w], i) => (n === 1 ? tt(w) : k === n ? `${tt(i ? "alle" : "Alle")} ${tt(w)}` : [k, i ? "" : tt("davon"), tt(w)].filter(Boolean).join(" "))).join(", ");
  const meine = zahl((e) => e.meine);
  return karte("entscheidungen", ENTSCHEIDEN, { ...(meine ? { meine } : {}), zahl: n, wort: tt("offen"), zeile: satz ? `${satz.charAt(0).toUpperCase()}${satz.slice(1)}.` : tt("Dir selbst ist nichts zugeteilt.") });
}

/** Jusqu'à quand dire non : `fristen`, un instant par pas annoncé (smartFrist.js). Une seule fin devant nous : elle est dite, avec son jour si ce n'est pas aujourd'hui.
 *  Plusieurs, ou pas lue : « Einspruch ist noch möglich ». Toutes passées depuis la lecture : « Frist vorbei » (le mot de la ville, ville-autopilot/modell.js), jamais une heure passée. */
export function einspruchSatz(fristen, jetzt) {
  const l = L(fristen), vorn = l.filter((t) => t === null || t > jetzt), worte = [...new Set(vorn.map((t) => (t === null ? "" : wannWort(t, jetzt))))];
  if (l.length && !vorn.length) return tt("Frist vorbei.");
  return worte.length === 1 && worte[0] ? `${tt("Einspruch bis")} ${worte[0]}.` : tt("Einspruch ist noch möglich.");
}
/** Le compte rendu du jour (`berichtSicht(…)`) : ce qui est fait sans « Ja » ; sinon ce qui est annoncé, ou ce qui n'a pas réussi ; rien des trois : pas de carte. */
export function berichtKarte(b, { fristen = null, jetzt = Date.now() } = {}) {
  if (!b) return null;
  const z = b.zahl, an = z.angekuendigt, zeilen = (k) => (L(b.gruppen).find((g) => g.k === k) || { zeilen: [] }).zeilen;
  const einspruch = einspruchSatz(fristen, jetzt), letzte = (k) => { const x = zeilen(k)[0] || {}; return [s(x.um), tt(s(x.name))].filter(Boolean).join(" · "); }, schritte = (n) => tt(n === 1 ? "Schritt" : "Schritte");
  if (z.allein) return karte("bericht", BERICHT, { zahl: z.allein, wort: schritte(z.allein),
    zeile: an ? `${an} ${tt(an === 1 ? "ist angekündigt" : "sind angekündigt")}, ${einspruch}` : z.fehler ? `${z.fehler} ${tt(z.fehler === 1 ? "ist" : "sind")} ${tt("nicht gelungen.")}` : letzte("allein") });
  if (an) return karte("bericht", "Angekündigt", { zahl: an, wort: schritte(an), zeile: einspruch });
  return z.fehler ? karte("bericht", "Heute nicht gelungen", { zahl: z.fehler, wort: schritte(z.fehler), zeile: letzte("fehler") }) : null;
}
