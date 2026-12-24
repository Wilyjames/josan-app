// JOSAN HANDELN 12 (24.12.2026) — « Bereite die Nachweise des Monats vor. » : après le « Ja », le Sammel-PDF de l'onglet Nachweis (les mêmes fonctions :
// sammelFrisch.js, monatsende.js, nachweisSammelPdf.js) est enregistré sur cet appareil, et chaque personne apprend que sa feuille est prête, comme à l'écran.
// Seulement les personnes dont le Lohn du mois est libéré, et dont le montant n'a pas changé depuis.
import { txt, nein, stand, rufNeu } from "../handelnBueroHilfe.js";
import { kurz, monatText, wer } from "./geldHilfe.js";
import { monatDesSatzes } from "./geldMonat.js";
import { berlinTag } from "../../../lib/dates.js";

export const NACHWEIS_TUER = Object.freeze({ PDF: "nachweiseErzeugen" });
const NICHT = "Lohn, Zeiten oder Plan sind nicht ganz gelesen. Es wird nichts erzeugt.";
const KEYS = Object.freeze(["app:stammdaten", "state:lohnsaetze", "state:lohnkonfig", "state:lohnkonditionen", "state:ist", "state:antraege", "state:conf", "state:conf2", "state:anwesen", "state:durchfuehrung", "state:zeitbefunde", "state:azkeinstellungen", "state:nachweis", "state:azkkorrektur", "state:monatsabschluss", "state:lohnsonderfall", "state:verwaltung", "state:buero", "state:buerokonfig", "state:lohnfreigabe", "plan:index"]);

/** Les feuilles du mois, calculées comme l'onglet Nachweis. `null` : une source manque (jamais une feuille à moitié). */
export async function nachweisLage(monat, heute) {
  const [{ leseFehlerFuer }, { normSd }, { verschmelzen }, { planungRepository, wochenLesen }, quelle, L, istGilt, { befundKarte }, { schluesselKarteNormalisieren }, { nachweisQuellenLesen }, { frischeFreigaben }, { sammelNachweise, sammelFreigegebene }, { lohnRepository }, { sonderfallRepository }, { statusMapOhneAbwesende }] = await Promise.all([
    import("../../../lib/leseFehler.js"), import("../../../lib/lohn.js"), import("../../../lib/lohnsaetze.js"), import("../../../data/repositories/planung.js"), import("../../lohn/lohnMonatQuelle.js"), import("../../lohn/logic.js"), import("../../lohn/istGilt.js"), import("../../zeitbefund/leser.js"), import("../../../lib/format.js"), import("../../lohn/nachweisQuellen.js"), import("../../lohn/sammelFrisch.js"), import("../../lohn/monatsende.js"), import("../../lohn/repository.js"), import("../../lohn/sonderfall.js"), import("../../lohn/abwesendSofort1224.js")]);
  const [tags, sdRoh, saetze, konfigRoh, ist, antraege, conf, conf2, anwesen, durchfuehrung, zeitbefunde, freigaben, quellen, sonderfaelle, , verwaltung, abschluesse] = await Promise.all([planungRepository.listWeeks(), stand("app:stammdaten"), stand("state:lohnsaetze", {}), stand("state:lohnkonfig", {}), stand("state:ist", {}), stand("state:antraege", []), stand("state:conf", {}), stand("state:conf2", {}), stand("state:anwesen", {}), stand("state:durchfuehrung", {}), stand("state:zeitbefunde", {}), lohnRepository.freigaben(), nachweisQuellenLesen(), sonderfallRepository.alle(), lohnRepository.konditionen(), stand("state:verwaltung", {}), stand("state:monatsabschluss", {})]);
  if (!sdRoh || !saetze || !konfigRoh || !ist || !antraege || !conf || !conf2 || !anwesen || !durchfuehrung || !zeitbefunde || !freigaben || !quellen || !Array.isArray(tags)) return null;
  const weeks = tags.length ? await wochenLesen(tags, { basis: false }) : []; if (weeks.length !== tags.length || weeks.some((w) => !w) || leseFehlerFuer([...KEYS])) return null;
  const sd = normSd(verschmelzen(sdRoh, saetze)); const konfig = quelle.lohnMonatKonfig(konfigRoh, heute); const statusMap = konfig.nurBestaetigt ? istGilt.statusMapMitAbrechnung(istGilt.statusMapMitIst(statusMapOhneAbwesende(L.statusMapAlle({ weeks }, conf, conf2), { weeks }, { antraege, freigaben: (verwaltung || {}).urlaubFreigaben, abschluesse, durchfuehrung, ist }), ist), zeitbefunde, { weeks }) : null;
  const einsaetze = quelle.lohnZaehltMarkiert(quelle.lohnEinsaetzeAus({ weeks, stammdaten: sd }), konfig, statusMap); const befund = befundKarte({ anwesen, ist, antraege, conf: conf2, zusatz: zeitbefunde, durchfuehrung: schluesselKarteNormalisieren(durchfuehrung) });
  const frei = sammelFreigegebene({ sd, monat, freigaben }); const frisch = await frischeFreigaben({ sd, monat, einsaetze, konfig, statusMap, ist, befund, sonderfaelle: sonderfaelle || undefined, quellen, freigaben });
  const liste = sammelNachweise({ sd, monat, einsaetze, ist, befund, quellen, freigaben: frisch.freigaben });
  return { liste, frei: frei.map((m) => txt(m.name)), veraltet: frisch.veraltet, stempel: JSON.stringify(liste.map((x) => [x.ma.id, x.n])) };
}

