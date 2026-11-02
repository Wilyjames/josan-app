// ============================================================
//  SIM5 · ABW-X04-LOHNMONAT-LO-SETZEN — UN MOIS CLOS N'ACCEPTE PAS
//  UNE LIBÉRATION DE PAIE. (Campagne SIM5, ligne O1, la coque.)
//
//  CE QUE L'ÉCRAN A MONTRÉ, et c'est de là que part ce banc.
//  S1-bureau, 22.10.2026 08 h 29, build `index-DDW1eYaE.js`, compte
//  `p-rolle-chefin` (ist/x04-mois-clos-ecran.json) : l'écran Lohn-Monat
//  (`/lohnmonat`) s'ouvre sur « Oktober 2026 » — un mois que le staging
//  porte CLOS — et offre 134 boutons « LO setzen ✓ » dont les cinq
//  premiers sont `disabled=false`, `title=""` : aucune marque, aucun
//  motif. Un clic réel sur le premier a ÉCRIT : POST
//  `/rest/v1/rpc/plan_woche_schreiben` 200, puis des PATCH
//  `/rest/v1/app_state` 200, et `[data-testid=toast]` est resté VIDE.
//  Pendant ce temps le Wochenplan REFUSE le même mois, avec son motif.
//
//  LA CAUSE, lue au source. `App.jsx:16891` ne consulte que le verrou de
//  la PAIE (`lohnAb[mk].zu`) — une clôture Lohn locale, portée par une
//  prop de haut niveau — et JAMAIS la clôture CENTRALE du mois
//  (`abschlussRepository.istGeschlossen`), celle que le Wochenplan
//  consulte par `monatSperrt` (l.7632) et que treize autres portes de la
//  maison posent. Les deux partagent le mot « mois clos » et ne sont pas
//  la même donnée. Puis il écrit par `updateWeek`, qui ne garde rien
//  lui-même (l.2421). C'est la famille « une garde qui surveille un nom
//  se contourne » : la porte en lit un et passe à côté de l'autre.
//
//  ON AJOUTE, ON NE REMPLACE PAS. Le verrou de la paie reste : la
//  Lohnbuchhaltung qui libère la paie d'un mois OUVERT doit continuer à
//  pouvoir, et c'est la « Kernaufgabe » que cette section nomme
//  elle-même. Ce qui entre, c'est la clôture centrale EN PLUS.
//
//  UNE SEULE GARDE, JAMAIS UNE SECONDE LISTE. L'autorité est déjà dans
//  `src/lib/bugs947/monatsgarde.js` (`ersterGesperrterMonat`), lue par
//  le Wochenplan et par `WhatsAppExport` (App.jsx:12836). La coque s'y
//  branche ; elle n'écrit aucune seconde lecture du mois clos.
//
//  CE QUE CE BANC PROUVE, ET CE QU'IL NE PROUVE PAS. `LohnMonatView`
//  n'est pas exportée : elle vit au milieu d'un fichier de 22 000 lignes
//  qui monte tout le contexte de l'application. La maison a déjà tranché
//  comment on la juge (`agenten-responsive-legacy-dispo.test.jsx` : « on
//  lit sa source, commentaires ÔTÉS — jamais un commentaire ne doit
//  pouvoir faire passer ce banc »). Ce banc joue donc l'AUTORITÉ pour de
//  vrai (bloc ①, le vrai `ersterGesperrterMonat` contre un mois clos et
//  un témoin ouvert) et tient le BRANCHEMENT à la source (blocs ②-⑥),
//  les deux lectures du refus CÔTE À CÔTE pour qu'elles ne puissent pas
//  divergir. La preuve d'écran du refus appartient à S1-bureau : aucun
//  correcteur de cette campagne n'a de compte staging ni de navigateur.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect } from "vitest";
import { monthLabel } from "../lib/dates.js";
import { ersterGesperrterMonat } from "../lib/bugs947/monatsgarde.js";

const SRC = fs.readFileSync(path.resolve(process.cwd(), "src/legacy/App.jsx"), "utf8");

/** La source SANS ses commentaires : un banc de forme ne doit jamais
 *  pouvoir être vert grâce à une phrase de commentaire (piège connu de la
 *  maison). Les chaînes de caractères, elles, restent. */
