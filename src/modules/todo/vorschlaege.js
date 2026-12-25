// ZWILLING-SMART-4 (25.12.2026) : les System-Vorschläge du coin Aufgaben, UN calcul pour l'écran (TodoEcke.jsx) et pour Wily (« Übernimm den Vorschlag … als Aufgabe »).
// `vorschlaegeAus` : le corps de useVorschlaege, déplacé tel quel (pur). `vorschlaegeLaden` : les mêmes sources, lues hors de React.
import { dayDate, berlinTag, isoDay } from "../../lib/dates.js"; import { belegFehlt } from "../kraftstoff/logic.js"; import { laeuftAbListe } from "../verwaltung/logic.js"; import { ablaufSperrtFrage } from "../verwaltung/ablaufSperrt1223.js";
import { lnManagementListe, arbeitsliste } from "../ln/management.js"; import { rechnungFehltFuerTodo, rechnungFehltJetzt } from "../ln/rechnungFehltStand.js"; import { vorratRuheVorschlaege } from "../tagesbericht/vorratRuhe.js";
import { autoTodos, neueVorschlaege, vorschlaegeFuer, kostenAnomalieTitel } from "./logic.js";

/** `rechnungFehlt` : la liste de la file (C2-UEBUNG M4) ; null = clé éteinte. */
export function vorschlaegeAus({ anfragen: offeneAnfragen, vw, week, lnState, mitarbeiter, zeilen, rechnungFehlt, drole, todos, jetzt = new Date() }) {
  const anfragen = offeneAnfragen || [];
  // n154 : chaque anomalie transporte la DATE DE SON EVENEMENT. Sans elle,
  // `autoTodos` ne pouvait ancrer ses echeances que sur `now` — donc elles
  // poursuivaient l observateur et rien ne devenait jamais en retard.
  const belegeFehlen = anfragen.filter((a) => a.status !== "eingereicht" && belegFehlt(a))
    .map((a) => ({ id: a.id, mitarbeiter: a.mitarbeiter || a.name,
      datum: a.createdAt || a.datum || null }));
  const sperrt = ablaufSperrtFrage(vw, mitarbeiter || [], jetzt); const dokAblauf = laeuftAbListe(vw.maDokumente, vw.dokumentTypen, mitarbeiter || [])
    .map((d) => ({ maName: d.maName, typ: d.typName, refId: d.id, tage: d.tage,
      // n154 : la date de peremption etait DEJA la (`ablaufAm`), le
      // producteur ne transmettait que le nombre de jours restants — donc
      // l echeance se recalculait a chaque rendu au lieu d etre fixe.
      ablauf: d.ablaufAm || null,
      abgelaufen: d.status === "abgelaufen", ...(d.status === "abgelaufen" ? { sperrt: sperrt(d) } : {}) }));
  const lnListe = week ? lnManagementListe(week, lnState || {}) : [];
  const lnOffen = arbeitsliste(lnListe).filter((e) => e.needsLn && e.lnStand !== "kommt")   // S5 23.12 : pas d'Aufgabe pour une Schicht qui n'est pas finie
    // n154 : `dd` est le JOUR DE LA SCHICHT, deja calcule par
    // `lnManagementListe`. Il suffisait de le passer.
    .map((e) => ({ baustelle: e.title, key: e.key, id: e.key, datum: e.dd || null }));
  const cl = (x) => String(x || "").trim();
  // Rechnung fehlt : Baustelle active dieser Woche ohne RE-Haken/Rechnungs-Nr.
  const rechnungOffen = [];
  if (week) (week.blocks || []).forEach((b, bi) => {
    const titel = (b.titles || []).find(Boolean) || "";
    const aktiv = (b.days || []).some((d) => cl(d && d.uhrzeit) || cl(d && d.kunde) || cl(d && d.anr));
    const hatRe = cl(b.rechnr) || (b.days || []).some((d) => String(d && d.re) === "X");
    // n154 : la facture est due APRES les travaux — on ancre sur le
    // DERNIER jour actif du chantier cette semaine.
    let letzterTag = null;
    (b.days || []).forEach((d, di) => {
      if (cl(d && d.uhrzeit) || cl(d && d.kunde) || cl(d && d.anr)) letzterTag = di;
    });
    if (titel && aktiv && !hatRe) rechnungOffen.push({ baustelle: titel,
      key: `${week.tag}|${bi}`,
      datum: letzterTag == null ? null : dayDate(week.monday, letzterTag) });
  });
  // Anfrage Kraftstoff eingereicht (wartet auf Bearbeitung).
  const anfrageOffen = anfragen.filter((a) => a.status === "eingereicht")
    .map((a) => ({ id: a.id, mitarbeiter: a.mitarbeiter || a.name,
      datum: a.createdAt || a.datum || null }));
  // Anomalie de coût : Tankbeleg deutlich unter dem gesendeten Betrag.
  const kostenAnomalie = anfragen.filter((a) => a.beleg && a.beleg.belegBetrag != null
    && a.beleg.betragGesendet != null && (a.beleg.belegBetrag - a.beleg.betragGesendet) <= -20)
    .map((a) => ({ id: a.beleg.id, titel: kostenAnomalieTitel(a),
      datum: a.beleg.datum || a.beleg.createdAt || a.createdAt || null,
      beschreibung: "Beleg deutlich unter dem gesendeten Betrag — prüfen." }));
  // n154 : deplie les Schichten non confirmees en liste DATEE. Une seule
  // proposition en sortira (voir autoTodos), mais ancree sur la plus
  // proche des Schichten concernees.
  const unbestDatiert = [];
  for (const z of (zeilen || [])) {
    for (const e of [...(z.offen || []), ...(z.pendeln || []), ...(z.geaendert || [])]) {
      const d = e && e.monday != null && e.tag != null ? dayDate(e.monday, e.tag) : null;
      unbestDatiert.push({ name: z.name, datum: d });
    }
  }
  const drafts = autoTodos({
    lnOffen, belegeFehlen, dokAblauf,
    rechnungOffen: rechnungFehlt === null ? rechnungOffen : rechnungFehltFuerTodo(rechnungFehlt), anfrageOffen, kostenAnomalie,
    // n154, le cas le plus lourd : c etait un NOMBRE (`ub.badge`), donc il
    // n existait AUCUNE date a laquelle s ancrer. Or confirmer une Schicht
    // n a de sens qu AVANT qu elle ait lieu. `ub.zeilen` porte deja les
    // Einsatze eux-memes — il suffisait de les deplier.
    schichtUnbestaetigt: unbestDatiert,
  }, jetzt);
  return neueVorschlaege(vorschlaegeFuer(vorratRuheVorschlaege(drafts), drole), todos || []);   // C4 : sans les 5 familles qui doublent la file
}

