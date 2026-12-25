// JOSAN HANDELN 12 (24.12.2026) — AUDIT-PROBE, LEKTION, MELDUNG AN DEN AUFTRAGGEBER, MONATSBERICHT. La probe est celle de l'Akte (lib/audit/probe.js), la Lektion celle du Erfahrungsgedächtnis ; la Meldung reste un brouillon chez soi.
import { txt, klein, rufNeu, nein, RUECKNAHME, sdVon, maVon, tagLesen, TAGWORT } from "../handelnBueroHilfe.js";
import { anzeigeTag, berlinTag, isoDay } from "../../../lib/dates.js"; import { siehtNurEigenes } from "./werMacht.js";
import { DROLE_LABEL } from "../../../lib/roles.js"; import { hatRecht } from "../../../lib/rechte.js"; import { STUFE } from "../../../lib/assistent/auftraege.js";
import { kurz, teilen, ohneEnde, enthaelt, planWochen, PLAN_FEHLT, zeitDit, eineBaustelle, bundVon, zeitZeile, monatDit, monatWort, monatEnde, lies, vermerkAnlegen, vermerkWeg } from "./projektHilfe.js";

export const QM_TUER = Object.freeze({ PROBE: "auditProbeFesthalten", LEHRE: "lehreFesthalten", MELDUNG: "meldungEntwerfen", MONAT: "monatsberichtSenden", BOGEN: "kontrollbogenOeffnen" });
const ZEIT_FALSCH = "Diesen Zeitraum versteht Wily nicht."; const alsText = (zeilen) => zeilen.map(([a, b]) => `${a}: ${b}`).join("\n");

