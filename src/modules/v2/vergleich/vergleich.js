// ============================================================
//  V2 · VERGLEICH · vergleich.js (compte 2, C2-VERGLEICH, lot F2 = R11 ; concept 17.3 « Comparaison », 17.4, 18.6)
//  LA COMPARAISON V1 ↔ V2 SUR LA MÊME POPULATION, ET LE REGISTRE DES DIFFÉRENCES QUI EN SORT. Calcul seulement : ni pilote,
//  ni écran, ni écriture.
//   · Population : les Schichten de la semaine montrée par la V2 ; la V1 (« Diese Woche prüfen », Machbarkeit) a lu la MÊME
//     semaine. Une Schicht que la V1 juge et que la V2 ne connaît pas → « nur V1 » (anderer Umfang), jamais ignorée.
//   · Par Schicht : la classe V1 (Lücke → nicht möglich, zu bestätigen, gedeckt → bereit ; sans poste ouvert → bereit, la V1
//     ne contrôlant pas la Besetzung ; « nicht beurteilbar » → pas de classe) contre le verdict V2 affiché.
//   · Chaque différence est une ligne du registre au format de la fiche 17.4 (pilot/plan.js `abweichungAnlegen`, c2-pilot) :
//     aktuell (V1), v2, versionen lues. Le MOTIF n'est que PROPOSÉ, et seulement quand il est certain par construction
//     (anderer Umfang, fehlende Daten) ; sinon « offen ». La décision motivée reste au responsable : `entscheidung: null`.
//   · Rien de lu → « nicht gemessen », jamais 0.
//  PUR : seul import le kern (v2). Aucune horloge, aucune clé, aucune paie.
// ============================================================
import { schlechtester, ZUSTAND_TEXT } from "../kern/index.js";

export const NICHT = "nicht gemessen";
/** Les six motifs du 17.4 — mêmes clés que pilot/plan.js `MOTIVE` (c2-pilot). */
export const MOTIVE = Object.freeze(["umfang", "daten_fehlen", "regel_falsch", "echter_konflikt", "loesung_verpasst", "erklaerung_ungenuegend"]);
const MOTIV_TEXT = Object.freeze({ umfang: "anderer Umfang", daten_fehlen: "fehlende Daten", regel_falsch: "falsche Regel", echter_konflikt: "echter Konflikt",
  loesung_verpasst: "nützliche Lösung verpasst", erklaerung_ungenuegend: "Erklärung ungenügend" });
const RANG = Object.freeze({ bereit: 0, zu_bestaetigen: 1, nicht_moeglich: 2 });
/** V1 (Machbarkeit) → classe V2 ; null = pas de classe comparable. */
export const V1_KLASSE = Object.freeze({ gedeckt: "bereit", zu_bestaetigen: "zu_bestaetigen", luecke: "nicht_moeglich", nicht_beurteilbar: null });
const V1_TEXT = Object.freeze({ luecke: "Lücke", zu_bestaetigen: "zu bestätigen", gedeckt: "gedeckt", nicht_beurteilbar: "nicht beurteilbar" });
const liste = (x) => (Array.isArray(x) ? x : []);
const zt = (z) => ZUSTAND_TEXT[z] || String(z);

/**
 * @param o.v2        les verdicts V2 de la semaine montrée (echt.js `echteVerdikte` : engagementId, zustand, domaenen, tag, baustelle, gruende, fehlend, quellen)
 * @param o.v1        la réponse V1 rangée par Schicht (gesamtEcht.js `v1Machbarkeit` : { gelesen, jeSchicht: { id: { status, offen } } })
 * @param o.versionen ce qui a été lu : { rechnungsId, quellen }
 * → { stand, grund?, population, zeilen, register, summe, kriterium }
 */
