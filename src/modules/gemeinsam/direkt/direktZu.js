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
    z("ansteht", "Was im Controlling ansteht", "finanzen", [co("finanzen"), '[data-anker="zwilling.modul-band"] [data-geste="liste"]']),
    z("hinweise", "Hinweise von Josan", "finanzen", [co("finanzen"), A("josan-band-zeile")]),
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
