// ============================================================
//  DIE BAUSTELLE GANZ (A1, 23.12.2026) — une Baustelle de la semaine en une phrase, puis ce qu'il reste à faire, chaque ligne avec les
//  sept réponses de l'INFO-STANDARD (modules/gemeinsam/info). Clé baustelle:karte_1223 (AUS par défaut), fiche docs/schalter/baustelle-karte-1223.md
//
//  Rien n'est jugé ici : les manques viennent de schichtLuecken, les réponses des gens de statusMap, l'envoi de nichtGesendeteSchichten,
//  le LN et la facture de lnBaustellenboxen, le projet d'einsatzProjektLos, le prix de preisVon, le plan de sécurité de tafel().
//  Une cause = une ligne ; son nombre est celui des Schichten de sa liste. Une source pas lue se dit « nicht gelesen », jamais « fehlt ».
//  Aucun montant n'est écrit. PUR : `heute` et `uhr` sont donnés.
// ============================================================
import { clean, splitUhrzeit } from "../../lib/format.js";
import { DAYS_S, dayDate, isoDay, berlinDatum, berlinTag, berlinTagPlus } from "../../lib/dates.js";
import { tagGeplant, tagNurMitPersonen } from "../../lib/tagMarken.js";
import { istStorniert } from "../../lib/istStorniert.js";
import { LUECKE, schichtLuecken, lueckeKurz } from "../../lib/schichtVollstaendig.js";
import { baustellenAdresse } from "../../lib/baustellen-adresse.js";
import { einsatzAusKasten, einsatzProjektLos } from "../projekte/einsatzProjekt.js";
import { fnCode, preisVon } from "../projekte/logic.js";
import { lnVorhanden } from "../ln/logic.js";
import { isRegStorno, istGutschrift } from "../../lib/geld.js";
import { anrsDerZeile } from "../../lib/bugs947/wochenGeld.js";
import { schalterAn } from "../../data/backendFlag.js";

export const BAUSTELLE_KARTE_SCHALTER = "baustelle:karte_1223";
export const baustelleKarteAn = () => { try { return schalterAn(BAUSTELLE_KARTE_SCHALTER) === true; } catch { return false; } };

const TEAM = new Set([LUECKE.PERSONAL.code, LUECKE.NAME_ZUR_FUNKTION.code, LUECKE.SOLL.code]);
const DISPO = "Disposition", PROJEKT = "Projektmanagement", PROJEKTIERUNG = "Projektierung", LN = "LN-Management";
const viele = (n, eins, mehr) => `${n.toLocaleString("de-DE")} ${n === 1 ? eins : mehr}`;
const schicht = (n) => viele(n, "Schicht", "Schichten");
const reihe = (l, max = 4) => (l.length > max ? `${l.slice(0, max).join(", ")} und ${l.length - max} weitere` : l.length > 1 ? `${l.slice(0, -1).join(", ")} und ${l[l.length - 1]}` : l[0] || "");
const einmal = (l) => [...new Set(l.filter(Boolean))];

/** Les jours qui portent une Schicht : { d, iso, text, von, storniert, luecken, geaendert }. Une Schicht annulée n'attend plus rien. */
export function schichtenDerBaustelle(week, bi) {
  const b = week && week.blocks && week.blocks[bi], aus = [];
  if (!b || !Array.isArray(b.days)) return aus;
  for (let d = 0; d < 7; d += 1) {
    const D = b.days[d];
    if (!D || !(tagGeplant(D) || tagNurMitPersonen(b, d)) || istStorniert(D.status)) continue;
    const iso = isoDay(dayDate(week.monday, d)), am = D.stand && D.stand.am ? berlinTag(D.stand.am) : "";
    aus.push({ d, iso, text: `${DAYS_S[d]} ${berlinDatum(iso)}`, von: splitUhrzeit(clean(D.uhrzeit))[0] || "", ende: splitUhrzeit(clean(D.uhrzeit))[1] || "", luecken: schichtLuecken(b, d), geaendert: am });
  }
  return aus;
}