export function v1v2Vergleichen({ v2 = null, v1 = null, versionen = {} } = {}) {
  if (!Array.isArray(v2)) return nichtGemessen("V2-Verdikte nicht gelesen");
  if (!v1 || v1.gelesen !== true) return nichtGemessen("V1 (Machbarkeit) nicht gelesen");
  if (!v2.length) return nichtGemessen("Keine Schicht in der gezeigten Woche");
  const v1Je = v1.jeSchicht && typeof v1.jeSchicht === "object" ? v1.jeSchicht : {};
  const v2Ids = new Set(v2.map((v) => v.engagementId));
  const nurV1 = Object.keys(v1Je).filter((k) => !v2Ids.has(k)).sort();
  const vers = Object.freeze({ rechnungsId: versionen.rechnungsId ?? null, quellen: { ...(versionen.quellen || {}) } });

  const zeilen = v2.map((v) => zeileVergleichen(v, v1Je[v.engagementId] || null));
  for (const k of nurV1) {
    const s = v1Je[k];
    zeilen.push({ engagementId: k, tag: "", baustelle: "—", v1: v1Text(s), v1Klasse: V1_KLASSE[s.status] ?? null, v2: "nicht in der V2-Woche", v2Klasse: null,
      gleich: false, richtung: "nur V1", wichtig: true, motivVorschlag: "umfang", hinweis: "Die V1 beurteilt diese Schicht, die V2 kennt sie nicht: Umfang prüfen." });
  }
  const register = zeilen.filter((z) => !z.gleich).map((z) => Object.freeze({
    engagementId: z.engagementId, tag: z.tag, baustelle: z.baustelle,
    aktuell: z.v1, v2: z.v2, versionen: vers, richtung: z.richtung, wichtig: z.wichtig,
    motiv: z.motivVorschlag, motivText: z.motivVorschlag ? MOTIV_TEXT[z.motivVorschlag] : "offen – vom Verantwortlichen einzuordnen",
    motivVorgeschlagen: !!z.motivVorschlag, hinweis: z.hinweis,
    entscheidung: null, begruendung: null, schreibt: false,
  }));
  const proMotiv = Object.fromEntries(MOTIVE.map((m) => [m, register.filter((r) => r.motiv === m).length]));
  const wichtigOffen = register.filter((r) => r.wichtig && !r.entscheidung).length;
  const summe = {
    verglichen: zeilen.length, gleich: zeilen.filter((z) => z.gleich).length, abweichend: register.length,
    v2Strenger: register.filter((r) => r.richtung === "V2 strenger").length, v2Milder: register.filter((r) => r.richtung === "V2 milder").length,
    ohneVergleich: register.filter((r) => r.richtung === "nicht vergleichbar").length, nurV1: nurV1.length,
    wichtig: register.filter((r) => r.wichtig).length, proMotiv, motivOffen: register.filter((r) => !r.motiv).length,
  };
  return Object.freeze({
    stand: "gemessen",
    population: Object.freeze({ v2Schichten: v2.length, v1Schichten: Object.keys(v1Je).length, gemeinsam: v2.length, nurV1, gleich: nurV1.length === 0,
      text: nurV1.length ? `Nicht dieselbe Population: ${nurV1.length} Schicht(en) nur in der V1` : `Dieselbe Population: ${v2.length} Schichten der Woche, V1 und V2` }),
    zeilen, register, summe,
    // 17.3, phase « Comparaison » : critère de poursuite.
    kriterium: Object.freeze({ text: "Alle wichtigen Abweichungen erklärt oder korrigiert", erfuellt: wichtigOffen === 0, offen: wichtigOffen }),
    text: `${summe.verglichen} Schichten verglichen · ${summe.gleich} gleich · ${summe.abweichend} abweichend (${summe.wichtig} wichtig)`,
  });
}

function nichtGemessen(grund) {
  return Object.freeze({ stand: NICHT, grund, population: null, zeilen: [], register: [], summe: null,
    kriterium: Object.freeze({ text: "Alle wichtigen Abweichungen erklärt oder korrigiert", erfuellt: null, offen: null }), text: `V1/V2-Vergleich: ${NICHT} (${grund})` });
}

function v1Text(s) {
  return s ? `V1 (Machbarkeit): ${V1_TEXT[s.status] || s.status} · ${Number(s.offen) || 0} offen` : "V1 (Machbarkeit): kein offener Posten";
}

function zeileVergleichen(v, s) {
  const v1Klasse = s ? (V1_KLASSE[s.status] ?? null) : "bereit";
  const v2Klasse = v.zustand in RANG ? v.zustand : null;
  const basis = { engagementId: v.engagementId, tag: v.tag || "", baustelle: v.baustelle || "—", v1: v1Text(s), v1Klasse, v2: `V2: ${zt(v.zustand)}`, v2Klasse };
  if (!v1Klasse || !v2Klasse) {
    return { ...basis, gleich: false, richtung: "nicht vergleichbar", wichtig: false, motivVorschlag: "daten_fehlen",
      hinweis: !v1Klasse ? "Die V1 kann diese Schicht nicht beurteilen." : "Der V2-Zustand ist unbekannt." };
  }
  if (v1Klasse === v2Klasse) return { ...basis, gleich: true, richtung: "gleich", wichtig: false, motivVorschlag: null, hinweis: null };
  const richtung = RANG[v2Klasse] > RANG[v1Klasse] ? "V2 strenger" : "V2 milder";
  const wichtig = Math.abs(RANG[v2Klasse] - RANG[v1Klasse]) === 2;
  // Les motifs certains par construction, sinon « offen ».
  const dom = v.domaenen && typeof v.domaenen === "object" ? v.domaenen : null;
  const roh = dom ? schlechtester(Object.values(dom)) : null;
  let motivVorschlag = null, hinweis = "Ursache nicht eindeutig: vom Verantwortlichen einzuordnen.";
  if (dom && roh === v1Klasse && roh !== v2Klasse) {
    motivVorschlag = "daten_fehlen"; hinweis = "Die Fachprüfung der V2 gleicht der V1; der Unterschied kommt allein aus nicht gelesenen Quellen.";
  } else if (dom && richtung === "V2 strenger" && dom.personal === v1Klasse && RANG[roh] > RANG[v1Klasse]) {
    motivVorschlag = "umfang"; hinweis = `Personal wie V1; die V2 prüft zusätzlich ${Object.keys(dom).filter((d) => d !== "personal" && RANG[dom[d]] > RANG[v1Klasse]).join(", ")} (die V1 nicht).`;
  } else if (!s && richtung === "V2 strenger") {
    hinweis = "Die V1 sieht keinen offenen Posten und prüft die eingeteilten Personen nicht; die V2 schon. Ursache einzuordnen.";
  }
  return { ...basis, gleich: false, richtung, wichtig, motivVorschlag, hinweis };
}
