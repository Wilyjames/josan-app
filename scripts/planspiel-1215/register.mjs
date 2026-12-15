// Planspiel 1215 · écrit docs/planspiel-1215/element-motor.json : pour CHAQUE point dessiné, le moteur réel (fichier + fonction)
// et l'écran déjà en production qu'il ouvre (route + composant). Source : listen.json + daten.json (lecture seule).
// Les routes et composants viennent de la lecture du code (src/legacy/App.jsx, schalter.js, Lage.jsx, TagesberichteTeam.jsx…).
import fs from "node:fs"; import path from "node:path";
const D = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../../docs/planspiel-1215");
const L = JSON.parse(fs.readFileSync(path.join(D, "listen.json"), "utf8"));
const Z = JSON.parse(fs.readFileSync(path.join(D, "daten.json"), "utf8"));

const S = {
  lage: { schirm: "Lage › Leitstand", route: "/lage", komponente: "src/modules/zwillingRegler/leitstand/Leitstand.jsx", rollen: "Geschäftsführung, Administrator" },
  lageBed: { schirm: "Lage › Leitstand › Bedingungen", route: "/lage", komponente: "src/modules/zwillingRegler/leitstand/Leitstand.jsx", rollen: "Geschäftsführung, Administrator" },
  regelkreis: { schirm: "Lage › Mein Regelkreis", route: "/lage", komponente: "src/modules/zwillingRegler/etape4/ProfilRegelkreis.jsx", rollen: "jedes Profil" },
  team: { schirm: "Digitaler Zwilling › Entscheidungen & Abläufe", route: "/tagesberichte_team", komponente: "src/modules/tagesbericht/components/TagesberichteTeam.jsx → AblaufVerwaltung.jsx", rollen: "Leitung" },
  stamm: { schirm: "Digitaler Zwilling › Stamm › Funktionen", route: "/tagesberichte_team", komponente: "src/modules/tagesbericht/components/TagesberichteTeam.jsx", rollen: "Leitung" },
  signale: { schirm: "Digitaler Zwilling › Stamm › Signale aus dem Cockpit zuordnen", route: "/tagesberichte_team", komponente: "src/modules/tagesbericht/components/TagesberichteTeam.jsx", rollen: "Leitung" },
  mein: { schirm: "Mein digitaler Zwilling", route: "/mein_zwilling", komponente: "src/modules/tagesbericht/components/MeinZwilling.jsx", rollen: "jedes Büro-Profil" },
  verteilung: { schirm: "Mein digitaler Zwilling › Verteilung", route: "/mein_zwilling", komponente: "src/modules/tagesbericht/components/VerteilungRegler.jsx", rollen: "Leitung" },
  ziele: { schirm: "Zwilling-Steuerung › Ziele", route: "/zwilling_regler", komponente: "src/modules/zwillingRegler/etape7/ReglerSeite.jsx", rollen: "Geschäftsführung, Administrator" },
  plan: { schirm: "Wochenplan › ⟳ Zwilling je Baustelle", route: "/plan", komponente: "src/legacy/App.jsx (Wochenplan)", rollen: "Einsatzleitung, Leitung" },
};
const KETTE = "src/modules/zwillingRegler/kettePremium/wahrheit.js";
const E = {};
const setz = (id, datei, funktion, s, extra = {}) => { E[id] = { datei, funktion, ...(s || { schirm: null, route: null, komponente: null }), ...extra }; };

// Kette der Stunde
for (const g of Z.kette.glieder) {
  if (g.profil === "lohn") setz(`g${g.nr}`, KETTE, "freigabeStufe (nur Status, keine Lohnzahl)", null, { lohn: true, hinweis: "Lohn bleibt außen: grau, kein Link." });
  else setz(`g${g.nr}`, KETTE, `ketteBerechnen → Glied ${g.nr}`, S.lage, { modul: g.modul });
}
// Bedingungen
for (const b of Z.bedingungen) setz(`bed.${b.key}`, KETTE, "bedingungenWahr", S.lageBed, { regelGlied: "src/modules/zwillingRegler/q1Konzept/q1Konzept.js#REGEL_GLIED" });
// Baustellen (Übungswelt)
for (const p of Z.kette.projekte) setz(`bs.${p.projekt.split(" ")[1]}`, "src/modules/zwillingRegler/leitstand/kette.js", "verlusteJeGlied", S.plan);
// Funktionen, Signale, Abläufe
for (const f of L.funktionen) {
  if (f.id === "personal_lohn") setz(`fn.${f.id}`, "src/lib/zwilling/netzBasis.js", "netzBauen (KNOTEN Funktion)", null, { lohn: true, hinweis: "Lohn bleibt außen: grau, kein Link." });
  else setz(`fn.${f.id}`, "src/lib/zwilling/netzBasis.js", "netzBauen (KNOTEN Funktion)", S.stamm);
}
setz("sig.ohne", "src/lib/zwilling/verdrahtungKern.js", "verdrahten (Signal ohne Funktion)", S.signale);
for (const a of L.ablaeufe) {
  const lohn = ["monatsabschluss_lohn", "vorschuss"].includes(a.id);
  setz(`abl.${a.id}`, "src/lib/zwilling/katalogModelle-1204.gen.json", "Vorlage · simuliereSignal (src/lib/zwilling/ablaufNetz.js)", lohn ? null : S.team, lohn ? { lohn: true, hinweis: "Sichtbar, nie simuliert, kein Link." } : {});
}
// Regelkreis
setz("rk.ziel", "src/modules/zwillingRegler/stundenKette.js", "sollAbleiten (6 Quellen: Leitung → Startwert)", S.ziele);
setz("rk.vergleich", "src/modules/zwillingRegler/leitstand/ausnahmen.js", "zustandKacheln (Lücke, Engpass, Bedingungen, Ausnahmen)", S.lage);
setz("rk.zwilling", "src/modules/zwillingRegler/etape5/modulKarte.js", "MODUL_KARTE + ZwillingModulBand (Band auf jedem Modul)", S.mein);
setz("rk.hebel", "src/lib/zwilling/verdrahtungKern.js", "STUFE_FREIGEGEBEN = 1 · Katalog 1535 · KETTEN_DEFINITIONEN", S.verteilung);
setz("rk.beobachter", "src/modules/zwillingRegler/messung/schaetzung.js", "ketteSchaetzen (Median 4 Wochen, „geschätzt“)", S.lage);
setz("rk.stoerung", "src/modules/zwillingRegler/stundenKette.js", "bedingungenMessen ← Kompass (zwilling_fakten)", S.lage);
// Organe
for (const o of ["sinne", "voraus", "vorschlag", "sim", "haende", "gedaechtnis", "stimme"]) setz(`org.${o}`, "src/modules/zwillingRegler/raccord7/ZwillingAccueil.jsx", "Organ der Schleife (Konzept Kap. 9)", S.mein);
// Profile
for (const p of Object.keys(L.profile)) setz(`prof.${p}`, "src/lib/roles.js", "DROLE_LABEL", p === "lohn" ? null : S.regelkreis, p === "lohn" ? { lohn: true } : {});

const aus = { _was: "Registre « point dessiné → moteur réel → écran existant » du Planspiel 1215. Généré par scripts/planspiel-1215/register.mjs — ne pas éditer à la main.", _stand: L._stand, elemente: E };
fs.writeFileSync(path.join(D, "element-motor.json"), JSON.stringify(aus, null, 1) + "\n");
console.log("element-motor.json", Object.keys(E).length, "Elemente");
