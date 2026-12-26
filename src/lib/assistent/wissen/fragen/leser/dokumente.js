// JOSAN · Fragen des Katalogs : DOKUMENTE (dok-f1 … dok-f5). Les calculs sont ceux du Datencenter, de l'Audit-Mappe et de la Dokumentation.
// Ni paie ni santé : les catégories « Lohnabrechnungen » et « Krank- & Urlaubsnachweise » et les pièces médicales ne sortent pas de la source (fragen-quellen/dokumente.js).
import { auftragNr } from "./werWann1226.js";
import { filtereDokumente, katMeta } from "../../../../../modules/datencenter/logic.js";
import { ZIEL_ART_LABEL, ZEIGER_ROLLE_LABEL, zielNamen, zielWort } from "../../../../../modules/datencenter/blicke.js";
import { baustellenAusWochen, wochenBefunde } from "../../../../../modules/audit/mappeQuellen.js";
import { ketteFuer, MAILLON_STAND } from "../../../../audit/auditMappe.js";
import { zeigerBeweisend, zeigerOffen } from "../../../../dokument/register.js";
import { ABTEILUNGEN, abteilungenFuer } from "../../../../../modules/dokumentation/logic.js";
import { satz, zahlWort, datum, txt, liste, tagVon, einmal, zeitraum, inZeit, istOrt, rueckfrage, nichtGelesen, wochenIn, wochenJeBaustelle, plusTage } from "../werkzeug.js";
import { postfachLn } from "../../../../../modules/dateien/logic.js"; import { isoDay } from "../../../../dates.js";
import { verlaufZeile, istAenderung } from "./planung.js";
import { abteilungIn } from "./koordination.js";
import { imBereichVerwaltung } from "../../verlaufVerwaltung1224.js";
import { gleicherName } from "../../../../format.js"; import { BUERO_PROFILE } from "../../szenario.js";

const DC = { view: "datencenter" };
const glatt = (s) => txt(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ß/g, "ss").replace(/ı/g, "i").replace(/ł/g, "l");
/** Les mots de la question elle-même : ils ne nomment aucun document (six langues). */
const LEER = new Set(("wo liegt liegen ist sind finde finden ich mir zeig zeige bitte das der die den dem des ein eine einen einem einer von vom fur mit und oder was beweist beweisen beweis belegt nachweist bestimmtes bestimmte bestimmten dokument dokumente dokumenten unterlage unterlagen datei dateien papier abgelegt gespeichert welches welche im in am an auf zu zum zur bei "
  + "ou est sont se trouve trouver le la les un une des du de document documents fichier prouve que quoi pour moi "
  + "where is the find a an file does prove what of for me my "
  + "nerede belge belgesi bir bu ne neyi kanitlar dosya hangi "
  + "gdzie jest lezy dokument dokumenty co dowodzi udowadnia plik ten ta to "
  + "unde este se afla documentul documente ce dovedeste fisier un o").split(" "));
const suchWoerter = (x) => { const w = glatt(x.f.text).split(/[^a-z0-9.-]+/).map((y) => y.replace(/^[.-]+|[.-]+$/g, "")).filter((y) => y.length > 2 && !LEER.has(y)); return w.length ? einmal(w) : [x.f.person, x.f.fahrzeug, x.f.baustelle, x.f.haus].filter(Boolean); };
/** Les pièces qui portent tous les mots trouvables ; un mot que rien ne porte se dit. */
function suchen(x) {
  const worte = suchWoerter(x), docs = liste(x.q.dokArchiv.docs).map((d) => ({ ...d, name: txt(d.name) })), sucht = docs.map((d) => ({ id: d.id, name: glatt(d.name), bezug: glatt(d.bezug), wer: glatt(d.wer), kategorie: d.kategorie, d }));
  const treffen = (l, w) => filtereDokumente(l, { suche: glatt(w) }), gut = worte.filter((w) => treffen(sucht, w).length), fremd = worte.filter((w) => !gut.includes(w));
  let l = gut.length ? sucht : []; for (const w of gut) l = treffen(l, w);
  return { worte, fremd, l: l.map((y) => y.d).sort((a, b) => txt(b.datum).localeCompare(txt(a.datum))) };
}
const tot = (x) => (x.q.dokArchiv.fehlt ? `${zahlWort(x.q.dokArchiv.fehlt, "Ablage war", "Ablagen waren")} gerade nicht lesbar.` : "");
const OHNE = "Lohn- und Gesundheitsdokumente suche ich hier nicht.";
/** Un hinweis de la chaîne, dates en allemand ; plus de cinq jours nommés : le compte suffit. */
const isoDeutsch = (s) => ((txt(s).match(/\d{4}-\d{2}-\d{2}/g) || []).length > 5 ? txt(s).split(":")[0] : txt(s)).replace(/\d{4}-\d{2}-\d{2}/g, (m) => datum(m)).replace(/\s*—\s*/g, ", ");

