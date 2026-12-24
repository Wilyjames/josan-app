// ============================================================
//  C2-KONZEPT · 22.12.2026 — L'INVENTAIRE UNIQUE de la ville (audit AU-5.9 et AU-5.10) : une ligne par chose, lue dans le code du jour,
//  la même pour les modules, la carte, les intérieurs, la recherche, les gestes et la simulation. Jamais chargé par l'app : le script
//  scripts/planspiel-inventar-1222/inventar.mjs l'appelle et écrit inventar.gen.json (petit, pour la recherche) et la table lisible.
//  `schalter` : la clé dont la chose dépend (signaux) ; clé AUS, la ville ne la montre pas, et c'est voulu.
//  Une ligne : { id, art, name, quelle, profile (qui la voit), objekt (ce qu'elle traite), schritt (halte 1–7 ou null), ort (où elle mène
//  dans la ville = le lien de retour), schirm (l'écran de l'app ou null), kann: [zeigen, durchspielen, einstellen, öffnen] }.
//  L'id est celui de la ville (mod.<vue>, sig.<typ>, abl.<id>, prof.<profil> …) ; ce que la ville ne nomme pas a un id à lui (modul.<dossier>,
//  regel.<n>, weg.<ancien mécanisme>, innen.<lieu>) et mène au lieu qui le porte. Rien n'est deviné : inconnu = null, et la table le dit.
// ============================================================
import { SIGNALE } from "../../../../signale1216/signalPlan.js";
import KAT from "../../../lesen/ablaeufeKatalog1217.gen.json";
import MODELLE from "../../../../../lib/zwilling/katalogModelle-1204.gen.json";
import { DROLE_LABEL, ansichtenVon } from "../../../../../lib/roles.js";
import { MODUL_KARTE } from "../../../../zwillingRegler/etape5/modulKarte.js";
import { KETTEN_DEFINITIONEN } from "../../../../../lib/ketten/repository.js";
import { ablaeufeHeute, signaleHeute } from "../heute/stand.js";
import { MODULE, ausserhalbVon } from "../profile/module.js";
import { REGELN } from "../profile/zeilen.js";
import { mechanismen } from "../profile/mechanismen.js";
import { GLIEDER, BEDINGUNGEN } from "../profile/daten.js";

const PROFILE = Object.keys(DROLE_LABEL), sieht = new Map(PROFILE.map((p) => [p, new Set(ansichtenVon(p) || [])]));
const wer = (v) => (v ? PROFILE.filter((p) => sieht.get(p).has(v)) : []);
const GELESEN = import.meta.glob("../ville-module-*/module.js", { eager: true });
const INNEN = Object.keys(import.meta.glob("../../../lesen/innen/modell1222/domaenen/*.js")).map((p) => p.split("/").pop().replace(".js", "")).filter((n) => !n.startsWith("_")).sort();
/** Le lieu de la ville qui ouvre l'intérieur d'un domaine. */
const INNEN_ORT = { wochenplan: "g2", baustellen: "g4", baustelle: "g4", projekte: "g1", berichte: "prof.lnb", finanzen: "g7", kommunikation: "ort.kanal", signale: "org.sinne", antraege: "bed.person_regel", administrator: "prof.master" };

/** Les modules lus aujourd'hui (compte 4, K1 à K3) : dossier → { id, name, haus, von }. `fensterDa` : les noms des fenêtres présentes. */
export function gelesenVon() {
  const je = new Map(), da = [];
  for (const [pfad, M] of Object.entries(GELESEN)) {
    const von = /ville-module-([a-z-]+)\//.exec(pfad)[1]; da.push(von);
    for (const liste of Object.values(M).filter(Array.isArray)) for (const x of liste) if (x && x.id && x.haus) for (const o of Array.isArray(x.ordner) && x.ordner.length ? x.ordner : [x.id]) if (!je.has(o)) je.set(o, { id: x.id, name: x.name, haus: x.haus, ansicht: x.ansicht || null, von });
  }
  return { je, da: da.sort() };
}
/** Les dossiers nés après l'inventaire du concept (13.12), chacun avec ce qu'il est. */
const NAME = Object.freeze({ autopilotPlanung: "Autopilot der Planung", autopilotRessourcen: "Autopilot der Ressourcen", planspiel1215: "Digitaler Zwilling", signale1216: "Signale", telPremium: "Ansicht für das Telefon", v2: "Fähigkeiten des Zwillings", wochenplan: "Wochenplan", zwillingZustand: "Zustand des Zwillings", zwillingMa: "Mein Zwilling der Mitarbeiter", zwillingRegler: "Regler des Zwillings" });
const INNEN_NAME = Object.freeze({ administrator: "Administration", antraege: "Anträge", baustelle: "Eine Baustelle", baustellen: "Baustellen", berichte: "Berichte und Nachweise", chefin: "Geschäftsführung", fahrgemeinschaft: "Fahrgemeinschaft", finanzen: "Finanzen", fuhrpark: "Fuhrpark", kommunikation: "Kommunikation", kraftstoff: "Kraftstoff", material: "Material", mitarbeiter: "Mitarbeiter", projekte: "Projekte", projektmanager: "Projektleitung", qm: "Qualitätsmanagement", sakra: "Sakra", signale: "Signale", statistiker: "Statistik", unterkunft: "Unterkunft", verwaltung: "Verwaltung", wochenplan: "Wochenplan" });
const NEU = Object.freeze({
  zwillingMa: "Mein Zwilling der Mitarbeiter: am 13.12. schon gebaut, im Konzept aber außerhalb der 73 gezählt.",
  zwillingRegler: "Der Regler selbst: am 13.12. schon gebaut, im Konzept nicht als Modul gezählt.",
});
/**
 * Les dossiers de modules, un par un. `ordner` : la liste du disque aujourd'hui ; `damals` : celle du commit de l'inventaire (13.12).
 * stand : "im_konzept" | "neu" | "nicht_gezaehlt" | "weg".
 */
