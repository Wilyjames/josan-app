// ============================================================
//  W4 · RECHTE-EINHEIT (27.10.2026) — la SAAT SQL des droits, tirée du code.
//  `node scripts/w4/rechte-saat.mjs` imprime le bloc que la migration
//  20261028030000_w4_rechte_einheit.sql porte entre ses deux marqueurs ;
//  `--pruefen` compare (sortie 1 si le SQL a dérivé du code). Le banc
//  w4-rechte-einheit fait la même comparaison.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { rechteKatalog, ANSICHT_BRAUCHT } from "../../src/lib/rechteKatalog.js";
import { DROLE_ZU_ROLLE } from "../../src/lib/rechteSpeicher.js";

export const MIGRATION = path.join(process.cwd(), "supabase", "migrations", "20261028030000_w4_rechte_einheit.sql");
export const ANFANG = "-- >>> W4-SAAT (generiert: node scripts/w4/rechte-saat.mjs — nicht von Hand ändern)";
export const ENDE = "-- <<< W4-SAAT";
/** 29.10.2026 · Koordinator #36 6494868053 : 20261028030000 est JOUÉE en Prod — on ne la touche plus jamais.
 *  Les droits entrés au catalogue du code APRÈS elle ont leur ligne de catalogue dans LEUR migration ;
 *  le bloc W4 les ignore. `saatFehlt` garde la loi : un droit du code sans saat dans AUCUNE migration reste rouge. */
export const NACH_W4 = new Set(["schreiben.chat_gruppen", "sonder.vertrag_kontingent_freigabe", "sonder.gf_abteilung_steuerung", "sonder.tagesbericht_stand", "sonder.tagesbericht_lernen_entscheiden", "sonder.aufgabe_geben", "sonder.smart_radar", "sonder.josan_ki", "sonder.papierkorb_lesen", "schreiben.urlaubkonto", "baustellen.adresse_bearbeiten", "schreiben.erloes_zuordnung", "sonder.baustelle_ueberall_loeschen", "sonder.kontrolle_vorbereiten", "sonder.lohnsperren_baustelle", "lohn.saetze_pflegen", "lohn.zuschlaege_bearbeiten", "material.miete_geld", "antraege.vorschuss_betrag_sehen", "sonder.arbzg_ausnahme", "ansicht.fzteam", "sonder.arbzg_regelung", "schreiben.leitlinien", "sonder.reparatur_freigeben", "ln.sakra_aendern", "lohn.urlaubkuerzung_entscheiden", "personal.gesundheit_lesen"]);   // 20261031097010 · schreiben.urlaubkonto : 20261031138100 (QCM B7 b, 30.10.2026)  +  20261031097010 · 20261031146100  +  20261031097010 · 20261031099910 (K1-ERLOES, QCM A1)  +  QCM LOS-R2 : 20261031137000  +  20261031097010 · 20261031099700 (K3-ZUSCHLAG-SAETZE)  +  LOT J · 20261111109000 (Geld-Sicht)  +  SMART CH6 · 20261112420200 (sonder.smart_radar)  +  T45.5 · 20261119191000 (sonder.gf_abteilung_steuerung)  +  Tagesbericht lot 5 · 20261124230000 (sonder.tagesbericht_stand ; gf + qm + admin, décision du propriétaire 25.11)  +  Tagesbericht G3 · 20261125230000 (sonder.tagesbericht_lernen_entscheiden ; gf + admin)
/** 30.10.2026 · QCM LOS-R1 (Inhaber-Entscheide B7, C5) : ein Recht der W4 bekommt NACH ihr einen Profil-Standard
 *  mehr. Der W4-Block bleibt byte-gleich (er schreibt den Standard OHNE diese Profile) ; die Gewährung und die
 *  neue Katalogzeile trägt die genannte Migration — `standardNachW4Fehlt` hält das rot, wenn sie fehlt. */
