// ============================================================
//  n°304 — LA GESCHÄFTSFÜHRUNG N'AVAIT PAS LE « VOLLER ZUGRIFF » QUE
//  L'ÉCRAN LUI PROMETTAIT.
//
//  LA RÈGLE VIENT DE PROPRIETAIRE, PAS DE MOI. Wortlaut 161 (21.08.2026,
//  réponse à Q6 : « corrige le 2 ») : « la phrase de l'écran devient
//  VRAIE. Sur l'écran Material-QR / MaterialVerfolgung, la
//  Geschäftsführung reçoit les mêmes pouvoirs que le Master :
//  Administrator-Werkzeuge, Storno d'une Ausgabe, suppression d'une
//  ligne de journal, Audit, interrupteurs Einzel-QR. […] LIMITE
//  INCHANGÉE : `diagnose` reste réservé à l'Administrator. »
//  Aucun SOLL de ce banc n'est lu dans le code corrigé : ils viennent
//  du Wortlaut, de `DROLE_DESC.chefin` (la phrase promise) et de
//  `DISPO_ALLOW` (la matrice d'écrans, qui n'est pas la porte jugée).
//
//  LA MESURE D'AVANT, EN PRODUCTION, chunk `index-DIK-kUDf.js`, profil
//  GESCHÄFTSFÜHRUNG → `Material-QR` :
//   · `📦 Artikel`  — `.mat-qr-settings` 0, case à cocher 0, titre
//     « Individuelle QR-Codes je Kategorie » 0 fois ;
//   · `🕓 Journal`  — 86 mouvements, et pourtant `.mat-admin-danger` 0,
//     « Administrator-Werkzeuge » 0, « Audit der administrativen
//     Aktionen » 0, `↩ Storno` 0, `🗑` 0.
//  Sous `master`, au même instant, sur le même chunk : 1 panneau,
//  6 cases, 1 boîte Administrator-Werkzeuge, 28 `↩ Storno`, 86 `🗑`,
//  Audit (98).
//
//  LA CAUSE — famille (i), une porte de trop : deux montages de
//  `MaterialVerfolgung` répondaient `drole==="master"` à une question
//  que SIX autres sites du même fichier — ceux que le Wortlaut nomme —
//  résolvaient déjà par `master || chefin`.
//
//  TROIS ÉTAGES :
//   UNIT   — la règle par la surface exportée de `lib/roles.js`.
//   SOURCE — le dépôt n'a NI jsdom NI testing-library : les cinq
//            pouvoirs ne se rendent pas au banc. Le branchement est
//            donc prouvé sur la source, comme n°297, n°301, n°302 et
//            n°303 — et le banc EXIGE qu'aucun site ne recopie le
//            littéral, sinon la divergence renaît.
//   KETTE  — les VRAIS modules voisins, dans les DEUX sens :
//            · AMONT `lib/roles.js` (DISPO_ALLOW + dispoName) → la
//              décision d'écran, puis le nom que l'écran tend au
//              magasin ;
//            · AVAL  `modules/material/repository.js` (le VRAI magasin,
//              seul le KV est simulé) → `modules/material/logic.js`
//              (les VRAIS lecteurs : `echtzeitUebersicht`,
//              `artikelStand`, `etikettenAnzahl`) : l'acte de la GF
//              porte SON nom au journal ET change ce que les écrans
//              lisent ensuite.
// ============================================================
import { readFileSync } from "node:fs";
import { beforeEach, describe, expect, it } from "vitest";
import { MEM, setDemo } from "../storage.js";
import { materialRepository, MATERIAL_KEY } from "../../modules/material/repository.js";
import {
  artikelStand, echtzeitUebersicht, etikettenAnzahl,
} from "../../modules/material/logic.js";
import { notificationsRepository, _resetDemo as resetNotifications } from "../../modules/notifications/repository.js";
import { DISPO_ALLOW, DROLE_DESC, dispoName, istAdmin } from "../roles.js";
import { quelle } from "../../__tests__/_quelle.js";   // T36 : App.jsx + écrans sortis (Stammdaten…)

const APP = quelle();
const VERFOLGUNG = readFileSync(
  new URL("../../modules/material/components/MaterialVerfolgung.jsx", import.meta.url), "utf8");

/** Compte les occurrences d'un littéral, sans le laisser passer pour une
 *  expression régulière (les gardes portent des `"` et des `|`). */
const zaehl = (quelle, stueck) => quelle.split(stueck).length - 1;

/** LES CINQ POUVOIRS QUE LE WORTLAUT 161 NOMME, dans son ordre, avec la
 *  marque par laquelle on les reconnaît dans le composant. */
