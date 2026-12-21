// ============================================================
//  V2 · R-B vague 2 — §9 UNE CRISE COMPLÈTE, DU DEVIS AU RÉSULTAT, sur les VRAIS moteurs V2.
//   9.1 état de départ        → l'appelant fournit le monde (`gesamtPruefen`) et les options payantes (renforts, location, lit)
//   9.2 ce que comprend le moteur → `kriseVerstehen` : besoin ferme / étudié, affectations individuelles max, équipes
//                                   complètes possibles, l'engagement ferme qui reste découvert, l'équipe qu'un manque empêche
//   9.3 trois plans            → `guenstigsterPlan` (plus petit coût connu qui couvre les engagements visés) + `planeVergleichen`
//                                   (total, écart à la référence, surcoût attribuable au nouvel engagement, risques)
//   9.4 épreuve de résistance  → `stresstest` : chaque perturbation rejoue la recherche ; les plans devenus inapplicables
//                                   sont dits périmés ; nouvelle référence ; exposition unique (lit + matériel)
//   9.5 chronologie            → `chronik` : un dossier, ses événements, l'état partiel visible, coûts relus (T-C `kostenNachBuchung`,
//                                   `teilErgebnis`) et la preuve de fin (heures prouvées)
//   9.6 écran de 16 h 40       → `entscheidungsBild` : les DONNÉES de l'écran (aucune UI)
//  Coûts : seulement des montants dont la source est citée (CONTRAT §0) — `betragLesen` de T-C : { tabelle, spalte } d'une
//  colonne de l'app, ou « Testdaten » pour l'exercice fictif ; sinon « nicht gemessen ». Aucune réservation, aucun envoi.
//  Recherche par coût : énumération exacte des sous-ensembles d'options (≤ 12 options) — pas un solveur (concept 7.5).
//  PUR. N'importe de T-C que ses modules SANS paie (kosten.js, anwendung.js) : resilienz/buero.js est exclu (voir rapport).
// ============================================================
import { gesamtPruefen, variante, ZUSTAND } from "./gesamt.js"; import { euroSatz } from "../../../lib/format.js";
import { summe, kostenNachBuchung } from "../resilienz/kosten.js";
import { teilErgebnis, ablehnen } from "../resilienz/anwendung.js";
import { stundenText } from "../kern/index.js";

const liste = (x) => (Array.isArray(x) ? x : []);
const eur = (n) => (n == null ? "nicht gemessen" : euroSatz(n, String(Math.round(n * 100) / 100).replace(".", ",")));
const signiert = (n) => (n == null ? "nicht gemessen" : `${n >= 0 ? "+" : "−"}${eur(Math.abs(n))}`);

/** Les engagements visés sont-ils tous couverts (aucun manque dans aucun domaine) ? */
const gedeckt = (r, ids) => ids.every((id) => { const x = r.jeEngagement.find((e) => e.engagementId === id); return x && !x.luecken.length && x.zustand !== ZUSTAND.NICHT_MOEGLICH; });

/** Applique des options (renforts, véhicules, changements) sur une copie du monde. */
export function mitOptionen(welt, optionen = [], { nur = null } = {}) {
  const o = liste(optionen);
  const w = variante(welt, {
    plusRessourcen: o.flatMap((x) => liste(x.plusRessourcen)),
    plusFahrzeuge: o.flatMap((x) => liste(x.plusFahrzeuge)),
    ohneEngagements: nur ? liste(welt.engagements).map((e) => e.engagementId).filter((id) => !nur.includes(id)) : [],
  });
  for (const x of o) if (typeof x.aendern === "function") x.aendern(w);
  return w;
}