export function modulTabelle(ordner, damals) {
  const { je } = gelesenVon(), alt = new Map(MODULE.map((m) => [m.id, m])), D = new Set(damals), O = new Set(ordner);
  return [...new Set([...ordner, ...alt.keys()])].sort((a, b) => a.localeCompare(b, "de")).map((o) => {
    const m = alt.get(o), g = je.get(o) || null, stand = !O.has(o) ? "weg" : m ? "im_konzept" : D.has(o) ? "nicht_gezaehlt" : "neu";
    return { ordner: o, name: (m && m.label) || NAME[o] || (g && g.name) || null, stand, technisch: !!(m && m.technisch), domaene: m ? m.domaene : null, ansicht: (m && m.ansicht) || (g && g.ansicht) || null, haus: (g && g.haus) || (m && m.fach[0] ? `prof.${m.fach[0]}` : null), gelesen: g ? { id: g.id, von: g.von } : null,
      hinweis: stand === "nicht_gezaehlt" ? NEU[o] || null : stand === "neu" ? "Nach dem 13.12. dazugekommen." : stand === "weg" ? "Den Ordner gibt es nicht mehr." : m.technisch ? "Technik ohne eigene Entscheidung." : null };
  });
}

const zeile = (id, art, name, quelle, x = {}) => ({ id, art, name, quelle, profile: x.profile || [], objekt: x.objekt || null, schritt: x.schritt ?? null, ort: x.ort || id, schirm: x.schirm || null, ...(x.schalter ? { schalter: x.schalter } : {}), kann: ["zeigen", ...(x.spielen ? ["durchspielen"] : []), ...(x.stellen ? ["einstellen"] : []), ...(x.schirm ? ["öffnen"] : [])] });
const JE_SIGNAL = new Map(SIGNALE.map((s) => [s.typ, s.schalter || null]));
const GLIED_JE_PROFIL = new Map(GLIEDER.flatMap((g) => g.profile.map((p) => [p, g.nr])).reverse());

