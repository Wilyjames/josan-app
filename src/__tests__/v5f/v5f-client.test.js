// ============================================================
//  V5.f (16.11.2026, DIAG, R9) — CÔTÉ CLIENT, carte ENTIÈRE (V4 → V5).
//  La classification des 135 clés lues par le client seul (envoi / écriture /
//  lecture, ce qui part sous APRÈS) est dans travail/M6.diag/V5f-ENVOIS-ECRITURES.md.
//  Ce banc épingle ce qui se PROUVE en exécutant :
//  ① chaque clé V5 est EIN sous APRÈS par sa porte (schalterAn pour « an »,
//     readFromKarte()[k] === "ein" pour « ein ») et AUS sous AVANT ;
//     aucun fichier de src/ ne compare une clé V5 à l'AUTRE valeur.
//  ② DÉFAUT DE LECTEUR (pas de carte) : au gel du 16.11, App.jsx lisait 2 clés
//     par `kastenKarte(CLÉ) === "an"` ; kastenKarte = readFromKarte, qui IGNORE son
//     argument et rend la carte entière : la comparaison était TOUJOURS fausse.
//  ③ ma:startpunkt_meldung : au gel, l'envoi n'existait QUE dans MaProfil, écran
//     mort (MQ_PROFIL=true) ; le profil vivant (ProfilMaquette) ne l'appelait pas.
//
//  ACTE DE REGISTRE (18.11.2026, DIAG, demande M6 01:55Z) — ② et ③ épinglaient
//  le GEL du 16.11 ; deux portages l'ont changé depuis, voulus :
//    · cb13ceaf06 (T44 kastenKarte) : App.jsx lit ma:heute_karte et
//      ma:startpunkt_meldung par schalterAn, derrière ma:heute_karte_lesung et
//      ma:startpunkt_meldung_lesung (AUS, absentes des cartes V4 et V5) ;
//    · bfe23843d0 (T44.9 P60 a) : ProfilMaquette envoie la cloche par
//      startpunktMeldungSenden, derrière ma:startpunkt_meldung_profil (AUS,
//      absente des cartes V4 et V5).
//  ② et ③ épinglent désormais l'ÉTAT VOULU. Rien n'est retiré : les preuves du
//  défaut (readFromKarte(k) rend un objet ; l'envoi de MaProfil reste unique et
//  dans MaProfil) restent ; s'y ajoutent l'interdit de toute forme
//  `kastenKarte(…) ===` dans src/ (plus large qu'App.jsx), l'appel exact des
//  lecteurs, et l'EXÉCUTION de chaque porte sous AVANT, APRÈS, APRÈS + clé neuve.
//  Conclusion inchangée pour la pose de V5 : sous APRÈS seule, ces deux gestes
//  restent ÉTEINTS ; il faut la clé neuve (une par geste) pour les allumer.
//  Rouge sans la correction (2dd7d74147, avant les deux : ② et ③ ; e65c374f36,
//  P60 a sans cb13 : ②), vert avec (1129c, c108776b9f : 6/6).
//  ④ stammdaten:start_suche : au gel, son lecteur n'avait aucun appelant (clé sans effet).
//     ACTE (22.11.2026, M3, VT2609 #26) : l'hôte le lit désormais — App.jsx, `go` (le nom reçu du
//     Zahlen-Cockpit sème la recherche) et `<Stammdaten key startSuche>` ; ④ épingle cet ÉTAT VOULU
//     (appelants exacts) et l'EXÉCUTION de la porte : AUS sous AVANT, AN sous APRÈS.
//     Banc de l'hôte : src/modules/koordination/__tests__/f1-stamm-start-suche-host.test.js.
// ============================================================
import { describe, it, expect, afterAll } from "vitest";
import fs from "node:fs";
import { execSync } from "node:child_process";
import { DA, KARTEN, clientKarte, V5_KLEFS, MD5 } from "./_karte.js";
import { schalterAn, readFromKarte } from "../../data/backendFlag.js";
//  Espaces de noms (pas d'import nommé) : sur un arbre d'avant la correction, un
//  lecteur absent rend ② / ③ rouges, sans faire tomber ① et ④.
import * as HK from "../../modules/einsatzsteuerung/maHeuteKarte.js";
import * as SP from "../../modules/notifications/startpunktMeldung.js";
import * as SZ from "../../modules/koordination/stammZiel.js";

const WARUM = "V5F_KARTEN absent (dossier des cartes cibles V4/V5) : banc sauté, aucun vert inventé";
afterAll(() => clientKarte(null));
const APP = fs.readFileSync("src/legacy/App.jsx", "utf8");
//  Lignes de code seules : les commentaires qui RACONTENT l'ancienne lecture ne comptent pas.
const kommentar = (zeile) => /^\s*(\/\/|\/\*|\*)/.test(zeile);
const nurCode = (text) => text.split("\n").filter((z) => !kommentar(z)).join("\n");
const an = (k) => (KARTEN.APRES[k] === "ein" ? readFromKarte()[k] === "ein" : schalterAn(k));

