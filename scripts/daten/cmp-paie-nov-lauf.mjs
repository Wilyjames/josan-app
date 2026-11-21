// ============================================================
//  n° cmp-paie (M8 · NUIT 21.11.2026, demande M6 v71p, OUI M3 ol5c) — LE CALCUL D'UN SHA, DANS SON ARBRE.
//  Appelé par scripts/daten/cmp-paie-nov.mjs, jamais seul : `node cmp-paie-nov-lauf.mjs <racine-du-sha>`, l'entrée
//  (state, carte, mois) sur STDIN — rien en clair sur disque (CTRL/M3, v3).
//  Il importe LA fonction de la racine donnée (src/modules/lohn/lnAbgleichVergleich.js : les mêmes portes que le
//  Lohn-Schirm — berechneLohnMonat, azkAuszahlungJeMa, bueroLohnMonat — dont la clôture photographie les chiffres),
//  pose la carte de clés, calcule le mois, et n'écrit sur stdout QUE l'agrégat (une ligne JSON après la marque) :
//  nombre de lignes, totaux internes au centime (jamais imprimés hors --montants-local), md5 de la liste triée des
//  résultats par ligne. Aucun nom, aucun maId.
//  La console de l'app est muette (elle pourrait nommer quelqu'un) ; stderr n'est pas relayé par l'appelant.
// ============================================================
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { pathToFileURL } from "node:url";
import { join } from "node:path";

const [racine] = process.argv.slice(2);
const { keys, karte, monat, abzuege = false, karteAus = null } = JSON.parse(readFileSync(0, "utf8"));
for (const m of ["log", "info", "warn", "error", "debug"]) console[m] = () => {};
const imp = (p) => import(pathToFileURL(join(racine, p)).href);
const md5 = (s) => createHash("md5").update(s).digest("hex");
const C = (x) => Math.round((+x || 0) * 100);   // au centime, en entier
/** Le NOM DE CLASSE d'une erreur, réduit à un identifiant (jamais son message). */
const klasse = (e) => { const n = (e && e.constructor && e.constructor.name) || (e && e.name) || typeof e; return /^[A-Za-z][A-Za-z0-9_]{0,40}$/.test(n) ? n : "Error"; };

/** Condition 2 de M3 (f42p) — LES ABZÜGE DU MOIS, par sorte (Vorschuss, Kraftstoff, Fuhrpark), sous une carte : la porte du
 *  Lohn-Monat de CE sha (lohn/logic.js#abzuegeJeMitarbeiter, ses trois sources ; Fuhrpark seulement si la clé du sha
 *  bussgeldAbzugAn() l'ouvre, comme LohnBereich.jsx). Rend { sorte: { n, centimes } } — aucun nom. */
async function abzugAgg(k) {
  try {
    const B = await imp("src/data/backendFlag.js").catch(() => null);
    if (B && typeof B._readFromFuerBank === "function") B._readFromFuerBank({ ...k });
    const SK = await imp("src/lib/schalterKarte.js").catch(() => null);
    if (SK && typeof SK.schalterLeserSetzen === "function") SK.schalterLeserSetzen(() => ({ ...k }));
    const { abzuegeJeMitarbeiter } = await imp("src/modules/lohn/logic.js");
    const so = keys["state:sonstige_antraege"]; const antraege = Array.isArray(so) ? so : (so && so.antraege) || [];
    const fr = keys["state:fuelreq"]; const kraftstoff = (fr && fr.lohnabzuege) || [];
    let fuhrpark = [];
    const BG = await imp("src/modules/fuhrpark/bussgeld.js").catch(() => null);
    if (BG && typeof BG.bussgeldAbzugAn === "function" && BG.bussgeldAbzugAn() && typeof BG.bestaetigteFuhrparkAbzuege === "function") {
      const fp = keys["state:lohnabzug_fuhrpark"]; fuhrpark = BG.bestaetigteFuhrparkAbzuege((fp && fp.entscheidungen) || []) || [];
    }
    const out = abzuegeJeMitarbeiter({ antraege, kraftstoff, monat, fuhrpark });
    const je = { Vorschuss: { n: 0, centimes: 0 }, Kraftstoff: { n: 0, centimes: 0 }, Fuhrpark: { n: 0, centimes: 0 }, andere: { n: 0, centimes: 0 } };
    const liste = [];
    for (const [name, pos] of (out.positionen ? out.positionen.entries() : [])) for (const p of pos) {
      const sorte = ["Vorschuss", "Kraftstoff", "Fuhrpark"].find((x) => String(p.bezeichnung || "").startsWith(x)) || "andere";
      je[sorte].n++; je[sorte].centimes += C(p.betrag);
      liste.push([md5(String(name)), sorte, C(p.betrag)]);
    }
    liste.sort((a, b) => (JSON.stringify(a) < JSON.stringify(b) ? -1 : 1));
    return { ...je, md5: md5(JSON.stringify(liste)) };   // md5 de la liste triée (empreinte de personne, sorte, centimes) : aucun nom
  } catch (e) { return { fehler: true, klasse: klasse(e) }; }   // F3 : jamais le message (il peut citer une valeur, un nom, un montant)
}

try {
  const B = await imp("src/data/backendFlag.js").catch(() => null);
  if (B && typeof B._readFromFuerBank === "function") B._readFromFuerBank({ ...karte });
  const K = await imp("src/lib/schalterKarte.js").catch(() => null);
  if (K && typeof K.schalterLeserSetzen === "function") K.schalterLeserSetzen(() => ({ ...karte }));
  const { lnAbgleichVergleich } = await imp("src/modules/lohn/lnAbgleichVergleich.js");
  const erg = lnAbgleichVergleich({ keys, monate: [monat] });
  const FELDER = ["stunden", "grundlohn", "zuschlaege", "abwesenheiten", "aufstockung", "azk", "brutto", "vma"];
  const zeilen = erg.zeilen.filter((z) => z.monat === monat).map((z) => {
    const r = { k: md5(`${z.monat}|${z.bereich}|${z.name}`), bereich: z.bereich };   // la clé de ligne : une empreinte, jamais le nom
    for (const f of FELDER) r[f] = C(z[f + "Neu"]);
    r.auszahlung = r.brutto + r.vma;
    return r;
  }).sort((a, b) => (a.k < b.k ? -1 : a.k > b.k ? 1 : 0));
  const summe = Object.fromEntries([...FELDER, "auszahlung"].map((f) => [f, zeilen.reduce((s, z) => s + z[f], 0)]));
  const agg = { monat, lignes: zeilen.length, lignesBaustelle: zeilen.filter((z) => z.bereich === "baustelle").length,
    lignesBuero: zeilen.filter((z) => z.bereich === "buero").length, centimes: summe, md5Lignes: md5(JSON.stringify(zeilen)) };
  if (abzuege) agg.abzuege = { an: await abzugAgg(karte), aus: await abzugAgg(karteAus || karte) };
  process.stdout.write("\n@@CMP-PAIE@@" + JSON.stringify(agg) + "\n");
  process.exit(0);
} catch (e) {
  process.stdout.write("\n@@CMP-PAIE@@" + JSON.stringify({ fehler: true, klasse: klasse(e) }) + "\n");   // F3 : la classe seule, jamais le message
  process.exit(3);
}
