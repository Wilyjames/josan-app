// ============================================================
//  C2-PS-INNEN-W2 · 22.12.2026 — INTÉRIEUR « KRAFTSTOFF » (clé planspiel:innen_modell_1222). Module PUR.
//  LA QUESTION : qui attend de l'argent pour faire le plein, et où manque le Beleg ? LE PLACEMENT : le chemin d'une Anfrage, de la
//  demande au dossier clos ; une Anfrage est UN objet, posé au pas où elle se trouve.
//  SOURCES (`gelesen`) : leitstand = kraftstoffRepository.leitstand() sans la paie (anfragen avec transaktion et beleg, rueckzahlungen,
//  belegverluste, tankbelegPapierkorb), fahrzeuge, schichten, mitarbeiter, baustellen.
//  C2-ANSCHLUSS-MITTEL 23.12.2026 : la station, ce qui est écrit sur le Beleg, le détour et sa raison, le passage à la comptabilité (`buchung`,
//  host/innenModellW2Lesen1222.js) sont dits sur la carte ; un dossier clos des semaines passées les garde dans son groupe.
//  JAMAIS LUS : lohnabzuege, konten, bewegungen, chats, adresses (celle d'un détour non plus), notes et motif d'un refus. La retenue sur salaire n'est pas un geste d'ici.
//  LES GESTES suivent l'état, comme LeitstandAnfragen/LeitstandBelege/LeitstandRueckzahlungen ; le Beleg est en retard par la règle
//  de logic.js#belegFehlt (pas avant le jour de la Schicht, pas pour 0 €, pas après Verlust, fehlendes Geld ou Rückzahlung).
// ============================================================
import { doppelBelege, gelesen as lesbar } from "../../../../../kraftstoff/doppelbeleg.js";
import {
  txt, liste, istObj, tagAus, datumDe, plusTage, tageBis, zahl, zahlDe, mehr, euro, gleich, woche, leser, personen,
  schichtenVon, stundenSumme, gestenMacher, bed, objekt, ordnen, darfDomaene, ohneRecht, baustellenIndex, freiText, kmDe,
} from "./_hilfeW2.js";
import { mitBestand } from "./_bestandW2.js";
import { gebaeude, raum } from "./_gebaeudeW2.js";
import { lesenInnenKraftstoff } from "../../kraftstoff.js";

