// ============================================================
//  COULOIR RAPPELS / C-KOMM · 14.11.2026 — LES TROIS PARTS D'AUTRES ITEMS
//  QUE JE PORTE PARCE QUE LES FICHIERS SONT DANS MA ZONE (OUI de M4).
//
//  Chaque part est un MODULE PUR ou trois lignes d'écran ; le banc complet de
//  l'item reste chez son porteur, et c'est voulu :
//   · P47 (plan-b) : mon fichier est src/modules/chat/postAufbewahrung.js.
//     Les deux lignes d'App.jsx et le banc qcm-pk-2 restent à plan-b — mon
//     fichier doit juste être posé AVANT sa ligne.
//   · P50 (plan-a) : mon fichier est src/lib/ketten/veraltet.js. Le banc
//     d'origine (src/__tests__/qcm/d2-veraltete-ln-ketten.test.js) importe
//     AUSSI scripts/qcm/d2-veraltete-ln-ketten.mjs, qui est la zone C-PLAN :
//     je ne le pose pas, il viendrait rouge. Il arrivera avec le script.
//   · P62 (ma-b) : trois lignes REMPLACÉES dans NotificationBell.jsx.
//
//  CE BANC NE REMPLACE PAS LES LEURS. Il tient ce que MES fichiers promettent,
//  pour qu'aucun des trois n'entre dans le train sans une seule assertion.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { postAufbewahrung, postAufbewahrungSatz, darfPostVerfallen,
  POST_MODI, AUFBEWAHRUNG_TAGE, DISPO_POST_KEY, DISPO_POST_TABELLE }
  from "../../modules/chat/postAufbewahrung.js";
import { ketteVeraltet, veralteteKetten, veralteteZaehlung, ketteBewegtAm,
  KETTE_VERFALL_TAGE, KETTE_VERFALL_MS, KETTE_OFFEN_STAENDE }
  from "../../lib/ketten/veraltet.js";

// ━━━ P47 · QCM PK.2 : d'abord la table, et on n'efface rien ━━━━━━━━━━━━━━
describe("P47 · la post interne n'a PAS de délai de conservation", () => {
  it("aucune durée, et l'effacement par délai est refusé — avec son motif", () => {
    expect(AUFBEWAHRUNG_TAGE).toBe(null);
    expect(postAufbewahrung("kv").unbegrenzt).toBe(true);
    expect(postAufbewahrung("kv").loeschenErlaubt).toBe(false);
    const v = darfPostVerfallen();
    expect(v.erlaubt).toBe(false);
    expect(v.grund).toMatch(/PK\.2/);
    expect(v.grund).toMatch(/nichts gelöscht|nicht nach Frist/);
  });

  it("les trois états du déménagement, et ce que chacun dit à l'écran", () => {
    expect(POST_MODI).toEqual(["kv", "dual", "tables"]);
    expect(postAufbewahrung("kv")).toMatchObject({ aufTabelle: false, umzugLaeuft: false, modus: "kv" });
    expect(postAufbewahrung("dual")).toMatchObject({ aufTabelle: false, umzugLaeuft: true });
    expect(postAufbewahrung("tables")).toMatchObject({ aufTabelle: true, umzugLaeuft: false });
    expect(postAufbewahrungSatz("dual")).toMatch(/verglichen/);
    expect(postAufbewahrungSatz("tables")).toMatch(/Tabelle trägt/);
  });

  it("un mode inconnu ne devient pas un mode : il n'y a pas d'état inventé", () => {
    for (const faux of ["", null, undefined, "TABLES", "tabelle", 7]) {
      const b = postAufbewahrung(faux);
      expect(b.modus, String(faux)).toBe(null);
      expect(b.aufTabelle, String(faux)).toBe(false);
      expect(b.loeschenErlaubt, String(faux)).toBe(false);
      expect(b.satz).toBe(postAufbewahrungSatz(null));   // la règle seule, sans état
    }
  });

  it("la clé et la table sont NOMMÉES, pas devinées", () => {
    expect(DISPO_POST_KEY).toBe("state:dispomsgs");
    expect(DISPO_POST_TABELLE).toBe("chat_kv_nachrichten");
    expect(postAufbewahrung("tables").domaene).toBe("dispomsgs");
  });
});

// ━━━ P50 · QCM D2 : une liste en lecture seule, jamais un rattrapage ━━━━━━
const kette = (o) => ({ id: "k1", kette: "ln", stand: "vorbereitet", ...o });
const JETZT = Date.parse("2026-11-14T09:00:00.000Z");
const ilYa = (tage) => new Date(JETZT - tage * 86400000).toISOString();

