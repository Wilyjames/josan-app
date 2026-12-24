// ============================================================
//  PLANSPIEL · PLAN 1222 · OPTIMUM · P2 — DÉTECTER L'ANORMAL MAINTENANT (konzept/1-KONZEPT.md §7 n° 5). PUR : l'heure est passée.
//
//  UN SIGNAL PORTE SUR UN FAIT À VÉRIFIER, JAMAIS SUR UNE PERSONNE. Il dit ce qui a été lu, le seuil qui l'a fait sortir, d'où
//  vient ce seuil, où regarder, et le geste qui le ferme. Aucun texte ne porte un nom, un id ni un montant ; aucun mot ne juge.
//
//  PEU DE FAUSSES ALERTES :
//   · une donnée absente ne produit AUCUN signal : elle est comptée dans `stumm` avec sa raison ;
//   · ce qui porte déjà sa justification (Besonderheit, Umweg, décision prise) se tait ;
//   · une même cause = un seul signal (toute l'équipe a fini tard → la Schicht ; la moitié des Belege d'une semaine sans
//     Schicht → le plan de cette semaine est à vérifier, pas les personnes) ;
//   · l'habitude se mesure sur l'historique SEUL (la valeur d'aujourd'hui ne déplace pas sa propre règle), avec la médiane et
//     l'écart médian d'assistent/anomalien.js, dès la première valeur lue (le texte dit sur combien il s'appuie), un écart fort ET utile (SCHWELLEN).
//
//  auffaelligkeiten(daten, { regeln, erledigt }) — daten (tout est facultatif ; absent ou null = non lu) :
//    jetzt      minute epoch
//    schichten  [{ id, segment, baustelle, personIds }]        (lesen.js#schichtenAusWelt)
//    fenster    { von, bis } en jours ISO : les jours que `schichten` couvre vraiment ; hors de là, un Beleg n'est pas jugé
//    belege     [{ id, personId, fahrzeugId, tag, tagQuelle, schichtTag, begruendet }]   (lesen.js#belegeAusAnfragen)
//    zuordnungen [{ fahrzeugId, personId, von, bis }]          jours ISO inclus, bis null = en cours
//    ist        [{ id, schichtId, personId, tag, plan: segment, ist: segment, entschieden }]   (lesen.js#istAusZeitbefunden)
//    verbrauch  [{ fahrzeugId, ist, soll, messungen }]         l/100 km de plein à plein (kraftstoff/logic.js#echterVerbrauch)
//    reihen     [{ id, titel, einheit, quelle, ziel?, mindestAbstand, jetzt: { wert, titel }, vorher: [{ wert, gemessen, titel }] }]
//  → { schreibt: false, signale: [{ id, art, titel, text, gemessen: { wert, einheit }, schwelle: { wert, einheit, text, herkunft },
//        quelle: [..], objekt: { art, id }, engagementIds, personIds, tag, rolle, geste: { code, text }, staerke }],
//      stumm: [{ art, grund, anzahl }], nichtGelesen: [..], geprueft: { belege, ist, verbrauch, reihen } }
// ============================================================
import { reiheMessen } from "../../../../../lib/assistent/anomalien.js";
import { ueberlappt, istSegment, tagVon, plusTage, tageZwischen, isoWoche, istIsoTag, stundenText } from "../../../../v2/kern/zeit.js";
import { liste, txt } from "./weltStoerung.js";

/** Les seuils, chacun avec son origine. `regeln` peut les changer ; le signal montre toujours celui qui a servi. */
export const SCHWELLEN = Object.freeze({
  belegNachbarTage: { wert: 1, einheit: "Tag", herkunft: "Tanken am Abend davor oder am Tag danach ist normal" },
  belegTageMax: { wert: 2, einheit: "Tage", herkunft: "Regel im Modul Kraftstoff (Beleg gegen Schicht)" },
  istMinuten: { wert: 60, einheit: "Min.", herkunft: "vier Mal die Toleranz der App (15 Min.)" },
  istMaxMinuten: { wert: 840, einheit: "Min.", herkunft: "Regel der Zeiterfassung (14 Std.)" },
  verbrauchProzent: { wert: 20, einheit: "%", herkunft: "Regel im Modul Kraftstoff (Verbrauch gegen Fahrzeug)" },
  verbrauchMessungen: { wert: 1, einheit: "Strecken", herkunft: "ab der ersten gemessenen Strecke" },
  reihePunkte: { wert: 1, einheit: "Werte", herkunft: "ab dem ersten früheren Wert" },
  reiheAbstand: { wert: 6, einheit: "übliche Schwankungen", herkunft: "doppelt so streng wie der Standard der App (3)" },
  reiheProzent: { wert: 25, einheit: "%", herkunft: "kleinere Unterschiede ändern keine Entscheidung" },
  gemeinsamAnteil: { wert: 50, einheit: "%", herkunft: "betrifft es die Hälfte, liegt es an der Quelle" },
});