const ohneKommentar = (s) =>
  s.replace(/^\s*\/\/.*$/gm, "").replace(/\/\*[\s\S]*?\*\//g, "");

/** Le corps d'une fonction de premier niveau d'App.jsx : de sa déclaration
 *  jusqu'à la déclaration suivante en colonne 0. */
function corps(nom) {
  const debut = SRC.search(new RegExp(`^function ${nom}\\s*\\(`, "m"));
  if (debut < 0) return "";
  const reste = SRC.slice(debut + 1);
  const suite = reste.search(/^(?:export |function |const [A-Za-z_$])/m);
  return ohneKommentar(suite < 0 ? reste : reste.slice(0, suite));
}

const LOHNMONAT = corps("LohnMonatView");
const PLANEDIT = corps("PlanEdit");
/** La ligne du bouton « LO setzen ✓ », celle que la mesure cite. */
const LO_ZEILE = (LOHNMONAT.split("\n").find((z) => z.includes("LO setzen ✓")) || "");

/** Le MOT du refus du Wochenplan, pris dans `monatSperrt` lui-même : c'est
 *  la seule autorité de mot pour ce fait, et ce banc ne l'écrit pas en dur
 *  deux fois. */
const WOCHENPLAN_SATZ = "Monat abgeschlossen: keine Änderung mehr möglich.";

describe("SIM5 · X04 — la clôture centrale du mois entre dans Lohn-Monat", () => {
  // ---------------------------------------------------------- ①
  describe("① l'autorité unique, jouée pour de vrai", () => {
    it("rend la clé du mois quand il est clos centralement", async () => {
      expect(await ersterGesperrterMonat(["2026-10"], (mk) => mk === "2026-10")).toBe("2026-10");
    });
    it("TÉMOIN — un mois ouvert ne ferme rien", async () => {
      expect(await ersterGesperrterMonat(["2026-11"], (mk) => mk === "2026-10")).toBe("");
    });
    it("une lecture qui jette ne refuse pas un geste ordinaire", async () => {
      const quiJette = () => { throw new Error("réseau"); };
      expect(await ersterGesperrterMonat(["2026-10"], quiJette)).toBe("");
    });
    it("le motif NOMME le mois, en toutes lettres", () => {
      expect(`${monthLabel("2026-10")} — ${WOCHENPLAN_SATZ}`).toBe(`Oktober 2026 — ${WOCHENPLAN_SATZ}`);
    });
  });

  // ---------------------------------------------------------- ②
  describe("② le mot du refus, une seule autorité pour un seul fait", () => {
    it("le Wochenplan refuse avec ce mot, et il NOMME le mois", () => {
      expect(PLANEDIT).toContain("const monatSperrt=(d)=>{");
      expect(PLANEDIT).toContain(`toast(\`\${monthLabel(monatVonTag(d))} — \${tt("${WOCHENPLAN_SATZ}")}\`,"err")`);
    });
    it("Lohn-Monat refuse par LA MÊME autorité de mot, sans recopier la phrase", () => {
      expect(LOHNMONAT).toContain("zentralesMonatsUrteil(mk,lohnMonatZu)");
      // Le MOT n'a qu'une maison : `monatsSperrSatz`. `zentralesMonatsUrteil`
      // juge, il ne parle pas — il lui demande la phrase.
      expect(corps("zentralesMonatsUrteil")).toContain("monatsSperrSatz(mk)");
      expect(corps("monatsSperrSatz")).toContain(`tt("${WOCHENPLAN_SATZ}")`);
    });
    it("et Lohn-Monat ne recopie PAS la phrase : il la demande", () => {
      expect(LOHNMONAT).not.toContain(WOCHENPLAN_SATZ);
    });
  });

  // ---------------------------------------------------------- ③
  describe("③ le branchement : Lohn-Monat consulte la clôture CENTRALE", () => {
    it("il lit l'autorité de la maison, pas une seconde liste", () => {
      expect(LOHNMONAT).toMatch(/useZentraleMonatssperre\s*\(/);
    });
    it("et cette autorité passe par monatsgarde, comme le Wochenplan", () => {
      const garde = corps("useZentraleMonatssperre");
      expect(garde).toContain("ersterGesperrterMonat");
      expect(garde).toContain("abschlussRepository.istGeschlossen");
    });
    it("l'import de l'autorité est bien posé", () => {
      expect(SRC).toContain("ersterGesperrterMonat");
      expect(SRC).toContain('from "../lib/bugs947/monatsgarde.js"');
    });
  });

  // ---------------------------------------------------------- ④
  describe("④ le bouton le DIT avant le clic", () => {
    it("« LO setzen ✓ » est désactivé quand le mois est clos centralement", () => {
      expect(LO_ZEILE).toMatch(/disabled=\{[\s\S]{0,60}lohnMonatZentralZu/);
    });
    it("et il porte son MOTIF en title, comme il le fait déjà pour la paie", () => {
      expect(LO_ZEILE).toMatch(/title=\{[\s\S]{0,120}lohnMonatSperrMotiv/);
    });
  });

  // ---------------------------------------------------------- ⑤
  describe("⑤ le clic refuse, et le refus parle", () => {
    it("un clic sur un jour d'un mois clos toaste le motif en ERREUR", () => {
      expect(LO_ZEILE).toMatch(/toast\(lohnMonatSperrMotiv,"err"\)/);
    });
    it("et il n'écrit pas : le refus rend AVANT updateWeek", () => {
      const clic = LO_ZEILE.slice(LO_ZEILE.indexOf("onClick"));
      const refus = clic.indexOf("lohnMonatSperrMotiv");
      const ecriture = clic.indexOf("updateWeek");
      expect(refus).toBeGreaterThan(-1);
      expect(ecriture).toBeGreaterThan(refus);
    });
  });

  // ---------------------------------------------------------- ⑥
  describe("⑥ on AJOUTE, on ne remplace pas", () => {
    it("le verrou de la PAIE reste lu par le même bouton", () => {
      expect(LO_ZEILE).toContain("(lohnAb[mk]||{}).zu");
    });
    it("TÉMOIN — un mois ouvert garde son geste : l'écriture est toujours là", () => {
      expect(LO_ZEILE).toContain('days[r.b.tag].lo="X"');
    });
    it("la section reste la « Kernaufgabe der Lohnbuchhaltung »", () => {
      expect(LOHNMONAT).toContain("Kernaufgabe der Lohnbuchhaltung");
    });
  });
});
