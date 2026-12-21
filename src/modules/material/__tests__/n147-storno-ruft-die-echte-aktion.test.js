// ============================================================
//  14.08 · DÉFAUT n°147 — LE BOUTON « AUSGABE STORNIEREN »
//  N'APPELAIT PAS LE STORNO.
//
//  MESURÉ EN PRODUCTION, TEST 46, dans le profil MATERIALWIRTSCHAFT —
//  celui que le Wortlaut désigne : « Ensuite, avec Material Manager,
//  annule-la. »
//
//    10:25  Ausgabe de 2 P-TEST40-Kegel vers T12-B (T4-MA-STORNO).
//    10:29  « ✕ Ausgabe stornieren », Grund « Baustelle storniert — TEST 46 ».
//
//    Stock : rendu (4 im Lager). Journal, ligne d'origine, HTML relevé :
//        <b>einsatzbereit</b> · P-TEST46 — Ausgabe zum Stornieren
//        <span class="fns"> · erfasst von ma-4@example.invalid</span>
//    AUCUN marqueur. L'Ausgabe annulée se lit comme une Ausgabe valide.
//
//  CAUSE, famille (iii) — LE DÉCLENCHEUR MANQUANT.
//  `materialRepository.ausgabeStornieren` fait exactement ce qu'il faut, et
//  il est testé (repository.test.js, szenario.27b-P09, szenario200.03).
//  Mais le bouton de la liste opérationnelle appelait une fonction LOCALE
//  du composant — portant LE MÊME NOM — qui écrivait à la main une
//  `rueckgabe` générique avec une note en texte libre :
//
//      await mat.bewegungBuchen({ typ: "rueckgabe", …,
//        notiz: tt("Ausgabe storniert") + " — " + clean(grund) });
//
//  Le stock revenait — c'est ce qui rendait le défaut invisible. Mais
//  CINQ choses ne se produisaient jamais :
//    ① l'Ausgabe d'origine n'était pas marquée `storniert` (ni Grund,
//       ni auteur, ni horodatage du storno) ;
//    ② rien ne reliait le retour à ce qu'il annulait (`quelle: "storno"`,
//       `stornoVon`) — le lien n'existait que dans la prose d'une note ;
//    ③ l'entrée d'audit `ausgabe_storniert` n'était pas écrite ;
//    ④ l'Ereignis `ausgabe_storniert` (Verlauf global) ne partait pas ;
//    ⑤ le geste perdait son idempotence (`if (alt.storniert) return alt`).
//
//  LE PIÈGE QUI L'A CACHÉ : la fonction locale s'appelait `ausgabeStornieren`,
//  exactement comme celle du repository. Le site d'appel se lit
//  `onClick={() => ausgabeStornieren(o)}` et paraît juste. C'est l'ombrage
//  du nom, pas la logique, qui trompait la lecture.
//
//  ET LE CHEMIN CORRECT ÉTAIT HORS DE PORTÉE : l'autre bouton, celui qui
//  appelle vraiment `mat.ausgabeStornieren`, vit dans la colonne `admin` du
//  Journal. Mesuré à l'écran en Materialwirtschaft : la ligne n'a AUCUN
//  bouton. La personne que le Wortlaut désigne pour annuler ne disposait
//  que du chemin cassé.
//
//  SOURCE DU SOLL : Wortlaut TEST 46 — « matériel réintégré au Lager ;
//  stock corrigé ; Ausgabe TOUJOURS VISIBLE ; date ; heure ; Grund ;
//  utilisateur » — et le commentaire de `ausgabeStornieren` : « L'écriture
//  d'origine RESTE (marquée storniert — un statut ne disparaît pas) ».
//  Rester visible sans être marquée, ce n'est pas rester : c'est mentir.
// ============================================================
import { describe, it, expect } from "vitest";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh); const fs = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import path from "node:path";
import process from "node:process";