/** 9.2 — Ce que le moteur doit comprendre, sans aucun renfort. */
export function kriseVerstehen(welt, { fest = [], neu = [] } = {}) {
  const alle = [...fest, ...neu];
  const r = gesamtPruefen(variante(welt, { ohneEngagements: liste(welt.engagements).map((e) => e.engagementId).filter((id) => !alle.includes(id)) }));
  const minuten = (ids) => r.jeEngagement.filter((x) => ids.includes(x.engagementId)).reduce((n, x) => n + x.minuten.gefordert, 0);
  const teams = r.personal.summe.teamsVollstaendig;
  const festOffen = r.jeEngagement.filter((x) => fest.includes(x.engagementId) && x.domaene.personal && x.domaene.personal.fehlend.length).map((x) => x.engagementId);
  const blockiert = r.jeEngagement.filter((x) => x.domaene.personal && x.domaene.personal.fehlend.length)
    .map((x) => ({ engagementId: x.engagementId, fehlt: x.domaene.personal.fehlend.map((f) => `${f.anzahl} × ${f.funktion}`).join(", "), teamStunden: stundenText(x.minuten.gefordert) }));
  return {
    festMinuten: minuten(fest), studiertMinuten: minuten(alle),
    individuellMinuten: r.personal.summe.minutenBesetzbar, postenBesetzbar: r.personal.summe.postenBesetzt,
    teamsVollstaendig: teams, festUngedeckt: festOffen, blockiert,
    text: `Fester Bedarf ${stundenText(minuten(fest))}, mit ${neu.join(", ") || "—"} ${stundenText(minuten(alle))}. Ohne Verstärkung höchstens ${r.personal.summe.postenBesetzt} Einzelbesetzungen (${stundenText(r.personal.summe.minutenBesetzbar)}), aber nur ${teams} vollständige Teams: `
      + `${festOffen.length ? `${festOffen.join(" oder ")} bleibt als fester Einsatz offen` : "alle festen Einsätze gedeckt"}. `
      + blockiert.map((b) => `Bei ${b.engagementId} fehlt ${b.fehlt}: das ganze Team (${b.teamStunden}) kann nicht arbeiten.`).join(" ")
      + ` ${stundenText(r.personal.summe.minutenBesetzbar)} Einzelbesetzungen sind weder ${stundenText(r.personal.summe.minutenBesetzbar)} einsatzbereiter Dienst noch eine Zusage für ${neu.join(", ") || "das Neue"}.`,
    ergebnis: r,
  };
}

/**
 * Le plus petit coût connu qui couvre `engagements` (9.3). Options : [{ id, plusRessourcen?, plusFahrzeuge?, aendern?, kosten: { betrag, quelle } }].
 * Départage stable : coût, puis nombre d'options, puis ordre des identifiants. `null` si aucune combinaison ne couvre.
 */
export function guenstigsterPlan(welt, { engagements = [], optionen = [], pflicht = [], ohne = [] } = {}) {
  const o = liste(optionen).filter((x) => !ohne.includes(x.id)).slice(0, 12);
  const muss = o.filter((x) => pflicht.includes(x.id));
  const frei = o.filter((x) => !pflicht.includes(x.id));
  let best = null;
  for (let m = 0; m < 1 << frei.length; m++) {
    const wahl = [...muss, ...frei.filter((_, i) => m & (1 << i))];
    const k = summe(wahl.map((x) => ({ id: x.id, ...(x.kosten || {}) })));
    if (!k.vollstaendig) continue;
    const key = [k.bekannt, wahl.length, wahl.map((x) => x.id).sort().join(",")];
    if (best && (best.key[0] < key[0] || (best.key[0] === key[0] && (best.key[1] < key[1] || (best.key[1] === key[1] && best.key[2] <= key[2]))))) continue;
    const r = gesamtPruefen(mitOptionen(welt, wahl, { nur: engagements }));
    if (!gedeckt(r, engagements)) continue;
    best = { key, wahl, kosten: k, ergebnis: r };
  }
  if (!best) return null;
  return { optionen: best.wahl.map((x) => x.id).sort(), kosten: best.kosten, ergebnis: best.ergebnis };
}

/** Le résumé d'un plan : équipes, véhicules, volume potentiel, risques (ce qui reste à confirmer). */
export function planBild(id, plan, engagements) {
  if (!plan) return { id, anwendbar: false, text: `${id}: keine gedeckte Lösung mit den verfügbaren Optionen.` };
  const r = plan.ergebnis;
  const teams = {}, fahrzeuge = {};
  for (const x of r.jeEngagement) {
    teams[x.engagementId] = r.personal.zuteilungen.filter((z) => z.engagementId === x.engagementId).map((z) => z.ressourceId);
    fahrzeuge[x.engagementId] = r.fahrzeug ? (r.fahrzeug.verdikte.find((v) => v.engagementId === x.engagementId) || {}).fahrzeugId || null : null;
  }
  const risiken = r.jeEngagement.flatMap((x) => Object.entries(x.domaene).filter(([, v]) => v && v.zustand !== ZUSTAND.BEREIT).map(([d]) => `${x.engagementId}:${d}`));
  return {
    id, anwendbar: true, engagements, optionen: plan.optionen, teams, fahrzeuge,
    volumenMinuten: r.jeEngagement.reduce((n, x) => n + x.minuten.gefordert, 0),
    bereitMinuten: r.summe.minutenBereit, kosten: plan.kosten.bekannt, kostenText: plan.kosten.text, risiken,
  };
}

