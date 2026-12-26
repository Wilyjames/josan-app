// JOSAN · WAS SMART KANN, BEI JOSAN ERFRAGT (S1, 24.12.2026 ; ordre du Chef : « tout Smart dans le Josan-Assistent »). PUR.
// sm-f16 Audit-Probe · sm-f13 Nicht zugeordnet · sm-f14 Beim letzten Mal · sm-f15 Fälle ohne Urteil (Unterkunft) · sm-f8 Auftragsbuch · sm-f9 Fachbegriff · sm-f10 Verbunden · sm-f11 Was abläuft · sm-f12 Offen zu einer Baustelle · sm-f1 Dossiers · sm-f2 Wörterbuch · sm-f3 Daueraufträge · sm-f4 Gedächtnis (Verlauf, Favoriten, Wachen) · sm-f5 Staffelstab · sm-f6 KI · sm-f7 was Josan per Satz noch nicht tut : wo es geht.
// Jede Liste ist die des Bildschirms (dossierListe, dauerauftraegeLage, …) ; nichts wird hier neu gezählt. Kein Recht : gesagt, mit wem. Nicht eingeschaltet : gesagt. Nie eine Null für « nicht gelesen ».
import { dossierListe } from "../../../../smart/dossierBestand.js";
import { WB_STAND, BEDEUTUNG_ART_TEXT } from "../../../../smart/woerterbuch.js";
import { dauerauftraegeLage } from "../../../dauerauftraege.js";
import { ansichtenVon, DROLE_LABEL } from "../../../../roles.js";
import { MITARBEITER } from "./mitarbeiter.js";
import { PERSONEN } from "./personen.js"; import { FUHRPARK } from "./fuhrpark.js"; import { PLANUNG } from "./planung.js"; import { LN } from "./ln.js"; import { QUALITAET } from "./qualitaet.js";
import { KRAFTSTOFF } from "./kraftstoff.js"; import { KOORDINATION } from "./koordination.js"; import { ZWILLING } from "./zwilling.js"; import { WIRTSCHAFT } from "./wirtschaft.js"; import { DOKUMENTE } from "./dokumente.js";
import { nkSichtbarFuer, nkStatus, NK_STATUS_WORT } from "../../../../audit/nichtkonformitaeten.js";
import { lektionenFuerLage } from "../../../../../modules/erfahrung/lageQuellen.js";
import { pruefungLauf, faelleAusPlan } from "../../../../../modules/unterkunft/pruefung.js"; import { regelMitKraftstoff } from "../../../../../modules/unterkunft/entscheidung.js"; import { FALL_FEHLT, fallLuecken } from "../../../../../modules/unterkunft/fehlt.js";
import { radarZusammenfassung } from "../../../../../modules/smart/radarRepository.js";
import { FACH_WORTE } from "../../../gesprochenSmart1224.js";
import { darfFrage } from "../index.js";   // im Kreis, aber erst beim Aufruf gebraucht
import { satz, zahlWort, datum, txt, liste, tagVon, zeitpunkt, rueckfrage, nichtGelesen, plusTage, schichtenIn, istOrt, istPerson, einmal, zaehlen, tagWort, uhr, ohnePlan } from "../werkzeug.js";

const LAGE = { view: "lage" }, JOSAN = null, WB = { view: "assistent", anker: "woerterbuch.tor" };   // JOSAN : man ist schon auf diesem Bildschirm, kein Knopf
const art = (x) => (/^(?:⇢\S+\s+)?([a-z]+)/.exec(txt(x.f.text)) || [])[1] || "";
const WT = ["Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag", "Sonntag"];
const rhythmus = (r) => (!r ? "ohne Rhythmus" : r.taeglich ? `jeden Tag um ${r.uhrzeit}` : `jeden ${WT[r.wochentag] || "Tag"} um ${r.uhrzeit}`);
const profil = (p) => DROLE_LABEL[txt(p)] || txt(p) || "ein anderes Profil";
const aus = (was, wo) => ({ gemessen: true, leer: true, kopf: `${was} ist in dieser App nicht eingeschaltet.`, zeilen: [], grenze: wo });

/** Was Josan per Satz noch nicht selbst tut : der ehrliche Satz und die Tür dorthin. */
const WO = {
  dossieranlegen: ["Ein Dossier gehört zu einer Meldung in deiner Lage.", "Sag zum Beispiel: „Leg ein Dossier an zu Nummer 1“. Oder öffne die Lage, dort die Sache, und wähle „Dossier“.",LAGE, "Lage"],
  wortmerken: ["Ein Wort ins Wörterbuch nehme ich per Satz noch nicht auf.", "Das Wörterbuch pflegt die Administration, unten auf diesem Bildschirm.",WB, "Wörterbuch"],
  vergessen: ["Den Verlauf lösche ich per Satz nicht.", "Unter „Verlauf“ auf diesem Bildschirm steht „Verlauf leeren“.", null, ""],
  fragemerken: ["Eine Frage merke ich mir per Satz noch nicht.", "Tippe im Verlauf auf den Stern neben der Frage: Dann steht sie bei deinen Favoriten.", null, ""],
  dauerloeschen: ["Einen Dauerauftrag beende ich per Satz noch nicht.", "Unter „Daueraufträge“ auf diesem Bildschirm steht bei jedem Auftrag „Beenden“.", null, ""],
  kischalten: ["Die KI schalte ich per Satz nicht um.", "Der Schalter steht in der Lage, für die Profile, die ihn bedienen dürfen.",LAGE, "Lage"],
  spaeter: ["Eine Sache lege ich per Satz noch nicht auf später.", "In deiner Lage hat jede Sache den Knopf „Später“.",LAGE, "Lage"],
  uebergeben: ["Eine Sache übergebe ich per Satz noch nicht.", "Sag mir: „Frag die Einsatzleitung, ob …“. Dann geht die Frage dorthin und die Antwort kommt zu dir zurück. Ein Dossier gibst du in der Lage weiter.",LAGE, "Lage"],
  betrag: ["Welchen Betrag meinst du?", "Nenne die Person und den Monat, die Rechnung oder die Baustelle. Zum Beispiel: „Wie setzt sich der Lohn von … im November zusammen?“", null],
  herkunft: ["Welche Zahl meinst du?", "Unter jeder Antwort steht „Warum?“ und „Zur Quelle“. Frag mich die Zahl noch einmal, dann zeige ich, woraus sie gerechnet ist.", null],
};