describe("P50 · les chaînes LN périmées se LISENT", () => {
  it("la limite est 30 jours, et elle est dite en jours comme en ms", () => {
    expect(KETTE_VERFALL_TAGE).toBe(30);
    expect(KETTE_VERFALL_MS).toBe(30 * 24 * 60 * 60 * 1000);
    expect(KETTE_OFFEN_STAENDE).toEqual(["vorbereitet", "teilweise"]);
  });

  it("31 jours sans mouvement : périmée ; 29 jours : pas encore", () => {
    expect(ketteVeraltet(kette({ geaendertAm: ilYa(31) }), JETZT)).toBe(true);
    expect(ketteVeraltet(kette({ geaendertAm: ilYa(29) }), JETZT)).toBe(false);
  });

  it("sans date, AUCUN jugement — on n'invente pas une péremption", () => {
    expect(ketteBewegtAm(kette({}))).toBe(null);
    expect(ketteVeraltet(kette({}), JETZT)).toBe(false);
    expect(ketteVeraltet(null, JETZT)).toBe(false);
  });

  it("une chaîne qui n'est plus ouverte n'est jamais périmée", () => {
    // L'état ne se lit PAS sur un champ `stand` : `ketteStand` le calcule
    // (abgebrochen, ou tous les pas « erledigt »). Mesuré, pas devine.
    const fini = { id: "f", kette: "ln", geaendertAm: ilYa(400),
      schritte: [{ code: "a", stand: "erledigt" }, { code: "b", stand: "erledigt" }] };
    const abgebrochen = { id: "x", kette: "ln", geaendertAm: ilYa(400), abgebrochen: true };
    expect(ketteVeraltet(fini, JETZT), "erledigt").toBe(false);
    expect(ketteVeraltet(abgebrochen, JETZT), "abgebrochen").toBe(false);
    // Témoin contraire : la même chaîne, un pas encore ouvert → périmée.
    const offen = { ...fini, schritte: [{ code: "a", stand: "erledigt" }, { code: "b", stand: "offen" }] };
    expect(ketteVeraltet(offen, JETZT), "teilweise").toBe(true);
  });

  it("la liste porte l'identifiant et des codes, JAMAIS un nom ni un montant", () => {
    const l = veralteteKetten([kette({ id: "a", geaendertAm: ilYa(40) })], JETZT);
    expect(l).toHaveLength(1);
    expect(Object.keys(l[0]).sort()).toEqual(
      ["bewegtAm", "eroeffnetAm", "id", "kette", "offeneCodes", "stand", "tageOhneBewegung"]);
    expect(l[0].tageOhneBewegung).toBe(40);
  });

  it("la plus ancienne d'abord, et le compte dit combien, pas quoi", () => {
    const ketten = [kette({ id: "a", geaendertAm: ilYa(40) }), kette({ id: "b", geaendertAm: ilYa(90) }),
      kette({ id: "c", geaendertAm: ilYa(2) })];
    expect(veralteteKetten(ketten, JETZT).map((z) => z.id)).toEqual(["b", "a"]);
    expect(veralteteZaehlung(ketten, JETZT)).toMatchObject({ ketten: 3, offen: 3, veraltet: 2, jeKette: { ln: 2 } });
  });

  it("le module ne lit ni n'écrit rien : aucun magasin, aucune porte", () => {
    // Le CODE, pas les commentaires : l'en-tête du module parle de
    // `lib/ketten/repository.js` et de `sSet` pour dire qu'il ne les touche pas.
    const src = readFileSync(new URL("../../lib/ketten/veraltet.js", import.meta.url), "utf8");
    const code = src.split("\n")
      .filter((l) => !/^\s*(\/\/|\*|\/\*)/.test(l))
      .join("\n");
    expect(code).not.toMatch(/sGet|sSet|supabase|fetch\(/);
    expect(code.match(/^import .*$/gm)).toEqual(['import { ketteStand, ketteZaehler } from "./kette.js";']);
  });
});

// ━━━ P62 · le Retour (Android, navigateur) ferme le panneau des cloches ━━━
describe("P62 · la cloche ouverte se ferme avec le geste Retour", () => {
  const BELL = readFileSync(
    new URL("../../modules/notifications/components/NotificationBell.jsx", import.meta.url), "utf8");

  it("les trois lignes sont là : l'écoute, la fermeture, et le passage au panneau", () => {
    expect(BELL).toMatch(/import \{ useRueckTaste \} from "\.\.\/\.\.\/maB3\/rueckTaste\.js"/);
    expect(BELL).toMatch(/const panelZu = useRueckTaste\(open, \(\) => setOpen\(false\)\)/);
    expect(BELL).toMatch(/onClose=\{panelZu\}/);
  });

  it("la porte du Retour existe bien dans le dépôt (sinon la ligne ne tient rien)", () => {
    const tor = readFileSync(new URL("../../modules/maB3/rueckTaste.js", import.meta.url), "utf8");
    expect(tor).toMatch(/export function useRueckTaste/);
  });
});
