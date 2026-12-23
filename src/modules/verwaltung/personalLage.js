// ============================================================
//  A3-PERSONAL · 23.12.2026 — INFO-STANDARD (ordre du Chef) : CE QUI COMPTE D'ABORD, POUR LE PERSONNEL.
//  Abwesenheiten · Dokumente · Urlaub · Stammdaten. Clé `personal:lage_zuerst_1223`, livrée AUS
//  (fiche docs/schalter/personal-lage-zuerst-1223.md).
//
//  Logique PURE : l'écran apporte ce qu'il a déjà lu, rien n'est relu ici, rien n'est écrit.
//  · UNE CAUSE = UNE LIGNE ; `liste` est la liste exacte derrière le nombre (`anzahl === liste.length`).
//  · Chaque ligne répond aux sept questions (was, wen, seit, warum, folge, tun + dran, woher). Ce que l'app ne sait pas se dit.
//  · JAMAIS le motif d'une absence : une personne « ist abwesend ». Le mot Krankmeldung n'apparaît que dans la ligne des AU,
//    faite des lignes que le profil lit déjà en toutes lettres (le serveur masque les autres).
//  · Une pièce médicale se dit « Vorsorge », sans son nom, comme au Zwilling.
//  Les calculs sont ceux de la maison : nachweisZeilen, kuenftige, schichtStunden (personalZwilling.js), krankOhneAU.
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";
import { clean, namensSchluessel } from "../../lib/format.js";
import { kuenftige, schichtStunden, kurz, tagKurz, PLAN_HORIZONT } from "../zwillingRegler/verhalten/personalZwilling.js";
import { antragWartetAufEntscheidung } from "../antraege/logic.js";

export const PERSONAL_LAGE_SCHALTER = "personal:lage_zuerst_1223";
export function personalLageAn() { try { return schalterAn(PERSONAL_LAGE_SCHALTER) === true; } catch { return false; } }

const iso = (t) => String(t || "").slice(0, 10);
const TAG_MS = 86400000;
const tageZwischen = (a, b) => Math.round((Date.parse(`${iso(b)}T12:00:00Z`) - Date.parse(`${iso(a)}T12:00:00Z`)) / TAG_MS);
const n1 = (n, ein, mehr) => `${n} ${n === 1 ? ein : mehr}`;
const RANG = { jetzt: 0, heute: 1, woche: 2, spaeter: 3 };
const minuten = (u) => { const m = /^(\d{1,2})[:.](\d{2})/.exec(String(u || "").trim()); return m ? +m[1] * 60 + +m[2] : null; };
const tageWort = (n) => n1(n, "Tag", "Tagen");   // « seit 3 Tagen », « in 7 Tagen »

/** La place d'une échéance : `jetzt` seulement si la Schicht d'aujourd'hui a commencé et n'est pas finie. */
export function gruppeVon(schicht, heute, uhrzeit = "") {
  const d = iso(schicht && schicht.datum), n = tageZwischen(heute, d);
  if (!d || Number.isNaN(n)) return "spaeter";
  if (n <= 0) {
    const j = minuten(uhrzeit), a = minuten(schicht.von), b = minuten(schicht.bis);
    return n === 0 && j != null && a != null && a <= j && (b == null || b <= a || j < b) ? "jetzt" : "heute";
  }
  return n <= 6 ? "woche" : "spaeter";
}

/** Les Schichten à venir ; celle d'aujourd'hui qui est déjà finie n'est plus à sauver. */
const vorne = (schichten, heute, uhrzeit, horizont) => kuenftige(schichten, heute, horizont).filter((s) => {
  const j = minuten(uhrzeit), a = minuten(s.von), b = minuten(s.bis);
  return iso(s.datum) !== heute || j == null || a == null || b == null || b <= a || j < b;
});