export const STANDARD_NACH_W4 = Object.freeze({
  "ansicht.todosall": { neu: ["einsatzleiter"], migration: "20261031150000_qcm_r1_rechte.sql" },     // C5 b
  "ansicht.urlaubverw": { neu: ["lohn"], migration: "20261031150000_qcm_r1_rechte.sql" },            // B7 b
  "sonder.antrag_urlaub": { neu: ["verwaltung"], migration: "20261031150000_qcm_r1_rechte.sql" },    // B7 b
  // 09.11.2026 · G40 (décision EXPLICITE de Proprietaire) : un Standard de la W4 PERD un profil après elle — `weg`.
  //  Le bloc W4 reste byte-égal (il est rejoué AVEC ce profil) ; le retrait et la ligne de catalogue sont
  //  portés par la migration nommée, et `standardNachW4Fehlt` reste rouge si elle ne nomme pas le droit.
  "ansicht.lohnauto": { neu: [], weg: ["einsatzleiter"], migration: "20261109110000_g40_einsatzleitung_ohne_lohn.sql" },
  // 11.11.2026 · HOTFIX-FLOTTE (Proprietaire : « quand le PLANIFICATEUR coche Auto ») : + les rôles de schreiben.plan.
  "sonder.plan_mit_auto": { neu: ["master", "chefin", "einsatzleiter"], migration: "20261111400500_a_plan_mit_auto_planer.sql" },
  "sonder.plan_lohnschaetzung": { neu: [], weg: ["einsatzleiter"], migration: "20261109110000_g40_einsatzleitung_ohne_lohn.sql" },
  // 14.11.2026 · A8 (F94 / L-REFUS-10 H3, DECISIONS-1111 n° 30) : la Geschäftsführung entre dans le standard de « Führerscheine pflegen »
  //  (la ligne role_permissions est à 20261111308000) ; nom du fichier = celui que pose A.mig pour 433210.
  "sonder.fuehrerschein_pflegen": { neu: ["chefin"], migration: "20261113433210_f94_gf_fuehrerschein_standard.sql" },
  // 04.12.2026 · lnb-projekte (Proprietaire : « oui c est neccessaire », DECISIONS-PROPRIETAIRE.md) : le LN-Management VOIT Projekte (pour LN-Versand).
  "ansicht.projekte": { neu: ["lnb"], migration: "20261204400000_lnb_ansicht_projekte.sql" },
});
// L'ordre du Standard dans la W4 : master puis l'ordre des profils (roles.js DROLE_ORDER) — un profil `weg` y reprend sa place.
const W4_ORDNUNG = ["master", "chefin", "teamleiter", "einsatzleiter", "unterkunft", "fahrgemeinschaft", "statistiker", "projektmanager", "lohn", "kraftstoff", "fuhrpark", "verwaltung", "material", "lnb", "qm", "mitarbeiter"];
export const w4StandardVon = (recht, standard) => {
  const n = STANDARD_NACH_W4[recht]; if (!n) return standard;
  const ohne = standard.filter((d) => !n.neu.includes(d));
  if (!(n.weg || []).length) return ohne;
  return [...ohne, ...n.weg.filter((d) => !ohne.includes(d))].sort((x, y) => W4_ORDNUNG.indexOf(x) - W4_ORDNUNG.indexOf(y));
};
/** 13.11.2026 · FAUTE-A2-droits-03 partie 2 (OUI M1 h9oz) : un droit de la W4 change de TEXTE (label, erklaerung) APRÈS elle.
 *  Le bloc W4 reste byte-égal (il est rejoué avec le texte de la W4, ci-dessous) ; le texte neuf est porté par la migration
 *  nommée, et `textNachW4Fehlt` reste rouge si elle ne nomme pas le droit. Même voie que STANDARD_NACH_W4. */