const POUVOIRS = [
  ["Administrator-Werkzeuge", "Administrator-Werkzeuge"],
  ["Storno d'une Ausgabe", "ausgabeStornieren"],
  ["suppression d'une ligne de journal", "journalLoeschen"],
  ["Audit", "Audit der administrativen Aktionen"],
  ["interrupteurs Einzel-QR", "mat-qr-settings"],
];

/** LES SEPT SITES du Wortlaut 161 qui posent la question « niveau
 *  Administrator ? » par l'autorité `istAdmin(drole)` (K1E-06, Bauliste B-09,
 *  `K1-ENTSCHEIDE-2026-10-31.md` sur `docs/inhaber-entscheide`). Un site est
 *  repéré par son fichier, le composant qui l'entoure et une ANCRE : un
 *  littéral de la même ligne qui ne dépend pas de la vérification elle-même,
 *  pour que le site reste trouvable quand la vérification disparaît. Pas de
 *  numéro de ligne : App.jsx bouge, l'ancre non. */
const SIEBEN_ORTE = [
  { datei: "src/legacy/App.jsx", komponente: "Dispo", anker: "{onViewAsMa&&" },
  { datei: "src/legacy/App.jsx", komponente: "Dispo", anker: 'data-anker="woerterbuch.tor"' },
  { datei: "src/legacy/App.jsx", komponente: "MatVerfolgungStandalone", anker: "onOpenConsumed={onMatDeepConsumed} admin=" },
  { datei: "src/legacy/App.jsx", komponente: "MaterialView", anker: "onOpenConsumed={onMatDeepConsumed} admin=" },
  { datei: "src/legacy/App.jsx", komponente: "KontoView", anker: "const isAdmin=" },
  { datei: "src/legacy/App.jsx", komponente: "ShowroomView", anker: "const isAdmin=" },
  { datei: "src/modules/stammdaten/StammdatenSchirm.jsx", komponente: "Stammdaten", anker: "const isAdmin=" },   // T36 : l'écran a quitté App.jsx
];
const QUELLEN = { "src/legacy/App.jsx": APP, "src/modules/stammdaten/StammdatenSchirm.jsx": readFileSync(new URL("../../modules/stammdaten/StammdatenSchirm.jsx", import.meta.url), "utf8") };   // T36
const ortName = (o) => `${o.datei} · ${o.komponente} · ${o.anker}`;

/** Ce que le site dit aujourd'hui : « istAdmin(drole) ✓ » s'il porte la
 *  vérification, sinon la raison, en clair. Le composant va de sa ligne
 *  `function X(` jusqu'à la prochaine fonction de premier niveau. */
function ortBefund({ datei, komponente, anker }) {
  const zeilen = QUELLEN[datei].split(/\r?\n/);
  const start = zeilen.findIndex((l) => l.startsWith(`function ${komponente}(`) || l.startsWith(`export function ${komponente}(`));   // T36 : un écran sorti s'exporte
  if (start < 0) return `composant ${komponente} introuvable`;
  let ende = zeilen.findIndex((l, i) => i > start && /^(export )?(async )?function /.test(l));
  if (ende < 0) ende = zeilen.length;
  const treffer = zeilen.slice(start, ende).filter((l) => l.includes(anker));
  if (treffer.length === 0) return "ancre introuvable — le site a disparu";
  if (treffer.length > 1) return `ancre ambiguë (${treffer.length} lignes)`;
  return treffer[0].includes("istAdmin(drole)") ? "istAdmin(drole) ✓" : "a perdu sa vérification istAdmin(drole)";
}

// ==================================================
//  UNIT — la règle, par la surface exportée
// ==================================================
describe("n304 · UNIT — istAdmin dit le niveau Administrator, et rien d'autre", () => {
  it("① le Master l'a", () => {
    expect(istAdmin("master")).toBe(true);
  });

  it("② la Geschäftsführung l'a — c'est la phrase de son écran qui devient vraie", () => {
    // Le SOLL ne vient pas de la porte jugée : il vient de la phrase que
    // l'application promet elle-même à ce profil.
    expect(DROLE_DESC.chefin).toBe("voller Zugriff (wie Master)");
    expect(istAdmin("chefin")).toBe(true);
  });

  it("③ « wie Master » veut dire IDENTIQUE — les deux réponses ne divergent jamais", () => {
    expect(istAdmin("chefin")).toBe(istAdmin("master"));
  });

  it("④ AUCUN autre profil Dispo ne l'a — la liste vient de la matrice, pas de la porte", () => {
    const autres = Object.keys(DISPO_ALLOW).filter((d) => d !== "master" && d !== "chefin");
    expect(autres.length).toBeGreaterThanOrEqual(10);
    for (const d of autres) expect([d, istAdmin(d)]).toEqual([d, false]);
  });

  it("⑤ le vide, l'inconnu et la casse ne l'ouvrent pas", () => {
    for (const v of [undefined, null, "", " ", "MASTER", "Chefin", "admin", "ma", 0, 1, true, {}])
      expect(istAdmin(v)).toBe(false);
  });
});

