// C2-SICHT-MA-N (compte 2, lot interne I91, 19.12.2026) — contrôle de sécurité avant la prod de la pose n (@c66236039a).
// Les lecteurs arrivés dans n SANS banc Mitarbeiter (les autres : sicht-ma-innen, sicht-ma-planspiel, sicht-ma-terrain) :
// planspiel1215/lesen/innen/{signale (n°47), baustelle, mitarbeiter, ablauf}.js et lesen/fil.js — lus, jamais modifiés.
// Monde PIÉGÉ : chaque ligne de chaque source porte un collègue (m2 « Bruno Fremd »), un motif (« Krankheit »), une ville
// (« Dresden », « Köln ») et des montants (1234,56 € ; 18,75). Règles : un Mitarbeiter ne voit que lui ; jamais de montant ;
// jamais de motif d'absence ; jamais de ville ; sans `selbst`, aucun nom. Convention F43 : `it` = sain ; `it.fails` = fuite.
// (« Fremd » seul n'est pas un piège : « Eigentum der Maßnahme setzen (Josan / Fremdfirma) » est un titre de pas du catalogue.)
import { describe, it, expect } from "vitest";
import { lesenInnenSignale, ANSICHTEN as A_SIG, QUELLEN as Q_SIG } from "../../modules/planspiel1215/lesen/innen/signale.js";
import { lesenInnenBaustelle, QUELLEN as Q_BS } from "../../modules/planspiel1215/lesen/innen/baustelle.js";
import { lesenInnenMitarbeiter, QUELLEN as Q_MA } from "../../modules/planspiel1215/lesen/innen/mitarbeiter.js";
import { lesenInnenAblauf, QUELLEN as Q_AB } from "../../modules/planspiel1215/lesen/innen/ablauf.js";
import { lesenFil } from "../../modules/planspiel1215/lesen/fil.js";

const HEUTE = "2026-12-16";
const LEUTE = [
  { id: "m1", name: "Anna Selbst", wohnort: "Köln", stadt: "Köln", plz: "50667" },
  { id: "m2", name: "Bruno Fremd", wohnort: "Dresden", stadt: "Dresden", plz: "01067" },
];
const zeile = (ma, i) => ({
  id: `x${i}`, ma, maId: ma, mitarbeiterId: ma, mitarbeiter: ma, personId: ma, empfaengerId: ma, fahrerId: ma, an: ma,
  name: LEUTE.find((p) => p.id === ma).name, text: "Krankheit, wohnt in Dresden, 1234,56 €", titel: "Krankheit", typ: "krankmeldung",
  grund: "Krankheit", motiv: "Krankheit", status: "offen",
  datum: "2026-12-15", tag: "2026-12-15", von: "2026-12-15", bis: "2026-12-16", ts: "2026-12-15T08:00:00Z", createdAt: "2026-12-15T08:00:00Z",
  baustelleId: "b1", baustelle: "Baustelle Eins", ort: "Dresden", stadt: "Dresden", wohnort: "Dresden",
  betrag: 1234.56, stundenlohn: 18.75, brutto: 2222.22, teilnehmer: [ma], mitfahrer: [ma],
});
function welt(quellen) {
  const q = {};
  for (const k of quellen) q[k] = k === "mitarbeiter" ? LEUTE : [zeile("m1", 1), zeile("m2", 2)];
  q.baustellen = [{ id: "b1", name: "Baustelle Eins" }];
  return q;
}
const VERBOTEN = ["Bruno", "Bruno Fremd", "Krankheit", "Dresden", "Köln", "01067", "50667", "1234", "18.75", "18,75", "2222"];
const verraten = (r) => { const s = JSON.stringify(r) || ""; return VERBOTEN.filter((w) => s.includes(w)); };

const LESER = [
  ["innen/signale.js (n°47)", lesenInnenSignale, Q_SIG],
  ["innen/baustelle.js", lesenInnenBaustelle, Q_BS],
  ["innen/mitarbeiter.js", lesenInnenMitarbeiter, Q_MA],
  ["innen/ablauf.js", lesenInnenAblauf, Q_AB],
  ["fil.js", lesenFil, ["ereignisse", "verlauf", "mitarbeiter", "signale", "nachrichten"]],
];
const ALLE_RECHTE = [...A_SIG, "plan", "baustelle", "baustellen", "mitarbeiter", "heute", "team", "chat"];