export const DOMAENE = "kraftstoff";
export const ANSICHTEN = Object.freeze(["fuel"]);
export const FRAGE = "Wer wartet auf Tankgeld, und wo fehlt der Beleg?";
const ALLES = "Tankanfragen und Belege";
export const PLAN = Object.freeze({
  raeume: [
    raum("angefragt", "Angefragt", "schalter", "Anfrageschalter", "Hier wird entschieden, wer Tankgeld bekommt.", "Keine Anfrage wartet auf eine Entscheidung.", ALLES),
    raum("freigegeben", "Geld freigegeben, Fahrt steht an", "tresor", "Kasse", "Hier liegt das freigegebene Geld bis zur Fahrt.", "Keine freigegebene Fahrt steht an.", ALLES),
    raum("beleg", "Tankbeleg fehlt", "postfach", "Belegkasten", "Hier wird auf den Tankbeleg gewartet.", "Kein Tankbeleg fehlt.", ALLES),
    raum("pruefung", "Tankbeleg zu prüfen", "schreibtisch", "Prüftisch", "Hier wird jeder Tankbeleg geprüft.", "Kein Tankbeleg wartet auf die Prüfung.", ALLES),
    raum("rueckzahlung", "Rückzahlung offen", "tresor", "Rückzahlungskasse", "Hier kommt Geld zurück, für das es keinen Beleg gibt.", "Keine Rückzahlung ist offen.", ALLES),
    raum("fertig", "Abgeschlossen", "regal", "Belegordner", "Hier liegen die abgeschlossenen Anfragen.", "Diese Woche ist noch keine Anfrage abgeschlossen.", ALLES),
  ],
  kurz: { angefragt: "Noch nicht entschieden", beleg: "Tankbeleg fehlt", pruefung: "Noch nicht geprüft", rueckzahlung: "Geld noch nicht zurück" },
  tuer: { pruefung: "fertig" }, zurueck: [["pruefung", "beleg", "Bei Ablehnung: neuer Beleg"]],
  eingang: { domaene: "wochenplan", name: "Wochenplan" }, ausgang: { domaene: "finanzen", name: "Finanzen" },
  ablauf: [[/rueckforderung/, "rueckzahlung"], [/pruefung|papierkorb|postfach|ln_tankbeleg/, "pruefung"], [/beleg/, "beleg"], [/lexoffice|auswertung/, "fertig"], [/./, "angefragt"]],
  signal: [[/rueck/, "rueckzahlung"], [/eingereicht|doppelt|pruef/, "pruefung"], [/beleg/, "beleg"], [/./, "angefragt"]],
});
const RAEUME = {
  sonst: ["fertig", "beleg", "weiterer Eintrag", "weitere Einträge"], anfrage: ["fertig", "antrag", "frühere Anfrage", "frühere Anfragen"], beleg: ["fertig", "beleg", "früherer Tankbeleg", "frühere Tankbelege"],
  rueckzahlung: ["fertig", "beleg", "frühere Rückzahlung", "frühere Rückzahlungen"], papierkorb: ["pruefung", "beleg", "Tankbeleg im Papierkorb", "Tankbelege im Papierkorb"], fahrzeug: ["freigegeben", "fahrzeug", "Fahrzeug", "Fahrzeuge"],
};
/** Les étages de relance du module (logic.js#MAHN_STUFEN) : première relance et relance critique. */
export const MAHN_TAGE = Object.freeze([3, 14]);

const V = "fuel";
const G = {
  annehmen: ["kraftstoff.annehmen", "Annehmen und Betrag freigeben", V],
  ablehnen: ["kraftstoff.ablehnen", "Anfrage ablehnen", V],
  wieder: ["kraftstoff.anfrageWiederOeffnen", "Ablehnung zurücknehmen", V],
  korrigieren: ["kraftstoff.freigabeKorrigieren", "Freigabe korrigieren", V],
  erinnern: ["kraftstoff.erinnern", "An den Tankbeleg erinnern", V],
  stellvertretend: ["kraftstoff.belegStellvertretend", "Beleg für die Person hochladen", V],
  verlust: ["kraftstoff.belegverlustErfassen", "Beleg als verloren erfassen", V],
  verlustZurueck: ["kraftstoff.belegverlustZuruecknehmen", "Belegverlust zurücknehmen", V],
  pruefen: ["kraftstoff.belegPruefen", "Tankbeleg prüfen", V],
  belegAblehnen: ["kraftstoff.belegAblehnen", "Tankbeleg ablehnen", V],
  teil: ["kraftstoff.belegTeilAnnehmen", "Tankbeleg teilweise annehmen", V],
  pruefungAuf: ["kraftstoff.pruefungWiederOeffnen", "Prüfung wieder öffnen", V],
  zurueckgezahlt: ["kraftstoff.rueckzahlungErledigen", "Als zurückgezahlt eintragen", V],
  fehlend: ["kraftstoff.vorschussFehlend", "Als fehlendes Geld eintragen", V],
  rueckAuf: ["kraftstoff.rueckzahlungWiederOeffnen", "Rückzahlung wieder öffnen", V],
  herstellen: ["kraftstoff.tankbelegWiederherstellen", "Tankbeleg wiederherstellen", V],
};

