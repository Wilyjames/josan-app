// ============================================================
//  befundRueckwege.js — la logique des trois gestes inverses d'un Befund (sans JSX).
//
//  Les portes existaient (befunde.js : befundZuruecknehmen, befundWiedereroeffnen,
//  aufgabeTrennen), nommées `@rueckweg` par leurs gestes directs, mais aucun
//  écran ne les appelait. Ici chacune a son bouton sur la ligne du Befund.
//
//  GESTE HUMAIN SEULEMENT : un clic ouvre la boîte de la maison (`frage`),
//  qui exige un motif ; sans « oui », rien n'est écrit. La trace au Verlauf
//  est posée par la porte elle-même (logEreignis) — pas par cet écran.
//  Le refus du serveur ou du verrou de mois clos revient par `ruf` (toast).
//  Droit : le même que les autres écritures de la Statistik (« kosten »).
// ============================================================
import { tt } from "../../i18n.js";
import { frage } from "../../lib/frage.js";
import { befundRepository } from "./befunde.js";

const ARTEN = {
  zuruecknehmen: {
    anker: "wirtschaft.befund.zuruecknehmen", label: "Zurücknehmen", gefahr: true,
    titel: "Befund zurücknehmen?",
    hinweis: "Der Befund bleibt mit Grund im Verlauf lesbar, gilt aber nicht mehr als offen.",
    titelKnopf: "Einen zu Unrecht angelegten Befund zurücknehmen",
    ok: "Befund zurückgenommen.",
    tun: (r, p) => r.befundZuruecknehmen(p),
  },
  wiedereroeffnen: {
    anker: "wirtschaft.befund.wiedereroeffnen", label: "Wiedereröffnen", gefahr: false,
    titel: "Befund wiedereröffnen?",
    hinweis: "Die Messung danach fällt weg, der Wert davor bleibt.",
    titelKnopf: "Einen abgeschlossenen oder zurückgenommenen Befund wieder öffnen",
    ok: "Befund wieder offen.",
    tun: (r, p) => r.befundWiedereroeffnen(p),
  },
  trennen: {
    anker: "wirtschaft.befund.aufgabe-trennen", label: "Aufgabe trennen", gefahr: true,
    titel: "Aufgabe vom Befund trennen?",
    hinweis: "Die Aufgabe bleibt beim Eigentümer; der Befund lässt sie los.",
    titelKnopf: "Die verknüpfte Aufgabe vom Befund lösen",
    ok: "Aufgabe getrennt.",
    tun: (r, p) => r.aufgabeTrennen(p),
  },
};

/** Quels gestes inverses l'état d'un Befund permet (ordre d'affichage). */
export function rueckwegeFuer(b) {
  if (!b) return [];
  const liste = [];
  if (b.status !== "zurueckgenommen") liste.push("zuruecknehmen");
  if (b.status === "abgeschlossen" || b.status === "zurueckgenommen") liste.push("wiedereroeffnen");
  if (b.aufgabeId) liste.push("trennen");
  return liste.map((art) => ({ art, ...ARTEN[art] }));
}

/** Le geste complet : question avec motif obligatoire, puis la porte.
 *  `fragen` et `repo` sont injectables pour les bancs. */
export async function rueckwegAusfuehren({ art, befund, akteur, ruf,
  fragen = frage, repo = befundRepository }) {
  const a = ARTEN[art];
  if (!a || !befund) return false;
  const antwort = await fragen({
    titel: tt(a.titel),
    text: `${befund.titel || ""}${befund.baustelle ? " · " + befund.baustelle : ""}`,
    details: tt(a.hinweis),
    gefahr: a.gefahr,
    okLabel: tt(a.label),
    eingabe: { label: tt("Grund"), pflicht: true, mehrzeilig: true },
  });
  if (!antwort || !antwort.ok || !String(antwort.text || "").trim()) return false;
  await ruf(() => a.tun(repo, { id: befund.id, grund: antwort.text, akteur }), a.ok);
  return true;
}

/** c-stat 03 (11.11.2026, S-INDEX-15) — les mois CLOS parmi ceux des Befunde affichés, en UNE lecture de
 *  `state:abschluss` (`repo.list()`), plus une par mois (`istGeschlossen` relit la clé entière à chaque appel).
 *  Même règle que `istGeschlossen` : clos = status « geschlossen » ; la clé du mois se lit sans ses espaces
 *  (mod-abschluss F3). Lecture en échec : tous ouverts — « Inconnu = ouvert », comme avant. */
export async function befundMonateZu(monate, repo) {
  const zu = {};
  let S;
  try { S = (await repo.list()) || {}; } catch { S = {}; }
  const status = {};
  for (const [k, v] of Object.entries(S && typeof S === "object" ? S : {})) status[String(k).trim()] = v && v.status;
  for (const m of monate || []) zu[m] = status[String(m).trim()] === "geschlossen";
  return zu;
}
