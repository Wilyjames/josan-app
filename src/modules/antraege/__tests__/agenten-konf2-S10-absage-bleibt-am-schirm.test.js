// ============================================================
//  S10 · CONFIRMATION À L'ÉCRAN DU 05.09.2026 (soir) — `repariert[0]` EST
//  REVENU « PARTIEL » : LE VERROU EST VRAI, LE COMPTE FINAL ÉTAIT 0.
//
//  CE QUE LA CONFIRMATION A LU (docs/AUTOPILOT/SZENARIEN-100-LAUF/
//  2026-09-05-KONF2/S10.confirm.json, akte[0] et rot[0]) :
//
//    · clic 1 : bouton offert, « Antrag senden », cliqué ;
//    · clic 2 (aller-retour CDP séparé) : bouton DÉJÀ fermé, « Wird
//      gesendet … » — le second dépôt ne part jamais. LE VERROU EST VRAI,
//      deux lauf de suite, plus un passage antérieur du même jour ;
//    · MAIS : « 0 occurrence du motif unique côté mitarbeiter (MEINE
//      VORSCHÜSSE) ET côté gestion (KOMMUNIKATION > Anträge) — ni 1 ni 2,
//      cause non élucidée ».
//
//  LA CAUSE, ET ELLE EST DANS LA MAISON, PAS DANS LA MESURE. La base porte
//  encore, du passage du MATIN, un Vorschuss de P-R01-VOLLZEIT laissé
//  « WARTET AUF ENTSCHEIDUNG » (10.json, champ `sol` : « laissés en l'état
//  faute de temps »). La DÉCISION 9 de le propriétaire — un Vorschuss par homme et
//  par jour civil de Berlin — a donc REFUSÉ le dépôt du soir, À LA PORTE,
//  et elle a eu raison : c'est le même homme, le même jour. Zéro ligne
//  neuve est le comportement JUSTE, pas une écriture perdue.
//
//  CE QUI ÉTAIT VRAIMENT CASSÉ, ET QUE LA MESURE A RÉVÉLÉ SANS LE NOMMER :
//  ce refus ne vivait que dans un TOAST. Il s'efface tout seul. Pour qui est
//  devant l'écran — le Mitarbeiter comme le mesureur — le formulaire reste
//  rempli, le bouton redevient offert, et RIEN ne dit pourquoi son argent
//  n'est nulle part. Un « non » qu'on ne peut pas relire est un « non » qui
//  n'a pas été dit. C'est ce qui a fait chercher un défaut là où la porte
//  faisait exactement son travail.
//
//  CE BANC ÉPINGLE LES TROIS CHOSES, dans cet ordre :
//   ① LA PORTE — la situation EXACTE du soir : un résidu du matin, un dépôt
//      neuf (id neuf, motif unique horodaté), et le refus qui NOMME le
//      premier. Zéro ligne neuve, une seule ligne en tout ;
//   ② L'ÉCRAN — le refus RESTE affiché sous le bouton (`antrag-absage`),
//      il s'efface quand la personne change quelque chose ou renvoie ;
//   ③ CE QUE LA CONFIRMATION A DÉJÀ VU VRAI — le verrou d'envoi et l'id de
//      brouillon de `repariert[0]` ne bougent pas d'un cran.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../../lib/storage.js";
import { offenerVorschussAmTag, vorschussHeuteSchonText, VORSCHUSS_HEUTE_SCHON,
  VORSCHUSS_UNENTSCHIEDEN } from "../timeline.js";

const gesendet = [];
vi.mock("../../notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository,
    sende: async (n) => { gesendet.push(n); return n; }, zurueckziehen: async () => {} } };
});
const { sonstigeAntraegeRepository: repo } = await import("../repository.js");

beforeEach(() => { setDemo(true); gesendet.length = 0;
  for (const k of Object.keys(MEM)) delete MEM[k]; });

// Le témoin réel de la campagne — jamais un des 66 Mitarbeiter de la maison.
const MA = "ma-p-r01-vollzeit";
const NAME = "P-R01-VOLLZEIT";

