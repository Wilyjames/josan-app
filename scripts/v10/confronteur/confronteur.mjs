// ============================================================
//  V10 · LE CONFRONTEUR : LE WELTABGLEICH (concept 8) — version 1.
//
//  « Chaque fait materiel du registre recoit une meta donnee : la date
//  de sa derniere confrontation au monde, son Beweisalter. L'age ne
//  juge pas, il avoue : une ligne d'inventaire devient une affirmation
//  datee. » Aucun capteur nouveau : le scan QR, la photo, la Rückgabe,
//  le protocole vehicule existent — le Confronteur leur donne un
//  calendrier (la Beweisrunde) et produit des demandes de preuve
//  actionnables, adressees au bon role, sans doublon ni bruit.
//
//  QUAND UNE CONFRONTATION ECHOUE (sept cones ou le livre en promet
//  dix), nait un defaut de la QUATRIEME famille : le livre ment sur le
//  monde. La derive est nommee, chiffree, datee, inscrite au registre
//  des derives. LE SYSTEME NE TRANCHE JAMAIS qui du livre ou du monde
//  a raison : ce module n'a AUCUNE fonction de correction — corriger
//  le livre est un acte humain habilite, trace.
//
//  Les FREQUENCES appartiennent a la direction (concept 15) :
//  REGELN_VORSCHLAG est une proposition datee, jamais une decision.
//
//  Version 1, perimetre dit : le materiel dehors (dernier mouvement vu
//  par position) et les vehicules (dernier protocole). L'adresse
//  confirmee, le rapprochement bancaire et l'heure rencontree par une
//  presence s'ajoutent quand leurs canaux seront branches — nommes ici
//  pour n'etre jamais oublies.
// ============================================================

import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { schreibeEintrag, offeneEintraege } from "../greffier/register.mjs";
import { istEinstieg } from "../moteur/einstieg.mjs";

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");

/** PROPOSITION de frequences — la decision appartient a le propriétaire
 *  (concept 15 : « les frequences se reglent par la valeur et par le
 *  risque, et appartiennent a la direction »). Proposee le 27.08. */
export const REGELN_VORSCHLAG = {
  material_tage: 30,      // un article dehors jamais revu depuis 30 jours
  fahrzeug_tage: 90,      // un vehicule sans protocole depuis 90 jours
};

const TAG_MS = 86400000;
const tage = (von, bis) => Math.floor((bis - von) / TAG_MS);

/** Le Beweisalter du MATERIEL dehors : pour chaque position (article x
 *  Baustelle) encore dehors, l'age de la DERNIERE confrontation — le
 *  dernier mouvement qui a VU la piece (ausgabe, rueckgabe, transfer,
 *  photo de retour). Jamais revu depuis sa sortie = l'age de la sortie. */
export function beweisalterMaterial(bewegungen = [], jetzt = new Date()) {
  const draussen = new Map();  // "artikelId|baustelle" -> { menge, letzteSicht, name }
  for (const b of bewegungen || []) {
    if (!b || !b.artikelId) continue;
    const cle = `${b.artikelId}|${String(b.baustelle || "").toLowerCase()}`;
    const alt = draussen.get(cle) || { menge: 0, letzteSicht: null, artikelId: b.artikelId, baustelle: b.baustelle || "" };
    if (b.typ === "ausgabe") alt.menge += +b.menge || 0;
    if (b.typ === "rueckgabe") alt.menge -= +b.menge || 0;
    const ts = Date.parse(b.ts || "");
    if (Number.isFinite(ts) && (!alt.letzteSicht || ts > alt.letzteSicht)) alt.letzteSicht = ts;
    draussen.set(cle, alt);
  }
  const aus = [];
  for (const [cle, p] of draussen) {
    if (!(p.menge > 0)) continue;   // rien dehors : rien a confronter
    aus.push({
      schluessel: `material|${cle}`,
      artikelId: p.artikelId, baustelle: p.baustelle, menge: p.menge,
      beweisalterTage: p.letzteSicht ? tage(p.letzteSicht, +jetzt) : null,
    });
  }
  return aus;
}

/** Le Beweisalter des VEHICULES : l'age du dernier protocole signe
 *  (uebergabe / abgabe), le canal que le Fuhrpark possede deja. */
export function beweisalterFahrzeuge(fahrzeuge = [], protokolle = [], jetzt = new Date()) {
  const letzte = new Map();
  for (const p of protokolle || []) {
    const ts = Date.parse(p && (p.ts || p.am) || "");
    if (!p || !p.fahrzeugId || !Number.isFinite(ts)) continue;
    if (!letzte.has(p.fahrzeugId) || ts > letzte.get(p.fahrzeugId)) letzte.set(p.fahrzeugId, ts);
  }
  return (fahrzeuge || []).map((f) => ({
    schluessel: `fahrzeug|${f.id}`,
    kennzeichen: f.kennzeichen || f.id,
    beweisalterTage: letzte.has(f.id) ? tage(letzte.get(f.id), +jetzt) : null,
  }));
}