async function nachweiseLesen(o) {
  const heute = berlinTag(o.jetzt); const vor = (() => { const [j, m] = heute.split("-").map(Number); return m === 1 ? `${j - 1}-12` : `${j}-${String(m - 1).padStart(2, "0")}`; })(); const monat = monatDesSatzes(o.satz, o.jetzt) || vor; if (monat > heute.slice(0, 7)) return { halt: "Dieser Monat hat noch nicht begonnen.", zeilen: [["Monat", monatText(monat)]] };
  const l = await (o.lesen.nachweise || nachweisLage)(monat, heute); if (!l) return { halt: NICHT }; const namen = l.liste.map((x) => txt(x.ma.name)); const ohne = l.frei.filter((n) => !namen.includes(n) && !l.veraltet.includes(n));
  const zeilen = [["Monat", monatText(monat)], ["Nachweise", namen.length ? `${namen.length}: ${kurz(namen, 12)}` : "keine"]]; const offen = [...(l.veraltet.length ? [`Fehlt, weil sich der Betrag seit der Freigabe geändert hat: ${kurz(l.veraltet)}`] : []), ...(ohne.length ? [`Ohne Nachweis, weil keine Stunden auf Baustellen da sind: ${kurz(ohne)}`] : [])];
  if (!namen.length) return { zeilen, offen, halt: l.frei.length ? "Für diesen Monat gibt es keinen Nachweis zu erzeugen." : `Für ${monatText(monat)} ist noch kein Lohn freigegeben. Erst danach gibt es Nachweise.` };
  return { zeilen, offen: [...offen, "Nur Personen, deren Lohn freigegeben ist. Büro-Nachweise machst du im Lohn selbst.", `${namen.length === 1 ? "Die Person bekommt" : "Alle diese Personen bekommen"} die Nachricht „Stundenzettel bereit“. Das lässt sich nicht zurücknehmen.`],
    schritt: { porte: NACHWEIS_TUER.PDF, args: { monat, stempel: l.stempel, ruf: rufNeu(), ...wer(o) }, text: `Ein PDF mit ${namen.length === 1 ? "1 Nachweis" : `${namen.length} Nachweisen`} auf diesem Gerät speichern` } };
}
export const NACHWEIS_GESTEN = Object.freeze([{ id: "nachweise-monat", titel: "Nachweise des Monats", auftrag: "aufgabe-zuweisen", ansichten: ["lohnauto", "lohnmonat"], recht: ["lohn"], re: /^(?:bitte\s+)?(?:bereite?|erstelle?|erzeuge?|mache?|drucke?)\b(?!.*\bleistungsnachweis).*(?:\bnachweise?\b|\bstundenzettel\b)/iu, lesen: nachweiseLesen }]);

/** Les cartes déjà exécutées : un second « Ja » n'enregistre pas un second fichier et ne sonne chez personne. */
const GETAN = new Set();
export const nachweisTueren = () => ({
  [NACHWEIS_TUER.PDF]: async ({ monat, stempel, ruf, von } = {}) => {
    if (GETAN.has(ruf)) return { ok: true, hinweis: "Das PDF ist schon gespeichert." }; const l = await nachweisLage(monat, berlinTag(new Date())); if (!l) return nein("nicht_gelesen", NICHT);
    if (l.stempel !== stempel) return nein("geaendert", "Stunden oder Freigaben haben sich seit der Karte geändert. Es wurde nichts erzeugt."); if (GETAN.has(ruf)) return { ok: true, hinweis: "Das PDF ist schon gespeichert." }; GETAN.add(ruf);
    let datei; try { const { nachweisSammelPdfErzeugen } = await import("../../lohn/nachweisSammelPdf.js"); datei = await nachweisSammelPdfErzeugen(l.liste.map((x) => x.n), { monat }); } catch (e) { GETAN.delete(ruf); throw e; }
    const { lohnRepository } = await import("../../lohn/repository.js"); const stumm = []; for (const { ma } of l.liste) { try { await lohnRepository.nachweisErzeugt({ monat, mitarbeiterId: ma.id, name: ma.name, bereich: "baustelle", datei, akteur: von }); } catch { stumm.push(txt(ma.name)); } }
    return { ok: true, hinweis: [`Gespeichert: ${datei}`, stumm.length ? `Nicht benachrichtigt: ${stumm.join(", ")}` : ""].filter(Boolean).join(" · ") };
  },
});
