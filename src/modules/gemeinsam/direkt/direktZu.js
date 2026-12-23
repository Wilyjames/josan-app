// ============================================================
//  « Direkt zu … » (Z0-SOCLE, 23.12.2026) : ce qui était à trois clics est à deux. PUR sauf `springe`, qui touche le DOM.
//  Une ligne par fonction cachée derrière un onglet et un panneau fermé, par Zentrale (id de zentralen.js). Rien n'est ôté ni déplacé :
//  un clic refait le chemin d'aujourd'hui (onglet, puis panneau) et montre l'endroit.
//  `weg` : du plus loin au but. Un pas absent est sauté (deux dessins du même écran), chaque pas est touché une seule fois.
//  Un pas n'est JAMAIS un geste : seulement un onglet, un panneau ou une liste qui s'ouvre (`nurAuf`). Ajouter une ligne ici suffit.
//  Clé `ui:direkt_zu_1223`, AUS par défaut : aucune rangée.
// ============================================================
export const DIREKT_ZU = "ui:direkt_zu_1223";

const A = (x) => `[data-anker="${x}"]`, tb = (k) => `${A(`zentrale.tagesbericht.${k}`)}, .tb-werkzeug [data-reiter="${k}"]`, qm = (k) => A(`zentrale.qualitaet.${k}`), co = (k) => A(`zentrale.statistik.${k}`);
const g = (x) => A(`zentrale.${x}`), LISTE = `${A("zwilling.modul-band")} [data-geste="liste"]`;
const ST = A("tagesbericht.netz.steuerung"), VB = A("tagesbericht.netz.verbindungen");
const NETZ = [tb("ablauf"), '[data-ansicht="mehr"]', A("digzw.experten.auf")], STEUER = [...NETZ, `${ST} > div > [aria-expanded]`];
const stamm = (k) => [tb("stamm"), `[role="tab"][data-reiter="${k}"]`], gruppe = (k) => [...STEUER, `[data-steuerung-gruppe="${k}"] > div > [aria-expanded]`], verb = (k) => [...NETZ, `${VB} > div > [aria-expanded]`, `[data-verbindung-gruppe="${k}"] > div > [aria-expanded]`];
const z = (id, wort, view, weg) => Object.freeze({ id, wort, view, weg: Object.freeze(weg) });

