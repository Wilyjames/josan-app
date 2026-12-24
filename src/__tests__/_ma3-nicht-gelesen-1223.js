// MA-3 · 23.12.2026 — trois écrans surveillés mot pour mot disent « nicht gelesen » au lieu de 0 quand le plan n'a pas pu être lu.
// Chaque ajout est nommé ici ; les bancs le retirent avant de comparer. Plan lu : l'écran d'hier.
export const MA3_LN = [[" import { keineWocheText } from \"../../../lib/planUngelesen.js\";", ""], ["{tt(keineWocheText())}", "{tt(\"Keine Woche vorhanden.\")}"]];
export const MA3_STAMM = [];   // 23.12, réunion h98 : la phrase « Wochen insgesamt » vient de la production (GeleseneZahl, C4_NULL_1223_STAMM_TEXT)
export const MA3_TAFEL = ["import { nichtAllesGeladen, QUELLE } from \"../../../../lib/planUngelesen.js\"; ", "!verdikte.length && nichtAllesGeladen(QUELLE.plan) ? \"Einsätze dieser Woche nicht gelesen\" : "];
/** La vue LN d'hier ; un texte qui ne porte aucun des ajouts (révision d'avant) reste tel quel. */
export function vorMa3Ln(s) {
  const n = MA3_LN.map(([neu]) => s.split(neu).length - 1);
  if (n.every((x) => x === 0)) return s;
  if (n.some((x) => x !== 1)) throw new Error("NON PROUVÉ : MA-3, vue LN : " + n.join("/"));
  return MA3_LN.reduce((t, [neu, alt]) => t.replace(neu, () => alt), s);
}
/** Une ligne de tafelWelt.js sans l'ajout. */
export const vorMa3Tafel = (z) => MA3_TAFEL.reduce((t, x) => t.replace(x, () => ""), z);

