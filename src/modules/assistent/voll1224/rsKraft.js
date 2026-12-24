// JOSAN HANDELN 15 (A4, 24.12.2026, N3) — Kraftstoff : décider une Tankanfrage. Les mêmes gardes que LeitstandAnfragen.jsx, dites avant le « Ja » : Beleg à regarder, Unterkunft à comparer, avertissement du conducteur, seconde Freigabe.
// Josan n'envoie rien à Lexoffice : ici on libère ou on refuse, comme l'écran, rien de plus.
import { anzeigeTag, berlinTag } from "../../../lib/dates.js"; import { txt, klein, nein, maVon, RUECKNAHME } from "../handelnBueroHilfe.js";
import { holen, frisch, schreiben, recht, GEAENDERT, oeffnen } from "./rsLesen.js"; import { betragIm, euro } from "./geldHilfe.js"; import { tagAuchVorbei } from "./haus-hilfe.js"; import { KRAFT_GESTEN } from "./geldKraft.js";

export const KF_TUER = Object.freeze({ JA: "tankanfrageFreigeben", NEIN: "tankanfrageAblehnen" });
const repo = async () => (await import("../../kraftstoff/repository.js")).kraftstoffRepository;
export const dateien = (a) => (a.dateiIds && a.dateiIds.length ? a.dateiIds : [a.dateiId]).filter(Boolean);
export const bild = (a) => JSON.stringify([a.status, txt(a.maId), a.betragVorschlag ?? null, dateien(a), txt(a.schichtId), (a.fahrten || []).length, (a.baustellen || []).length]);
const ABLEHNEN = /^(?:bitte\s+)?lehn/iu, FREIGEBEN = /^(?:bitte\s+)?(?:bewillig|genehmig|gib\b.*\bfrei|zahl|überweis)/iu;
/** « …, weil zu teuer », « …, zu teuer », « …: zu teuer ». */
const grundIm = (s) => txt((/(?:,\s*(?!bitte\b)|:\s+|\s+(?=weil\s|wegen\s))(?:weil\s+|wegen\s+|denn\s+)?([^,:]{3,160})$/iu.exec(txt(s).replace(/[.!]+$/u, "")) || [])[1]);
const PRUEFUNG = [["unterkunft_folgt", /unterkunft\s+(?:folgt|wird|kommt)/iu], ["keine_unterkunft", /(?:keine|gibt\s+es\s+keine)\s+(?:passende\s+)?unterkunft/iu], ["einmalig", /einmalig|kurzfristig/iu], ["fahrt_guenstiger", /(?:fahren|fahrt)\s+(?:ist\s+)?(?:nicht\s+teurer|günstiger|billiger)/iu]];

/** « Tankgeld oder Unterkunft » : le même calcul que la carte de l'écran. */
export async function unterkunftFrage(o, a, anfragen) {
  const T = await import("../../unterkunft/tankgeld.js"); const weeks = ((o.welt && o.welt.data) || {}).weeks || [], tag = T.tankTagIso(a, weeks), ort = T.tankBaustelle(a); if (!tag || !ort) return { T, p: null };
  const u = await holen(o, "rsUnterkunft"); if (u.halt) return u; const [{ bettFuerBaustelle }, { gleicherName }] = await Promise.all([import("../../unterkunft/logic.js"), import("../../../lib/format.js")]); const bett = bettFuerBaustelle(u.q.unterkuenfte, a.maId || a.name, tag, ort);
  const e = (u.q.entscheidungen || []).find((x) => x && !x.zurueckgenommen && klein(x.baustelle) === klein(ort) && (txt(x.mitarbeiterId) && txt(a.maId) ? txt(x.mitarbeiterId) === txt(a.maId) : gleicherName(x.mitarbeiterName, a.name)) && txt(x.von).slice(0, 10) <= tag && (!txt(x.bis) || tag <= txt(x.bis).slice(0, 10))) || null;
  return { T, p: T.tankUnterkunftPruefung({ anfrage: a, anfragen, weeks, unterkunftVorhanden: bett.hier, unterkunftAndereBaustelle: bett.andere, entscheidung: e, regeln: u.q.regeln || null }) };
}