/** « 10 Schichten (80 Std.) · Probeheim » — les heures seulement si TOUTES sont lisibles. */
export function schichtenText(schichten) {
  const std = schichten.map(schichtStunden), orte = [...new Set(schichten.map((s) => s.baustelle).filter(Boolean))];
  const h = std.every((x) => x != null) ? Math.round(std.reduce((a, b) => a + b, 0) * 10) / 10 : null;
  const wort = h == null ? "Stunden nicht eingetragen" : `${h.toLocaleString("de-DE")} Std.`;
  return { stunden: h, wort, verlust: h == null ? n1(schichten.length, "Schicht", "Schichten") : wort, text: `${n1(schichten.length, "Schicht", "Schichten")} (${wort})${orte.length === 1 ? ` · ${orte[0]}` : orte.length ? ` · ${orte.length} Baustellen` : ""}` };
}
const zeile = (s, mitName = false) => [mitName ? s.name : "", tagKurz(s.datum), s.von && s.bis ? `${s.von}–${s.bis}` : "", s.baustelle || "", s.funktion || ""].filter(Boolean).join(" · ");
const naechste = (s, heute) => `${iso(s.datum) === heute ? "heute" : tagKurz(s.datum)}${s.von ? `, ${s.von} Uhr` : ""}`;

/** La plus pressée d'abord, puis la plus grande perte, puis l'échéance la plus proche. */
export function ordnen(faelle) {
  return faelle.slice().sort((a, b) => RANG[a.gruppe] - RANG[b.gruppe] || (b.stunden || 0) - (a.stunden || 0) || b.anzahl - a.anzahl || String(a.faellig || "9").localeCompare(String(b.faellig || "9")));
}
const personen = (schichten) => new Set(schichten.map((s) => s.maId || namensSchluessel(s.name || ""))).size;
const passt = (s, x) => (s.maId && x.maId ? String(s.maId) === String(x.maId) : namensSchluessel(s.name || "") === namensSchluessel(x.name || ""));

