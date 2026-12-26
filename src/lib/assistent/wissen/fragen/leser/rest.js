// JOSAN · Fragen des Katalogs, die ohne Antwort blieben (S1-FRAGEN, 24.12.2026) : Kilometerstand, Werkstatt, ausgegebene Schutzausrüstung, verschickte Leistungsnachweise, Verpflegung, abgelegte Abrechnung,
// unwirksame Maßnahme, Kosten eines Monats ; und für den Mitarbeiter sein Material, seine Schutzausrüstung und seine Nummern. Was die App nicht führt, sagt die Antwort: nie eine 0 dafür.
import { kmStandAus } from "../../../kmStand1226.js"; import { rechnungen } from "./geld1224.js";
import { KEINE_RECHNUNG } from "./mehrGeld.js";
import { ereignisTypLabel, statusInfo } from "../../../../../modules/fuhrpark/logic.js";
import { nkSichtbarFuer, nkStatus } from "../../../../audit/nichtkonformitaeten.js";
import { istBuero } from "../../../../einsatzbereich.js";
import { hatRecht } from "../../../../rechte.js";
import { darfLohnGeld, verpflegungAntwort } from "./lohnGeld.js";
import { ding, satz, zahlWort, zeitraum, inZeit, istPerson, istOrt, datum, tagVon, monatWort, txt, liste, lebt, zahl, aktive, spanne, einmal, nichtGelesen, leerImFeld, euro } from "../werkzeug.js";
import { fzName, wagen } from "./fuhrpark.js";
import { monatsKostenAntwort } from "./wirtschaft.js";
import { meineNummern } from "./mitarbeiter.js"; import { wochenEinzeln } from "../../../../../modules/ln/rechnungWochen1223.js";

const PSA = { view: "psakleidung" }, LNZ = { view: "ln" }, LOHNZ = { view: "lohn" }, ABW = { view: "abweichungen" }, MAT = { tab: "material" }, PROFIL = { tab: "profil" };
const AUS_PSA = "In der App ist nicht eingeschaltet, dass die Ausgabe von Schutzausrüstung festgehalten wird.";
const kmVon = (x, v) => { const e = kmStandAus(x.q.fuhrpark, v.id); return e ? { v, km: e.km, am: e.am, eintrag: e.eintrag } : { v, km: null, am: "" }; };
/** Ohne Protokoll : der Stand vom letzten Tankbeleg dieses Fahrzeugs (S2 25.12). */
const kmBeleg = (x, v) => { const l = liste((x.q.kraftstoff || {}).anfragen).filter((a) => a && !a.deletedAt && txt(a.fahrzeugId) === txt(v.id)).map((a) => ({ km: +((a.beleg || {}).kmStand || a.kmStand || 0), am: tagVon((a.beleg || {}).createdAt || a.createdAt) })).filter((e) => e.km > 0).sort((a, b) => b.am.localeCompare(a.am)); return l.length ? { v, ...l[0], beleg: true } : null; };
const eintrag = (e) => `${ereignisTypLabel(e.typ)} am ${datum(e.datum)}${txt(e.beschreibung) ? `: ${txt(e.beschreibung)}` : ""}`;