// ---- 1. l'Audit-Probe : les six points de l'Akte, avec les mêmes sources (AkteAnsicht.jsx, `probeQuellen`) ----------
async function probeQuellen({ bund, ab, bis, weeks, sd, dokumente, akteNr, gelesen, namen }) {
  const [{ feststellungenFuerProbe, einweisungenFuerProbe, qualifikationenFuerProbe, verlaufFuerProbe }, { zusatzNormalisieren }, { KONTROLLE_VORLAGE_ID }, { nkFuerBaustellen }, { maByName }] = await Promise.all([import("../../../lib/audit/quellen.js"), import("../../../lib/woche.js"), import("../../../lib/kontrolle.js"), import("../../../lib/audit/nichtkonformitaeten.js"), import("../../../lib/lohn.js")]);
  const q = {}; const zeitraum = { von: ab, bis }; const tage = bund.ln && Array.isArray(bund.ln.tage) ? bund.ln.tage.filter((t) => t && !t.storniert) : null; const sidVon = (t) => `${t.weekTag}|${t.bi}|${t.d}`;
  if (tage) {
    const rang = tage.map((t) => ({ sid: sidVon(t), weekTag: t.weekTag, bi: t.bi, d: t.d, tag: t.dd ? isoDay(t.dd) : null })); q.schichten = gelesen.durch == null ? rang.map((t) => ({ sid: t.sid, tag: t.tag })) : feststellungenFuerProbe({ einsaetze: Array.isArray(bund.einsaetze) ? bund.einsaetze : null, durchfuehrung: gelesen.durch, tage: rang });
    const einw = einweisungenFuerProbe({ tage: rang.map((t) => { const w = weeks.find((x) => x && x.tag === t.weekTag); const D = (((w && w.blocks) || [])[t.bi] || {}).days; const jour = Array.isArray(D) ? D[t.d] : null; const z = jour ? zusatzNormalisieren(jour.z) : null; return { sid: t.sid, einweisungStatus: z && z.einweisung ? z.einweisung.status : undefined }; }) }); if (einw) q.einweisungen = einw;
    q.lnDeckung = tage.map((t) => ({ sid: sidVon(t), lnId: t.lnDatei || sidVon(t), status: t.lnStatus === "akzeptiert" ? "akzeptiert" : "offen" }));
  }
  const kaesten = new Set((bund.kaesten || []).map((k) => k.key)); if (dokumente) q.kontrollen = dokumente.filter((d) => d && d.vorlage === KONTROLLE_VORLAGE_ID && ((akteNr && d.akte === akteNr) || kaesten.has(d.baustelle))).map((d) => ({ id: d.id }));
  if (gelesen.qualis) { const l = qualifikationenFuerProbe({ team: Array.isArray(bund.team) ? bund.team.map((p) => (p && !p.maId ? { ...p, maId: txt((maByName(sd || {}, p.name) || {}).id) } : p)) : null, qualis: gelesen.qualis, zeitraum }); if (l) q.qualifikationen = l; }
  if (gelesen.nk) q.nichtkonformitaeten = nkFuerBaustellen(gelesen.nk, { namen, akte: akteNr, zeitraum });
  if (gelesen.verlauf) q.verlauf = verlaufFuerProbe({ eintraege: gelesen.verlauf, refs: [akteNr, ...kaesten, ...(q.schichten || []).map((x) => x.sid)].filter(Boolean), zeitraum });
  return q;
}
async function probeLesen(o) {
  const bsp = "Zum Beispiel: Starte die Audit-Probe für Hanau, KW 52"; const { radarRecht, radarAn } = await import("../../smart/radarRepository.js"); if (!radarRecht(o.kontext.drole)) return { halt: "Das gehört nicht zu deinem Bereich." };
  const weeks = await planWochen(o); if (!weeks) return { halt: PLAN_FEHLT }; const b = await eineBaustelle(o.satz, weeks, bsp); if (b.halt) return b; const zeit = zeitDit(o.satz, o.jetzt); if (zeit && zeit.falsch) return { halt: `${ZEIT_FALSCH} ${bsp}`, zeilen: [["Baustelle", b.name]] };
  const { bund, ab, bis, kaesten } = await bundVon(weeks, b.gruppe, zeit); const zeilen = [["Baustelle", b.name], ...(b.kunde ? [["Kunde", b.kunde]] : []), zeitZeile(ab, bis)]; if (!kaesten.length || !ab) return { halt: "In diesem Zeitraum steht diese Baustelle nicht im Plan.", zeilen };
  const [akten, projekte, dokumente, gelesen, { checklisteAbgleich }, { auditProbe }] = await Promise.all([o.lesen.pjAkten(), o.lesen.pjProjekte(), o.lesen.pjDokumente(), o.lesen.pjProbe(bund, { ab, bis }), import("../../../lib/checkliste.js"), import("../../../lib/audit/probe.js")]);
  if (!akten) return { halt: "Die Akten sind nicht gelesen. Es wird keine Audit-Probe gemacht.", zeilen }; const akte = checklisteAbgleich(akten, b.gruppe, projekte).akte; const nr = akte ? akte.nummer : ""; const namen = [...new Set([...(bund.namen || []), b.name].map((n) => txt(n && n.name ? n.name : n)).filter(Boolean))];
  const ziel = { art: "akte", id: nr || kaesten[0].key, bezeichnung: b.name }; const probe = auditProbe({ ziel, zeitraum: { von: ab, bis }, quellen: await probeQuellen({ bund, ab, bis, weeks, sd: sdVon(o.welt), dokumente, akteNr: nr, gelesen, namen }) });
  const punkte = probe.zeilen.map((z) => [z.bezeichnung, `${z.gedeckt === true ? "in Ordnung" : z.gedeckt === false ? "offen" : "nicht geprüft"}${txt(z.ergebnis) ? `: ${txt(z.ergebnis)}` : ""}`]); const g = probe.bilanz; const summe = `${g.gedeckt} von ${g.gesamt} Punkten in Ordnung, ${g.offen} offen, ${g.nichtBewertet} nicht geprüft`; const alles = [...zeilen, ...(nr ? [["Akte", nr]] : []), ["Ergebnis", summe], ...punkte];
  return { zeilen: alles, offen: ["Das Ergebnis steht danach bei deinen Aufgaben. An der Baustelle ändert sich nichts.", ...(radarAn() ? ["Der Stand geht auch in deine Übersicht. Dort bleibt er, bis die nächste Audit-Probe läuft, auch wenn du es zurücknimmst."] : [])],
    schritt: { porte: QM_TUER.PROBE, args: { titel: `Audit-Probe ${b.name}: ${summe}`, beschreibung: alsText(alles), bis: null, baustelle: b.name, ziel, punkte: probe.zeilen.map((z) => ({ punkt: z.punkt, gedeckt: z.gedeckt })), profil: o.kontext.drole, ruf: rufNeu() }, text: "Das Ergebnis der Audit-Probe festhalten" } };
}