const nurZeichen = (v) => txt(v).toUpperCase().replace(/[^A-ZÄÖÜ0-9]/g, "");
/** Ce qui ne colle pas dans un Beleg reçu, en phrases ; [] = rien trouvé. Les règles de l'app (doppelbeleg.js, logic.js#ocrAbweichung) : un constat, jamais un verdict. */
function belegAuffaellig(b, { alle, a, schicht, auto, gezahlt, wer }) {
  const out = [], betrag = zahl(b.belegBetrag), ocr = zahl(b.ocrBetrag);
  const d = doppelBelege({ ...b, maId: a.maId }, alle.map((x) => ({ ...x.beleg, maId: x.maId, _von: x })))[0];
  if (d) out.push(d.sicher ? `Derselbe Beleg liegt schon bei der Anfrage von ${wer(d.andere._von)}.` : `Gleicher Tag und gleicher Betrag wie bei der Anfrage von ${wer(d.andere._von)}.`);
  if (betrag != null && ocr != null && Math.abs(ocr - betrag) >= 0.01) out.push("Auf dem Beleg steht ein anderer Betrag, als eingetragen ist.");
  if (betrag != null && gezahlt != null && gezahlt - betrag >= 0.01) out.push("Der Beleg ist niedriger als das freigegebene Geld.");
  const kz = auto && nurZeichen(auto.kennzeichen), anders = kz && liste(b.ocrTickets).find((t) => istObj(t) && lesbar(t, "fahrzeug") && nurZeichen(t.fahrzeug) !== kz);
  if (anders) out.push(`Auf dem Beleg steht ein anderes Kennzeichen als das des Fahrzeugs${schicht ? ` vom ${datumDe(schicht)}` : ""}.`);
  return out;
}