/** Tout l'inventaire. `zeilen` : docs/ZWILLING-1213/KATALOG-1213.json. → { zahlen, eintraege, katalog } */
export function inventar({ ordner, damals, zeilen }) {
  const E = [], Z = signaleHeute(), A = ablaeufeHeute();
  for (const g of GLIEDER) E.push(zeile(`g${g.nr}`, "bahnhof", g.label, "profile/daten.js", { profile: g.profile, objekt: "schicht", schritt: g.nr, spielen: g.nr !== 6, stellen: g.nr !== 6 }));
  for (const b of BEDINGUNGEN) E.push(zeile(`bed.${b.key}`, "bedingung", b.label, "profile/daten.js", { profile: b.profile, objekt: "schicht", schritt: 2, spielen: true, stellen: true }));
  for (const p of PROFILE) E.push(zeile(`prof.${p}`, "profil", DROLE_LABEL[p], "src/lib/roles.js", { profile: [p], objekt: "person", schritt: GLIED_JE_PROFIL.get(p) ?? null, spielen: p !== "lohn", stellen: p !== "lohn" }));
  for (const [p, n, nr] of [["mitarbeiter", "Mitarbeiter", 4], ["sakra", "Sakra", 5]]) E.push(zeile(`prof.${p}`, "draussen", n, "plan1222/profile/daten.js", { profile: [p], objekt: "person", schritt: nr, spielen: true }));
  for (const x of MODELLE.funktionen) E.push(zeile(`fn.${x.id}`, "funktion", x.name || x.titel || x.id, "src/lib/zwilling/katalogModelle-1204.gen.json", { profile: [x.abteilung], objekt: "person", ort: `fn.${x.id}`, spielen: x.abteilung !== "lohn" }));
  for (const [code, k] of Object.entries(KETTEN_DEFINITIONEN)) E.push(zeile(`kette.${code}`, "kette", k.titel || k.name || code, "src/lib/ketten/repository.js", { objekt: "ablauf" }));
  for (const [v, k] of Object.entries(MODUL_KARTE)) E.push(zeile(`mod.${v}`, "bildschirm", k.modul, "src/modules/zwillingRegler/etape5/modulKarte.js", { profile: wer(v), objekt: k.faden[0] || null, schirm: v }));
  for (const s of Z) E.push(zeile(`sig.${s.typ}`, "signal", s.name, "src/modules/signale1216/signalPlan.js", { profile: s.an.filter((p) => DROLE_LABEL[p]), objekt: "signal", schalter: JE_SIGNAL.get(s.typ) }));
  for (const a of A.mitSchritten) E.push(zeile(`abl.${a.id}`, "ablauf", a.name, "lesen/ablaeufeKatalog1217.gen.json", { profile: DROLE_LABEL[a.profil] ? [a.profil] : [], objekt: "ablauf", spielen: true }));
  for (const a of A.lohn) E.push(zeile(`abl.${a.id}`, "ablauf", a.name, "lesen/ablaeufeKatalog1217.gen.json", { profile: ["lohn"], objekt: "ablauf", ort: "prof.lohn" }));
  for (const d of INNEN) E.push(zeile(`innen.${d}`, "gebaeude", INNEN_NAME[d] || null, `lesen/innen/modell1222/domaenen/${d}.js`, { objekt: d, ort: INNEN_ORT[d] || `prof.${d}` }));
  for (const m of modulTabelle(ordner, damals)) if (m.stand !== "weg") E.push(zeile(`modul.${m.ordner}`, "modul", m.name || m.ordner, `src/modules/${m.ordner}`, { profile: wer(m.ansicht), ort: m.ansicht && MODUL_KARTE[m.ansicht] ? `mod.${m.ansicht}` : m.haus || "ort.fenster", schirm: m.ansicht }));
  for (const r of REGELN) E.push(zeile(`regel.${r.nr}`, "regel", r.label, "plan1222/profile/zeilen.js", { ort: "kat" }));
  for (const w of mechanismen(null).liste) E.push(zeile(`weg.${w.id}`, "alter_weg", w.label, "plan1222/profile/mechanismen.js", { ort: "kat" }));
  const ohne = zeilen.filter((z) => ausserhalbVon(z.m) != null);
  return { eintraege: E, zahlen: { ordnerHeute: ordner.length, ordnerKonzept: MODULE.length, ordnerDamals: damals.length, bildschirme: Object.keys(MODUL_KARTE).length, profile: PROFILE.length, funktionen: MODELLE.funktionen.length, ketten: Object.keys(KETTEN_DEFINITIONEN).length, signale: SIGNALE.length, signaleMitSchalter: SIGNALE.filter((s) => s.schalter).length, ablaeufe: KAT.ablaeufe.length, ablaeufeLohn: A.lohn.length, regeln: REGELN.length, alteWege: mechanismen(null).liste.length, gebaeude: INNEN.length,
    katalogzeilen: zeilen.length, zeilenInModulen: zeilen.length - ohne.length, zeilenAusserhalb: ohne.length }, module: modulTabelle(ordner, damals), zeilenJeModul: zeilen.reduce((n, z) => ({ ...n, [z.m]: (n[z.m] || 0) + 1 }), {}), ketten: Object.keys(KETTEN_DEFINITIONEN) };
}

/** Les écarts de l'inventaire avec lui-même, en phrases ; [] = tenu. `ids` : les ids de la ville (facultatif, banc du navigateur). */
export function inventarFehler(I, ids = null) {
  const f = [], da = new Set();
  for (const e of I.eintraege) {
    if (da.has(e.id)) f.push(`doppelt : ${e.id}`); da.add(e.id);
    if (!e.quelle || !e.ort || !e.kann.length) f.push(`incomplet : ${e.id}`);
    if (!e.name) f.push(`sans nom : ${e.id}`);
  }
  for (const e of I.eintraege) if (!da.has(e.ort) && !/^(kat|netz|ort\.|org\.|zw\.)/.test(e.ort)) f.push(`${e.id} mène à ${e.ort}, qui n'existe pas`);
  if (ids) for (const e of I.eintraege) if (!ids.has(e.ort)) f.push(`${e.id} mène à ${e.ort}, absent de la ville`);
  return f;
}