// ---- 2. une leçon : jamais sans portée ni source, jamais sur une personne -------------------------------------------
const BEREICH = { ln: "Leistungsnachweise", unterkunft: "Unterkunft", material: "Material" };
async function lehreLesen(o) {
  const bsp = "Zum Beispiel: Schreib eine Lektion zum Material für Hanau: Helme zwei Tage vorher bestellen"; const { kopf, text: roh } = teilen(o.satz); const text = ohneEnde(roh); const weeks = await planWochen(o); if (!weeks) return { halt: PLAN_FEHLT }; const b = await eineBaustelle(kopf, weeks, bsp); if (b.halt) return b;
  const gesagt = /\bmaterial/iu.test(kopf) ? "material" : /\b(?:unterkunft|unterkünfte|hotel)/iu.test(kopf) ? "unterkunft" : /\b(?:leistungsnachweis|lns?\b)/iu.test(kopf) ? "ln" : null; const zeilen = [["Baustelle", b.name], ["Gilt für den Kunden", b.kunde || "fehlt"], ["Lektion", text || "fehlt"]];
  if (!text) return { halt: `Was soll man beim nächsten Mal wissen? ${bsp}`, zeilen }; if (!b.kunde) return { halt: "Im Plan steht zu dieser Baustelle kein Kunde. Eine Lektion gilt immer für einen Kunden.", zeilen }; const wer = maVon(o.welt).map((m) => txt(m && m.name)).find((n) => n && enthaelt(text, n)); if (wer) return { halt: "Eine Lektion handelt nie von einer Person. Bitte ohne den Namen schreiben.", zeilen };
  const quellen = await o.lesen.pjErfahrung(); if (!quellen || !quellen.verlauf || !quellen.lehren) return { halt: "Die bisherigen Erfahrungen sind nicht gelesen. Es wird nichts geschrieben.", zeilen }; const [{ erfahrungFuer }, { quelleAusAuswahl }, { lehrePruefen, gleicheGeltung }] = await Promise.all([import("../../../lib/erfahrung/lesen.js"), import("../../erfahrung/festhalten.js"), import("../../../lib/erfahrung/lehren.js")]);
  const funde = (gesagt ? [gesagt] : Object.keys(BEREICH)).map((bereich) => ({ bereich, l: (erfahrungFuer({ quellen, bereich, kontext: { kunde: b.kunde, baustelle: b.name }, weeks, stammdaten: sdVon(o.welt) }) || {}).quellenKandidaten })).filter((x) => Array.isArray(x.l) && x.l.length);
  if (!funde.length && !["qm", "chefin", "master"].includes(o.kontext.drole)) return { halt: "Dein Profil sieht hier nur die eigenen Einträge.", zeilen, weiter: siehtNurEigenes("qm", o) };
  if (!funde.length) return { halt: `Eine Lektion braucht einen Vorfall, auf den sie sich stützt. ${gesagt ? `Bei ${BEREICH[gesagt]}` : "Zu dieser Baustelle"} ist noch keiner erfasst.`, zeilen }; if (funde.length > 1) return { halt: `Wozu gehört die Lektion: ${funde.map((x) => BEREICH[x.bereich]).join(" oder ")}? ${bsp}`, zeilen };
  const { bereich, l } = funde[0]; const quelle = quelleAusAuswahl(l, {}); const geltung = { kunde: b.kunde }; const f = lehrePruefen({ text, bereich, geltung, quelle }); const alle = [...zeilen, ["Bereich", BEREICH[bereich]], ["Stützt sich auf", kurz(l.map((x) => [x.am ? anzeigeTag(berlinTag(new Date(x.am))) : "", txt(x.text)].filter(Boolean).join(": ") || "Vorfall"), 3)]]; if (f) return { halt: txt(f.refus.text), zeilen: alle };
  if (quellen.lehren.some((x) => x && x.bereich === bereich && klein(x.text) === klein(text) && gleicheGeltung((x.geltung || {}).kunde, b.kunde))) return { halt: "Diese Lektion gibt es schon.", zeilen: alle };
  return { zeilen: alle, offen: ["Sie erscheint wieder, wenn jemand etwas für diesen Kunden vorbereitet. Nimmst du sie zurück, wird sie geschlossen, nicht gelöscht."], schritt: { porte: QM_TUER.LEHRE, args: { text, bereich, geltung, quelle, profil: o.kontext.drole }, text: "Die Lektion festhalten" } };
}