describe("C2-SICHT-MA-N · lecteurs de la pose n, compte Mitarbeiter m1, monde piégé", () => {
  for (const [datei, fn, quellen] of LESER) {
    it(`${datei} : selbst = m1, droits les plus larges — ni collègue, ni motif, ni ville, ni montant`, () => {
      expect(verraten(fn(welt(quellen), { profil: "mitarbeiter", selbst: "m1", heute: HEUTE, rechte: ALLE_RECHTE }))).toEqual([]);
    });
    it(`${datei} : profil mitarbeiter SANS selbst — aucun nom, pas même le sien`, () => {
      const r = fn(welt(quellen), { profil: "mitarbeiter", heute: HEUTE, rechte: ALLE_RECHTE });
      expect([...verraten(r), ...(JSON.stringify(r) || "").includes("Anna Selbst") ? ["Anna Selbst"] : []]).toEqual([]);
    });
    it(`${datei} : profil inconnu (hors bureau) — aucun nom`, () => {
      const r = fn(welt(quellen), { profil: "gast", heute: HEUTE, rechte: ALLE_RECHTE });
      expect([...verraten(r), ...(JSON.stringify(r) || "").includes("Anna Selbst") ? ["Anna Selbst"] : []]).toEqual([]);
    });
  }
  it("innen/signale.js : un Mitarbeiter avec ses droits réels (heute, plan) n'ouvre pas l'intérieur Signale", () => {
    const r = lesenInnenSignale(welt(Q_SIG), { profil: "mitarbeiter", selbst: "m1", heute: HEUTE, rechte: ["heute", "plan"] });
    expect(r && r.verweigert).toBe(true);
  });
  it("contre-épreuve : le piège est vu — le bureau (chefin) lit le nom du collègue dans innen/mitarbeiter.js", () => {
    const r = lesenInnenMitarbeiter(welt(Q_MA), { profil: "chefin", heute: HEUTE, rechte: ALLE_RECHTE });
    expect(JSON.stringify(r)).toContain("Bruno Fremd");
  });
});

// ── Serveur : les migrations arrivées dans n (diff pose m → n, ajoutées, hors paie), lues, jamais modifiées ─────────────────
// Chaque fonction ouverte à `authenticated` (donc à un compte Mitarbeiter) doit passer par une garde du bureau :
// zwilling_regler_garde() (« Nur für das Büro »), vernetzung_auftrag_schritt() (qui l'appelle), ou la Leitung
// (tagesbericht_ablauf_konto() = 'leitung'). Une seule exception, nommée : zwilling_ereignis_melden — un compte Mitarbeiter
// SIGNALE un fait (Ausfall, Problem) ; la fonction rend l'id et les profils destinataires, jamais une personne ni un motif.
import { readFileSync } from "node:fs";
import { join } from "node:path";
const MIG = join(__dirname, "../../../supabase/migrations");
const MIGRATIONEN_N = [
  "20261218540200_v2_dossier_vorpruefung.sql", "20261218540300_v2_ticks_datum_sicher.sql", "20261218550000_v2_dossier_zweiter.sql",
  "20261218560000_fix_403_rest.sql", "20261218570000_v2_dossier_zweiter_entscheider.sql", "20261218580000_selbst_rueckgaengig_version.sql",
  "20261218581000_vernetzung_rueckgaengig_reservieren.sql", "20261218590000_v2_dossier_zwei_tabs.sql", "20261218595000_v2_dossier_grund.sql",
  "20261218595100_v2_r10_schicht_offen_schliessen.sql", "20261218595200_v2_l2_konflikt_gedeckt.sql", "20261218595300_v2_ueberwachung_puls_gruppen.sql",
  "20261218595400_v2_signal_marken_serverzeit.sql", "20261218595600_zwilling_ereignis_frist_vorwaerts.sql", "20261218600000_projekte_deckel.sql",
  "20261219503600_v2_chat_ereignis.sql",
];
const GARDE = /zwilling_regler_garde\(\)|vernetzung_auftrag_schritt\(|tagesbericht_ablauf_konto\(\) is distinct from 'leitung'/;
const AUSNAHME = Object.freeze({ zwilling_ereignis_melden: "le Mitarbeiter signale un fait ; rend id + profils, aucune personne" });
function offeneFunktionen() {
  const out = [];
  for (const datei of MIGRATIONEN_N) {
    const sql = readFileSync(join(MIG, datei), "utf8");
    for (const m of sql.matchAll(/grant execute on function public\.([a-z0-9_]+)\([^)]*\) to ([^;]+);/g)) {
      if (!/\bauthenticated\b/.test(m[2])) continue;
      const start = sql.lastIndexOf(`create or replace function public.${m[1]}(`, m.index);
      const ende = sql.indexOf("$$;", start);
      out.push({ datei, fn: m[1], koerper: start >= 0 && ende > start ? sql.slice(start, ende) : "" });
    }
  }
  return out;
}

describe("C2-SICHT-MA-N · serveur : les RPC nouvelles de n ouvertes à un compte connecté", () => {
  it("les 16 migrations sont là, et au moins une RPC ouverte est vue (le banc lit vraiment)", () => {
    expect(offeneFunktionen().length).toBeGreaterThan(5);
  });
  it("chaque RPC ouverte passe par une garde du bureau ou de la Leitung (sauf l'exception nommée)", () => {
    const ohne = offeneFunktionen().filter((f) => !AUSNAHME[f.fn] && !GARDE.test(f.koerper)).map((f) => `${f.datei}#${f.fn}`);
    expect(ohne).toEqual([]);
  });
  it("contre-épreuve : un corps sans garde est attrapé", () => {
    expect(GARDE.test("begin return (select jsonb_agg(x) from public.zwilling_entscheidungen x); end")).toBe(false);
  });
});