// ------------------------------------------------------------
//  Dokumente & Befähigungen
// ------------------------------------------------------------
/** @param zeilen  nachweisZeilen({ art }) ; `bald` : laeuftAbListe (abgelaufen | bald) */
export function nachweisLage({ zeilen = [], schichten = [], bald = [], sperrt = () => null, heute = "", uhrzeit = "", vorsorge = false } = {}) {
  const plan = vorne(schichten, heute, uhrzeit), im = personen(plan);
  const offen = zeilen.map((z) => ({ ...z, betroffen: vorne(z.betroffen, heute, uhrzeit) })).filter((z) => z.betroffen.length), betroffen = new Set(offen.map((z) => z.maId)).size;
  const faelle = offen.map((z) => {
    const sch = z.betroffen, erste = sch[0], t = schichtenText(sch), ab = iso(z.ablaufAm), vorbei = ab && ab < heute;
    const was = z.art === "fehlt" ? "fehlt" : z.art === "ablauf" ? (vorbei ? "ist abgelaufen" : `läuft am ${kurz(ab)} ab`) : "ist noch nicht kontrolliert";
    return {
      id: `nw|${z.maId}|${z.typId || z.was}`, gruppe: gruppeVon(erste, heute, uhrzeit), faellig: erste.datum, stunden: t.stunden, anzahl: sch.length,
      was: z.verdeckt ? `${z.wer} ist dafür noch nicht freigegeben` : `${z.wer}: ${z.was} ${was}`, wen: t.text,
      seit: [z.art === "ablauf" ? `${vorbei ? "abgelaufen seit" : "gültig bis"} ${kurz(ab)}` : "", `nächste betroffene Schicht ${naechste(erste, heute)}`].filter(Boolean).join(" · "),
      warum: z.verdeckt ? "Ein Pflichtnachweis ist nicht in Ordnung. Welcher, ist für dein Profil nicht sichtbar" : z.art === "fehlt" ? `Für ${erste.funktion || "die geplante Funktion"} nötig, in der Akte ist keiner` : z.art === "ablauf" ? "In der Akte ist keine Erneuerung eingetragen" : "Hochgeladen, aber noch niemand hat ihn kontrolliert",
      folge: z.verdeckt ? `${t.verlust} fallen aus, solange das nicht geklärt ist` : z.art === "pruef" ? `Ob ${t.verlust} stattfinden dürfen, bleibt offen` : `${t.verlust} fallen aus, denn dafür ist eine Sperre eingeschaltet`,
      woher: "aus der Personalakte und dem Wochenplan", liste: sch.map((s) => zeile(s)), listeText: "Schichten",
      tun: z.verdeckt ? { art: "akte", text: "Akte öffnen", dran: "Verwaltung", maId: z.maId } : z.art === "pruef" || vorsorge || !z.typId ? { art: "akte", text: z.art === "pruef" ? "Akte öffnen und kontrollieren" : "Akte öffnen", dran: "Verwaltung", maId: z.maId } : { art: "anfordern", text: "Nachweis anfordern", dran: "Verwaltung", maId: z.maId, typId: z.typId, typName: z.was },
    };
  });
  const schon = new Set(offen.map((z) => `${z.maId}|${z.typId}`));
  const alle = bald.filter((d) => d.status === "abgelaufen" && !schon.has(`${d.mitarbeiterId}|${d.typId}`));
  // Ordre du Chef (23.12.) : sans Sperre, un papier échu n'est qu'un rappel. Deux causes, deux lignes.
  for (const [id, rest, zu] of [["nw|ohne_schicht", alle.filter((d) => sperrt(d) !== false), true], ["nw|erinnerung", alle.filter((d) => sperrt(d) === false), false]]) if (rest.length) faelle.push({
    id, gruppe: "spaeter", faellig: "", stunden: 0, anzahl: rest.length, was: `${n1(rest.length, "Nachweis ist", "Nachweise sind")} abgelaufen, ${zu ? "noch ohne betroffene Schicht" : "ohne Sperre"}`,
    wen: n1(new Set(rest.map((d) => d.mitarbeiterId)).size, "Kollege", "Kollegen"), seit: `der älteste seit ${kurz(rest.map((d) => iso(d.ablaufAm)).sort()[0])}`,
    warum: "In der Akte ist keine Erneuerung eingetragen", folge: zu ? "Wird der Nachweis für eine Schicht gebraucht und ist seine Sperre eingeschaltet, kann die Person sie nicht machen" : "Niemand ist deshalb gesperrt. Der Nachweis bleibt ungültig, bis er erneuert ist",
    woher: "aus der Personalakte", liste: rest.map((d) => [d.maName, d.typName, `abgelaufen ${kurz(d.ablaufAm)}`].filter(Boolean).join(" · ")), listeText: "Nachweise",
    tun: { art: "bald", text: "Liste öffnen und anfordern", dran: "Verwaltung" } });
  const wort = vorsorge ? "einer Vorsorge" : "eines Nachweises";
  const satz = !im ? "In den nächsten sechs Wochen ist niemand eingeplant."
    : !offen.length ? `${im === 1 ? "Die eine eingeplante Person der nächsten sechs Wochen ist nicht" : `Keine der ${im} eingeplanten Personen der nächsten sechs Wochen ist`} wegen ${wort} gesperrt.`
      : `${im - betroffen} von ${n1(im, "eingeplanten Person", "eingeplanten Personen")} der nächsten sechs Wochen ${im - betroffen === 1 ? "ist" : "sind"} bereit, bei ${betroffen} ist noch etwas zu tun.`;
  return { satz, faelle: ordnen(faelle) };
}