export const REST = {
  "fz-f9": {
    titel: "Kilometerstand", quelle: "Fuhrpark (letztes Übergabe-Protokoll je Fahrzeug)", braucht: ["fuhrpark"], gern: ["kraftstoff"],
    leser(x) {
      const ziel = { view: "fzprotokoll" }, alle = wagen(x).filter((v) => x.f.fahrzeug || v.status !== "stillgelegt").map((v) => { const e = kmVon(x, v); return e.km == null ? kmBeleg(x, v) || e : e; }), da = alle.filter((e) => e.km != null).sort((a, b) => (x.f.wenig ? a.km - b.km : b.km - a.km)), ohne = alle.length - da.length;
      const zeile = (e) => `${zahl(e.km)} km${e.am ? `, Stand vom ${datum(e.am)}` : ""}${e.beleg ? ", vom Tankbeleg" : e.eintrag ? ", eingetragen" : ""}`, stand = `Das ist der ${da.length && da.every((e) => e.eintrag) ? "zuletzt eingetragene Stand" : `Stand aus dem letzten ${da.length && da.every((e) => e.beleg) ? "Tankbeleg" : "Übergabe-Protokoll"}`}, heute können es mehr sein.${x.f.zeit.genannt ? " Wie viele Kilometer in einem Zeitraum gefahren wurden, misst die App nicht." : ""}`;
      if (!alle.length) return satz("Im Fuhrpark ist kein Fahrzeug angelegt.", [], { ziel });
      if (x.f.fahrzeug && alle.length === 1) return satz(da.length ? `${fzName(da[0].v)}: ${zeile(da[0])}.` : `${fzName(alle[0].v)}: Es ist kein Kilometerstand eingetragen.`, [], { ziel, grenze: da.length ? stand : "Der Kilometerstand kommt mit dem Übergabe-Protokoll oder dem Tankbeleg. Sag mir die Zahl, dann trage ich sie ein." });
      if (!da.length) return satz("Bei keinem Fahrzeug ist ein Kilometerstand eingetragen.", [], { ziel, grenze: "Der Kilometerstand kommt mit dem Übergabe-Protokoll." });
      const G = /(mehr als|über|unter|weniger als|mindestens)\s+(\d[\d.]*)\s*(tausend)?\s*(?:km|kilometer)/iu.exec(txt(x.f.roh)), n = G ? Number(G[2].replace(/\./gu, "")) * (G[3] ? 1000 : 1) : 0;   // Z1 25.12 : « mehr als 100000 km » : nur die, die darüber sind
      if (n >= 1000) { const drunter = /unter|weniger/iu.test(G[1]), hier = da.filter((e) => (drunter ? e.km < n : /mindestens/iu.test(G[1]) ? e.km >= n : e.km > n)); return satz(hier.length ? `${zahlWort(hier.length, "Fahrzeug hat", "Fahrzeuge haben")} ${G[1].toLowerCase()} ${zahl(n)} km.` : `Kein Fahrzeug hat ${G[1].toLowerCase()} ${zahl(n)} km.`, (hier.length ? hier : da).map((e) => ({ text: `${fzName(e.v)}: ${zeile(e)}`, ziel })), { ziel, max: 20, grenze: `${stand}${ohne ? ` Bei ${zahlWort(ohne, "Fahrzeug", "Fahrzeugen")} ist kein Kilometerstand eingetragen.` : ""}` }); }
      return satz(`${x.f.wenig ? "Die wenigsten" : "Die meisten"} Kilometer hat ${fzName(da[0].v)}: ${zeile(da[0])}.`, da.slice(1).map((e) => ({ text: `${fzName(e.v)}: ${zeile(e)}`, ziel })), { ziel, max: 20, grenze: `${stand}${ohne ? ` Bei ${zahlWort(ohne, "Fahrzeug", "Fahrzeugen")} ist kein Kilometerstand eingetragen.` : ""}` });
    },
  },
  "fz-f10": {   // un rendez-vous est une Wartung datée plus tard (la règle de l'écran, ereignisZeitlage) ; l'app n'a pas d'autre champ
    titel: "Termine in der Werkstatt", quelle: "Fuhrpark (Wartungen, Pannen und TÜV-Einträge)", braucht: ["fuhrpark"],
    leser(x) {
      const ziel = { view: "fzwartung" }, alle = wagen(x), je = new Map(alle.map((v) => [v.id, v])), eins = x.f.fahrzeug && alle.length === 1 ? alle[0] : null;
      const E = x.q.fuhrpark.ereignisse.filter((e) => lebt(e) && ["wartung", "panne", "tuev"].includes(e.typ) && datum(e.datum) && je.has(e.fahrzeugId)).sort((a, b) => txt(a.datum).localeCompare(txt(b.datum)));
      const kommt = E.filter((e) => txt(e.datum).slice(0, 10) >= x.heute && e.typ !== "panne"), war = E.filter((e) => txt(e.datum).slice(0, 10) <= x.heute && !kommt.includes(e)).reverse();
      const wer = (e) => (eins ? "" : `${fzName(je.get(e.fahrzeugId))}: `), kein = "Einen Termin kennt die App nur, wenn er im Fuhrpark als Wartung mit Datum eingetragen ist.";
      const jetzt = eins && eins.status === "werkstatt" ? ` Es steht gerade auf „${statusInfo("werkstatt").label}“.` : "";
      if (!alle.length) return satz("Im Fuhrpark ist kein Fahrzeug angelegt.", [], { ziel });
      if (x.f.zuletzt || /\b(?:war|waren|letzte[nr]?)\b/i.test(txt(x.f.roh))) return satz(war.length ? `${eins ? `${fzName(eins)}: Zuletzt ` : `Zuletzt, ${wer(war[0])}`}${eintrag(war[0])}.${jetzt}` : `${eins ? `${fzName(eins)}: ` : ""}Es ist keine Wartung und keine Panne eingetragen.${jetzt}`, war.slice(1).map((e) => ({ text: `${wer(e)}${eintrag(e)}`, ziel })), { ziel, max: 8 });
      const zuletzt = eins && war.length ? [{ text: `Zuletzt: ${eintrag(war[0])}`, ziel }] : [];
      return satz(kommt.length ? `${eins ? `${fzName(eins)}: ` : ""}${zahlWort(kommt.length, "Termin ist", "Termine sind")} eingetragen, der nächste: ${wer(kommt[0])}${eintrag(kommt[0])}.${jetzt}` : `${eins ? `${fzName(eins)}: ` : ""}Es ist kein Termin in der Werkstatt eingetragen.${jetzt}`, [...kommt.slice(1).map((e) => ({ text: `${wer(e)}${eintrag(e)}`, ziel })), ...zuletzt], { ziel, grenze: kein });
    },
  },
  "pers-f17": {
    titel: "Ausgegebene Schutzausrüstung", quelle: "Verwaltung (Ausgaben von Schutzausrüstung mit Unterschrift)", ansicht: "psakleidung", darf: (drole) => !!drole && hatRecht("psa.select", drole, ["master", "chefin", "verwaltung", "qm"]), braucht: ["psaAusgaben", "stammdaten"],
    leser(x) {
      const A = x.q.psaAusgaben; if (!A.an) return { gemessen: false, recht: true, kopf: AUS_PSA, zeilen: [], ziel: PSA };
      const id = (v) => txt(v).replace(/^ma:/, ""), leute = new Map(x.leute.map((m) => [id(m.id), txt(m.name)])), name = (a) => leute.get(id(a.maId)) || "nicht mehr in den Stammdaten", z = x.f.zeit.genannt ? zeitraum(x.f) : null;
      const l = liste(A.liste).map((a) => ({ ...a, name: name(a) })).filter((a) => istPerson(x, a.name) && (!z || inZeit(a.tag, z))).sort((a, b) => b.tag.localeCompare(a.tag)), offen = l.filter((a) => a.offen).length, kopf = [x.f.person, z && z.wort].filter(Boolean).join(", ");
      const suche = (/ohne artikel ([a-zäöüß-]+)/i.exec(x.f.text) || [])[1];
      if (suche) {   // wer diesen Artikel noch nie bekommen hat : nur Leute für Baustellen
        const w = suche.toLowerCase().replace(/(?:e?n|e)$/, ""), Was = suche.replace(/^./, (c) => c.toUpperCase()), hat = new Set(liste(A.liste).filter((a) => txt(a.was).toLowerCase().includes(w)).map((a) => id(a.maId)));
        if (!hat.size) return leerImFeld(`${Was}: Es ist bei niemandem eine Ausgabe eingetragen.`, PSA);
        const kein = aktive(x).filter((m) => !istBuero(m) && !hat.has(id(m.id))).sort((a, b) => txt(a.name).localeCompare(txt(b.name)));
        return satz(kein.length ? `${Was}: Bei ${zahlWort(kein.length, "Person", "Personen")} ist keine Ausgabe eingetragen.` : `${Was}: Bei allen ist eine Ausgabe eingetragen.`, kein.map((m) => ({ text: txt(m.name), ziel: PSA })), { ziel: PSA, max: 30, grenze: `Was ohne die App ausgegeben wurde, steht hier nicht.${A.voll === false ? " Gelesen sind die letzten 1.000 Ausgaben." : ""}` });
      }
      const nur = (/^(?:⇢\S+\s+)?artikel ([a-zäöüß-]+)/i.exec(txt(x.f.text)) || [])[1];
      if (nur && x.f.person) {   // « Hat X die Warnjacke schon? » : diese eine Sache, dann erst alles andere
        const w = nur.toLowerCase().replace(/(?:e?n|e)$/, ""), da = l.filter((a) => txt(a.was).toLowerCase().includes(w));
        return satz(da.length ? `${x.f.person} hat ${nur} am ${datum(da[0].tag)} bekommen${da[0].offen ? ", noch nicht unterschrieben" : ""}.` : `Bei ${x.f.person} ist keine Ausgabe von „${nur}“ eingetragen.`, da.slice(1).map((a) => ({ text: `${a.was}, ${datum(a.tag)}`, ziel: PSA })), { ziel: PSA, grenze: `Was ohne die App ausgegeben wurde, steht hier nicht.${A.voll === false ? " Gelesen sind die letzten 1.000 Ausgaben." : ""}` });
      }
      const teil = A.voll === false ? "Gelesen sind die letzten 1.000 Ausgaben." : "", wort = kopf ? `${kopf}: ` : "";
      if (!l.length) return satz(`${wort}Es ist keine Ausgabe von Schutzausrüstung eingetragen.`, [], { ziel: PSA, grenze: `Was ohne die App ausgegeben wurde, steht hier nicht.${teil ? ` ${teil}` : ""}` });
      return satz(`${wort}${zahlWort(l.length, "Ausgabe", "Ausgaben")} von Schutzausrüstung${offen ? `, bei ${offen} fehlt die Unterschrift` : ", alle unterschrieben"}.`, l.map((a) => ({ text: `${x.f.person ? "" : `${a.name}: `}${a.was}, ${datum(a.tag)}${a.offen ? ", noch nicht unterschrieben" : ""}`, ziel: PSA })), { ziel: PSA, ...(teil ? { grenze: teil } : {}) });
    },
  },
  "ln-f8": {
    titel: "Verschickte Leistungsnachweise", quelle: "LN-Versand (E-Mails an die Kunden)", ansicht: "ln", darf: (drole) => !!drole && hatRecht("sonder.ln_mail_senden", drole, ["master", "chefin", "lnb"]), braucht: ["lnVersand"],
    leser(x) {
      const V = x.q.lnVersand; if (!V.an) return satz("Aus der App wird noch nichts verschickt: Der Versand per E-Mail ist ausgeschaltet.", [], { ziel: LNZ, grenze: "Was von Hand verschickt wurde, weiß die App nicht." });
      const z = x.f.zeit.genannt ? zeitraum(x.f) : null, l = liste(V.liste).filter((v) => !z || inZeit(tagVon(v.am), z)).sort((a, b) => txt(b.am).localeCompare(txt(a.am))), gut = l.filter((v) => v.status === "gesendet"), schlecht = l.filter((v) => v.status === "fehler"), ln = gut.reduce((n, v) => n + v.ln, 0);
      const zeile = (v) => `${datum(tagVon(v.am))}: ${v.nummern.length ? v.nummern.slice(0, 4).join(", ") + (v.nummern.length > 4 ? ` und ${v.nummern.length - 4} weitere` : "") : zahlWort(v.ln, "Leistungsnachweis", "Leistungsnachweise")}${datum(v.von) ? `, für ${spanne(v.von, v.bis)}` : ""}`, wann = z ? `${z.wort}: ` : "";
      return satz(`${wann}${gut.length ? `${zahlWort(ln, "Leistungsnachweis ist", "Leistungsnachweise sind")} verschickt, in ${zahlWort(gut.length, "E-Mail", "E-Mails")}` : "Es ist kein Leistungsnachweis verschickt"}${schlecht.length ? `, ${zahlWort(schlecht.length, "Versand hat", "Versände haben")} nicht geklappt` : ""}.`,
        [...schlecht.map((v) => ({ text: `Nicht verschickt, ${zeile(v)}`, ziel: LNZ })), ...gut.map((v) => ({ text: zeile(v), ziel: LNZ }))], { ziel: LNZ, grenze: "Nur die E-Mails aus der App. Verschickt heißt nicht, dass der Kunde unterschrieben hat." });
    },
  },
  "lohn-f19": { titel: "Verpflegung im Monat", quelle: "Lohn-Monat (Verpflegung je Person)", ansicht: "lohnmonat", darf: darfLohnGeld, braucht: ["lohnGeld"], leser: verpflegungAntwort },
  "lohn-f20": {
    titel: "Abgelegte Abrechnungen", quelle: "Lohn (abgelegte Lohnabrechnungen)", ansicht: "lohn", darf: darfLohnGeld, braucht: ["lohnAbgelegt", "stammdaten"],
    leser(x) {
      const davor = (mk) => { const [j, m] = mk.split("-").map(Number); return m === 1 ? `${j - 1}-12` : `${j}-${String(m - 1).padStart(2, "0")}`; }, mk = x.f.zeit.genannt ? x.f.zeit.monat : davor(x.heute.slice(0, 7)), wort = monatWort(mk);
      const alle = liste(x.q.lohnAbgelegt), l = alle.filter((a) => a.monat === mk), hat = (m, L = l) => L.filter((a) => (a.maId ? a.maId === txt(m.id) : a.name.toLowerCase() === txt(m.name).toLowerCase())), gesehen = "Abgelegt heißt: Die Person kann sie in der App öffnen. Ob sie es getan hat, misst die App nicht.";
      if (x.f.person) {
        const m = aktive(x).concat(x.leute).find((p) => istPerson(x, p.name, p.id)), da = m ? hat(m) : [], letzte = m ? hat(m, alle).sort((a, b) => b.monat.localeCompare(a.monat))[0] : null;
        return satz(da.length ? `${x.f.person}: Die Abrechnung für ${wort} liegt seit ${datum(tagVon(da[0].ts)) || "unbekanntem Datum"} in der App.` : `${x.f.person}: Für ${wort} ist noch keine Abrechnung abgelegt.`, !da.length && letzte ? [{ text: `Die letzte ist von ${monatWort(letzte.monat)}`, ziel: LOHNZ }] : [], { ziel: LOHNZ, ...(da.length ? { grenze: gesehen } : {}) });
      }
      const leute = aktive(x).filter((m) => txt(m.name)), ohne = leute.filter((m) => !hat(m).length).sort((a, b) => txt(a.name).localeCompare(txt(b.name)));
      return satz(`${wort}: Für ${leute.length - ohne.length} von ${zahlWort(leute.length, "Person", "Personen")} ist die Abrechnung abgelegt.`, ohne.map((m) => ({ text: `Fehlt: ${txt(m.name)}${istBuero(m) ? " (Büro)" : ""}`, ziel: LOHNZ })), { ziel: LOHNZ, max: 20, grenze: gesehen });
    },
  },
  "qm-f11": {
    titel: "Maßnahmen ohne Wirkung", quelle: "Register der Abweichungen (Prüfung der Wirksamkeit)",
    leser(x) {
      if (!Array.isArray(x.welt.abweichungen)) return nichtGelesen("Maßnahmen ohne Wirkung", "Das Register der Abweichungen konnte gerade nicht gelesen werden. Das ist keine Null.", ABW);
      const wer = { drole: x.drole, person: x.person, schreibRechte: (x.kontext && x.kontext.schreibRechte) || null }, alles = nkSichtbarFuer([{ id: "fremd", status: "erfasst" }], wer).length > 0;
      const L = nkSichtbarFuer(x.welt.abweichungen, wer).filter((n) => n && !n.abschluss && istOrt(x, n.ziel && n.ziel.bezeichnung)), l = L.filter((n) => nkStatus(n) === "wirksamkeit_fehlgeschlagen"), offen = L.filter((n) => nkStatus(n) !== "wirksamkeit_fehlgeschlagen" && !n.wirksamkeit).length;
      const zeile = (n) => ({ text: `${txt(n.titel) || "Ohne Titel"}${txt(n.ziel && n.ziel.bezeichnung) ? `: ${txt(n.ziel.bezeichnung)}` : ""}${datum(tagVon(n.wirksamkeit && n.wirksamkeit.am)) ? `, geprüft am ${datum(tagVon(n.wirksamkeit.am))}` : ""}${liste(n.massnahmen).length ? `. Maßnahme: ${einmal(liste(n.massnahmen).filter((m) => !m.zurueckgezogenAm).map((m) => m.text)).join(", ")}` : ""}`, ziel: ABW });
      return satz(`${alles ? "" : "Für dich sichtbar: "}${l.length ? `Bei ${zahlWort(l.length, "Abweichung", "Abweichungen")} hat die Maßnahme nicht gewirkt.` : "Keine geprüfte Maßnahme ist als unwirksam eingetragen."}`, l.map(zeile), { ziel: ABW, ...(offen ? { grenze: `Bei ${zahlWort(offen, "offenen Abweichung", "offenen Abweichungen")} ist die Wirkung noch nicht geprüft.` } : {}) });
    },
  },
  "wi-f9": { titel: "Kosten eines Monats", quelle: "Statistik (Kosten-Inventar): alle Kostenpositionen der Abteilungen", ansicht: "statkosten", braucht: ["wirtschaftKosten"], gern: ["plan"], leser: monatsKostenAntwort },
  "wi-f10": {   // « offen » heißt in der ganzen App: noch nicht bezahlt (zahlen.js) ; S2 25.12 : mit Betrag und Summe, wo die Quelle sie diesem Profil gibt
    titel: "Offene Rechnungen", quelle: "Rechnungsausgang", ansicht: ["finanzen", "ln"], braucht: ["rechnungen"], gern: ["projekteListe"],
    leser(x) {
      if (x.f.kunde) return rechnungen(x);   // Z0 25.12 : « Kunde Eins: Keine Rechnung ist offen » war falsch ; die Rechnung nennt oft nur die Baustelle, das Projekt nennt den Kunden
      const ziel = { view: (x.menu || []).includes("finanzen") ? "finanzen" : "ln" }, nurSpaet = /berf(ä|a)llig/.test(x.f.text || ""), passt = (r) => istOrt(x, r.baustelle) && (!x.f.kunde || r.kunde.toLowerCase() === x.f.kunde.toLowerCase());
      if (!liste(x.q.rechnungen).length) return KEINE_RECHNUNG(ziel);
      const da = liste(x.q.rechnungen).filter(passt), spaet = da.filter((r) => r.stufe === "ueberfaellig").sort((a, b) => a.faellig.localeCompare(b.faellig)), wartet = da.filter((r) => r.stufe === "offen").sort((a, b) => (a.faellig || "9").localeCompare(b.faellig || "9")), l = nurSpaet ? spaet : [...spaet, ...wartet], wo = x.f.kunde || x.f.baustelle ? `${x.f.kunde || x.f.baustelle}: ` : "";
      const tage = (r) => Math.round((Date.parse(x.heute) - Date.parse(r.faellig)) / 864e5), mitGeld = l.filter((r) => r.netto != null), ohneGeld = l.length - mitGeld.length, rund2 = (n) => Math.round(n * 100) / 100;
      return satz(`${wo}${l.length ? `${zahlWort(l.length, "Rechnung ist", "Rechnungen sind")} ${nurSpaet ? "überfällig" : "noch nicht bezahlt"}${!nurSpaet && spaet.length ? `, ${spaet.length} davon überfällig` : ""}${mitGeld.length ? `. Offen sind ${euro(rund2(mitGeld.reduce((s, r) => s + r.netto, 0)))} netto` : ""}` : `Keine Rechnung ist ${nurSpaet ? "überfällig" : "offen"}`}.`,
        l.map((r) => ({ text: `${r.name}${r.netto != null ? `, ${euro(r.netto)}` : ""}${r.stufe === "ueberfaellig" ? `: überfällig seit ${zahlWort(tage(r), "Tag", "Tagen")}` : r.faellig ? `: fällig am ${datum(r.faellig)}` : ": ohne Fälligkeit"}${r.unklar ? ", offener Betrag fehlt" : ""}`, ziel, ...ding(r.stufe === "ueberfaellig" && txt(r.nr) && `rechnung:${txt(r.nr)}`, r.name) })), { ziel, max: 20, ...(l.length && ohneGeld ? { grenze: `Bei ${zahlWort(ohneGeld, "Rechnung", "Rechnungen")} ist kein Betrag eingetragen${mitGeld.length ? ", die Summe ist deshalb zu niedrig" : ""}.` } : mitGeld.length > 1 ? { grenze: "Die Summe habe ich zusammengezählt, der Schirm zeigt jede Rechnung einzeln." } : {}) });
    },
  },
  "wi-f11": {   // zwei verschiedene Zahlen, zwei verschiedene Sätze: Baustellen ganz ohne Rechnung (Statistik) und einzelne Wochen ohne Rechnung (die Regel der Lage)
    titel: "Fehlende Rechnungen", quelle: "Statistik (Rentabilität) und Lage (Wochen ohne Rechnung)", ansicht: ["finanzen", "ln"], braucht: ["wirtschaftBild"], gern: ["file"],
    leser(x) {
      const menu = x.menu || [], ziel = { view: menu.includes("ln") ? "ln" : "finanzen" }, B = x.q.wirtschaftBild, ganz = B && !B.verborgen && Array.isArray(B.baustellen) ? B.baustellen.filter((k) => k.erloesFehlt && istOrt(x, k.titel)).sort((a, b) => txt(a.titel).localeCompare(txt(b.titel))) : null;
      const F = x.welt.file && wochenEinzeln(x.welt.file.rechnungFehlt), alleWochen = menu.includes("ln"), Z = x.f.zeit.genannt && x.f.zeit.genannt !== "tag" ? zeitraum(x.f) : null, W = Array.isArray(F) && (alleWochen || !ganz) ? F.filter((e) => istOrt(x, e.baustelle) && (!Z || inZeit(txt(e.tag).slice(0, 10), Z))) : null, je = new Map(); for (const e of W || []) { const k = txt(e.baustelle) || "Ohne Namen"; if (!je.has(k)) je.set(k, []); je.get(k).push(txt(e.tag)); }
      const wochen = [...je].sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0])), satzW = W && `${W.length ? `${zahlWort(W.length, "gearbeitete Woche hat", "gearbeitete Wochen haben")} noch keine Rechnung, auf ${zahlWort(je.size, "Baustelle", "Baustellen")}` : "Jede Woche mit angenommenem Leistungsnachweis hat eine Rechnung"}`;
      const alt = (t) => t.filter(Boolean).sort()[0], zeileW = ([ort, t]) => ({ text: `${ort}: ${zahlWort(t.length, "Woche", "Wochen")}${alt(t) ? `, die älteste bis ${datum(alt(t))}` : ""}`, ziel, ...ding(ort !== "Ohne Namen" && `baustelle:${ort}`, ort) }), regel = "Gezählt sind Wochen mit angenommenem Leistungsnachweis und die laufende Woche.";
      const mo = /(januar|februar|m[aä]rz|april|mai|juni|juli|august|september|oktober|november|dezember)(?:\s+(20\d{2}))?/iu.exec(txt(x.f.text)), nM = mo ? ["januar", "februar", "marz", "april", "mai", "juni", "juli", "august", "september", "oktober", "november", "dezember"].indexOf(mo[1].toLowerCase().replace("ä", "a")) + 1 : 0;
      if (nM && !W && alleWochen) return nichtGelesen("Fehlende Rechnungen", "Die Liste der Wochen ohne Rechnung ist gerade nicht gelesen. Das ist keine Null.", ziel);
      if (nM && W && alleWochen) {   // Z0 25.12 : « was muss noch in Rechnung gestellt werden vom November » bekam alle Wochen des Jahres
        const jahr = +(mo[2] || (nM > +x.heute.slice(5, 7) ? +x.heute.slice(0, 4) - 1 : x.heute.slice(0, 4))), mk = `${jahr}-${String(nM).padStart(2, "0")}`, L = W.filter((e) => txt(e.tag).startsWith(mk)), jeOrt = new Map(); for (const e of L) { const k = txt(e.baustelle) || "Ohne Namen"; jeOrt.set(k, [...(jeOrt.get(k) || []), txt(e.tag)]); }
        const wort = `${mo[1][0].toUpperCase()}${mo[1].slice(1).toLowerCase()} ${jahr}`, wo = x.f.baustelle ? `${txt(x.f.baustelle)}, ` : ""; return satz(L.length ? `${wo}${wort}: ${zahlWort(L.length, "gearbeitete Woche hat", "gearbeitete Wochen haben")} noch keine Rechnung.` : `${wo}${wort}: Keine Woche mit angenommenem Leistungsnachweis wartet auf eine Rechnung.`, [...jeOrt].sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0])).map(zeileW), { ziel, max: 20, grenze: regel });
      }
      if (!ganz && !W) return nichtGelesen("Fehlende Rechnungen", "Die Liste der Wochen ohne Rechnung ist gerade nicht gelesen. Das ist keine Null.", ziel);
      if (Z && W && alleWochen) return satz(W.length ? `${Z.wort}: ${zahlWort(W.length, "gearbeitete Woche hat", "gearbeitete Wochen haben")} noch keine Rechnung, auf ${zahlWort(je.size, "Baustelle", "Baustellen")}.` : `${Z.wort}: Jede Woche mit angenommenem Leistungsnachweis hat eine Rechnung.`, wochen.map(zeileW), { ziel, max: 20, grenze: regel });   // Z0 u29 : « was muss noch in Rechnung gestellt werden von nov »
      if (!ganz && !alleWochen) return satz(W.length ? `Diese Woche: ${zahlWort(je.size, "Baustelle hat", "Baustellen haben")} noch keine Rechnung.` : "Diese Woche fehlt noch keine Rechnung.", wochen.map(([ort]) => ({ text: ort, ziel })), { ziel, max: 20, grenze: "Dein Profil sieht hier nur die laufende Woche. Alle Wochen sieht das LN-Management." });
      if (!ganz) return satz(`${satzW}.`, wochen.map(zeileW), { ziel, max: 20, grenze: regel });
      return satz(ganz.length ? `Bei ${zahlWort(ganz.length, "Baustelle", "Baustellen")} ist gearbeitet und noch gar keine Rechnung gestellt.` : "Jede Baustelle mit Kosten hat schon eine Rechnung.", [...ganz.map((k) => ({ text: txt(k.titel), ziel, ...ding(txt(k.titel) && `baustelle:${txt(k.titel)}`, txt(k.titel)) })), ...(W && W.length ? [{ text: `Einzelne Wochen: ${satzW}`, ziel }] : [])],
        { ziel, max: 20, grenze: W ? regel : "Ob auf den anderen Baustellen einzelne Wochen ohne Rechnung sind, sieht das LN-Management." });
    },
  },
  "ma-f21": {
    titel: "Mein Material", quelle: "Mein Material (Ausgaben und Rückgaben auf meinen Namen)", braucht: ["maMaterial"],
    leser(x) {
      const l = liste(x.q.maMaterial).sort((a, b) => (a.frist || "9").localeCompare(b.frist || "9") || a.name.localeCompare(b.name)), spaet = l.filter((m) => m.frist && m.frist.slice(0, 10) < x.heute).length;
      return satz(l.length ? `Du hast noch ${zahlWort(l.length, "Artikel", "Artikel")}${spaet ? `, bei ${spaet} ist die Rückgabe überfällig` : ""}.` : "Du hast kein Material mehr.", l.map((m) => ({ text: `${m.name}: ${zahl(m.menge, Number.isInteger(m.menge) ? 0 : 1)} ${m.einheit || "Stück"}${m.baustelle ? `, ${m.baustelle}` : ""}${datum(m.frist) ? `, zurück bis ${datum(m.frist)}` : ""}`, ziel: MAT })), { ziel: MAT, max: 20 });
    },
  },
  "ma-f22": { titel: "Meine Nummern", quelle: "Mein Wochenplan und die Notfall-Nummer", braucht: ["plan", "maNummern"], leser: meineNummern },
  "ma-f23": {
    titel: "Meine Schutzausrüstung", quelle: "Meine Unterschriften (Schutzausrüstung)", braucht: ["maPsa"],
    leser(x) {
      const A = x.q.maPsa; if (!A.an) return { gemessen: false, recht: true, kopf: AUS_PSA, zeilen: [], grenze: "Frag die Verwaltung.", ziel: PROFIL };
      const l = liste(A.liste), offen = l.filter((a) => a.offen);
      return satz(l.length ? `Auf deinen Namen ${l.length === 1 ? "steht" : "stehen"} ${zahlWort(l.length, "Ausgabe", "Ausgaben")}${offen.length ? `, ${offen.length} musst du noch unterschreiben` : ", alles ist unterschrieben"}.` : "Auf deinen Namen ist keine Schutzausrüstung eingetragen.", l.map((a) => ({ text: `${a.was}, ${datum(a.tag)}${a.offen ? ", noch nicht unterschrieben" : ""}`, ziel: PROFIL })), { ziel: PROFIL });
    },
  },
};