/** Les mots d'une Abteilung de la Dokumentation que le chat ne connaît pas. */
const MEHR = { statistik: "statisti", projekte: "projekt|projet|project", qualitaet: "qualitat|qm\\b|qualite|quality|kalite|jakosc", koordination: "koordinat|teamleit|coordinat", bestaetigung: "bestatigung|confirmation", durchfuehrung: "durchfuhrung|execution", unternehmen: "unternehmen|firma|company|entreprise" };
function dokuAbteilung(text) {
  const t = glatt(text); if (!t) return null;
  const id = Object.keys(MEHR).find((k) => new RegExp(`\\b(${MEHR[k]})`).test(t)) || (abteilungIn(text) || {}).id;
  return ABTEILUNGEN.find((a) => a.id === id) || null;
}

export { imBereichVerwaltung };
/** Recht 6 : wen ein Eintrag betrifft, mit Namen ; eine Kennung ohne Namen wird nicht gezeigt. */
const betroffen = (x, e) => { const id = txt(e.maId) || txt(e.ref), m = liste(x.leute).find((y) => txt(y.id) && txt(y.id) === id); return (m && txt(m.name)) || txt(e.maName); };
const betrifft = (x, e, person) => { const n = betroffen(x, e); return n ? gleicherName(n, person) : txt(person).toLowerCase().split(/\s+/).filter((w) => w.length >= 3).every((w) => txt(e.ref).toLowerCase().includes(w)); };
const KENNUNG = /^[a-z0-9:_-]*(?:\d|[-_:])[a-z0-9:_-]*$|^[a-z]{2,}[a-z0-9_]*:\S|[|=]/i;   // 25.12 : auch « gx:…|block=4 » ist ein Schlüssel, kein Text
const vwZeile = (x, e) => { const n = betroffen(x, e), ref = n || (KENNUNG.test(txt(e.ref)) && !/^kw ?\d+$/i.test(txt(e.ref)) ? "" : txt(e.ref)); return verlaufZeile({ ...e, ref: [ref, e.von ? `Urlaub ${datum(e.von)}${e.bis && e.bis !== e.von ? ` bis ${datum(e.bis)}` : ""}` : ""].filter(Boolean).join(", ") }); };
const VW_THEMA = [[/urlaub/i, "Urlaub"], [/schulung|unterweisung/i, "Schulungen"], [/psa|schutzkleidung|schutzausrüstung/i, "PSA"], [/unterkunft|quartier/i, "Unterkunft"], [/dokument|nachweis|unterlage|papier/i, "Dokumente"]];

