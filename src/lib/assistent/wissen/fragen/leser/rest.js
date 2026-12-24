// JOSAN · Fragen des Katalogs, die ohne Antwort blieben (S1-FRAGEN, 24.12.2026) : Kilometerstand, Werkstatt, ausgegebene Schutzausrüstung, verschickte Leistungsnachweise, Verpflegung, abgelegte Abrechnung,
// unwirksame Maßnahme, Kosten eines Monats ; und für den Mitarbeiter sein Material, seine Schutzausrüstung und seine Nummern. Was die App nicht führt, sagt die Antwort: nie eine 0 dafür.
import { letztesProtokoll, ereignisTypLabel, statusInfo } from "../../../../../modules/fuhrpark/logic.js";
import { nkSichtbarFuer, nkStatus } from "../../../../audit/nichtkonformitaeten.js";
import { istBuero } from "../../../../einsatzbereich.js";
import { hatRecht } from "../../../../rechte.js";
import { darfLohnGeld, verpflegungAntwort } from "./lohnGeld.js";
import { satz, zahlWort, zeitraum, inZeit, istPerson, istOrt, datum, tagVon, monatWort, txt, liste, lebt, zahl, aktive, spanne, einmal, nichtGelesen } from "../werkzeug.js";
import { fzName, wagen } from "./fuhrpark.js";
import { monatsKostenAntwort } from "./wirtschaft.js";
import { meineNummern } from "./mitarbeiter.js";

const PSA = { view: "psakleidung" }, LNZ = { view: "ln" }, LOHNZ = { view: "lohn" }, ABW = { view: "abweichungen" }, MAT = { tab: "material" }, PROFIL = { tab: "profil" };
const AUS_PSA = "In der App ist nicht eingeschaltet, dass die Ausgabe von Schutzausrüstung festgehalten wird.";
const kmVon = (x, v) => { const p = letztesProtokoll(x.q.fuhrpark.protokolle, v.id), km = p && p.km != null && p.km !== "" ? Number(p.km) : NaN; return Number.isFinite(km) ? { v, km, am: tagVon(p.zeitpunkt || p.ts || p.createdAt) } : { v, km: null, am: "" }; };
const eintrag = (e) => `${ereignisTypLabel(e.typ)} am ${datum(e.datum)}${txt(e.beschreibung) ? `: ${txt(e.beschreibung)}` : ""}`;

export const REST = {
  "fz-f9": {
    titel: "Kilometerstand", quelle: "Fuhrpark (letztes Übergabe-Protokoll je Fahrzeug)", braucht: ["fuhrpark"],
    leser(x) {
      const ziel = { view: "fzprotokoll" }, alle = wagen(x).filter((v) => x.f.fahrzeug || v.status !== "stillgelegt").map((v) => kmVon(x, v)), da = alle.filter((e) => e.km != null).sort((a, b) => (x.f.wenig ? a.km - b.km : b.km - a.km)), ohne = alle.length - da.length;
      const zeile = (e) => `${zahl(e.km)} km${e.am ? `, Stand vom ${datum(e.am)}` : ""}`, stand = `Das ist der Stand aus dem letzten Übergabe-Protokoll, heute können es mehr sein.${x.f.zeit.genannt ? " Wie viele Kilometer in einem Zeitraum gefahren wurden, misst die App nicht." : ""}`;
      if (!alle.length) return satz("Im Fuhrpark ist kein Fahrzeug angelegt.", [], { ziel });
      if (x.f.fahrzeug && alle.length === 1) return satz(da.length ? `${fzName(da[0].v)}: ${zeile(da[0])}.` : `${fzName(alle[0].v)}: Es ist kein Kilometerstand eingetragen.`, [], { ziel, grenze: da.length ? stand : "Der Kilometerstand kommt mit dem Übergabe-Protokoll." });
      if (!da.length) return satz("Bei keinem Fahrzeug ist ein Kilometerstand eingetragen.", [], { ziel, grenze: "Der Kilometerstand kommt mit dem Übergabe-Protokoll." });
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
      const A = x.q.psaAusgaben; if (!A.an) return nichtGelesen("Ausgegebene Schutzausrüstung", AUS_PSA, PSA);
      const id = (v) => txt(v).replace(/^ma:/, ""), leute = new Map(x.leute.map((m) => [id(m.id), txt(m.name)])), name = (a) => leute.get(id(a.maId)) || "nicht mehr in den Stammdaten", z = x.f.zeit.genannt ? zeitraum(x.f) : null;
      const l = liste(A.liste).map((a) => ({ ...a, name: name(a) })).filter((a) => istPerson(x, a.name) && (!z || inZeit(a.tag, z))).sort((a, b) => b.tag.localeCompare(a.tag)), offen = l.filter((a) => a.offen).length, kopf = [x.f.person, z && z.wort].filter(Boolean).join(", ");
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
      const A = x.q.maPsa; if (!A.an) return nichtGelesen(this.titel, `${AUS_PSA} Frag die Verwaltung.`, PROFIL);
      const l = liste(A.liste), offen = l.filter((a) => a.offen);
      return satz(l.length ? `Auf deinen Namen ${l.length === 1 ? "steht" : "stehen"} ${zahlWort(l.length, "Ausgabe", "Ausgaben")}${offen.length ? `, ${offen.length} musst du noch unterschreiben` : ", alles ist unterschrieben"}.` : "Auf deinen Namen ist keine Schutzausrüstung eingetragen.", l.map((a) => ({ text: `${a.was}, ${datum(a.tag)}${a.offen ? ", noch nicht unterschrieben" : ""}`, ziel: PROFIL })), { ziel: PROFIL });
    },
  },
};
