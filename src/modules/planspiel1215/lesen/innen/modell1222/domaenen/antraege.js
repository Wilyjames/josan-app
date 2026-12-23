// C2-PS-INNEN-W3 · 22.12.2026 — ANTRÄGE : « Wer wartet auf eine Antwort? » (CONTRAT-INNEN-1222). PUR.
// Placement : le chemin d'une demande, de la question à l'inscription au plan. Un Tausch montre ses quatre conditions une à une ;
// une absence reste « Abwesenheit » (jamais son motif) ; une demande de paie n'existe pas ici (ni montrée, ni comptée).
import { txt, liste, istObj, isoTag, deDatum, tageBis, fristWort, kontext, objekt, bedingung, modellBauen, schichtenVon, stundenSumme, stundenZwischen } from "./_w3.js";
import { belegObjekte } from "./_belege.js";

const PAIE = /vorschuss|gehalt|lohn|abschlag|abzug|zahlung|auszahl|verdienst|pr[äa]mie|zulage|spesen/i;
const ABWESEND = /abwesen|krank|urlaub|\bau\b|arbeitsunf/i;
/** Les pièces, de l'entrée à la sortie : l'ordre du travail. */
export const STUFEN = Object.freeze([
  { id: "gestellt", name: "Gestellt", raum: { name: "Annahme", moebel: "schalter" } },
  { id: "kollege", name: "Beim Kollegen", raum: { name: "Besprechungsraum", moebel: "besprechung" } },
  { id: "pruefung", name: "In Prüfung", raum: { name: "Prüfbüro", moebel: "schreibtisch" } },
  { id: "eintragen", name: "Genehmigt, noch nicht im Plan", raum: { name: "Planungsraum", moebel: "tafel" } },
  { id: "erledigt", name: "Beantwortet", raum: { name: "Archiv", moebel: "regal" } },
]);
/** Le bâtiment suivant. */
export const AUSGANG = Object.freeze({ name: "Wochenplan", domaene: "wochenplan" });
/** La pièce des contenus d'aujourd'hui (Abläufe, gestes, signaux, objets d'avant) : la première règle qui convient, sinon la dernière. */
export const INHALT_ORT = Object.freeze([[/kolleg|tausch.*(antwort|zusag|anfrag)|gespr[äa]ch/i, "kollege"], [/plan|eintrag|ersatz|umsetz/i, "eintragen"], [/entscheid|pr[üu]f|genehmig|ablehn|r[üu]ckfrage|bearbeit|offen|mahn/i, "pruefung"], [/entschieden|abgelehnt|genehmigt|umgesetzt|erledigt|archiv/i, "erledigt"], [/./, "gestellt"]]);
const STUFE = Object.freeze({ beantragt: "gestellt", eingereicht: "gestellt", kollege: "kollege", pruefung: "pruefung", in_pruefung: "pruefung",
  rueckfrage: "pruefung", genehmigt: "eintragen", umgesetzt: "erledigt", abgezogen: "erledigt", abgelehnt: "erledigt", entfallen: "erledigt" });
const STATUS_WORT = Object.freeze({ beantragt: "Gestellt", eingereicht: "Gestellt", kollege: "Wartet auf den Kollegen", pruefung: "In Prüfung", in_pruefung: "In Prüfung",
  rueckfrage: "Rückfrage läuft", genehmigt: "Genehmigt", umgesetzt: "Im Plan eingetragen", abgelehnt: "Abgelehnt", entfallen: "Zurückgezogen" });
const TYP_WORT = Object.freeze({ tausch: "Schichttausch", schichttausch: "Schichttausch" });
const typWort = (t) => TYP_WORT[txt(t).toLowerCase()] || txt(t) || "Antrag";
const istTausch = (a) => /tausch/i.test(txt(a.typ));

/** Les conditions d'un Tausch, une à une. `pruefung` vient de la vérification de l'écran (hôte) ; absente → non lues. */
function tauschBedingungen(a) {
  const p = istObj(a.pruefung) ? a.pruefung : {};
  const zusage = a.kollegeAntwort === "ja" ? true : a.kollegeAntwort === "nein" ? "blockiert" : false;
  return [
    bedingung("zusage", zusage === "blockiert" ? "Kollege hat abgesagt" : "Zusage des Kollegen", zusage),
    bedingung("funktion", "Kollege hat die Funktion", p.funktion),
    bedingung("nachweis", "Nachweise am Tag gültig", p.nachweis),
    ...(p.einweisung === "entfaellt" ? [] : [bedingung("einweisung", "Einweisung des Kollegen bestätigt", p.einweisung)]),
  ];
}