/** K7 26.12 (Z0, r24 ; COORD : Wily sagt, was der Schirm der Person zeigt, nicht mehr) : die Einsatzleitung hat die Audit-Mappe nicht, aber das Baustellen-Postfach. Dieselbe Rechnung wie dort (postfachLn) : je Einsatztag der Leistungsnachweis. */
export function ausPostfach(x) {
  const ziel = { view: "postfach" }, M = x.q.lnMagazin, z = x.f.baustelle && !x.f.zeit.genannt ? null : zeitraum(x.f), je = new Map();
  for (const w of z ? wochenIn(x, z) : x.weeks) liste(w && w.blocks).forEach((b, bi) => {
    const ort = liste(b && b.titles).map(txt).find((t) => t && istOrt(x, t)); if (!ort) return;
    for (const t of postfachLn(w, bi, M.lnState, M.dokumente).tage) { const iso = t.dd ? isoDay(t.dd) : ""; if (!iso || t.storniert || iso >= x.heute || (z && !inZeit(iso, z))) continue; const e = je.get(ort) || { ort, n: 0, ln: [] }; e.n += 1; if (!t.ln) e.ln.push(iso); je.set(ort, e); }
  });
  const l = [...je.values()].sort((a, b) => b.ln.length - a.ln.length || a.ort.localeCompare(b.ort)), fehlt = l.filter((e) => e.ln.length), wo = [z ? z.wort : "", x.f.baustelle || ""].filter(Boolean).join(", "), grenze = "So steht es im Baustellen-Postfach, für Tage bis gestern. Weitere Unterlagen prüft das Qualitätsmanagement.";
  if (!l.length) return satz(`${wo}: Bis gestern war dort kein Einsatztag, für den ein Papier fehlen kann.`, [], { ziel, grenze });
  const tage = (e) => { const t = [...e.ln].sort(); return `${t.slice(-6).map(datum).join(", ")}${t.length > 6 ? ` und ${zahlWort(t.length - 6, "früherer Tag", "frühere Tage")}` : ""}`; }, n = fehlt.reduce((s, e) => s + e.ln.length, 0);
  return satz(n ? `${wo}: ${zahlWort(n, "Leistungsnachweis fehlt", "Leistungsnachweise fehlen")}.` : `${wo}: Kein Leistungsnachweis fehlt.`, fehlt.map((e) => ({ text: `${e.ort}: ${tage(e)}`, ziel })), { ziel, grenze });
}