/** (id, mot, onglet, chemin). Les plus utiles d'abord. */
export const ZIELE = Object.freeze({
  tagesbericht: Object.freeze([
    z("ziel", "Ziel anlegen", "ziele", [tb("ziele"), `${A("tagesbericht.ziele.neu")} summary`]),
    z("entwicklung", "Entwicklungsziel festhalten", "ziele", [tb("ziele"), `${A("tagesbericht.ziele.entwicklung")} summary`]),
    z("aufgaben", "Aufgaben je Funktion", "stamm", stamm("aufgaben")),
    z("zuordnungen", "Wer macht was", "stamm", stamm("zuordnungen")),
    z("uebergabe", "Funktion übergeben", "stamm", stamm("uebergabe")),
    z("personen", "Personen einordnen", "stamm", stamm("personen")),
    z("cockpit", "Hinweise aus dem Cockpit zuordnen", "stamm", [tb("stamm"), A("digzw.signale")]),
    z("signale", "Signale einstellen", "ablauf", gruppe("signale")),
    z("schritte", "Abläufe und Schritte einstellen", "ablauf", gruppe("ablaeufe")),
    z("funktionen", "Funktionen einstellen", "ablauf", gruppe("funktionen")),
    z("einstufung", "Schritte einstufen", "ablauf", [...STEUER, `${A("tagesbericht.netz.steuerung.einstufung")} [aria-expanded]`]),
    z("schutz", "Automatisch ohne Schutz", "ablauf", [...STEUER, `${A("tagesbericht.netz.steuerung.schutzliste")} [aria-expanded]`]),
    z("startet", "Was einen Ablauf startet", "ablauf", verb("S")),
    z("meldet", "Was einen Schritt meldet", "ablauf", verb("R")),
    z("beendet", "Was einen Ablauf beendet", "ablauf", verb("B")),
  ]),
  qualitaet: Object.freeze([
    z("audit", "Audit wählen", "auditmappe", [qm("auditmappe"), A("parcours.umfang.art")]),
    z("anforderungen", "Anforderungen der DB", "auditmappe", [qm("auditmappe"), A("parcours.umfang.anforderungen.oeffnen")]),
  ]),
  statistik: Object.freeze([
    z("verteilen", "Kosten auf Baustellen verteilen", "statzuord", [co("statzuord"), `${A("statistiker-kostenmodell-aendern")}[aria-expanded]`]),
    z("erfassen", "Kosten für eine Baustelle erfassen", "statkosten", [co("statkosten"), `${A("statkosten.baustelle")}[aria-expanded]`]),
    z("sortieren", "Baustellen sortieren", "rentab", [co("rentab"), `${A("statistiker-rentab-export")} [aria-expanded]`]),
    z("belege", "Belege hinter dem Erlös", "defizit", [co("defizit"), A("wirtschaft.erloes.fakturiert.herkunft-schalter")]),
    z("datev", "DATEV-Konten einstellen", "rentab", [co("rentab"), A("statistik.datev-einstellungen")]),
    z("kontenrahmen", "Kontenrahmen wählen (SKR03, SKR04)", "rentab", [co("rentab"), A("statistik.datev-einstellungen"), `${A("statistik.datev-kontenrahmen")}[aria-expanded]`]),
    z("ansteht", "Was im Controlling ansteht", "finanzen", [co("finanzen"), LISTE]),
    z("hinweise", "Hinweise von Josan", "finanzen", [co("finanzen"), A("josan-band-zeile")]),
  ]),
  planung: Object.freeze([
    z("eingang", "Eingang im Postfach", "postfach", [g("planung.postfach"), '[data-testid="ln-postfach.sicht-eingang"]']),
    z("zeitraum", "Nachweise nach Zeitraum", "postfach", [g("planung.postfach"), A("ln-postfach.sicht-zeitraum")]),
    z("deckung", "Fehlende Nachweise je Baustelle", "postfach", [g("planung.postfach"), A("ln-postfach.sicht-deckung")]),
    z("projekte", "Postfach je Projekt", "postfach", [g("planung.postfach"), '[data-testid="ln-postfach.sicht-projekte"]']),
    z("baustelle", "Baustelle im Postfach wählen", "postfach", [g("planung.postfach"), `${A("postfach")} .jw-knopf[aria-expanded]`]),
    z("dossiers", "Dossiers der Baustellen", "datencenter", [g("planung.datencenter"), A("datencenter.blick.dossiers")]),
    z("klaeren", "Unterlagen klären", "datencenter", [g("planung.datencenter"), A("datencenter.blick.situationen")]),
    z("person", "Notation zu einer Person", "notation", [g("planung.notation"), `${A("notation")} .jw-knopf[aria-expanded]`]),
  ]),
  kraftstoff: Object.freeze([
    z("ausgabe", "Ausgabe und Rückgabe", "eingang", [g("kraftstoff.eingang"), A("kraftstoff.reiter-ausgabe-rueckgabe")]),
    z("zuordnen", "Belege zuordnen", "belege", [g("kraftstoff.belege"), '[role="tab"][data-gruppe="belege"]:not([data-anker])']),
    z("rueck", "Rückzahlungen", "belege", [g("kraftstoff.belege"), A("kraftstoff.reiter-rueck")]),
    z("lexoffice", "An Lexoffice senden", "belege", [g("kraftstoff.belege"), A("kraftstoff.reiter-lexoffice")]),
    z("bericht", "Bericht und CSV", "analyse", [g("kraftstoff.analyse"), '[role="tab"][data-gruppe="analyse"]:not([data-anker])']),
    z("postfach", "Postfach Kraftstoff", "eingang", [g("kraftstoff.eingang"), A("kraftstoff.reiter-postfach")]),
  ]),
  material: Object.freeze([
    z("ausgeben", "An eine Baustelle ausgeben", "verfolgung", [g("material.verfolgung"), `${A("material-je-baustelle")} .jw-knopf[aria-expanded]`]),
    z("rueckgabe", "Alles einer Baustelle zurücknehmen", "verfolgung", [g("material.verfolgung"), `${A("material-rueckgaben-offen")} .jw-knopf[aria-expanded]`]),
    z("jebaustelle", "Material je Baustelle", "verfolgung", [g("material.verfolgung"), `${A("material-baustelle-gruppe")} [aria-expanded]`]),
    z("postfach", "Postfach Material", "planung", [g("material.planung"), A("material.postfach-klappe")]),
    z("miete", "Miete: Buchhaltung", "miete", [g("material.miete"), A("material-miete-buchhaltung")]),
  ]),
  leistungsnachweise: Object.freeze([
    z("zeitraum", "Archiv nach Zeitraum", "archiv", [g("leistungsnachweise.archiv"), A("ln-postfach.sicht-zeitraum")]),
    z("deckung", "Woche abschließen", "archiv", [g("leistungsnachweise.archiv"), A("ln-postfach.sicht-deckung")]),
  ]),
  // LnVersandSchirm.jsx est épinglé à l'octet : ses onglets se visent par leur place (Absender, Empfänger, Standardnachricht, Zeitplan, Verlauf)
  projekt: Object.freeze([
    z("vorlage", "Versand-Einstellung wählen", "lnversand", [g("projekt.lnversand"), `${A("ln-versand")} .jw-knopf[aria-expanded]`]),
    z("nachricht", "Nachricht für Leistungsnachweise", "lnversand", [g("projekt.lnversand"), `${A("ln-versand")} .pa2-reit:nth-of-type(3)`]),
    z("zeitplan", "Wann Nachweise verschickt werden", "lnversand", [g("projekt.lnversand"), `${A("ln-versand")} .pa2-reit:nth-of-type(4)`]),
    z("empfaenger", "Wer Nachweise bekommt", "lnversand", [g("projekt.lnversand"), `${A("ln-versand")} .pa2-reit:nth-of-type(2)`]),
  ]),
  personal: Object.freeze([
    z("bestaetigung", "Bestätigungen einer Person", "bestaetigungen", [g("personal.bestaetigungen"), '[data-testid="bestaetigungen-ma"]']),
  ]),
  lohn: Object.freeze([
    z("datev", "Personalnummern aus DATEV", "loehne", [g("lohn.loehne"), '[data-testid="pnr-uebernahme-oeffnen"]']),
  ]),
});

