// ============================================================
//  ZÉRO PREUVE · EIN `stunden_ohne_plan_write` (11.11.2026) — MONDE DISPO.
//
//  Question : à EIN (20261111111950 + 20261111111960), Materialwirtschaft,
//  Kraftstoff et Fuhrpark perdent au serveur l'écriture de state:ist,
//  state:wa, state:conf, state:conf2, state:durchfuehrung, state:anwesen.
//  Un chemin CLIENT de ces trois profils, DANS LE MONDE DISPOSITION, écrit-il
//  l'une de ces clés ? Ce banc répond NON, par le code :
//
//   ① les écrans qu'ils voient (DISPO_ALLOW, et `ansicht.*` des droits de
//     production) ne portent aucun hôte d'une plume des six clés ;
//   ② les domaines d'écriture qui ouvrent ces plumes (plan, bestaetigung,
//     durchfuehrung, verwaltung, ln, abschluss, lohn) leur sont fermés avec
//     les droits de production, et les gardes de porte (torWache) refusent ;
//   ③ l'INVENTAIRE des plumes directes des six clés est figé : une plume
//     nouvelle rougit ce banc tant qu'on ne l'a pas auditée ;
//   ④ les plumes de PlanEdit (le seul hôte qu'ils voient) et du chargement
//     sont gardées : `nurLesen` = !darfSchreiben("plan"), et le chargement
//     normalise EN MÉMOIRE sans réécrire (R3.4).
//
//  Le monde « Mitarbeiter » d'un compte Disposition (sa propre fiche) est
//  l'AUTRE question — voir ma-welt-dispo-konto-rot-pglite.test.js (ROUGE).
//  Noms inventés. Aucune écriture, aucun réseau.
// ============================================================
import { describe, it, expect, beforeAll } from "vitest";
import fs from "node:fs";   // 22.12 (C2-GARDES-RETRAIT-4) : garde de paie gardeFsStreng retirée
import path from "node:path";
import process from "node:process";
import { DISPO_ALLOW, darfSchreiben, SCHREIB_BEREICHE } from "../../lib/roles.js";
import { setRechteZeilen, ROLLE_ZU_DROLE, rechtOderStandard } from "../../lib/rechteSpeicher.js";
import { torWache } from "../../lib/torwache.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { saatSichtbar } from "../../modules/einsatzsteuerung/saat.js";

const ROOT = process.cwd();
const lies = (p) => fs.readFileSync(path.join(ROOT, p), "utf8");
const PROFILE = { materialwirtschaft: "material", kraftstoff: "kraftstoff", fuhrpark: "fuhrpark" };
const DROLES = Object.values(PROFILE);
const PROD = JSON.parse(lies("supabase/baseline/rollenrechte-produktion.json"));

// Les vues qui HÉBERGENT une plume des six clés (App.jsx, relevé 11.11) :
//  wa → WhatsAppExport (setWaState/setConf/bestaetigungRepository) ;
//  unbest → UnbestaetigtBoard (rueckRepository) ; durchfuehrung → Zeiterfassung,
//  PraesenzKontrolle, DurchfuehrungBoard ; antr → Antraege (setIst krank) +
//  tauschAnwenden (bestaetigungRepository.antwort) ; stamm → Stammdaten
//  (mitarbeiterUmbenennen : conf/wa/durchfuehrung/conf2) ; cockpit → Cockpit
//  (setIst bestätigen/ablehnen) ; diagnose/speicher → restauration ;
//  bestaetigungen/verwaltung/lohn* → Akten et Lohn (zeitbefund).
const HOST_VUES = ["wa", "unbest", "durchfuehrung", "antr", "stamm", "cockpit", "diagnose", "speicher",
  "bestaetigungen", "lohn", "lohnmonat", "lohnauto", "loehne", "urlaubverw", "abwesenheiten", "ln"];
// Ce que les trois profils voient, audité vue par vue (aucune plume des six clés,
// sauf `plan` → PlanEdit, dont les plumes sont gardées par `nurLesen`, ④).
const SICHER = new Set(["lage", "plan", "quartal", "bilanz", "monat", "postfach", "datencenter", "dokumentation",
  "abweichungen", "assistent", "material", "matverfolgung", "fuel", "fahrgemeinschaft", "fzliste", "fzzuord",
  "fzprotokoll", "fzpostfach", "fzfuehrerschein", "fzadac", "fzwartung", "fzereignis", "fzfahrten",
  "fzversicherung", "fzkosten", "msgs", "todos", "konto", "showroom"]);