/** Ein Teil einer zusammengesetzten Antwort : der Leser des Katalogs, mit seinem Recht und seinen Quellen. Kein Recht und nicht gelesen bleiben getrennt. */
function teil(x, id, L, quellen) {
  if (!darfFrage(id, x.kontext)) return { recht: true };
  if (quellen.some((n) => x.q[n] == null)) return { ungelesen: true };
  try { const a = L[id].leser(x); return a && a.gemessen !== false && !a.rueckfrage ? { a } : a && a.recht ? { recht: true } : { ungelesen: true }; } catch { return { ungelesen: true }; }
}
function zusammen(kopf, T, hinweis) {
  const da = T.filter((t) => t.a), ohne = T.filter((t) => t.recht).map((t) => t.name), tot = T.filter((t) => t.ungelesen).map((t) => t.name);
  if (!da.length) return tot.length ? nichtGelesen(T.map((t) => t.name).join(", "), `Gerade nicht gelesen: ${tot.join(", ")}.`) : { gemessen: false, recht: true, kopf: `${T.map((t) => t.name).join(", ")}: Das gehört nicht zu deinem Profil.`, zeilen: [] };
  const zeilen = da.flatMap((t) => [{ text: `${t.name}: ${txt(t.a.kopf)}`, ...(t.a.ziel ? { ziel: t.a.ziel } : {}) }, ...liste(t.a.zeilen).slice(0, 3).map((z) => ({ ...z, text: `· ${txt(z.text)}` }))]);
  return { gemessen: true, kopf, zeilen, grenze: [ohne.length ? `Nicht in deinem Profil: ${ohne.join(", ")}.` : "", tot.length ? `Gerade nicht gelesen: ${tot.join(", ")}. Das ist keine Null.` : "", hinweis].filter(Boolean).join(" "), ...(tot.length ? { nochmal: true } : {}) };
}

