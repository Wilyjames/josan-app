// ============================================================
//  Leistungsnachweis : les Abbildungen (Infrago, FWD, FSG), en deux
//  versions chacune : Mitarbeiter (sans un mot sur Cockpit) et Cockpit
//  (ce que le système remplit, et d'où).
//    node scripts/handbuch/leistungsnachweis.mjs
//
//  Sorties, dans docs/handbuch/leistungsnachweis/ :
//   · lnw-infrago-mitarbeiter.{html,pdf}   lnw-infrago-cockpit.{html,pdf}
//   · lnw-fwd-mitarbeiter.{html,pdf}       lnw-fwd-cockpit.{html,pdf}
//   · lnw-fsg-mitarbeiter.{html,pdf}       lnw-fsg-cockpit.{html,pdf}
//
//  Trois pages A4 paysage par document : 1 = le formulaire rempli, à
//  l'identique du gabarit, avec les repères ; 2 = ce que dit chaque
//  repère ; 3 = les règles. Exemple commun : Hanau, A746331, Material
//  bestellt vom 15. bis 17.06.2026, Fall 1 (Aufbau, Vorhaltung, Abbau).
// ============================================================
import puppeteer from "puppeteer-core";
import { mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ICI = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(ICI, "../../docs/handbuch/leistungsnachweis");
mkdirSync(OUT, { recursive: true });
const CHROME = process.env.CHROME_PATH || "C:/Program Files/Google/Chrome/Application/chrome.exe";
const LOGO = "data:image/png;base64," + readFileSync(resolve(OUT, "logo-josan.png")).toString("base64");

// ---------------------------------------------------------------- exemple
const TAGE = [
  { tag: "MO", nr: "15", status: "Aufbau", leute: ["Beispiel, Chris|C", "Beispiel, Ahmed|A", "Demo, Yusuf|A"] },
  { tag: "DI", nr: "16", status: "Vorhaltung", leute: ["Beispiel, Chris|C", "Beispiel, Ahmed|A"] },
  { tag: "MI", nr: "17", status: "Abbau", leute: ["Beispiel, Chris|C", "Beispiel, Ahmed|A"] },
];
function zeilen(bemerkung) {
  const z = [];
  TAGE.forEach((t, i) => {
    if (i) z.push(null);
    t.leute.forEach((p, j) => {
      const [name, pos] = p.split("|");
      z.push({ tag: t.tag, nr: t.nr, name, pos, sakra: j === 0, bem: j === 0 ? bemerkung(t.status) : "" });
    });
  });
  while (z.length < 10) z.push(null);
  return z;
}

// ---------------------------------------------------------------- style
const CSS = `
@page { size: A4 landscape; margin: 5.5mm 8mm; }
* { box-sizing: border-box; }
body { margin: 0; font-family: Arial, Helvetica, sans-serif; color: #111; font-size: 8.5pt;
  -webkit-print-color-adjust: exact; print-color-adjust: exact; }
.seite { width: 281mm; page-break-after: always; position: relative; }
.seite:last-child { page-break-after: auto; }
.titel { background: #1f4e9a; color: #fff; font-weight: 700; font-size: 11pt; padding: 2mm 3.5mm; border-radius: 1.5mm; margin-bottom: 2.5mm; display: flex; justify-content: space-between; align-items: center; }
.titel.gruen { background: #1e7a3c; } .titel.orange { background: #c95a12; }
.titel small { font-weight: 400; font-size: 8.5pt; }
table.form { border-collapse: collapse; width: 100%; table-layout: fixed; }
table.form td, table.form th { border: 0.6pt solid #222; padding: 0.5mm 1mm; font-size: 8.5pt; vertical-align: middle; height: 5.6mm; white-space: nowrap; position: relative; }
table.form th { background: #fff; font-weight: 700; font-size: 7.4pt; white-space: normal; line-height: 1.15; text-align: center; }
table.form th.dreh { height: 13.5mm; }
table.form th.dreh span { writing-mode: vertical-rl; transform: rotate(180deg); display: inline-block; white-space: nowrap; font-weight: 700; }
td.c { text-align: center; }
td.buero { color: #555; }
table.form td.bem { white-space: normal; font-size: 7.4pt; line-height: 1.15; overflow-wrap: anywhere; }
/* en-tête : tableau sans bordures, cases de saisie encadrées */
table.kopf { border-collapse: collapse; width: 100%; table-layout: fixed; }
table.kopf td { padding: 0.8mm 1.5mm; font-size: 8.5pt; vertical-align: top; line-height: 1.3; position: relative; }
table.kopf td.r { border: 0.6pt solid #222; }
.feld { border: 0.7pt solid #222; padding: 0.6mm 2mm; display: inline-block; min-width: 26mm; font-weight: 700; font-size: 10pt; background: #fff; position: relative; }
.feld.leerf { color: #999; font-weight: 400; }
.kaestchen { display: inline-flex; gap: 0.3mm; vertical-align: middle; }
.kaestchen i { width: 4.2mm; height: 5.2mm; border: 0.6pt solid #222; display: inline-block; font-style: normal; font-size: 9pt; text-align: center; line-height: 5mm; font-weight: 700; }
.linie { border-bottom: 0.6pt solid #222; display: inline-block; min-width: 40mm; font-weight: 700; font-size: 9.5pt; padding: 0 1mm; }
.lab { font-size: 7pt; color: #222; display: block; }
/* repères */
.k { display: inline-flex; align-items: center; justify-content: center; width: 5.6mm; height: 5.6mm; border-radius: 50%; color: #fff; font-weight: 700; font-size: 8pt; vertical-align: middle; line-height: 1; border: 0.5mm solid #fff; box-shadow: 0 0 0 0.3mm rgba(0,0,0,.35); }
.k.pos { position: absolute; top: -3mm; right: -2.8mm; z-index: 5; }
.k.posl { position: absolute; top: -3mm; left: -2.8mm; z-index: 5; }
.k.inl { margin-left: 1.5mm; }
.k1{background:#d32f2f}.k2{background:#1976d2}.k3{background:#2e7d32}.k4{background:#7b1fa2}.k5{background:#ef6c00}.k6{background:#283593}.k7{background:#00838f}.k8{background:#6d4c41}.k9{background:#ad1457}.k10{background:#455a64}.k11{background:#827717}.k12{background:#c62828}.k13{background:#00695c}.k14{background:#4e342e}
/* page 2 : explications */
.erkl { display: grid; grid-template-columns: repeat(3, 1fr); gap: 2.5mm; }
.erkl div { border: 0.8pt solid; border-radius: 2mm; padding: 2mm 3mm; font-size: 8.4pt; line-height: 1.35; background: #fff; }
.erkl div b.t { display: flex; align-items: center; gap: 1.5mm; margin-bottom: 1mm; font-size: 9pt; }
.e1{border-color:#d32f2f;background:#fdecea}.e2{border-color:#1976d2;background:#e8f1fb}.e3{border-color:#2e7d32;background:#e9f5ec}.e4{border-color:#7b1fa2;background:#f3e8f8}.e5{border-color:#ef6c00;background:#fdf0e3}.e6{border-color:#283593;background:#e8eaf6}.e7{border-color:#00838f;background:#e0f4f6}.e8{border-color:#6d4c41;background:#f1ebe9}.e9{border-color:#ad1457;background:#fbe4ec}.e10{border-color:#455a64;background:#eceff1}.e11{border-color:#827717;background:#f6f7e3}.e12{border-color:#c62828;background:#fdecea}.e13{border-color:#00695c;background:#e0f2f1}.e14{border-color:#4e342e;background:#efebe9}
.legenden { display: grid; grid-template-columns: 1fr 2fr 1.3fr; gap: 2.5mm; margin-top: 3mm; }
.leg { border: 0.6pt solid #1f4e9a; padding: 1.5mm 2.5mm; font-size: 7.6pt; line-height: 1.4; }
.leg h4 { margin: 0 0 1mm; font-size: 8pt; color: #1f4e9a; }
.leg .z { display: grid; grid-template-columns: 1fr 1fr; column-gap: 3mm; }
/* page 3 : règles */
.regeln { display: grid; grid-template-columns: 1.1fr 1fr 1fr; gap: 2.5mm; }
.reg { border: 0.8pt solid #1f4e9a; border-radius: 2mm; padding: 2mm 3mm; font-size: 8pt; line-height: 1.38; }
.reg h3 { margin: 0 0 1.2mm; font-size: 9.2pt; color: #1f4e9a; }
.reg.gelb { border-color: #b8860b; background: #fff8dc; } .reg.gelb h3 { color: #7a5a00; }
.reg.rot { border-color: #c62828; background: #fdecea; } .reg.rot h3 { color: #c62828; }
.reg.gruen { border-color: #2e7d32; background: #e9f5ec; } .reg.gruen h3 { color: #2e7d32; }
.reg table { border-collapse: collapse; width: 100%; font-size: 7.8pt; margin: 1mm 0; }
.reg table td, .reg table th { border: 0.4pt solid #888; padding: 0.5mm 1.5mm; text-align: left; vertical-align: top; }
.reg table th { background: #fff; }
.reg ul { margin: 0; padding-left: 4mm; } .reg li { margin-bottom: 0.8mm; }
.mono { font-family: Consolas, monospace; }
`;

const K = (n, cls = "inl") => `<span class="k k${n} ${cls}">${n}</span>`;
const kaest = (txt, n) => `<span class="kaestchen">${Array.from({ length: n }, (_, i) => `<i>${txt[i] ?? ""}</i>`).join("")}</span>`;
const erk = (n, titre, texte) => `<div class="e${n}"><b class="t">${K(n, "")} ${titre}</b>${texte}</div>`;

// ---------------------------------------------------------------- page 3 : règles
function regelnSeite(mode, mat, gabarit) {
  const ma = mode === "ma";
  const beispielMenge = ma
    ? `<li>6 bestellt, 6 genutzt: <b>6</b> eintragen.</li>
       <li>6 bestellt, 8 genutzt: <b>8</b> eintragen (die höhere, echte Menge) und die Differenz in der Bemerkung erklären, z. B. <span class="mono">8 x ${mat.name} (6 bestellt, 2 zusätzlich), Vorhaltung</span>.</li>
       <li>4 bestellt, nur 3 genutzt: die bestellte Menge gilt nach den Regeln des Leistungsnachweises.</li>
       <li>Der Leistungsnachweis muss der Wirklichkeit auf der Baustelle entsprechen: er wird später so abgerechnet.</li>`
    : `<li>Grundlage ist die Materialbestellung der Baustelle. Meldet die Sakra eine höhere genutzte Menge, ersetzt diese die bestellte (6 bestellt, 8 genutzt: <b>8</b>) und die Bemerkung erhält die Differenz: <span class="mono">8 x ${mat.name} (6 bestellt, 2 zusätzlich), Vorhaltung</span>.</li>
       <li>Wird weniger genutzt als bestellt (4 bestellt, 3 genutzt), bleibt die bestellte Menge stehen.</li>
       <li>Der Nachweis muss der Baustelle entsprechen, denn er wird so abgerechnet: keine Menge wird gerundet oder ergänzt, die nicht aus Bestellung oder Meldung der Sakra kommt.</li>`;
  const tage = ma
    ? `<li>Zwischen zwei Tagen immer <b>eine Zeile frei lassen</b>.</li>
       <li>Ein Tag bleibt ganz auf einem Nachweis. Reicht der Platz für den nächsten Tag nicht mehr, beginnt dieser Tag auf einem <b>neuen Nachweis</b>.</li>
       <li>Nie einen Tag auf Blatt 1 beginnen und auf Blatt 2 fortsetzen.</li>
       <li>Nicht zu eng schreiben: sauber, vollständig, lesbar.</li>`
    : `<li>Die Tage werden aufsteigend gesetzt, innerhalb eines Tages zuerst die Sakra, dann die anderen Mitarbeiter.</li>
       <li>Nach jedem Tag folgt <b>eine Leerzeile</b>.</li>
       <li>Passt der nächste Tag (alle seine Zeilen) nicht mehr auf das Blatt, beginnt er auf einem <b>neuen Blatt</b> mit demselben Kopf. Ein Tag wird nie auf zwei Blätter verteilt.</li>
       <li>Ein Blatt hat ${mat.zeilen} Zeilen, so wie die Vorlage.</li>`;
  const allgemein = ma
    ? `Gibt es für ein Material <b>keine Spalte</b> im Nachweis (z. B. ${mat.ohneSpalte}), dann steht es <b>immer in der Bemerkung</b>, mit Menge und Status: <span class="mono">${mat.ohneSpalteBsp}, Vorhaltung</span>. Das gilt für alle Leistungsnachweise (Infrago, FWD, FSG).`
    : `Jedes Material der Baustelle, für das die Vorlage <b>keine Spalte</b> hat (z. B. ${mat.ohneSpalte}), wird <b>in die Bemerkung</b> geschrieben, mit Menge und Status: <span class="mono">${mat.ohneSpalteBsp}, Vorhaltung</span>. Das gilt für alle drei Vorlagen (Infrago, FWD, FSG).`;
  const system = ma ? "" : `</div><div class="seite">
  <div class="titel"><span>Zuordnung der Felder: ${gabarit}</span><small>Was Josan Cockpit beim Erzeugen des Nachweises einträgt, und woher</small></div>
  <div class="reg">
    <h3>Zuordnung der Felder beim Erzeugen des Nachweises</h3>
    <table>
      <tr><th style="width:26%">Feld</th><th style="width:30%">Quelle</th><th>Regel</th></tr>
      <tr><td>Vorlage</td><td>Kunde der Baustelle</td><td>DB InfraGO AG → Vorlage Infrago. FWD oder FSG → Vorlage Tagesnachweis/Protokoll (FWD). Bei FSG steht als Auftragnehmer <b>FSG GmbH</b> statt Josan GmbH. Die Vorlage wird nie verändert: gleicher Kopf, gleiche Spalten, gleiche Legende.</td></tr>
      <tr><td>Kopf (Baustelle, A-Nummer, Ort, Monat/Jahr${mat.kopfExtra})</td><td>Stammdaten der Baustelle</td><td>Ein Nachweis je Baustelle, für ihren gesamten Leistungszeitraum (auch über mehrere Tage oder Wochen; Monat/Jahr = der Monat des Leistungszeitraums, bei zwei Monaten beide). ${mat.kopfRegel}</td></tr>
      <tr><td>Nachweis-Nr.</td><td>Büro</td><td>Bleibt leer, wird vom Büro vergeben.</td></tr>
      <tr><td>Tag, Datum, Mitarbeiter, Position</td><td>Bestätigte Schichten</td><td>Ein Mitarbeiter je Zeile, Sakra zuerst; ${mat.datumRegel}</td></tr>
      <tr><td>von, bis, Pause</td><td>Schicht (Beginn, Ende)</td><td>Pause 30 Min. bis 10 Std., 60 Min. darüber.</td></tr>
      <tr><td>Materialspalten (${mat.spalten})</td><td>Materialbestellung, Meldung der Sakra</td><td>Nur auf der Sakra-Zeile, an jedem Tag, an dem das Material da ist; höhere genutzte Menge ersetzt die bestellte.</td></tr>
      <tr><td>Bemerkung</td><td>Materialstatus des Tages</td><td>Alle Materialien mit Menge, dann der Status: „${mat.bemBsp}, Aufbau / Vorhaltung / Abbau / Aufbau und Abbau“. Material ohne Spalte steht nur hier.</td></tr>
      <tr><td>Unterschriften, Nummern des Auftraggebers, Bürospalten</td><td>Nicht das System</td><td>Bleiben leer (Sakra, Bauüberwacher, Büro).</td></tr>
    </table>
  </div>`;
  return `<div class="seite">
  <div class="titel"><span>Regeln zum Ausfüllen: ${gabarit}</span><small>${ma ? "Für die Mitarbeiter auf der Baustelle" : "Für das automatische Ausfüllen durch Josan Cockpit"}</small></div>
  <div class="regeln">
    <div class="reg">
      <h3>1. Material: Status in der Bemerkung</h3>
      Auf jeder Tageszeile der Sakra steht in „Bemerkungen“, was an diesem Tag mit dem Material passiert ist:
      <table>
        <tr><th>Aufbau</th><td>Material wird an diesem Tag installiert.</td></tr>
        <tr><th>Vorhaltung</th><td>Material bleibt auf der Baustelle und wird weiter genutzt.</td></tr>
        <tr><th>Abbau</th><td>Material wird an diesem Tag demontiert.</td></tr>
        <tr><th>Aufbau und Abbau</th><td>Material wird am gleichen Tag montiert und demontiert.</td></tr>
      </table>
      ${ma ? "Auch wer beim Aufbau nicht dabei war, schreibt an seinem Tag den echten Stand des Materials (z. B. „Vorhaltung“), weil das Material auf der Baustelle steht und genutzt wird."
           : "Der Status hängt am Tag, nicht an der Person: am ersten Tag der Bestellung „Aufbau“, dazwischen „Vorhaltung“, am letzten Tag „Abbau“; bei täglichem Auf- und Abbau jeden Tag „Aufbau und Abbau“."}
      <br><b>Schreibweise:</b> <span class="mono">${mat.bemBsp}, Vorhaltung</span>
    </div>
    <div class="reg gelb">
      <h3>Beispiel, 1. Fall: Material bleibt mehrere Tage</h3>
      Bestellt vom 15. bis 20.
      <table>
        ${["Aufbau", "Vorhaltung", "Vorhaltung", "Vorhaltung", "Vorhaltung", "Abbau"].map((s, i) => `<tr><td>${15 + i}.</td><td>${s}</td><td>${mat.spaltenBsp}</td></tr>`).join("")}
      </table>
      <b>Die Menge steht auf jeder Tageszeile</b>, an der das Material da ist: 2 ${mat.name} vom 15. bis 20. heißt an jedem dieser Tage „2“ in der Spalte ${mat.spalte}. Das gilt für jede Materialspalte gleich.
    </div>
    <div class="reg gelb">
      <h3>Beispiel, 2. Fall: täglich Auf- und Abbau</h3>
      Bestellt vom 15. bis 20., aber jeden Tag montiert und demontiert.
      <table>
        ${[15, 16, 17, 18, 19, 20].map((d) => `<tr><td>${d}.</td><td>Aufbau und Abbau</td><td>${mat.spaltenBsp}</td></tr>`).join("")}
      </table>
      Jeder Arbeitstag ist ein eigener Auf- und Abbau.
    </div>
    <div class="reg gruen">
      <h3>2. Material nur auf der Zeile der Sakra</h3>
      <ul>
        <li>Alle Mitarbeiter des Tages ${ma ? "werden eingetragen" : "erhalten eine Zeile"}, jeder auf seiner Zeile.</li>
        <li>Die Materialmengen und der Status stehen <b>nur auf der Zeile der Sakra</b> (Verantwortlicher des Bautrupps).</li>
        <li>Die Materialspalten und die Bemerkung der anderen Mitarbeiter bleiben <b>leer</b>.</li>
        <li>Alle an diesem Tag genutzten oder bestellten Materialarten stehen auf der Sakra-Zeile, jede in ihrer Spalte, und alle zusammen mit dem Status in der Bemerkung.</li>
      </ul>
      <h3 style="margin-top:2mm">Allgemeine Regel für alle Nachweise</h3>
      ${allgemein}
    </div>
    <div class="reg rot">
      <h3>3. Menge: bestellt und tatsächlich genutzt</h3>
      <ul>${beispielMenge}</ul>
    </div>
    <div class="reg">
      <h3>4. Mehrere Tage auf einem Nachweis</h3>
      <ul>${tage}</ul>
      <h3 style="margin-top:2mm">Pause</h3>
      <ul><li>Arbeitszeit bis 10 Std.: <b>30 Min.</b></li><li>Arbeitszeit über 10 Std.: <b>60 Min.</b></li></ul>
      <h3 style="margin-top:2mm">Unterschrift des Bauüberwachers</h3>
      ${ma ? `Der Bauüberwacher unterschreibt <b>nur</b> im Feld des Auftraggebers (${mat.bueFeld}) und setzt dort das <b>Datum</b>. Alle anderen Unterschriftsfelder gehören der Sakra, den Mitarbeitern oder dem Büro.`
           : `Das Feld des Auftraggebers (${mat.bueFeld}) bleibt leer: dort unterschreibt der Bauüberwacher mit Datum. Das System füllt kein Unterschriftsfeld.`}
    </div>
  </div>${system}
</div>`;
}

// ---------------------------------------------------------------- page 2 : explications
function erklSeite(mode, titel, farbe, boxes, legenden) {
  return `<div class="seite">
  <div class="titel ${farbe}"><span>${titel}: was die Nummern bedeuten</span><small>${mode === "ma" ? "So füllt der Mitarbeiter den Nachweis aus" : "So füllt Josan Cockpit den Nachweis aus"}</small></div>
  <div class="erkl">${boxes.join("")}</div>
  ${legenden}
</div>`;
}

// ---------------------------------------------------------------- Infrago
function infrago(mode) {
  const ma = mode === "ma";
  const bem = (s) => `1 x GSM-R, 1 x WGH, 2 x EG, 1 x EB, 2 x Sh2, 350 m FA, ${s}`;
  const Z = zeilen(bem);
  const rows = Z.map((z, i) => {
    if (!z) return `<tr><td class="c">${i + 1}</td><td colspan="20">${i === 3 ? K(9, "posl") : ""}</td></tr>`;
    const b0 = (n) => (i === 0 ? K(n, "pos") : "");
    const m = z.sakra;
    return `<tr><td class="c">${i + 1}</td><td>${z.name}${b0(1)}</td><td class="c">${z.nr}.${b0(2)}</td><td class="c">${z.tag}${b0(3)}</td><td></td>
      <td class="c">22:00${b0(4)}</td><td class="c">06:30</td><td class="c">30${b0(5)}</td><td class="c">${z.pos}${b0(6)}</td>
      <td class="c">${m ? 1 : ""}${b0(7)}</td><td class="c">${m ? 1 : ""}</td><td class="c">${m ? 2 : ""}</td><td class="c">${m ? 1 : ""}</td><td class="c">${m ? 2 : ""}</td><td></td>
      <td class="c buero">8,00${b0(10)}</td><td class="c buero">1,00</td><td></td><td></td><td></td><td></td>
      <td class="bem">${z.bem}${z.sakra ? b0(8) : ""}</td></tr>`;
  }).join("");
  const form = `
  <table class="kopf">
    <colgroup><col style="width:30mm"><col style="width:62mm"><col style="width:62mm"><col style="width:66mm"><col></colgroup>
    <tr>
      <td rowspan="4" style="text-align:center"><img src="${LOGO}" style="height:19mm"></td>
      <td style="font-size:14pt;font-weight:700">Josan GmbH</td>
      <td style="white-space:nowrap">Einsatzleitung: Anni Begue</td>
      <td style="white-space:nowrap">Verwaltung: Rosine Monkam</td>
      <td style="white-space:nowrap">Stand: &nbsp;<span class="feld" style="min-width:14mm">2026</span>${K(11)}</td>
    </tr>
    <tr><td>Sicherungssparte</td><td>Tel.: &nbsp;&nbsp;&nbsp;&nbsp; 0176-70642524</td><td>Tel.: &nbsp;&nbsp;&nbsp;&nbsp; 0176-76068065</td><td></td></tr>
    <tr><td>Werner-von-Siemens Str. 2</td><td>E-Mail: &nbsp;<u style="color:#1a0dab">a.begue@josan-gmbh.de</u></td><td>E-Mail: &nbsp;<u style="color:#1a0dab">accounting@josan-gmbh.de</u></td><td></td></tr>
    <tr><td>64319 Pfungstadt</td><td style="padding-left:14mm"><u style="color:#1a0dab">dispo@josan-gmbh.de</u></td><td style="padding-left:14mm"><u style="color:#1a0dab">r.monkam@josan-gmbh.de</u></td><td></td></tr>
  </table>
  <div style="border-top:1.2pt solid #222;margin:1mm 0 1.5mm"></div>
  <table class="kopf">
    <colgroup><col style="width:118mm"><col style="width:48mm"><col style="width:36mm"><col style="width:40mm"><col></colgroup>
    <tr>
      <td rowspan="3" style="vertical-align:top">
        <div style="font-size:13pt;font-weight:700;margin:2mm 0 2mm">Leistungsnachweis - Nr.: <span class="feld leerf" style="min-width:40mm">&nbsp;</span>${K(12)}</div>
        <div style="margin:1.5mm 0">Auftraggeber: &nbsp;<span class="feld">DB Infrago AG</span>${K(11)} <span style="display:inline-block;width:14mm"></span> Projekt: &nbsp;<span class="feld">A746331</span>${K(11)}</div>
        <div style="margin:1.5mm 0">Einsatzort: &nbsp;&nbsp;&nbsp;&nbsp;<span class="feld">Hanau</span>${K(11)} <span style="display:inline-block;width:23mm"></span> Projekt-Nr.: &nbsp;<span class="feld leerf">&nbsp;</span></div>
      </td>
      <td style="vertical-align:top;padding-top:3mm"><table style="border-collapse:collapse"><tr><td style="border:0.6pt solid #222;padding:0.5mm 3mm;text-align:center;font-size:7.5pt">Monat<br><b style="font-size:11pt">06</b></td><td style="border:0.6pt solid #222;padding:0.5mm 3mm;text-align:center;font-size:7.5pt">Jahr<br><b style="font-size:11pt">2026</b></td></tr></table>${K(11)}</td>
      <td style="vertical-align:top;padding-top:3mm"><div style="border:0.6pt solid #222;padding:0.5mm 2mm;text-align:center;font-size:7.5pt;min-height:9mm">Objekt-Nr.:</div></td>
      <td class="r" style="height:26mm"><span class="lab">Sachlich richtig durch SAKRA:</span><br><br><br><span class="lab">Datum, Unterschrift:</span><br><b>Josan GmbH</b><br><span class="lab">Firma und Name des SAKRA in Blockschrift:</span></td>
      <td class="r" style="height:26mm"><span class="lab">Sachlich richtig durch Auftraggeber:</span>${K(13, "pos")}<br><br><br><span class="lab">Datum, Unterschrift:</span><br><br><span class="lab">Firma und Name des Auftraggebers in Blockschrift:</span></td>
    </tr>
  </table>
  <table class="form" style="margin-top:1.5mm">
    <colgroup><col style="width:7mm"><col style="width:33mm"><col style="width:12mm"><col style="width:9mm"><col style="width:6mm"><col style="width:11mm"><col style="width:11mm"><col style="width:10mm"><col style="width:11mm">
      <col style="width:7.5mm"><col style="width:7.5mm"><col style="width:7.5mm"><col style="width:7.5mm"><col style="width:7.5mm"><col style="width:8mm">
      <col style="width:9.5mm"><col style="width:9.5mm"><col style="width:8mm"><col style="width:8mm"><col style="width:8mm"><col style="width:8mm"><col></colgroup>
    <tr><th colspan="2">1</th><th colspan="3">2</th><th colspan="3">3</th><th>4</th><th colspan="6">5</th><th colspan="6">6</th><th>7</th></tr>
    <tr><th rowspan="3">Nr</th><th rowspan="3">Name / Mitarbeiter</th><th rowspan="3">Datum</th><th rowspan="3" colspan="2">Tag</th><th colspan="3">Arbeitszeit</th><th rowspan="3">Tätigkeit</th>
      <th class="dreh" rowspan="3"><span>GSM-R</span></th><th class="dreh" rowspan="3"><span>WGH</span></th><th class="dreh" rowspan="3"><span>EG</span></th><th class="dreh" rowspan="3"><span>EB</span></th><th class="dreh" rowspan="3"><span>Sh2</span></th><th class="dreh" rowspan="3"><span>PKW / km</span></th>
      <th colspan="6">Arbeitszeit<br><i>*** Im Büro auszufüllen!!! ***</i><br>*** LE ***</th><th rowspan="3">Bemerkungen</th></tr>
    <tr><th>von</th><th>bis</th><th>Pause</th><th rowspan="2">SVS</th><th rowspan="2">NK</th><th rowspan="2">ÜZ</th><th rowspan="2">NZ</th><th rowspan="2">SZ</th><th rowspan="2">FZ</th></tr>
    <tr><th colspan="2">Std. / Min.</th><th>Min.</th></tr>
    ${rows}
  </table>`;
  const T = (maTxt, ckTxt) => (ma ? maTxt : ckTxt);
  const boxes = [
    erk(1, "Name des Mitarbeiters", T("Nachname, Vorname. Ein Mitarbeiter je Zeile. Die Sakra steht zuerst.", "Nachname, Vorname aus dem Profil. Ein Mitarbeiter je Zeile, die Sakra der Schicht zuerst.")),
    erk(2, "Datum des Einsatzes", T("Nur der Tag, z. B. „15.“. Monat und Jahr stehen oben im Kopf. Jeder Mitarbeiter des Tages bekommt denselben Tag.", "Nur der Tag der Schicht, z. B. „15.“; Monat und Jahr stehen im Kopf des Blattes.")),
    erk(3, "Tag als Abkürzung", T("MO, DI, MI, DO, FR, SA, SO.", "Wochentag der Schicht als Abkürzung MO, DI, MI, DO, FR, SA, SO.")),
    erk(4, "Uhrzeit von / bis", T("Beginn und Ende der Schicht, z. B. 22:00 bis 06:30.", "Beginn und Ende der bestätigten Schicht, z. B. 22:00 und 06:30.")),
    erk(5, "Pause in Minuten", T("30 Min. bei Arbeitszeit bis 10 Std., 60 Min. bei über 10 Std.", "Aus der Schichtdauer: 30 Min. bis 10 Std., 60 Min. darüber.")),
    erk(6, "Position (Tätigkeit)", T("Kürzel aus der Legende: C = Sakra, A = Sipo usw.", "Kürzel der Funktion in der Schicht nach der Legende der Vorlage: C = Sakra, A = Sipo usw.")),
    erk(7, "Materialmengen, nur auf der Sakra-Zeile", T("In jeder Materialspalte (GSM-R, WGH, EG, EB, Sh2) die tatsächlich genutzte Stückzahl, an jedem Tag, an dem das Material da ist: hier 1 GSM-R, 1 WGH, 2 EG, 1 EB, 2 Sh2 am 15., 16. und 17. Die Zeilen der anderen Mitarbeiter bleiben leer.", "Aus der Materialbestellung der Baustelle: jede Materialart in ihrer Spalte (GSM-R, WGH, EG, EB, Sh2), die genutzte Stückzahl, auf der Sakra-Zeile jedes Tages, an dem das Material da ist. Die Zeilen der anderen Mitarbeiter bleiben leer.")),
    erk(8, "Bemerkung: alle Materialien und der Status", T("Auf der Sakra-Zeile: jedes Material mit Menge, dann der Status des Tages: „1 x GSM-R, 1 x WGH, 2 x EG, 1 x EB, 2 x Sh2, 350 m FA, Aufbau“, am nächsten Tag „Vorhaltung“, am letzten „Abbau“. Material ohne eigene Spalte (hier 350 m feste Absperrung) steht nur hier. Zusätzliches Material hier erklären.", "Auf der Sakra-Zeile: alle Materialien mit Menge, dann der Status des Tages (Aufbau, Vorhaltung, Abbau, Aufbau und Abbau). Material ohne Spalte in der Vorlage (hier 350 m FA) steht nur hier. Eine gemeldete Mehrmenge wird hier erklärt.")),
    erk(9, "Leerzeile", T("Zwischen zwei Tagen immer eine Zeile frei lassen. Reicht der Platz für den nächsten Tag nicht, ein neues Blatt nehmen.", "Nach jedem Tag eine Leerzeile. Passt der nächste Tag nicht mehr ganz, beginnt er auf einem neuen Blatt.")),
    erk(10, "Bürospalten SVS, NK, ÜZ, NZ, SZ, FZ", T("Werden im Büro ausgefüllt, nicht vom Mitarbeiter. Nichts eintragen.", "Bleiben leer: das Büro trägt SVS (Stunden ohne Pause, z. B. 8,00) und NK (immer 1,00) ein. Im Beispiel grau gezeigt, damit man sieht, wo sie stehen.")),
    erk(11, "Kopf des Nachweises", T("Immer DB Infrago AG als Auftraggeber, die A-Nummer bei Projekt (A746331), der Name der Baustelle bei Einsatzort (Hanau), Monat und Jahr des Einsatzes, Jahr 2026 bei „Stand“. Der Kopf wird nie verändert.", "Aus den Stammdaten der Baustelle: Auftraggeber DB Infrago AG, Projekt = A-Nummer, Einsatzort = Baustelle, Monat und Jahr des Nachweises, „Stand“ = Jahr. Die Vorlage bleibt unverändert.")),
    erk(12, "Leistungsnachweis-Nr.", T("Wird vom Büro vergeben. Nichts eintragen.", "Bleibt leer, das Büro vergibt sie.")),
    erk(13, "Unterschrift des Bauüberwachers", T("Der Bauüberwacher unterschreibt nur hier, im Feld „Sachlich richtig durch Auftraggeber“, mit Datum. Das Feld „durch SAKRA“ unterschreibt die Sakra.", "Bleibt leer: hier unterschreibt der Bauüberwacher mit Datum, links die Sakra.")),
  ];
  const legenden = `<div class="legenden">
    <div class="leg"><h4>Tage der Woche (Abkürzungen)</h4>MO : Montag<br>DI : Dienstag<br>MI : Mittwoch<br>DO : Donnerstag<br>FR : Freitag<br>SA : Samstag<br>SO : Sonntag</div>
    <div class="leg"><h4>Positionen (Tätigkeit)</h4><div class="z">
      <span>A : Sipo (Sicherungsposten)</span><span>O : SAS (Sicherungs- und Aufsichtskraft)</span>
      <span>C : Sakra (Sicherungskraft)</span><span>P : Raumkraft</span>
      <span>D : Azf (Auszubildender)</span><span>Q : Monteur Lf-Signale</span>
      <span>F : HIB (Hilfsbediener)</span><span>M : Bahnerder</span>
      <span>H : Arbeiter</span><span>U : Bediener ATWS</span>
      <span>K : BüP (Bauüberwacher)</span><span>V : HFE-Bediener ATWS</span>
      <span>L : HIBüP (Hilfsbauüberwacher)</span><span>W : ServiceTechniker</span></div></div>
    <div class="leg"><h4>Abkürzungen in Spalten 5 und 6</h4>WGH : Warnsignalgeber<br>EG : Erdungsgarnitur<br>EB : Erdungsbesteck<br>LE : Leistungseinheit = NK + ÜZ<br>SVS : Stunden (ohne Pause)<br>NK : Nachkommastunden (immer 1,00)<br>ÜZ : Überzeit &nbsp;·&nbsp; NZ : Nachtzeit<br>SZ : Schichtzuschlag &nbsp;·&nbsp; FZ : Feiertagszuschlag<br>PKW / km : Gefahrene Kilometer mit PKW</div>
  </div>`;
  const titel = "Leistungsnachweis DB Infrago AG";
  const mat = { name: "Erdungsgarnitur", spalte: "EG", spalten: "GSM-R, WGH, EG, EB, Sh2", spaltenBsp: "EG: 2, Sh2: 2, WGH: 1", zeilen: 10,
    ohneSpalte: "die feste Absperrung", ohneSpalteBsp: "350 m FA", bemBsp: "1 x GSM-R, 1 x WGH, 2 x EG, 1 x EB, 2 x Sh2, 350 m FA",
    kopfExtra: ", Stand", kopfRegel: "Auftraggeber immer DB Infrago AG; Projekt = A-Nummer; Einsatzort = Baustelle.", datumRegel: "Datum = nur der Tag („15.“), Tag = Abkürzung.",
    bueFeld: "„Sachlich richtig durch Auftraggeber“" };
  return `<div class="seite"><div class="titel"><span>1. ${titel} (Beispiel mit Erklärungen)</span><small>Beispiel: Hanau, A746331, Material bestellt vom 15. bis 17.06.2026</small></div>${form}</div>`
    + erklSeite(mode, titel, "", boxes, legenden) + regelnSeite(mode, mat, titel);
}

// ---------------------------------------------------------------- FWD / FSG
function fwd(mode, firma, nr, farbe, titel) {
  const ma = mode === "ma";
  const bem = (s) => `2 x Sh2, 350 m FA, 2 x EG, 1 x WGH, ${s}`;
  const Z = zeilen(bem);
  const rows = Z.map((z, i) => {
    if (!z) return `<tr><td class="c">${i + 1}</td><td colspan="15">${i === 3 ? K(9, "posl") : ""}</td></tr>`;
    const b0 = (n) => (i === 0 ? K(n, "pos") : "");
    const m = z.sakra;
    return `<tr><td class="c">${i + 1}</td><td class="c">${z.tag} ${z.nr}${b0(2)}</td><td>${z.name}${b0(1)}</td><td class="c">${b0(3)}</td><td class="c">${z.pos}${b0(6)}</td>
      <td class="c">22:00${b0(4)}</td><td class="c">06:30</td><td class="c">30${b0(5)}</td>
      <td></td><td></td><td></td><td class="c">${m ? 350 : ""}${b0(7)}</td><td class="c">${m ? 2 : ""}</td><td></td>
      <td class="bem">${z.bem}${z.sakra ? b0(8) : ""}</td><td>${b0(10)}</td></tr>`;
  }).join("");
  const form = `
  <div style="display:flex;gap:30mm;font-size:8pt;font-weight:700;padding:0 8mm 0.8mm"><span>Bitte mit Kugelschreiber ausfüllen</span><span>Muster für Schreibweise: &nbsp;${kaest("0123456789", 10)}</span></div>
  <table class="kopf" style="border:0.8pt solid #222">
    <colgroup><col style="width:60mm"><col style="width:58mm"><col style="width:36mm"><col style="width:36mm"><col style="width:55mm"><col style="width:14mm"><col></colgroup>
    <tr>
      <td rowspan="3" style="border-right:0.6pt solid #222;vertical-align:top">
        <div style="font-size:11pt;font-weight:700;line-height:1.2">Tagesnachweis/Protokoll<br>Personal</div>
        <div style="margin:1.5mm 0 3mm;font-weight:700">Nr. &nbsp;<span class="feld leerf" style="min-width:24mm;height:8mm;vertical-align:middle">&nbsp;</span>${K(12)}</div>
        <div style="margin-top:5mm"><span class="linie">A746331</span>${K(11)}<span class="lab">Baumaßnahme</span></div>
        <div style="margin-top:2.5mm"><span class="linie">Hanau</span>${K(11)}<span class="lab">Ort / Strecke, km</span></div>
      </td>
      <td colspan="2" style="vertical-align:top;padding-top:2mm">${kaest("", 12)}<span class="lab">zur AAR Nummer</span>
        <div style="margin-top:2mm">${kaest("520126092267", 12)}${K(14)}<span class="lab">zur SAP / IH-Nummer</span></div></td>
      <td colspan="2" style="vertical-align:top;padding-top:2mm">${kaest("", 6)} &nbsp;&nbsp; ${kaest("", 5)}<span class="lab">Bahnstelle &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; Rahmenkostenstelle</span>
        <div style="margin-top:2mm">Bündelmaßnahme zu: &nbsp;<span class="linie" style="min-width:46mm;font-size:8.5pt">251208 76252295, SBR-2295</span>${K(14)}</div></td>
      <td rowspan="3" style="border-left:0.6pt solid #222;border-right:0.6pt solid #222;font-size:7pt;vertical-align:top;position:relative">Auftraggeber<br>sachl. Richtig${K(13, "pos")}<br><br>________<br>OE, Datum<br><br><br>________<br>Name in Druckbuchstaben<br><br><br>________<br>Unterschrift, Funktion</td>
      <td rowspan="3" style="font-size:7pt;vertical-align:top">Original<br>Niederlassung<br>FWD<br><br>1. Kopie<br>AZE<br><br>2. Kopie<br>Auftraggeber</td>
    </tr>
    <tr>
      <td colspan="2" style="padding-top:3mm">${kaest("062026", 6)}${K(11)}<span class="lab">Monat / Jahr der Ausführung</span></td>
      <td colspan="2" style="padding-top:3mm">${kaest("4711", 10)}${K(14)}<span class="lab">interne Nr. / Objektnr.</span></td>
    </tr>
    <tr>
      <td colspan="2"><span class="linie">15.06.2026</span>${K(11)}<span class="lab">Datum</span></td>
      <td colspan="2"><span class="linie" style="min-width:60mm">${firma}</span>${K(11)}<span class="lab">Auftragnehmer / Beauftragter des Auftragnehmers</span></td>
    </tr>
  </table>
  <table class="form">
    <colgroup><col style="width:6mm"><col style="width:15mm"><col style="width:36mm"><col style="width:22mm"><col style="width:10mm"><col style="width:12mm"><col style="width:12mm"><col style="width:11mm">
      <col style="width:9mm"><col style="width:9mm"><col style="width:9mm"><col style="width:10mm"><col style="width:9mm"><col style="width:9mm"><col><col style="width:32mm"></colgroup>
    <tr><th rowspan="2"></th><th rowspan="2">Tag<br>Datum /<br>Abkürz.</th><th rowspan="2">Mitarbeiter<br>(Name, Vorname)<br>in Druckbuchstaben</th><th rowspan="2">Personalnummer</th><th class="dreh" rowspan="2"><span>beschäftigt als</span></th><th colspan="3">Arbeitszeit</th>
      <th class="dreh"><span>Betriebszeit MFW</span></th><th class="dreh"><span>Einschalt-stellen</span></th><th class="dreh"><span>Handein-schalter</span></th><th class="dreh"><span>Baustellen-länge</span></th><th class="dreh"><span>Sh2 - Scheiben</span></th><th class="dreh"><span>Warngeber</span></th>
      <th rowspan="2">Bemerkungen</th><th rowspan="2">Meine Angaben sind vollständig und richtig<br><br>Unterschrift Mitarbeiter</th></tr>
    <tr><th>von<br>Uhrzeit</th><th>bis<br>Uhrzeit</th><th>Pause<br>Std./Min</th><th>h</th><th>St</th><th>St</th><th>m</th><th>St</th><th>St</th></tr>
    ${rows}
  </table>
  <table class="kopf" style="border:0.8pt solid #222;border-top:none;font-size:7.2pt">
    <colgroup><col style="width:60mm"><col style="width:58mm"><col style="width:36mm"><col style="width:70mm"><col></colgroup>
    <tr>
      <td style="border-right:0.6pt solid #222;line-height:1.3"><b>Stand: Dezember 2023</b><br><b>FB B1-02-01<br>Gültig ab: 01.01.2024</b><br>
        <span style="display:inline-block;border:0.6pt solid #222;padding:1mm 2mm;margin-top:1.5mm;line-height:1.4">MO = Montag &nbsp;·&nbsp; DI = Dienstag &nbsp;·&nbsp; MI = Mittwoch<br>DO = Donnerstag &nbsp;·&nbsp; FR = Freitag<br>SA = Samstag &nbsp;·&nbsp; SO = Sonntag</span></td>
      <td style="border-right:0.6pt solid #222;text-align:center;line-height:1.3"><span style="display:inline-block;border:1pt solid #222;font-weight:700;font-size:10pt;padding:0.3mm 2mm">DB</span><br><b>DB Fahrwegdienste GmbH</b><br>Zentrale<br>Köpenicker Strasse 30-31<br>10179 Berlin<br>Tel. 030 / 297 - 53701<br>Fax 030 / 297 - 53726</td>
      <td colspan="2" style="border-right:0.6pt solid #222;line-height:1.3"><b>Legende (beschäftigt als)</b>
        <div style="display:grid;grid-template-columns:1fr 1fr;column-gap:4mm">
          <span>A = Sicherungsposten / Absperrposten</span><span>M = Bahnerder</span>
          <span>C = Sicherungsaufsicht</span><span>O = Schaltantragsteller</span>
          <span>G = Helfer im Bahnbetrieb</span><span>U = AWS - Bediener</span>
          <span>H = Arbeiter</span><span>W = AWS - Monteur</span>
          <span>K = Bahnübergangsposten</span><span>X = Planprüfer</span>
          <span>L = Hilfsposten</span><span>Z = Projektant / Techn. Funktionsabnahmeberechtigter</span></div></td>
      <td style="line-height:1.3"><b>Firmenintern geprüft;<br>sachlich richtig</b><br>____________<br>Datum<br>____________<br>Unterschrift Vorgesetzter</td>
    </tr>
  </table>`;
  const T = (maTxt, ckTxt) => (ma ? maTxt : ckTxt);
  const boxes = [
    erk(1, "Name des Mitarbeiters", T("Nachname, Vorname in Druckbuchstaben. Ein Mitarbeiter je Zeile, die Sakra zuerst.", "Nachname, Vorname aus dem Profil, in Großbuchstaben lesbar. Ein Mitarbeiter je Zeile, die Sakra der Schicht zuerst.")),
    erk(2, "Tag und Datum", T("Abkürzung des Wochentags und nur der Tag, z. B. „MO 15“. Monat und Jahr stehen im Kopf.", "Wochentag als Abkürzung und nur der Tag der Schicht, z. B. „MO 15“; Monat und Jahr stehen im Kopf.")),
    erk(3, "Personalnummer", T("Nur wenn der Auftraggeber eine vergeben hat, sonst leer lassen.", "Bleibt leer, es sei denn, der Auftraggeber hat dem Mitarbeiter eine Nummer gegeben (Profil).")),
    erk(4, "Uhrzeit von / bis", T("Beginn und Ende der Schicht, z. B. 22:00 bis 06:30.", "Beginn und Ende der bestätigten Schicht, z. B. 22:00 und 06:30.")),
    erk(5, "Pause in Minuten", T("30 Min. bei Arbeitszeit bis 10 Std., 60 Min. bei über 10 Std.", "Aus der Schichtdauer: 30 Min. bis 10 Std., 60 Min. darüber.")),
    erk(6, "beschäftigt als", T("Kürzel aus der Legende des Formulars: C = Sicherungsaufsicht (Sakra), A = Sicherungsposten usw.", "Kürzel der Funktion nach der Legende dieser Vorlage (nicht der Infrago-Legende): C = Sicherungsaufsicht, A = Sicherungsposten usw.")),
    erk(7, "Materialspalten, nur auf der Sakra-Zeile", T("Baustellenlänge: die Meter der festen Absperrung (FA), hier 350 m. Sh2-Scheiben: die genutzte Stückzahl, hier 2. Ebenso Betriebszeit MFW, Einschaltstellen, Handeinschalter, Warngeber, wenn genutzt. An jedem Tag, an dem das Material da ist. Die Zeilen der anderen Mitarbeiter bleiben leer.", "Aus der Materialbestellung: Baustellenlänge = Meter der festen Absperrung (350), Sh2-Scheiben = Stückzahl (2), ebenso Betriebszeit MFW, Einschaltstellen, Handeinschalter, Warngeber, jeweils in ihrer Spalte, auf der Sakra-Zeile jedes Tages, an dem das Material da ist. Andere Zeilen leer.")),
    erk(8, "Bemerkung: alle Materialien und der Status", T("Auf der Sakra-Zeile: jedes Material mit Menge oder Länge, dann der Status des Tages: „2 x Sh2, 350 m FA, 2 x EG, 1 x WGH, Aufbau“, am nächsten Tag „Vorhaltung“, am letzten „Abbau“. Material ohne eigene Spalte (hier Erdungsgarnitur, Warnsignalgeber) steht nur hier. Zusätzliches Material hier erklären.", "Auf der Sakra-Zeile: alle Materialien mit Menge oder Länge, dann der Status des Tages (Aufbau, Vorhaltung, Abbau, Aufbau und Abbau). Material, für das diese Vorlage keine Spalte hat (Erdungsgarnitur, Warnsignalgeber), steht nur hier. Eine gemeldete Mehrmenge wird hier erklärt.")),
    erk(9, "Leerzeile", T("Zwischen zwei Tagen immer eine Zeile frei lassen. Reicht der Platz für den nächsten Tag nicht, ein neues Blatt nehmen.", "Nach jedem Tag eine Leerzeile. Passt der nächste Tag nicht mehr ganz auf die 10 Zeilen, beginnt er auf einem neuen Blatt.")),
    erk(10, "Unterschrift Mitarbeiter", T("Jeder Mitarbeiter unterschreibt seine eigene Zeile.", "Bleibt leer: jeder Mitarbeiter unterschreibt seine Zeile von Hand.")),
    erk(11, "Kopf des Nachweises", T("Baumaßnahme = A-Nummer (A746331), Ort / Strecke = Baustelle (Hanau), Monat / Jahr der Ausführung, Datum, und als Auftragnehmer immer " + firma + ". Der Kopf wird nie verändert.", "Aus den Stammdaten der Baustelle: Baumaßnahme = A-Nummer, Ort / Strecke = Baustelle, Monat / Jahr, Datum = erster Tag des Blattes, Auftragnehmer = " + firma + ". Die Vorlage bleibt unverändert.")),
    erk(12, "Nummer", T("Wird vom Büro vergeben. Nichts eintragen.", "Bleibt leer, das Büro vergibt sie.")),
    erk(13, "Unterschrift des Bauüberwachers", T("Der Bauüberwacher unterschreibt nur hier, im Feld „Auftraggeber sachl. Richtig“, mit OE, Datum, Name und Unterschrift. Sonst nirgends.", "Bleibt leer: hier unterschreibt der Bauüberwacher mit OE, Datum, Name und Unterschrift.")),
    erk(14, "Nummern des Auftraggebers", T("Die SAP / IH-Nummer und die interne Nr. / Objektnr. immer eintragen, so wie der Auftraggeber sie mitteilt. Alle weiteren Nummern, die er verlangt, bei „Bündelmaßnahme zu“ eintragen.", "Aus den Stammdaten der Baustelle: SAP / IH-Nummer und interne Nr. / Objektnr. Alle weiteren vom Auftraggeber gelieferten Nummern stehen bei „Bündelmaßnahme zu“. AAR Nummer, Bahnstelle, Rahmenkostenstelle nur, wenn sie bekannt sind.")),
  ];
  const legenden = "";
  const mat = { name: "Sh2-Scheiben", spalte: "Sh2 - Scheiben", spalten: "Betriebszeit MFW, Einschaltstellen, Handeinschalter, Baustellenlänge, Sh2-Scheiben, Warngeber", spaltenBsp: "Sh2: 2, Baustellenlänge: 350", zeilen: 10,
    ohneSpalte: "Erdungsgarnitur oder Warnsignalgeber", ohneSpalteBsp: "2 x EG, 1 x WGH", bemBsp: "2 x Sh2, 350 m FA, 2 x EG, 1 x WGH",
    kopfExtra: ", SAP / IH-Nummer, interne Nr., Bündelmaßnahme", kopfRegel: `Auftragnehmer immer ${firma}; Baumaßnahme = A-Nummer; Ort / Strecke = Baustelle; Datum = erster Tag des Blattes.`, datumRegel: "Tag = Abkürzung und nur der Tag („MO 15“).",
    bueFeld: "„Auftraggeber sachl. Richtig“ mit OE, Datum, Name und Unterschrift" };
  return `<div class="seite"><div class="titel ${farbe}"><span>${nr}. ${titel} (Beispiel mit Erklärungen)</span><small>Beispiel: Hanau, A746331, Material bestellt vom 15. bis 17.06.2026</small></div>${form}</div>`
    + erklSeite(mode, titel, farbe, boxes, legenden) + regelnSeite(mode, mat, titel);
}

// ---------------------------------------------------------------- sortie
const DOKS = [];
for (const mode of ["mitarbeiter", "cockpit"]) {
  const m = mode === "mitarbeiter" ? "ma" : "ck";
  DOKS.push([`lnw-infrago-${mode}`, "Leistungsnachweis DB Infrago AG", infrago(m)]);
  DOKS.push([`lnw-fwd-${mode}`, "Leistungsnachweis DB Fahrwegdienste (FWD)", fwd(m, "Josan GmbH", 2, "gruen", "Leistungsnachweis Fahrwegdienste (FWD)")]);
  DOKS.push([`lnw-fsg-${mode}`, "Leistungsnachweis FSG GmbH", fwd(m, "FSG GmbH", 3, "orange", "Leistungsnachweis FSG GmbH")]);
}
const b = await puppeteer.launch({ executablePath: CHROME, headless: "new" });
for (const [name, titel, corps] of DOKS) {
  const html = `<!doctype html><html lang="de"><head><meta charset="utf-8"><title>${titel}</title><style>${CSS}</style></head><body>${corps}</body></html>`;
  const f = resolve(OUT, name + ".html");
  writeFileSync(f, html);
  const p = await b.newPage();
  await p.goto(pathToFileURL(f).href, { waitUntil: "load" });
  await p.pdf({ path: resolve(OUT, name + ".pdf"), format: "A4", landscape: true, printBackground: true, preferCSSPageSize: true });
  await p.close();
  console.log("  ·", name + ".pdf");
}
await b.close();
