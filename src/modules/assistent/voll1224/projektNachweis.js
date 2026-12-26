// JOSAN HANDELN 12 (24.12.2026) — NACHWEIS-PAKET, SCAN ZUORDNEN, DOKUMENTATION EINES MONATS. Les fonctions sont celles des écrans : Datencenter (paquet), Postfach der Leistungsnachweise (Scan), Dokumentation.
import { txt, nein, RUECKNAHME } from "../handelnBueroHilfe.js";
import { anzeigeTag, berlinTag, isoDay } from "../../../lib/dates.js";
import { kurz, enthaelt, planWochen, PLAN_FEHLT, zeitDit, eineBaustelle, bundVon, zeitZeile, monatDit, monatWort, monatEnde } from "./projektHilfe.js";

export const NACHWEIS_TUER = Object.freeze({ PAKET: "nachweisPaketGeben", SCAN: "scanZuordnen", DOKU: "monatDokumentieren" });
const ZEIT_FALSCH = "Diesen Zeitraum versteht Wily nicht.";

// ---- 1. le paquet : deux fichiers qui descendent, rien ne part ----------------------------------------------------
async function paketLesen(o) {
  const bsp = "Zum Beispiel: Erstelle das Nachweis-Paket für Hanau, KW 52"; const weeks = await planWochen(o); if (!weeks) return { halt: PLAN_FEHLT }; const b = await eineBaustelle(o.satz, weeks, bsp); if (b.halt) return b;
  const zeit = zeitDit(o.satz, o.jetzt); const kopf = [["Baustelle", b.name], ...(b.kunde ? [["Kunde", b.kunde]] : [])]; if (zeit && zeit.falsch) return { halt: `${ZEIT_FALSCH} ${bsp}`, zeilen: kopf };
  const { ab: ab0, bis: bis0, kaesten: alleK } = await bundVon(weeks, b.gruppe, zeit);
  //  MA-1 26.12 : dieselbe Projektnummer führt mehrere Baustellen in einer Akte. Ist eine davon genannt (Name oder A-Nummer), geht nur sie ins Paket, und die Karte trägt ihren Namen.
  const anr = alleK.filter((k) => (k.anrs || []).some((n) => txt(n) && enthaelt(o.satz, txt(n)))), genannt = anr.length ? anr : alleK.filter((k) => txt(k.title) && enthaelt(o.satz, txt(k.title))), nur = genannt.length > 0 && genannt.length < alleK.length, kaesten = nur ? genannt : alleK, tage = nur && !zeit ? kaesten.flatMap((k) => [k.von, k.bis]).filter(Boolean).map((d) => isoDay(d)).sort() : [], ab = tage[0] || ab0, bis = tage.at(-1) || bis0, daneben = nur ? [...new Set(alleK.filter((k) => !genannt.includes(k)).map((k) => txt(k.title)).filter((n) => n && !genannt.some((k) => txt(k.title) === n)))] : [];
  if (nur) kopf[0] = ["Baustelle", txt(genannt[0].title) || b.name];
  const zeilen = [...kopf, zeitZeile(ab, bis)]; if (!kaesten.length || !ab) return { halt: "In diesem Zeitraum steht diese Baustelle nicht im Plan.", zeilen };
  const { deckung, fehlendeQuellen } = await o.lesen.pjDeckung({ kaesten: kaesten.map((k) => k.key), zeitraum: { von: ab, bis }, weeks, drole: o.kontext.drole }); const a = deckung.anteil; const f = (deckung.fehlend || []).filter((x) => x && x.datum); const luecken = [...new Set(f.map((x) => `${anzeigeTag(x.datum)} ${txt(x.text)}`.trim()))];
  return { zeilen: [...zeilen, ["Schichten mit Nachweis", a ? `${a.gedeckt} von ${a.anwendbar}` : "nicht geprüft"], ...(luecken.length ? [["Es fehlt", kurz(luecken)]] : [])],
    offen: [...(daneben.length ? [`Zum selben Projekt gehört auch: ${kurz(daneben)}. Das ist nicht im Paket.`] : []), ...(fehlendeQuellen && fehlendeQuellen.length ? [`Nicht alles ist gelesen (${fehlendeQuellen.length} ${fehlendeQuellen.length === 1 ? "Quelle" : "Quellen"}). Das Paket sagt das dazu.`] : []), ...(a && a.gedeckt < a.anwendbar ? ["Das Paket wird trotzdem erstellt und nennt, was fehlt."] : []), "Du bekommst zwei Dateien auf dein Gerät. An den Kunden geht nichts. Zurückzunehmen gibt es danach nichts: die Dateien löschst du selbst."],
    schritt: { porte: NACHWEIS_TUER.PAKET, args: { ziele: kaesten.map((k) => ({ art: "kasten", id: k.key, bezeichnung: txt(k.title) || b.name })), zeitraum: { von: ab, bis }, profil: o.kontext.drole }, text: "Das Nachweis-Paket erstellen und herunterladen" } };
}