export const TEXT_NACH_W4 = Object.freeze({
  "sonder.verdienst_eigen": { label: "Eigenen Verdienst in € sehen (Mitarbeiter-App)",
    erklaerung: "Der Mitarbeiter sieht in seiner App die Euro-Beträge seines eigenen Verdienstes.",
    migration: "20261113432540_m2_verdienst_eigen_ohne_wirkung.sql" },
  // 24.12.2026 : der Assistent heisst Wily (Auftrag des Chefs, 16:21) ; nur die Wörter, die Migration ändert dieselben Zeilen.
  "sonder.josan_bilanz": { label: "Josan-Bilanz sehen und anlegen",
    erklaerung: "Sieht in der Lage die Bilanz „Was hat Josan verhindert?“ und legt Momentaufnahmen an.",
    migration: "20261224007200_wily_name_1224.sql" },
  "ansicht.assistent": { label: "Menü: Josan-Assistent", erklaerung: "Sieht den Menüpunkt „Josan-Assistent“ und kann die Seite öffnen.",
    migration: "20261224007200_wily_name_1224.sql" },
});
const w4Text = (e) => (TEXT_NACH_W4[e.recht] ? { ...e, label: TEXT_NACH_W4[e.recht].label, erklaerung: TEXT_NACH_W4[e.recht].erklaerung } : e);
const w4Stand = (e) => w4Text(STANDARD_NACH_W4[e.recht] ? { ...e, standard: w4StandardVon(e.recht, e.standard) } : e);
/** Les textes d'après la W4 dont la migration manque, ne nomme pas le droit ou ne porte pas le texte du code. */
export function textNachW4Fehlt(katalog = rechteKatalog()) {
  return Object.entries(TEXT_NACH_W4).filter(([r, { migration, label, erklaerung }]) => {
    const f = path.join(process.cwd(), "supabase", "migrations", migration);
    const e = katalog.find((x) => x.recht === r);
    if (!e || !fs.existsSync(f)) return true;
    const sql = fs.readFileSync(f, "utf8");
    // Die Migration nennt das Recht, oder sie tauscht genau die zwei Texte der W4 gegen die neuen (20261224007200).
    const hat = (s) => sql.includes("'" + s.replace(/'/g, "''") + "'"), genannt = hat(r) || (hat(label) && hat(erklaerung));
    return !genannt || !sql.includes("'" + e.label.replace(/'/g, "''") + "'") || !sql.includes("'" + e.erklaerung.replace(/'/g, "''") + "'");
  }).map(([r]) => r);
}
/** Die Nachträge, deren Migration fehlt oder das Recht nicht nennt. */
export function standardNachW4Fehlt() {
  return Object.entries(STANDARD_NACH_W4).filter(([r, { migration }]) => {
    const f = path.join(process.cwd(), "supabase", "migrations", migration);
    return !fs.existsSync(f) || !fs.readFileSync(f, "utf8").includes("'" + r + "'");
  }).map(([r]) => r);
}
const MIG_DIR = path.join(process.cwd(), "supabase", "migrations");
/** Les droits du catalogue du code sans ligne de catalogue dans aucune migration (bloc W4 compris). */
export function saatFehlt(katalog = rechteKatalog(), migrationen = fs.readdirSync(MIG_DIR).filter((f) => f.endsWith(".sql")).map((f) => fs.readFileSync(path.join(MIG_DIR, f), "utf8"))) {
  const mitKatalog = migrationen.filter((sql) => /insert\s+into\s+public\.rechte_katalog/i.test(sql));
  return katalog.map((e) => e.recht).filter((r) => !mitKatalog.some((sql) => sql.includes("('" + r + "'")));
}
/** Droits serveur déjà semés par leurs migrations : on ne les ressème pas. */
export const SERVER_VORHANDEN = new Set(["rechte.write", "mitarbeiter.write", "schreiben.chat_gruppen",   // 07.11.2026 · semé par 20261108203200 (team_gruppen, ghbb)
  "sonder.aufgabe_geben", "sonder.smart_radar", "sonder.josan_ki",   // 07.11.2026 : semé par 20261108210000 (Proprietaire 8ost, 2) ; sonder.smart_radar : semé par 20261112420200 (SMART CH6, 12.11.2026) ; sonder.josan_ki : semé par la migration smart_ki_schalter (bouton Assistent KI)
  "sonder.arbzg_ausnahme", "sonder.arbzg_regelung",   // 12.11.2026 · T37b : semé par 20261112402180 (standard chefin) ; HOTFIX 13.11 : sonder.arbzg_regelung semé par 20261113432680 (chefin, master)
  "lohn.vertragsstunden_pflegen", "personal.gesundheit_lesen",   // 27.10.2026 : semé par 20261028040000 (Stundenkonto) ; n°998 (22.11) : personal.gesundheit_lesen semé par 040700 + 030100, catalogue 030000 l.1268 hors bloc W4
  "lohn.urlaubkuerzung_entscheiden",   // P48 14.11.2026 : semé par 20261113433310 (B5 étape 1) ; + chefin sous l'interrupteur de B5 par 20261113433790 (GF-05)
  "sonder.reparatur_freigeben",   // 14.11.2026 · GF-11 : semé par 20261113433297 (standard master, chefin)
  "sonder.doku_schwellen", "sonder.papierkorb_lesen", "baustellen.adresse_bearbeiten", "schreiben.erloes_zuordnung", "sonder.baustelle_ueberall_loeschen", "sonder.kontrolle_vorbereiten", "sonder.lohnsperren_baustelle", "lohn.saetze_pflegen", "lohn.zuschlaege_bearbeiten"]);   // 27.10.2026 · r33 : semé par 20261029130000 (Dokumentation, Schwellen) · 29.10.2026 Koordinator #36 6493013719 (A5) : sonder.papierkorb_lesen semé par 20261031097010 · 30.10.2026 K1 : baustellen.adresse_bearbeiten semé par 20261031146100  +  30.10.2026 QCM A1 (K1-ERLOES) : schreiben.erloes_zuordnung semé par 20261031099910 ;   // 27.10.2026 · r33 : semé par 20261029130000 (Dokumentation, Schwellen) · 29.10.2026 Koordinator #36 6493013719 (A5) : sonder.papierkorb_lesen semé par 20261031097010  +  QCM LOS-R2 (30.10.2026) : semés par 20261031137000   // 27.10.2026 · r33 : semé par 20261029130000 (Dokumentation, Schwellen) · 29.10.2026 Koordinator #36 6493013719 (A5) : sonder.papierkorb_lesen semé par 20261031097010

const lit = (s) => "'" + String(s).replace(/'/g, "''") + "'";
const arr = (l) => "array[" + l.map(lit).join(", ") + "]::text[]";

export function saatBlock() {
  const k = rechteKatalog().filter((e) => !NACH_W4.has(e.recht)).map(w4Stand);   // Koordinator 6494868053 : W4 jouée, jamais retouchée ; STANDARD_NACH_W4 : Standard der W4
  const z = [ANFANG];
  z.push("insert into public.rechte_katalog (recht, art, gruppe, label, erklaerung, standard, unentziehbar) values");
  z.push(k.map((e) => `  (${lit(e.recht)}, ${lit(e.art)}, ${lit(e.gruppe)}, ${lit(e.label)}, ${lit(e.erklaerung)}, ${arr(e.standard)}, ${arr(e.unentziehbar)})`).join(",\n"));
  z.push("on conflict (recht) do update set art = excluded.art, gruppe = excluded.gruppe, label = excluded.label,");
  z.push("  erklaerung = excluded.erklaerung, standard = excluded.standard, unentziehbar = excluded.unentziehbar;");
  const zeilen = [];
  for (const e of k) {
    if (e.art === "schreiben" || SERVER_VORHANDEN.has(e.recht)) continue;   // schreiben : surcharge comprise, plus bas
    for (const d of e.standard) zeilen.push(`  (${lit(DROLE_ZU_ROLLE[d])}, ${lit(e.recht)})`);
  }
  z.push("insert into public.role_permissions (rolle, permission) values");
  z.push(zeilen.join(",\n"));
  z.push("on conflict do nothing;");
  z.push("insert into public.ansicht_rechte (ansicht, permission) values");
  z.push(Object.entries(ANSICHT_BRAUCHT).flatMap(([v, ps]) => ps.map((p) => `  (${lit(v)}, ${lit(p)})`)).join(",\n"));
  z.push("on conflict do nothing;");
  z.push(ENDE);
  return z.join("\n");
}

export function saatAusMigration(sql = fs.readFileSync(MIGRATION, "utf8")) {
  const a = sql.indexOf(ANFANG), e = sql.indexOf(ENDE);
  return a < 0 || e < 0 ? null : sql.slice(a, e + ENDE.length);
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname)) {
  if (process.argv.includes("--pruefen")) {
    const fehlt = saatFehlt(); const nach = standardNachW4Fehlt();
    const ok = saatAusMigration() === saatBlock() && !fehlt.length && !nach.length;
    console.log(ok ? "W4-Saat = Code" : fehlt.length ? "Rechte ohne Saat in irgendeiner Migration : " + fehlt.join(", ") : nach.length ? "Standard nach W4 ohne Migration : " + nach.join(", ") : "W4-Saat WEICHT VOM CODE AB — node scripts/w4/rechte-saat.mjs --schreiben");
    process.exit(ok ? 0 : 1);
  } else if (process.argv.includes("--schreiben")) {
    const sql = fs.readFileSync(MIGRATION, "utf8");
    const alt = saatAusMigration(sql);
    if (!alt) { console.error("Marqueurs absents"); process.exit(1); }
    fs.writeFileSync(MIGRATION, sql.replace(alt, saatBlock()));
    console.log("geschrieben");
  } else console.log(saatBlock());
}