function gestenAntrag(k, a, vorbei, bed) {
  const o = { bereich: "antraege" }, g = (id, name) => k.geste(id, name, "antr", o);
  const gesperrt = bed.some((b) => b.zustand === "blockiert");
  const genehmigen = gesperrt || vorbei ? null : g("genehmigen", "Genehmigen");
  switch (a.status) {
    case "beantragt": case "eingereicht": return [g("pruefen", "In Prüfung nehmen"), genehmigen, g("ablehnen", "Ablehnen")];
    case "kollege": return [g("ablehnen", "Ablehnen")];
    case "pruefung": case "in_pruefung": return [genehmigen, g("rueckfrage", "Rückfrage stellen"), g("ablehnen", "Ablehnen")];
    case "rueckfrage": return [g("pruefen", "In Prüfung nehmen"), g("ablehnen", "Ablehnen")];
    case "genehmigt": return istTausch(a) && !vorbei && !gesperrt ? [g("eintragen", "Tausch jetzt im Plan eintragen")] : [];
    case "abgelehnt": return [g("zuruecknehmen", "Entscheidung zurücknehmen")];
    default: return [];
  }
}

function antragObjekt(k, a) {
  const st = txt(a.status), tausch = istTausch(a), ref = istObj(a.schichtRef) ? a.schichtRef : {};
  const p = istObj(a.pruefung) ? a.pruefung : {};
  // genehmigt : seul un Tausch attend encore son inscription ; toute autre demande a reçu sa réponse
  const stufe = st === "genehmigt" && !tausch ? "erledigt" : STUFE[st];
  if (!stufe) return null;
  const wer = k.wer(a.mitarbeiterId, a.name), kollege = tausch ? k.wer(a.zielMitarbeiterId, a.zielName) : null;
  const tag = isoTag(p.datum) || isoTag(ref.datum) || null;
  const seit = tageBis(a.createdAt, k.tag);
  const fertig = stufe === "erledigt";
  const vorbei = !fertig && !!tag && !!k.tag && tag < k.tag;
  const bed = tausch ? tauschBedingungen(a) : [];
  const gesperrt = bed.some((b) => b.zustand === "blockiert");
  const baustelle = txt(p.baustelle) || txt(ref.baustelle);
  const offeneBed = bed.filter((b) => b.zustand === "blockiert" || b.zustand === "offen").map((b) => b.name);
  return objekt({
    id: `antrag:${txt(a.id)}`, art: "antrag", name: [typWort(a.typ), wer].filter(Boolean).join(" – "), stufe,
    zustand: fertig ? "ok" : vorbei || gesperrt ? "blockiert" : "offen",
    grund: fertig ? STATUS_WORT[st]
      : vorbei ? `Die Schicht vom ${deDatum(tag)} ist vorbei, der Antrag ist noch offen`
        : gesperrt ? bed.filter((b) => b.zustand === "blockiert").map((b) => (b.id === "zusage" ? b.name : `${b.name}: nicht erfüllt`))
          : st === "genehmigt" ? "Genehmigt, aber der Plan zeigt noch die alte Einteilung"
            : [STATUS_WORT[st], seit != null && seit > 0 ? `wartet seit ${seit === 1 ? "1 Tag" : `${seit} Tagen`}` : seit === 0 ? "heute gestellt" : null],
    verantwortlich: fertig ? null : st === "kollege" ? kollege || "Der Kollege" : st === "rueckfrage" ? wer || "Antragsteller" : "Einsatzleitung",
    frist: fertig ? null : tag, stunden: typeof p.stunden === "number" ? p.stunden : stundenZwischen(p.von, p.bis),
    links: [k.sieht(a.mitarbeiterId) && txt(a.mitarbeiterId) && `mitarbeiter:${txt(a.mitarbeiterId)}`,
      tausch && k.sieht(a.zielMitarbeiterId) && txt(a.zielMitarbeiterId) && `mitarbeiter:${txt(a.zielMitarbeiterId)}`, baustelle && k.bau(baustelle)],
    bedingungen: bed,
    fuenf: {
      geplant: tausch ? [tag && `Schicht am ${deDatum(tag)}`, baustelle, wer && kollege && `${wer} gibt ab, ${kollege} übernimmt`] : [typWort(a.typ), wer],
      getan: [deDatum(a.createdAt) && `Gestellt am ${deDatum(a.createdAt)}`, st !== "beantragt" && st !== "eingereicht" && deDatum(a.umgesetztAm) ? `Im Plan eingetragen am ${deDatum(a.umgesetztAm)}` : STATUS_WORT[st]],
      beweise: [...(tausch ? bed.filter((b) => b.zustand === "ok").map((b) => b.name) : []), a.anhang === true && "Dokument angehängt"],
      fehlt: fertig ? "Nichts" : st === "genehmigt" ? "Eintrag im Plan" : offeneBed.length ? offeneBed : st === "rueckfrage" ? "Antwort auf die Rückfrage" : "Entscheidung der Einsatzleitung",
    },
    gesten: gestenAntrag(k, a, vorbei, bed),
  });
}