/** { vorschlaege, fehlt } : ce qui n'est pas lu est nommé, jamais compté pour « rien ». null : sans les Aufgaben, on ne sait pas ce qui est déjà repris. */
export async function vorschlaegeLaden({ welt, kontext, jetzt, lesen = {} }) {
  const d = (welt && welt.data) || {}, heute = berlinTag(jetzt), week = (d.weeks || []).find((w) => w && w.monday && Array.from({ length: 7 }, (_, t) => isoDay(dayDate(w.monday, t))).includes(heute)) || null;
  const [{ koordinationRepository }, { verwaltungRepository }, { RS_LESEN }, { unbestaetigtZeilen }, { leseFehlerFuer }] = await Promise.all([import("../koordination/repository.js"), import("../verwaltung/repository.js"), import("../assistent/voll1224/rsLesen.js"), import("../assistent/handelnEmpfaenger.js"), import("../../lib/leseFehler.js")]);
  const still = (f) => f().catch(() => null); const [K, tank, vw, ln, zeilen] = await Promise.all([still(() => koordinationRepository.uebersicht({ drole: kontext.drole })), still(() => (lesen.rsKraftstoff || RS_LESEN.rsKraftstoff)()), still(() => verwaltungRepository.uebersicht()), still(() => lesen.lnStand()), week ? still(() => unbestaetigtZeilen(week)) : []]);
  if (!K || K.leseFehler) return null; const vwDa = vw && !vw.ohneWert && !leseFehlerFuer(["state:verwaltung"]) ? vw : null;
  const fehlt = [[tank, "Tankanfragen"], [vwDa, "Dokumente"], [ln, "Leistungsnachweise"], [week, "Plan dieser Woche"], [zeilen, "Bestätigungen"]].filter(([x]) => !x).map(([, n]) => n);
  return { fehlt, vorschlaege: vorschlaegeAus({ anfragen: tank && tank.anfragen, vw: vwDa || {}, week: ln ? week : null, lnState: ln, mitarbeiter: (d.stammdaten || {}).mitarbeiter || [], zeilen, rechnungFehlt: rechnungFehltJetzt(), drole: kontext.drole, todos: K.todos, jetzt }) };
}