// ------------------------------------------------------------
//  Anträge, die auf eine Antwort warten (Urlaub und Abwesenheiten)
// ------------------------------------------------------------
const ANTRAG_WORT = { urlaub: "Urlaub", krank: "Krankmeldung" };
export function antragFaelle({ antraege = [], schichten = [], heute = "", uhrzeit = "", typen = ["urlaub", "krank", "abwesend"] } = {}) {
  return (antraege || []).filter((a) => a && !a.deletedAt && typen.includes(a.typ) && antragWartetAufEntscheidung(a.status) && a.von && iso(a.bis || a.von) >= heute).map((a) => {
    const von = iso(a.von), bis = iso(a.bis || a.von), gestellt = iso(a.erstellt || a.ts);
    const sch = vorne(schichten, heute, uhrzeit, 400).filter((s) => passt(s, a) && s.datum >= von && s.datum <= bis), t = schichtenText(sch);
    const rest = tageZwischen(heute, von);
    return {
      id: `antrag|${a.id}`, gruppe: gruppeVon({ datum: von < heute ? heute : von }, heute, uhrzeit), faellig: von, stunden: t.stunden || 0, anzahl: sch.length,
      was: `${a.name || "Ohne Namen"} wartet auf Antwort: ${ANTRAG_WORT[a.typ] || "Abwesenheit"} ${kurz(von)}${bis !== von ? ` bis ${kurz(bis)}` : ""}`,
      wen: sch.length ? `${t.text} im Plan` : "keine Schicht im Plan",
      seit: `${gestellt ? `gefragt am ${kurz(gestellt)}` : "Datum der Anfrage nicht eingetragen"} · ${rest > 0 ? `Beginn in ${tageWort(rest)}` : rest === 0 ? "Beginn heute" : `Beginn war am ${kurz(von)}`}`,
      warum: "Noch niemand hat entschieden",
      folge: sch.length ? `Für ${t.verlust} bleibt offen, ob Ersatz nötig ist` : `${a.name || "Die Person"} weiß bis zum Beginn nicht, ob der Antrag gilt`,
      woher: "aus dem Antrag und dem Wochenplan", liste: sch.map((s) => zeile(s)), listeText: "Schichten",
      tun: { art: "antrag", text: "Antrag entscheiden", dran: a.typ === "urlaub" ? "Geschäftsführung, Teamleitung oder Verwaltung" : a.typ === "krank" ? "Einsatzleitung oder Teamleitung" : "Disposition", id: a.id, typ: a.typ },
    };
  });
}

// ------------------------------------------------------------
//  Abwesenheiten
// ------------------------------------------------------------
/** @param liste     abwesenheitsListe ; `au` : krankOhneAU ; `freigaben` : les Freigaben ouvertes (null = pas lues)
 *  @param heuteWeg  heuteAbwesend(liste) ; `gelesen` false = la lecture des Anträge est tombée */