// ==================================================
//  SOURCE — là où le défaut vivait, et là où la divergence renaîtrait
// ==================================================
describe("n304 · SOURCE — une seule autorité, sept sites, une exception nommée", () => {
  it("⑥ les DEUX montages de MaterialVerfolgung passent la décision de l'autorité", () => {
    expect(zaehl(APP, "admin={istAdmin(drole)}")).toBe(2);
    expect(zaehl(APP, "<MaterialVerfolgung ")).toBe(2);
  });

  it("⑦ la porte d'avant n'existe plus nulle part", () => {
    expect(zaehl(APP, 'admin={drole==="master"}')).toBe(0);
  });

  it("⑧ plus AUCUN site ne recopie le littéral — c'était la cause de la dérive", () => {
    expect(zaehl(APP, 'drole==="master"||drole==="chefin"')).toBe(0);
    // Train r363.3 : le compte des sites passe de 8 à 7, et c'est DÉCIDÉ — deux
    // branches tranchées retirent chacune un site, les deux merges restent :
    //  · merge 22050c0f1 (fix/w1a-datenschutz) : le site de l'export disparaît.
    //  · merge 252909b8c (fix/k3-plan-woche) : App.jsx l.5715 lit désormais
    //    `darfSchreiben("plan",…)` — une porte PLUS fine, pas une porte en moins.
    // La garantie du Wortlaut 161 ne tient pas au NOMBRE de sites : elle tient au
    // littéral à 0 (ligne au-dessus, INCHANGÉE), à l'autorité importée de
    // lib/roles.js (⑨) et à la limite `diagnose` (⑩) — aucun des trois ne bouge.
    // K1E-06 (B-09) : le banc tient la LISTE des sept sites, pas seulement leur
    // nombre — si un site perd sa vérification, le rouge NOMME le site.
    expect(SIEBEN_ORTE.length).toBe(7);
    expect(new Set(SIEBEN_ORTE.map(ortName)).size).toBe(7);
    for (const ort of SIEBEN_ORTE) {
      const befund = ortBefund(ort);
      expect([ortName(ort), befund], `n304 ⑧ : ${ortName(ort)} — ${befund}`)
        .toEqual([ortName(ort), "istAdmin(drole) ✓"]);
    }
    // Le compte d'avant, INCHANGÉ, après la liste : la liste nomme le site, le
    // compte reste la borne basse.
    expect(zaehl(APP, "istAdmin(drole)")).toBeGreaterThanOrEqual(7);
  });

  it("⑨ l'autorité est importée de lib/roles.js, pas redéfinie sur place", () => {
    const ligne = APP.split(/\r?\n/).find((l) => /from "\.\.\/lib\/roles\.js"/.test(l));
    expect(ligne).toBeTruthy();
    expect(ligne).toContain("istAdmin");
    expect(APP).not.toContain("function istAdmin");
  });

  // 27.10.2026 · Inhaber (via coordination) : « QM: auch System-Health/Diagnose
  // lesend geben (alle Menüs) ». La porte du master reste mot pour mot ; une
  // SECONDE branche, à côté, ouvre la vue EN LECTURE (nurLesen, gestes grisés)
  // au profil qui porte `ansicht.diagnose` — jamais par istAdmin.
  it("⑩ LIMITE INCHANGÉE — diagnose garde sa propre porte et n'appelle jamais istAdmin", () => {
    expect(zaehl(APP, 'view==="diagnose"&&drole==="master"')).toBe(1);
    expect(zaehl(APP, 'view==="diagnose"&&istAdmin')).toBe(0);
    // Et la matrice le dit aussi : la GF n'atteint même pas l'écran.
    expect(DISPO_ALLOW.chefin).not.toContain("diagnose");
    expect(DISPO_ALLOW.master).toContain("diagnose");
  });

  it("⑪ les CINQ pouvoirs du Wortlaut pendent tous au MÊME drapeau `admin`", () => {
    for (const [nom, marke] of POUVOIRS) {
      expect([nom, VERFOLGUNG.includes(marke)]).toEqual([nom, true]);
    }
    // Chacun est gardé par `admin &&` — un seul drapeau, cinq pouvoirs.
    // 04.09 (liste B) : trois de ces pouvoirs (Storno, Storno historique, 🗑 du journal) s ouvrent aussi a
    // MATERIAL_SCHREIBT par la prop darfStorno — le drapeau reste `admin`, elargi d un OU.
    expect(zaehl(VERFOLGUNG, "{admin &&") + zaehl(VERFOLGUNG, "{(admin || darfStorno) &&")).toBeGreaterThanOrEqual(4);
    expect(VERFOLGUNG).toContain('admin = false');
  });
});