describe.skipIf(!DA)(`V5.f · client, carte ENTIÈRE (${DA ? `V4 ${MD5.V4} → V5 ${MD5.V5}` : WARUM})`, () => {
  it("les cartes sont celles du FEU : V4 6ec8b969c1db, V5 eed6182cfd61, 165 clés", () => {
    expect(MD5).toEqual({ V4: "6ec8b969c1db", V5: "eed6182cfd61" });
    expect(V5_KLEFS).toHaveLength(165);
  });

  it("① chaque clé : AUS sous AVANT, EIN sous APRÈS, par la porte de sa valeur", () => {
    clientKarte(KARTEN.AVANT); expect(V5_KLEFS.filter(an)).toEqual([]);
    clientKarte(KARTEN.APRES); expect(V5_KLEFS.filter((k) => !an(k))).toEqual([]);
  });

  it("① aucun fichier de src/ ne compare une clé V5 (écrite en clair) à l'AUTRE valeur", () => {
    const dateien = execSync("git grep -l -F -f - -- src ':!src/__tests__' ':!**/__tests__/**'", { input: V5_KLEFS.join("\n"), encoding: "utf8" }).trim().split("\n");
    const falsch = [];
    for (const f of dateien) {
      const t = fs.readFileSync(f, "utf8");
      for (const k of V5_KLEFS) {
        const anders = KARTEN.APRES[k] === "an" ? "ein" : "an";
        const e = k.replace(/[.]/g, "\\.");
        if (new RegExp(`["'\`]${e}["'\`]\\s*\\]?\\s*\\)?\\s*[!=]==?\\s*["']${anders}["']`).test(t)) falsch.push(`${f} : ${k} comparée à « ${anders} »`);
      }
    }
    expect(dateien.length).toBeGreaterThan(50);
    expect(falsch).toEqual([]);
  });

  it("② ma:heute_karte et ma:startpunkt_meldung : lues par schalterAn + clé _lesung ; sous APRÈS seule, ÉTEINTES", () => {
    expect(APP).toMatch(/import \{[^}]*readFromKarte as kastenKarte[^}]*\} from "\.\.\/data\/backendFlag\.js"/);
    // plus AUCUNE lecture `kastenKarte(CLÉ) ===` (toujours fausse) : ni dans App.jsx, ni ailleurs dans src/
    expect([...APP.matchAll(/kastenKarte\(([A-Z_]+)\)\s*===\s*"an"/g)].map((m) => m[1])).toEqual([]);
    const faux = execSync("git grep -n -E 'kastenKarte\\([^)]+\\)\\s*[!=]==' -- src ':!src/__tests__' ':!**/__tests__/**' || true", { encoding: "utf8", shell: "/bin/bash" })
      .split("\n").filter(Boolean).filter((l) => !kommentar(l.replace(/^[^:]+:\d+:/, "")));
    expect(faux).toEqual([]);
    // l'appel exact, une fois chacun
    expect(APP.split("heuteKarteSchalterLesen(schalterAn)").length - 1).toBe(1);
    expect(APP.split("startpunktMeldungAn(schalterAn)").length - 1).toBe(1);
    expect(HK.HEUTE_KARTE_LESUNG).toBe("ma:heute_karte_lesung");
    expect(SP.STARTPUNKT_LESUNG).toBe("ma:startpunkt_meldung_lesung");
    const paare = [["ma:heute_karte", HK.HEUTE_KARTE_LESUNG, HK.heuteKarteSchalterLesen], ["ma:startpunkt_meldung", SP.STARTPUNKT_LESUNG, SP.startpunktMeldungAn]];
    for (const [k, lesung, lesen] of paare) {
      expect(typeof lesen, k).toBe("function");
      expect(k in KARTEN.AVANT || k in KARTEN.APRES, k).toBe(true);
      expect(lesung in KARTEN.AVANT, lesung).toBe(false);
      expect(lesung in KARTEN.APRES, lesung).toBe(false);
      clientKarte(KARTEN.APRES);
      expect(schalterAn(k), k).toBe(true);                 // la carte dit « an »…
      expect(readFromKarte(k) === "an", k).toBe(false);    // … l'ancienne lecture rendait la carte entière (défaut gardé en preuve)
      expect(typeof readFromKarte(k)).toBe("object");
      expect(lesen(schalterAn), `${k} sous APRÈS seule`).toBe(false);
      clientKarte({ ...KARTEN.APRES, [lesung]: "an" });
      expect(lesen(schalterAn), `${k} sous APRÈS + ${lesung}`).toBe(true);
      clientKarte({ ...KARTEN.AVANT, [lesung]: "an" });
      expect(lesen(schalterAn), `${k} sous AVANT + ${lesung}`).toBe(false);
      expect(lesen(() => { throw new Error("x"); }), `${k} lecture ratée`).toBe(false);
    }
  });

  it("③ ma:startpunkt_meldung : MaProfil (mort) inchangé ; ProfilMaquette envoie par startpunktMeldungSenden, derrière ma:startpunkt_meldung_profil", () => {
    expect(APP).toMatch(/const MQ_PROFIL=true;/);
    const i = APP.indexOf("startpunktGeaendertNotif({"), von = APP.indexOf("function MaProfil("), bis = APP.indexOf("\nfunction ", von + 10);
    expect(i).toBeGreaterThan(von); expect(i).toBeLessThan(bis);
    expect(APP.indexOf("startpunktGeaendertNotif({", i + 1)).toBe(-1);
    const PM = nurCode(fs.readFileSync("src/modules/ma-profil/ProfilMaquette.jsx", "utf8"));
    // le profil vivant ne fabrique pas l'avis lui-même et ne lit pas la clé à la main
    expect(PM).not.toMatch(/startpunktGeaendertNotif|STARTPUNKT_SCHALTER|["'`]ma:startpunkt_meldung/);
    expect(PM).toMatch(/import \{ startpunktMeldungSenden \} from "\.\.\/notifications\/startpunktMeldung\.js";/);
    const rufe = [...PM.matchAll(/startpunktMeldungSenden\(\{[^}]*\}\)/g)].map((m) => m[0]);
    expect(rufe).toHaveLength(1);
    expect(rufe[0]).toMatch(/karte: kastenKarte,/);
    expect(PM).toMatch(/import \{ readFromKarte as kastenKarte \} from "\.\.\/\.\.\/data\/backendFlag\.js";/);
    // exécution de la porte du profil
    expect(SP.STARTPUNKT_PROFIL_SCHALTER).toBe("ma:startpunkt_meldung_profil");
    expect(typeof SP.startpunktMeldungSenden).toBe("function");
    const P = SP.STARTPUNKT_PROFIL_SCHALTER;
    expect(P in KARTEN.AVANT).toBe(false); expect(P in KARTEN.APRES).toBe(false);
    const essai = (karte) => { const gesendet = []; const n = SP.startpunktMeldungSenden({ ma: { id: "ma-1", name: "Rolle MA" }, zeit: "2026-11-18T02:00:00Z", karte: () => karte, senden: (a) => { gesendet.push(...a); } }); return [n, gesendet.length]; };
    expect(essai(KARTEN.AVANT)).toEqual([0, 0]);
    expect(essai(KARTEN.APRES)).toEqual([0, 0]);                       // V5 seule : AUCUNE cloche
    expect(essai({ ...KARTEN.AVANT, [P]: "an" })).toEqual([0, 0]);      // la clé du profil seule : rien
    expect(essai({ ...KARTEN.APRES, [P]: "an" })).toEqual([2, 2]);      // les DEUX : Kraftstoff + Dispo
    expect(essai({ ...KARTEN.APRES, [P]: "ein" })).toEqual([0, 0]);     // l'autre valeur : rien
  });

  it("④ stammdaten:start_suche : le lecteur a pour seul appelant l'hôte (App.jsx : go + <Stammdaten>) ; AUS sous AVANT, AN sous APRÈS", () => {
    const l = execSync("git grep -n 'stammdatenStartSucheAn' -- src ':!src/__tests__' ':!**/__tests__/**'", { encoding: "utf8" }).trim().split("\n");
    expect(l).toHaveLength(4);
    expect(l.filter((z) => /stammZiel\.js:\d+:export function stammdatenStartSucheAn\(\)/.test(z))).toHaveLength(1);
    const app = l.filter((z) => z.startsWith("src/legacy/App.jsx:"));
    expect(app).toHaveLength(3);
    expect(app.filter((z) => z.includes('import { stammdatenStartSucheAn, stammStartSuche } from "../modules/koordination/stammZiel.js";'))).toHaveLength(1);
    expect(app.filter((z) => z.includes('if(v==="stamm"&&stammdatenStartSucheAn()&&stammStartSetzen(ziel))'))).toHaveLength(1);
    expect(app.filter((z) => z.includes('<Stammdaten key={stammdatenStartSucheAn()?"stamm|"+stammStart.n:undefined}') && z.includes("startSuche={stammdatenStartSucheAn()?stammStart.suche:undefined}"))).toHaveLength(1);
    // exécution de la porte : la clé n'est pas dans V4, elle vaut « an » dans V5
    expect(SZ.STAMM_START_SUCHE_SCHALTER).toBe("stammdaten:start_suche");
    clientKarte(KARTEN.AVANT); expect(SZ.stammdatenStartSucheAn()).toBe(false);
    clientKarte(KARTEN.APRES); expect(SZ.stammdatenStartSucheAn()).toBe(KARTEN.APRES[SZ.STAMM_START_SUCHE_SCHALTER] === "an");
    clientKarte({ ...KARTEN.AVANT, [SZ.STAMM_START_SUCHE_SCHALTER]: "an" }); expect(SZ.stammdatenStartSucheAn()).toBe(true);
    clientKarte({ ...KARTEN.AVANT, [SZ.STAMM_START_SUCHE_SCHALTER]: "ein" }); expect(SZ.stammdatenStartSucheAn()).toBe(false);
  });
});
