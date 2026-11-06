// ============================================================
//  LAUF 4 · GS-0 · D1 ① — UN CARACTÈRE DE MOINS, ET L'IDENTIFIANT TIRÉ AU
//  SORT N'EST PLUS RECONNU COMME TEL : `papierLnAnlegen` DOUBLE CLICK EST UN
//  FAUX ROUGE.
//
//  CE QUE LA PREUVE DIT, ET CE QU'ELLE DIT DEUX LIGNES PLUS BAS.
//  `dokumentAblage.papierLnAnlegen` (BEWEIS-BANC-2026-11-28.jsonl:341) :
//    DOUBLE CLICK  FAIL  « deux appels en vol n'égalent pas un appel :
//                          state:dokumente[3].wurzel : "dok-e858eug" → "dok-x0lg4mo" »
//    IDEMPOTENCE   PASS  « rejoué, rien ne double »
//  Le même geste, le même scan, la même porte : l'un passe, l'autre échoue. Et
//  l'écart annoncé n'est pas un doublon — c'est **deux identifiants tirés au
//  sort**, `dok-e858eug` contre `dok-x0lg4mo`.
//
//  CE QUE LE CONTRÔLE COMPARE, EXACTEMENT (`banc/pruefer.mjs`, DOUBLE CLICK) :
//      await zustandSetzen(k.vor);           // on repart d'avant le geste
//      const both = await Promise.all([rufenRoh(…), rufenRoh(…)]);
//      const ab = abweichung(k.nach, nach);  // l'état d'UN appel contre celui de DEUX
//  `k.nach` vient du geste du JOUR, `nach` d'une SECONDE exécution. Les deux
//  états portent donc deux documents différents **par construction** : la porte
//  frappe `"dok-" + uid()` (`ablage.js`, `neuesDokument`). Pour que la
//  comparaison reste juste, `kanonisch` (`banc/sandkasten.mjs`) remplace les
//  identifiants engendrés par « <id> ». C'est là que tout se joue.
//
//  LA CAUSE EST D'UN CARACTÈRE. `ID_WERT` exige au moins DOUZE caractères
//  (`(?=[^\s]{12,}$)`) et au moins un chiffre. Or `uid()` rend SEPT caractères
//  (`format.js:308`, `Math.random().toString(36).slice(2, 9)`) :
//    · `"dok-"  + uid()` = **onze** caractères → `ID_WERT` ne mord pas, l'id
//      n'est PAS remplacé par « <id> », et deux tirages se lisent comme un écart ;
//    · `"dokr-" + uid()` = **douze** → il est remplacé, et il ne gêne personne.
//  Le fichier déposé (`dokr-…`) passe donc sous le radar, et le dossier
//  (`dok-…`) n'y passe pas. Un caractère.
//  SECONDE SORTIE, moins fréquente et tout aussi réelle : `uid()` est du base-36
//  et peut ne porter AUCUN chiffre ; `ID_WERT` en exige un (`(?=.*\d)`). Un
//  `dokr-abcdefg` échapperait lui aussi à la canonisation.
//
//  LA PORTE, ELLE, EST JUSTE — ET CE BANC LA JOUE. Q-B1 ⑥ (01.10.2026) pèse
//  l'empreinte SHA-256 des octets AVANT le dépôt et rend le dossier existant,
//  nommé (`wiederholung: true`). Joué ici : deux appels EN VOL sur le même scan
//  déposent **un seul** Papier-LN, et le second le dit. L'export est sérialisé
//  (`seriellesRepository(DOKUMENTE_KEY, …)`), donc le second appel lit bien ce
//  que le premier a écrit : il n'y a PAS de course à réparer.
//
//  PROPRIÉTAIRE DU REMÈDE : M4/K12, `banc/sandkasten.mjs` — le seuil de
//  `ID_WERT`, ou (mieux, puisque c'est la vraie question) la comparaison d'un
//  contrôle qui met en regard deux EXÉCUTIONS distinctes. **Aucune ligne de
//  produit ne change ici, et surtout pas la longueur de `uid()`** : la maison
//  frappe des milliers d'identifiants avec, et les rallonger pour plaire à une
//  expression régulière de l'instrument serait exactement la faute inverse.
//  CE QUE CE BANC NE DIT PAS : combien d'autres cellules DOUBLE CLICK
//  souffrent du même seuil. Il ne joue que cette porte ; la famille se mesure
//  au rejeu. Mais toute porte qui frappe un id de moins de douze caractères est
//  exposée, et cela se vérifie sans rejouer : il suffit de compter.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";

const S = await import("../../lib/storage.js");
S.setDemo(true);
const { setVerlaufAkteur } = await import("../../lib/verlauf.js");
const { uid } = await import("../../lib/format.js");
const { dokumentAblage, DOKUMENTE_KEY } = await import("../../lib/dokument/ablage.js");
const { kanonisch } = await import("../../../scripts/v10/lauf4/banc/sandkasten.mjs");