// ------------------------------------------------------------
//  ① LA PORTE — la soirée du 05.09, rejouée avec son résidu du matin.
// ------------------------------------------------------------
describe("S10-KONF2 ① le « 0 occurrence » du soir : la porte avait raison", () => {
  it("LA SITUATION EXACTE — un résidu du matin, un dépôt neuf : refusé, et rien n'est écrit", async () => {
    // Le matin : le passage précédent laisse un Vorschuss non tranché.
    const matin = await repo.antragStellen({ id: "entwurf-matin", typ: "vorschuss",
      mitarbeiterId: MA, name: NAME, betrag: 300, grund: "P-KETTE-S10 Miete" });
    expect(matin.status, "il attend encore une décision").toBe("beantragt");

    // Le soir : brouillon NEUF, motif unique horodaté — exactement le geste
    // de la sonde de confirmation.
    const soir = { id: "entwurf-soir-konf2", typ: "vorschuss", mitarbeiterId: MA,
      name: NAME, betrag: 300, grund: "P-KETTE-S10-V4-1757100000000 Miete" };
    await expect(repo.antragStellen(soir), "la décision 9 refuse à la porte").rejects.toThrow();

    const { antraege } = await repo.uebersicht();
    const vs = antraege.filter((x) => x.typ === "vorschuss");
    expect(vs.length, "UNE ligne en tout : celle du matin, aucune du soir").toBe(1);
    expect(vs[0].id).toBe("entwurf-matin");
    expect(vs.filter((x) => String(x.grund).includes("1757100000000")).length,
      "le motif unique du soir n'existe nulle part — c'est le « 0 » lu par la sonde").toBe(0);
  });

  it("un id NEUF ne dispense pas de la règle du jour — c'est ce qui rend le refus invisible à qui ne lit que les listes", async () => {
    await repo.antragStellen({ id: "e1", typ: "vorschuss", mitarbeiterId: MA,
      name: NAME, betrag: 300, grund: "Miete" });
    for (const id of ["e2", "e3", "e4"]) {
      await expect(repo.antragStellen({ id, typ: "vorschuss", mitarbeiterId: MA,
        name: NAME, betrag: 300, grund: "Miete " + id })).rejects.toThrow();
    }
    const { antraege } = await repo.uebersicht();
    expect(antraege.filter((x) => x.typ === "vorschuss").length).toBe(1);
  });

  it("LE REFUS NOMME LE PREMIER — son montant et son heure de Berlin, et il dit quoi faire", async () => {
    await repo.antragStellen({ id: "e1", typ: "vorschuss", mitarbeiterId: MA,
      name: NAME, betrag: 300, grund: "Miete" });
    let satz = null;
    try {
      await repo.antragStellen({ id: "e2", typ: "vorschuss", mitarbeiterId: MA,
        name: NAME, betrag: 300, grund: "Miete zwei" });
    } catch (e) { satz = e.message; }
    expect(satz, "un refus muet aurait envoyé le Mitarbeiter recliquer").toBeTruthy();
    expect(satz).toContain(VORSCHUSS_HEUTE_SCHON);
    expect(satz, "le montant du premier, pour savoir QUOI modifier").toMatch(/300/);
    expect(satz, "et son heure de Berlin").toMatch(/um \d{2}:\d{2} Uhr/);
  });

  it("la règle pure : le gabarit du refus ne se traduit pas, mais il nomme toujours", () => {
    const alt = { betrag: 300, createdAt: "2026-09-05T17:46:00.000Z" };
    const satz = vorschussHeuteSchonText(alt);
    expect(satz.startsWith(VORSCHUSS_HEUTE_SCHON)).toBe(true);
    expect(satz).toMatch(/\(.*300.*um \d{2}:\d{2} Uhr\)/);
    // Sans rien à nommer, la phrase reste entière — jamais une parenthèse vide.
    expect(vorschussHeuteSchonText(null)).toBe(VORSCHUSS_HEUTE_SCHON);
    expect(vorschussHeuteSchonText({})).toBe(VORSCHUSS_HEUTE_SCHON);
  });

  it("ce qui a été TRANCHÉ le matin ne bloque plus le soir — le besoin peut renaître", () => {
    const jetzt = "2026-09-05T19:46:00.000Z";
    const neu = { typ: "vorschuss", mitarbeiterId: MA, betrag: 300, grund: "Miete" };
    for (const status of ["genehmigt", "abgelehnt", "abgezogen", "entfallen"]) {
      expect(offenerVorschussAmTag([{ id: "alt", typ: "vorschuss", mitarbeiterId: MA,
        betrag: 300, grund: "Miete", status, createdAt: "2026-09-05T07:00:00.000Z" }],
      neu, jetzt), `statut ${status}`).toBeNull();
    }
    for (const status of VORSCHUSS_UNENTSCHIEDEN) {
      expect(offenerVorschussAmTag([{ id: "alt", typ: "vorschuss", mitarbeiterId: MA,
        betrag: 300, grund: "Miete", status, createdAt: "2026-09-05T07:00:00.000Z" }],
      neu, jetzt), `statut ${status}`).not.toBeNull();
    }
  });
});

// ------------------------------------------------------------
//  ② L'ÉCRAN — le refus qui reste. `MaSonstigeAntraege.jsx` est du JSX :
//     la maison l'épingle en lisant sa source (aucun DOM au banc).
// ------------------------------------------------------------
const SRC = readFileSync(new URL("../components/MaSonstigeAntraege.jsx", import.meta.url), "utf8");