export const SMART = {
  "sm-f1": {
    titel: "Dossiers", quelle: "Dossiers der Lage", ansicht: "assistent", braucht: ["smartDossiers"],
    leser(x) {
      const d = dossierListe(x.q.smartDossiers, { profil: x.drole }), t = txt(x.f.text).toLowerCase();
      if (!d.gelesen) return nichtGelesen("Dossiers", "Die Dossiers konnten gerade nicht gelesen werden.", LAGE);
      const wahl = /aufgeschoben/.test(t) ? "aufgeschoben" : /erledigt|abgeschlossen/.test(t) ? "erledigt" : "offen", l = d[wahl];
      const zeile = (z) => ({ text: `${txt(z.text) || "Dossier ohne Text"}${z.objekte.length ? ` (${z.objekte.slice(0, 2).join(", ")})` : ""}${z.aufschubBis ? `, aufgeschoben bis ${datum(z.aufschubBis)}` : ""}${z.loesungFestgestellt ? ", die Lösung ist festgestellt" : ""}`, ziel: LAGE });
      const wort = { offen: ["Dossier ist offen", "Dossiers sind offen"], aufgeschoben: ["Dossier ist aufgeschoben", "Dossiers sind aufgeschoben"], erledigt: ["Dossier ist erledigt", "Dossiers sind erledigt"] }[wahl];
      const sonst = ["offen", "aufgeschoben", "erledigt"].filter((k) => k !== wahl && d.zahlen[k]).map((k) => `${d.zahlen[k]} ${k}`).join(", ");
      return satz(l.length ? `${zahlWort(l.length, ...wort)}.` : `Kein Dossier ist ${wahl}.`, l.map(zeile), { ziel: LAGE, max: 8, grenze: `${sonst ? `Außerdem: ${sonst}. ` : ""}Du siehst die Dossiers, die du geöffnet hast, die dir übergeben wurden oder deren Sache bei deinem Profil liegt.` });
    },
  },
  "sm-f2": {
    titel: "Wörterbuch der Firma", quelle: "Wörterbuch der Firma", ansicht: "assistent", braucht: ["smartWoerter"],
    leser(x) {
      const l = liste(x.q.smartWoerter).filter((e) => e && e.stand === WB_STAND.ANGENOMMEN), offen = liste(x.q.smartWoerter).filter((e) => e && e.stand === WB_STAND.VORGESCHLAGEN).length;
      const grenze = `${offen ? `${zahlWort(offen, "Vorschlag wartet", "Vorschläge warten")} auf die Administration. ` : ""}Dazu kenne ich jeden Namen aus den Stammdaten und dem Wochenplan. Neue Wörter nimmt die Administration auf.`;
      if (!l.length) return satz("Im Wörterbuch der Firma steht noch kein Wort.", [], { ...(x.drole === "master" ? { ziel: WB } : {}), grenze });
      return satz(`Im Wörterbuch der Firma ${l.length === 1 ? "steht 1 Wort" : `stehen ${l.length} Wörter`}.`, l.map((e) => ({ text: `„${txt(e.wort)}“ heißt ${BEDEUTUNG_ART_TEXT[txt(e.bedeutung && e.bedeutung.art)] || "Name"} ${txt(e.bedeutung && e.bedeutung.name)}` })), { ...(x.drole === "master" ? { ziel: WB } : {}), max: 12, grenze });
    },
  },
  "sm-f3": {
    titel: "Daueraufträge", quelle: "Daueraufträge von Wily", ansicht: "assistent", braucht: ["smartDauer"],
    leser(x) {
      const L = dauerauftraegeLage(x.q.smartDauer.liste, { jetzt: x.jetzt }), weg = art(x) === "beenden";
      if (!L) return nichtGelesen("Daueraufträge", "Die Liste der Daueraufträge konnte gerade nicht gelesen werden.");
      const dran = new Set(L.faellig.map((f) => f.auftrag && f.auftrag.id)), pause = L.jeStand.pausiert || 0;
      const grenze = `${pause ? `${zahlWort(pause, "Dauerauftrag ist", "Daueraufträge sind")} angehalten. ` : ""}${weg ? WO.dauerloeschen.slice(0, 2).join(" ") : "Einen neuen legst du so an: „Jeden Montag um 8 Uhr: Zeig mir die offenen Posten“. Wily bereitet ihn vor, ausgeführt wird erst nach deinem Ja."}${x.q.smartDauer.geraet ? " Die Liste liegt auf diesem Gerät." : ""}`;
      if (!L.aktiv.length) return satz("Es läuft kein Dauerauftrag.", [], { grenze });
      return satz(`${zahlWort(L.aktiv.length, "Dauerauftrag läuft", "Daueraufträge laufen")}${dran.size ? `, ${dran.size === 1 ? "einer ist" : `${dran.size} sind`} jetzt fällig` : ""}.`,
        L.aktiv.map((a) => ({ text: `${rhythmus(a.rhythmus)}: ${txt(a.satz)}${dran.has(a.id) ? " (jetzt fällig)" : a.naechster ? `, das nächste Mal am ${zeitpunkt(a.naechster)}` : ""}` })), { max: 10, grenze });
    },
  },
  "sm-f4": {
    titel: "Gedächtnis von Wily", quelle: "Verlauf, Favoriten und Erinnerungen von Wily", ansicht: "assistent", braucht: ["smartGedaechtnis"],
    leser(x) {
      const G = x.q.smartGedaechtnis, was = art(x);
      if (was === "zuletzt") {
        if (!Array.isArray(G.verlauf)) return nichtGelesen("Verlauf", "Der Verlauf konnte gerade nicht gelesen werden.");
        const l = G.verlauf.filter((e) => e && txt(e.text) && !/^was habe ich|verlauf/i.test(txt(e.text)));
        if (!l.length) return satz("In deinem Verlauf steht noch keine Frage.", [], { grenze: "Der Verlauf behält deine Fragen 90 Tage." });
        return satz(`Zuletzt hast du gefragt: „${txt(l[0].text)}“${l[0].zeit ? ` (${zeitpunkt(l[0].zeit)})` : ""}.`, l.slice(1, 8).map((e) => ({ text: `${tagVon(e.zeit) === x.heute ? "heute" : datum(tagVon(e.zeit))}: ${txt(e.text)}` })), { grenze: "Alle Fragen stehen unter „Verlauf“ auf diesem Bildschirm." });
      }
      if (!Array.isArray(G.favoriten) || !Array.isArray(G.wachen)) return nichtGelesen("Gedächtnis von Wily", "Favoriten und Erinnerungen konnten gerade nicht gelesen werden.");
      const w = G.wachen.filter((e) => e && e.stand === "offen"), n = G.favoriten.length + w.length;
      if (!n) return satz("Ich habe mir für dich noch nichts gemerkt.", [], { grenze: "Sag zum Beispiel: „Sag mir Bescheid, wenn ein Leistungsnachweis eintrifft“. Eine Frage merkst du dir mit dem Stern im Verlauf." });
      return satz(`Ich habe mir ${zahlWort(n, "Sache", "Sachen")} für dich gemerkt.`, [...w.map((e) => ({ text: `Ich achte darauf: ${txt(e.text) || txt(e.art)}` })), ...G.favoriten.map((t) => ({ text: `Favorit: ${txt(t)}` }))], { max: 12, grenze: `${Array.isArray(G.verlauf) ? `Im Verlauf ${G.verlauf.length === 1 ? "steht 1 Frage" : `stehen ${G.verlauf.length} Fragen`}. ` : ""}Über Personen merke ich mir nichts außerhalb der App.` });
    },
  },
  "sm-f5": {
    titel: "Staffelstab", quelle: "Fragen zwischen den Abteilungen (Staffelstab)", ansicht: "assistent", braucht: ["smartRelais"],
    leser(x) {
      const R = x.q.smartRelais, was = art(x);
      if (R.aus) return aus("Der Staffelstab in der Lage", "Fragen an eine andere Abteilung kommen dann über die Glocke.");
      const wartet = liste(R.wartet), meine = liste(R.meine), offen = meine.filter((m) => !m.beantwortet_am), da = meine.filter((m) => m.beantwortet_am);
      const fz = (m) => txt(m.frage).slice(0, 140), seit = (m) => (m.angelegt_am ? `, seit ${datum(tagVon(m.angelegt_am))}` : "");
      if (was === "beimir") return satz(wartet.length ? `${zahlWort(wartet.length, "Frage wartet", "Fragen warten")} auf deine Antwort.` : "Gerade wartet keine Frage einer anderen Abteilung auf dich.", wartet.map((m) => ({ text: `${profil(m.von_profil)}${txt(m.von_name) ? ` (${txt(m.von_name)})` : ""}: ${fz(m)}${seit(m)}`, ziel: LAGE })), { ziel: LAGE, max: 8, grenze: "Antworten kannst du in der Lage oder über die Glocke." });
      if (was === "antwort") {
        const wer = txt(x.f.text).toLowerCase(), nur = Object.keys(DROLE_LABEL).find((p) => wer.includes(txt(DROLE_LABEL[p]).toLowerCase())) || (/dispo|einsatzleit/.test(wer) ? "einsatzleiter" : /lohn/.test(wer) ? "lohn" : /chef|geschäftsführ/.test(wer) ? "chefin" : /lager|material/.test(wer) ? "material" : null);
        const von = (l) => (nur ? l.filter((m) => txt(m.an_profil) === nur) : l), a = von(da), o = von(offen), wen = nur ? profil(nur) : "eine andere Abteilung";
        if (!a.length) return satz(o.length ? `${wen} hat noch nicht geantwortet.` : `Du hast ${nur ? `${wen}` : "keiner anderen Abteilung"} ${nur ? "keine Frage gestellt" : "eine Frage gestellt"}, soweit ich es lese.`, o.map((m) => ({ text: `Offen bei ${profil(m.an_profil)}: ${fz(m)}${seit(m)}`, ziel: LAGE })), { ziel: LAGE, grenze: "Ich lese deine letzten 20 Fragen an andere Abteilungen." });
        return satz(`${zahlWort(a.length, "Antwort ist", "Antworten sind")} zurück${nur ? ` von ${wen}` : ""}.`, [...a.map((m) => ({ text: `${profil(m.an_profil)}${txt(m.beantwortet_name) ? ` (${txt(m.beantwortet_name)})` : ""}: ${m.ausgang === "abgelehnt" ? "abgelehnt" : m.ausgang === "erledigt" ? "erledigt" : ""}${txt(m.antwort) ? `${m.ausgang && m.ausgang !== "antwort" ? ", " : ""}„${txt(m.antwort).slice(0, 160)}“` : ""} · Frage: ${fz(m)}`, ziel: LAGE })), ...o.map((m) => ({ text: `Noch offen bei ${profil(m.an_profil)}: ${fz(m)}`, ziel: LAGE }))], { ziel: LAGE, max: 8 });
      }
      const n = wartet.length + offen.length;
      return satz(n ? `${wartet.length ? `Du bist dran: ${zahlWort(wartet.length, "Frage wartet", "Fragen warten")} auf dich.` : "Du bist gerade nicht dran."}${offen.length ? ` ${zahlWort(offen.length, "deiner Fragen liegt", "deiner Fragen liegen")} bei anderen.` : ""}` : "Gerade liegt kein Staffelstab bei dir und keiner bei anderen.",
        [...wartet.map((m) => ({ text: `Bei dir, von ${profil(m.von_profil)}: ${fz(m)}${seit(m)}`, ziel: LAGE })), ...offen.map((m) => ({ text: `Bei ${profil(m.an_profil)}: ${fz(m)}${seit(m)}`, ziel: LAGE }))], { ziel: LAGE, max: 8, grenze: "Das sind die Fragen zwischen den Abteilungen. Wer bei einer Aufgabe dran ist, sagt dir: „Was wartet auf eine andere Abteilung?“" });
    },
  },
  "sm-f6": {
    titel: "KI von Wily", quelle: "Schalter der KI", ansicht: "assistent", braucht: ["smartKi"],
    leser(x) {
      const K = x.q.smartKi, will = art(x) === "schalten";
      const grenze = `${will ? `${WO.kischalten[0]} ` : ""}${K.darf ? "Du darfst den Schalter bedienen: Er steht in der Lage." : "Den Schalter bedienen nur die Profile, denen die Administration das Recht gegeben hat."} Ohne KI verstehe ich die Sätze, die ich kenne; die Antwort kommt immer aus den Daten der App, nie aus der KI.`;
      return satz(K.an ? "Die KI ist an: Einen Satz, den ich nicht kenne, formuliert sie um." : "Die KI ist aus: Ich antworte nur auf Sätze, die ich selbst erkenne.", [], { ziel: LAGE, grenze });
    },
  },
  "sm-f8": {
    titel: "Aufträge an Wily", quelle: "Auftragsbuch von Wily", ansicht: "assistent", braucht: ["smartAuftraege"],
    leser(x) {
      const l = x.q.smartAuftraege.liste; if (!Array.isArray(l)) return nichtGelesen("Aufträge an Wily", "Das Auftragsbuch konnte gerade nicht gelesen werden.");
      const tag = (a) => tagVon(a.geaendert || a.zeit), heute = l.filter((a) => a && a.stand === "erledigt" && a.stufe !== "zeigen" && tag(a) === x.heute), offen = l.filter((a) => a && a.stand === "offen"), nurOffen = art(x) === "offen";
      const zo = offen.map((a) => ({ text: `Wartet auf dein Ja: ${txt(a.titel)}${a.zeit ? ` (seit ${datum(tagVon(a.zeit))})` : ""}` })), ze = heute.map((a) => ({ text: `Erledigt: ${txt(a.titel)}` }));
      const grenze = "Das sind die Aufträge, die du Wily gegeben hast. Was andere heute in der App erledigt haben, steht im Verlauf der Firma.";
      if (nurOffen) return satz(offen.length ? `${zahlWort(offen.length, "Auftrag wartet", "Aufträge warten")} auf dein Ja.` : "Kein Auftrag wartet auf dein Ja.", zo, { max: 8, grenze });
      return satz(heute.length ? `Heute hat Wily ${zahlWort(heute.length, "Auftrag", "Aufträge")} für dich ausgeführt.` : "Heute hat Wily noch keinen Auftrag für dich ausgeführt.", [...ze, ...zo], { max: 10, grenze: `${offen.length && !heute.length ? "" : ""}${grenze}` });
    },
  },
  "sm-f9": {   // dasselbe Glossar wie auf dem Telefon (ma-f9) ; die Regel lässt nur Wörter durch, die darin stehen
    titel: "Fachbegriff", quelle: "Glossar der App und Funktionen", ansicht: "assistent", braucht: [],
    leser(x) {
      const w = txt(x.f.text).toLowerCase(), k = Object.keys(FACH_WORTE).find((n) => new RegExp(`(?:^|[^\\p{L}])${n.toLowerCase()}(?:$|[^\\p{L}])`, "u").test(w));
      if (k) return satz(`${k}: ${FACH_WORTE[k]}`, [], { grenze: "Ein Fachwort der Bahn, kurz erklärt. Was für eure Baustelle gilt, steht im Dokument selbst." });
      const a = MITARBEITER["ma-f9"].leser(x), ohne = ({ ziel, ...r }) => r; return { ...ohne(a), zeilen: liste(a.zeilen).filter((z) => /^Funktion /.test(txt(z.text))).map(ohne), ...(a.grenze ? { grenze: "Stand des Glossars: August 2026." } : {}) }; },
  },
  "sm-f10": {   // « Verbunden » : was der Wochenplan zu einer Baustelle oder einer Person zusammenhält ; die ganze Karte bleibt in der Lage
    titel: "Verbunden", quelle: "Wochenplan (die nächsten 14 Tage)", ansicht: "assistent", braucht: ["plan"],
    leser(x) {
      const z = { von: x.heute, bis: plusTage(x.heute, 13), wort: "die nächsten 14 Tage" }, PLAN = { view: "plan" }, ort = x.f.baustelle, wer = x.f.person;
      if (!ort && !wer) return rueckfrage("Wozu soll ich dir alles zeigen? Nenne eine Baustelle oder eine Person.", einmal(schichtenIn(x, z).map((e) => txt(e.baustelle))).slice(0, 6));
      const l = schichtenIn(x, z).filter((e) => (ort ? istOrt(x, e.baustelle) : istPerson(x, e.name, e.maId))).sort((a, b) => a.iso.localeCompare(b.iso)), tage = einmal(l.map((e) => e.iso)), e0 = l[0];
      const grenze = `Das steht im Wochenplan der nächsten 14 Tage. Fahrzeug, Unterkunft, Material und Dokumente dazu zeigt „Verbunden“ auf der Karte der Sache in der Lage. Frag mich weiter, zum Beispiel: ${ort ? `„Welche Leistungsnachweise fehlen für ${ort}?“ oder „Was fehlt auf ${ort}?“` : `„Welche Nachweise von ${wer} laufen ab?“ oder „Ist ${wer} morgen frei?“`}`;
      if (!l.length) { const leer = ohnePlan(x, "Verbunden", null, PLAN); if (leer) return leer; }
      if (!l.length) return { ...satz(`${ort || wer}: in den nächsten 14 Tagen keine Schicht im Plan.`, [], { ziel: PLAN, grenze }), titel: "Wochenplan" };
      if (ort) { const kunde = einmal(l.map((e) => e.kunde)), anr = einmal(l.map((e) => e.anr)), leute = einmal(l.map((e) => e.name));
        return { ...satz(`${ort}: ${zahlWort(l.length, "Schicht", "Schichten")} an ${zahlWort(tage.length, "Tag", "Tagen")}, ${zahlWort(leute.length, "Person", "Personen")}.`, [
          ...(kunde.length || anr.length ? [{ text: `${kunde.length ? `Kunde: ${kunde.join(", ")}` : ""}${kunde.length && anr.length ? ", " : ""}${anr.length ? `A-Nummer: ${anr.join(", ")}` : ""}`, ziel: PLAN }] : []),
          { text: `Nächster Tag: ${tagWort(e0.iso)}${uhr(e0) ? `, ${uhr(e0)}` : ""}`, ziel: PLAN }, { text: `Eingeplant: ${leute.slice(0, 8).join(", ")}${leute.length > 8 ? ` und ${leute.length - 8} weitere` : ""}`, ziel: PLAN }], { ziel: PLAN, grenze }), titel: "Wochenplan" }; }
      const orte = zaehlen(l, (e) => txt(e.baustelle)), m = x.leute.find((p) => istPerson(x, p.name, p.id));
      return { ...satz(`${wer}: ${zahlWort(l.length, "Schicht", "Schichten")} in den nächsten 14 Tagen, auf ${zahlWort(orte.length, "Baustelle", "Baustellen")}.`, [
        { text: `Nächste Schicht: ${tagWort(e0.iso)}${uhr(e0) ? `, ${uhr(e0)}` : ""}, ${txt(e0.baustelle)}${txt(e0.funktion) ? `, ${txt(e0.funktion)}` : ""}`, ziel: PLAN },
        ...orte.map(([k, n]) => ({ text: `${k}: ${zahlWort(n, "Schicht", "Schichten")}`, ziel: PLAN })),
        ...(m && liste(m.funktionen).length ? [{ text: `Funktionen: ${liste(m.funktionen).map((f) => txt(typeof f === "object" ? f.kuerzel || f.name || f.code : f)).filter(Boolean).join(", ")}` }] : [])], { ziel: PLAN, max: 8, grenze }), titel: "Wochenplan" };
    },
  },
  "sm-f11": {   // « Was läuft in 30 Tagen ab? » (Z0, V5) : Nachweise, TÜV und Führerscheine zusammen, jeder Teil mit seinem eigenen Leser und seinem eigenen Recht
    titel: "Was abläuft", quelle: "Nachweise, TÜV und Führerscheine", ansicht: "assistent", braucht: ["stammdaten"], gern: ["verwaltung", "fuhrpark", "plan"],
    leser(x) {
      const T = [["pers-f1", PERSONEN, "Nachweise", ["verwaltung"]], ["fz-f3", FUHRPARK, "TÜV", ["fuhrpark"]], ["fz-f4", FUHRPARK, "Führerscheine", ["fuhrpark"]]].map(([id, L, name, q]) => ({ name, ...teil(x, id, L, q) }));
      return zusammen("Das läuft ab, soweit dein Profil es sieht:", T, "Frag einen Teil einzeln für die ganze Liste, zum Beispiel: „Welche Nachweise laufen ab?“");
    },
  },
  "sm-f17": {   // Z0 25.12 : « Was muss ich freigeben? » nannte nur einen Topf. Hier alle zusammen, jeder mit seinem Leser und seinem Recht ; wo nichts wartet, steht es in einer Zeile
    titel: "Was auf deine Freigabe wartet", quelle: "Anträge, Leistungsnachweise, Tankanfragen, Vorschüsse, Entscheidungen und Zwilling", ansicht: "assistent", mitZwilling: true,
    gern: ["antraege", "sonstige", "plan", "lnMagazin", "kraftstoff", "file", "gfWartet", "zwAuftraege", "smartAuftraege", "stammdaten"], gernNur: { gfWartet: ["teamleiter", "chefin", "master", "qm"] }, gernWenn: { antraege: "pers-f6", sonstige: "pers-f6", lnMagazin: "ln-f7", kraftstoff: "fuel-f1", file: "koo-f4", zwAuftraege: "zw-f1", smartAuftraege: "zw-f1" },
    leser(x) {
      const mit = (text) => ({ ...x, f: { ...x.f, text, roh: text } }), T = [["pers-f6", PERSONEN, "Anträge", ["antraege", "sonstige"], "welche anträge sind offen"], ["ln-f7", LN, "Leistungsnachweise", ["plan", "lnMagazin"], "welche leistungsnachweise muss ich prüfen"], ["fuel-f1", KRAFTSTOFF, "Tankanfragen", ["kraftstoff"], "welche tankanfragen sind offen"], ["koo-f4", KOORDINATION, "Entscheidungen", ["file"], "was wartet auf mich"], ["zw-f1", ZWILLING, "Zwilling", ["zwAuftraege"], "was wartet auf mein ja"]].map(([id, L, name, q, text]) => ({ name, ...teil(mit(text), id, L, q) }));
      const mich = T.filter((t) => !t.recht); return zusammen("Das wartet auf eine Freigabe, soweit dein Profil es sieht:", mich.length ? mich : T, "Frag einen Teil einzeln für die ganze Liste, zum Beispiel: „Welche Anträge sind offen?“");
    },
  },
  "sm-f13": {   // « Was ist nicht zugeordnet? » (Z0, V5) : Kosten, Scans und Dateien ohne Baustelle, jeder Teil mit seinem Leser und seinem Recht
    titel: "Nicht zugeordnet", quelle: "Kosten, LN-Postfach und Datencenter", ansicht: "assistent", gern: ["plan", "wirtschaftKosten", "lnMagazin", "lnPostfach", "dokArchiv"],
    leser(x) {
      const T = [["wi-f4", WIRTSCHAFT, "Kosten", ["wirtschaftKosten"]], ["ln-f3", LN, "Scans", ["plan", "lnMagazin", "lnPostfach"]], ["dok-f6", DOKUMENTE, "Dateien", ["dokArchiv"]]].map(([id, L, name, q]) => ({ name, ...teil(x, id, L, q) }));
      return zusammen("Das ist keiner Baustelle zugeordnet, soweit dein Profil es sieht:", T, "Frag einen Teil einzeln für die ganze Liste, zum Beispiel: „Welche Kosten sind nicht zugeordnet?“");
    },
  },
  "sm-f14": {   // « Was lief beim letzten Mal in Musterstadt schief? » (Z0, V5 Erfahrung) : die erfassten Abweichungen der Baustelle, auch die erledigten, und die geschriebenen Lehren
    titel: "Beim letzten Mal", quelle: "Register der Abweichungen und Lehren aus der Erfahrung", ansicht: "assistent", gern: ["plan", "qualitaetLehren"],
    leser(x) {
      const ort = x.f.baustelle; if (!ort) return rueckfrage("Auf welcher Baustelle?", einmal(schichtenIn(x, { von: plusTage(x.heute, -28), bis: plusTage(x.heute, 13) }).map((e) => txt(e.baustelle))).slice(0, 6));
      const R = Array.isArray(x.welt.abweichungen) ? nkSichtbarFuer(x.welt.abweichungen, { drole: x.drole, person: x.person, schreibRechte: (x.kontext && x.kontext.schreibRechte) || null }) : null;
      const L = darfFrage("qm-f6", x.kontext) ? x.q.qualitaetLehren : undefined, dort = schichtenIn(x, { von: plusTage(x.heute, -90), bis: plusTage(x.heute, 28) }).filter((e) => istOrt(x, e.baustelle)), kunden = einmal(dort.map((e) => txt(e.kunde)).filter(Boolean)), funktionen = einmal(dort.map((e) => txt(e.funktion)).filter(Boolean));
      if (!R && !L) return nichtGelesen("Beim letzten Mal", "Weder die Abweichungen noch die Lehren konnten gelesen werden. Das ist keine Null.", LAGE);
      const abw = liste(R).filter((n) => istOrt(x, txt(n.ziel && n.ziel.bezeichnung))).sort((a, b) => txt(b.erfasstAm).localeCompare(txt(a.erfasstAm)));
      const lehren = L ? liste(lektionenFuerLage(L, { baustellen: [{ name: ort, kunde: kunden[0] || "", kunden, funktionen }], erlaubt: ansichtenVon(x.drole) })).filter((l) => l.stand === "treffen") : [];
      const fehlen = [R ? "" : "Abweichungen", L === null ? "Lehren" : ""].filter(Boolean), grenze = [fehlen.length ? `Gerade nicht gelesen: ${fehlen.join(", ")}. Das ist keine Null.` : "", L === undefined ? "Die Lehren gehören nicht zu deinem Profil." : "", "Wily nennt, was erfasst und aufgeschrieben wurde. Was niemand eingetragen hat, steht hier nicht."].filter(Boolean).join(" ");
      const kopf = abw.length || lehren.length ? `${ort}: ${[abw.length ? zahlWort(abw.length, "Abweichung", "Abweichungen") : "", lehren.length ? zahlWort(lehren.length, "Lehre", "Lehren") : ""].filter(Boolean).join(" und ")} aus früheren Einsätzen.` : `${ort}: Aus früheren Einsätzen ist keine Abweichung erfasst${L ? " und keine Lehre aufgeschrieben" : ""}.`;
      return satz(kopf, [...abw.slice(0, 6).map((n) => ({ text: `${txt(n.titel) || "Abweichung"}: ${NK_STATUS_WORT[nkStatus(n)] || "Stand nicht eingetragen"}${n.erfasstAm ? `, erfasst am ${datum(tagVon(n.erfasstAm))}` : ""}`, ziel: { view: "abweichungen" } })), ...lehren.slice(0, 4).map((l) => ({ text: `Lehre: ${txt(l.text)}`, ...(l.ziel.view ? { ziel: l.ziel } : {}) }))], { grenze, ...(abw.length ? { ziel: { view: "abweichungen" } } : {}), ...(fehlen.length ? { nochmal: true } : {}) });
    },
  },
  "sm-f15": {   // « Was fehlt bei den 26 Fällen? » (Z0, V5 §8) : die Fälle der Prüfung Unterkunft ohne Urteil, nach dem, was fehlt, mit dem Profil, das es hält. Die Zahl im Satz zählt nicht : Wily zählt selbst.
    titel: "Fälle ohne Urteil", quelle: "Prüfung Unterkunft (Wochenplan, Adressen, Entfernungen, Regeln)", ansicht: ["unterkunft"], braucht: ["plan", "stammdaten", "unterkunft", "unterkunftPruefung"],
    leser(x) {
      const p = x.q.unterkunftPruefung, u = x.q.unterkunft, UK = { view: "unterkunft" }, NAME = { fahrgemeinschaften: "Fahrgemeinschaften", "fg-vorschlaege": "Vorschläge für Fahrgemeinschaften", plan: "Wochenplan", mitarbeiter: "Mitarbeiter", "baustellen-adressen": "Adressen der Baustellen", unterkuenfte: "Unterkünfte", "tank-anfragen": "Tankanfragen", regeln: "Regeln der Unterkunft", "distanz-matrix": "Entfernungen" };
      const quellen = { weeks: x.weeks, mitarbeiter: x.leute, baustellenAdr: x.sd.baustellenAdr || {}, unterkuenfte: u.liste, zuordnungen: u.zuordnungen || [], kandidaten: p.kandidaten, tankAnfragen: p.tankAnfragen, distanzMatrix: p.distanz, fahrgemeinschaften: p.fahrten, fgVorschlaege: p.vorschlaege, heute: x.heute, jetzt: x.jetzt };
      const lauf = pruefungLauf({ ...quellen, regeln: p.regeln ? regelMitKraftstoff(p.regeln, p.kraftstoff) : null });
      if (lauf.praemissen.fehlt.length) return nichtGelesen("Fälle ohne Urteil", `Gerade nicht gelesen: ${lauf.praemissen.fehlt.map((f) => NAME[f] || f).join(", ")}. Wily beurteilt nichts. Das ist keine Null.`, UK);
      const tage = faelleAusPlan(quellen).map((f) => f.tage || []);
      const offen = lauf.faelle.map((f, i) => ({ ...f, tage: tage[i] || [] })).filter((f) => f.orientierung === "angaben_fehlen" && f.tage.some((t) => t >= x.heute) && (!x.f.baustelle || istOrt(x, f.baustelle))), wo = x.f.baustelle ? ` für ${x.f.baustelle}` : "";
      if (!offen.length) return satz(`Ab heute gibt es${wo} keinen Fall, der nicht beurteilbar ist.`, [], { ziel: UK, grenze: "Gezählt sind die Fälle der Prüfung Unterkunft ab heute." });
      const mit = offen.map((f) => ({ f, l: fallLuecken(f) })), zeilen = Object.keys(FALL_FEHLT).map((art) => ({ art, c: mit.filter(({ l }) => l.includes(art)).map(({ f }) => f) })).filter((g) => g.c.length)
        .map(({ art, c }) => { const wer = art === "wohnort" ? einmal(c.map((f) => txt(f.mitarbeiterName))) : art === "strecke" ? einmal(c.map((f) => `${txt(f.mitarbeiterName)} nach ${txt(f.baustelle)}`)) : einmal(c.map((f) => txt(f.baustelle))); return { text: `${FALL_FEHLT[art].wort} fehlt bei ${zahlWort(c.length, "Fall", "Fällen")}${art === "regel" ? "" : `: ${wer.slice(0, 5).join(", ")}${wer.length > 5 ? ` und ${wer.length - 5} weitere` : ""}`}. Das hält: ${DROLE_LABEL[FALL_FEHLT[art].an] || FALL_FEHLT[art].an}`, ziel: UK }; });
      return satz(`${zahlWort(offen.length, "Fall ist", "Fälle sind")}${wo} ab heute nicht beurteilbar.`, zeilen, { ziel: UK, grenze: "Ein Fall kann mehrere Angaben brauchen. Sag „Prüfe die Fälle, die nicht beurteilbar sind“, dann bereitet Wily die Aufgaben für die Profile vor, die die Angaben halten." });
    },
  },
  "sm-f16": {   // « Öffne die Audit-Probe », « Wie steht der Radar? » : die gezogenen Proben ; « Proben » ist kein Name einer Person
    titel: "Audit-Probe", quelle: "Audit-Probe (gezogene Proben je Baustelle)", ansicht: "assistent", braucht: ["smartProben"],
    leser(x) {
      const P = x.q.smartProben, tuer = liste(x.menu).includes("auditprobe") ? { view: "auditprobe" } : liste(x.menu).includes("auditmappe") ? { view: "auditmappe" } : null, mit = tuer ? { ziel: tuer } : {};
      if (P.recht) return { gemessen: false, recht: true, kopf: "Die Audit-Probe gehört nicht zu deinem Bereich.", zeilen: [] };
      if (P.aus) return aus("Die Übersicht der Audit-Proben", "Eine Probe zieht man in der Akte eines Projekts.");
      const r = radarZusammenfassung(P.liste);
      if (!r || !r.gemessen) return satz("Es ist noch keine Audit-Probe gezogen.", [], { ...mit, grenze: "Sag zum Beispiel: „Starte die Audit-Probe für …“ mit dem Namen der Baustelle." });
      return satz(`Audit-Probe: ${r.score} % gedeckt, ${zahlWort(r.luecken, "Lücke", "Lücken")} auf ${zahlWort(r.baustellen, "Baustelle", "Baustellen")}.`, liste(r.schwaechste).map((k) => ({ text: `${txt(k.bezeichnung || k.ziel_id || k.id) || "Baustelle"}: ${Number.isFinite(+k.score) ? `${Math.round(+k.score)} %, ` : ""}${zahlWort(+k.luecken || 0, "Lücke", "Lücken")}`, ...mit })), { ...mit, grenze: "Eine Probe bereitet eine interne Prüfung vor. Sie garantiert kein externes Audit." });
    },
  },
  "sm-f12": {   // « Was ist offen zu Musterstadt? », « Was blockiert Musterstadt? » (Z0, V5 §8.4) : Posten, Leistungsnachweise, Abweichungen und Dossiers einer Baustelle
    titel: "Offen zu einer Baustelle", quelle: "Wochenplan, LN-Management, Abweichungen und Dossiers", ansicht: "assistent", braucht: ["plan"], gern: ["lnMagazin", "smartDossiers"],
    leser(x) {
      const ort = x.f.baustelle; if (!ort) return rueckfrage("Zu welcher Baustelle?", einmal(schichtenIn(x, { von: x.heute, bis: plusTage(x.heute, 13) }).map((e) => txt(e.baustelle))).slice(0, 6));
      const T = [["plan-f6", PLANUNG, "Posten", []], ["ln-f1", LN, "Leistungsnachweise", ["lnMagazin"]], ["qm-f1", QUALITAET, "Abweichungen", []]].map(([id, L, name, q]) => ({ name, ...teil(x, id, L, q) }));
      const D = x.q.smartDossiers == null ? null : dossierListe(x.q.smartDossiers, { profil: x.drole }), dos = D && D.gelesen ? D.offen.filter((z) => z.objekte.some((o) => txt(o).toLowerCase() === ort.toLowerCase())) : null;
      T.push(dos ? { name: "Dossiers", a: { kopf: dos.length ? `${zahlWort(dos.length, "Dossier ist", "Dossiers sind")} offen.` : "Kein Dossier ist offen.", zeilen: dos.map((z) => ({ text: txt(z.text) || "Dossier ohne Text", ziel: LAGE })) } } : { name: "Dossiers", ungelesen: true });
      return zusammen(`Offen zu ${ort}, soweit dein Profil es sieht:`, T, "Jeder Teil ist die Liste seines eigenen Bildschirms.");
    },
  },
  "sm-f7": {
    titel: "Das tut Wily per Satz noch nicht", quelle: "Smart", ansicht: "assistent", braucht: [],
    leser(x) {
      const e = Object.hasOwn(WO, art(x)) ? WO[art(x)] : null; if (!e) return rueckfrage("Was soll ich für dich tun?", ["Was liegt bei mir?", "Welche Dossiers sind offen?", "Welche Daueraufträge laufen?"]);
      return art(x) === "betrag" ? { gemessen: true, rueckfrage: true, kopf: e[0], zeilen: [], grenze: e[1] } : art(x) === "herkunft" ? { gemessen: true, rueckfrage: true, kopf: e[0], zeilen: [{ text: "Wie viele Posten sind offen?" }, { text: "Wie viele Leistungsnachweise fehlen?" }], grenze: e[1] } : { gemessen: true, leer: true, kopf: e[0], zeilen: [], grenze: e[1], ...(e[2] && (e[2] !== WB || x.drole === "master") ? { ziel: e[2], titel: e[3] } : {}) };
    },
  },
};
/** Auf dem Telefon des Mitarbeiters : dieselben Leser, das Recht ist die eigene Person. */
for (const [ma, id] of [["ma-f91", "sm-f3"], ["ma-f92", "sm-f4"], ["ma-f93", "sm-f6"]]) { const { ansicht, ...rest } = SMART[id]; SMART[ma] = rest; }
