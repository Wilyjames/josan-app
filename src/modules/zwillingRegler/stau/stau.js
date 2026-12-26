// C2-BLOCKADEN (23.12.2026, ordre du Chef) — « Warum geht es nicht weiter? » : les mots et la lecture (zwilling_stau_lesen, migration
// 20261223142000). Clé zwilling:warum_stau_1223 ; AUS : l'écran n'est pas monté et rien n'est lu. Le serveur ne rend que des nombres,
// jamais le texte d'une Meldung ni un motif, et rien de la paie.
import { schalterAn } from "../../../lib/schalterKarte.js";
import { linkAdresse } from "../../../lib/navigation/adresse.js";
import { verlaufAkteur } from "../../../lib/akteurKarte.js";

export const STAU_SCHALTER = "zwilling:warum_stau_1223";
export const stauAn = (an = schalterAn) => { try { return an(STAU_SCHALTER) === true; } catch { return false; } };

const MEIN = Object.freeze({ knopf: "In „Mein Überblick“ entscheiden", ziel: linkAdresse("/mein_zwilling") });
const LISTE = Object.freeze({ knopf: "Aufträge ansehen", ziel: linkAdresse("/mein_zwilling") });
/** Chaque cause : ce qui ne va pas, la suite si personne n'agit, ce qu'il faut faire, et le bouton. `selbst` : le serveur le range seul quand sa clé est allumée. */
export const URSACHEN = Object.freeze({
  schritt_ohne_person: { folge: "Niemand wird daran erinnert, der Ablauf steht", eins: "Schritt in einem Ablauf hat keine zuständige Person", viele: "Schritte in Abläufen haben keine zuständige Person", tun: "Eine Person oder eine Vertretung bestimmen", ...MEIN, knopf: "Abläufe öffnen" },
  schritt_ueberfaellig: { folge: "Die nächsten Schritte beginnen nicht", eins: "Schritt in einem Ablauf ist überfällig", viele: "Schritte in Abläufen sind überfällig", tun: "Erledigen oder weitergeben", ...MEIN, knopf: "Abläufe öffnen" },
  schritt_wartet_ja: { folge: "Der Schritt bleibt offen und wird weiter angemahnt", eins: "Vorschlag zu einem Ablauf wartet seit über 2 Tagen auf ein Ja", viele: "Vorschläge zu Abläufen warten seit über 2 Tagen auf ein Ja", tun: "Ja oder Nein sagen", ...MEIN },
  auftrag_wartet_ja: { folge: "Der Zwilling führt nichts davon aus", eins: "Auftrag des Zwillings wartet seit über 2 Tagen auf ein Ja", viele: "Aufträge des Zwillings warten seit über 2 Tagen auf ein Ja", tun: "Ja oder Nein sagen", ...MEIN },
  auftrag_vorschlag: { folge: "Der Zwilling führt nichts davon aus", eins: "Vorschlag des Zwillings liegt seit über einer Woche", viele: "Vorschläge des Zwillings liegen seit über einer Woche", tun: "Übernehmen oder verwerfen", ...MEIN },
  auftrag_doppelt: { folge: "Dieselbe Frage steht mehrmals in der Liste", eins: "Auftrag ist doppelt", viele: "Aufträge sind doppelt", tun: "Der ältere wird zurückgezogen", selbst: true, ...LISTE },
  auftrag_fehler: { folge: "Was erledigt werden sollte, ist nicht erledigt", eins: "Auftrag konnte nicht ausgeführt werden", viele: "Aufträge konnten nicht ausgeführt werden", tun: "Noch einmal ausführen oder verwerfen", ...LISTE },
  auftrag_liegt: { folge: "Freigegeben, aber noch nichts geschrieben", eins: "Auftrag ist freigegeben, aber noch nicht ausgeführt", viele: "Aufträge sind freigegeben, aber noch nicht ausgeführt", tun: "„Mein Überblick“ öffnen, dann laufen sie", ...LISTE },
  fakt_ohne_person: { folge: "Niemand sieht sie", eins: "Hinweis gehört zu einem Profil, das niemand benutzt", viele: "Hinweise gehören zu einem Profil, das niemand benutzt", tun: "Das Profil einer Person geben", knopf: "Zwilling-Steuerung öffnen", ziel: linkAdresse("/zwilling_regler") },
  fakt_alt: { folge: "Sie zählen mit, obwohl sie vielleicht erledigt sind", eins: "Hinweis wurde seit 7 Tagen nicht mehr gemeldet", viele: "Hinweise wurden seit 7 Tagen nicht mehr gemeldet", tun: "Sie werden geschlossen", selbst: true, ...LISTE, knopf: "„Mein Überblick“ öffnen" },
  ereignis_offen: { folge: "Der Zwilling rechnet weiter damit", eins: "Gemeldetes Ereignis ist seit 14 Tagen offen", viele: "Gemeldete Ereignisse sind seit 14 Tagen offen", tun: "Unten schließen, was erledigt ist" },
  glocke_konto_zu: { folge: "Dort liest sie niemand", eins: "Meldung liegt bei einem deaktivierten Konto", viele: "Meldungen liegen bei einem deaktivierten Konto", tun: "Sie gehen an die heute zuständige Person", selbst: true, ...LISTE, knopf: "„Mein Überblick“ öffnen" },
  glocke_kritisch: { folge: "Vielleicht weiß noch niemand davon", eins: "Kritische Meldung ist seit 3 Tagen nicht zur Kenntnis genommen", viele: "Kritische Meldungen sind seit 3 Tagen nicht zur Kenntnis genommen", tun: "In der Glocke „Zur Kenntnis genommen“ drücken" },
});
const OHNE = Object.freeze({ eins: "Punkt geht nicht weiter", viele: "Punkte gehen nicht weiter", tun: "", folge: "" });