// ==================================================
//  KETTE — les vrais voisins, dans les deux sens
// ==================================================
describe("n304 · KETTE — de la matrice des rôles au journal du magasin", () => {
  const A = "a-kegel";
  const ART = { id: A, name: "P-TEST40-Kegel", bestand: 10, mindest: 2,
    standort: "Lager", kategorie: "absperrung" };
  const BAU = "T12-C";
  /** L'accès Dispo de la Geschäftsführung, avec le nom que l'annuaire porte. */
  const GF_MAIL = "gf@josan.local";
  const GF_NAME = "P-N304 Geschäftsführung";
  const DISPO_PROFILE = { [GF_MAIL]: { name: GF_NAME } };

  beforeEach(() => {
    for (const k of Object.keys(MEM)) delete MEM[k];
    setDemo(true);
    resetNotifications();
    MEM[MATERIAL_KEY] = { inventar: [{ ...ART }], bewegungen: [], rueckgaben: [],
      vorschlagEntscheidungen: {}, qrEinzelKategorien: {}, audit: [] };
  });

  // ---------- AMONT : roles.js → l'écran ----------
  it("⑫ AMONT — la GF atteint l'écran ET reçoit les outils ; sinon la phrase mentait", () => {
    expect(DISPO_ALLOW.chefin).toContain("matverfolgung");
    expect(istAdmin("chefin")).toBe(true);
  });

  it("⑬ AMONT — voir l'écran ne donne PAS les outils : trois profils le prouvent", () => {
    for (const d of ["teamleiter", "einsatzleiter", "material"]) {
      expect([d, DISPO_ALLOW[d].includes("matverfolgung")]).toEqual([d, true]);
      expect([d, istAdmin(d)]).toEqual([d, false]);
    }
  });

  it("⑭ AMONT — le nom que l'écran tend au magasin est celui de la GF, pas son rôle", () => {
    expect(dispoName(GF_MAIL, DISPO_PROFILE, null)).toBe(GF_NAME);
  });

  // ---------- AVAL : material/repository → material/logic ----------
  it("⑮ AVAL — le Storno de la GF ramène la menge au Lager, et les VRAIS lecteurs le voient", async () => {
    const aus = await materialRepository.bewegungBuchen({ artikelId: A, typ: "ausgabe",
      baustelle: BAU, menge: 4, wer: "Lager", empfaenger: "P-N304-MA" });
    const wer = dispoName(GF_MAIL, DISPO_PROFILE, null);

    const avant = echtzeitUebersicht({ inventar: [ART],
      bewegungen: MEM[MATERIAL_KEY].bewegungen, weeks: [], rueckgaben: [] });
    expect(avant.filter((z) => z.baustelle === BAU)
      .reduce((s, z) => s + (+z.menge || 0), 0)).toBe(4);
    expect(artikelStand(ART, MEM[MATERIAL_KEY].bewegungen).imLager).toBe(6);

    await materialRepository.ausgabeStornieren(aus.id, wer, "P-N304 Fehlbuchung", { rolle: "chefin" });

    // Le VRAI consommateur de l'écran — celui dont j'ai lu le tableau en
    // production — ne montre plus rien dehors, et le stock est rendu.
    const apres = echtzeitUebersicht({ inventar: [ART],
      bewegungen: MEM[MATERIAL_KEY].bewegungen, weeks: [], rueckgaben: [] });
    expect(apres.filter((z) => z.baustelle === BAU && /Baustelle|Mitarbeiter/i.test(z.status || ""))
      .reduce((s, z) => s + (+z.menge || 0), 0)).toBe(0);
    expect(artikelStand(ART, MEM[MATERIAL_KEY].bewegungen).imLager).toBe(10);
  });

  it("⑯ AVAL — l'acte est SIGNÉ du nom de la GF au journal et à l'audit", async () => {
    const aus = await materialRepository.bewegungBuchen({ artikelId: A, typ: "ausgabe",
      baustelle: BAU, menge: 4, wer: "Lager", empfaenger: "P-N304-MA" });
    const wer = dispoName(GF_MAIL, DISPO_PROFILE, null);
    await materialRepository.ausgabeStornieren(aus.id, wer, "P-N304 Fehlbuchung", { rolle: "chefin" });

    const S = MEM[MATERIAL_KEY];
    const spur = S.audit.find((a) => a.aktion === "ausgabe_storniert");
    expect(spur).toBeTruthy();
    expect(spur.wer).toBe(GF_NAME);
    expect(spur.grund).toBe("P-N304 Fehlbuchung");
    // La Buchung d'origine reste — un statut ne disparaît pas — et elle
    // nomme celle qui l'a stornée.
    const alt = S.bewegungen.find((b) => b.id === aus.id);
    expect(alt.storniert).toBe(true);
    expect(alt.storniertVon).toBe(GF_NAME);
  });

  it("⑰ AVAL — la suppression d'une ligne de journal porte aussi SON nom", async () => {
    const aus = await materialRepository.bewegungBuchen({ artikelId: A, typ: "ausgabe",
      baustelle: BAU, menge: 1, wer: "Lager", empfaenger: "P-N304-MA" });
    const wer = dispoName(GF_MAIL, DISPO_PROFILE, null);
    await materialRepository.bewegungLoeschen(aus.id, wer, "P-N304 Doppelerfassung");

    const S = MEM[MATERIAL_KEY];
    expect(S.bewegungen.find((b) => b.id === aus.id)).toBeUndefined();
    const spur = S.audit.find((a) => a.aktion === "bewegung_geloescht");
    expect(spur.wer).toBe(GF_NAME);
    expect(spur.grund).toBe("P-N304 Doppelerfassung");
  });

  it("⑱ AVAL — l'interrupteur Einzel-QR de la GF change ce que le VRAI compteur d'étiquettes rend", async () => {
    const wer = dispoName(GF_MAIL, DISPO_PROFILE, null);
    const artikel = { ...ART, bestand: 6 };

    // Avant : une étiquette pour l'article entier.
    expect(etikettenAnzahl([artikel], {})).toBe(1);

    const reglages = await materialRepository.qrEinzelKategorieSetzen("absperrung", true, wer);
    expect(reglages.absperrung).toBe(true);

    // Après : le VRAI consommateur lit le réglage que la GF vient d'écrire —
    // un QR par pièce physique, exactement ce que le panneau promet.
    expect(etikettenAnzahl([artikel], MEM[MATERIAL_KEY].qrEinzelKategorien)).toBe(6);

    const spur = MEM[MATERIAL_KEY].audit.find((a) => a.aktion === "qr_einzel_kategorie");
    expect(spur.wer).toBe(GF_NAME);
    expect(spur.kategorie).toBe("absperrung");
  });

  it("⑲ AVAL — le Storno reste idempotent : le rejouer ne rend pas la menge deux fois", async () => {
    const aus = await materialRepository.bewegungBuchen({ artikelId: A, typ: "ausgabe",
      baustelle: BAU, menge: 4, wer: "Lager", empfaenger: "P-N304-MA" });
    const wer = dispoName(GF_MAIL, DISPO_PROFILE, null);
    await materialRepository.ausgabeStornieren(aus.id, wer, "P-N304 Fehlbuchung", { rolle: "chefin" });
    await materialRepository.ausgabeStornieren(aus.id, wer, "P-N304 Fehlbuchung", { rolle: "chefin" });

    expect(artikelStand(ART, MEM[MATERIAL_KEY].bewegungen).imLager).toBe(10);
    expect(MEM[MATERIAL_KEY].audit.filter((a) => a.aktion === "ausgabe_storniert").length).toBe(1);
  });

  it("⑳ AVAL — le motif reste obligatoire, même pour la GF (n°248 : un refus dit pourquoi)", async () => {
    const aus = await materialRepository.bewegungBuchen({ artikelId: A, typ: "ausgabe",
      baustelle: BAU, menge: 4, wer: "Lager", empfaenger: "P-N304-MA" });
    const wer = dispoName(GF_MAIL, DISPO_PROFILE, null);
    await expect(materialRepository.ausgabeStornieren(aus.id, wer, "  ", { rolle: "chefin" }))
      .rejects.toThrow(/Grund/i);
    expect(artikelStand(ART, MEM[MATERIAL_KEY].bewegungen).imLager).toBe(6);
  });
});

// Le compteur de notifications n'est pas l'objet du banc, mais le laisser
// vivant entre deux fichiers fausserait le voisin : on s'assure qu'il existe.
describe("n304 · garde-fou de banc", () => {
  it("㉑ le magasin de notifications répond — sinon le KETTE mesurerait un mort", () => {
    expect(typeof notificationsRepository.sende).toBe("function");
  });
});