export const DOKUMENTE = {
  "dok-f1": {
    titel: "Fehlende Dokumente", quelle: "Audit-Mappe (Nachweise je Baustelle)", braucht: ["dokMappe", "plan"], auch: ["auditmappe"], ansichtFrei: ["einsatzleiter"], brauchtFuer: { einsatzleiter: ["lnMagazin", "plan"] },
    leser(x) {
      if (x.drole === "einsatzleiter") return ausPostfach(x);
      const Q = x.q.dokMappe, ziel = { view: "auditmappe" }, alle = liste(baustellenAusWochen(Q.weeks));
      const wochen = wochenJeBaustelle(Q.weeks, (l) => liste(baustellenAusWochen(l)).map((b) => b.aNummer)), kette = (b) => ketteFuer(b, wochenBefunde({ ...Q, weeks: wochen(b.aNummer), aNummer: b.aNummer, stichtag: x.heute, jetzt: x.jetzt }));
      const fehlend = (k) => k.glieder.filter((g) => g.stand === MAILLON_STAND.FEHLT), offen = (k) => k.glieder.filter((g) => g.stand === MAILLON_STAND.UNGEMESSEN).map((g) => g.wort);
      if (x.f.baustelle) {
        const l = alle.filter((b) => istOrt(x, b.name)).map(kette); if (!l.length) return satz(`${x.f.baustelle} steht in keiner lesbaren Woche.`, [], { ziel });
        const f = l.flatMap((k) => fehlend(k).map((g) => ({ ...g, nr: k.aNummer }))), un = einmal(l.flatMap(offen));
        const grenze = un.length ? `Nicht gemessen: ${un.join(", ")}.` : undefined;
        if (!f.length) return satz(`${x.f.baustelle}: Kein gemessener Nachweis fehlt.`, [], { ziel, grenze });
        return satz(`${x.f.baustelle}: ${zahlWort(f.length, "Nachweis fehlt oder ist unvollständig", "Nachweise fehlen oder sind unvollständig")}.`, f.map((g) => ({ text: `${g.wort}${l.length > 1 ? ` (${g.nr})` : ""}${g.hinweis ? `: ${isoDeutsch(g.hinweis)}` : ""}`, ziel })), { ziel, grenze });
      }
      const z = zeitraum(x.f), da = new Set(wochenIn(x, z).flatMap((w) => liste(baustellenAusWochen([w]))).filter((b) => b.von <= z.bis && b.bis >= z.von).map((b) => b.aNummer + "|" + b.name));
      const l = alle.filter((b) => da.has(b.aNummer + "|" + b.name)).map((b) => ({ b, f: fehlend(kette(b)) })).filter((y) => y.f.length).sort((a, b) => b.f.length - a.f.length || txt(a.b.name).localeCompare(txt(b.b.name)));
      const grenze = "Nenne eine Baustelle, dann sage ich auch, was nicht gemessen ist.";
      if (!da.size) return satz(`${z.wort}: Keine Baustelle im Plan.`, [], { ziel });
      return satz(l.length ? `${z.wort}: Bei ${zahlWort(l.length, "Baustelle", "Baustellen")} fehlen Nachweise.` : `${z.wort}: Bei keiner Baustelle fehlt ein gemessener Nachweis.`, l.map(({ b, f }) => ({ text: `${txt(b.name) || b.aNummer}: ${f.map((g) => g.wort).join(", ")}`, ziel })), { ziel, grenze });
    },
  },
  "dok-f2": {
    titel: "Dokument finden", quelle: "Datencenter", braucht: ["dokArchiv"],
    leser(x) {
      const { worte, fremd, l } = suchen(x), grenze = [fremd.length && l.length ? `Dazu passt kein Dokument: ${fremd.join(", ")}.` : "", tot(x), OHNE].filter(Boolean).join(" ");
      if (!worte.length) return rueckfrage("Welches Dokument suchst du? Nenne den Namen, eine Person, ein Fahrzeug oder eine Baustelle.");
      const art = fremd.find((w) => /(?:plan|vertrag|anweisung|zeugnis|protokoll|konzept)$/iu.test(w)); if (art && l.length) return satz(`„${art.charAt(0).toUpperCase()}${art.slice(1)}“: Dazu finde ich kein Dokument.`, l.slice(0, 3).map((d) => ({ text: `Dazu liegt nur: ${d.name}`, ziel: DC })), { ziel: DC, grenze: [tot(x), OHNE].filter(Boolean).join(" ") });   // S1 25.12 : nach einem Plan gefragt, ist ein Leistungsnachweis derselben Baustelle keine Antwort
      if (!l.length) return satz(`Zu « ${worte.join(" ")} » finde ich kein Dokument.`, [], { ziel: DC, grenze });
      const kat = (d) => katMeta(d.kategorie).label, zeile = (d) => ({ text: `${d.name}: ${kat(d)}${d.bezug ? `, ${d.bezug}` : ""}${datum(d.datum) ? `, vom ${datum(d.datum)}` : ""}`, ziel: DC });
      return satz(l.length === 1 ? `${l[0].name} liegt im Datencenter unter « ${kat(l[0])} ».` : `${l.length} Dokumente passen, sie liegen im Datencenter unter ${einmal(l.map(kat)).map((k) => `« ${k} »`).join(", ")}.`, l.map(zeile), { ziel: DC, grenze });
    },
  },
  "dok-f6": {   // ein Dokument ohne Bezug : keine Person, keine Baustelle, kein Fahrzeug steht dabei
    titel: "Dateien ohne Zuordnung", quelle: "Datencenter", ansicht: "datencenter", braucht: ["dokArchiv"],
    leser(x) {
      const l = liste(x.q.dokArchiv.docs).filter((d) => !txt(d.bezug) || /^(ohne |unbekannt|nicht zugeordnet|–|—|-$)/i.test(txt(d.bezug))).sort((a, b) => txt(b.datum).localeCompare(txt(a.datum)));
      return satz(l.length ? `${zahlWort(l.length, "Datei ist", "Dateien sind")} im Datencenter nicht zugeordnet.` : "Alle Dateien im Datencenter sind zugeordnet.", l.map((d) => ({ text: `${txt(d.name)}: ${katMeta(d.kategorie).label}${datum(d.datum) ? `, vom ${datum(d.datum)}` : ""}`, ziel: DC })), { ziel: DC, max: 20, grenze: [tot(x), OHNE, "Scans von Leistungsnachweisen ohne Baustelle zeigt das Postfach."].filter(Boolean).join(" ") });
    },
  },
  "dok-f7": {
    titel: "Neue Dateien", quelle: "Datencenter", ansicht: "datencenter", braucht: ["dokArchiv"],
    leser(x) {
      const z = zeitraum(x.f, "tag"), l = liste(x.q.dokArchiv.docs).filter((d) => inZeit(tagVon(d.datum), z)).sort((a, b) => txt(b.datum).localeCompare(txt(a.datum))), ohne = liste(x.q.dokArchiv.docs).filter((d) => !tagVon(d.datum)).length;
      return satz(`${z.wort}: ${l.length ? zahlWort(l.length, "Datei ist", "Dateien sind") : "Keine Datei ist"} dazugekommen.`, l.map((d) => ({ text: `${txt(d.name)}: ${katMeta(d.kategorie).label}${txt(d.bezug) ? `, ${txt(d.bezug)}` : ""}${txt(d.wer) ? `, von ${txt(d.wer)}` : ""}`, ziel: DC })), { ziel: DC, max: 20, grenze: [ohne ? `Bei ${zahlWort(ohne, "Datei", "Dateien")} fehlt das Datum.` : "", tot(x), OHNE].filter(Boolean).join(" ") });
    },
  },
  "dok-f3": {
    titel: "Änderungen", quelle: "Verlauf", braucht: ["verlauf"], gern: ["projekteListe"], gernNur: { projekteListe: ["chefin", "master"] }, gernNicht: (n, f) => n === "projekteListe" && !auftragNr(f && (f.roh || f.text)), ansichtFrei: ["verwaltung"],   // Chef 24.12., 18:44, Recht 6 : die Verwaltung sieht die Änderungen IHRES Bereichs und den Verlauf einer Person darin ; nie Lohn, nie Gesundheit (der Filter unten)
    leser(x) {
      const vw = x.drole === "verwaltung", ueber = !vw && !!x.f.person && /^verlauf\b/.test(txt(x.f.text)), ziel = { view: vw ? "dokumente" : "verlauf" }, g = x.f.zeit.genannt, seit = g === "tag" && /\bseit\b/i.test(txt(x.f.roh)) ? { von: x.f.zeit.tag, bis: x.heute, wort: `Seit ${datum(x.f.zeit.tag)}` } : null, z = seit || (g ? zeitraum(x.f) : vw || ueber ? { von: plusTage(x.heute, -30), bis: x.heute, wort: "Letzte 30 Tage" } : { von: plusTage(x.heute, -1), bis: plusTage(x.heute, -1), wort: datum(plusTage(x.heute, -1)) }), thema = vw ? VW_THEMA.find(([re]) => re.test(txt(x.f.roh))) : null;
      const l = liste(x.q.verlauf).filter((e) => istAenderung(e) && inZeit(tagVon(e.ts), z) && (vw ? imBereichVerwaltung(e) && (!x.f.person || gleicherName(txt(e.akteur), x.f.person) || betrifft(x, e, x.f.person)) && (!thema || thema[0].test(`${txt(e.domaene)} ${txt(e.aktion)} ${txt(e.art)}`)) : ueber ? betrifft(x, e, x.f.person) || gleicherName(txt(e.akteur), x.f.person) : !x.f.person || gleicherName(txt(e.akteur), x.f.person))).sort((a, b) => txt(b.ts).localeCompare(txt(a.ts))), wer = einmal(l.map((e) => e.akteur));
      if (vw) {
        const zu = `${thema ? `, ${thema[1]}` : ""}${x.f.person ? ` zu ${x.f.person}` : ""}`;
        const grenze = "Nur dein Bereich: Personal, Dokumente, Schulungen, Urlaub, Kosten, PSA, Unterkunft. Lohn und Gesundheit nenne ich hier nicht.";
        if (!l.length) return satz(`${z.wort}: In deinem Bereich steht keine Änderung${x.f.person ? ` zu ${x.f.person}` : ""}${thema ? ` (${thema[1]})` : ""} im Verlauf.`, [], { ziel, grenze });
        return satz(`${z.wort}: ${zahlWort(l.length, "Änderung", "Änderungen")} in deinem Bereich${zu}.`, l.map((e) => ({ text: vwZeile(x, e), ziel })), { ziel, grenze });
      }
      if (ueber) {   // Z0 24.12 : « Verlauf von … » : was diese Person betrifft oder was sie selbst getan hat
        const grenze = "Änderungen am Lohn nenne ich hier nicht."; if (!l.length) return satz(`${z.wort}: Zu ${x.f.person} steht keine Änderung im Verlauf.`, [], { ziel, grenze });
        return satz(`${z.wort}: ${zahlWort(l.length, "Änderung", "Änderungen")} zu ${x.f.person}.`, l.map((e) => ({ text: vwZeile(x, e), ziel })), { ziel, grenze });
      }
      if (!l.length) return satz(`${z.wort}: Im Verlauf steht keine Änderung${x.f.person ? ` von ${x.f.person}` : ""}.`, [], { ziel });
      return satz(`${z.wort}: ${zahlWort(l.length, "Änderung", "Änderungen")}${wer.length ? ` von ${wer.length <= 3 ? wer.join(", ") : `${wer.length} Personen`}` : ""}.`, l.map((e) => ({ text: vwZeile(x, e), ziel })), { ziel, grenze: "Änderungen am Lohn nenne ich hier nicht. Verschickte Mitteilungen zählen nicht mit." });
    },
  },
  "dok-f8": {   // Z0 24.12 (A6) : « Was habe ich heute gemacht? » nannte die offenen Aufgaben
    titel: "Was du gemacht hast", quelle: "Verlauf (nur deine Einträge)", braucht: ["meinVerlauf"], ansichtFrei: BUERO_PROFILE,
    leser(x) {
      const q = x.q.meinVerlauf, z = zeitraum(x.f, "tag"), ziel = x.menu.includes("verlauf") ? { view: "verlauf" } : undefined;
      if (q.ohneNamen) return { ...satz("Dein Konto hat keinen eigenen Namen. Deshalb kann ich deine Einträge nicht von anderen trennen.", [], { ziel }), gemessen: false };
      const l = liste(q.liste).filter((e) => inZeit(tagVon(e.ts), z)).sort((a, b) => txt(b.ts).localeCompare(txt(a.ts))), grenze = `Gezählt ist, was du in der App gespeichert hast. Nur Angesehenes steht hier nicht, Änderungen am Lohn nenne ich nicht. Was die App dabei selbst mitschreibt, zählt mit.${q.gleich ? " Noch jemand im Büro heißt so wie du: Seine Einträge können dabei sein." : ""}`;
      if (!l.length) return satz(`${z.wort}: Von dir steht nichts im Verlauf.`, [], { ziel, grenze });
      const gleiche = [...l.reduce((m, e) => { const k = `${e.aktion}|${KENNUNG.test(txt(e.ref)) ? "" : e.ref}`, d = m.get(k); if (d) d.n += 1; else m.set(k, { ...e, n: 1 }); return m; }, new Map()).values()];   // dieselbe Sache mehrmals : eine Zeile, die letzte Uhrzeit
      return satz(`${z.wort}: Du hast ${zahlWort(l.length, "Änderung", "Änderungen")} gemacht.`, gleiche.map((e) => ({ text: `${verlaufZeile({ ...e, ref: KENNUNG.test(txt(e.ref)) && !/^kw ?\d+$/i.test(txt(e.ref)) ? "" : e.ref, akteur: "" })}${e.n > 1 ? `, ${e.n} Mal` : ""}`, ziel })), { ziel, grenze });
    },
  },
  "dok-f4": {
    titel: "Was ein Dokument beweist", quelle: "Datencenter (bestätigte Zuordnungen im Dokumentregister)", braucht: ["dokArchiv", "dokRegister"],
    leser(x) {
      const { worte, fremd, l } = suchen(x), grenze = [tot(x), OHNE].filter(Boolean).join(" ");
      if (!worte.length) return rueckfrage("Welches Dokument meinst du? Nenne den Namen, eine Person oder eine Baustelle.");
      if (!l.length) return satz(`Zu « ${worte.join(" ")} » finde ich kein Dokument.`, [], { ziel: DC, grenze });
      if (l.length > 1) return rueckfrage(`Das passt auf ${l.length} Dokumente. Welches meinst du?`, einmal(l.map((d) => d.name)));
      const d = l[0], { fichen, zeiger } = x.q.dokRegister, fiche = liste(fichen).find((y) => liste(y.quelleIds).includes(txt(d.id))) || null, name = zielNamen({ personen: x.leute, weeks: x.weeks });
      const Z = fiche ? liste(zeiger).filter((y) => y.wurzel === fiche.wurzel && zeigerOffen(y)) : [], fest = Z.filter(zeigerBeweisend), vor = Z.length - fest.length;
      const wort = (y) => `${ZEIGER_ROLLE_LABEL[y.rolle] || "gehört zu"}: ${ZIEL_ART_LABEL[y.ziel.art] || "Eintrag"} ${zielWort(y.ziel, name)}${y.zeitraum && datum(y.zeitraum.von) ? `, ${datum(y.zeitraum.von)}${datum(y.zeitraum.bis) ? ` bis ${datum(y.zeitraum.bis)}` : ""}` : ""}`;
      const dazu = [vor ? `${zahlWort(vor, "Zuordnung ist", "Zuordnungen sind")} nur vorgeschlagen und ${vor === 1 ? "beweist" : "beweisen"} noch nichts.` : "", fremd.length ? `Dazu passt kein Dokument: ${fremd.join(", ")}.` : "", grenze].filter(Boolean).join(" ");
      if (!fest.length) return satz(`Für ${d.name} ist keine bestätigte Zuordnung eingetragen, also kein Beweis.`, d.bezug ? [{ text: `Abgelegt unter « ${katMeta(d.kategorie).label} », ${d.bezug}`, ziel: DC }] : [], { ziel: DC, grenze: dazu });
      const beweis = fest.filter((y) => ["weistNach", "decktSchichten"].includes(y.rolle));
      return satz(beweis.length ? `${d.name} ${wort(beweis[0]).replace(": ", " ")}${beweis.length > 1 ? ` und ${beweis.length - 1} mehr` : ""}.` : `${d.name} ist zugeordnet, weist aber selbst nichts nach.`, fest.map((y) => ({ text: wort(y), ziel: DC })), { ziel: DC, grenze: dazu });
    },
  },
  "dok-f5": {
    titel: "Dokumentation einer Abteilung", quelle: "Dokumentation (abgelegte Bücher der Abteilungen)", braucht: ["dokBuecher"],
    leser(x) {
      const ziel = { view: "dokumentation" }, darf = abteilungenFuer(x.drole), a = dokuAbteilung(x.f.text), B = liste(x.q.dokBuecher).filter((e) => darf.some((y) => y.id === e.abteilungId));
      const zeile = (e) => ({ text: `${txt(e.nummer)}: ${txt(e.titel) || txt(e.zeitraum) || "Buch"}${e.version > 1 ? `, Fassung ${e.version}` : ""}${datum(tagVon(e.erstelltAm)) ? `, abgelegt am ${datum(tagVon(e.erstelltAm))}` : ""}`, ziel });
      if (a && !darf.some((y) => y.id === a.id)) return { gemessen: false, recht: true, kopf: `Die Dokumentation von ${a.label} gehört nicht zu deinem Bereich.`, zeilen: [], ziel };
      if (a) { const l = B.filter((e) => e.abteilungId === a.id); return satz(l.length ? `${a.label} hat ${zahlWort(l.length, "abgelegtes Buch", "abgelegte Bücher")}, das neueste vom ${datum(tagVon(l[0].erstelltAm))}.` : `${a.label} hat noch keine abgelegte Dokumentation.`, l.map(zeile), { ziel }); }
      const je = darf.map((y) => ({ y, l: B.filter((e) => e.abteilungId === y.id) })), mit = je.filter((y) => y.l.length), ohne = je.filter((y) => !y.l.length).map((y) => y.y.label);
      return satz(`${mit.length} von ${zahlWort(je.length, "Abteilung", "Abteilungen")} ${mit.length === 1 ? "hat" : "haben"} eine abgelegte Dokumentation.`, mit.map(({ y, l }) => ({ text: `${y.label}: ${zahlWort(l.length, "Buch", "Bücher")}, das neueste vom ${datum(tagVon(l[0].erstelltAm))}`, ziel })), { ziel, ...(ohne.length ? { grenze: `Noch nichts abgelegt: ${ohne.join(", ")}.` } : {}) });
    },
  },
};