// ---- 3. la Meldung à l'Auftraggeber : un brouillon chez soi, rien ne part ---------------------------------------------
async function meldungLesen(o) {
  const bsp = "Zum Beispiel: Bereite die Meldung an den Auftraggeber für Hanau vor: Das Gerüst fehlte, die Schicht stand 3 Stunden"; const { kopf, text } = teilen(o.satz); const weeks = await planWochen(o); if (!weeks) return { halt: PLAN_FEHLT }; const b = await eineBaustelle(kopf, weeks, bsp); if (b.halt) return b;
  const zeilen = [["Baustelle", b.name], ["Auftraggeber", b.kunde || "nicht im Plan"]]; const nk = await o.lesen.pjAbweichungen(); if (!nk) return { halt: "Die Abweichungen sind nicht gelesen. Es wird nichts vorbereitet.", zeilen }; const { nkSichtbarFuer, nkFuerBaustellen } = await import("../../../lib/audit/nichtkonformitaeten.js"); const { bund } = await bundVon(weeks, b.gruppe, null);
  const namen = [...new Set([...(b.gruppe.namen || []), b.name].map(txt).filter(Boolean))]; const auf = nkFuerBaustellen(nkSichtbarFuer(nk, { drole: o.kontext.drole, person: o.kontext.person, schreibRechte: o.kontext.schreibRechte || null }), { namen }); const da = nk.filter((n) => n && !n.abschluss && auf.some((x) => x.id === n.id)).map((n) => `${txt(n.titel)}${n.erfasstAm ? `, erfasst am ${anzeigeTag(berlinTag(new Date(n.erfasstAm)))}` : ""}${n.bewertung && n.bewertung.wesentlich === true ? ", wesentlich" : ""}`);
  if (!text && !da.length) return { halt: `Was soll in der Meldung stehen? Offene Abweichungen gibt es zu dieser Baustelle nicht. ${bsp}`, zeilen }; const nr = (bund.anrs || []).map(txt).filter(Boolean).join(", "); const inhalt = [...zeilen, ...(nr ? [["A-Nummer", nr]] : []), ...(text ? [["Meldung", text]] : []), ...(da.length ? [["Offene Abweichungen", kurz(da, 8)]] : [])];
  return { zeilen: inhalt, offen: ["Der Entwurf steht danach bei deinen Aufgaben. Es geht nichts an den Auftraggeber: das Senden bleibt bei dir."], schritt: { porte: QM_TUER.MELDUNG, args: { titel: `Meldung an ${b.kunde || "den Auftraggeber"}: ${b.name}`, beschreibung: `Entwurf, noch nicht gesendet\n${alsText(inhalt)}`, bis: null, baustelle: b.name, profil: o.kontext.drole, ruf: rufNeu() }, text: "Den Entwurf der Meldung bei deinen Aufgaben ablegen" } };
}