/** Où en est la Schicht : "kommt" (aussi en cours, nuit de la veille comprise), "fertig" (finie aujourd'hui), "vorbei". Sans heure de fin, le jour décide. */
export function standDerSchicht(s, heute, uhr = "") {
  const nacht = !!(s.von && s.ende && s.ende <= s.von);
  if (s.iso > heute) return "kommt";
  if (s.iso === heute) return !nacht && s.ende && uhr && s.ende <= uhr ? "fertig" : "kommt";
  return nacht && uhr && s.iso === berlinTagPlus(heute, -1) ? (uhr < s.ende ? "kommt" : "fertig") : "vorbei";
}

/** Le groupe d'une ligne d'après sa première Schicht. */
function gruppeVon(s, heute, uhr) {
  if (!s) return "spaeter";
  if (s.iso < heute || (s.iso === heute && s.von && uhr && s.von <= uhr)) return "jetzt";
  return s.iso === heute ? "heute" : s.iso <= berlinTagPlus(heute, 7) ? "woche" : "spaeter";
}

/**
 * @param {object} o
 *   week, bi, heute (JJJJ-MM-TT), uhr (HH:MM) ;
 *   einsaetze       weekEinsaetze(week) ; statusMap : id → { st } (null = pas lu) ;
 *   nichtGesendet   Map id → grund ; wocheGesendet : la semaine est-elle déjà partie une fois ; ausser(e) : ce que l'envoi écarte ;
 *   box             la boîte LN de cette Baustelle (lnBaustellenboxen), null = aucune, undefined = pas montrée à ce profil ;
 *   rechnungen      les lignes du Rechnungsausgang (state:rechnreg) ;
 *   adressen        stammdaten.baustellenAdr ;
 *   projekte        liste, null = pas lue, undefined = pas montrée à ce profil ; kataloge : idem ;
 *   sipla           rendu de tafel() pour cette semaine, null = pas lu, undefined = pas montré ; abgleich(d) → { stand, schichten }|null
 * @returns {{satz:string, punkte:Array, gut:string, ungelesen:string[]}}
 */