// ---- 2. un scan reçu, pas encore rangé ----------------------------------------------------------------------------
const scanName = (d) => txt(d.rueckgabe && d.rueckgabe.name) || txt(d.lnNummer) || "Scan ohne Namen"; const scanVon = (d) => txt((d.eingang && d.eingang.am) || (d.rueckgabe && d.rueckgabe.am) || d.erstelltAm).slice(0, 10);
const NUMMER = /(?:^|[\s,])(?:nummer|nr\.?)\s*(\d{1,2})\b/iu;   // la même Baustelle deux fois dans une semaine : le numéro de la liste montrée
const einsatzZeile = (k) => { const v = k.von ? anzeigeTag(isoDay(k.von)) : "", b = k.bis ? anzeigeTag(isoDay(k.bis)) : ""; return [txt(k.title), v && b && v !== b ? `${v} bis ${b}` : v, (k.anrs || []).length ? `A-Nummer ${k.anrs.join(", ")}` : "", txt(k.addr)].filter(Boolean).join(", "); };
const scanZeile = (d) => [scanName(d), scanVon(d) ? `vom ${anzeigeTag(scanVon(d))}` : ""].filter(Boolean).join(", ");
async function scanLesen(o) {
  const weeks = await planWochen(o); if (!weeks) return { halt: PLAN_FEHLT }; const alle = await o.lesen.pjDokumente(); if (!alle) return { halt: "Die Scans sind nicht gelesen. Es wird nichts zugeordnet." };
  const { istLeistungsnachweisVorlage } = await import("../../../lib/lnwVordruck.js"); const offen = alle.filter((d) => d && istLeistungsnachweisVorlage(d.vorlage) && d.zustand !== "archiviert" && (d.rueckgabe || d.eingang) && (!d.baustelle || !d.zeitraum)).sort((x, y) => scanVon(y).localeCompare(scanVon(x)));
  if (!offen.length) return { halt: "Es liegt kein Scan ohne Baustelle da. Neue Scans lädst du bei den Leistungsnachweisen hoch." };
  const bsp = `Zum Beispiel: Ordne den Scan ${scanName(offen[0])} der Baustelle Hanau zu, KW 52`; const genannt = offen.filter((d) => [scanName(d), scanName(d).replace(/\.[a-z\d]{2,4}$/iu, "")].some((n) => enthaelt(o.satz, n))); const wahl = genannt.length ? genannt : offen.length === 1 && !/\.(?:pdf|jpe?g|png|heic|tiff?)\b/iu.test(o.satz) ? offen : [];
  if (wahl.length !== 1) return { halt: `${wahl.length > 1 ? "Mehrere Scans heißen so. Diesen ordnest du bei den Leistungsnachweisen zu." : `Welcher Scan? ${bsp}`}`, zeilen: [["Noch ohne Baustelle", kurz((wahl.length ? wahl : offen).map(scanZeile))]] };
  const d = wahl[0]; const ohneName = [scanName(d), scanName(d).replace(/\.[a-z\d]{2,4}$/iu, "")].reduce((s, n) => s.split(n).join(" "), o.satz); const zeilen = [["Scan", scanZeile(d)]]; const b = await eineBaustelle(ohneName, weeks, bsp); if (b.halt) return { halt: b.halt, zeilen: [...zeilen, ...b.zeilen] };
  const gesagt = zeitDit(ohneName, o.jetzt); if (gesagt && gesagt.falsch) return { halt: `${ZEIT_FALSCH} ${bsp}`, zeilen }; const zeit = gesagt || (d.zeitraum ? { ab: txt(d.zeitraum.von).slice(0, 10), bis: txt(d.zeitraum.bis).slice(0, 10) } : null); const { ab: ab0, bis: bis0, kaesten: imBund, bund } = await bundVon(weeks, b.gruppe, zeit);
  const genannteK = imBund.filter((k) => enthaelt(ohneName, k.title) || (k.anrs || []).some((n) => txt(n) && enthaelt(ohneName, txt(n)))), alleK = genannteK.length ? genannteK : imBund;   // l'Akte réunit parfois deux Baustellen (même Projekt-Nr) : celle que la phrase nomme passe devant
  const nr = NUMMER.exec(o.satz), eineWoche = new Set(alleK.map((k) => k.weekTag)).size === 1; const kaesten = nr && eineWoche && alleK[Number(nr[1]) - 1] ? [alleK[Number(nr[1]) - 1]] : alleK; const nurEr = !zeit && kaesten.length === 1 && imBund.length > 1 && kaesten[0].von && kaesten[0].bis ? kaesten[0] : null, ab = nurEr ? isoDay(nurEr.von) : ab0, bis = nurEr ? isoDay(nurEr.bis) : bis0; const gemeint = (genannteK.length && txt(genannteK[0].title)) || b.name, ziel = [...zeilen, ["Baustelle", gemeint], ...(b.kunde ? [["Kunde", b.kunde]] : [])];
  if (!kaesten.length) return { halt: "In diesem Zeitraum steht diese Baustelle nicht im Plan.", zeilen: [...ziel, zeitZeile(ab, bis)] }; if (kaesten.length > 1 && eineWoche) return { halt: "In dieser Woche steht die Baustelle mehrmals im Plan. Welche Nummer? Zum Beispiel: Nummer 1", zeilen: [...ziel, ...kaesten.map((k, i) => [`Nummer ${i + 1}`, einsatzZeile(k)])] };
  if (kaesten.length > 1) return { halt: "Diese Baustelle läuft in mehreren Wochen. Welche Woche? Zum Beispiel: KW 52", zeilen: [...ziel, zeitZeile(ab, bis)] };
  if (alleK.length > 1) ziel.push(["Einsatz", einsatzZeile(kaesten[0])]);
  const arbeit = bund.zeitraum && !gesagt && !d.zeitraum ? { von: ab, bis } : null; const zeitraum = gesagt ? { von: gesagt.ab, bis: gesagt.bis } : arbeit; const war = { baustelle: d.baustelle || null, kunde: d.kunde || null, zeitraum: !!d.zeitraum }; const zurueck = war.baustelle !== kaesten[0].key;
  return { zeilen: [...ziel, zeitZeile(ab, bis)], offen: ["Der Scan wird nur zugeordnet. Geprüft und angenommen ist er damit nicht.", zurueck ? `Nimmst du es zurück, ist die Zuordnung wieder weg.${zeitraum ? " Der Zeitraum bleibt eingetragen." : ""}` : "Zurücknehmen geht hier nicht: ein eingetragener Zeitraum lässt sich nur ändern, nicht leeren."],
    schritt: { porte: NACHWEIS_TUER.SCAN, args: { id: d.id, baustelle: kaesten[0].key, zeitraum, kunde: b.kunde || null, revision: d.geaendertAm || d.erstelltAm || null, war, zurueck }, text: `Den Scan der Baustelle ${gemeint} zuordnen` } };
}

