// JOSAN HANDELN 12 (24.12.2026) — « Bereite den Abschluss des Monats vor. » : la carte dit ce qui manque ; tout est prêt et la phrase porte le mot
// SCHLIESSEN (celui que l'écran demande de taper) : le mois se ferme après le « Ja », par la porte de l'écran, jamais « trotzdem ».
import { txt, nein, stand, neuLesen, RUECKNAHME } from "../handelnBueroHilfe.js";
import { euro, monatWort, monatText, wer, spur } from "./geldHilfe.js";
import { berlinTag, heuteIso } from "../../../lib/dates.js";

export const MONAT_TUER = Object.freeze({ SCHLIESSEN: "monatSchliessen" });
const NICHT = "Der Lohn dieses Monats ist nicht ganz gelesen. Es wird nichts abgeschlossen.";
/** Le mois dit ; sans année, le dernier déjà commencé. `null` : celui dont la paie s'occupe. */
export function monatDesSatzes(satz, jetzt) {
  const heute = berlinTag(jetzt); const w = monatWort(satz); const j = Number(heute.slice(0, 4)); const m = Number(heute.slice(5, 7)); const f = (a, b) => `${a}-${String(b).padStart(2, "0")}`;
  if (w) return f(w.j || (w.m > m ? j - 1 : j), w.m); if (/\b(?:letzten?|vorigen?|vergangenen?|des\s+letzten)\s+monats?\b/iu.test(satz)) return m === 1 ? f(j - 1, 12) : f(j, m - 1); return /\bdiese[rnms]?\s+monats?\b/iu.test(satz) ? heute.slice(0, 7) : null;
}
const ganz = (D) => !!D && (D.darf === false || !!(D.res && !D.planFehlt && !D.planFrueher && D.freigaben && D.abschluss && D.pruefung));
/** Tout le mois ; une source tombée se relit une fois toute seule. Ce qui manque encore après, la carte le dit. */
export async function lesenMonat(monat, profil) {
  const { lohnKetteLesen } = await import("../../lohn/kette1223/lesen.js"); const D = await lohnKetteLesen({ monat, profil }); if (ganz(D)) return D; await neuLesen(); return lohnKetteLesen({ monat, profil });
}
/** Ce qui sera photographié : un euro ou une personne de plus depuis la carte se voit. */
const abdruck = (D) => JSON.stringify([D.monat, ((D.res && D.res.rows) || []).map((r) => [txt(r.maId || r.name), Math.round((Number(r.brutto) || 0) * 100), Math.round((Number(r.auszahlung) || 0) * 100), Number(r.netMin) || 0]).sort((a, b) => a[0].localeCompare(b[0]))]);
/** Le jugement, le même pour la carte et pour la porte. `halt` : pourquoi le mois ne se ferme pas. */
export async function abschlussUrteil(D) {
  if (!D || D.darf === false) return { halt: "Das gehört nicht zu deinem Bereich." }; const [{ monatLaeuftNoch }, { punktText }, { abschlussVorher }] = await Promise.all([import("../../abschluss/logic.js"), import("../../abschluss/offen.js"), import("../../lohn/lohnAusgleich.js")]);
  if (!D.abschluss) return { halt: NICHT }; const ab = D.abschluss[D.monat] || null; if (ab && ab.status === "geschlossen") return { halt: `${monatText(D.monat)} ist schon abgeschlossen.` };
  if (monatLaeuftNoch(D.monat, heuteIso())) return { halt: `${monatText(D.monat)} läuft noch. Abschließen geht erst nach dem Monatsende.` };
  if (D.planFehlt || D.planFrueher) return { halt: `Nicht gelesen: ${D.planFehlt || D.planFrueher}. Es wird nichts abgeschlossen.` }; if (!D.pruefung || !D.res) return { halt: NICHT };
  const punkte = (D.pruefung.punkte || []).filter((p) => p && p.offen > 0); if (punkte.length || D.pruefung.offenGesamt > 0 || !D.pruefung.bereit) return { punkte, halt: "Der Monat ist noch nicht fertig.", text: punkte.map(punktText) };
  if (!D.jePerson) return { halt: "Alles ist fertig. Abschließen kann nur, wer die Beträge je Person sieht." };
  const alt = abschlussVorher({ monat: D.monat, abschluss: ab, bezahltAlt: (D.sd || {}).bereitsAusgezahltAlt || null, eigen: null }); if (alt.sperre) return { halt: "Dieser Monat ist nach der alten Regel ausgezahlt. Bitte im Lohn-Monat selbst abschließen." };
  return { alt, ab };
}
export const HILFE = Object.freeze({ ist: "Fordere die fehlenden Ist-Zeiten an", ln: "Fordere die fehlenden Leistungsnachweise an", kosten: "Ordne die offenen Kosten zu", belege: "Mahne die fehlenden Tankbelege an", lohnpruefung: "Trag die fehlenden Stundensätze ein" });
export async function monatLesen(o) {
  const m = monatDesSatzes(o.satz, o.jetzt); const D = await (o.lesen.lohnMonat || lesenMonat)(m, o.kontext.drole); const u = await abschlussUrteil(D); const M = D && D.monat ? monatText(D.monat) : ""; const zeilen = M ? [["Monat", M]] : [];
  if (u.text) { const bitten = [...new Set(u.punkte.map((p) => HILFE[p.id]).filter(Boolean))]; return { zeilen: [...zeilen, ...u.text.map((t, i) => [i ? "Und" : "Fehlt noch", t])], halt: `${u.halt}${bitten.length ? ` Josan kann das anfordern. Sag zum Beispiel: ${bitten.slice(0, 2).join(" · oder: ")}` : " Die offenen Punkte stehen im Lohn-Monat."}` }; }
  if (u.halt) return { zeilen, halt: u.halt }; const s = D.res.summe || {}; zeilen.push(["Personen", String((D.res.rows || []).length)], ["Brutto", euro(s.brutto || 0)], ["Offene Punkte", "keine"]);
  if (!/\bSCHLIESSEN\b/u.test(o.satz)) return { zeilen, halt: `Alles ist fertig. Weil danach Stunden und Sätze gesperrt sind, braucht Josan dein Wort dafür. Sag: Schließ den Monat ${M} ab, SCHLIESSEN` };
  return { zeilen, offen: ["Danach sind Stunden, Sätze und Zuschläge dieses Monats gesperrt.", "Zurücknehmen heißt: der Monat wird wieder geöffnet. Das steht dann im Verlauf."], schritt: { porte: MONAT_TUER.SCHLIESSEN, args: { monat: D.monat, stempel: abdruck(D), ...wer(o) }, text: `${M} abschließen` } };
}
export const MONAT_GESTEN = Object.freeze([{ id: "monat-abschluss", titel: "Monat abschließen", auftrag: "aufgabe-zuweisen", ansichten: ["lohnmonat", "lohnauto"], recht: ["abschluss"], re: /^(?:bitte\s+)?(?:(?:bereite|mach|mache)\b.*(?:\babschluss\b.*\bmonat|\bmonatsabschluss\b)|(?:schließe?|schliesse?)\s.*\bmonat|(?:schließe?|schliesse?)\s+(?:bitte\s+)?(?:den\s+)?(?:lohn\s+)?(?:(?:für|vom|im)\s+)?(?:den\s+)?(?:januar|februar|märz|april|mai|juni|juli|august|september|oktober|november|dezember)(?:\s+20\d\d)?(?:\s+ab)?(?:,?\s*schliessen)?\s*[.!]*$|mache?\s+(?:bitte\s+)?(?:den\s+|die\s+)?(?:lohn-?\s?|löhne\s|abrechnung\s|lohnabrechnung\s)?(?:(?:für|vom|im)\s+(?:den\s+)?)?(?:monat\s+)?(?:januar|februar|märz|april|mai|juni|juli|august|september|oktober|november|dezember)(?:\s+20\d\d)?\s+(?:zu|dicht|fertig)\s*[.!]*$|(?:den\s+)?(?:lohn-?\s?)?(?:monat\s+)?(?:januar|februar|märz|april|mai|juni|juli|august|september|oktober|november|dezember)(?:\s+20\d\d)?\s+(?:schließen|abschließen|zumachen)\s*[.!]*$)/iu, lesen: monatLesen }]);

