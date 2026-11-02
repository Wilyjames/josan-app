// ============================================================
//  V10 · BLOC BE — L ECRAN « MONAT & STATISTIK » PEUT PARTIR PENDANT QU ON
//  L ATTEND, ET LA PRECONDITION DE LA VERWALTUNG S EN ALLAIT AVEC LUI.
//
//  CE QUE LE TOUR A MESURE (24.09.2026, registre
//  docs/AUTOPILOT/VT2609/PROBE/BEWEIS-BE-verwaltung.jsonl,
//  2026-09-24T02:45:13.935Z). L ancre verwaltung-dokument-entfernen-retour
//  rend BLOCKED : « RIEN N A ETE POSE : l etat du mois courant ne se lit pas
//  avant le geste (l ecran « Monat & Statistik » ne rend pas la barre des mois
//  (span.mp-l[title="YYYY-MM"]) en 40 s) ». Quatre faits du MEME lauf disent
//  que ce n etait ni un droit, ni un ecran lent, ni un mois clos :
//   · l ancre SUIVANTE du MEME fichier, verwaltung-dokument-endgueltig, passe
//     par la MEME porte ⓪ (`monatVorDemAkt`, verwaltung-2.mjs l.2360-2361 ;
//     `MONAT_OFFEN` etait reste `null`, donc elle a RELU) et elle rend PASS :
//     la meme lecture, sur la meme page, quelques minutes plus tard, aboutit ;
//   · la meme page a lu la barre pour verwaltung-medizinisch-hochladen —
//     « angezeigt: 2026-10, ikone: 📋, andere: [2026-09] » : le mois COURANT
//     etait OUVERT ;
//   · cette purge juge `monatsWache(alt.deletedAt)` — le mois courant : la
//     porte de retour etait donc bien ouverte ;
//   · la ligne porte « kontext_zerstoert: 1 » entre la navigation vers
//     « Monat & Statistik » et le verdict (scripts/v10/schirm/
//     kontext-ueberleben.mjs l.55, pose sur « Execution context was
//     destroyed … because of a navigation »).
//
//  LE MECANISME. Le Service Worker du build precedent renavigue TOUTES les
//  fenetres a son activation (public/sw.js l.130-135, `client.navigate(
//  client.url)`) — le fait que _a9-navi.mjs l.58-74 et 5df5509f nomment deja.
//  L app repart alors sur l ecran d ATTERRISSAGE DU PROFIL (`startAnsicht`,
//  src/lib/roles.js l.357 ; `DROLE_START.verwaltung = "dokumente"`, l.353) :
//  MonatView (App.jsx l.7774, declare DANS App.jsx, aucun `faul()`) est
//  demonte et `.mp .mp-l` (l.7853) ne revient JAMAIS. La lecture regardait
//  donc quarante secondes un ecran qui n etait plus la, puis refusait — et
//  TROIS lots de la Verwaltung (2, 3 et 4) perdaient leur precondition.
//
//  CE QUE CE BANC TIENT, SANS NAVIGATEUR ET SANS RESEAU (la VRAIE chaine :
//  `monatOffen` → `monateGeschlossen` → `ansicht` → `naviZu` → `menuAbwarten`
//  → `evaluateGeduldig` → `aufFaktWarten`, sur un navigateur ECRIT — le meme
//  patron que v10.be-sitzung-mitten-im-los.test.js l.54-62) :
//   ① l ecran parti pendant l attente fait RETOURNER sur l ecran, et la
//     lecture aboutit au second passage — le passage perdu restant nomme au
//     registre ;
//   ② la garde n est pas affaiblie : un mois courant clos (🔒) reste clos, une
//     barre qui ne vient jamais reste un refus, un panneau MONATSABSCHLUSS
//     absent reste un refus ;
//   ③ `monatLeseWort`, le mot du refus, numerote chaque passage ;
//   ④ la source le tient : l attente relit `data-view` a chaque battement ; le
//     geste de l ancre mesure toujours la porte de retour AVANT de poser ; il
//     relit que la boite du retrait NOMME la piece ; et ce verdict-la tombe
//     APRES que la piece est rendue, pour que la recette ne laisse rien
//     derriere elle.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { monateGeschlossen, monatOffen, monatLeseWort } from "../../scripts/v10/schirm/proben/be/_verwaltung-gemeinsam.mjs";

const ICI = dirname(fileURLToPath(import.meta.url));
const RACINE = join(ICI, "..", "..");
const lies = (...t) => readFileSync(join(RACINE, ...t), "utf8");