const SANDKASTEN = "scripts/v10/lauf4/banc/sandkasten.mjs";
const ABLAGE = "src/lib/dokument/ablage.js";
const PRUEFER = "scripts/v10/lauf4/banc/pruefer.mjs";
/** Le scan du geste du 28.11, recopié de sa recette (`kontrollen.mjs`). */
const DATEI = { name: "LN_B01_KW48_scan.pdf", data: "data:application/pdf;base64,JVBERi0xLjQK" };
const GESTE = { datei: DATEI, herkunft: "per WhatsApp von der Sakra M01 erhalten",
  empfangAm: "2026-11-28T09:30:00.000Z", modell: null,
  zuordnung: { baustelle: "23.11-29.11.26|0" }, von: "Carla Ihde" };

const docs = async () => (await S.sGet(DOKUMENTE_KEY, [])) || [];

beforeEach(() => {
  for (const k of Object.keys(S.MEM)) delete S.MEM[k];
  setVerlaufAkteur({ name: "GS-0 LN-Management", drole: "lnb" });
});

describe("LAUF 4 · GS-0 · D1 ① un caractère de moins et l'identifiant n'est plus un identifiant", () => {
  it("① DEUX APPELS EN VOL, UN SEUL Papier-LN — la porte est juste, et le second le dit", async () => {
    const [a, b] = await Promise.all([
      dokumentAblage.papierLnAnlegen({ ...GESTE }),
      dokumentAblage.papierLnAnlegen({ ...GESTE }),
    ]);
    expect(a.refus).toBe(undefined);
    expect(b.refus).toBe(undefined);
    expect([a.wiederholung, b.wiederholung].filter(Boolean).length).toBe(1);  // l'un des deux
    expect((await docs()).length).toBe(1);                                    // UN dossier
    // et l'empreinte a bien été pesée (sans WebCrypto la porte le dirait)
    expect(a.ohneEmpreinte).toBe(undefined);
    expect((await docs())[0].eingang.empreinte).toBeTruthy();
  });

  it("② le rejeu SÉQUENTIEL ne double pas non plus — d'où l'IDEMPOTENCE verte de la même ligne", async () => {
    await dokumentAblage.papierLnAnlegen({ ...GESTE });
    const b = await dokumentAblage.papierLnAnlegen({ ...GESTE });
    expect(b.wiederholung).toBe(true);
    expect((await docs()).length).toBe(1);
  });

  it("③ LA CAUSE, COMPTÉE : « dok- » + uid() fait onze caractères, et le canonisateur en exige douze", () => {
    const u = uid();
    expect(u.length).toBe(7);                       // format.js:308
    expect(("dok-" + u).length).toBe(11);
    expect(("dokr-" + u).length).toBe(12);
    // le seuil, à sa ligne
    expect(readFileSync(SANDKASTEN, "utf8")).toContain("(?=[^\\s]{12,}$)");
    // et ce que le canonisateur fait de l'un et de l'autre — mesuré, pas déduit
    const onze = "dok-e858eug"; const douze = "dokr-e858eug";
    expect(onze.length).toBe(11); expect(douze.length).toBe(12);
    expect(kanonisch({ wurzel: onze })).toEqual({ wurzel: onze });     // PAS canonisé
    expect(kanonisch({ wurzel: douze })).toEqual({ wurzel: "<id>" });  // canonisé
  });

  // 05.11.2026 (banc, 18e08856d) — RÉPARÉ DANS LE JUGE : la référence n'est
  // plus `k.nach` (l'appel PRINCIPAL, un autre tirage) mais UN appel REJOUÉ
  // depuis `k.vor` sous la MÊME graine que les deux appels en vol. Deux
  // exécutions, un seul hasard : un id tiré au hasard ne rougit plus seul.
  it("④ RÉPARÉ : le contrôle compare deux exécutions SOUS LA MÊME GRAINE, et un chiffre manquant reste l'autre sortie", () => {
    const p = readFileSync(PRUEFER, "utf8");
    const i = p.indexOf('async "DOUBLE CLICK"');
    const corps = p.slice(i, i + 3200);
    expect(corps).toContain("await zustandSetzen(k.vor);");
    expect(corps).toContain("const SEED = 0x5eed2609;");
    expect((corps.match(/mitZufall\(SEED,/g) || []).length).toBe(2);   // la référence ET le double appel
    expect(corps).toContain('ref.ergebnis === "ok" ? abweichung(einmal, nach)'); // UN appel rejoué contre DEUX
    // la porte frappe son id avec uid(), et la maison le fait partout
    expect(readFileSync(ABLAGE, "utf8")).toContain('id: "dok-" + uid()');
    // seconde sortie : base-36 sans aucun chiffre, que `ID_WERT` exige
    expect(kanonisch({ wurzel: "dokr-abcdefg" })).toEqual({ wurzel: "dokr-abcdefg" });
  });
});