// ---- 3. le livre d'une Abteilung pour un mois -----------------------------------------------------------------------
const AUCH = { ln: ["Leistungsnachweise", "LN"], material: ["Material", "Lager"], lohn: ["Lohn"], qualitaet: ["Qualität", "QM"], projekte: ["Projekte"], bestaetigung: ["Bestätigung"], einsatzleitung: ["Einsatzleiter"], unternehmen: ["Firma"], mitarbeiter: ["Mitarbeiter"] };
async function dokuLesen(o) {
  const { ABTEILUNGEN, abteilungenFuer, dokuFehler } = await import("../../dokumentation/logic.js"); const ich = o.kontext.drole; const rechte = o.kontext.schreibRechte || null; const meine = abteilungenFuer(ich, rechte); const monat = monatDit(o.satz, o.jetzt); const bsp = `Zum Beispiel: Erstell die Dokumentation ${meine[0] ? meine[0].label : "Fuhrpark"} für November 2026`;
  const genannt = ABTEILUNGEN.filter((a) => [a.label, ...(AUCH[a.id] || [])].some((w) => enthaelt(o.satz, w))); const l = genannt.length > 1 ? genannt.filter((a) => enthaelt(o.satz, a.label)) : genannt; const a = l.length === 1 ? l[0] : !genannt.length && meine.length === 1 ? meine[0] : null;
  const zeilen = [["Abteilung", a ? a.label : "fehlt"], ["Monat", monat ? monatWort(monat) : "fehlt"]]; if (!a || !monat) return { halt: `Wily braucht die Abteilung und den Monat. ${bsp}`, zeilen: [...zeilen, ...(a ? [] : [["Du kannst wählen", kurz(meine.map((x) => x.label), 20)]])] };
  const fehler = dokuFehler(ich, a.id, rechte); if (fehler) return { halt: `${fehler}.`, zeilen }; if (a.id === "mitarbeiter") return { halt: "Diese Dokumentation gilt für eine einzelne Person. Bitte unter „Dokumentation“ die Person wählen.", zeilen };
  const heute = berlinTag(o.jetzt); if (`${monat}-01` > heute) return { halt: "Dieser Monat hat noch nicht begonnen.", zeilen };
  return { zeilen, offen: [...(monatEnde(monat) >= heute ? ["Der Monat läuft noch. Die Dokumentation zeigt den Stand von jetzt."] : []), "Sie wird abgelegt und bekommt eine Nummer. Verschickt wird sie nicht.", "Zurücknehmen geht danach nicht: eine abgelegte Dokumentation bleibt. Du kannst jederzeit eine neue Fassung erstellen."],
    schritt: { porte: NACHWEIS_TUER.DOKU, args: { abteilungId: a.id, monat, profil: ich, schreibRechte: rechte }, text: `Die Dokumentation ${a.label} für ${monatWort(monat)} erstellen und ablegen` } };
}