// La lecture brute de `schirmLesen` : la maison est la (aucune session a relever).
const LEISTE = { seitenleiste: true, maApp: false, maOhneAkte: false, profilwahl: false,
  anmeldeformular: false, neuesPasswort: false, keinZugang: false, keinNetz: false, titel: "Guten Morgen" };

/** UN NAVIGATEUR ECRIT. Il repond aux evaluate de la vraie chaine — le menu,
 *  l entree active (`data-view`), la barre des mois et le panneau
 *  MONATSABSCHLUSS — et il RETIENT ce que la chaine lui fait : combien de fois
 *  elle a navigue, et quel ecran est actif. Aucun mot traduit n y entre. */
function seite(plan) {
  const etat = { vue: plan.startVue || "dokumente", nav: 0, poll: 0 };
  return {
    etat,
    evaluate: async (fn, ...args) => {
      const src = String(fn);
      if (Array.isArray(args[0])) return LEISTE;                        // schirmLesen
      if (src.includes("__josanUhr")) return { cle: null, jeton_da: false, uhr: null };
      if (src.includes("koepfe")) return { menu: plan.menu !== false, koepfe: 6, form: false, maApp: false, laden: false, ecran: "JOSAN" };
      if (src.includes("parVue")) { etat.nav++; etat.vue = "monat"; return { wo: "data-view", imGruppe: 1, imMenu: 24 }; }
      if (src.includes("nextElementSibling")) return true;
      if (src.includes("getFullYear")) return plan.uhrMonat || "2026-10";
      if (src.includes("balken: true")) return plan.poll(etat, etat.poll++);
      if (src.includes("kandidaten")) return plan.panel(etat);
      if (src.includes("vue: b.getAttribute")) return { vue: etat.vue, text: "Monat & Statistik" };
      if (src.includes("button.on")) return "Monat & Statistik";        // lireAktiv
      return null;
    },
  };
}
const o = () => ({ mesure: () => {}, attendre: (ms) => new Promise((r) => setTimeout(r, Math.min(ms, 30))) });

const PANEL_OFFEN = () => ({ angezeigt: "2026-10", ikone: "📋", andere: ["2026-09"], panel: true, kandidaten: 1, kopf: "MONATSABSCHLUSS" });
const PANEL_ZU = () => ({ angezeigt: "2026-10", ikone: "🔒", andere: ["2026-09"], panel: true, kandidaten: 1, kopf: "MONATSABSCHLUSS" });
// Le battement du 24.09 : la barre n est pas la, et l ecran est parti sur
// l atterrissage du profil. Au passage suivant, la barre est la.
const RENAVIGUE = (etat, i) => (i === 0 ? (etat.vue = "dokumente", { balken: false, vue: "dokumente" }) : { balken: true });

describe("① l ecran parti pendant l attente : on y retourne", () => {
  it("la lecture aboutit au SECOND passage, et dit ce qu elle a perdu au premier", async () => {
    const p = seite({ poll: RENAVIGUE, panel: PANEL_OFFEN });
    const r = await monateGeschlossen(p, o(), { pas: 10 });
    expect(r.ok).toBe(true);
    expect(r.geschlossen).toEqual(["2026-09"]);
    expect(r.angezeigt).toBe("2026-10");
    expect(r.ikone).toBe("📋");
    expect(p.etat.nav, "la chaine est RETOURNEE sur l ecran").toBe(2);
    expect(r.passagen).toHaveLength(1);
    expect(r.passagen[0]).toMatch(/parti sur « dokumente »/);
    expect(r.passagen[0]).toMatch(/Service Worker/);
  }, 30000);

  it("et le mois courant s en lit OUVERT — la precondition de l ancre entfernen-retour", async () => {
    const p = seite({ poll: RENAVIGUE, panel: PANEL_OFFEN });
    const m = await monatOffen(p, o(), { pas: 10 });
    expect(m.bekannt).toBe(true);
    expect(m.offen).toBe(true);
    expect(m.monat).toBe("2026-10");
  }, 30000);
});