const ABW_OFFEN = new Set(["beantragt", "eingereicht", "pruefung", "in_pruefung", "rueckfrage"]);
function abwesenheitObjekt(k, a) {
  const st = txt(a.status), offen = ABW_OFFEN.has(st);
  if (!offen && !["genehmigt", "abgelehnt"].includes(st)) return null;
  const von = isoTag(a.von), bis = isoTag(a.bis), wer = k.wer(a.mitarbeiterId, a.name);
  if (!offen && !(k.woche && von && von <= k.woche.bis && (bis || von) >= k.woche.von)) return null;   // une réponse donnée : seulement la semaine montrée
  const vorbei = offen && !!von && !!k.tag && von < k.tag;
  const S = schichtenVon(k, a.mitarbeiterId), im = S && von ? S.filter((s) => s.datum >= von && s.datum <= (bis || von)) : null;
  const g = (id, name) => k.geste(id, name, "abwesenheiten", { bereich: "abwesenheit" });
  return objekt({
    id: `abwesenheit:${txt(a.id)}`, art: "antrag", name: ["Abwesenheit", wer].filter(Boolean).join(" – "),
    stufe: offen ? STUFE[st] : "erledigt", zustand: !offen ? "ok" : vorbei ? "blockiert" : "offen",
    grund: !offen ? STATUS_WORT[st] : vorbei ? `Beginn war am ${deDatum(von)}, die Antwort fehlt` : [STATUS_WORT[st], von && `beginnt ${fristWort(k.tag, von)}`],
    verantwortlich: offen ? "Einsatzleitung" : null, frist: offen ? von : null, stunden: im ? stundenSumme(im.map((s) => s.stunden)) : null,
    links: [txt(a.mitarbeiterId) && `mitarbeiter:${txt(a.mitarbeiterId)}`, ...liste(im).map((s) => s.baustelle && `baustelle:${s.baustelle}`)],
    bedingungen: im ? [bedingung("plan", im.length ? `Noch ${im.length === 1 ? "1 Schicht" : `${im.length} Schichten`} in dieser Woche eingeplant` : "Keine Schicht in dieser Woche betroffen", !im.length)] : [],
    fuenf: { geplant: von ? `${deDatum(von)} bis ${bis ? deDatum(bis) : "offen"}` : null, getan: deDatum(a.createdAt) ? `Gestellt am ${deDatum(a.createdAt)}` : STATUS_WORT[st],
      fehlt: offen ? "Entscheidung" : im && im.length ? "Ersatz für die eingeplanten Schichten" : "Nichts" },
    gesten: offen ? [g("entscheiden", "Abwesenheit entscheiden")] : [],
  });
}

export function modell(ein = {}) {
  const k = kontext(ein);
  const A = k.lies("antraege"), W = k.lies("abwesenheiten");
  const objekte = [
    ...liste(A).filter((a) => txt(a.id) && !PAIE.test(txt(a.typ)) && !ABWESEND.test(txt(a.typ)) && k.sieht(a.mitarbeiterId)).map((a) => antragObjekt(k, a)),
    ...liste(W).filter((a) => txt(a.id) && k.sieht(a.mitarbeiterId)).map((a) => abwesenheitObjekt(k, a)),
    ...belegObjekte(k, { neu: "gestellt", pruefung: "pruefung", fertig: "erledigt" }),
  ].filter(Boolean);
  return modellBauen(k, { frage: "Wer wartet auf eine Antwort?", stufen: STUFEN, leer: "antraege", ausgang: AUSGANG, orte: INHALT_ORT, objekte });
}