// ---- 4. le rapport du mois : il monte comme les autres rapports -------------------------------------------------------
async function monatsberichtLesen(o) {
  const { kopf, text } = teilen(o.satz); const ich = o.kontext.drole; const heute = berlinTag(o.jetzt); const monat = monatDit(kopf, o.jetzt) || heute.slice(0, 7); if (`${monat}-01` > heute) return { halt: "Dieser Monat hat noch nicht begonnen." };
  const s = await o.lesen.koordination(ich); if (!s || !Array.isArray(s.todos)) return { halt: "Die Aufgaben und Berichte sind nicht gelesen. Es wird nichts gesendet." }; const [{ istEndzustand, berichtFehler }] = await Promise.all([import("../../koordination/logic.js")]); const tag = (v) => (v ? berlinTag(new Date(v)) : "");
  const meine = s.todos.filter((t) => t && t.besitzerRolle === ich); const fertig = meine.filter((t) => tag(t.erledigtAm).slice(0, 7) === monat); const offen = meine.filter((t) => !istEndzustand(t) && t.status !== "erledigt"); const spaet = offen.filter((t) => t.deadline && tag(t.deadline) < heute); const zahl = (l) => `${l.length}${l.length ? ` (${kurz(l.map((t) => txt(t.titel)), 8)})` : ""}`;
  const punkte = text ? [["Text", text]] : [["Erledigt", zahl(fertig)], ["Heute offen", zahl(offen)], ["Davon überfällig", zahl(spaet)]]; const titel = `Monatsbericht ${monatWort(monat)}`; const ende = monatEnde(monat); const datum = ende < heute ? ende : heute; const zeilen = [["Bericht", titel], ["Von", DROLE_LABEL[ich] || ich], ["Geht an", "Geschäftsführung"], ...punkte];
  const f = berichtFehler({ abteilung: ich, titel, periode: "woche", datum }); if (f) return { halt: f, zeilen }; const da = (s.berichte || []).filter((b) => b && b.abteilung === ich && !b.archiviert && txt(b.titel) === titel);
  return { zeilen, offen: [...(ende >= heute ? ["Der Monat läuft noch. Der Bericht zeigt den Stand von heute."] : []), ...(da.length ? ["Für diesen Monat gibt es schon einen Bericht von dir. Dieser kommt dazu."] : []), "In der Liste der Berichte steht er bei den Wochenberichten: eine eigene Ablage für Monate gibt es dort nicht."],
    schritt: { porte: QM_TUER.MONAT, args: { abteilung: ich, titel, text: text || alsText(punkte), datum, profil: ich, ruf: rufNeu() }, text: "Den Monatsbericht senden" } };
}

// ---- 5. le Kontrollbogen (Z0, droit 4 du Chef) : Wily ouvre « Kontrolle vorbereiten » sur la bonne Schicht ; le Bogen, ses choix et l'écriture restent à cet écran ----
async function bogenLesen(o) {
  const bsp = "Zum Beispiel: Erstell den Kontrollbogen für Hanau am Freitag"; const weeks = await planWochen(o); if (!weeks) return { halt: PLAN_FEHLT }; const b = await eineBaustelle(o.satz, weeks, bsp); if (b.halt) return b;
  const w = new RegExp(`(?:^|\\s)(${TAGWORT})(?=$|[\\s,.!?])`, "iu").exec(o.satz), einTag = w ? tagLesen(w[1], o.jetzt) : null, zeit = einTag ? { ab: einTag, bis: einTag } : zeitDit(o.satz, o.jetzt); if (zeit && zeit.falsch) return { halt: `${ZEIT_FALSCH} ${bsp}`, zeilen: [["Baustelle", b.name]] }; const { bund } = await bundVon(weeks, b.gruppe, zeit), heute = berlinTag(o.jetzt);
  // Un dossier peut tenir plusieurs Baustellen (même projet) : seulement les jours dont le titre ou l'A-Nummer est dans la phrase, jamais ceux de la voisine
  const blockVon = (t) => ((weeks.find((x) => x && x.tag === t.weekTag) || {}).blocks || [])[t.bi] || {}, ort = (t) => txt((blockVon(t).titles || [])[t.d]), nr = (t) => txt(((blockVon(t).days || [])[t.d] || {}).anr);
  const tage = ((bund.ln && bund.ln.tage) || []).filter((t) => t && !t.storniert && t.dd && ((ort(t) && enthaelt(o.satz, ort(t))) || (nr(t) && enthaelt(o.satz, nr(t))))).map((t) => ({ iso: isoDay(t.dd), kasten: `${t.weekTag}|${t.bi}`, tag: Number(t.d), name: ort(t) || b.name })).sort((x, y) => x.iso.localeCompare(y.iso)), t = tage.find((x) => x.iso >= heute) || tage[tage.length - 1];   // wie die Qualität : heute, sonst die nächste, sonst die letzte Schicht
  if (!t) return { halt: "In diesem Zeitraum steht diese Baustelle nicht im Plan.", zeilen: [["Baustelle", b.name]] };
  return { zeilen: [["Baustelle", t.name], ["Schicht", anzeigeTag(t.iso)]], offen: ["Es öffnet sich „Kontrolle vorbereiten“. Der Bogen entsteht erst, wenn du ihn dort anlegst."], schritt: { porte: QM_TUER.BOGEN, args: { kasten: t.kasten, tag: t.tag, jetzt: t.iso === heute }, text: `„Kontrolle vorbereiten“ für den ${anzeigeTag(t.iso)} öffnen` } };
}
const darfBogen = (d) => { try { return hatRecht("sonder.kontrolle_vorbereiten", d); } catch { return false; } };