export function baustelleKarte({ week, bi, heute, uhr = "", einsaetze = [], statusMap = null, nichtGesendet = null, wocheGesendet = false, ausser = null, box, rechnungen = [], adressen = null, projekte, kataloge, sipla, abgleich = null }) {
  const b = week && week.blocks && week.blocks[bi], alle = schichtenDerBaustelle(week, bi);
  if (!b || !alle.length) return { satz: "In dieser Woche ist hier noch kein Tag geplant.", punkte: [], gut: "", ungelesen: [] };
  const mitStand = (x) => alle.filter((s) => standDerSchicht(s, heute, uhr) === x), kommt = mitStand("kommt"), vorbei = mitStand("vorbei"), fertig = mitStand("fertig"), kommend = new Set(kommt.map((s) => s.d));
  const punkte = [], gut = [], ungelesen = [], jeTag = new Map(alle.map((s) => [s.d, s]));
  const hier = (einsaetze || []).filter((e) => e && e.block === bi && e.name && jeTag.has(e.tag));
  const dann = hier.filter((e) => kommend.has(e.tag) && !(ausser && ausser(e)));
  const leuteAm = (tage) => einmal(hier.filter((e) => tage.includes(e.tag)).map((e) => e.name));
  const wen = (l) => { const n = leuteAm(l.map((s) => s.d)); return n.length ? `${viele(n.length, "Person", "Personen")}: ${reihe(n)}` : "Noch niemand eingeteilt"; };
  const beginn = (s) => `bis ${s.text}${s.von ? `, ${s.von} Uhr` : ""}`;
  const seit = (l) => { const t = l.map((s) => s.geaendert).filter(Boolean).sort().pop(); return t ? `letzte Änderung am ${berlinDatum(t)}` : ""; };
  // Une ligne : `l` = ses Schichten, dans l'ordre des jours ; `text(s)` = ce que dit chacune ; `feld` = où aller.
  const punkt = (id, l, p, text, feld) => punkte.push({
    id, gruppe: gruppeVon(l[0], heute, uhr), wen: wen(l), seit: seit(l), bis: beginn(l[0]), bisZeit: l[0].iso, personen: leuteAm(l.map((s) => s.d)).length,
    anzahl: l.length, einheit: l.length === 1 ? "Schicht" : "Schichten", ...p,
    eintraege: l.map((s) => ({ id: `${id}-${s.d}`, text: `${s.text}${text ? `: ${text(s)}` : ""}`, ziel: feld ? { art: "feld", d: s.d, feld: typeof feld === "function" ? feld(s) : feld } : p.tun && p.tun.ziel })),
  });

  // ── L'équipe ──
  const teamL = kommt.filter((s) => s.luecken.some((x) => TEAM.has(x.code)));
  if (teamL.length) {
    const was = (s) => s.luecken.filter((x) => TEAM.has(x.code) && !(x.code === LUECKE.PERSONAL.code && s.luecken.some((y) => y.code !== x.code && TEAM.has(y.code)))).map((x) => (x.code === LUECKE.PERSONAL.code ? "noch niemand eingeteilt" : lueckeKurz(x))).join(", ");
    punkt("team", teamL, { was: "Das Team ist nicht vollständig", warum: `${teamL[0].text}: ${was(teamL[0])}.`, folge: `${schicht(teamL.length)} ${teamL.length === 1 ? "startet" : "starten"} ohne die geplante Besetzung.`,
      tun: { text: "Person eintragen", dran: DISPO, ziel: { art: "feld", d: teamL[0].d, feld: "team" } }, woher: "Eingetragene Personen und Sollbesetzung im Wochenplan." }, was, "team");
  }

  // ── Le plan est-il parti ? ──
  if (kommt.length && dann.length && nichtGesendet) {
    const ohne = wocheGesendet ? dann.filter((e) => nichtGesendet.has(e.id)) : dann, l = kommt.filter((s) => ohne.some((e) => e.tag === s.d));
    const wer = (s) => reihe(einmal(ohne.filter((e) => e.tag === s.d).map((e) => e.name)));
    if (l.length) {
      const n = einmal(ohne.map((e) => e.name)), ohneAkte = ohne.length && ohne.every((e) => nichtGesendet.get(e.id) === "ohneAkte");
      punkt("senden", l, { was: wocheGesendet ? "Der aktuelle Plan ist nicht bei allen" : "Der Plan ist noch nicht gesendet", wen: `${viele(n.length, "Person", "Personen")}: ${reihe(n)}`, personen: n.length,
        warum: ohneAkte ? "Für diese Namen gibt es keine Personalakte, der Plan findet keinen Empfänger." : wocheGesendet ? "Neu eingeteilt oder nach dem Senden geändert." : "Diese Woche wurde noch kein Plan gesendet.",
        folge: "Die Betroffenen kennen Ort und Uhrzeit nicht oder haben einen alten Stand.",
        tun: ohneAkte ? { text: "Namen aus der Personalliste wählen", dran: DISPO, ziel: { art: "feld", d: l[0].d, feld: "team" } } : { text: "Zu „Plan senden“", dran: DISPO, ziel: { art: "senden" } }, woher: "Letzter Versand dieser Woche, verglichen mit dem Wochenplan." }, wer, "team");
    } else gut.push("der Plan ist gesendet");
  }

  // ── Les réponses des gens ──
  if (kommt.length && dann.length + hier.length) {
    if (!statusMap) ungelesen.push("Zusagen");
    else {
      const st = (e) => (statusMap.get(e.id) || {}).st, da = hier.filter((e) => kommend.has(e.tag));
      const ab = da.filter((e) => st(e) === "abgelehnt"), frei = dann.filter((e) => !["bestaetigt", "abgelehnt"].includes(st(e)) && wocheGesendet && !(nichtGesendet && nichtGesendet.has(e.id)));
      const zeile = (id, menge, p) => { const l = kommt.filter((s) => menge.some((e) => e.tag === s.d)); if (!l.length) return; const n = einmal(menge.map((e) => e.name)); punkt(id, l, { wen: `${viele(n.length, "Person", "Personen")}: ${reihe(n)}`, personen: n.length, woher: "Antworten der Mitarbeiter in der App.", ...p }, (s) => reihe(einmal(menge.filter((e) => e.tag === s.d).map((e) => e.name))), "team"); };
      const tun = (text, menge) => ({ text, dran: DISPO, ziel: { art: "feld", d: Math.min(...menge.map((e) => e.tag)), feld: "team" } });
      if (!ab.length && !teamL.length && dann.length) gut.unshift("das Team ist vollständig");
      if (ab.length) zeile("absage", ab, { was: "Abgesagt und noch eingeteilt", warum: "Die Absage ist da, der Name steht weiter im Plan.", folge: "Zum Schichtbeginn fehlt diese Person.", tun: tun("Ersatz einteilen", ab) });
      if (frei.length) zeile("zusage", frei, { was: "Zusage fehlt", warum: "Der Plan ist gesendet, eine Antwort auf den aktuellen Stand gibt es nicht.", folge: "Es ist nicht sicher, ob diese Personen kommen.", tun: tun("Zur Person gehen und anrufen", frei) });
      if (!ab.length && !frei.length && wocheGesendet && dann.length && dann.every((e) => st(e) === "bestaetigt" && !(nichtGesendet && nichtGesendet.has(e.id)))) gut.push("alle haben zugesagt");
    }
  }

  // ── Les données de la Schicht ──
  const angabe = (s) => s.luecken.filter((x) => !TEAM.has(x.code) && x.code !== LUECKE.NAME.code), FELD = { uhrzeit: "kasten-uhrzeit", uhrzeit_format: "kasten-uhrzeit", anr: "kasten-anr", ap: "kasten-ansprechpartner", tp: "kasten-treffpunkt", kunde: "kunde", funktion_zum_namen: "team", material: "luecken", fahrzeug: "luecken" };
  const angaben = kommt.filter((s) => angabe(s).length);
  if (angaben.length) {
    const woerter = einmal(angaben.flatMap((s) => angabe(s).map((x) => (x.code === LUECKE.MATERIAL.code ? "Material" : x.code === LUECKE.FAHRZEUG.code ? "Fahrzeug" : lueckeKurz(x))))), codes = new Set(angaben.flatMap((s) => angabe(s).map((x) => x.code)));
    const erste = (s) => FELD[angabe(s)[0].code] || "luecken";
    punkt("angaben", angaben, { was: `Es fehlt: ${reihe(woerter)}`, warum: "Im Wochenplan sind diese Felder leer.",
      folge: codes.has("uhrzeit") || codes.has("tp") ? "Das Team weiß nicht, wann oder wo es losgeht." : codes.has("kunde") || codes.has("anr") ? "Leistungsnachweis und Rechnung lassen sich keinem Auftrag zuordnen." : codes.has("ap") ? "Vor Ort weiß niemand, wen er anrufen kann." : "Anfahrt oder Material sind am Schichttag nicht geregelt.",
      tun: { text: "Angaben eintragen", dran: DISPO, ziel: { art: "feld", d: angaben[0].d, feld: erste(angaben[0]) } }, woher: "Felder der Schicht im Wochenplan." }, (s) => reihe(angabe(s).map((x) => lueckeKurz(x)), 9), erste);
  } else if (kommt.length) gut.push("alle Angaben der Schichten sind da");

  // ── L'adresse ──
  const titel = clean((b.titles || []).find(Boolean)), adresse = clean(b.addr) || baustellenAdresse(adressen, titel);
  if (!adresse) punkt("adresse", kommt.length ? kommt : alle, { was: "Die Adresse der Baustelle fehlt", ...(kommt.length ? {} : { bis: "zur Abrechnung der Fahrten" }), warum: "Weder im Wochenplan noch im Adressbuch der Baustellen steht eine Adresse.",
    folge: "Kilometer, Kraftstoff und Unterkunft lassen sich nicht berechnen.", tun: { text: "Adresse eintragen", dran: DISPO, ziel: { art: "feld", feld: "kasten-adresse" } }, woher: "Wochenplan und Adressbuch der Baustellen." });
  else gut.push("die Adresse ist da");

  // ── Leistungsnachweis, puis Rechnung ──
  if (box && vorbei.length) {
    const tage = new Set(box.zaehlendTage || []), jeStatus = new Map((box.tage || []).map((t) => [t.d, t.lnStatus])), l = box.needsLn ? vorbei.filter((s) => tage.has(s.d) && !lnVorhanden(jeStatus.get(s.d))) : [];
    if (l.length) punkt("ln", l, { was: "Der Leistungsnachweis fehlt", gruppe: "woche", seit: l[0].text, bis: "zur Rechnung", warum: "Diese Schichten sind gelaufen, ein angenommener Nachweis liegt nicht vor.",
      folge: `${schicht(l.length)} ${l.length === 1 ? "lässt" : "lassen"} sich nicht abrechnen.`, tun: { text: "Leistungsnachweise öffnen", dran: LN, ziel: { art: "ln" } }, woher: "Leistungsnachweise dieser Baustelle." }, (s) => (jeStatus.get(s.d) === "abgelehnt" ? "Nachweis abgelehnt" : "kein angenommener Nachweis"));
    else {
      gut.push("die Leistungsnachweise sind da");
      const re = kommt.length || fertig.length || !box.needsRe || clean(b.rechnr) ? [] : vorbei.filter((s) => tage.has(s.d));
      const anrs = new Set(re.map((s) => clean(b.days[s.d].anr)).filter(Boolean)), da = re.length > 0 && rechnungen.some((x) => x && !isRegStorno(x.status) && !istGutschrift(x) && anrsDerZeile(x).some((a) => anrs.has(a)));
      if (re.length) punkt("rechnung", re, { was: da ? "Die Rechnung ist hier nicht eingetragen" : "Die Rechnung fehlt", gruppe: "woche", seit: re[re.length - 1].text, bis: "", warum: da ? "Im Rechnungsausgang steht eine Rechnung mit dieser A-Nummer, an der Baustelle fehlt die Rechnungsnummer." : "Die Nachweise sind da, eine Rechnung mit dieser A-Nummer kennt die App nicht.",
        folge: da ? "Die Baustelle gilt in allen Auswertungen weiter als nicht berechnet." : `Für ${schicht(re.length)} kommt kein Geld, solange keine Rechnung geschrieben ist.`,
        tun: { text: "Rechnungsnummer eintragen", dran: "Buchhaltung", ziel: { art: "feld", feld: "kasten-rechnr" } }, woher: "Rechnungsnummer und Häkchen „RE“ im Wochenplan, Rechnungsausgang." });
      else if (!kommt.length && !fertig.length) gut.push("die Rechnung ist eingetragen");
    }
  }

  // ── Projet, budget, prix : seulement pour qui voit les projets ──
  if (projekte === null) ungelesen.push("Projekte");
  else if (projekte) {
    const l = alle.map((s) => ({ s, r: einsatzProjektLos(einsatzAusKasten(b, s.d), projekte) })), ohne = l.filter((x) => !x.r.projekt);
    const vor = { gruppe: "spaeter", bis: "zur Rechnung" };
    if (ohne.length) {
      const zwei = ohne[0].r.art === "mehrdeutig";
      punkt("projekt", ohne.map((x) => x.s), { ...vor, was: zwei ? "Mehrere Projekte passen" : "Kein Projekt zugeordnet", warum: zwei ? "Projekt-Nummer, A-Nummer oder Name stehen in mehr als einem Projekt." : "Projekt-Nummer, A-Nummer und Name kommen in keinem Projekt vor.",
        folge: "Budget, Preise und bestellte Stunden zählen für diese Schichten nicht mit.", tun: { text: "Projekt-Nummer eintragen", dran: PROJEKT, ziel: { art: "feld", d: ohne[0].s.d, feld: "kasten-pnr" } }, woher: "Wochenplan, verglichen mit der Liste der Projekte." }, null, "kasten-pnr");
    }
    const je = new Map(); for (const x of l) if (x.r.projekt) je.set(x.r.projekt.id, { p: x.r.projekt, l: [...((je.get(x.r.projekt.id) || {}).l || []), x.s] });
    let voll = je.size > 0 && !ohne.length;
    for (const { p, l: tage } of je.values()) {
      const name = clean(p.titel) || clean(p.pnr) || "Projekt", ziel = { art: "projekt", id: p.id }, kunde = p.kunde ? `Kunde ${clean(p.kunde).replace(/^Kunde\s+/i, "")}` : "Kunde nicht eingetragen";
      if (!(Number(p.budget && p.budget.gesamt) > 0)) { voll = false; punkt(`budget-${p.id}`, tage, { ...vor, was: `${name}: kein Budget eingetragen`, wen: kunde, warum: "Im Projekt ist das Feld für das Budget leer.", folge: "Die App kann nicht warnen, wenn das Geld für diese Baustelle ausgeht.", tun: { text: "Projekt öffnen", dran: PROJEKT, ziel }, woher: "Budget im Projekt." }); }
      if (kataloge === null) continue;
      const kat = (kataloge || {})[p.kunde] || {}, codesAm = (s) => einmal((b.pers || []).map((x) => { const pd = x && x.perDay && x.perDay[s.d]; return pd ? fnCode(pd.funktion) : ""; })).filter((c) => !(preisVon(p, kat, c) > 0));
      const pl = tage.filter((s) => codesAm(s).length);
      if (pl.length) { voll = false; const c = einmal(pl.flatMap(codesAm)); punkt(`preis-${p.id}`, pl, { ...vor, was: `${name}: Preis fehlt für ${reihe(c.map((x) => `Funktion ${x}`))}`, wen: kunde, warum: "Weder im Projekt noch im Preiskatalog des Kunden steht ein Stundenpreis.", folge: "Diese Stunden erscheinen ohne Betrag in Rechnung und Nachträgen.", tun: { text: "Projekt öffnen", dran: PROJEKT, ziel }, woher: "Preise im Projekt und Preiskatalog des Kunden." }, (s) => reihe(codesAm(s), 9)); }
    }
    if (je.size && kataloge === null) ungelesen.push("Preise"); else if (voll) gut.push("Projekt, Budget und Preise sind da");
  }

  // ── Le plan de sécurité ──
  if (sipla === null) ungelesen.push("Sicherungspläne");
  else if (sipla && kommt.length) {
    const mein = (x) => x.weekTag === week.tag && x.bi === bi, tage = (l) => l.filter((x) => kommend.has(x.tag)).map((x) => jeTag.get(x.tag)), vorher = punkte.length;
    const o = (sipla.ohneSipla || []).filter(mein), ohne = tage(o);
    if (ohne.length) punkt("sipla-fehlt", ohne, { was: "Die Nummer des Sicherungsplans fehlt", warum: (o[0].gruende || []).includes("sipla_text_ohne_nummer") ? "Im Feld für den Sicherungsplan steht Text, aber keine Plannummer." : "Sicherungspersonal oder ein Warnsystem ist geplant, eine Plannummer steht nicht in der Schicht.", folge: "Niemand sieht, ob Besetzung, Gleis und Uhrzeit zu einem gültigen Plan passen.",
      tun: { text: "Plannummer eintragen", dran: PROJEKTIERUNG, ziel: { art: "sipla-schicht", d: ohne[0].d } }, woher: "Personal und Material der Schicht im Wochenplan." }, null, "luecken");
    const zitate = (sipla.zeilen || []).map((z) => ({ z, l: tage((z.schichten || []).filter(mein)) })).filter((x) => x.l.length);
    for (const { z, l } of zitate) {
      const g = z.geltung, nach = g ? l.filter((s) => s.iso > g.bis) : [], davor = g ? l.filter((s) => s.iso < g.von) : [], raus = [...davor, ...nach], nr = `Sicherungsplan ${z.nummer}`, ziel = { art: "sipla", id: z.id, nummer: z.nummer };
      const p = raus.length ? [raus, raus.length === 1 ? `${nr} gilt an diesem Tag nicht` : `${nr} gilt an ${raus.length} Tagen nicht`, `Gültig von ${berlinDatum(g.von)} bis ${berlinDatum(g.bis)}.`, "Die Schicht läuft ohne gültigen Sicherungsplan.", "Plan erneuern oder Schicht verschieben"]
        : z.klasse === "ohne_dossier" ? [l, `${nr} ist nicht eingelesen`, "Die Nummer steht in der Schicht, das Dokument fehlt in der Projektierung.", "Besetzung, Gleis und Uhrzeit lassen sich nicht mit dem Plan vergleichen.", "Sicherungsplan einlesen"]
          : z.klasse === "entwurf" ? [l, `${nr} ist noch ein Entwurf`, "Die Projektierung ist angefangen und nicht zur Planprüfung gegeben.", "Die Schicht startet auf einem ungeprüften Plan.", "Projektierung fertigstellen"]
            : z.klasse === "zur_pruefung" ? [l, `${nr} wartet auf die Planprüfung`, "Die Projektierung ist fertig, die Freigabe fehlt.", "Die Schicht startet auf einem ungeprüften Plan.", "Planprüfung abschließen"] : null;
      if (p) punkt(`sipla-${z.nummer}`, p[0], { was: p[1], warum: p[2], folge: p[3], tun: { text: p[4], dran: PROJEKTIERUNG, ziel }, woher: "Projektierung und Wochenplan." });
      const ab = abgleich ? l.map((s) => ({ s, k: abgleich(s.d) })).filter((x) => x.k && x.k.stand === "abweichung") : [];
      if (ab.length) { const satz = (x) => (((x.k.schichten || []).find((y) => y.stand === "abweichung") || {}).saetze || []).join(" ") || "Besetzung weicht ab"; punkt(`sipla-team-${z.nummer}`, ab.map((x) => x.s), { was: "Das Team passt nicht zum Sicherungsplan", warum: satz(ab[0]), folge: "Die Sicherung ist nicht so besetzt, wie der Plan es verlangt.", tun: { text: "Besetzung ändern", dran: DISPO, ziel: { art: "feld", d: ab[0].s.d, feld: "team" } }, woher: "Sicherungsplan, verglichen mit den eingeteilten Personen." }, (s) => satz(ab.find((x) => x.s === s)), "team"); }
    }
    if (zitate.length && punkte.length === vorher) gut.push("der Sicherungsplan ist geprüft und gilt");
  }

  // ── La phrase de tête ──
  const n = leuteAm(alle.map((s) => s.d)).length, erste = alle[0], letzte = alle[alle.length - 1], heuteDa = alle.find((s) => s.iso === heute);
  const lage = heuteDa && kommend.has(heuteDa.d) ? "Heute ist hier Schicht" : !kommt.length && fertig.length ? "Die letzte Schicht dieser Woche ist beendet" : !kommt.length ? "Diese Woche ist hier abgeschlossen" : `Nächste Schicht: ${kommt[0].text}${kommt[0].von ? `, ${kommt[0].von} Uhr` : ""}`;
  const satz = `${lage}. ${schicht(alle.length)}${erste === letzte ? ` am ${erste.text}` : ` von ${erste.text} bis ${letzte.text}`}, ${n ? viele(n, "Person", "Personen") : "noch niemand eingeteilt"}. ${punkte.length ? `${viele(punkte.length, "Punkt ist", "Punkte sind")} zu erledigen.` : ungelesen.length ? "" : "Hier ist nichts zu erledigen."}`.trim();
  return { satz, punkte, gut: gut.length ? `In Ordnung: ${gut.join("; ")}.` : "", ungelesen };
}
