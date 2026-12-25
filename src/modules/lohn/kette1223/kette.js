// ZWILLING-LOHN 1223 (Z4, ordre du Chef du 23.12, 22:38) — LE MOIS DE PAIE COMME ABLAUF DU JUMEAU : dix étapes, chacune avec son état vrai,
//  qui est dran, ce qui bloque et le geste suivant. PUR : ni lecture, ni horloge, ni React. Aucun calcul de paie ici : les montants et les listes
//  viennent de la recette de l'écran Lohn-Monat (lesen.js). Une source tombée = « nicht_gelesen », jamais « fertig » ni 0.
//  Lu par : l'écran Abläufe, Entscheidungen (Z3), Leitwerk (LOTS-VILLE), Josan (S1). Fiche : docs/schalter/zwilling-lohn-kette-1223.md
import { freigabeSchluessel, freigabeVeraltet, istFreigegeben, ZURUECKGENOMMEN } from "../repository.js";
import { lohnZeileFreigabeId } from "../lohnGruppeMaId.js";
import { antragWartetAufEntscheidung } from "../../antraege/logic.js";
import { punktText, PUNKT_ZIEL } from "../../abschluss/offen.js";

/** Der Grund, den der Knopf « Rückgängig » selbst schreibt (assistent/handelnBueroHilfe.js#RUECKNAHME, vom Banc gehalten) : niemand hatte einen Grund, der Lohn ist wieder bereit. Sonst bliebe der Knopf stehen und täte nichts (Z4, 25.12.2026). */
export const RUECKGAENGIG = "Über Wily zurückgenommen";
const txt = (v) => (v == null ? "" : String(v).trim());
const R2 = (x) => Math.round((Number(x) || 0) * 100) / 100;
const liste = (x) => (Array.isArray(x) ? x : null);
const mz = (n, eins, viele) => `${n} ${n === 1 ? eins : viele}`;

/** L'ordre du mois. `nach` : les étapes qui doivent être finies avant celle-ci. */
export const SCHRITTE = Object.freeze([
  { id: "stunden", name: "Nachweise und Stunden", dran: "einsatzleiter", nach: [] },
  { id: "abwesenheit", name: "Urlaub und Krankheit", dran: "verwaltung", nach: [] },
  { id: "abzuege", name: "Abzüge", dran: "lohn", nach: [] },
  { id: "vorschuss", name: "Vorschuss", dran: "lohn", nach: [] },
  { id: "azk", name: "Arbeitszeitkonto", dran: "lohn", nach: ["stunden", "abwesenheit"] },
  { id: "pruefung", name: "Prüfung", dran: "lohn", nach: ["stunden", "abwesenheit"] },
  { id: "freigabe", name: "Freigabe je Person", dran: "lohn", nach: ["stunden", "abwesenheit", "abzuege", "vorschuss", "pruefung"] },
  { id: "abschluss", name: "Monatsabschluss", dran: "lohn", nach: ["pruefung", "freigabe"] },
  { id: "datev", name: "Export für DATEV", dran: "lohn", nach: ["freigabe"] },
  { id: "abrechnung", name: "Abrechnung an die Mitarbeiter", dran: "lohn", nach: ["datev"] },
  { id: "auszahlung", name: "Auszahlung", dran: "master", nach: ["freigabe"] },   // seulement si le serveur a la porte (migration 20261224000600) ; sinon dix étapes, comme hier
].map((s) => Object.freeze({ ...s, nach: Object.freeze(s.nach) })));
export const STAND_WORT = Object.freeze({ fertig: "Fertig", laeuft: "Bisher in Ordnung", offen: "Offen", haengt: "Hängt", wartet: "Wartet", nicht_gelesen: "Nicht gelesen" });