export function abwesenheitLage({ liste = {}, heuteWeg = [], gesamt = 0, antraege = [], schichten = [], au = [], freigaben = null, heute = "", uhrzeit = "", gelesen = true } = {}) {
  if (!gelesen) return { satz: "Die Abwesenheiten konnten nicht geladen werden. Wer heute fehlt, ist deshalb nicht bekannt.", faelle: [] };
  const plan = vorne(schichten, heute, uhrzeit), faelle = [], gezaehlt = new Set();
  const weg = new Map();
  for (const [fam, art] of [["urlaub", 0], ["krank", 0], ["abwesend", 0], ["nichtVerfuegbar", 1]]) for (const p of liste[fam] || []) {
    if (iso(p.bis) < heute || !p.name) continue;
    const k = namensSchluessel(p.name); if (!weg.has(k)) weg.set(k, { name: p.name, perioden: [] });
    weg.get(k).perioden.push({ von: iso(p.von), bis: iso(p.bis), selbst: !!art, antragId: p.antragId });
  }
  for (const [k, w] of weg) {
    const inZeit = (s) => w.perioden.find((p) => s.datum >= p.von && s.datum <= p.bis);
    const sch = plan.filter((s) => namensSchluessel(s.name || "") === k && inZeit(s));
    if (!sch.length) continue;
    sch.forEach((s) => gezaehlt.add(s));
    const t = schichtenText(sch), p = inZeit(sch[0]), selbst = sch.every((s) => inZeit(s).selbst);
    const frei = (freigaben || []).find((f) => f && f.status === "offen" && w.perioden.some((x) => x.antragId && x.antragId === f.antragId));
    faelle.push({
      id: `weg|${k}`, gruppe: gruppeVon(sch[0], heute, uhrzeit), faellig: sch[0].datum, stunden: t.stunden || 0, anzahl: sch.length,
      was: `${w.name} ${selbst ? "kann nicht" : "ist abwesend"}, steht aber noch im Plan`, wen: t.text,
      seit: `${selbst ? "nicht verfügbar" : "abwesend"} ${kurz(p.von)}${p.bis !== p.von ? ` bis ${kurz(p.bis)}` : ""} · nächste Schicht ${naechste(sch[0], heute)}`,
      warum: frei ? "Die Einsatzleitung hat noch nicht entschieden, ob die Schichten frei werden" : selbst ? "Selbst als nicht verfügbar gemeldet, die Schichten sind nicht neu besetzt" : "Die Abwesenheit ist angenommen, die Schichten sind nicht neu besetzt",
      folge: `${t.verlust} fallen aus`, woher: selbst ? "aus der Meldung im Kalender und dem Wochenplan" : "aus den angenommenen Anträgen und dem Wochenplan",
      liste: sch.map((s) => zeile(s)), listeText: "Schichten",
      tun: frei ? { art: "freigabe", text: "Freigabe entscheiden", dran: "Einsatzleitung", id: frei.antragId } : { art: "plan", text: "Ersatz im Wochenplan suchen", dran: "Einsatzleitung", datum: sch[0].datum, weekTag: sch[0].weekTag },
    });
  }
  faelle.push(...antragFaelle({ antraege, schichten, heute, uhrzeit }));
  const ohneAu = au.filter((a) => a && !a.abgeschlossen), aeltesteAu = Math.max(0, ...ohneAu.map((a) => a.tage || 0));
  if (ohneAu.length) faelle.push({
    id: "au", gruppe: ohneAu.some((a) => a.tage >= 7) ? "woche" : "spaeter", faellig: "", stunden: 0, anzahl: ohneAu.length,
    was: `${n1(ohneAu.length, "Krankmeldung", "Krankmeldungen")} ohne AU-Bescheinigung`, wen: ohneAu.slice(0, 3).map((a) => a.name).join(", ") + (ohneAu.length > 3 ? ` und ${ohneAu.length - 3} weitere` : ""),
    seit: aeltesteAu ? `die älteste seit ${tageWort(aeltesteAu)}` : "alle von heute", warum: "Die Bescheinigung ist noch nicht hochgeladen",
    folge: "Der Beleg fehlt in der Akte. Fällt Urlaub in diese Tage, kommen sie erst mit der AU zurück", woher: "aus den Krankmeldungen",
    liste: ohneAu.map((a) => `${a.name} · ${kurz(a.von)}${a.bis !== a.von ? ` bis ${kurz(a.bis)}` : ""} · ${a.tage ? `seit ${tageWort(a.tage)}` : "von heute"}`), listeText: "Krankmeldungen",
    tun: { art: "au", text: "AU nachreichen", dran: "Mitarbeiter, sonst Verwaltung" } });
  const n = heuteWeg.length, t = schichtenText([...gezaehlt]);
  const satz = `${n ? `Heute ${n === 1 ? "fehlt" : "fehlen"} ${n} von ${gesamt} Kollegen.` : `Heute fehlt niemand, alle ${gesamt} Kollegen sind da.`} ${gezaehlt.size ? `${n1(gezaehlt.size, "Schicht", "Schichten")} (${t.wort}) der nächsten sechs Wochen ${gezaehlt.size === 1 ? "ist" : "sind"} noch mit Abwesenden besetzt.` : "Keine geplante Schicht ist mit einem Abwesenden besetzt."}`;
  return { satz, faelle: ordnen(faelle) };
}