/** 9.3 — Comparer des plans à une référence. Le surcoût attribuable n'impute pas deux fois la référence. */
export function planeVergleichen(plaene = [], { referenz } = {}) {
  const ref = liste(plaene).find((p) => p.id === referenz && p.anwendbar);
  const zeilen = liste(plaene).map((p) => ({ ...p, gegenReferenz: p.anwendbar && ref ? p.kosten - ref.kosten : null }));
  // 8.2 : deux plans de même couverture, même coût et mêmes dépendances ne sont pas deux alternatives
  const doppelt = [];
  for (let i = 0; i < zeilen.length; i++) for (let j = i + 1; j < zeilen.length; j++) {
    const a = zeilen[i], b = zeilen[j];
    if (a.anwendbar && b.anwendbar && a.kosten === b.kosten && a.volumenMinuten === b.volumenMinuten && JSON.stringify(a.risiken) === JSON.stringify(b.risiken) && JSON.stringify(a.teams) === JSON.stringify(b.teams)) doppelt.push([a.id, b.id]);
  }
  return {
    zeilen, doppelt,
    text: zeilen.map((z) => (z.anwendbar ? `${z.id}: ${eur(z.kosten)} (${z.id === referenz ? "Referenz" : signiert(z.gegenReferenz)}), ${stundenText(z.volumenMinuten)} möglich, wenn bestätigt` : `${z.id}: nicht anwendbar`)).join(" · "),
  };
}

/**
 * 9.4 — Épreuve de résistance. `szenario` décrit les plans à rechercher : { P0: { engagements, pflicht?, ohne? }, … } ;
 * `stoerung` : { id, text, ohneRessourcen?, ohneFahrzeuge?, ohneOptionen?, aendern? }.
 */
export function stresstest(welt, { optionen = [], plaene = {}, referenz = "P0", vorher = null } = {}, stoerung = {}) {
  const w = variante(welt, { ohneRessourcen: stoerung.ohneRessourcen, ohneFahrzeuge: stoerung.ohneFahrzeuge, aendern: stoerung.aendern });
  const opt = liste(optionen).filter((o) => !liste(stoerung.ohneOptionen).includes(o.id));
  const neu = Object.entries(plaene).map(([id, p]) => planBild(id, guenstigsterPlan(w, { ...p, optionen: opt }), p.engagements));
  const vergleich = planeVergleichen(neu, { referenz });
  const veraltet = vorher ? liste(vorher.zeilen).filter((alt) => {
    const jetzt = neu.find((x) => x.id === alt.id);
    return alt.anwendbar && (!jetzt || !jetzt.anwendbar || JSON.stringify(jetzt.optionen) !== JSON.stringify(alt.optionen) || JSON.stringify(jetzt.teams) !== JSON.stringify(alt.teams));
  }).map((x) => x.id) : [];
  return { stoerung: stoerung.id, text: stoerung.text || "", vergleich, veraltet };
}

/**
 * 9.4 (3e ligne) — Exposition unique : un engagement privé de plusieurs ressources expose ses heures UNE fois ;
 * lever une seule cause ne le rend pas prêt. `korrekturen` : options à tester une à une puis ensemble.
 */
export function expositionPruefen(welt, engagementId, korrekturen = []) {
  const stand = (w) => { const x = gesamtPruefen(w).jeEngagement.find((e) => e.engagementId === engagementId); return { zustand: x.zustand, betroffen: x.minuten.betroffen, ursachen: x.minuten.ursachen, bereit: x.minuten.bereit }; };
  const vorher = stand(welt);
  const einzeln = liste(korrekturen).map((k) => ({ id: k.id, ...stand(mitOptionen(welt, [k])) }));
  const zusammen = stand(mitOptionen(welt, korrekturen));
  return { vorher, einzeln, zusammen,
    text: `${stundenText(vorher.betroffen)} betroffen · ${vorher.ursachen} Ursachen · ${einzeln.every((e) => e.betroffen === vorher.betroffen) ? `${stundenText(0)} durch eine einzelne Maßnahme` : "eine Maßnahme hilft allein"} · ${stundenText(vorher.betroffen - zusammen.betroffen)} wenn alle behoben sind` };
}

/**
 * 9.5 — La chronologie d'un dossier. `plan` : { id, posten: [{ id, betrag, quelle }], referenz: posten, initial: posten,
 *   mandat, minuten: { [engagementId]: minutes } }. Événements (dans l'ordre) :
 *   { zeit, art: "stoerungen"|"varianten"|"entscheidung"|"bestaetigt"|"gescheitert"|"angebot"|"alle_bestaetigt"|"ergebnis",
 *     option?, betrag?, quelle?, storno?: { id, betrag?, quelle? }, nachgewiesen?: { [engagementId]: bool } }
 */
