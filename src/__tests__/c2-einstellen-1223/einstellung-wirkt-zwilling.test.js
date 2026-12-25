// C2-EINSTELLEN (23.12.2026) — chaque réglage du Zwilling AGIT : lire le vrai lecteur, changer, relire, revenir, relire (arbre entier, PGlite, comptes inventés).
//  L'app est celle de la prod : les portes par défaut (PORTEN, REGLER_LESER), avec supabase.rpc joué ici. Rien ne sort du banc.
import { it, expect, beforeAll, afterAll, vi } from "vitest";
// LANG (rund 10 Minuten) : seulement par scripts/c2-einstellen-1223/messen.sh (AUS / AUSZ), pas dans la suite ordinaire.
const LANG = !!(process.env.AUS || process.env.AUSZ);
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";

const S = vi.hoisted(() => ({ rpc: null, an: new Set() }));
vi.mock("../../lib/verlauf.js", async (orig) => ({ ...(await orig()), logEreignis: async () => {}, verlaufAkteur: () => null }));
vi.mock("../../supabase.js", () => ({ supabase: { rpc: async (n, a) => {
  try { return { data: await S.rpc(n, a || {}), error: null }; } catch (e) { return { data: null, error: { code: String(e.code || ""), message: String(e.message || "") } }; }
} } }));
const karte = () => Object.fromEntries([...S.an].map((k) => [k, "an"]));
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (k) => S.an.has(k), readFromKarte: () => karte() }));
vi.mock("../../lib/schalterKarte.js", async (orig) => ({ ...(await orig()), schalterAn: (k) => S.an.has(k), readFromKarte: () => karte() }));

import { reglerLesen, reglerKatalog, reglerNach, reglerUebernehmen, reglerZurueck } from "../../modules/planspiel1215/host/plan1222/regler/index.js";
import { REGLER_LESER } from "../../modules/planspiel1215/host/plan1222/regler/lesen.js";
import { pultLesen, PULT_LESER } from "../../modules/planspiel1215/host/pupitre/pupitreDaten.js";

const AN = ["fix:profilziel_wirkt_1223", "fix:stufe_loesen_1223", "fix:selbst_eigene_1219", "fix:selbst_stopp_deckel_1219", "zwilling:regler_1213", "fix:soll_bedingung_1222", "zwilling:regler_eine_seite_1213", "zwilling:fristen_portee_1213", "fix:v2_tafel_nachweis_1221", "zwilling:stundenkette_1213", "zwilling:leitstand_voll_1213", "zwilling:katalog_verteilung_1213", "zwilling:autopilot_1214",
  "zwilling:stufe5_1213", "zwilling:q1_konzept_1213", "zwilling:q6_konzept_1213", "zwilling:f2b_fristen_1213", "zwilling:fristen_wirken_1213", "fix:nur_hauptprofil_1213",
  "zwilling:concept_reste_1213", "vernetzung:leser_1217", "vernetzung:kette_1217", "tagesbericht:modul", "tagesbericht:ablauf", "tagesbericht:netz", "netz:motor_1201", "netz:zwilling_verlauf_1201", "netz:steuerung_1201",
  // Z3, 25.12. : les clés allumées en production qui changent ce qui se règle
  "fix:autonomie_ohne_deckel_1221", "planung:nur_einsatzleitung_1225", "vernetzung:frist_einheit_1217", "zwilling:signal_fristen_1223", "zwilling:einstellung_sofort_1225", "vernetzung:ausfuehrer_1217", "netz:stufen_1201", "netz:echt_anwenden_1202", "netz:echt_alles_1202", "netz:echtbetrieb_freigabe", "zwilling:signal_regler_1204", "vernetzung:wirkung_lohn_1217"];   // la dernière n'est PAS en production : sans elle, les Abläufe de la paie restent fermés