export const QM_GESTEN = Object.freeze([
  { id: "kontrollbogen", titel: "Kontrollbogen vorbereiten", auftrag: "oeffnen", stufe: STUFE.ZEIGEN, ansichten: null, wer: darfBogen, re: /^(?:bitte\s+)?(?:erstell|bereite|mach|leg|öffne|oeffne|schreib)\S*\s+(?:.*?\s)?(?:kontrollbogen|kontrollblatt|baustellenkontrolle)(?=[\s,.!]|$)|^(?:bitte\s+)?bereite\s+(?:die|eine)\s+kontrolle(?=[\s,.!]|$)/iu, lesen: bogenLesen },
  { id: "auditprobe", titel: "Audit-Probe", auftrag: "aufgabe-zuweisen", ansichten: ["qmcockpit", "projekte", "datencenter"], recht: ["koordination"], re: /^(?:bitte\s+)?(?:start|mach|führ|zieh|bereite|erstell)\S*\s+.*\baudit-?\s?probe\b/iu, lesen: probeLesen },
  { id: "lektion", titel: "Lektion festhalten", auftrag: "aufgabe-zuweisen", ansichten: ["ln", "unterkunft", "material"], recht: ["erfahrung"], re: /^(?:bitte\s+)?(?:schreib|erstell|halt|notier|erfass|leg)\S*\s+(?:.*?\s)?(?:lektion|lehre)(?=[\s,.:]|$)/iu, lesen: lehreLesen },
  { id: "meldungag", titel: "Meldung an den Auftraggeber", auftrag: "aufgabe-zuweisen", ansichten: ["qmcockpit", "projekte"], recht: ["koordination"], re: /^(?:bitte\s+)?(?:bereite|erstell|schreib|entwirf|mach)\S*\s+.*\bmeldung\s+(?:an|für)\s+(?:den\s+|die\s+)?(?:auftraggeber|kunden?)\S*(?=[\s,.:]|$)/iu, lesen: meldungLesen },
  { id: "monatsbericht", titel: "Monatsbericht senden", auftrag: "nachricht-senden", ansichten: ["berichte", "todos"], recht: ["koordination"], re: /^(?:bitte\s+)?(?:bereite|erstell|schreib|send|mach)\S*\s+.*\bmonatsbericht/iu, lesen: monatsberichtLesen },
]);
export const QM_LESEN = Object.freeze({
  pjErfahrung: async () => (await import("../../../lib/erfahrung/lesen.js")).erfahrungsQuellenLesen({ mitLn: true }), pjAbweichungen: () => lies("state:nichtkonformitaeten", []),
  /** Une source de la probe qui ne répond pas reste `null` : la probe dit elle-même « nicht gelesen ». */
  pjProbe: async (bund, { ab, bis }) => {
    const [{ DURCH_KEY }, { QUALIS_KEY }, { verlaufListe }] = await Promise.all([import("../../durchfuehrung/logic.js"), import("../../verwaltung/repository.js"), import("../../../lib/verlauf.js")]); const ruhig = async (f) => { try { return await f(); } catch { return null; } };
    const [durch, qualis, nk, verlauf] = await Promise.all([ruhig(() => lies(DURCH_KEY, {})), ruhig(() => lies(QUALIS_KEY, [])), ruhig(() => lies("state:nichtkonformitaeten", [])), ruhig(() => verlaufListe(null, { von: ab, bis }))]); return { durch, qualis, nk, verlauf: Array.isArray(verlauf) && !verlauf.unvollstaendig ? verlauf : null };
  },
});