/** Au plus tant de dossiers clos nommés un à un dans leur groupe. */
const FRUEHER_MAX = 80;
const MOTIV = Object.freeze({ materialabholung: "Materialabholung", werkstatt: "Werkstatt", buero: "Fahrt für das Büro", sonstiges: "Sonstiges" });   // kraftstoff/verbrauchSchaetzung.js#FAHRT_MOTIVE
/** Le trajet : la raison d'une Sonderfahrt choisie dans la liste, chaque détour avec ses kilomètres. Un Grund écrit à la main reste fermé à tous : la carte dit seulement s'il est inscrit. */
function fahrtZeilen(a) {
  const wort = MOTIV[txt(a.motiv)], da = (v) => (txt(v) ? "Grund eingetragen" : "Grund nicht eingetragen");
  const km = zahl(a.kmEinfach);
  return [
    bed("strecke", km > 0 ? `Strecke: ${kmDe(km)} km einfach${a.hinRueck === false ? ", nur eine Richtung" : a.hinRueck === true ? ", hin und zurück" : ""}` : "Strecke nicht eingetragen", null),
    a.besonderheit && bed("sonderfahrt", `Sonderfahrt, ${wort ? `Grund: ${wort}` : da(a.besonderheitGrund)}`, null),
    ...liste(a.umwege).filter(istObj).map((u, i) => bed(`umweg${i || ""}`, `${zahl(u.km) == null ? "Umweg, Kilometer nicht eingetragen" : `${kmDe(zahl(u.km))} km Umweg`}, ${da(u.grund)}`, null)),
  ];
}
/** Qui a libéré l'argent, et quand ; un e-mail n'est pas un nom. */
function entschieden(a) {
  const wer = freiText(a.bearbeiter, 60), am = datumDe(a.bearbeitetAm), name = wer && !/Kontakt ausgelassen/.test(wer) ? wer : null;
  return name || am ? `Freigegeben${am ? ` am ${am}` : ""}${name ? ` von ${name}` : ", Name nicht eingetragen"}` : "Wer freigegeben hat, ist nicht eingetragen";
}
const sicher = (t, k) => (lesbar(t, k) ? t[k] : null);
/** Le Beleg reçu : station et jour, ce qui y est écrit ticket par ticket, le compteur. Ce que l'OCR n'a pas lu sûrement n'est pas donné comme un fait. */
function belegZeilen(b) {
  const T = liste(b.ocrTickets).filter(istObj), station = freiText(b.tankstelle) || freiText(T.map((t) => sicher(t, "station")).find(Boolean)), am = datumDe(b.getanktAm) || datumDe(T.map((t) => sicher(t, "datum")).find(Boolean)), stand = zahl(b.kmStand);
  const zeile = (t) => { const m = zahl(sicher(t, "menge")), art = freiText(sicher(t, "kraftstoff")); return art || m != null ? `${art || "Artikel nicht sicher gelesen"}, ${m == null ? "Menge nicht sicher gelesen" : mehr(m, "Liter", "Liter")}` : null; };
  const z = T.map(zeile).filter(Boolean);
  return [
    bed("tankstelle", station ? `Getankt bei ${station}${am ? ` am ${am}` : ", Tag nicht eingetragen"}` : `Tankstelle nicht eingetragen${am ? `, getankt am ${am}` : ""}`, null),
    ...(z.length ? z.map((x, i) => bed(`artikel${i || ""}`, `Auf dem Beleg: ${x}`, null)) : [bed("artikel", "Artikel und Menge vom Beleg nicht eingetragen", null)]),
    stand != null && bed("kmstand", `${kmDe(stand)} km auf dem Tacho beim Tanken`, null),
  ];
}
/** Où en est le Beleg geprüft dans la comptabilité (Lexoffice), avec les états de kraftstoff/lexofficeStatus.js#lexofficeAnzeige, sans montant. */
function buchungWort(z) {
  const st = txt(z.status), am = datumDe(z.gesendetAm);
  if (z.vorgefunden) return "lag schon in der Buchhaltung, bitte dort prüfen";
  if (z.zurueckgezogen || st === "verworfen") return z.versucht ? "nicht mehr angenommen, bitte in der Buchhaltung prüfen" : "nicht mehr angenommen, geht nicht an die Buchhaltung";
  return { gesendet: `an die Buchhaltung übergeben${am ? ` am ${am}` : ""}`, wartet_freigabe: "wartet auf die Freigabe für die Buchhaltung", wartet: "freigegeben, wird an die Buchhaltung gesendet",
    fehler: "Fehler bei der Übergabe an die Buchhaltung, wird wiederholt", aufgegeben: "Übergabe an die Buchhaltung gescheitert, bitte prüfen", trocken: "nur ein Testlauf, nicht an die Buchhaltung gesendet" }[st] || "Stand in der Buchhaltung unbekannt";
}
function buchungZeile(B, belegId) {
  if (!istObj(B)) return bed("buchung", "Übergabe an die Buchhaltung: nicht gelesen", null);
  if (B.zu) return bed("buchung", "Übergabe an die Buchhaltung: für dein Profil nicht freigegeben", null);
  const z = liste(B.zeilen).filter((x) => txt(x.beleg) === belegId);
  if (!z.length) return bed("buchung", B.ganz ? "Beleg noch nicht an die Buchhaltung übergeben" : "Übergabe an die Buchhaltung: nicht gelesen", null);
  return bed("buchung", `Beleg: ${[...new Set(z.map(buchungWort))].join(" und ")}`, null);
}