const cmp = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
const de = (iso) => (istIsoTag(iso) ? `${iso.slice(8, 10)}.${iso.slice(5, 7)}.${iso.slice(0, 4)}` : "ohne Datum");
const zahl = (n) => String(Math.round(n * 10) / 10).replace(".", ",");
const minText = (m) => (Math.abs(m) >= 60 ? stundenText(Math.abs(m)) : `${Math.abs(m)} Min.`);
const tageAbstand = (a, b) => (a === b ? 0 : a < b ? tageZwischen(a, b).length : -tageZwischen(b, a).length);

export function auffaelligkeiten(daten = {}, { regeln = {}, erledigt = [] } = {}) {
  const d = daten || {};
  const R = Object.fromEntries(Object.entries(SCHWELLEN).map(([k, s]) => [k, Number.isFinite(Number(regeln[k])) && regeln[k] != null ? { ...s, wert: Number(regeln[k]), herkunft: "von dir eingestellt" } : s]));
  const schwelle = (k, text) => ({ wert: R[k].wert, einheit: R[k].einheit, text, herkunft: R[k].herkunft });
  const signale = [], stummM = new Map(), nichtGelesen = [];
  const stumm = (art, grund) => { const k = `${art}|${grund}`; stummM.set(k, (stummM.get(k) || 0) + 1); };
  const geprueft = { belege: 0, ist: 0, verbrauch: 0, reihen: 0 };
  const sag = (s) => signale.push({ engagementIds: [], personIds: [], tag: null, ...s });

  // ---- ① Tankbeleg ohne passende Fahrt ---------------------------------------------------------------------
  const plan = Array.isArray(d.schichten) ? d.schichten.filter((s) => s && istSegment(s.segment)) : null;
  if (!Array.isArray(d.belege)) nichtGelesen.push("Tankbelege");
  if (!plan) nichtGelesen.push("Wochenplan");
  if (Array.isArray(d.belege) && plan) {
    const jePerson = new Map();                                   // personId → [{ tag de début, tag de fin, id }]
    for (const s of plan) { const x = { a: tagVon(s.segment.von), b: tagVon(s.segment.bis - 1), id: s.id }; for (const p of new Set(liste(s.personIds))) { if (!jePerson.has(p)) jePerson.set(p, []); jePerson.get(p).push(x); } }
    const f = d.fenster && istIsoTag(d.fenster.von) && istIsoTag(d.fenster.bis) ? d.fenster : null;
    const nah = (p, tag, n) => (jePerson.get(p) || []).filter((x) => x.a <= plusTage(tag, n) && x.b >= plusTage(tag, -n));
    const zu = Array.isArray(d.zuordnungen) ? d.zuordnungen : null;
    const fahrerAm = (fz, tag) => (zu || []).filter((z) => z && z.fahrzeugId === fz && txt(z.personId) && z.von <= tag && (!z.bis || z.bis >= tag)).map((z) => z.personId);
    const ohneFahrt = [], jeWoche = new Map();
    for (const b of d.belege) {
      if (!b || !b.id) continue;
      const tag = istIsoTag(b.tag) ? b.tag : istIsoTag(b.schichtTag) ? b.schichtTag : null;
      if (!tag) { stumm("BELEG", "ohne lesbares Datum"); continue; }
      if (!b.personId) { stumm("BELEG", "ohne Zuordnung zu einer Person"); continue; }
      const n = R.belegNachbarTage.wert;
      if (!f || plusTage(tag, -n) < f.von || plusTage(tag, n) > f.bis) { stumm("BELEG", "Plan für diesen Tag nicht gelesen"); continue; }
      geprueft.belege += 1;
      const w = isoWoche(tag), wk = `${w.jahr}-${String(w.woche).padStart(2, "0")}`;
      const jw = jeWoche.get(wk) || { alle: 0, montag: w.montag }; jw.alle += 1; jeWoche.set(wk, jw);
      if (b.begruendet) { stumm("BELEG", "schon begründet"); continue; }
      const eigene = nah(b.personId, tag, n);
      if (!eigene.length) {
        // le véhicule roulait peut-être pour quelqu'un d'autre de la même équipe ce jour-là
        const fuer = b.fahrzeugId ? fahrerAm(b.fahrzeugId, tag).filter((p) => p !== b.personId && nah(p, tag, 0).length) : [];
        if (fuer.length) { stumm("BELEG", "Fahrzeug war an diesem Tag für eine andere Schicht unterwegs"); continue; }
        ohneFahrt.push({ b, tag, wk }); continue;
      }
      if (istIsoTag(b.tag) && istIsoTag(b.schichtTag)) {
        const t = Math.abs(tageAbstand(b.tag, b.schichtTag));
        if (t > R.belegTageMax.wert) sag({ id: `BELEG_TAG|${b.id}`, art: "BELEG_TAG", titel: "Tankbeleg und Schicht liegen auseinander",
          text: `Beleg vom ${de(b.tag)}, Schicht am ${de(b.schichtTag)}: ${t} Tage. Bitte prüfen, zu welcher Fahrt der Beleg gehört.`,
          gemessen: { wert: t, einheit: "Tage" }, schwelle: schwelle("belegTageMax", `mehr als ${R.belegTageMax.wert} Tage`), quelle: ["Kraftstoff · Tankbelege", "Wochenplan"],
          objekt: { art: "beleg", id: b.id }, engagementIds: eigene.map((x) => x.id), personIds: [b.personId], tag, rolle: "kraftstoff", geste: { code: "BELEG_ZUORDNEN", text: "Beleg der richtigen Schicht zuordnen" }, staerke: t / Math.max(1, R.belegTageMax.wert) });
      }
    }
    // une cause commune : la moitié des Belege d'une semaine (au moins 3) → c'est le plan de la semaine qu'il faut regarder
    for (const [wk, jw] of [...jeWoche].sort((a, b) => cmp(a[0], b[0]))) {
      const l = ohneFahrt.filter((x) => x.wk === wk);
      if (!l.length) continue;
      if (l.length >= 3 && (l.length / jw.alle) * 100 >= R.gemeinsamAnteil.wert) {
        sag({ id: `BELEG_WOCHE|${wk}`, art: "BELEG_WOCHE", titel: "Viele Tankbelege ohne Schicht in einer Woche",
          text: `${l.length} von ${jw.alle} Belegen der Woche ab ${de(jw.montag)} finden keine Schicht. Wahrscheinlich fehlt etwas im Wochenplan: bitte zuerst den Plan prüfen.`,
          gemessen: { wert: l.length, einheit: "Belege" }, schwelle: schwelle("gemeinsamAnteil", `ab 3 Belegen und ${R.gemeinsamAnteil.wert} % der Woche`), quelle: ["Kraftstoff · Tankbelege", "Wochenplan"],
          objekt: { art: "woche", id: wk }, tag: jw.montag, rolle: "einsatzleiter", geste: { code: "PLAN_PRUEFEN", text: "Wochenplan dieser Woche prüfen" }, staerke: l.length });
        continue;
      }
      for (const { b, tag } of l) sag({ id: `BELEG_OHNE_FAHRT|${b.id}`, art: "BELEG_OHNE_FAHRT", titel: "Tankbeleg ohne passende Fahrt",
        text: `Beleg vom ${de(tag)}${b.tagQuelle ? ` (${b.tagQuelle})` : ""}: an diesem Tag, am Tag davor und am Tag danach steht keine Schicht im Plan, und es ist kein Grund angegeben. Bitte die Fahrt klären.`,
        gemessen: { wert: 0, einheit: "Schichten" }, schwelle: schwelle("belegNachbarTage", `keine Schicht im Abstand von ${R.belegNachbarTage.wert} ${R.belegNachbarTage.wert === 1 ? "Tag" : "Tagen"}`), quelle: ["Kraftstoff · Tankbelege", "Wochenplan"],
        objekt: { art: "beleg", id: b.id }, personIds: [b.personId], tag, rolle: "kraftstoff", geste: { code: "FAHRT_KLAEREN", text: "Fahrt oder Grund zum Beleg nachtragen" }, staerke: 2 });
    }
  }

  // ---- ② Stunden gegen Plan ----------------------------------------------------------------------------------
  if (!Array.isArray(d.ist)) nichtGelesen.push("Ist-Zeiten");
  else {
    const jeSchicht = new Map();
    for (const x of d.ist) {
      if (!x || !x.id) continue;
      if (!istSegment(x.ist)) { stumm("IST", "Ist-Zeit nicht lesbar"); continue; }
      if (x.entschieden) { stumm("IST", "schon entschieden"); continue; }
      const lang = x.ist.bis - x.ist.von;
      if (lang > R.istMaxMinuten.wert) {
        geprueft.ist += 1;
        sag({ id: `IST_LANG|${x.id}`, art: "IST_LANG", titel: "Sehr lange Ist-Zeit", text: `Gemeldet sind ${stundenText(lang)} am ${de(x.tag)}. Bitte Beginn und Ende prüfen.`, gemessen: { wert: lang, einheit: "Min." },
          schwelle: schwelle("istMaxMinuten", `mehr als ${stundenText(R.istMaxMinuten.wert)}`), quelle: ["Zeiterfassung"], objekt: { art: "ist", id: x.id }, engagementIds: x.schichtId ? [x.schichtId] : [], personIds: x.personId ? [x.personId] : [], tag: x.tag, rolle: "einsatzleiter",
          geste: { code: "IST_PRUEFEN", text: "Beginn und Ende der Ist-Zeit prüfen" }, staerke: lang / R.istMaxMinuten.wert });
        continue;
      }
      if (!istSegment(x.plan)) { stumm("IST", "kein Plan zum Vergleichen"); continue; }
      geprueft.ist += 1;
      const vorn = x.plan.von - x.ist.von, hinten = x.ist.bis - x.plan.bis, minuten = lang - (x.plan.bis - x.plan.von);
      // une heure décalée sans une minute de plus ou de moins reste un fait à vérifier : on prend le plus grand des trois écarts
      const groesste = [minuten, vorn, hinten].sort((a, b) => Math.abs(b) - Math.abs(a))[0];
      if (Math.abs(groesste) <= R.istMinuten.wert) { stumm("IST", `Unterschied bis ${R.istMinuten.wert} Min.`); continue; }
      const k = x.schichtId || `ohne|${x.id}`;
      jeSchicht.set(k, [...(jeSchicht.get(k) || []), { x, vorn, hinten, minuten, groesste }]);
    }
    const alle = new Map();
    for (const x of d.ist) if (x && x.schichtId) alle.set(x.schichtId, (alle.get(x.schichtId) || 0) + 1);
    const was = (y) => (Math.abs(y.minuten) > R.istMinuten.wert ? `${minText(y.minuten)} ${y.minuten > 0 ? "mehr" : "weniger"} als geplant` : `gleich lang, aber um ${minText(y.groesste)} verschoben`);
    for (const [sid, l] of [...jeSchicht].sort((a, b) => cmp(a[0], b[0]))) {
      const erste = l[0], gleichViel = l.every((y) => Math.abs(y.minuten - erste.minuten) <= 15 && Math.abs(y.vorn - erste.vorn) <= 15);
      const basis = { gemessen: { wert: erste.groesste, einheit: "Min." }, schwelle: schwelle("istMinuten", `mehr als ${R.istMinuten.wert} Min. Unterschied`), quelle: ["Zeiterfassung", "Wochenplan"], tag: erste.x.tag, rolle: "einsatzleiter" };
      if (l.length > 1 && gleichViel) {
        sag({ ...basis, id: `IST_SCHICHT|${sid}`, art: "IST_SCHICHT", titel: "Die ganze Schicht lief anders als geplant", text: `${l.length} von ${alle.get(sid)} Ist-Zeiten vom ${de(erste.x.tag)}: ${was(erste)}. Bitte prüfen, ob der Plan oder der Auftrag angepasst werden muss.`,
          objekt: { art: "schicht", id: sid }, engagementIds: [sid], personIds: [], geste: { code: "SCHICHT_PRUEFEN", text: "Zeiten der Schicht mit der Baustelle abgleichen" }, staerke: Math.abs(erste.groesste) / R.istMinuten.wert });
        continue;
      }
      for (const y of l) sag({ ...basis, gemessen: { wert: y.groesste, einheit: "Min." }, id: `IST_PLAN|${y.x.id}`, art: "IST_PLAN", titel: "Ist-Zeit weicht vom Plan ab", text: `Ist-Zeit vom ${de(y.x.tag)}: ${was(y)}. Bitte prüfen und bestätigen.`,
        objekt: { art: "ist", id: y.x.id }, engagementIds: y.x.schichtId ? [y.x.schichtId] : [], personIds: y.x.personId ? [y.x.personId] : [], geste: { code: "IST_BESTAETIGEN", text: "Ist-Zeit bestätigen oder berichtigen" }, staerke: Math.abs(y.groesste) / R.istMinuten.wert });
    }
    // deux Ist-Zeiten de la même personne au même moment : l'une des deux est à corriger
    const jeP = new Map();
    for (const x of d.ist) if (x && x.personId && istSegment(x.ist) && !x.entschieden) jeP.set(x.personId, [...(jeP.get(x.personId) || []), x]);
    for (const [p, l0] of [...jeP].sort((a, b) => cmp(a[0], b[0]))) {
      const l = [...l0].sort((a, b) => a.ist.von - b.ist.von || cmp(a.id, b.id));
      for (let i = 1; i < l.length; i += 1) if (l[i].schichtId !== l[i - 1].schichtId && ueberlappt(l[i - 1].ist, l[i].ist)) {
        const m = Math.min(l[i - 1].ist.bis, l[i].ist.bis) - l[i].ist.von;
        if (m <= 15) { stumm("IST", "Überschneidung bis 15 Min."); continue; }
        sag({ id: `IST_DOPPELT|${l[i - 1].id}|${l[i].id}`, art: "IST_DOPPELT", titel: "Zwei Ist-Zeiten zur selben Zeit", text: `Am ${de(l[i].tag)} überschneiden sich zwei gemeldete Zeiten um ${minText(m)}. Bitte prüfen, welche gilt.`, gemessen: { wert: m, einheit: "Min." },
          schwelle: { wert: 15, einheit: "Min.", text: "mehr als 15 Min. Überschneidung", herkunft: "Toleranz der App" }, quelle: ["Zeiterfassung"], objekt: { art: "ist", id: l[i].id }, engagementIds: [l[i - 1].schichtId, l[i].schichtId].filter(Boolean), personIds: [p], tag: l[i].tag, rolle: "einsatzleiter",
          geste: { code: "IST_PRUEFEN", text: "Beide Zeiten vergleichen und eine berichtigen" }, staerke: 3 });
      }
    }
  }

  // ---- ③ Verbrauch gegen Fahrzeug -------------------------------------------------------------------------------
  if (Array.isArray(d.verbrauch)) for (const v of d.verbrauch) {
    if (!v || !v.fahrzeugId || !(Number(v.ist) > 0) || !(Number(v.soll) > 0)) { stumm("VERBRAUCH", "nicht messbar"); continue; }
    if (!(Number(v.messungen) >= R.verbrauchMessungen.wert)) { stumm("VERBRAUCH", "zu wenige Strecken"); continue; }
    geprueft.verbrauch += 1;
    const pz = ((v.ist - v.soll) / v.soll) * 100;
    if (Math.abs(pz) < R.verbrauchProzent.wert) { stumm("VERBRAUCH", `Unterschied unter ${R.verbrauchProzent.wert} %`); continue; }
    sag({ id: `VERBRAUCH|${v.fahrzeugId}`, art: "VERBRAUCH", titel: "Verbrauch passt nicht zum Fahrzeug", text: `${zahl(v.ist)} l/100 km gemessen (${v.messungen} ${Number(v.messungen) === 1 ? "Strecke" : "Strecken"}), ${zahl(v.soll)} l/100 km laut Fahrzeug. Bitte km-Stand, Beleg und Fahrzeug prüfen.`, gemessen: { wert: Math.round(pz), einheit: "%" },
      schwelle: schwelle("verbrauchProzent", `ab ${R.verbrauchProzent.wert} % Unterschied, ab ${R.verbrauchMessungen.wert} ${R.verbrauchMessungen.wert === 1 ? "Strecke" : "Strecken"}`), quelle: ["Kraftstoff · von Tank zu Tank", "Fuhrpark"], objekt: { art: "fahrzeug", id: v.fahrzeugId }, rolle: "kraftstoff",
      geste: { code: "FAHRZEUG_PRUEFEN", text: "km-Stand und letzten Beleg des Fahrzeugs prüfen" }, staerke: Math.abs(pz) / R.verbrauchProzent.wert });
  }

  // ---- ④ was aus der Gewohnheit fällt ---------------------------------------------------------------------------------
  for (const r of liste(d.reihen)) {
    if (!r || !r.id || !r.jetzt) continue;
    if (r.jetzt.wert == null || !Number.isFinite(Number(r.jetzt.wert))) { stumm("GEWOHNHEIT", "aktueller Wert nicht gelesen"); continue; }
    const m = reiheMessen(liste(r.vorher).map((p) => ({ gemessen: true, ...p })), { mindestens: R.reihePunkte.wert, schwelle: R.reiheAbstand.wert });
    if (!m.gemessen) { stumm("GEWOHNHEIT", "noch kein früherer Wert"); continue; }
    geprueft.reihen += 1;
    const w = Number(r.jetzt.wert), ab = w - m.median;
    const grenze = Math.max(m.streuung * R.reiheAbstand.wert, Math.abs(m.median) * (R.reiheProzent.wert / 100), Number(r.mindestAbstand) || 0);
    if (!grenze || Math.abs(ab) <= grenze) { stumm("GEWOHNHEIT", "im üblichen Bereich"); continue; }
    const von = m.median - grenze, bis = m.median + grenze, e = txt(r.einheit);
    sag({ id: `GEWOHNHEIT|${r.id}|${txt(r.jetzt.titel)}`, art: "GEWOHNHEIT", titel: `${txt(r.titel)}: ungewohnter Wert`, text: `${zahl(w)} ${e}, ${m.gelesene === 1 ? `davor waren es ${zahl(m.median)} ${e} (bisher nur ein früherer Wert)` : `üblich sind ${zahl(m.median)} ${e} (Wert in der Mitte aus ${m.gelesene} früheren Werten)`}. Bitte nachsehen, was heute anders ist.`,
      gemessen: { wert: w, einheit: e }, schwelle: { wert: Math.round(grenze * 10) / 10, einheit: e, text: ab > 0 ? `über ${zahl(bis)} ${e}` : `unter ${zahl(von)} ${e}`, herkunft: `${R.reiheAbstand.wert} ${R.reiheAbstand.einheit}, mindestens ${R.reiheProzent.wert} %` },
      quelle: [txt(r.quelle) || "Verlauf"], objekt: r.objekt || { art: "reihe", id: r.id }, rolle: r.rolle || "teamleiter", geste: r.geste || { code: "NACHSEHEN", text: "Ursache nachsehen und kurz festhalten" }, staerke: Math.abs(ab) / grenze });
  }

  const weg = new Set(liste(erledigt).map(String));
  const offen = signale.filter((s) => { if (!weg.has(s.id)) return true; stumm(s.art, "schon geprüft"); return false; })
    .sort((a, b) => b.staerke - a.staerke || cmp(a.id, b.id)).map((s) => ({ ...s, staerke: Math.round(s.staerke * 100) / 100 }));
  return { schreibt: false, vertrag: 1, signale: offen, stumm: [...stummM].map(([k, anzahl]) => { const i = k.indexOf("|"); return { art: k.slice(0, i), grund: k.slice(i + 1), anzahl }; }).sort((a, b) => cmp(a.art, b.art) || b.anzahl - a.anzahl || cmp(a.grund, b.grund)), nichtGelesen, geprueft };
}