export function qmTueren() {
  const lehren = async () => (await import("../../../lib/erfahrung/repository.js")).lehrenRepository; const koord = async () => (await import("../../koordination/repository.js")).koordinationRepository;
  return {
    [QM_TUER.BOGEN]: async ({ kasten, tag, jetzt } = {}) => {
      const [{ kontrolleZiel }, { phaseCOeffnen }] = await Promise.all([import("../../audit/abweichungVorlage.js"), import("../../../lib/phasec.js")]); const ziel = kontrolleZiel({ kasten, tag, jetzt }), r = ziel ? phaseCOeffnen(ziel) : { refus: {} };
      return r && r.refus ? nein(txt(r.refus.code) || "ziel", txt(r.refus.text) || "Diese Schicht gibt es im Plan nicht mehr.") : { ok: true };
    },
    [QM_TUER.PROBE]: async ({ ziel, punkte, ...a } = {}) => { const r = await vermerkAnlegen(a); const { radarAblegen } = await import("../../smart/radarRepository.js"); const stand = await radarAblegen({ ziel, zeilen: punkte }, { drole: a.profil }); return { ...r, hinweis: stand === null ? "Die Übersicht hat den neuen Stand nicht angenommen. Bei deinen Aufgaben steht er." : null }; },
    auditProbeWeg: vermerkWeg, [QM_TUER.MELDUNG]: vermerkAnlegen, meldungEntwurfWeg: vermerkWeg,
    [QM_TUER.LEHRE]: async ({ text, bereich, geltung, quelle, profil, von: wer } = {}) => { const r = await (await lehren()).lehreSchreiben({ text, bereich, geltung, quelle, von: wer, drole: profil }); if (r.refus) return nein(r.refus.code, txt(r.refus.text)); return { ok: true, id: r.lehre.id, neu: r.neu, hinweis: r.neu ? null : "Diese Lektion gab es schon. Es kam nichts dazu." }; },
    lehreWeg: async ({ profil, ergebnis, von: wer } = {}) => { if (!ergebnis || !ergebnis.neu) return nein("nichts", "Hier ist nichts zurückzunehmen: diese Lektion gab es schon vorher."); const r = await (await lehren()).lehreSchliessen({ id: ergebnis.id, grund: RUECKNAHME, von: wer, drole: profil }); return r.refus ? nein(r.refus.code, txt(r.refus.text)) : { ok: true }; },
    [QM_TUER.MONAT]: async ({ abteilung, titel, text, datum, ruf, von: wer } = {}) => { const b = await (await koord()).berichtSpeichern({ abteilung, titel, text, periode: "woche", datum, autor: wer, clientRequestId: ruf }); return { ok: true, id: b.id }; },
    monatsberichtWeg: async ({ abteilung, titel, text, profil, ergebnis } = {}) => {
      const repo = await koord(); const s = await repo.uebersicht({ drole: profil }); if (s.leseFehler) return nein("nicht_gelesen", "Die Berichte sind nicht gelesen. Es wird nichts geändert."); const b = (s.berichte || []).find((x) => x && x.id === (ergebnis || {}).id); if (!b) return nein("weg", "Diesen Bericht gibt es nicht mehr."); if (b.archiviert || txt(b.titel) !== txt(titel) || txt(b.text) !== txt(text)) return nein("geaendert", "Dieser Bericht wurde inzwischen geändert. Es wird nichts gelöscht.");
      await repo.berichtLoeschen(b.id, RUECKNAHME); try { const [{ berichtGemeldetNotifs }, { notificationsRepository }] = await Promise.all([import("../../koordination/logic.js"), import("../../notifications/repository.js")]); await notificationsRepository.zurueckziehenAlle(berichtGemeldetNotifs({ id: b.id, abteilung, periode: "woche" }).map((n) => n.id)); } catch { /* la cloche reste, le rapport est parti */ } return { ok: true };
    },
  };
}