export function modell({ gelesen = {}, heute = null, kw = null, rechte = null, profil = null, selbst = null, alt = null } = {}) {
  if (!darfDomaene(rechte, ANSICHTEN)) return ohneRecht(DOMAENE, FRAGE);
  const L = leser(gelesen), tag = tagAus(heute), g = woche(kw, heute);
  const K = L.objekt("leitstand", "Tankanfragen und Belege");
  const FZ = L.reihe("fahrzeuge", "Fahrzeuge"), S = L.reihe("schichten", "Schichten im Wochenplan");
  if (!Array.isArray(L.q.mitarbeiter)) L.fehlt("Mitarbeiter");
  const teil = (n, wort) => (K ? L.teil(K, n, wort) : null);
  const A = teil("anfragen", "Tankanfragen"), RZ = teil("rueckzahlungen", "Rückzahlungen"), VL = teil("belegverluste", "Verlorene Belege"), PK = teil("tankbelegPapierkorb", "Papierkorb der Belege");
  if (!tag) L.fehlt("Heutiger Tag");
  const P = personen(profil, selbst, L.q.mitarbeiter), geste = gestenMacher(rechte), bauId = baustellenIndex(L.q.baustellen);
  const fz = new Map(liste(FZ).map((f) => [txt(f.id), f]));
  const inWoche = (t) => !!(g && t && t >= g.von && t <= g.bis);
  const objekte = [], frueher = new Map();
  let ohneStunden = false;

  for (const a of liste(A)) {
    const aid = txt(a.id), st = txt(a.status);
    if (!aid || a.geloescht || st === "storniert" || !(P.team || P.sicht(a.maId))) continue;
    const info = istObj(a.schichtInfo) ? a.schichtInfo : {}, tx = istObj(a.transaktion) ? a.transaktion : null, b = istObj(a.beleg) ? a.beleg : null;
    const schicht = tagAus(info.datum), gestellt = tagAus(a.createdAt), wer = P.name(a.maId, a.name) || "Eine Person", bs = txt(info.baustelle), bid = bs && bauId ? bauId(bs) : null;
    const rz = liste(RZ).filter((r) => txt(r.anfrageId) === aid).sort((x, y) => (y.status === "offen") - (x.status === "offen"))[0] || null;
    const rzStand = txt(a.rueckzahlungStatus) || (rz ? txt(rz.status) : "");
    const verloren = a.belegVerlust === true || (a.belegVerlust == null && liste(VL).some((v) => txt(v.anfrageId) === aid && !v.zurueckgenommenAm));
    const gezahlt = zahl(tx && tx.betrag) ?? zahl(a.betragFreigegeben), bst = b ? txt(b.status) || "fehlt" : "fehlt", abgelehnt = b && Array.isArray(b.ablehnungen) && b.ablehnungen.length > 0;
    const seit = tagAus((tx && tx.gesendetAm) || (b && b.createdAt)), offenTage = seit && tag ? tageBis(seit, tag) : null, kuenftig = !!(schicht && tag && schicht > tag);
    const auto = txt(a.fahrzeugId) ? fz.get(txt(a.fahrzeugId)) || null : null, tuev = auto ? tagAus(auto.tuevBis) : null, stichtag = schicht || tag;
    const tuevWeg = !!(tuev && stichtag && tuev < stichtag);
    const doppelt = schicht && txt(a.maId) ? liste(A).filter((x) => txt(x.id) !== aid && !x.geloescht && txt(x.maId) === txt(a.maId) && !["abgelehnt", "storniert"].includes(txt(x.status)) && istObj(x.schichtInfo) && tagAus(x.schichtInfo.datum) === schicht && gleich(x.schichtInfo.baustelle, bs)) : [];
    const plan = S && txt(a.maId) && schicht ? schichtenVon(S, a.maId, (t) => t === schicht) : null;

    // ce qui ne colle pas dans un Beleg reçu : dit, jamais décidé ici (l'acceptation et le refus restent les deux gestes de la personne)
    const auffaellig = b && !["fehlt", "abgelehnt", "geprueft"].includes(bst) ? belegAuffaellig(b, { alle: liste(A).filter((x) => x !== a && !x.geloescht && istObj(x.beleg)), a, schicht, auto, gezahlt, wer: (x) => P.name(x.maId, x.name) || "einer anderen Person" }) : [];

    let stufe, zustand, grund, frist = null, verantwortlich = "Kraftstoff", gesten = [], fehlt = null;
    if (st === "eingereicht") {
      const alt = gestellt && tag ? tageBis(gestellt, tag) : null, zuSpaet = !!(schicht && tag && schicht < tag);
      stufe = "angefragt"; frist = schicht; fehlt = "Die Entscheidung.";
      zustand = tuevWeg ? "blockiert" : "offen";
      grund = tuevWeg ? `Der TÜV des Fahrzeugs endet am ${datumDe(tuev)}, vor der Fahrt.` : doppelt.length ? "Für dieselbe Schicht gibt es schon eine Anfrage dieser Person."
        : zuSpaet ? `Die Schicht war am ${datumDe(schicht)}, die Anfrage ist noch nicht entschieden.` : alt > 0 ? `Wartet seit ${mehr(alt, "Tag", "Tagen")} auf die Entscheidung.` : "Wartet auf die Entscheidung.";
      gesten = tuevWeg ? [G.ablehnen, G.annehmen] : doppelt.length ? [G.ablehnen, G.annehmen] : [G.annehmen, G.ablehnen];
    } else if (st === "abgelehnt") {
      stufe = "fertig"; zustand = "ohne"; grund = "Die Anfrage wurde abgelehnt."; gesten = [G.wieder];
    } else if (rzStand === "offen") {
      const t = tagAus(rz && rz.createdAt), n = t && tag ? tageBis(t, tag) : null;
      stufe = "rueckzahlung"; zustand = "offen"; verantwortlich = wer === "Eine Person" ? "Die Person" : wer; fehlt = "Das zurückgezahlte Geld.";
      grund = `Das Geld ist noch nicht zurück${n > 0 ? `, seit ${mehr(n, "Tag", "Tagen")}` : ""}.`; gesten = [G.zurueckgezahlt, G.fehlend];
    } else if (st === "abgeschlossen" || bst === "geprueft") {
      stufe = "fertig"; zustand = "ok"; grund = "Der Tankbeleg ist geprüft."; gesten = [G.pruefungAuf];
    } else if (rzStand === "erledigt") { stufe = "fertig"; zustand = "ok"; grund = "Das Geld ist zurückgezahlt."; gesten = [G.rueckAuf]; }
    else if (verloren) { stufe = "fertig"; zustand = "ohne"; grund = "Der Beleg ist als verloren erfasst."; gesten = [G.verlustZurueck]; }
    else if (a.fehlendesGeld) { stufe = "fertig"; zustand = "ohne"; grund = "Das Geld ist als fehlend eingetragen."; }
    else if (b && bst !== "fehlt" && bst !== "abgelehnt") {
      const t = tagAus(b.createdAt || b.updatedAt), n = t && tag ? tageBis(t, tag) : null;
      stufe = "pruefung"; zustand = "offen"; grund = `Der Beleg ist da und noch nicht geprüft${n > 0 ? `, seit ${mehr(n, "Tag", "Tagen")}` : ""}.`; fehlt = "Die Prüfung."; gesten = [G.pruefen, G.teil, G.belegAblehnen];
      if (auffaellig.length) { grund = `Zu klären: ${auffaellig[0]}`; fehlt = "Die Klärung, dann die Entscheidung."; }
    } else if (gezahlt === 0) { stufe = "fertig"; zustand = "ok"; grund = "Freigegeben ohne Geld, es ist kein Beleg nötig."; gesten = [G.korrigieren]; }
    else if (kuenftig || !tx) {
      stufe = "freigegeben"; zustand = tuevWeg ? "blockiert" : "ok"; frist = schicht;
      grund = tuevWeg ? `Der TÜV des Fahrzeugs endet am ${datumDe(tuev)}, vor der Fahrt.` : schicht ? `Die Fahrt ist am ${datumDe(schicht)}.` : "Das Geld ist freigegeben."; gesten = [G.korrigieren];
    } else {
      stufe = "beleg"; zustand = offenTage != null && offenTage >= MAHN_TAGE[1] ? "blockiert" : "offen"; frist = seit ? plusTage(seit, MAHN_TAGE[0]) : null; verantwortlich = wer === "Eine Person" ? "Die Person" : wer; fehlt = "Der Tankbeleg.";
      grund = `${abgelehnt ? "Der letzte Beleg wurde abgelehnt, ein neuer fehlt" : "Der Tankbeleg fehlt"}${offenTage > 0 ? ` seit ${mehr(offenTage, "Tag", "Tagen")}` : ""}.`;
      gesten = [G.erinnern, G.stellvertretend, G.verlust, G.korrigieren];
    }
    const daBeleg = b && !["fehlt", "abgelehnt"].includes(bst), dazu = [...fahrtZeilen(a), ...(daBeleg ? belegZeilen(b) : []), daBeleg && bst === "geprueft" && P.team && buchungZeile(L.q.buchung, txt(b.id))].filter(Boolean);
    // un dossier clos ne reste au tableau que la semaine où il a bougé ; ce que l'app en sait reste lisible dans son groupe (« frühere Anfragen »)
    if (stufe === "fertig" && ![schicht, tagAus(a.updatedAt), tagAus(a.bearbeitetAm), tagAus(b && b.geprueftAm)].some(inWoche)) {
      if (dazu.length) frueher.set(`anfrage:${aid}`, { tag: schicht || gestellt || "", zeile: bed(`frueher:${aid}`, `${wer}${schicht ? `, Fahrt am ${datumDe(schicht)}` : ""}: ${dazu.map((x) => x.name).join(" · ")}`, null) });
      continue;
    }
    const h = stundenSumme(plan);
    if (plan && plan.length && h == null) ohneStunden = true;
    const frei = !["eingereicht", "abgelehnt"].includes(st);
    objekte.push(objekt({
      id: `anfrage:${aid}`, art: stufe === "angefragt" || st === "abgelehnt" ? "antrag" : "beleg", name: `${wer}${bs ? ` · ${bs}` : ""}${a.besonderheit ? " · Sonderfahrt" : ""}`,
      stufe, zustand, grund, verantwortlich, frist, stunden: plan && plan.length ? h : null, links: [P.link(a.maId), bid && `baustelle:${bid}`, txt(a.fahrzeugId) && `fahrzeug:${txt(a.fahrzeugId)}`],
      bedingungen: [
        bed("plan", !plan ? "Schicht im Wochenplan" : plan.length ? "Schicht im Wochenplan gefunden" : "Keine Schicht an diesem Tag", plan ? plan.length > 0 : null),
        bed("fahrzeug", !txt(a.fahrzeugId) ? "Kein Firmenfahrzeug angegeben" : tuevWeg ? "TÜV endet vor der Fahrt" : tuev ? "Fahrzeug mit gültigem TÜV" : "TÜV des Fahrzeugs", tuevWeg ? "blockiert" : tuev ? "ok" : null),
        bed("einmalig", doppelt.length ? "Zweite Anfrage für dieselbe Schicht" : "Nur eine Anfrage für die Schicht", schicht ? !doppelt.length : null),
        bed("entschieden", st === "abgelehnt" ? "Abgelehnt" : frei ? "Freigegeben" : "Noch nicht entschieden", st === "abgelehnt" ? null : frei),
        frei && bed("beleg", stufe === "freigegeben" ? "Beleg erst nach der Fahrt nötig" : gezahlt === 0 ? "Kein Beleg nötig" : verloren ? "Beleg verloren" : bst === "fehlt" || bst === "abgelehnt" ? "Beleg fehlt" : "Beleg liegt vor", stufe === "freigegeben" || gezahlt === 0 || verloren ? null : !(bst === "fehlt" || bst === "abgelehnt")),
        frei && b && !["fehlt", "abgelehnt"].includes(bst) && bed("zugeordnet", schicht ? `Beleg zugeordnet: Fahrt am ${datumDe(schicht)}` : "Beleg zugeordnet: diese Anfrage", "ok"),
        frei && bst !== "fehlt" && bed("geprueft", bst === "geprueft" ? "Beleg geprüft" : "Beleg nicht geprüft", bst === "geprueft"),
        stufe === "pruefung" && bed("passt", auffaellig.length ? auffaellig.length > 1 ? `${auffaellig.length} Auffälligkeiten zu klären` : "Auffälligkeit zu klären" : "Keine Auffälligkeit gefunden", !auffaellig.length),
        auto && bed("wagen", `Fahrzeug: ${[txt(auto.kennzeichen) || "ohne Kennzeichen", txt(auto.name)].filter(Boolean).join(", ")}`, null),
        frei && bed("entscheider", entschieden(a), null),
        ...dazu,
      ],
      geplant: [schicht ? `Fahrt am ${datumDe(schicht)}` : "Fahrt ohne Datum", zahl(a.kmBerechnet) != null && `${zahlDe(zahl(a.kmBerechnet))} km`, euro(a.betragVorschlag) && `Vorschlag ${euro(a.betragVorschlag)}`].filter(Boolean).join(", ") + ".",
      getan: st === "eingereicht" ? `Angefragt${gestellt ? ` am ${datumDe(gestellt)}` : ""}.` : st === "abgelehnt" ? "Abgelehnt." : `Freigegeben${gezahlt != null ? `: ${euro(gezahlt)}` : ""}${tx && tagAus(tx.gesendetAm) ? `, gesendet am ${datumDe(tx.gesendetAm)}` : ""}.`,
      beweise: !frei ? "Noch keine." : b && bst !== "fehlt" ? `Tankbeleg${bst === "geprueft" ? ` geprüft${tagAus(b.geprueftAm) ? ` am ${datumDe(b.geprueftAm)}` : ""}` : " eingereicht"}.` : verloren ? "Der Verlust ist erfasst." : "Kein Tankbeleg.",
      fehlt: zustand === "ok" ? "Nichts." : fehlt || "Nichts mehr zu tun.", gesten: P.team ? geste(...gesten) : [],
    }));
  }

  if (P.team) for (const b of liste(PK)) {
    const t = tagAus(b.deletedAt);
    if (!txt(b.id) || !inWoche(t)) continue;
    objekte.push(objekt({
      id: `papierkorb:${txt(b.id)}`, art: "beleg", name: "Tankbeleg im Papierkorb", stufe: "pruefung", zustand: "ohne", grund: `Am ${datumDe(t)} entfernt.`, verantwortlich: "Kraftstoff",
      bedingungen: [bed("da", "Beleg im Papierkorb", null)], geplant: "Ein entfernter Beleg zählt nicht.", getan: `Entfernt am ${datumDe(t)}.`, beweise: "Der Beleg liegt im Papierkorb.", fehlt: "Nichts, wenn das Entfernen richtig war.", gesten: geste(G.herstellen),
    }));
  }
  if (ohneStunden) L.fehlt("Ende der Schichten (Stunden)");
  const heutig = alt || lesenInnenKraftstoff(L.q, { profil, heute, kw, rechte, selbst });
  const alle = mitBestand(ordnen(objekte), heutig, { raeume: RAEUME, gleich: (id) => id.replace(/^beleg:/, "anfrage:") }).map((o) => {
    const l = liste(o.enthaelt).map((id) => (o.id === id ? null : frueher.get(id))).filter(Boolean).sort((x, y) => y.tag.localeCompare(x.tag)); if (!l.length) return o;
    return { ...o, bedingungen: [...o.bedingungen, ...l.slice(0, FRUEHER_MAX).map((x) => x.zeile), l.length > FRUEHER_MAX && bed("frueher", `${l.length - FRUEHER_MAX} ältere Anfragen stehen hier nicht einzeln`, null)].filter(Boolean) };
  });
  return gebaeude({ domaene: DOMAENE, frage: FRAGE, kw: g ? g.kw : null, objekte: alle, nichtGelesen: L.nichtGelesen }, { plan: PLAN, alt: heutig });
}