/** « 23.12.2026 » (Berlin) ou null si illisible. */
export function tagBerlin(iso) {
  const d = new Date(iso || NaN);
  return Number.isNaN(d.getTime()) ? null : new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", year: "numeric" }).format(d);
}
/** La réponse du serveur → ce que l'écran montre ; null si elle n'est pas lisible (jamais un faux 0). PUR. */
export function stauZeilen(d) {
  if (!d || typeof d !== "object" || !Array.isArray(d.ursachen)) return null;
  return d.ursachen.filter((u) => u && Number(u.anzahl) > 0).map((u) => {
    const w = URSACHEN[u.id] || OHNE, n = Number(u.anzahl);
    return { id: u.id, anzahl: n, was: n === 1 ? w.eins : w.viele, tun: w.selbst && d.raeumt_selbst === false ? "Das Aufräumen ist ausgeschaltet" : w.tun, folge: w.folge, knopf: w.knopf || null, ziel: w.ziel || null,
      seit: tagBerlin(u.aelteste), profil: u.profil || null, wer: Array.isArray(u.wer) ? u.wer.filter(Boolean) : [] };
  });
}
async function rpc(name, args) {
  try {
    const { supabase } = await import("../../../supabase.js");
    const { data, error } = await supabase.rpc(name, args);
    return error ? { fehler: true, code: String(error.code || "") } : data;
  } catch { return { fehler: true, code: "" }; }
}
/** Le serveur ne répond qu'à la direction : un autre profil ne demande pas, il reçoit la même réponse sans 403 (FONCTIONS-1, 25.12.). Profil pas encore connu : on demande. */
const nurLeitung = () => { const a = verlaufAkteur(), d = a && a.drole; return !!d && !["chefin", "master"].includes(d); };
/** Ce qui change « Warum geht es nicht weiter? » : son signal relit la carte (echtzeit:tabellen_1226). */
export const STAU_TABELLEN = /^(zwilling_(auftraege|vertretung|bereich_stopp)|netz_motor_(aktionen|vorgaenge))$/;
export const STAU_PORTEN = Object.freeze({ lesen: async () => (nurLeitung() ? { fehler: true, code: "42501" } : rpc("zwilling_stau_lesen")), schliessen: (id) => rpc("zwilling_fakt_schliessen", { p_id: id }) });