/** Le salaire part le 15 du mois suivant (antraege/repository.js : « mit dem Gehalt am 15. ») : une étape encore ouverte après « hängt ». */
export const ZAHLTAG = "15";
const VORHER = new Set(["stunden", "abwesenheit", "abzuege", "vorschuss", "azk", "pruefung"]), NACH_ABSCHLUSS = new Set(["datev", "abrechnung", "auszahlung"]);
const LOHN = (seg, text, anker = null) => Object.freeze({ text, view: "lohnauto", lohnSeg: seg, anker });
const ab = (iso, tage) => new Date(Date.parse(`${iso}T12:00:00Z`) + tage * 864e5).toISOString().slice(0, 10);
export const naechsterMonat = (m) => ab(`${m}-28`, 7).slice(0, 7);
export const vorigerMonat = (m) => ab(`${m}-01`, -3).slice(0, 7);
export const monatName = (m) => (/^\d{4}-\d{2}$/.test(txt(m)) ? `${m.slice(5, 7)}.${m.slice(0, 4)}` : txt(m));
const geschlossen = (abschluss, m) => !!(abschluss && abschluss[m] && abschluss[m].status === "geschlossen");

const istDatev = (x) => !!x && x.status !== "archiviert" && /datev/i.test(`${txt(x.typ)} ${txt(x.art)}`);
/** La maison fait ce papier ici (il existe pour un autre mois), et pas encore pour celui-ci. Jamais fait ici, ou pas lu : on n'attend pas. */
const fehltNoch = (l, m) => { const e = liste(l) || []; return e.some((x) => x && x.monat && x.monat !== m) && !e.some((x) => x && x.monat === m); };
/** Quelqu'un est freigegeben pour ce mois et pas confirmé bezahlt, dans une maison qui confirme (il existe déjà une confirmation). */
const unbezahlt = (l, frei, m) => { const a = liste(l) || []; if (!a.length || !frei) return false; const da = new Set(a.filter((x) => x.monat === m && !x.zurueck).map((x) => `${m}|${x.person}`)); return Object.entries(frei).some(([k, f]) => k.startsWith(`${m}|`) && f && f.status === "freigegeben" && !da.has(k)); };
/** Un mois clos il y a peu : jusqu'au jour de paie, et au moins quatorze jours après la clôture. Là, on attend DATEV, Abrechnungen et Auszahlung même si la maison ne les a encore jamais faites ici (C4-ABNAHME-3 : au premier usage, les étapes 9 et 10 disparaissaient avec la clôture). */
const NACHLAUF = 14;
const frischZu = (abschluss, m, heute) => { const am = txt(abschluss && abschluss[m] && abschluss[m].geschlossenAm).slice(0, 10); if (!/^\d{4}-\d{2}-\d{2}$/.test(am)) return false; const bis = ab(am, NACHLAUF), tag = `${naechsterMonat(m)}-${ZAHLTAG}`; return txt(heute).slice(0, 10) <= (bis > tag ? bis : tag); };
/** Il manque encore un papier de ce mois : pas de DATEV-Datei, moins d'Abrechnungen que de personnes freigegeben, ou quelqu'un pas confirmé bezahlt. Une liste pas lue ne retient pas. */
const nochPapier = ({ datev, abrechnungen, auszahlungen, freigaben }, m) => {
  const frei = freigaben ? Object.entries(freigaben).filter(([s, f]) => s.startsWith(`${m}|`) && f && f.status === "freigegeben").length : 0, a = liste(abrechnungen), d = liste(datev);
  return (!!d && !d.some((x) => x.monat === m)) || (!!a && a.filter((x) => x && x.monat === m).length < Math.max(1, frei)) || (!!liste(auszahlungen) && unbezahlt([...auszahlungen, { monat: "", person: "" }], freigaben, m));
};
/** Le mois dont il s'agit aujourd'hui : le mois d'avant tant qu'il n'est pas clos, ou que sa DATEV-Datei ou ses Abrechnungen manquent ; sinon le mois en cours. Clôtures non lues : le mois d'avant. */
export function monatDran(abschluss, heute, { exporte = null, abrechnungen = null, auszahlungen = null, freigaben = null, wiederOffen = false } = {}) {
  const jetzt = txt(heute).slice(0, 7), vor = vorigerMonat(jetzt);
  if (geschlossen(abschluss, vor) && frischZu(abschluss, vor, heute) && nochPapier({ datev: liste(exporte) && exporte.filter(istDatev), abrechnungen, auszahlungen, freigaben }, vor)) return vor;
  if (wiederOffen && geschlossen(abschluss, vor) && frischZu(abschluss, vor, heute) && neuPruefen({ abschluss, exporte }, vor, datevIm({ exporte }, vor).map((x) => x.ts))) return vor;   // lohn:wieder_offen_zeigen_1224 : refermé, l'export date d'avant
  return geschlossen(abschluss, vor) && !fehltNoch((liste(exporte) || []).filter(istDatev), vor) && !fehltNoch(abrechnungen, vor) && !unbezahlt(auszahlungen, freigaben, vor) ? jetzt : vor;
}