let W, WER = "chefin";
const J = (x) => JSON.stringify(x);
const alsWert = (v) => (v && typeof v === "object" && !Array.isArray(v) ? J(v) : v);
S.rpc = async (name, args) => {
  const n = Object.keys(args);
  if (!/^[a-z0-9_]+$/.test(name) || n.some((x) => !/^p_[a-z_]+$/.test(x))) throw Object.assign(new Error("nom"), { code: "42883" });
  await W.exec("begin");
  try {
    await W.query("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN[WER].sub, role: "authenticated" })]);
    await W.exec("set local role authenticated");
    const platz = n.map((x, i) => `${x} => $${i + 1}`).join(", ");
    const r = (await W.query(`select public.${name}(${platz}) r`, n.map((x) => alsWert(args[x])))).rows[0].r;
    await W.exec("commit");
    return r;
  } catch (e) { await W.exec("rollback"); throw e; }
};
// Les appels de l'app partent en parallèle ; une seule transaction à la fois dans PGlite.
let schlange = Promise.resolve();
const roh = S.rpc;
S.rpc = (name, args) => { const p = schlange.then(() => roh(name, args)); schlange = p.catch(() => {}); return p; };

// le Leitstand complet lit cent sources de l'app : ici, seulement ce dont le Soll a besoin (l'historique des semaines)
// L'une après l'autre : deux import() simultanés d'un module simulé depuis le même fichier rendent le VRAI module au second
//  (limite de vitest ; il s'arrête faute de window, et la lecture tombe à tort).
const nacheinander = (o) => { let q = Promise.resolve(); return Object.fromEntries(Object.entries(o).map(([k, f]) => [k, (x) => { const p = q.then(() => f(x)); q = p.catch(() => {}); return p; }])); };
const PULT = { ...nacheinander(PULT_LESER), karte: PULT_LESER.karte };
const LESER = nacheinander({ ...REGLER_LESER, leitstand: async () => ({ historie: await S.rpc("zwilling_kette_woche_lesen", {}) }),
  pult: ({ profil }) => (profil === "chefin" ? pultLesen({ profil, leser: PULT }) : null) });
const O = (profil = WER) => ({ profil, porten: { leser: LESER } });
const katalog = async (profil = WER) => { const quellen = await reglerLesen({ profil, leser: LESER, betriebswerte: true }); return { quellen, k: reglerKatalog({ quellen, profil }) }; };

beforeAll(async () => {
  if (!LANG) return;
  W = await weltAufbauen();
  const sql = await W.query("select prosrc from pg_proc where proname = 'vernetzung_kette_an'");
  for (const m of String(sql.rows[0] && sql.rows[0].prosrc).matchAll(/'([a-z0-9_]+:[a-z0-9_]+)'/g)) AN.push(m[1]);
  AN.forEach((k) => S.an.add(k));
  await W.query("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value", [J(karte())]);
  await W.exec(fs.readFileSync("supabase/migrations/20261224022200_regler_sofort_und_spur_1225.sql", "utf8"));   // les Fristen du serveur se branchent quand la clé est allumée, comme en production
  const mo = String((await W.query("select (public.zwilling_montag_heute() - 7)::text m")).rows[0].m);
  for (const [g, h] of [[1, 100], [2, 98], [3, 95], [5, 90], [7, 88]]) await W.query("insert into public.zwilling_kette_woche (montag, glied, stunden) values ($1::date, $2, $3)", [mo, g, h]);
}, 900000);
afterAll(async () => { if (W) await W.close(); });


// ---------------------------------------------------------------------------------------------------------------
import fs from "node:fs";
import { sollJeGliederVoll, profilSollAusGesamt } from "../../modules/zwillingRegler/leitstand/kette.js";
import { reglerZielZeile } from "../../modules/zwillingRegler/conceptReste/reglerZiele.js";
import { profilSollKarte } from "../../modules/zwillingRegler/eineSeite/sollZieleRein.js";
import { schwelleFuer, istSpaet, profilZieleVoll, zieleDefinition } from "../../modules/zwillingRegler/leitstand/ziele.js";
import { fristenSetzen, bedingungVorlauf, fristGefunden } from "../../modules/zwillingRegler/leitstand/fristenWirken.js";
import { fristTage } from "../../modules/zwillingRegler/q1Konzept/rechnen.js";
import { frische } from "../../modules/zwillingRegler/stundenKette.js";
import { entscheidungRang } from "../../lib/entscheidungen.js";
import { fuhrparkHorizontTage } from "../../lib/vorschau/fuhrpark.js";
import { ablaufVorschau } from "../../lib/vorschauAblauf.js";
import { modellParameter } from "../../modules/projekte/nachtragModell.js";
import { einordnung, WEITERE, PLAN_KLASSE } from "../../modules/signale1216/signalStandard.js";
import { ohneAntwortTage } from "../../lib/warnFristen1225.js";
import { betriebswerteMerken, BETRIEBSWERT_KEYS } from "../../lib/betriebswerte1225.js";
import { relanceRegelnMitStandard } from "../../modules/bestaetigung/versionierung.js";
import { BESTAETIGUNG_FRIST_H } from "../../modules/bestaetigung/rueck.js";
import { LN_ESKALATION_SCHWELLE } from "../../modules/ln/managementRepository.js";
import { folgeAufgabeEntwurf } from "../../modules/tagesbericht/ablauf.js";
import MODELLE from "../../modules/tagesbericht/__tests__/fixtures/ablaeufe-prod-20261207-nach-v1.json";

const q1 = async (s, p = []) => { const r = (await W.query(s, p)).rows[0]; return r ? Object.values(r)[0] : null; };
const HEUTE = "2026-12-23", JETZT = "2026-12-23T12:00:00Z";
const vorTagen = (n) => new Date(Date.parse(JETZT) - n * 86400000).toISOString();
const vorStd = (n) => new Date(Date.parse(JETZT) - n * 3600000).toISOString();
const in_ = async (fn) => { await W.exec("begin"); try { return await fn(); } finally { await W.exec("rollback"); } };
const KETTE = { luecke: 100, glieder: [1, 2, 3, 4, 5, 6, 7].map((nr) => ({ nr, name: String(nr), profil: ["", "projektmanager", "einsatzleiter", "teamleiter", "sakra", "lnb", "lohn", "chefin"][nr], gemessen: true, wirksam: 1000 - nr * 40, stunden: 1000 - nr * 40, verlust: 40 })) };
const ZIEL_PROFIL = { entscheidung_2t: "chefin", blockiert_2t: "teamleiter", abwesenheit_tag: "einsatzleiter", vorschuss_2t: "lohn", ruecklauf_2t: "lnb", beleg_48h: "kraftstoff", nk_5t: "qm" };
const BEDPROF = { person_regel: "verwaltung", einweisung: "qm", fahrzeug: "fuhrpark", fahrt: "fahrgemeinschaft", unterkunft: "unterkunft", material: "material", kraftstoff: "kraftstoff", system: "master" };
let modellNach = new Map(); const ZWEIT = {};

/** Le résultat de ceux qui LISENT le réglage, jamais du catalogue lui-même. → [phrase courte allemande, valeur mesurée] */
async function messen(r) {
  const [, b, c] = r.id.split(".");
  if (r.art === "soll") {
    const soll = (await S.rpc("zwilling_soll_lesen", {})).soll || [];
    const bed = Object.keys(BEDPROF).map((key) => ({ key, profil: BEDPROF[key], stunden: 20, gemessen: true }));
    return ["Soll und Abstand je Profil in der Stundenkette", J(profilSollAusGesamt(KETTE, sollJeGliederVoll(soll, {}, {}), bed, { leitung: soll }))];
  }
  if (r.art === "profilziel") {
    const karte = profilSollKarte(await S.rpc("zwilling_profilziel_soll_lesen", {}));
    const p = b === "profil" ? c : b, faelle = { gelesen: true, stumm: [], aufgaben: zieleDefinition(p).ziele.flatMap((z) => z.regeln.flatMap((regel) => [1, 2, 3].map((i) => ({ id: `${regel}:${i}`, regel, text: "Fall", seit: "2026-10-01", tag: "2026-10-01" })))) };
    return ["Ziel des Profils: erreicht oder Abweichung", J([profilZieleVoll(p, faelle, { heute: HEUTE, profilSoll: karte }).ziele.map((z) => [z.id, z.stand, z.basis && z.basis.erlaubt]), (reglerZielZeile(p, { soll: karte }) || { ziele: [] }).ziele.map((z) => [z.id, z.soll])])];
  }
  if (r.art === "vertretung") return in_(async () => {
    await W.query("insert into public.tagesbericht_fenster (id, profil_id, von, bis, quelle) select gen_random_uuid(), x, public.tagesbericht_heute(), public.tagesbericht_heute(), 'leitung' from unnest(public.zwilling_hp_konten($1)) x", [b]);
    return ["Wer die Aufgaben sieht, wenn das Profil fehlt", J(await q1("select jsonb_agg(p.drole order by p.drole) from public.profiles p where p.role = 'disposition' and p.aktiv and public.zwilling_vertreten_von(p.id, public.tagesbericht_heute()) @> jsonb_build_array(jsonb_build_object('profil', $1::text))", [b]))];
  });
  if (r.art === "traeger") return ["Konten, die Aufgaben und Meldungen des Profils bekommen", J(await q1("select to_jsonb(t) from public.zwilling_hp_traeger($1) t", [b]))];
  if (r.art === "verteilung") return ["Empfänger der Aufgabe", J(await q1("select to_jsonb(public.zwilling_zeile_profile(k.profile)) from public.zwilling_katalog k where id = $1", [b]))];
  if (r.art === "autonomie") return ["Wirksame Stufe der Aufgabe", J(await q1("select public.zwilling_autonomie_stufe($1)", [b]))];
  if (r.art === "selbst") return ["Wirksame Stufe der Aufgaben", J(await q1(b === "global" ? "select jsonb_object_agg(s, n) from (select public.zwilling_autonomie_stufe(id) s, count(*) n from public.zwilling_katalog group by 1) x"
    : "select jsonb_object_agg(s, n) from (select public.zwilling_autonomie_stufe(id) s, count(*) n from public.zwilling_katalog where public.zwilling_selbst_bereich(id) = $1 group by 1) x", b === "global" ? [] : [c]))];
  if (r.art === "ablauf") return ["Wirksame Stufe des Ablaufs", J(await q1("select (public.vernetzung_stufe(p_ablauf => $1, p_domaene => $2)) ->> 'wirksam'", [r.id.slice(7), r.bereich]))];
  if (r.art === "schwelle") return in_(async () => {
    const s = await q1("select public.zwilling_stufe5_schwelle($1)", [b]);
    await W.query("select set_config('session_replication_role', 'replica', true)");
    if (s.quelle === "fakten") await W.query("insert into public.zwilling_fakten (id, quelle, herkunft, regel, titel, offen, erste_am, geschlossen_am) select 'kompass:banc_' || g, 'kompass', 'banc', $1, 'Banc', false, now() - interval '27 days', now() - interval '1 day' from generate_series(1, 6) g", [s.regel]);
    else await W.query("insert into public.nachtrag_verlauf (nachtrag_id, nach_status, ts) select x.i, x.s::public.nachtrag_status, x.t from (select ('00000000-0000-4000-9000-00000000000' || g)::uuid i, 'eingereicht' s, now() - interval '27 days' t from generate_series(1, 6) g union all select ('00000000-0000-4000-9000-00000000000' || g)::uuid, 'genehmigt', now() - interval '1 day' from generate_series(1, 6) g) x");
    return ["Frist, die der Zwilling danach selbst setzt", J(await q1("select to_jsonb(public.zwilling_stufe5_anpassen($1)) - 'messung'", [b]))];
  });
  if (r.art === "netz") {
    const k = await q1("select prosrc from pg_proc where proname = 'netz_motor_ticken'"), w = await q1("select public.netz_motor_werte()");
    const feld = r.id.slice(5);
    if (feld === "einspruch_stunden") return in_(async () => {
      await W.query("select set_config('session_replication_role', 'replica', true)");
      await W.query("insert into public.netz_motor_stufen (art, element, aktion, stufe) values ('schritt', 'banc#1', 'erinnern', 2)");
      const id = await q1("select public.netz_motor_aktion_anlegen(p_schluessel => 'banc:einspruch', p_aktion => 'erinnern', p_vorgang => null, p_vorschlag => null, p_ablauf => 'banc', p_nr => 1, p_anlass => 'banc', p_signal => null, p_palier => null, p_grund => 'banc', p_test => false)").catch((e) => `fehler: ${e.message}`);
      if (!/^[0-9a-f-]{36}$/.test(String(id))) return ["", `KEIN LESER: ${id}`];
      return ["Zeit bis zur Ausführung", J(await q1("select extract(epoch from faellig_ab - erstellt_am) / 3600 from public.netz_motor_aktionen where id = $1", [id]))];
    });
    return ["Obergrenze im Durchgang des Netzes", J([k.includes(`'${feld}'`), w[feld]])];
  }
  if (r.art === "frist") {
    fristenSetzen((await S.rpc("zwilling_fristen_wirksam", {})).fristen, Date.now());
    const { art, element: e } = r.frist;
    if (art === "schritt") {
      const [m, nr] = e.split("#"), mo = modellNach.get(m);
      const s = mo.schritte.find((x) => String(x.nr) === nr);
      const kette = { id: "k", kontext: { folge: { modell: { id: m, name: mo.name }, schritte: mo.schritte } } };
      const t = folgeAufgabeEntwurf({ kette, nr: Number(nr), empfaengerId: "x", heute: HEUTE });
      return ["Termin der Aufgabe in der App und Frist im Netz", J([t && t.deadline, await q1("select public.zwilling_frist_wirkt_int('schritt', $1, $2, 'werktage')", [e, s.frist_werktage || 0])])];
    }
    if (art === "objektiv" && ["plan_bestaetigt", "ln_3t"].includes(e)) return ["Tag, an dem das Ziel fällig ist", J(fristTage())];
    if (art === "objektiv") {
      const f = (await S.rpc("zwilling_fristen_wirksam", {})).fristen, sw = schwelleFuer(ZIEL_PROFIL[e], e, f);
      return ["Ab welchem Alter ein Fall als zu spät zählt", J(Array.from({ length: 40 }, (_, i) => i).filter((i) => !istSpaet({ seit: e === "beleg_48h" ? vorStd(i * 6) : vorTagen(i) }, sw, { heute: HEUTE, jetzt: JETZT }).spaet).length)];
    }
    if (e === "abfahrt") return ["Rang einer offenen Schicht in der Liste", J(Array.from({ length: 60 }, (_, i) => 24 + i * 2).filter((h) => entscheidungRang({ beginn: new Date(Date.parse(JETZT) + h * 3600000).toISOString() }, JETZT) > entscheidungRang({}, JETZT)).length)];
    if (e.startsWith("netz:")) { const p = ["erinnerung", "vertretung", "leitung", "gf"].indexOf(e.slice(5)) + 1; return ["Werktage bis zur nächsten Stufe im Netz", J([await q1("select public.zwilling_frist_netz_palier('banc', 1, $1, 9)", [p]), (await q1("select prosrc from pg_proc where proname = 'netz_motor_ticken'")).includes("zwilling_frist_netz_palier")])]; }
    if (/^(aufgabe_eskalation|bestaetigung)/.test(e)) {
      const fn = e === "aufgabe_eskalation" ? "aufgabe_eskalation_soll" : e.startsWith("bestaetigung_e") ? "bestaetigung_einsatzplanung_erinnern" : "bestaetigung_erinnern";
      const src = await q1("select prosrc from pg_proc where proname = $1", [fn]);
      return ["Zeitpunkt der Erinnerung vom Server", J([src.includes(`'${e}'`), await q1("select public.zwilling_frist_wirkt_int('relance', $1, 9, $2)", [e, e === "aufgabe_eskalation" ? "stunden" : "tage"])])];
    }
    if (/laeuft_ab#/.test(e)) return ["Tage der Warnungen vom Server und Liste im Fuhrpark", J([await q1("select to_jsonb(public.zwilling_frist_waechter_tage($1, array[60, 30, 7]))", [e.split("#")[0]]), fuhrparkHorizontTage(e.startsWith("fahrzeug") ? "tuev" : "fuehrerschein")])];
    if (e === "nachweis") return ["Tage im Voraus in der Vorschau", J((ablaufVorschau({ jetzt: JETZT, sd: {}, weeks: [] }) || {}).horizont)];
    if (e === "nachtrag") return ["Tage bis zum Nachfassen im Projekt", J(modellParameter({}).nachfassenTage)];
    if (e === "messung") return ["Ab wann eine Messung als veraltet gilt", J(Array.from({ length: 80 }, (_, i) => i).filter((h) => frische(vorStd(h), new Date(JETZT)).stufe === "frisch").length)];
    if (e === "bedingung_vorlauf") return ["Tage, die die Prüfung vorausschaut", J(bedingungVorlauf())];
    if (e === "ohne_antwort") return ["Tage, die « Ohne Antwort » zurückschaut", J(ohneAntwortTage())];
    if (e.startsWith("signal:")) return ["Frist der Meldung in der Liste", SIGNAL_TYP(e.split(":")[1], (await S.rpc("zwilling_fristen_wirksam", {})).fristen)];
    if (e === "ln_nachweis") return ["Tage bis der Leistungsnachweis fehlt", J((fristGefunden("relance", "ln_nachweis", {}) || { wert: 7 }).wert)];
  }
  if (r.art === "betriebswert") {
    betriebswerteMerken((await W.query("select key, value from public.app_config where key = any ($1)", [BETRIEBSWERT_KEYS])).rows);
    const key = b, server = { deadline_bestaetigung_h: "zuweisung", erinnerung_stufen_intervall_h: "erinnerung" }[key];
    if (server === "erinnerung") return in_(async () => {
      await W.query("select set_config('session_replication_role', 'replica', true)");
      await W.query("insert into public.erinnerungen (typ, ref_tabelle, ref_id, naechste_am, stufe, eskalation_rolle) values ('dokument_ablauf', 'dokumente', gen_random_uuid(), now() - interval '1 hour', 1, 'einsatzplaner')");
      await q1("select public.erinnerungen_verarbeiten()");
      return ["Stunden, bis der Server weitergibt", J(Math.round(Number(await q1("select extract(epoch from naechste_am - now()) / 3600 from public.erinnerungen where typ = 'dokument_ablauf' order by naechste_am desc limit 1"))))];
    });
    if (server === "zuweisung") return ["Überfällig nach dem Versand, in der App und am Server", J([BESTAETIGUNG_FRIST_H, await q1("select public.betriebswert_jetzt('deadline_bestaetigung_h')")])];
    if (key === "ln_eskalation_ablehnungen") return ["Ab wie vielen Ablehnungen die Leitung es erfährt", J([LN_ESKALATION_SCHWELLE, (await q1("select prosrc from pg_proc where proname = 'ln_pruefen'")).includes(key), await q1("select public.betriebswert_jetzt($1)", [key])])];
    return ["Stufen vor der Abfahrt", J(relanceRegelnMitStandard())];
  }
  return ["", "KEIN LESER"];
}
/** La phrase de la cloche pour un type de cette classe : le premier type que l'app range là. */
const SIGNAL_TYP = (klasse, l) => { for (const [typ, x] of Object.entries(WEITERE)) if (x.klasse === klasse) return einordnung(typ, null, l).wort; for (const [typ, k] of Object.entries(PLAN_KLASSE)) if (k === klasse) return einordnung(typ, { typ }, l).wort; return "KEIN LESER"; };
function anders(r) {
  const h = r.heute.wert, g = r.grenzen;
  if (r.form === "zahl") {
    if (r.art === "soll" && !r.id.startsWith("soll.bedingung.")) return Number(h) - 7;
    const plus = r.art === "netz" || r.frist && r.frist.einheit === "stunden" ? 6 : 1, n = Number(h ?? 0) + plus;
    return n <= g.max ? n : Number(h) - plus;
  }
  if (r.form === "spanne") return { min: 2, max: 20 };
  if (r.form === "personen") return [ZWEIT[r.id.split(".")[1]]];
  const o = (g.optionen || []).filter((x) => !x.gesperrt && x.wert !== h && x.wert !== "keine" && x.wert !== "wie_ueberall");
  if (r.form === "stufe") { const t = o.filter((x) => x.wert <= 4 && x.wert >= 1); return (t.find((x) => x.wert === 2) || t[0] || o[0] || {}).wert; }
  return (o[0] || {}).wert;
}

it.runIf(process.env.AUS)("jede Einstellung: ändern, messen, zurück, messen", async () => {
  // Modelle der Abläufe, ein zweites Konto mit allen Profilen
  for (const m of MODELLE.ablaeufe) await W.query("insert into public.tagesbericht_ablaeufe (id, name, version, schritte) values ($1, $2, 1, $3::jsonb) on conflict (id) do update set schritte = excluded.schritte", [m.id, m.name, J(m.schritte)]);
  modellNach = new Map(MODELLE.ablaeufe.map((m) => [m.id, m]));
  let nr = 0;
  for (const d of Object.keys(KONTEN).filter((x) => KONTEN[x].role === "disposition" && x !== "inaktiv")) {
    const id = `00000000-0000-4000-8000-0000222200${String(++nr).padStart(2, "0")}`; ZWEIT[d] = id;
    await W.query("insert into auth.users (id, email) values ($1, $2)", [id, `${d}2@m2droits.test`]);
    await W.query("insert into public.profiles (id, email, role, drole, aktiv) values ($1, $2, 'disposition', $3, true) on conflict (id) do update set drole = excluded.drole, role = excluded.role, aktiv = true", [id, `${d}2@m2droits.test`, d]);
  }
  for (const s of (await S.rpc("zwilling_stufe5_lesen", {})).zeilen.filter((x) => x.schwelle)) await S.rpc("zwilling_autonomie_setzen", { p_id: s.id, p_stufe: 4, p_grund: "Banc" });
  // genug gemessener Verlauf (30 fehlerfreie Ausführungen), damit Stufe 3 bis 5 geprüft werden kann
  await W.query("insert into public.zwilling_autonomie_messung (katalog_id, ergebnis, am) select k.id, 'ausgefuehrt', now() - interval '2 days' from public.zwilling_katalog k cross join generate_series(1, 31)");
  for (const s of (await S.rpc("zwilling_stufe5_lesen", {})).zeilen.filter((x) => x.schwelle)) await S.rpc("zwilling_autonomie_setzen", { p_id: s.id, p_stufe: 4, p_grund: "Banc" });
  await W.query("insert into public.zwilling_kette_woche (montag, glied, stunden) values ((public.zwilling_montag_heute() - 7), 4, 92), ((public.zwilling_montag_heute() - 7), 6, 89) on conflict do nothing");
  await W.query("insert into public.zwilling_fakten (id, quelle, herkunft, titel) values ('kompass:banc_bed', 'kompass', 'banc', 'Banc')");
  let { k, quellen } = await katalog();
  { // das Gesamtziel lässt sich erst zurücknehmen, wenn es einmal gesetzt war: hier einmal wie die Leitung setzen
    const a = await reglerUebernehmen(reglerNach(k, "soll.gesamt"), 94, { ...O(), quellen }); if (!a.ok) throw new Error(a.text); quellen = a.quellen; k = reglerKatalog({ quellen, profil: "chefin" }); }
  const filter = process.env.NUR ? new RegExp(process.env.NUR) : null, max = Number(process.env.MAX || 1e9), je = {}, aus = [];
  for (const r0 of k.regler) {
    const z = { id: r0.id, art: r0.art, gruppe: r0.gruppe, name: r0.name, satz: r0.satz, heute: r0.heute, einheit: r0.grenzen.einheitText, form: r0.form, frist: r0.frist, empfohlen: r0.empfohlen, darf: r0.darf, fest: r0.fest || null, wirktAuf: r0.wirktAuf };
    aus.push(z);
    if (r0.fest) { z.beweis = "fest"; continue; }
    if (filter && !filter.test(r0.id)) continue;
    je[r0.art] = (je[r0.art] || 0) + 1; if (je[r0.art] > max) continue;
    const r = reglerNach(k, r0.id), w = anders(r); z.neu = w;
    if (w == null) { z.beweis = "keine andere Wahl"; continue; }
    try {
      const [was, m0] = await messen(r);
      const a = await reglerUebernehmen(r, w, { ...O(), quellen });
      z.was = was; z.m0 = m0;
      if (/KEIN LESER|^\[?false|,false\]/.test(String(m0))) { z.beweis = "kein Leser"; continue; }   // Z3 : une fonction qui ne lit pas le réglage n'est pas « gemessen »
      if (!a.ok) { z.beweis = "abgelehnt"; z.grund = a.text; z.code = a.code; continue; }
      z.m1 = (await messen(r))[1];
      const b = await reglerZurueck(a.beleg, { ...O(), quellen: a.quellen });
      if (!b.ok) { z.beweis = "nicht zurück"; z.grund = b.text; quellen = a.quellen; k = reglerKatalog({ quellen, profil: "chefin" }); continue; }
      z.m2 = (await messen(r))[1];
      quellen = b.quellen; k = reglerKatalog({ quellen, profil: "chefin" });
      z.beweis = z.m0 !== z.m1 && z.m2 === z.m0 ? "gemessen" : z.m0 === z.m1 ? "wirkt nicht" : "nicht gleich zurück";
    } catch (e) { z.beweis = "fehler"; z.grund = String(e.message).slice(0, 300); await W.exec("rollback").catch(() => {}); }
  }
  if (process.env.AUS) fs.writeFileSync(process.env.AUS, J(aus));
  if (!filter) expect(aus.filter((z) => !["gemessen", "fest"].includes(z.beweis)).map((z) => [z.id, z.beweis, z.grund])).toEqual([]);
}, 3000000);


const ZEILEN = `
create temp table banc_aus (id text, art text, titel text, bereich text, was text, heute text, neu text, m0 text, m1 text, m2 text, beweis text, grund text);
create or replace function pg_temp.empf(p text) returns text language sql as $f$ select (select string_agg(e ->> 'profil', ',' order by e ->> 'profil') from jsonb_array_elements(public.zwilling_verteilung(p) -> 'empfang') e) $f$;
create or replace function pg_temp.darf(p text) returns text language sql as $f$ select string_agg(public.zwilling_autonomie_darf(p, n)::text, ',' order by n) from generate_series(1, 4) n $f$;
do $$
declare k record; a0 text; a1 text; a2 text; n text[]; s0 int; s1 int; eigen boolean;
begin
  for k in select * from public.zwilling_katalog order by id loop
    begin
      a0 := pg_temp.empf(k.id);
      n := case when k.profile = array['qm']::text[] then array['verwaltung'] else array['qm'] end;
      perform public.zwilling_katalog_setzen(k.id, n, 'Banc'); a1 := pg_temp.empf(k.id);
      perform public.zwilling_katalog_setzen(k.id, k.profile, 'Banc'); a2 := pg_temp.empf(k.id);
      insert into banc_aus values (k.id, 'verteilung', null, null, 'Empfänger der Aufgabe', array_to_string(k.profile, ','), array_to_string(n, ','), a0, a1, a2,
        case when a0 is distinct from a1 and a0 is not distinct from a2 then 'gemessen' else 'wirkt nicht' end, null);
    exception when others then insert into banc_aus (id, art, heute, beweis, grund) values (k.id, 'verteilung', array_to_string(k.profile, ','), 'abgelehnt', sqlerrm);
    end;
    begin
      eigen := exists (select 1 from public.zwilling_autonomie a where a.katalog_id = k.id);   -- une valeur propre (posée ou livrée) se remet ; une valeur héritée se rend
      a0 := pg_temp.darf(k.id); s0 := public.zwilling_autonomie_stufe(k.id); s1 := case when a0 like 'true,true%' then 1 else 2 end;
      perform public.zwilling_autonomie_setzen(k.id, s1, 'Banc'); a1 := pg_temp.darf(k.id);
      if eigen then perform public.zwilling_autonomie_setzen(k.id, s0, 'Banc'); else perform public.zwilling_stufe_loesen('zeile:' || k.id, 'Banc Messung'); end if; a2 := pg_temp.darf(k.id);
      insert into banc_aus values (k.id, 'autonomie', null, null, 'Was der Zwilling bei dieser Aufgabe allein darf', s0::text, s1::text, a0, a1, a2,
        case when a0 is distinct from a1 and a0 is not distinct from a2 then 'gemessen' else 'wirkt nicht' end, null);
    exception when others then insert into banc_aus (id, art, heute, beweis, grund) values (k.id, 'autonomie', s0::text, 'abgelehnt', sqlerrm);
    end;
  end loop;
end $$;`;
it.runIf(process.env.AUSZ)("jede Katalogzeile: Empfänger und Selbstständigkeit ändern, messen, zurück, messen", async () => {
  await W.exec("begin");
  try {
    await W.query("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN.chefin.sub, role: "authenticated" })]);
    await W.exec(ZEILEN);
    const zeilen = (await W.query("select b.*, to_jsonb(k) katalog from banc_aus b join public.zwilling_katalog k on k.id = b.id")).rows;
    if (process.env.AUSZ) fs.writeFileSync(process.env.AUSZ, J(zeilen));
    expect(zeilen.filter((z) => z.beweis !== "gemessen" && !(z.beweis === "abgelehnt" && z.katalog.modul === "lohn")).map((z) => [z.id, z.art])).toEqual([]);
  } finally { await W.exec("rollback"); }
}, 3000000);