// ------------------------------------------------------------
//  Urlaub (Personal)
// ------------------------------------------------------------
/** @param ohneAnspruch  [{ id, name }] — ni saisi au compte, ni droit connu dans la fiche */
export function urlaubLage({ antraege = null, schichten = [], ohneAnspruch = [], konten = 0, heute = "", uhrzeit = "" } = {}) {
  if (!Array.isArray(antraege)) return { satz: "Die Anträge konnten nicht geladen werden. Welche Entscheidung wartet, ist deshalb nicht bekannt.", faelle: [] };
  const faelle = antragFaelle({ antraege, schichten, heute, uhrzeit, typen: ["urlaub"] }), warten = faelle.length;
  const jahr = heute.slice(0, 4), jahresende = `${jahr}-12-31`;
  if (ohneAnspruch.length) faelle.push({
    id: "anspruch", gruppe: tageZwischen(heute, jahresende) <= 13 ? "woche" : "spaeter", faellig: jahresende, stunden: 0, anzahl: ohneAnspruch.length,
    was: `${n1(ohneAnspruch.length, "Kollege", "Kollegen")} ohne eingetragenen Urlaubsanspruch`, wen: `${ohneAnspruch.length} von ${konten} Kollegen`,
    seit: `seit Beginn des Kontos · nötig bis zum Jahreswechsel am 31.12.`, warum: "Weder im Urlaubskonto noch in den Stammdaten („Urlaub/J.“) steht eine Zahl",
    folge: "Resturlaub und Übertrag lassen sich nicht ausrechnen", woher: "aus den Urlaubskonten und den Stammdaten",
    liste: ohneAnspruch.map((m) => m.name || "Ohne Namen"), listeText: "Namen", tun: { art: "konten", text: "Anspruch eintragen", dran: "Verwaltung" } });
  const satz = `${warten ? `${n1(warten, "Urlaubsantrag wartet", "Urlaubsanträge warten")} auf eine Antwort.` : "Kein Urlaubsantrag wartet auf eine Antwort."} ${ohneAnspruch.length ? `Bei ${konten - ohneAnspruch.length} von ${konten} Kollegen ist der Anspruch eingetragen.` : konten ? `Der Anspruch ist bei allen ${konten} Kollegen eingetragen.` : ""}`.trim();
  return { satz, faelle: ordnen(faelle) };
}

// ------------------------------------------------------------
//  Stammdaten
// ------------------------------------------------------------
/** @param befundZeilen  stammBefund().zeilen (Austritt, Aufnahme) ; les Nachweise vivent dans Dokumente : ici, un renvoi.
 *  @param ohneAdresse   Set des chantiers sans adresse (adressStatus « fehlt ») ; `kontaktLesbar` : le profil écrit les fiches, donc rien ne lui est masqué */