describe("S10-KONF2 ② l'écran du Mitarbeiter : le « non » qu'on peut relire", () => {
  it("le refus du magasin est GARDÉ, pas seulement crié", () => {
    expect(SRC, "un état porte la phrase").toMatch(/const \[absage, setAbsage\] = useState\(""\)/);
    expect(SRC, "le catch la garde ET la crie").toMatch(
      /catch \(e\) \{[\s\S]{0,400}const satz = tt\(e\.message\);[\s\S]{0,120}setAbsage\(satz\);[\s\S]{0,120}toast && toast\(satz, "err"\)/);
  });

  it("…et il est LISIBLE à l'écran, sous le bouton, avec un repère nommé", () => {
    expect(SRC).toMatch(/data-testid="antrag-absage"/);
    expect(SRC, "une alerte, pas une décoration").toMatch(/role="alert"/);
    expect(SRC, "le rouge de la maison, jamais une couleur écrite en dur").toMatch(
      /\{absage && <div className="fns neg" data-testid="antrag-absage"/);
    // Il vit APRÈS le bouton dans l'ordre du document : on le lit là où on
    // vient de cliquer.
    expect(SRC.indexOf('data-testid="antrag-absage"'))
      .toBeGreaterThan(SRC.indexOf('data-testid="antrag-senden"'));
  });

  it("le refus d'AVANT ne commente pas le formulaire d'APRÈS", () => {
    expect(SRC, "toucher un champ l'efface").toMatch(
      /const patch = \(p\) => \{ setAbsage\(""\); setF\(\(x\) => \(\{ \.\.\.x, \.\.\.p \}\)\); \}/);
    expect(SRC, "et un nouvel envoi repart d'une page propre").toMatch(
      /setSendet\(true\);[\s\S]{0,200}setAbsage\(""\);/);
  });

  it("la phrase affichée est celle du MAGASIN, traduite — aucun mot neuf inventé par l'écran", () => {
    // `tt(e.message)` : pas de littéral allemand ajouté dans ce composant pour
    // ce refus — sinon il faudrait le déclarer dans les six langues.
    expect(SRC).not.toMatch(/Heute läuft schon ein Vorschuss/);
    expect(SRC).toMatch(/const satz = tt\(e\.message\);/);
  });
});

// ------------------------------------------------------------
//  ③ CE QUE LA CONFIRMATION A DÉJÀ LU VRAI — on ne le perd pas.
// ------------------------------------------------------------
describe("S10-KONF2 ③ le verrou d'envoi, confirmé à l'écran, reste en place", () => {
  it("le bouton se ferme PENDANT l'envoi et le dit — c'est ce que la sonde a lu au clic 2", () => {
    expect(SRC).toMatch(/data-testid="antrag-senden"/);
    expect(SRC).toMatch(/disabled=\{!!fehler \|\| nurLesen \|\| sendet\}/);
    expect(SRC).toMatch(/\{sendet \? tt\("Wird gesendet …"\) : tt\("Antrag senden"\)\}/);
  });

  it("le verrou est un REF — deux clics du même tick lisent le même état et passeraient tous les deux", () => {
    expect(SRC).toMatch(/if \(sendetRef\.current\) return;\s*\n\s*sendetRef\.current = true;/);
    expect(SRC, "et il se rouvre TOUJOURS, même sur un refus").toMatch(
      /finally \{ sendetRef\.current = false; setSendet\(false\); \}/);
  });

  it("le brouillon porte son identité, et n'en change qu'une fois parti", () => {
    expect(SRC).toMatch(/const entwurfRef = useRef\(uid\(\)\)/);
    expect(SRC).toMatch(/id: entwurfRef\.current/);
    expect(SRC).toMatch(/toast && toast\("✓ " \+ tt\("Antrag gesendet"\)\);\s*\n[\s\S]{0,200}entwurfRef\.current = uid\(\);/);
  });

  it("un refus ne renouvelle PAS le brouillon — le second envoi doit rester le même dépôt", () => {
    // `entwurfRef.current = uid()` n'existe qu'APRÈS le `toast` de succès, donc
    // jamais dans le `catch`. Une identité neuve après un refus rouvrirait
    // exactement la porte que S10 a fermée.
    const stellen = SRC.slice(SRC.indexOf("const stellen = async () => {"));
    const korpus = stellen.slice(0, stellen.indexOf("finally {"));
    const fang = korpus.slice(korpus.indexOf("} catch (e) {"));
    expect(fang, "le corps de `stellen` a bien été isolé").toContain("setAbsage(satz)");
    expect(fang).not.toMatch(/entwurfRef\.current = uid\(\)/);
  });
});