export async function tankLesen(o, { person }) {
  const pe = person(o); if (pe.halt || pe.neu) return { halt: pe.halt || pe.neu }; const r = await holen(o, "rsKraftstoff"); if (r.halt) return r; const { q } = r; const name = (a) => txt(a.name || a.maName) || txt((maVon(o.welt).find((m) => txt(m.id) === txt(a.maId)) || {}).name) || "ohne Namen"; const L = await import("../../kraftstoff/logic.js");
  const tagVon = (a) => txt(L.anfrageZeitpunkt(a) || (a.schichtInfo || {}).datum).slice(0, 10); const alle = q.anfragen.filter((a) => a && a.status === "eingereicht" && (!pe.person || txt(a.maId) === txt(pe.person.maId) || klein(name(a)) === klein(pe.person.name))).sort((a, b) => txt(a.createdAt).localeCompare(txt(b.createdAt)));
  if (!alle.length) return { halt: pe.person ? `Von ${pe.person.name} wartet keine Tankanfrage auf eine Entscheidung.` : "Keine Tankanfrage wartet auf eine Entscheidung." };
  const wann = /\d{1,2}\.\d{1,2}\.|\bgestern\b|\bheute\b|\bmorgen\b|\p{L}+tag\b/iu.test(o.satz) ? tagAuchVorbei(o.satz, o.jetzt).tag : null; const amTag = wann ? alle.filter((a) => tagVon(a) === wann) : []; const l = amTag.length ? amTag : alle;
  const kurz = (a) => [tagVon(a) ? anzeigeTag(tagVon(a)) : "", txt((a.schichtInfo || {}).baustelle), a.betragVorschlag == null ? "ohne Betrag" : euro(a.betragVorschlag)].filter(Boolean).join(", "); const liste = l.slice(0, 8).map((a) => [name(a), kurz(a)]); const wort = ABLEHNEN.test(o.satz) ? "nein" : FREIGEBEN.test(o.satz) ? "ja" : null; const a = l[0];
  const wer = pe.person ? pe.person.name : name(a); if (l.length > 1) return { halt: pe.person ? `${wer} hat ${l.length} offene Tankanfragen. Sag bitte den Tag dazu.` : `${l.length} Tankanfragen warten. Sag bitte den Namen dazu.`, zeilen: liste };
  const s = a.schichtInfo || {}, grund = grundIm(o.satz); const zeilen = [["Von", wer], ["Eingereicht am", a.createdAt ? anzeigeTag(berlinTag(new Date(a.createdAt))) : "nicht eingetragen"], ...(a.besonderheit ? [["Besonderheit", txt(a.besonderheitGrund) || "ohne Angabe"]] : s.baustelle ? [["Fahrt zu", [txt(s.baustelle), tagVon(a) ? anzeigeTag(tagVon(a)) : ""].filter(Boolean).join(", ")]] : []), ["Vorschlag", a.betragVorschlag == null ? "ohne Betrag" : euro(a.betragVorschlag)]];
  if (!wort) return { halt: `Soll Wily sie freigeben oder ablehnen? Zum Beispiel: Gib die Tankanfrage von ${wer} frei. Oder: Lehn die Tankanfrage von ${wer} ab, weil …`, zeilen };
  const anhang = dateien(a).length; if (anhang) return { zeilen, offen: [`Hier ${anhang === 1 ? "hängt ein Beleg" : `hängen ${anhang} Belege`} dran. Den musst du selbst ansehen, bevor entschieden wird.`], schritt: oeffnen("fuel", "Die Tankanfragen öffnen, mit dem Beleg") };
  const rest = { anfrageId: a.id, stand: bild(a), ...recht(o) };
  if (wort === "nein") return grund ? { zeilen: [...zeilen, ["Dein Grund", grund]], offen: [`${wer} bekommt eine Nachricht mit deinem Grund.`], schritt: { porte: KF_TUER.NEIN, args: { ...rest, grund }, text: `Die Tankanfrage von ${wer} ablehnen` } } : { halt: `Warum? Der Grund geht an ${wer}. Zum Beispiel: Lehn die Tankanfrage von ${wer} ab, weil die Fahrt ausfällt`, zeilen };
  const gesagt = betragIm(o.satz); if (Number.isNaN(gesagt)) return { halt: "Bitte nur einen Betrag nennen.", zeilen }; const betrag = gesagt ?? a.betragVorschlag; if (betrag == null || !Number.isFinite(+betrag)) return { halt: `Wie viel? Die Anfrage hat keinen Vorschlag. Zum Beispiel: Gib die Tankanfrage von ${wer} mit 25 Euro frei`, zeilen };
  const fz = await holen(o, "rsFuhrpark"); if (fz.halt) return fz; const { fahrerHinweise, hinweisNotiz } = await import("../../kraftstoff/fahrerHinweise.js"); const hinweise = fahrerHinweise(a, { fuehrerscheine: fz.q.fuehrerscheine || null, zuordnungen: fz.q.zuordnungen, fahrzeuge: fz.q.fahrzeuge }, o.jetzt); const schon = L.schichtBereitsFreigegeben(q.anfragen, a); const offen = [...hinweise.map((h) => `Achtung: ${h.text}.`), ...(schon ? [`Für diese Schicht ist schon Tankgeld frei: ${euro(schon.betragFreigegeben ?? 0)}.`] : [])];
  const weeks = ((o.welt && o.welt.data) || {}).weeks || []; if (L.gegenstandslosIndex({ anfragen: q.anfragen, weeks }).get(a.id)) offen.push("Achtung: Diese Schicht steht so nicht mehr im Plan.");
  const u = await unterkunftFrage(o, a, q.anfragen); if (u.halt) return u; const antwort = (PRUEFUNG.find(([, re]) => re.test(o.satz)) || [])[0] || ""; const muss = !!u.p && u.T.pruefungFehlt(u.p, "") != null; zeilen.push(["Freigegeben wird", euro(betrag)]);
  if (muss && !antwort) return { halt: `Erst Tankgeld und Unterkunft vergleichen. Sag das Ergebnis dazu: „keine Unterkunft“, „einmalig“, „Unterkunft folgt“ oder „Fahren ist günstiger“.`, zeilen: [...zeilen, ...(u.p.gruende || []).slice(0, 3).map((g) => ["Warum", txt(g)])], offen };
  if ((hinweise.length || schon) && !grund) return { halt: `Trotzdem freigeben geht nur mit einem Grund. Zum Beispiel: Gib die Tankanfrage von ${wer} frei, weil …`, zeilen, offen };
  const basis = grund || (gesagt != null && a.betragVorschlag != null && Math.abs(gesagt - a.betragVorschlag) >= 0.005 ? "Betrag über Wily geändert" : "Freigegeben über Wily"); const notiz = hinweisNotiz(muss ? u.T.pruefungNotiz(antwort, basis) : basis, hinweise, grund);
  return { zeilen: [...zeilen, ...(muss ? [["Unterkunft", u.T.pruefungLabel(antwort)]] : []), ["Notiz", basis]], offen: [...offen, `Zurücknehmen setzt die Freigabe auf 0 €. War das Geld schon bei ${wer}, steht es danach als offener Betrag da.`],
    schritt: { porte: KF_TUER.JA, args: { ...rest, betrag: +betrag, notiz, doppelGrund: schon ? grund : null }, text: `${euro(betrag)} für ${wer} freigeben` } };
}
/** « Zieh Max das Tankgeld vom Lohn ab » : la proposition à la Lohnbuchhaltung, le geste qui existe déjà. */
export const lohnLesen = (o) => KRAFT_GESTEN.find((g) => g.id === "einbehaltung").lesen(o);