beforeAll(() => {
  // La table des droits de PRODUCTION, telle que le client la pose (rechteLive).
  expect(setRechteZeilen(PROD.zeilen.map(([rolle, permission]) => ({ rolle, permission })))).toBe(true);
});

describe("① les écrans des trois profils n'hébergent aucune plume des six clés", () => {
  for (const [rolle, d] of Object.entries(PROFILE)) {
    it(`${d} : DISPO_ALLOW ⊂ vues auditées, aucune vue hôte`, () => {
      const vues = DISPO_ALLOW[d];
      expect(Array.isArray(vues) && vues.length).toBeTruthy();
      expect(vues.filter((v) => !SICHER.has(v)), "vue non auditée").toEqual([]);
      expect(vues.filter((v) => HOST_VUES.includes(v)), "vue hôte d'une plume").toEqual([]);
    });
    it(`${rolle} : les ansicht.* de production ⊂ DISPO_ALLOW.${d} (le serveur n'ouvre rien de plus)`, () => {
      const ans = PROD.zeilen.filter(([r, p]) => r === rolle && p.startsWith("ansicht.")).map(([, p]) => p.slice(8));
      expect(ans.length).toBeGreaterThan(0);
      expect(ans.filter((v) => !DISPO_ALLOW[d].includes(v))).toEqual([]);
      expect(ans.filter((v) => HOST_VUES.includes(v))).toEqual([]);
      expect(ROLLE_ZU_DROLE[rolle]).toBe(d);
    });
  }
});

describe("② les domaines qui ouvrent ces plumes leur sont fermés (droits de production)", () => {
  const BEREICHE = ["plan", "bestaetigung", "durchfuehrung", "verwaltung", "ln", "abschluss", "lohn"].filter((b) => SCHREIB_BEREICHE[b]);
  it("les domaines vérifiés existent dans la matrice", () => {
    expect(BEREICHE).toEqual(expect.arrayContaining(["plan", "bestaetigung", "durchfuehrung"]));
  });
  for (const d of DROLES) {
    it(`${d} : aucun domaine d'heures, ni Saat, ni cascade Baustelle, ni sonder.wa/ist`, () => {
      for (const b of BEREICHE) expect(darfSchreiben(b, d, null), `${d} / ${b}`).toBe(false);
      expect(saatSichtbar(d, "?saat=1")).toBe(false);
      for (const r of ["sonder.baustelle_ueberall_loeschen", "sonder.wa_bestaetigen", "sonder.ist_bestaetigen",
        "sonder.ist_freigabe", "plan.anlegen", "schreiben.zeitbefund"]) expect(rechtOderStandard(r, d, []), `${d} / ${r}`).toBe(false);
    });
    it(`${d} : la garde de porte refuse bestaetigung / durchfuehrung avant le magasin`, () => {
      setVerlaufAkteur({ name: "Fiktiv Disponent", rolle: d, drole: d });
      try {
        expect(torWache("bestaetigung")("antwort")).toMatch(/Keine Berechtigung/);
        expect(torWache("durchfuehrung")("setzen")).toMatch(/Keine Berechtigung/);
      } finally { setVerlaufAkteur(null); }
    });
  }
});