const repo = async () => (await import("../../abschluss/repository.js")).abschlussRepository;
export const monatTueren = () => ({
  [MONAT_TUER.SCHLIESSEN]: async ({ monat, stempel, profil, schreibRechte, von } = {}) => {
    const D = await lesenMonat(monat, profil); const da = D && D.abschluss && D.abschluss[monat]; if (da && da.status === "geschlossen") return { ok: true, neu: false, hinweis: `${monatText(monat)} ist schon abgeschlossen.` };
    const u = await abschlussUrteil(D); if (u.halt) return nein("nicht_bereit", u.halt); if (abdruck(D) !== stempel) return nein("geaendert", "Der Lohn hat sich seit der Karte geändert. Es wurde nichts abgeschlossen.");
    const [{ schnappschuss }, { lohnAusgleich }] = await Promise.all([import("../../abschluss/logic.js"), import("../../lohn/lohnAusgleich.js")]);
    const r = await (await repo()).schliessen({ monat, akteur: von, rolle: profil, schreibRechte, hintergrund: true, erzwungen: false, notiz: null, schnappschuss: schnappschuss({ monat, lohnRes: D.res, pruefung: D.pruefung, vorher: u.alt.vorher }) });
    const aus = lohnAusgleich({ monat, abschluss: u.alt.abschluss, res: D.res });   // comme l'écran : l'écart d'un mois déjà payé reste noté pour le mois suivant
    if (aus && aus.summe && aus.summe.personen) await spur({ domaene: "lohn", aktion: "lohn_ausgleich_vorgemerkt", akteur: von, ref: monat, vorher: `bereits ausgezahlt ${euro(aus.summe.bereitsAusgezahlt)}`, nachher: `neu ${euro(aus.summe.neu)} · Ausgleich im Folgemonat ${euro(aus.summe.ausgleich)}`, grund: (u.ab && u.ab.wiedergeoeffnetGrund) || null, details: { monat, summe: aus.summe } });
    const { lohnkostenBeimAbschlussAn } = await import("../../statistik/lohnkosten.js"); const nach = ((await stand("state:monatsabschluss", {})) || {})[monat] || r || {};
    return { ok: true, neu: true, am: nach.geschlossenAm || null, hinweis: lohnkostenBeimAbschlussAn() ? "Die Lohnkosten je Baustelle hält Josan nicht fest. Das machst du in der Statistik." : null };
  },
  monatWiederOeffnen: async ({ monat, profil, schreibRechte, ergebnis, von } = {}) => {
    if (!ergebnis || !ergebnis.neu) return nein("nichts", "Hier ist nichts zurückzunehmen: der Monat war schon abgeschlossen."); const s = await stand("state:monatsabschluss", {}); if (!s) return nein("nicht_gelesen", NICHT);
    if (!s[monat] || s[monat].status !== "geschlossen" || s[monat].geschlossenAm !== ergebnis.am) return nein("geaendert", "Der Abschluss wurde inzwischen geändert. Es wird nichts überschrieben.");
    await (await repo()).oeffnen({ monat, grund: RUECKNAHME, akteur: von, rolle: profil, schreibRechte }); return { ok: true };
  },
});