const MACH = "^(?:bitte\\s+)?(?:erstell|bereite|mach|bau|stell|gib)\\S*\\s+";
export const NACHWEIS_GESTEN = Object.freeze([
  { id: "nachweispaket", titel: "Nachweis-Paket erstellen", auftrag: "aufgabe-zuweisen", ansichten: ["datencenter"], recht: null, re: new RegExp(`${MACH}.*(?:\\bnachweis-?\\s?pakete?s?\\b|\\bpaket\\s+(?:der|mit\\s+den)\\s+nachweisen\\b)`, "iu"), lesen: paketLesen },
  { id: "scanzu", titel: "Scan zuordnen", auftrag: "aufgabe-zuweisen", ansichten: ["postfach", "ln", "datencenter"], recht: ["dateien"], re: /^(?:bitte\s+)?(?:ordne|leg|pack|schieb|häng)\S*\s+.*\bscans?\b/iu, lesen: scanLesen },
  { id: "dokumonat", titel: "Dokumentation erstellen", auftrag: "aufgabe-zuweisen", ansichten: ["dokumentation"], recht: ["dokumentation"], re: new RegExp(`${MACH}.*\\bdokumentation\\b`, "iu"), lesen: dokuLesen },
]);
export const NACHWEIS_LESEN = Object.freeze({ pjDeckung: async (a) => (await import("../../datencenter/nachweisPaketVorbereiten.js")).kastenDeckungLesen(a) });