const offeneAnfrage = async (id, stand) => { const { q, zu } = await frisch("rsKraftstoff"); if (zu) return { zu }; const a = q.anfragen.find((x) => x && x.id === id); return !a ? { zu: nein("weg", "Diese Tankanfrage gibt es nicht mehr.") } : a.status !== "eingereicht" ? { zu: nein("entschieden", "Diese Tankanfrage ist inzwischen entschieden.") } : bild(a) !== stand ? { zu: nein("geaendert", GEAENDERT) } : { a }; };
export const kfTueren = () => ({
  [KF_TUER.NEIN]: async ({ anfrageId, stand, grund, profil: rolle, schreibRechte, von } = {}) => { const { zu } = await offeneAnfrage(anfrageId, stand); if (zu) return zu; const R = await repo(); return schreiben(async () => { await R.ablehnen({ anfrageId, grund, bearbeiter: von, rolle, schreibRechte }); return { ok: true }; }); },
  tankanfrageAblehnenZurueck: async ({ anfrageId, profil: rolle, schreibRechte, von } = {}) => { const R = await repo(); return schreiben(async () => { await R.anfrageWiederOeffnen({ anfrageId, grund: RUECKNAHME, bearbeiter: von, rolle, schreibRechte }); return { ok: true }; }); },
  [KF_TUER.JA]: async ({ anfrageId, stand, betrag, notiz, doppelGrund, profil: rolle, schreibRechte, von } = {}) => {
    const { a, zu } = await offeneAnfrage(anfrageId, stand); if (zu) return zu; const R = await repo(), { freigabeStand } = await import("../../kraftstoff/logic.js");
    return schreiben(async () => {   // tout ce qui est demandé : le réglage de départ de l'écran
      await R.annehmen({ anfrageId, betragFreigegeben: betrag, notiz, bearbeiter: von, rolle, schreibRechte, doppelGrund, freigegebenFuer: a.baustellen && a.baustellen.length ? a.baustellen.map((b) => b.schichtId) : null, fahrtenFreigegeben: a.fahrten && a.fahrten.length ? a.fahrten.map((f) => ({ schichtId: f.schichtId, wege: +f.wege || 1 })) : null });
      const neu = ((await R.leitstand()).anfragen || []).find((x) => x && x.id === anfrageId); return neu && neu.status === "angenommen" ? { ok: true, stand: freigabeStand(neu) } : nein("nicht_da", "Die Freigabe ist nicht angekommen. Sieh bitte beim Kraftstoff nach.");
    });
  },
  tankanfrageFreigebenZurueck: async ({ anfrageId, profil: rolle, schreibRechte, ergebnis, von } = {}) => { const R = await repo(); return schreiben(async () => { await R.freigabeKorrigieren({ anfrageId, betragNeu: 0, grund: RUECKNAHME, bearbeiter: von, rolle, schreibRechte, stand: (ergebnis || {}).stand || null }); return { ok: true }; }); },
});
