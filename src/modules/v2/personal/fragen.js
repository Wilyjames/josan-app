// ============================================================
//  V2 · R-B — LES QUESTIONS POSÉES AU MOTEUR (concept ch. 17.2, 7.7). PUR, aucun import hors du dossier.
//   ① `koennenTeilen` — la première tranche : « Können sich diese zwei Baustellen diesen Mitarbeiter teilen, ohne dass
//      eine Schicht unbesetzt bleibt? » Réponses locales (chaque Baustelle seule, comme le contrôle par bloc
//      d'aujourd'hui) PUIS la réponse commune, et la conséquence de leur combinaison.
//   ② `mitVerstaerkung` — un renfort fictif ajouté SUR COPIE : recalcul et ce qui est exactement résolu.
//   ③ `termineTesten` — un nouveau chantier, date imposée ou négociable : une colonne par date.
//  Rien n'est écrit, rien n'est envoyé : `kopie: true`, `schreibt: false`, l'entrée n'est jamais modifiée.
// ============================================================
import { personalPruefen, ZUSTAND } from "./motor.js";
import { stundenText as std } from "../kern/index.js";

export const FRAGE_TEILEN = "Können sich diese zwei Baustellen diesen Mitarbeiter teilen, ohne dass eine Schicht unbesetzt bleibt?";

/** Copie profonde d'une entrée du moteur (des données JSON : segments, listes, objets). */
export function kopie(eingabe) {
  return JSON.parse(JSON.stringify(eingabe == null ? {} : eingabe));
}

const LABEL = { bereit: "bereit", zu_bestaetigen: "zu bestätigen", nicht_moeglich: "nicht möglich" };
const fehlendText = (v) => v.fehlend.map((f) => `${f.anzahl} × ${f.funktion}`).join(", ");
const teamStd = (v) => std(v.detail.teams.reduce((n, t) => n + t.posten.length, 0) * (v.segment.bis - v.segment.von));

/**
 * @param {object} eingabe   l'entrée du moteur (bedarfe, ressourcen, zuteilungen, quellen, regeln)
 * @param {object} frage     { ressourceId, engagementIds: [a, b] }
 */
export function koennenTeilen(eingabe, { ressourceId, engagementIds = [] } = {}) {
  const e = kopie(eingabe);
  const [a, b] = engagementIds;
  const nur = (ids) => ({ ...e, bedarfe: (e.bedarfe || []).filter((x) => ids.includes(x.engagementId)) });
  const lokal = [a, b].map((id) => {
    const r = personalPruefen(nur([id]));
    const v = r.verdikte.find((x) => x.engagementId === id) || null;
    return { engagementId: id, zustand: v ? v.zustand : null, brauchtIhn: r.zuteilungen.some((z) => z.ressourceId === ressourceId && z.engagementId === id), verdikt: v };
  });
  const gemeinsam = personalPruefen(nur([a, b]));
  const vg = [a, b].map((id) => gemeinsam.verdikte.find((x) => x.engagementId === id) || null);
  const person = (e.ressourcen || []).find((r) => r && r.id === ressourceId);
  const wer = (person && person.eigenschaften && person.eigenschaften.anzeige) || ressourceId;
  const unbesetzt = vg.filter((v) => v && v.fehlend.length);
  const offen = vg.filter((v) => v && v.zustand !== ZUSTAND.BEREIT);
  let antwort, text;
  if (!vg[0] || !vg[1]) {
    antwort = "unklar";
    text = "Nicht prüfbar: mindestens eine der zwei Baustellen hat keinen lesbaren Bedarf.";
  } else if (unbesetzt.length) {
    antwort = "nein";
    const lokalOk = lokal.every((l) => l.zustand !== ZUSTAND.NICHT_MOEGLICH);
    const teil = unbesetzt.map((v) => `auf ${v.baustelle || v.engagementId} bleibt ${fehlendText(v)} unbesetzt – das ganze Team (${teamStd(v)}) kann nicht arbeiten`).join("; ");
    text = `Nein. ${lokalOk ? `Einzeln geprüft ist jede Baustelle besetzbar${lokal.every((l) => l.brauchtIhn) ? `, beide Male mit ${wer}` : ""}. Zusammen ` : "Zusammen "}${teil}. ${wer} kann nur an einer Stelle arbeiten.`;
  } else if (offen.length) {
    antwort = "unter_vorbehalt";
    text = `Ja, unter Vorbehalt: beide Teams sind zusammen besetzbar, aber noch zu bestätigen (${offen.map((v) => v.baustelle || v.engagementId).join(", ")}).`;
  } else {
    antwort = "ja";
    const nutztIhn = gemeinsam.zuteilungen.filter((z) => z.ressourceId === ressourceId).map((z) => z.engagementId);
    text = `Ja. Beide Baustellen sind zusammen besetzt, keine Schicht bleibt offen${nutztIhn.length ? `; ${wer} arbeitet bei ${nutztIhn.join(" und ")}` : ""}.`;
  }
  return { frage: FRAGE_TEILEN, antwort, text, lokal, gemeinsam, kopie: true, schreibt: false };
}

/**
 * Ajoute un renfort FICTIF sur une copie, recalcule, et dit exactement ce qu'il résout.
 * @param {object} eingabe
 * @param {object} verstaerkung  Ressource person (son `eigenschaften.fiktiv` est forcé à true)
 */