// Une plume directe : appel d'écriture dont la clé est l'une des six (littéral ou constante).
const PLUME = /(sSet|spiegelSchreiben|frischRejouer|sSeriell|spiegelEintrag[A-Za-z]*|schreibe|seriellesRepository)\(\s*(["'`]state:(ist|wa|conf|conf2|durchfuehrung|anwesen)["'`]|CONF_KEY|CONF2_KEY|DURCH_KEY)(?![A-Za-z0-9_])/g;
function inventar() {
  const aus = {};
  const lauf = (dir) => {
    for (const e of fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true })) {
      const rel = path.posix.join(dir, e.name);
      if (e.isDirectory()) { if (e.name !== "__tests__" && e.name !== "node_modules") lauf(rel); continue; }
      if (!/\.(js|jsx)$/.test(e.name)) continue;
      const n = (lies(rel).match(PLUME) || []).length;
      if (n) aus[rel] = n;
    }
  };
  lauf("src");
  return aus;
}

describe("③ l'inventaire des plumes directes des six clés est celui qui a été audité", () => {
  it("fichiers et nombre de plumes (une plume nouvelle = à auditer pour ces trois profils)", () => {
    expect(inventar()).toEqual({
      // Hôtes : WhatsAppExport, Cockpit, Antraege, Stammdaten, PlanEdit (gardé), MA/MaPlan (monde Mitarbeiter),
      // restauration/démo. App.jsx:1963 setConf · 1964 setWaState (frischRejouer ×2) · 2060 setIst · 2093 setAnwesen ·
      // 2166/2169 mutiereAnwesen · 3050 mitarbeiterUmbenennen · 9488 delPersonenZeile ×2 (nurLesen).
      "src/legacy/App.jsx": 10,
      // bestaetigungRepository (torWache bestaetigung), rueckRepository, positions (PlanEdit, nurLesen).
      "src/modules/bestaetigung/repository.js": 12,
      "src/modules/bestaetigung/namenUmhaengen.js": 2,   // torWache("verwaltung")
      // hf/1128 · AUDITÉE (LOHN) : la porte antwortDurchIstzeit dans son propre repository — torWache("durchfuehrung")
      // (refusée aux trois profils, cas ci-dessus), puis rôle de session « lohn » et clé lohn:ist_schritte_schreiben_1117 (AUS).
      "src/modules/bestaetigung/istzeitTor.js": 1,
      // 25.12.2026 · AUDITÉES (LOTS-RESTES) : le retour d'une semaine (rueckweg1224.js) passe par seriellesRepository + torWache("bestaetigung") ; le
      // Haken de la semaine posé par « Zusage eintragen » du Zwilling (u-plan-tueren.js) vient APRÈS darf("bestaetigung") et la commande rueckmeldungErfassen
      // (rechte.fehler) — les trois profils n'ont pas ce domaine : cas ci-dessous.
      // 25.12.2026 · AUDITÉE (Z4) : la quatrième, « Rückgängig » d’une Zusage levée après un Ja (abwesenheitZurueckstellen), même porte et même file.
      "src/modules/bestaetigung/rueckweg1224.js": 4,
      "src/lib/zwilling/loesen/u-plan-tueren.js": 2,
      // 26.12.2026 · AUDITÉES (JUMEAU-2) : le oui qui suit la personne à sa place neuve et le retour d'une Zusage nachgetragen (zusagenUmzug1226.js) :
      // seriellesRepository + torWache("bestaetigung"), les trois profils n'ont pas ce domaine. Durchführung : la quatrième est alleZuruecknehmen, même porte que setzen.
      "src/modules/bestaetigung/zusagenUmzug1226.js": 3,
      "src/modules/durchfuehrung/repository.js": 4,      // durchfuehrungRepository (Zeiterfassung, Sakra MA)
      "src/modules/zeitbefund/repository.js": 6,         // Zeiterfassung (vue durchfuehrung), setIst/setAnwesen
      // 24.12.2026 · AUDITÉE (A6) : Josan confirme une Krankmeldung (state:ist revient à « offen », comme l'écran antr) — `darfAbwesenheitEntscheiden`
      // et torWache("abwesenheit") passent avant toute écriture ; les trois profils n'ont ni l'un ni l'autre (cas « ohne Recht », buero-urlaub-1224).
      "src/modules/abwesenheit/ohneSchirm1224.js": 2,   // la file, puis l'écriture
      "src/lib/baustelleCascade.js": 3,                  // darfKaskade : sonder.baustelle_ueberall_loeschen
      // 14.11.2026 · AUDITÉE (ASM-40, train 40) : verdiktSetter.js (P18, M3.plan-b) — le seul « appel » trouvé est
      // une CITATION en commentaire (l.5, `spiegelSchreiben("state:wa",n)`) ; le module n'écrit que par le
      // `schreiben(key, …)` que son hôte lui passe, et aucun écran ne l'importe encore. Présent seulement là où P18 l'est.
      ...(fs.existsSync(path.join(ROOT, "src/modules/bestaetigung/verdiktSetter.js")) ? { "src/modules/bestaetigung/verdiktSetter.js": 1 } : {}),
    });
  });
});

describe("③b les plumes du 24.12 : refusées aux trois profils, avant le magasin", () => {
  for (const d of DROLES) {
    it(`${d} : « Zusage eintragen » et son retour ne lisent ni n'écrivent rien`, async () => {
      const ruf = [], haus = new Proxy({}, { get: (_, k) => (...a) => { ruf.push([k, a]); return k === "jetzt" ? new Date("2026-12-23T09:00:00Z") : null; } });
      const { PLAN_LOESEN } = await import("../../lib/zwilling/loesen/u-plan.js"), { planLoesenTueren } = await import("../../lib/zwilling/loesen/u-plan-tueren.js");
      const t = planLoesenTueren(haus), wer = { drole: d, name: "Fiktiv Disponent", haus: { tueren: {}, welt: { data: { weeks: [] } } } };
      for (const p of [PLAN_LOESEN.BESTAETIGEN, PLAN_LOESEN.BESTAETIGT_ZURUECK]) {
        const r = await t[p]({ dinge: ["x"], posten: [{ id: "r1", weekTag: "KW52", name: "A", ding: "x" }] }, wer);
        expect(r.getan, p).toEqual([]); expect(r.text, p).toMatch(/Dein Profil darf das nicht schreiben/);
      }
      expect(ruf).toEqual([]);
    });
    it(`${d} : le retour d'une semaine est refusé à la porte`, async () => {
      const { bestaetigungRueckweg } = await import("../../modules/bestaetigung/rueckweg1224.js");
      setVerlaufAkteur({ name: "Fiktiv Disponent", rolle: d, drole: d });
      try { await expect((async () => bestaetigungRueckweg.wocheZurueckstellen({ tag: "KW52", name: "A", k: "x", bild: {}, grund: "Test" }))()).rejects.toThrow(/Keine Berechtigung/); } finally { setVerlaufAkteur(null); }
    });
  }
});

describe("④ PlanEdit (le seul hôte visible) et le chargement ne posent rien pour eux", () => {
  const app = lies("src/legacy/App.jsx");
  it("PlanEdit : nurLesen = !darfSchreiben(\"plan\") et `mut` se tait en lecture", () => {
    expect(app).toContain('const nurLesen=!darfSchreiben("plan",drole,schreibRechte);');
    expect(app).toContain("const mut=(fn)=>{if(nurLesen)return;updateWeek(weekTag,fn);};");
  });
  it("PlanEdit : les plumes des six clés partent derrière nurLesen", () => {
    // delPersonenZeile (state:durchfuehrung, conf2, ist/anwesen via zeileEinsatzSpeicherNachziehen)
    // 14.11.2026 · ANCRE RÉÉCRITE ET DÉCLARÉE (M2.a2-droits) : AUDIT3 A3-app-T3-04 (13.11) a mis la garde de simulation en tête ;
    // la garde nurLesen reste la PREMIÈRE instruction de la ligne suivante (App.jsx:9449).
    expect(app).toMatch(/const delPersonenZeile=async\(bi,pi\)=>\{if\(sim&&!simAus\.current\)\{[^\n]*\n\s*if\(nurLesen\)return;/);
    // dupB (bloeckeVerschieben conf2 + duplikationSchreiben ist/anwesen/durchfuehrung)
    expect(app).toMatch(/const dupB=async\(bi\)=>\{[\s\S]{0,3000}?\n {4}if\(nurLesen\)return;/);
    expect(app).toMatch(/const zeileVerschiebenTun=\(bi,richtung\)=>\{if\(nurLesen\)return;/);
    // l'effet automatique abwesenheitAbgleichen (conf2) se tait en lecture
    // (la fenêtre 700 → 1000 : AUDIT PLANUNG 08.12 B2, fb5a30d51f, a ajouté dans istAbwesend la relecture au nom de la
    //  fiche, 758 caractères mesurés le 11.12 ; la garde nurLesen reste la PREMIÈRE instruction du même effet)
    expect(app).toMatch(/useEffect\(\(\)=>\{\s*if\(nurLesen\|\|!week\|\|!week\.tag\|\|best\.laedt\)return;[\s\S]{0,1000}rueckRepository\.abwesenheitAbgleichen/);
    // « Plan senden » (state:wa) et la Saat (state:ist)
    expect(app).toContain("{!nurLesen&&<PlanSendenZeile ");
    expect(app).toContain('{saatSichtbar(drole)&&<DispoFalte k="saat"');
  });
  it("chargement : conf / wa / conf2 / durchfuehrung se normalisent en mémoire, sans réécriture", () => {
    for (const f of ["confGeladen", "waGeladen", "conf2Geladen", "dfGeladen"]) {
      const m = app.match(new RegExp(`const ${f}=\\(v\\)=>\\{([^\\n]*?)return n;\\};`));
      expect(m, f).toBeTruthy();
      expect(m[1], f).not.toMatch(/sSet|spiegelSchreiben|frischRejouer|setConf\(|setWaState\(/);
    }
  });
});