const ms = (t) => { const n = Date.parse(txt(t)); return Number.isNaN(n) ? null : n; };
const datevIm = (D, m) => (liste(D.exporte) || []).filter((x) => istDatev(x) && x.monat === m);
/** Un mois rouvert (24.12) : ce qui a été fait reste fait, mais le dit, jusqu'à un export plus récent que la nouvelle clôture. `zeiten` : quand cette étape a été faite. Rend la phrase, ou "". */
const neuPruefen = (D, m, zeiten) => {
  const a = (D.abschluss && D.abschluss[m]) || {}, auf = ms(a.wiedergeoeffnetAm), zu = a.status === "geschlossen" ? ms(a.geschlossenAm) : null, danach = (t) => zu != null && ms(t) != null && ms(t) >= zu;
  if (auf == null || !zeiten.length || zeiten.every(danach) || datevIm(D, m).some((x) => danach(x.ts))) return "";
  return zeiten.some((t) => ms(t) != null && ms(t) < auf) ? "Vor dem Wiederöffnen gemacht, nach dem Schließen neu prüfen" : "Der Monat wurde wieder geöffnet, nach dem Schließen neu prüfen";
};

/** Une personne d'une étape. Le montant ne sort que pour qui lit la paie par personne (`D.jePerson`, posé par lesen.js). */
const person = (D, { maId = null, name, text = "", betrag = null }) => ({ maId, name: txt(name) || "Ohne Namen", text, ...(D.jePerson && betrag != null ? { betrag: R2(betrag) } : {}) });
const jeName = (D, schichten, text) => {
  const je = new Map();
  for (const s of schichten) { const k = s.maId || s.name; const v = je.get(k) || { maId: s.maId || null, name: s.name, n: 0 }; v.n += 1; je.set(k, v); }
  return [...je.values()].sort((a, b) => b.n - a.n).map((v) => person(D, { ...v, text: text(v.n) }));
};
/** Qui est nommé dans `l` ({ maId, name }) : par l'id ; par le nom seulement si l'id n'est pas celui d'une autre ligne du mois. Deux homonymes : ce qui est à l'un n'est pas à l'autre. */
const nennt = (D, z, l) => {
  const id = (A) => txt(A.maId || lohnZeileFreigabeId(D.sd, A.name, A)), zeilen = new Set(z.map(id)), ids = new Set(l.map((x) => txt(x.maId)).filter(Boolean)), namen = new Set(l.filter((x) => !zeilen.has(txt(x.maId))).map((x) => txt(x.name).toLowerCase()).filter(Boolean));
  return (A) => ids.has(id(A)) || namen.has(txt(A.name).toLowerCase());
};
/** Ce qu'une étape sait dire d'elle-même : { offen, grund, personen, geste, fehlt } ; `offen` null = pas lu. */
const JE = {
  stunden(D, { heute, laeuft }) {
    const P = D.pruefung; if (!P || !D.offen) return { offen: null };
    const l = [D.offen.bestaetigung, D.offen.istOffen, D.offen.istFehlt].map(liste); if (l.some((x) => !x)) return { offen: null };
    // le mois court encore : seulement ce qui est déjà passé (une Schicht de demain ne doit rien) ; le LN se juge à la fin du mois
    const [best, istO, fehlt] = laeuft ? l.map((x) => x.filter((s) => s.datum < heute)) : l;
    const zahl = { bestaetigt: best.length, ist: istO.length }, punkte = P.punkte.filter((p) => ["bestaetigt", "ist", "ln", "konstat"].includes(p.id))
      .map((p) => (laeuft ? { ...p, offen: zahl[p.id] || 0 } : p)).filter((p) => p.offen > 0);
    const erster = punkte[0] ? punkte[0].id : "ist";
    return {
      offen: punkte.reduce((n, p) => n + p.offen, 0) + fehlt.length,
      grund: [...punkte.map(punktText), ...(fehlt.length ? [mz(fehlt.length, "beendete Schicht ist ohne Ist-Zeit", "beendete Schichten sind ohne Ist-Zeit")] : [])].map((t) => (laeuft ? `${t} (bis gestern)` : t)),
      personen: jeName(D, [...best, ...istO, ...fehlt], (n) => mz(n, "Schicht", "Schichten")),
      geste: { text: { bestaetigt: "Bestätigungen öffnen", ist: "Ist-Zeiten entscheiden", ln: "Leistungsnachweise öffnen", konstat: "Durchführung feststellen" }[erster], view: PUNKT_ZIEL[erster].view, anker: null },
    };
  },
  abwesenheit(D, { monat }) {
    const a = liste(D.antraege); if (!a) return { offen: null };
    const imMonat = (x) => txt(x.von).slice(0, 7) <= monat && txt(x.bis || x.von).slice(0, 7) >= monat;
    const offen = a.filter((x) => x && !x.deletedAt && txt(x.von) && imMonat(x) && ["urlaub", "krank", "abwesend"].includes(x.typ) && antragWartetAufEntscheidung(x.status));
    return { offen: offen.length, grund: offen.length ? [mz(offen.length, "Antrag ist nicht entschieden", "Anträge sind nicht entschieden")] : [],
      personen: offen.map((x) => person(D, { maId: x.maId || null, name: x.name, text: x.typ === "krank" ? "Krankmeldung" : x.typ === "urlaub" ? "Urlaub" : "Abwesenheit" })),
      geste: { text: "Anträge entscheiden", view: "abwesenheiten", anker: null } };
  },
  abzuege(D) {
    const k = liste(D.kraftstoffOffen), f = liste(D.fuhrparkOffen); if (!k || !f) return { offen: null };
    return { offen: k.length + f.length,
      grund: [...(k.length ? [mz(k.length, "Abzug aus dem Kraftstoff ist nicht entschieden", "Abzüge aus dem Kraftstoff sind nicht entschieden")] : []), ...(f.length ? [mz(f.length, "Abzug aus dem Fuhrpark ist nicht entschieden", "Abzüge aus dem Fuhrpark sind nicht entschieden")] : [])],
      personen: [...k.map((x) => person(D, { maId: x.maId || null, name: x.maName || x.name, text: "Kraftstoff", betrag: x.betrag })), ...f.map((x) => person(D, { maId: x.maId || null, name: x.maName, text: "Fuhrpark", betrag: x.betrag }))],
      geste: LOHN("abzuege", "Abzüge entscheiden", !k.length && f.length ? "lohn-abzuege-fuhrpark-decide" : "lohn-abzuege-kraftstoff-decide") };
  },
  vorschuss(D, { monat }) {
    // demandé après la fin du mois : l'affaire du mois suivant
    const b0 = liste(D.vorschussBeantragt), b = b0 && b0.filter((x) => txt(x.createdAt || x.datum).slice(0, 7) <= monat), z = liste(D.zeilen); if (!b || !z) return { offen: null };
    const ohneAbzug = z.filter((x) => +x.vorschussOffen > 0);
    return { offen: b.length + ohneAbzug.length,
      grund: [...(b.length ? [mz(b.length, "Vorschuss ist nicht entschieden", "Vorschüsse sind nicht entschieden")] : []), ...(ohneAbzug.length ? [mz(ohneAbzug.length, "genehmigter Vorschuss ist nicht abgezogen", "genehmigte Vorschüsse sind nicht abgezogen")] : [])],
      personen: [...b.map((x) => person(D, { maId: x.mitarbeiterId || null, name: x.name, text: "nicht entschieden", betrag: x.betrag })), ...ohneAbzug.map((x) => person(D, { maId: x.maId || null, name: x.name, text: "nicht abgezogen", betrag: x.vorschussOffen }))],
      geste: b.length ? { text: "Vorschuss entscheiden", view: "antr", anker: null } : LOHN("abzuege", "Vorschuss abziehen") };
  },
  azk(D) {
    const l = liste(D.azk); if (!l) return { offen: null };
    // sans décision écrite, la règle de la maison s'applique (azkMonatsentscheidRegel) : ce n'est pas « ouvert », c'est « nach Regel »
    const nachRegel = l.filter((x) => !(x.entscheidAbbau && x.entscheidAbbau.wert != null) && !(x.entscheidFolge && x.entscheidFolge.wert != null));
    return { offen: 0, zahl: l.length, grund: nachRegel.length ? [`${mz(nachRegel.length, "Konto läuft", "Konten laufen")} nach der eingestellten Regel`] : [],
      personen: l.map((x) => person(D, { maId: x.maId, name: x.name, text: `Neuer Stand ${String(x.neu).replace(".", ",")} Std.`, betrag: x.betrag || null })),
      geste: LOHN("nachweis", "Arbeitszeitkonten ansehen") };
  },
  pruefung(D) {
    const P = D.pruefung, b = D.blocker; if (!P || !b) return { offen: null };
    const punkte = P.punkte.filter((p) => ["lohnpruefung", "klaerung"].includes(p.id) && p.offen > 0);
    const kl = punkte.find((p) => p.id === "klaerung"), ohne = ((D.res && liste(D.res.rows)) || []).filter((A) => +A.ohneSatz > 0), da = ohne.filter((A) => A.maId), fremd = ohne.length - da.length, sNamen = new Set(ohne.map((A) => A.name));   // Z2 25.12 : gezählt werden Personen, wie in der Statistik ; ein Name ohne Person bekommt keinen Satz, er wird zugeordnet
    const satz = !b.ohneSatz ? [] : !ohne.length ? [mz(b.ohneSatz, "Schicht hat keinen Stundensatz", "Schichten haben keinen Stundensatz")] : [...(da.length ? [`${mz(da.length, "Person", "Personen")} ohne Stundensatz (${mz(da.reduce((n, A) => n + +A.ohneSatz, 0), "Schicht", "Schichten")})`] : []), ...(fremd ? [mz(fremd, "Name im Plan steht nicht im Personal", "Namen im Plan stehen nicht im Personal")] : [])];
    return { offen: punkte.reduce((n, p) => n + p.offen, 0),
      grund: [...satz, ...(b.anomalienHoch ? [mz(b.anomalienHoch, "schwere Auffälligkeit", "schwere Auffälligkeiten")] : []), ...(kl ? [punktText(kl)] : [])],
      personen: [...(b.namen || []).map((n) => person(D, { name: n, text: sNamen.has(n) ? (da.some((A) => A.name === n) ? "ohne Stundensatz" : "nicht im Personal") : "Auffällig" })), ...(liste(D.klaerungen) || []).map((f) => person(D, { maId: f.maId || null, name: f.name || "Ganzer Monat", text: txt(f.status) || "In Klärung" }))],
      geste: !b.gesamt && kl ? LOHN("klaerung", "Klärungen öffnen") : LOHN("monat", "Auffälligkeiten prüfen", "lohn-pruefassistent") };
  },
  freigabe(D, { monat, vorher }) {
    const z = D.res && liste(D.res.rows); if (!z || !D.freigaben) return { offen: null };
    const ohne = z.filter((A) => !istFreigegeben(D.freigaben, monat, lohnZeileFreigabeId(D.sd, A.name, A), A));
    // la porte de l'écran juge par personne : sans Stundensatz, avec une Klärung ou un document manquant, elle refuse ; qui a encore une heure ou une retenue ouverte attend aussi
    const hat = nennt(D, z, vorher.flatMap((v) => v.personen || [])), alle = (liste(D.klaerungen) || []).some((f) => !txt(f.name));
    const id = (A) => A.maId || lohnZeileFreigabeId(D.sd, A.name, A), hatOffen = (A) => alle || hat(A);
    // jeder Grund wird genannt : wer keinen Stundensatz hat und dessen Dokumente fehlen, ist im Bildschirm Lohn-Monat auch gesperrt
    const gruende = (A) => [+A.ohneSatz > 0 ? "ohne Stundensatz" : "", D.sperren && D.sperren.has(id(A)) ? (D.ungeprueft && D.ungeprueft.has(id(A)) ? "Dokumente nicht geprüft" : "Dokumente nicht in Ordnung") : ""].filter(Boolean);
    // pourquoi une Freigabe déjà donnée ne vaut plus : reprise par quelqu'un (avec sa raison), ou l'heure ou le taux a changé depuis. Reprise : jamais dans un Ja groupé, quelqu'un avait une raison
    const alt = (A) => D.freigaben[freigabeSchluessel(monat, id(A))] || D.freigaben[freigabeSchluessel(monat, lohnZeileFreigabeId(D.sd, A.name, A))] || null, zurueck = (A) => { const f = alt(A); return !!f && f.status === ZURUECKGENOMMEN && txt(f.freigabeZurueckGrund) !== RUECKGAENGIG; };
    const wieder = (A) => { const f = alt(A); return zurueck(A) ? `Freigabe zurückgenommen${txt(f.freigabeZurueckGrund) ? `: ${txt(f.freigabeZurueckGrund)}` : ""}` : f && (f.status === "veraltet" || freigabeVeraltet(f, A)) ? "Lohn seit der Freigabe geändert" : ""; };
    const haelt = (A) => gruende(A).join(", ") || (hatOffen(A) ? "noch etwas offen" : "");
    const zu = ohne.filter((A) => /Dokumente nicht in Ordnung/.test(haelt(A))).length, unklar = ohne.filter((A) => /Dokumente nicht geprüft/.test(haelt(A))).length, bereit = D.planFrueher || vorher.some((v) => v.offen == null) ? [] : ohne.filter((A) => !haelt(A) && !zurueck(A)), nZ = ohne.filter(zurueck).length, nG = ohne.filter((A) => !zurueck(A) && wieder(A)).length;
    return { offen: ohne.length, bereit: bereit.length, bereite: bereit.map((A) => ({ mitarbeiterId: lohnZeileFreigabeId(D.sd, A.name, A), name: A.name, auszahlung: A.auszahlung ?? null, brutto: A.brutto ?? null })), zahl: z.length, leer: !z.length, grund: ohne.length ? [`${ohne.length} von ${mz(z.length, "Person ist", "Personen sind")} nicht freigegeben`, ...(bereit.length ? [`${mz(bereit.length, "Person kann", "Personen können")} jetzt freigegeben werden`] : []), ...(nZ ? [`Bei ${mz(nZ, "Person", "Personen")} wurde die Freigabe zurückgenommen: im Lohn einzeln neu freigeben`] : []), ...(nG ? [`Bei ${mz(nG, "Person", "Personen")} hat sich der Lohn seit der Freigabe geändert: neu freigeben`] : []), ...(zu ? [`${mz(zu, "Person ist", "Personen sind")} gesperrt, weil Dokumente nicht in Ordnung sind`] : []), ...(unklar ? [`Bei ${mz(unklar, "Person sind", "Personen sind")} die Dokumente noch nicht geprüft`] : []), ...(D.planFrueher ? [`Nicht gelesen: ${D.planFrueher}. Arbeitszeitkonto und Ausgleich können deshalb falsch sein`] : [])] : [],
      personen: ohne.map((A) => person(D, { maId: A.maId || null, name: A.name, text: [wieder(A), haelt(A)].filter(Boolean).join(", ") || (D.planFrueher ? "eine frühere Woche fehlt" : "bereit"), betrag: A.auszahlung })), geste: LOHN("monat", "Lohn freigeben", "lohn-freigeben") };
  },
  abschluss(D, { monat }) {
    if (!D.abschluss) return { offen: null };
    const zu = geschlossen(D.abschluss, monat);
    const b = !zu && D.pruefung && D.pruefung.punkte.find((p) => p.id === "belege" && p.offen > 0);   // Z2 24.12 : ce que le Monatsabschluss compte aussi
    return { offen: zu ? 0 : 1, grund: zu ? [] : ["Der Monat ist noch offen", ...(b ? [punktText(b)] : [])], personen: [], geste: LOHN("monat", "Monat abschließen", "lohn-abschluss-schliessen") };
  },
  datev(D, { monat }) {
    if (!liste(D.exporte)) return { offen: null };
    const da = datevIm(D, monat), letzte = da.length ? [da.map((x) => x.ts).sort((a, b) => (ms(b) || 0) - (ms(a) || 0))[0]] : [], hinweis = neuPruefen(D, monat, letzte);
    return { offen: da.length ? 0 : 1, zahl: da.length, hinweis, grund: da.length ? [hinweis].filter(Boolean) : ["Es gibt noch keine DATEV-Datei für diesen Monat"], personen: [], geste: LOHN("monat", "DATEV-Datei erstellen", "lohn-export-datev") };
  },
  abrechnung(D, { monat }) {
    const a = liste(D.abrechnungen), z = D.res && liste(D.res.rows); if (!a || !z) return { offen: null };
    const da = nennt(D, z, a.filter((x) => x && x.monat === monat)), ohne = z.filter((A) => !da(A));
    return { offen: ohne.length, zahl: z.length, leer: !z.length, grund: ohne.length ? [mz(ohne.length, "Person hat ihre Abrechnung noch nicht", "Personen haben ihre Abrechnung noch nicht")] : [],
      personen: ohne.map((A) => person(D, { maId: A.maId || null, name: A.name, text: "Abrechnung fehlt" })), geste: { text: "Abrechnungen hochladen", view: "lohn", anker: null } };
  },
  auszahlung(D, { monat }) {
    const l = liste(D.auszahlungen), z = D.res && liste(D.res.rows); if (!l || !z || !D.freigaben) return { offen: null };
    const id = (A) => txt(lohnZeileFreigabeId(D.sd, A.name, A)), je = new Map(l.filter((x) => x.monat === monat).map((x) => [x.person, x])), bezahlt = (A) => { const x = je.get(id(A)); return x && !x.zurueck ? x : null; };
    // rien à verser (0 ou moins) : rien à confirmer. Mais 0 € faute de Stundensatz n'est pas « rien » : la personne reste nommée. Pas freigegeben : pas encore l'affaire de l'Administrator
    const null0 = (A) => A.nichts === true || (A.auszahlung != null && +A.auszahlung <= 0), satz = (A) => null0(A) && +A.ohneSatz > 0;
    const mit = z.filter((A) => !null0(A) || satz(A)), ohne = mit.filter((A) => !bezahlt(A)), frei = ohne.filter((A) => !satz(A) && istFreigegeben(D.freigaben, monat, lohnZeileFreigabeId(D.sd, A.name, A), A)), fertig = mit.filter(bezahlt), oS = ohne.filter(satz), warten = ohne.length - frei.length - oS.length;
    const wort = (A) => { const x = je.get(id(A)); if (satz(A)) return "ohne Stundensatz"; return x && x.zurueck ? `Zahlung zurückgenommen${x.zurueck.grund ? `: ${x.zurueck.grund}` : ""}` : frei.includes(A) ? "noch nicht als bezahlt bestätigt" : "noch nicht freigegeben"; };
    const hinweis = neuPruefen(D, monat, fertig.map((A) => bezahlt(A).ts));
    return { offen: ohne.length, hinweis, bereit: frei.length, bereite: frei.map((A) => ({ id: id(A), name: txt(A.name) || "Ohne Namen", auszahlung: A.auszahlung ?? null })), zahl: mit.length, leer: !z.length,
      bezahlt: fertig.map((A) => ({ id: id(A), name: txt(A.name) || "Ohne Namen", am: bezahlt(A).bezahltAm, von: bezahlt(A).von })),
      grund: [...(frei.length ? [`Bei ${mz(frei.length, "Person", "Personen")} ist der Lohn freigegeben und noch nicht als bezahlt bestätigt`] : []), ...(warten ? [`${mz(warten, "Person ist", "Personen sind")} noch nicht freigegeben`] : []), ...(oS.length ? [`Bei ${mz(oS.length, "Person", "Personen")} fehlt der Stundensatz`] : []), ...(hinweis ? [hinweis] : [])],
      personen: ohne.map((A) => person(D, { maId: A.maId || null, name: A.name, text: wort(A), betrag: satz(A) ? null : A.auszahlung })), geste: { text: "Auszahlung ansehen", view: "tagesberichte_team", anker: "abn.lohn-auszahlung" } };
  },
};