export function mitVerstaerkung(eingabe, verstaerkung) {
  const ohne = personalPruefen(kopie(eingabe));
  const e = kopie(eingabe);
  const v = kopie(verstaerkung);
  v.typ = "person";
  v.eigenschaften = { ...(v.eigenschaften || {}), fiktiv: true };
  e.ressourcen = [...(e.ressourcen || []), v];
  const mit = personalPruefen(e);
  const geloest = [], verschlechtert = [], weiterOffen = [], umgestellt = [];
  for (const nach of mit.verdikte) {
    const vor = ohne.verdikte.find((x) => x.id === nach.id);
    if (!vor) continue;
    const vorher = vor.fehlend.reduce((n, f) => n + f.anzahl, 0);
    const nachher = nach.fehlend.reduce((n, f) => n + f.anzahl, 0);
    if (vorher > nachher || (vor.zustand === ZUSTAND.NICHT_MOEGLICH && nach.zustand !== ZUSTAND.NICHT_MOEGLICH)) {
      geloest.push({ engagementId: nach.engagementId, vorher: vor.zustand, nachher: nach.zustand, fehlendVorher: vor.fehlend, fehlendNachher: nach.fehlend });
    } else if (nachher > vorher) verschlechtert.push({ engagementId: nach.engagementId, vorher: vor.zustand, nachher: nach.zustand });
    else if (vor.zustand !== nach.zustand) umgestellt.push({ engagementId: nach.engagementId, vorher: vor.zustand, nachher: nach.zustand });
    if (nach.fehlend.length) weiterOffen.push({ engagementId: nach.engagementId, fehlend: nach.fehlend });
  }
  const wo = mit.zuteilungen.filter((z) => z.ressourceId === v.id).map((z) => z.engagementId);
  const teile = [];
  teile.push(wo.length ? `Der fiktive Verstärker würde bei ${wo.join(", ")} eingesetzt.` : "Der fiktive Verstärker wird in keiner Lösung gebraucht.");
  if (geloest.length) teile.push(`Gelöst: ${geloest.map((g) => `${g.engagementId} (${g.fehlendVorher.map((f) => `${f.anzahl} × ${f.funktion}`).join(", ")}; jetzt ${LABEL[g.nachher]})`).join("; ")}.`);
  else teile.push("Gelöst: nichts.");
  teile.push(weiterOffen.length ? `Weiterhin offen: ${weiterOffen.map((w) => `${w.engagementId} (${w.fehlend.map((f) => `${f.anzahl} × ${f.funktion}`).join(", ")})`).join("; ")}.` : "Weiterhin offen: nichts.");
  if (umgestellt.length) teile.push(`Umgestellt: ${umgestellt.map((u) => `${u.engagementId} ${LABEL[u.vorher]} → ${LABEL[u.nachher]}`).join("; ")} (die Zusage des Verstärkers fehlt).`);
  if (verschlechtert.length) teile.push(`Verschlechtert: ${verschlechtert.map((x) => x.engagementId).join(", ")}.`);
  teile.push(`Bereit vorher ${std(ohne.summe.minutenBereit)}, mit Verstärker ${std(mit.summe.minutenBereit)}; besetzbar vorher ${std(ohne.summe.minutenBesetzbar)}, nachher ${std(mit.summe.minutenBesetzbar)} Nichts wurde gebucht oder geschrieben.`);
  return { ohne, mit, geloest, weiterOffen, verschlechtert, umgestellt, eingesetztBei: wo, text: teile.join(" "), kopie: true, schreibt: false };
}

/**
 * Nouveau chantier : la même équipe testée à chaque date proposée, les engagements existants protégés.
 * @param {object} eingabe
 * @param {object} vorlage   Bedarf sans segment (engagementId, baustelle, posten, geschuetzt?)
 * @param {Array}  termine   Segment[] — une colonne par segment
 */
export function termineTesten(eingabe, vorlage, termine = []) {
  return (termine || []).map((segment, i) => {
    const e = kopie(eingabe);
    const neu = { ...kopie(vorlage), engagementId: `${vorlage.engagementId}@${i}`, segment: { ...segment } };
    e.bedarfe = [...(e.bedarfe || []), neu];
    const r = personalPruefen(e);
    const v = r.verdikte.find((x) => x.engagementId === neu.engagementId);
    const andere = r.verdikte.filter((x) => x.engagementId !== neu.engagementId && x.zustand === ZUSTAND.NICHT_MOEGLICH).map((x) => x.engagementId);
    // Personen-Tage « théoriques » : personnes admissibles à au moins un poste de ce créneau, prises une à une.
    const theoretisch = new Set();
    for (const t of v.detail.teams) for (const p of t.posten) for (const k of p.kandidaten) if (k.zulaessig) theoretisch.add(k.ressourceId);
    const gefordert = v.detail.teams.reduce((n, t) => n + t.posten.length, 0) * (segment.bis - segment.von);
    const bereit = v.zustand === ZUSTAND.NICHT_MOEGLICH ? 0 : v.detail.teams.filter((t) => t.vollstaendig).reduce((n, t) => n + t.posten.length, 0) * (segment.bis - segment.von);
    return {
      segment: { ...segment }, zustand: v.zustand, fehlend: v.fehlend, ersterMangel: v.fehlend[0] || null,
      personenTheoretisch: theoretisch.size, minutenGefordert: gefordert, minutenMoeglich: bereit,
      geschuetztVerletzt: andere,
      text: v.zustand === ZUSTAND.NICHT_MOEGLICH
        ? `Kein vollständiges Team: ${fehlendText(v)} fehlt. 0 Std. von ${std(gefordert)} möglich (${theoretisch.size} Personen einzeln zulässig).`
        : `Team vollständig: ${std(bereit)} von ${std(gefordert)} möglich${v.zustand === ZUSTAND.ZU_BESTAETIGEN ? ", noch zu bestätigen" : ""}.`,
      verdikt: v,
    };
  });
}