export function chronik(plan, ereignisse = []) {
  const stand = new Map(liste(plan.posten).map((p) => [p.id, "offen"]));
  let posten = liste(plan.posten).map((p) => ({ ...p }));
  let storno = [];
  const verlauf = [];
  let entschieden = false, bereit = false, nachgewiesen = null;
  for (const e of liste(ereignisse)) {
    if (e.art === "entscheidung") entschieden = true;
    if (e.art === "bestaetigt" && stand.has(e.option)) { stand.set(e.option, "erhalten"); if (e.storno) storno = [...storno.filter((s) => s.id !== e.storno.id), e.storno]; }
    if (e.art === "gescheitert" && stand.has(e.option)) stand.set(e.option, "gescheitert");
    if (e.art === "angebot" && stand.has(e.option)) { stand.set(e.option, "angeboten"); posten = posten.map((p) => (p.id === e.option ? { ...p, betrag: e.betrag, quelle: e.quelle || p.quelle } : p)); }
    if (e.art === "alle_bestaetigt") { for (const k of stand.keys()) stand.set(k, "erhalten"); bereit = true; }
    if (e.art === "ergebnis") nachgewiesen = e.nachgewiesen || {};
    const teil = teilErgebnis([...stand].map(([id, z]) => ({ id, art: id.toLowerCase().includes("bett") ? "bett" : "sonstig", zustand: z === "erhalten" ? "erhalten" : z === "gescheitert" ? "gescheitert" : "offen" })));
    const kosten = kostenNachBuchung({ plan: posten, referenz: plan.referenz, storno, mandat: plan.mandat, initial: plan.initial });
    const minuten = plan.minuten || {};
    const gesamt = Object.values(minuten).reduce((n, m) => n + m, 0);
    const bewiesen = nachgewiesen ? Object.entries(minuten).filter(([id]) => nachgewiesen[id]).reduce((n, [, m]) => n + m, 0) : null;
    verlauf.push({
      zeit: e.zeit, art: e.art, entschieden, bereit,
      erhalten: [...stand].filter(([, z]) => z === "erhalten").map(([id]) => id),
      offen: [...stand].filter(([, z]) => z === "offen" || z === "angeboten").map(([id]) => id),
      gescheitert: [...stand].filter(([, z]) => z === "gescheitert").map(([id]) => id),
      teil: teil.zustand, reprise: teil.reprise, kosten,
      nachweis: bewiesen == null ? null : { bewiesenMinuten: bewiesen, gesamtMinuten: gesamt, text: `${stundenText(bewiesen)} nachgewiesen von ${stundenText(gesamt)}; der Rest bleibt mit eigenem Status offen.` },
    });
  }
  return verlauf;
}

/**
 * 9.6 — Les données de l'écran de décision (aucun rendu). `schritt` : une entrée de `chronik` ; `geschuetzt`, `neu` : ids.
 */
export function entscheidungsBild(schritt, { geschuetzt = [], neu = null, alternative = null } = {}) {
  const k = schritt.kosten;
  const fehlt = schritt.offen.concat(schritt.gescheitert);
  const freigabe = k.mandat && k.mandat.neueFreigabeNoetig;
  return {
    titel: `${geschuetzt.join(" und ")} bleiben geschützt.${neu ? ` Für ${neu} ${fehlt.length ? `fehlt noch: ${fehlt.join(", ")}` : "ist alles bestätigt"}${freigabe ? " und eine neue Freigabe" : ""}.` : ""}`,
    plan: { kosten: k.plan.bekannt, gegenInitial: k.gegenInitialEntscheidung, erhoehung: k.erhoehung,
      text: `${eur(k.plan.vollstaendig ? k.plan.bekannt : null)} modellierte Mehrkosten · ${signiert(k.gegenInitialEntscheidung)} gegenüber dem Plan ohne ${neu || "das Neue"}${k.erhoehung ? ` · ${signiert(k.erhoehung)} gegenüber der ersten Entscheidung` : ""}` },
    mandat: k.mandat,
    bereitsErhalten: schritt.erhalten, zuTun: fehlt,
    rueckzugJetzt: { betrag: k.rueckzugJetzt, text: k.rueckzugJetzt != null ? `${eur(k.rueckzugJetzt)} für ${geschuetzt.join("+")}` : `ab ${eur(k.referenz.bekannt)} für ${geschuetzt.join("+")}, Storno nicht gemessen` },
    vermeidbarJetzt: k.vermeidbarJetzt,
    alternative,
    befehle: ["Kosten prüfen", "Freigabe anfragen", alternative ? `${alternative.id} neu prüfen` : null, "Rückzug vorbereiten"].filter(Boolean),
    schreibt: false,
  };
}

export { ablehnen };