/** MA-3 lot 10 — la Lage en panne : paires [neu, alt] par fichier, mot pour mot ; un texte sans ces ajouts reste tel quel. */
export const MA3_ZEILEN = {
  "Lage.jsx": [
    [" import { zahlenUngewiss, nichtAllesGeladen, QUELLE } from \"../../../lib/planUngelesen.js\";", ""],   // 24.12 : leerSatz, zahlOderStrich et LUECKE_TEXT restent à leur ligne (GELESEN_3 de _platz.js)
    ["l\">{zahlOderStrich(offen)", "l\">{offen"],
    ["leerSatz(\"noch keine Audit-Probe\")", "\"noch keine Audit-Probe\""],
    ["leerSatz(\"Keine Frage wartet auf dich.\")", "\"Keine Frage wartet auf dich.\""],
    ["nichtAllesGeladen(QUELLE.plan) ? \"Der Wochenplan ist gerade nicht geladen.\" : ", ""],
    ["&& zahlenUngewiss() ? <p className=\"sx-leer\" data-anker=\"lage.heute-zuerst.luecke\">{tt(LUECKE_TEXT)}</p> : !a && !warnungen.length ", ""],
    ["zahlenUngewiss() ? <p className=\"sx-leer\" data-anker=\"start.aufgaben.luecke\">{tt(LUECKE_TEXT)}</p> : ", ""],
    ["p\">{zahlOderStrich(offen)", "p\">{offen"],
  ],
  "KetteResteKarte.jsx": [
    ["leerSatz, oderLuecke } from \"../../../lib/planUngelesen.js\"; import { ", ""],
    ["eerSatz(lw(\"Noch kein Glied gegen ein Soll gemessen.\")", "w(\"Noch kein Glied gegen ein Soll gemessen.\""],
    ["oderLuecke(lw(\"Kein Soll aus dem Vertrag gelesen — das erste Glied zählt mit dem Wochenplan.\")", "lw(\"Kein Soll aus dem Vertrag gelesen — das erste Glied zählt mit dem Wochenplan.\""],
    ["leerSatz(\"Für diesen Zeitraum ist hier noch nichts erfasst.\")", "\"Für diesen Zeitraum ist hier noch nichts erfasst.\""],
  ],
  "DatencenterView.jsx": [
    [" import { zahlOderStrich } from \"../../../lib/planUngelesen.js\";", ""],
    ["OderStrich(zahl)", ""],
    ["zahlOderStrich(dz.bilanz.neu)", "dz.bilanz.neu"],
    ["zahlOderStrich(dz.bilanz.in_bearbeitung)", "dz.bilanz.in_bearbeitung"],
    ["zahlOderStrich(dz.bilanz.bearbeitet)", "dz.bilanz.bearbeitet"],
    ["zahlOderStrich(dz.bilanz.archiviert)", "dz.bilanz.archiviert"],
  ],
  "DatencenterDossiers.jsx": [
    [" import { leerSatz, zahlOderStrich } from \"../../../lib/planUngelesen.js\";", ""],
    ["leerSatz(\"Kein Dokument zeigt auf dieses Objekt.\")", "\"Kein Dokument zeigt auf dieses Objekt.\""],
    ["zahlOderStrich(d.ohneZeiger.length)", "d.ohneZeiger.length"],
  ],
  "DokumentFiche.jsx": [
    ["leerSatz } from \"../../../lib/planUngelesen.js\"; import { ", ""],
    ["leerSatz(\"Kein Objekt zeigt auf dieses Dokument.\")", "\"Kein Objekt zeigt auf dieses Dokument.\""],
    ["leerSatz(\"Keine geprüfte Anforderung stützt sich auf dieses Dokument.\")", "\"Keine geprüfte Anforderung stützt sich auf dieses Dokument.\""],
  ],
  "FahrzeugAkte.jsx": [
    ["leerSatz, QUELLE } from \"../../../lib/planUngelesen.js\"; import { ", ""],
    ["leerSatz(\"Noch kein Übergabe-Protokoll\", QUELLE.fuhrpark)", "\"Noch kein Übergabe-Protokoll\""],
    ["leerSatz(\"Noch keine Übergabe per Protokoll.\", QUELLE.fuhrpark)", "\"Noch keine Übergabe per Protokoll.\""],
    ["h && <li className=\"hint\">{tt(leerSatz(\"Keine Einträge\", QUELLE.fuhrpark)", "h && <li className=\"hint\">{tt(\"Keine Einträge\""],
    ["leerSatz(\"keine Unterkunft\", QUELLE.fuhrpark)", "\"keine Unterkunft\""],
    [") && <li className=\"hint\">{tt(leerSatz(\"Keine Einträge\", QUELLE.fuhrpark)", ") && <li className=\"hint\">{tt(\"Keine Einträge\""],
    ["leerSatz(\"Keine Einträge für diese Filter\", QUELLE.fuhrpark)", "\"Keine Einträge für diese Filter\""],
  ],
  "FahrzeugBedarf.jsx": [
    // A4 24.12 : pendant une panne, la confirmation dit « nur auf diesem Gerät » (lib/ehrlicheRueckmeldung.js)
    [" import { fzStand } from \"../fzStand.jsx\";", ""],
    ["toast && toast(...fzStand(fz4Toast(\"✓\", `${v.kennzeichen} → ${b.name} (${zeitraum(b)})`)));", "toast && toast(fz4Toast(\"✓\", `${v.kennzeichen} → ${b.name} (${zeitraum(b)})`));"],
    ["leerSatz, zahlOderStrich, QUELLE } from \"../../../lib/planUngelesen.js\"; import { ", ""],
    ["leerSatz(\"Kein offener Fahrzeugbedarf in dieser Woche.\", QUELLE.fuhrpark)) : tt(leerSatz(\"Niemand hat in dieser Woche „Auto“ im Wochenplan.\", QUELLE.fuhrpark)", "\"Kein offener Fahrzeugbedarf in dieser Woche.\") : tt(\"Niemand hat in dieser Woche „Auto“ im Wochenplan.\""],
    ["leerSatz(\"Kein freies Fahrzeug im Zeitraum\", QUELLE.fuhrpark)", "\"Kein freies Fahrzeug im Zeitraum\""],
    ["zahlOderStrich(r.frei.length, QUELLE.fuhrpark)", "r.frei.length"],
  ],
  "LeitstandRueckzahlungen.jsx": [
    // A4 24.12 : pendant une panne, la confirmation dit « nur auf diesem Gerät » (lib/ehrlicheRueckmeldung.js)
    [" import { kfStand } from \"../kfStand.js\";", ""],
    ["toast && toast(...kfStand(\"✗ \" + tt(\"Als fehlendes Geld gebucht — Konto des Mitarbeiters belastet\")));", "toast && toast(\"✗ \" + tt(\"Als fehlendes Geld gebucht — Konto des Mitarbeiters belastet\"));"],
    ["toast && toast(...kfStand(\"✓ \" + tt(\"Rückzahlung angefordert — der Mitarbeiter wurde benachrichtigt\")));", "toast && toast(\"✓ \" + tt(\"Rückzahlung angefordert — der Mitarbeiter wurde benachrichtigt\"));"],
    ["toast && toast(...kfStand(\"✓ \" + tt(mitLohn ? \"Im Lohn dieses Monats abgezogen\" : \"Rückzahlung verbucht\")));", "toast && toast(\"✓ \" + tt(mitLohn ? \"Im Lohn dieses Monats abgezogen\" : \"Rückzahlung verbucht\"));"],
    ["leerSatz, nichtAllesGeladen, QUELLE } from \"../../../lib/planUngelesen.js\"; import { ", ""],
    ["{nichtAllesGeladen(QUELLE.kraftstoff) ? \"hint\" : \"okrow\"} style={{ marginTop: 8 }}>{nichtAllesGeladen(QUELLE.kraftstoff) ? null : \"✓ \"}<span>{tt(leerSatz(\"Kein offener Fall — alles sauber.\", QUELLE.kraftstoff)", "\"okrow\" style={{ marginTop: 8 }}>✓ <span>{tt(\"Kein offener Fall — alles sauber.\""],
    ["{nichtAllesGeladen(QUELLE.kraftstoff) ? \"hint\" : \"okrow\"} style={{ marginTop: 8 }}>{nichtAllesGeladen(QUELLE.kraftstoff) ? null : \"✓ \"}<span>{tt(leerSatz(\"Keine Belegdifferenz — kein Beleg liegt unter dem ausgezahlten Betrag.\", QUELLE.kraftstoff)", "\"okrow\" style={{ marginTop: 8 }}>✓ <span>{tt(\"Keine Belegdifferenz — kein Beleg liegt unter dem ausgezahlten Betrag.\""],
    ["leerSatz(\"Keine offene Rückzahlung.\", QUELLE.kraftstoff)", "\"Keine offene Rückzahlung.\""],
  ],
  "LeitstandBelege.jsx": [
    // A4 24.12 : pendant une panne, la confirmation dit « nur auf diesem Gerät » (lib/ehrlicheRueckmeldung.js)
    [" import { kfStand } from \"../kfStand.js\";", ""],
    ["toast && toast(...kfStand(`✓ ${meldung} — ${tt(\"geprüfter Betrag\")} ${euro(r.betragFinal)}`", "toast && toast(`✓ ${meldung} — ${tt(\"geprüfter Betrag\")} ${euro(r.betragFinal)}`"],
    ["+ (r.korrektur ? ` · ${tt(\"Konto\")} ${r.korrektur > 0 ? \"+\" : \"\"}${euro(r.korrektur)}` : \"\")));", "+ (r.korrektur ? ` · ${tt(\"Konto\")} ${r.korrektur > 0 ? \"+\" : \"\"}${euro(r.korrektur)}` : \"\"));"],
    ["toast && toast(...kfStand(\"🚫 \" + tt(\"Belegverlust erfasst — die Beleg-Verfolgung ist beendet.\")));", "toast && toast(\"🚫 \" + tt(\"Belegverlust erfasst — die Beleg-Verfolgung ist beendet.\"));"],
    ["toast && toast(...kfStand(r && r.schon ? tt(\"Diese Erinnerung ist schon gesendet — nichts erneut verschickt.\") : `🔔 ${tt(\"Erinnerung gesendet\")} — ${a.name || a.maId} · ${Math.max(1, r.stufe - 1)}. ${tt(\"Erinnerung\")}`));", "toast && toast(r && r.schon ? tt(\"Diese Erinnerung ist schon gesendet — nichts erneut verschickt.\") : `🔔 ${tt(\"Erinnerung gesendet\")} — ${a.name || a.maId} · ${Math.max(1, r.stufe - 1)}. ${tt(\"Erinnerung\")}`);"],
    ["toast && toast(...kfStand(an", "toast && toast(an"],
    [": `${tt(\"Aufrechnung gestoppt\")} — ${s.name}`));", ": `${tt(\"Aufrechnung gestoppt\")} — ${s.name}`);"],
    ["toast && toast(...kfStand(`✓ ${tt(\"An die Lohnbuchhaltung gemeldet\")} — ${euro(r.betrag)}`));", "toast && toast(`✓ ${tt(\"An die Lohnbuchhaltung gemeldet\")} — ${euro(r.betrag)}`);"],
    ["leerSatz, QUELLE } from \"../../../lib/planUngelesen.js\"; import { ", ""],
    ["leerSatz(\"Nichts in dieser Stufe.\", QUELLE.kraftstoff)", "\"Nichts in dieser Stufe.\""],
    ["leerSatz(\"Keine Bewegungen.\", QUELLE.kraftstoff)", "\"Keine Bewegungen.\""],
    ["leerSatz(\"Noch keine Konten oder Bewegungen.\", QUELLE.kraftstoff)", "\"Noch keine Konten oder Bewegungen.\""],
  ],
  "LeitstandZuordnung.jsx": [
    [" import { leerSatz, LUECKE_TEXT, nichtAllesGeladen, QUELLE } from \"../../../lib/planUngelesen.js\";", ""],
    ["!pausch.anzahlBaustellen && nichtAllesGeladen(QUELLE.kraftstoff) ? `${pausch.anzahl} ${tt(pausch.anzahl === 1 ? \"nicht zuordenbarer Tankbeleg\" : \"nicht zuordenbare Tankbelege\")} — ${tt(LUECKE_TEXT)}` : ", ""],
    ["leerSatz(\"Keine pauschalisierten Tankbelege — alles ist zugeordnet oder zuordenbar.\", QUELLE.kraftstoff)", "\"Keine pauschalisierten Tankbelege — alles ist zugeordnet oder zuordenbar.\""],
    ["leerSatz(\"Noch keine genehmigten Tankbelege zum Zuordnen.\", QUELLE.kraftstoff)", "\"Noch keine genehmigten Tankbelege zum Zuordnen.\""],
  ],
  "LeitstandLexoffice.jsx": [
    [" import { leerSatz, QUELLE } from \"../../../lib/planUngelesen.js\";", ""],
    ["leerSatz(\"Noch nichts für Lexoffice\", QUELLE.kraftstoff)", "\"Noch nichts für Lexoffice\""],
  ],
  "VerbrauchMeineWoche.jsx": [
    ["leerSatz, QUELLE } from \"../../../lib/planUngelesen.js\"; import { ", ""],
    ["leerSatz(\"Keine Woche im Plan.\", QUELLE.kraftstoff)", "\"Keine Woche im Plan.\""],
    ["leerSatz(\"Diese Woche keine Fahrt mit Auto im Plan.\", QUELLE.kraftstoff)", "\"Diese Woche keine Fahrt mit Auto im Plan.\""],
  ],
  "KraftstoffAbweichungen.jsx": [
    ["leerSatz, nichtAllesGeladen, QUELLE } from \"../../../lib/planUngelesen.js\"; import { ", ""],
    ["{nichtAllesGeladen(QUELLE.kraftstoff) ? \"hint\" : \"okrow\"} style={{ marginTop: 8 }}>{nichtAllesGeladen(QUELLE.kraftstoff) ? null : \"✓ \"}<span>{tt(leerSatz(\"Keine Abweichungen — jeder gesendete Betrag entspricht dem Vorschlag.\", QUELLE.kraftstoff)", "\"okrow\" style={{ marginTop: 8 }}>✓ <span>{tt(\"Keine Abweichungen — jeder gesendete Betrag entspricht dem Vorschlag.\""],
  ],
  "KraftstoffDossier.jsx": [
    ["leerSatz, QUELLE } from \"../../../lib/planUngelesen.js\"; import { ", ""],
    ["leerSatz(\"keine Fahrt im Plan\", QUELLE.kraftstoff)", "\"keine Fahrt im Plan\""],
    ["leerSatz(\"Noch kein Mitarbeiter mit Fahrten oder Auszahlungen.\", QUELLE.kraftstoff)", "\"Noch kein Mitarbeiter mit Fahrten oder Auszahlungen.\""],
    ["leerSatz(\"Keine Woche im Dossier.\", QUELLE.kraftstoff)", "\"Keine Woche im Dossier.\""],
  ],
  "V2LageVoll.jsx": [
    [" import { nichtAllesGeladen, QUELLE } from \"../../../../lib/planUngelesen.js\";", ""],
    ["(!liste.gesamt && q.kopie !== true && nichtAllesGeladen(QUELLE.plan)) && !", ""],
  ],
};
export const vorMa3Zeilen = (pfad, s) => (MA3_ZEILEN[pfad.split("/").pop()] || []).reduce((t, [neu, alt]) => (t.split(neu).length === 2 ? t.replace(neu, () => alt) : t), s);