/**
 * LE MOIS ENTIER.
 * @param D ce que lohnKetteLesen a rendu ; `darf: false` (pas de droit Lohn) → null, rien n'est dit
 * @param o { monat, heute: "JJJJ-MM-TT", profil }
 * @returns { monat, name, laeuft, bis, schritte, aktuell, offen, fertig, neuPruefen, nichtGelesen, geschlossen } — `neuPruefen` : les étapes faites avant une réouverture ; `aktuell` : la première étape où quelqu'un peut agir
 */
export function lohnKette(D, { monat, heute, profil = null } = {}) {
  if (!D || D.darf === false || !/^\d{4}-\d{2}$/.test(txt(monat))) return null;
  const laeuft = txt(heute).slice(0, 7) <= monat, zu = geschlossen(D.abschluss, monat), je = new Map(), roh = new Map(), schritte = [];
  const spaet = !laeuft && txt(heute) > `${naechsterMonat(monat)}-${ZAHLTAG}`;
  for (const s of SCHRITTE) {
    if (s.id === "auszahlung" && D.auszahlungen === undefined) continue;
    let w; try { w = JE[s.id](D, { monat, heute: txt(heute).slice(0, 10), laeuft, vorher: s.nach.filter((id) => id !== "azk").map((id) => roh.get(id)).filter(Boolean) }) || { offen: null }; } catch { w = { offen: null }; }
    roh.set(s.id, w);
    const vor = s.nach.map((id) => je.get(id)).filter((v) => v.stand !== "fertig"), vorher = VORHER.has(s.id);
    // un mois clos : ce qui précède la clôture n'est plus à faire (un mois clos ne change plus)
    const vorbei = zu && !NACH_ABSCHLUSS.has(s.id);
    const stand = vorbei ? "fertig"
      : w.offen == null ? "nicht_gelesen"
        : vorher ? (w.offen ? (spaet ? "haengt" : "offen") : laeuft ? "laeuft" : vor.length ? "wartet" : "fertig")   // les heures, les demandes, les retenues se règlent au fil du mois
          : laeuft || w.leer ? "wartet"
            : !w.offen ? "fertig" : vor.length && !w.bereit ? "wartet" : spaet ? "haengt" : "offen";
    const tun = stand === "offen" || stand === "haengt";
    const v = { id: s.id, name: s.name, stand, wort: STAND_WORT[stand], zahl: vorbei ? 0 : w.offen, menge: w.zahl ?? null, dran: s.dran, beiMir: !!profil && tun && (s.dran === profil || profil === "master"),
      grund: vorbei ? [] : stand === "nicht_gelesen" ? [D.planFehlt ? `Nicht gelesen: ${D.planFehlt}` : "Nicht gelesen"] : w.leer ? ["Es gibt noch keine Schichten in diesem Monat"] : w.grund || [],
      blockiert: stand !== "wartet" ? [] : vor.length && !laeuft ? vor.map((x) => x.name) : laeuft ? [`Der Monat läuft bis ${ab(`${naechsterMonat(monat)}-01`, -1).split("-").reverse().join(".")}`] : [],
      geste: tun ? w.geste || null : null, personen: vorbei ? [] : w.personen || [], ...(w.bereite ? { bereite: tun ? w.bereite : [] } : {}), ...(w.bezahlt ? { bezahlt: w.bezahlt } : {}), ...(w.hinweis ? { neuPruefen: true } : {}) };
    je.set(s.id, v); schritte.push(v);
  }
  const tut = schritte.filter((v) => v.stand === "offen" || v.stand === "haengt");
  return { monat, name: `Lohn-Monat ${monatName(monat)}`, laeuft, geschlossen: zu, bis: `${naechsterMonat(monat)}-${ZAHLTAG}`, schritte, aktuell: tut[0] || null,
    offen: tut.reduce((n, v) => n + v.zahl, 0), fertig: schritte.every((v) => v.stand === "fertig"), neuPruefen: schritte.filter((v) => v.neuPruefen).map((v) => v.name), nichtGelesen: schritte.filter((v) => v.stand === "nicht_gelesen").map((v) => v.name) };
}