/** Les lignes d'une Zentrale : seulement celles dont ce profil a déjà l'onglet. */
export function zieleFuer(zentrale) {
  const da = new Set(((zentrale && zentrale.glieder) || []).map((g) => g && g.view));
  return zentrale && ZIELE[zentrale.id] ? ZIELE[zentrale.id].filter((x) => da.has(x.view)) : [];
}

/** Onglet, panneau ou liste : la seule chose que « Direkt zu » touche. */
export const nurAuf = (el) => el.tagName === "SUMMARY" || el.getAttribute("role") === "tab" || el.hasAttribute("aria-expanded") || el.hasAttribute("data-ansicht") || el.classList.contains("zentrale-glied");
export const istAuf = (el) => (el.tagName === "SUMMARY" ? !!(el.parentElement && el.parentElement.open) : ["aria-expanded", "aria-selected", "aria-pressed"].some((a) => el.getAttribute(a) === "true") || el.getAttribute("aria-current") === "page");
const zuSehen = (el) => !!el && !el.disabled && (typeof el.checkVisibility !== "function" || el.checkVisibility());
const finde = (wahl, doc) => [...doc.querySelectorAll(wahl)].find(zuSehen) || null;

/** Seule la surface qui défile vraiment bouge : scrollIntoView décalerait aussi la coque de l'app. */
function zeige(el) {
  let r = el.parentElement;
  while (r && r !== document.body && !(/auto|scroll/.test(getComputedStyle(r).overflowY) && r.scrollHeight > r.clientHeight)) r = r.parentElement;
  const f = r && r !== document.body ? r : document.scrollingElement;
  if (f) f.scrollTop = Math.max(0, f.scrollTop + el.getBoundingClientRect().top - (f === document.scrollingElement ? 0 : f.getBoundingClientRect().top) - innerHeight / 6);
  el.focus({ preventScroll: true });
}

/**
 * Le chemin. Rend true quand le but est ouvert et montré ; false après `frist` ms (rien d'autre n'est touché) ou si `ab()` dit que quelqu'un a cliqué ailleurs.
 * Après un pas, le suivant est attendu : les écrans se chargent.
 */
export async function springe(weg, { frist = 9000, takt = 80, doc = document, ab = () => false } = {}) {
  const getan = new Set(), ende = Date.now() + frist, letzter = weg.length - 1;
  while (Date.now() < ende && !ab()) {
    for (let i = letzter; i >= 0; i--) {
      const el = finde(weg[i], doc); if (!el) continue;
      if (!istAuf(el) && !getan.has(i)) { if (!nurAuf(el)) return false;
        const drum = []; for (let e = el.parentElement; e; e = e.parentElement) drum.push(e);
        getan.add(i); el.click(); if (i < letzter) break;
        await new Promise((r) => setTimeout(r, takt)); zeige(finde(weg[i], doc) || [el, ...drum].find((e) => e.isConnected)); return true;   // la ligne ouverte peut laisser sa place à sa liste
      }
      if (i === letzter) { zeige(el); return true; }
      break;   // ouvert : le pas suivant arrive
    }
    await new Promise((r) => setTimeout(r, takt));
  }
  return false;
}