export function stammLage({ befundZeilen = [], mitarbeiter = [], ohneAdresse = new Set(), schichten = [], heute = "", uhrzeit = "", kontaktLesbar = false } = {}) {
  const plan = vorne(schichten, heute, uhrzeit), faelle = [];
  for (const z of befundZeilen.filter((x) => x.art === "austritt")) {
    const sch = vorne(z.schichten, heute, uhrzeit, 4000), erste = sch[0];
    if (!erste) continue;
    faelle.push({ id: z.key, gruppe: gruppeVon(erste, heute, uhrzeit), faellig: erste.datum, stunden: 0, anzahl: sch.length, was: `${z.wer} ist ausgetreten, steht aber noch im Plan`, wen: n1(sch.length, "Schicht", "Schichten"),
      seit: `Austritt am ${z.tag} · nächste Schicht ${naechste(erste, heute)}`, warum: "Beim Austritt wurden die Schichten nicht neu besetzt", folge: `${n1(sch.length, "Schicht fällt", "Schichten fallen")} aus`,
      woher: "aus dem Austritt und dem Wochenplan", liste: sch.map((s) => zeile(s)), listeText: "Schichten", tun: { art: "plan", text: "Im Wochenplan neu besetzen", dran: "Einsatzleitung", datum: erste.datum, weekTag: erste.weekTag } });
  }
  for (const z of befundZeilen.filter((x) => x.art === "aufnahme" && (x.offen || []).length)) {
    const erste = z.erste || null;
    faelle.push({ id: z.key, gruppe: erste ? gruppeVon(erste, heute, uhrzeit) : "spaeter", faellig: erste ? erste.datum : "", stunden: 0, anzahl: z.offen.length, was: `${z.wer}: Aufnahme noch nicht fertig, als Nächstes „${z.offen[0]}“`, wen: `${n1(z.offen.length, "Schritt", "Schritte")} offen`,
      seit: `Eintritt am ${z.tag}${erste ? ` · erste Schicht ${naechste(erste, heute)}` : " · noch keine Schicht geplant"}`, warum: "Diese Schritte sind noch nicht erledigt", folge: erste ? "Die erste Schicht beginnt ohne vollständige Aufnahme" : "Die Person ist noch nicht einsatzbereit",
      woher: "aus der Aufnahme-Liste", liste: z.offen, listeText: "Schritte", tun: { art: "person", text: "Aufnahme fertig machen", dran: "Verwaltung", name: z.wer, maId: z.maId } });
  }
  const je = new Map();
  for (const s of plan) if (s.baustelle && ohneAdresse.has(clean(s.baustelle))) { if (!je.has(s.baustelle)) je.set(s.baustelle, []); je.get(s.baustelle).push(s); }
  if (je.size) {
    const alle = [...je.values()].flat().sort((a, b) => (a.datum < b.datum ? -1 : a.datum > b.datum ? 1 : 0));
    faelle.push({ id: "adresse", gruppe: gruppeVon(alle[0], heute, uhrzeit), faellig: alle[0].datum, stunden: 0, anzahl: je.size, was: `${n1(je.size, "Baustelle", "Baustellen")} im Plan ohne Adresse`, wen: `${n1(alle.length, "Schicht", "Schichten")}, ${n1(personen(alle), "Kollege", "Kollegen")}`,
      seit: `nächste Schicht ${naechste(alle[0], heute)}`, warum: "In den Stammdaten ist keine Adresse eingetragen", folge: "Weg, Fahrzeit und Unterkunft lassen sich dafür nicht rechnen", woher: "aus den Baustellen-Adressen und dem Wochenplan",
      liste: [...je].map(([b, l]) => `${b} · ${n1(l.length, "Schicht", "Schichten")} · ab ${tagKurz(l[0].datum)}`), listeText: "Baustellen", tun: { art: "adressen", text: "Adressen eintragen", dran: "Verwaltung" } });
  }
  const ohneMail = kontaktLesbar ? mitarbeiter.filter((m) => m && !m.deletedAt && !String(m.email || "").trim()).map((m) => ({ m, sch: plan.filter((s) => passt(s, { maId: m.id, name: m.name })) })).filter((x) => x.sch.length) : [];
  if (ohneMail.length) {
    const erste = ohneMail.map((x) => x.sch[0]).sort((a, b) => (a.datum < b.datum ? -1 : 1))[0];
    faelle.push({ id: "email", gruppe: gruppeVon(erste, heute) === "jetzt" ? "heute" : gruppeVon(erste, heute), faellig: erste.datum, stunden: 0, anzahl: ohneMail.length, was: `${n1(ohneMail.length, "eingeplanter Kollege", "eingeplante Kollegen")} ohne E-Mail-Adresse`, wen: ohneMail.slice(0, 3).map((x) => x.m.name).join(", ") + (ohneMail.length > 3 ? ` und ${ohneMail.length - 3} weitere` : ""),
      seit: `nächste Schicht ${naechste(erste, heute)}`, warum: "In den Stammdaten ist keine E-Mail-Adresse eingetragen", folge: "Ohne Adresse lässt sich kein Zugang zur App einrichten, und E-Mails kommen nicht an", woher: "aus den Stammdaten und dem Wochenplan",
      liste: ohneMail.map((x) => `${x.m.name} · nächste Schicht ${naechste(x.sch[0], heute)}`), listeText: "Namen", tun: { art: "mitarbeiter", text: "E-Mail-Adressen eintragen", dran: "Verwaltung" } });
  }
  const nw = befundZeilen.filter((z) => z.key && String(z.key).startsWith("nw|")).length;
  const satz = `${n1(mitarbeiter.filter((m) => m && !m.deletedAt).length, "Kollege", "Kollegen")}, ${personen(plan)} davon in den nächsten sechs Wochen eingeplant. ${faelle.length ? `${n1(faelle.length, "Sache ist", "Sachen sind")} dafür noch zu tun.` : "Für den Plan fehlt hier nichts."}`;
  return { satz, faelle: ordnen(faelle), verweis: nw ? { view: "dokumente", text: `${n1(nw, "Nachweis gilt", "Nachweise gelten")} nicht bis zur geplanten Schicht: bei Dokumente ansehen` } : null };
}
export { PLAN_HORIZONT };