/** LA TOURNEE (Beweisrunde) : les faits dont l'age depasse la regle
 *  deviennent des demandes de preuve ACTIONNABLES, adressees au bon
 *  role. Sans doublon : une demande deja OUVERTE au registre des
 *  derives ne se redemande pas (le registre refuse, la tournee filtre). */
export function tournee({ material = [], fahrzeuge = [] }, regeln = REGELN_VORSCHLAG) {
  const forderungen = [];
  for (const m of material) {
    const alt = m.beweisalterTage;
    if (alt === null || alt >= regeln.material_tage)
      forderungen.push({
        schluessel: m.schluessel, an: "dispo:material",
        was: `${m.menge}x ${m.artikelId} auf ${m.baustelle || "?"} seit `
          + (alt === null ? "IMMER ohne Sicht" : `${alt} Tagen nicht gesehen`) + " — ein Scan beweist.",
      });
  }
  for (const f of fahrzeuge) {
    const alt = f.beweisalterTage;
    if (alt === null || alt >= regeln.fahrzeug_tage)
      forderungen.push({
        schluessel: f.schluessel, an: "dispo:fuhrpark",
        was: `${f.kennzeichen}: ${alt === null ? "kein Protokoll im Register" : `letztes Protokoll vor ${alt} Tagen`}`
          + " — Übergabe/Abgabe-Protokoll beweist.",
      });
  }
  return forderungen;
}

/** UNE CONFRONTATION ECHOUE → la quatrieme famille, au registre des
 *  derives. Nommee, chiffree, datee — jamais corrigee ici. Si la meme
 *  derive est deja OUVERTE, le registre refuse et on ne double pas. */
export function derivemelden({ schluessel, buch, welt, einheit = "", revier = "", quelle = "" }) {
  try {
    return schreibeEintrag("deriven", {
      schluessel, revier, quelle,
      was: `le livre dit ${buch}${einheit}, le monde montre ${welt}${einheit}`,
      buch, welt, differenz: (typeof buch === "number" && typeof welt === "number") ? welt - buch : null,
    });
  } catch (e) {
    if (/Deja au registre/.test(String(e))) return null;  // §39 : pas de doublon
    throw e;
  }
}

/** La tournee filtree : ce qui est deja au registre (ouvert) ne se
 *  redemande pas — sans bruit. */
export function tourneeOhneOffene(forderungen) {
  const offen = new Set(offeneEintraege("deriven").map((e) => e.schluessel));
  return forderungen.filter((f) => !offen.has(f.schluessel));
}

// ---- le runner : un instantane -> le rapport de tournee ----
// 03.09.2026 (Supervision, K-1799) : point d'entree par chemin resolu,
// jamais par suffixe de nom (une sonde nommee *confronteur.mjs
// declenchait ce runner au lieu de jouer sa mesure).
if (istEinstieg(import.meta.url, process.argv[1])) {
  const arg = process.argv.indexOf("--schnappschuss");
  if (arg < 0) {
    console.log("CONFRONTEUR: usage — node confronteur.mjs --schnappschuss <backup.json>");
    process.exit(2);
  }
  const schnapp = JSON.parse(readFileSync(process.argv[arg + 1], "utf8"));
  const daten = schnapp.daten || schnapp;
  const mat = (daten["state:material"] || {}).bewegungen || [];
  const fz = (daten["state:fuhrpark"] || {}).fahrzeuge || [];
  const prot = (daten["state:fuhrpark"] || {}).protokolle || [];
  const jetzt = new Date();
  const m = beweisalterMaterial(mat, jetzt);
  const f = beweisalterFahrzeuge(fz, prot, jetzt);
  const forderungen = tourneeOhneOffene(tournee({ material: m, fahrzeuge: f }));
  const doc = [
    `# BEWEISRUNDE — tournee du ${jetzt.toISOString().slice(0, 16).replace("T", " ")}`,
    "",
    `Frequences : PROPOSITION du 27.08 (material ${REGELN_VORSCHLAG.material_tage} j, `
    + `fahrzeug ${REGELN_VORSCHLAG.fahrzeug_tage} j) — la decision appartient a la direction.`,
    "",
    `${m.length} position(s) dehors, ${f.length} vehicule(s), ${forderungen.length} demande(s) de preuve :`,
    "",
    ...forderungen.map((x) => `[${x.an}] ${x.was}`),
    "",
  ].join("\n");
  writeFileSync(join(repo, "docs", "AUTOPILOT", "V10", "BEWEISRUNDE.md"), doc, "utf8");
  console.log(`CONFRONTEUR: ${forderungen.length} demande(s) → docs/AUTOPILOT/V10/BEWEISRUNDE.md`);
}