const SRC = path.resolve(process.cwd(), "src");
const REPO = fs.readFileSync(path.join(SRC, "modules/material/repository.js"), "utf8");
const VERF = fs.readFileSync(path.join(SRC, "modules/material/components/MaterialVerfolgung.jsx"), "utf8");
/** n°261 : le choix des cibles vit désormais dans la règle du module. */
const LOGIC = (() => {
  const src = fs.readFileSync(path.join(SRC, "modules/material/logic.js"), "utf8");
  const d = src.indexOf("export function stornoReichweite(");
  const suite = src.indexOf("\nexport function ", d + 10);
  return src.slice(d, suite > 0 ? suite : d + 4000);
})();

/** Le corps de la fonction locale `ausgabeStornieren` du composant. */
const HANDLER = (() => {
  const d = VERF.indexOf("const ausgabeStornieren = async");
  const suite = VERF.indexOf("\n  const ", d + 10);
  return VERF.slice(d, suite > 0 ? suite : d + 4000);
})();

describe("n°147 · le bouton storne vraiment", () => {
  it("① le geste passe par l'action métier", () => {
    expect(HANDLER).toMatch(/await mat\.ausgabeStornieren\(/);
  });

  it("② il n'écrit plus une `rueckgabe` à la main", () => {
    expect(HANDLER, "le raccourci qui perdait cinq garanties")
      .not.toMatch(/bewegungBuchen\(\{[^}]*typ: "rueckgabe"/);
    expect(HANDLER, "et sa note-narration")
      .not.toMatch(/notiz: tt\("Ausgabe storniert"\) \+ " — "/);
  });

  it("③ une ligne agrège plusieurs Ausgaben — le geste vise les BONNES", () => {
    // n°261 : le choix des cibles a QUITTÉ le composant pour la règle du
    // module (`stornoReichweite`), afin que l'écran puisse ANNONCER la portée
    // avant le geste avec exactement la liste que la boucle parcourra. La
    // garantie ne change pas, son adresse si — et le composant part de là.
    expect(HANDLER, "le composant prend sa cible dans la règle du module")
      .toMatch(/stornoReichweite\(bewegungen, o\)/);
    expect(LOGIC).toMatch(/b\.typ === "ausgabe" && b\.artikelId === p\.artikelId/);
    expect(LOGIC).toMatch(/normName\(b\.baustelle\) === normName\(p\.baustelle\)/);
    expect(LOGIC, "ni les déjà stornées ni les échouées").toMatch(/!b\.storniert && !b\.fehlgeschlagen/);
  });

  it("④ LES PLUS RÉCENTES D'ABORD — mesuré en production, l'inverse ment", () => {
    // Trier du plus ancien au plus récent a marqué un transfert du TEST 42
    // (09:04, 4 pièces) en lui collant le motif tapé pour du matériel sorti
    // à 10:38. `!storniert && !fehlgeschlagen` ne veut pas dire « dehors » :
    // les retours sont des écritures compensatoires séparées, donc TOUTE
    // Ausgabe jamais faite passe ce filtre. Les récentes sont celles qui ont
    // réellement déposé ce qui est dehors maintenant.
    expect(LOGIC, "ordre décroissant : y avant x")
      .toMatch(/\.sort\(\(x, y\) => String\(y\.ts \|\| ""\)\.localeCompare\(String\(x\.ts \|\| ""\)\)\)/);
    expect(LOGIC, "l'ordre croissant est interdit ici")
      .not.toMatch(/String\(x\.ts \|\| ""\)\.localeCompare\(String\(y\.ts \|\| ""\)\)/);
  });

  it("⑤ on s'arrête dès que ce qui est dehors est couvert", () => {
    // Sans ce frein, la boucle remonterait dans l'histoire du chantier.
    expect(HANDLER).toMatch(/if \(rest <= 0\) break;/);
    expect(HANDLER).toMatch(/rest -= Number\(/);
  });

  it("⑥ le motif reste obligatoire, comme avant", () => {
    expect(HANDLER).toMatch(/pflicht: true/);
    expect(REPO).toMatch(/if \(!clean\(grund\)\) throw new Error\("Der Grund des Stornos ist Pflicht"\)/);
  });
});

describe("n°147 · ce que l'action métier garantit, et qui devient enfin atteignable", () => {
  const FN = (() => {
    const d = REPO.indexOf("async ausgabeStornieren(");
    const suite = REPO.indexOf("\n  async ", d + 10);
    return REPO.slice(d, suite > 0 ? suite : d + 4000);
  })();

  it("⑤ l'écriture d'origine est MARQUÉE — avec son motif, son auteur, son heure", () => {
    expect(FN).toMatch(/storniert: true, storniertGrund: clean\(grund\)/);
    expect(FN).toMatch(/storniertVon: clean\(wer\) \|\| null, storniertTs: ts/);
  });

  it("⑥ le retour SAIT ce qu'il annule", () => {
    expect(FN).toMatch(/quelle: "storno", stornoVon: id/);
  });

  it("⑦ l'audit et le Verlauf nomment l'acte", () => {
    expect(FN).toMatch(/aktion: "ausgabe_storniert", zielId: id/);
    expect(FN).toMatch(/logEreignis\(\{ domaene: "material", aktion: "ausgabe_storniert"/);
  });

  it("⑧ deux clics ne font pas deux retours", () => {
    expect(FN).toMatch(/if \(alt\.storniert\) return alt; \/\/ idempotent/);
  });

  it("⑨ et l'écran peut l'afficher : le chip existe déjà", () => {
    // 06.09.2026 (Proprietaire : « storniert ne se voit pas bien ») — le jeton a quitte la colonne
    // Dokumentation pour la colonne AKTION et porte son nom (`mv-storno` rouge plein, `mv-fehl`
    // ambre) ; le chip existe toujours — RESSERRE ici, jamais desarme.
    expect(VERF).toMatch(/\{b\.storniert && <span className="wchip red mv-storno"/);
    expect(VERF).toMatch(/\{b\.quelle === "storno" && <span className="wchip amber"/);
  });
});

describe("n°147 · LA FAMILLE — aucune fonction locale ne peut masquer une action métier", () => {
  /** Les actions publiques du repository matériel. */
  const ACTIONS = [...new Set(
    [...REPO.matchAll(/^\s{2}async (\w+)\(/gm)].map((m) => m[1]),
  )];

  function fichiersJsx(dir) {
    return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
      const f = path.join(dir, e.name);
      if (e.isDirectory()) return /__tests__/.test(e.name) ? [] : fichiersJsx(f);
      return e.name.endsWith(".jsx") ? [f] : [];
    });
  }

  it("⑩ l'instrument connaît bien les actions du repository", () => {
    expect(ACTIONS.length, "actions trouvées").toBeGreaterThan(8);
    expect(ACTIONS).toContain("ausgabeStornieren");
  });

  it("⑪ un handler qui PORTE le nom d'une action DOIT l'appeler", () => {
    // C'est l'ombrage du nom qui a caché le n°147 pendant des mois : le site
    // d'appel se lisait juste. Désormais, porter le nom oblige à appeler.
    const fautifs = [];
    for (const file of fichiersJsx(SRC)) {
      const src = fs.readFileSync(file, "utf8");
      for (const act of ACTIONS) {
        const d = src.indexOf(`const ${act} = async`);
        if (d < 0) continue;
        const suite = src.indexOf("\n  const ", d + 10);
        const corps = src.slice(d, suite > 0 ? suite : d + 4000);
        if (!new RegExp(`\\.${act}\\(`).test(corps))
          fautifs.push(`${path.relative(SRC, file).replace(/\\/g, "/")} · ${act}`);
      }
    }
    expect(fautifs,
      "une fonction locale homonyme qui n'appelle pas son action métier "
      + "réécrit la règle à la main — et en perd les garanties")
      .toEqual([]);
  });
});