const ablage = async () => (await import("../../../lib/dokument/ablage.js")).dokumentAblage; const refusSatz = (r) => txt(r.refus.text || r.refus.grund) || "Das wurde nicht angenommen.";
/** Les semaines des Kästen visés, relues au oui : le plan entier ne voyage pas dans l'ordre. */
async function wochenDer(ziele) {
  const { wochenLesen } = await import("../../../data/repositories/planung.js"); const tags = [...new Set(ziele.map((z) => txt(z.id).split("|")[0]))]; const l = await wochenLesen(tags, { basis: false }); return Array.isArray(l) && l.filter(Boolean).length === tags.length ? l : null;
}
export function nachweisTueren() {
  return {
    [NACHWEIS_TUER.PAKET]: async ({ ziele = [], zeitraum, profil, von: wer } = {}) => {
      const [{ nachweisPaketVorbereiten }, geraet, { sGet }, weeks] = await Promise.all([import("../../datencenter/nachweisPaketVorbereiten.js"), import("../../../lib/dokument/geraet.js"), import("../../../lib/storage.js"), wochenDer(ziele)]); if (!weeks) return nein("nicht_gelesen", PLAN_FEHLT);
      const { manifest: m } = await nachweisPaketVorbereiten({ ziel: ziele[0], ziele, zeitraum, weeks, von: wer, drole: profil, einstellungen: await sGet("app:stammdaten", null) }); await geraet.nachweisPaketHerunterladen(m); let pdf = true; try { await geraet.nachweisPaketPdfHerunterladen(m, { erstelltVon: m.erstelltVon || null }); } catch { pdf = false; }
      return { ok: true, anzahl: m.anzahl, hinweis: `${m.anzahl} ${m.anzahl === 1 ? "Dokument" : "Dokumente"} im Paket, ${m.vollstaendig ? "nichts fehlt" : `${m.luecken.length} ${m.luecken.length === 1 ? "Punkt ist" : "Punkte sind"} offen`}.${pdf ? "" : " Die PDF-Datei ließ sich nicht erstellen, die Prüfdatei ist da."}` };
    },
    [NACHWEIS_TUER.SCAN]: async ({ id, baustelle, zeitraum, kunde, revision, von: wer } = {}) => {
      const r = await (await ablage()).zuordnen(id, { baustelle, zeitraum, kunde, revision, von: wer, grund: "Zuordnung über Wily", schirm: "josan" }); if (r.refus) return nein(r.refus.code, r.refus.code === "revision_kollision" ? "Dieser Scan wurde inzwischen geändert. Bitte noch einmal fragen." : refusSatz(r)); return { ok: true, id, stand: r.dokument.geaendertAm || null, neu: !r.unveraendert };
    },
    scanZuordnungWeg: async ({ id, war, zurueck, ergebnis, von: wer } = {}) => {
      if (!zurueck || !ergebnis || !ergebnis.neu) return nein("nicht_moeglich", "Hier lässt sich nichts zurücknehmen: es kam nur der Zeitraum dazu."); const r = await (await ablage()).zuordnen(id, { baustelle: (war && war.baustelle) || "", kunde: (war && war.kunde) || "", revision: ergebnis.stand, von: wer, grund: RUECKNAHME, schirm: "josan" });
      return r.refus ? nein(r.refus.code, r.refus.code === "revision_kollision" ? "An diesem Scan wurde inzwischen gearbeitet. Es wird nichts geändert." : refusSatz(r)) : { ok: true };
    },
    [NACHWEIS_TUER.DOKU]: async ({ abteilungId, monat, profil, schreibRechte, von: wer } = {}) => {
      const { dokumentationRepository } = await import("../../dokumentation/repository.js"); let r; try { r = await dokumentationRepository.erstellen({ abteilungId, art: "monat", datum: `${monat}-01`, drole: profil, akteur: wer, schreibRechte }); } catch (e) { if (/^Nicht gelesen/u.test(txt(e && e.message))) return nein("nicht_gelesen", "Nicht alle Daten sind gelesen. Es wurde keine Dokumentation erstellt."); throw e; }
      if (r.archivFehler || !r.archiv) return nein("nicht_abgelegt", `Die Dokumentation ist nicht abgelegt. ${txt(r.archivFehler)}`.trim()); return { ok: true, nummer: r.archiv.nummer, hinweis: r.archivNeu === false ? `Diese Dokumentation gab es schon: ${r.archiv.nummer}. Es kam keine zweite dazu.` : `Sie hat die Nummer ${r.archiv.nummer}, Fassung ${r.archiv.version}.${r.archiv.dateiFehler ? " Die PDF-Datei ließ sich nicht ablegen." : ""}` };
    },
  };
}