describe("② la garde n est pas affaiblie", () => {
  it("un mois courant CLOS (🔒) reste clos", async () => {
    const p = seite({ poll: () => ({ balken: true }), panel: PANEL_ZU });
    const m = await monatOffen(p, o(), { pas: 10 });
    expect(m.bekannt).toBe(true);
    expect(m.offen).toBe(false);
    expect(m.geschlossen).toContain("2026-10");
  }, 30000);

  it("une barre qui ne vient JAMAIS reste un refus, et il nomme ses trois passages", async () => {
    const p = seite({ poll: () => null, panel: PANEL_OFFEN });
    const r = await monateGeschlossen(p, o(), { balkenS: 0, pas: 10 });
    expect(r.ok).toBe(false);
    expect(r.passagen).toHaveLength(3);
    expect(r.passagen.every((t) => /sans barre des mois/.test(t))).toBe(true);
    expect(r.grund).toMatch(/3 passage\(s\)/);
    expect(p.etat.nav).toBe(3);
  }, 30000);

  it("un panneau MONATSABSCHLUSS absent reste un refus nomme", async () => {
    const p = seite({ poll: () => ({ balken: true }),
      panel: () => ({ angezeigt: "2026-10", ikone: null, andere: [], panel: false, kandidaten: 0, kopf: null }) });
    const r = await monateGeschlossen(p, o(), { pas: 10 });
    expect(r.ok).toBe(false);
    expect(r.grund).toMatch(/aucun panneau MONATSABSCHLUSS/);
  }, 30000);
});

describe("③ le mot du refus, PUR", () => {
  it("il numerote chaque passage et dit combien", () => {
    const w = monatLeseWort(["l ecran est parti sur « dokumente »", "40 s sans barre"]);
    expect(w).toMatch(/2 passage\(s\)/);
    expect(w).toMatch(/1\) l ecran est parti/);
    expect(w).toMatch(/2\) 40 s sans barre/);
  });
  it("une liste vide ne ment pas", () => {
    expect(monatLeseWort([])).toMatch(/aucun passage n a ete tente/);
  });
});

describe("④ ce que la source doit garder", () => {
  const GEM = lies("scripts", "v10", "schirm", "proben", "be", "_verwaltung-gemeinsam.mjs");
  const L2 = lies("scripts", "v10", "schirm", "proben", "be", "verwaltung-2.mjs");
  const geste = () => L2.slice(L2.indexOf('"verwaltung-dokument-entfernen-retour": async (page, o)'),
    L2.indexOf('"verwaltung-dokument-endgueltig": async (page, o)'));

  it("l attente de la barre relit l ECRAN a chaque battement — plus jamais une attente aveugle", () => {
    expect(GEM).toContain('const vue = b ? b.getAttribute("data-view") : null;');
    expect(GEM).toContain('return vue === "monat" ? null : { balken: false, vue };');
    expect(GEM, "l attente d un seul passage a disparu").not.toContain("}), 40, 900);");
  });

  it("en campagne, aucun lot ne serre les reglages du banc", () => {
    for (const f of ["verwaltung-2.mjs", "verwaltung-3.mjs", "verwaltung-4.mjs"]) {
      const s = lies("scripts", "v10", "schirm", "proben", "be", f);
      expect(s, f).not.toMatch(/monat(Offen|eGeschlossen)\(page, o, \{/);
    }
  });

  it("le geste de l ancre mesure toujours la porte de retour AVANT de poser", () => {
    const tete = geste().slice(0, geste().indexOf("const wo = await zuDokumente"));
    expect(tete).toContain("const monat = await monatVorDemAkt(page, o);");
    expect(tete).toContain('if (MONAT_OFFEN !== true) return { statut: "BLOCKED"');
  });

  it("et il relit que la boite du retrait NOMME la piece (fiche : type · nom · echeance)", () => {
    const g = geste();
    expect(g).toContain("ma_da: t.includes(maName(MA))");
    expect(g).toContain("ablauf_da: ABLAUF_ZIFFERN.some((x) => z.includes(x))");
    expect(g, "un refus de nom est un FAIL, pas un vert silencieux")
      .toMatch(/if \(!nomme\.ma_da \|\| !nomme\.ablauf_da\) return \{ statut: "FAIL"/);
  });

  it("ce verdict-la tombe APRES le retour de la piece : la recette ne laisse rien derriere elle", () => {
    const g = geste();
    const verdict = g.indexOf('if (!nomme.ma_da || !nomme.ablauf_da) return { statut: "FAIL"');
    const retourRelu = g.indexOf("const zurueck = await abwartenMitToast");
    expect(verdict).toBeGreaterThan(0);
    expect(retourRelu).toBeGreaterThan(0);
    expect(verdict, "le « ↩ » est joue et relu avant qu on juge la boite").toBeGreaterThan(retourRelu);
    // …et le PASS et le FAIL rendent le MEME releve : le lecteur voit ce qui a
    // ete mesure dans les deux cas.
    expect(g).toContain('return { statut: "PASS", lu };');
  });
});
