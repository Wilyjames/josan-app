// ============================================================
//  LAUF 4 · LOT D2 · « FEHLENDE ANMAHNEN » : UN ÉCRAN DEMANDE
//  CONFIRMATION, L'AUTRE PAS — POUR LE MÊME GESTE
//
//  CE QUE CE BANC N'EST PAS. Il ne pose PAS l'idempotence que le point ③ du
//  constat Sakra réclamait, et il ne la remplace pas. Les deux ne se
//  confondent pas, et la différence est la raison même de ce banc :
//
//    · L'IDEMPOTENCE dirait « ce message a déjà été envoyé, je ne l'envoie
//      pas une seconde fois ». Mesurée en ⑤.d du banc
//      `d2-sakra-anschreiben-ohne-pforte`, elle AVALERAIT la relance de
//      demain sur un LN toujours manquant : une régression, parce que
//      `anmahnen` existe pour être réutilisé tant que le LN manque. D2 ne la
//      pose pas, et la forme d'une identité bornée à une période reste une
//      décision de Wilfrid (le métier doit nommer sa période).
//    · LA CONFIRMATION dit « tu vas écrire à N personnes, est-ce bien ce que
//      tu veux ? ». Elle n'interdit RIEN : un second clic confirmé envoie
//      encore, et c'est voulu. La clause ⑤.c le joue explicitement.
//
//  LE DÉFAUT, LUI, EST UNE ASYMÉTRIE INTERNE AVEC UN PRÉCÉDENT ÉCRIT —
//  le critère de la maison, pas un goût :
//    ① `App.jsx` (vue classique) demande confirmation avant de relancer :
//       `frage({ titel: tt("Fehlende LN anmahnen?"), … })`, et son
//       commentaire d'ÉCRITURE ⑥ dit pourquoi un geste d'ENVOI se protège.
//    ② `useLnManagement.anmahnen` (`ln/hooks.js`) envoie EXACTEMENT les mêmes
//       lettres — même phrase « Erinnerung(en) gehen per App-Mitteilung an
//       Sakra bzw. Team. » — et ne demande RIEN.
//    ③ Le hook importe déjà la boîte de la maison (`lib/frage.js`, l.16) et
//       s'en sert cinq fois ailleurs. Le remède est donc celui de la maison,
//       pas une invention de D2.
//    ④ Et son bouton l'appelle sans rien autour
//       (`LnManagementView.jsx:1155`).
//
//  LA CONTRAINTE DE LA POSE : DÉCALAGE NUL. `ln/hooks.js` est cité à 44
//  lignes différentes par le drehbuch et les registres du LAUF 4 — dont
//  `:786`, qui EST `anmahnen`, et `:814` juste dessous. Une insertion ferait
//  glisser tout ce qui est sous elle. La confirmation entre donc sur la LIGNE
//  EXISTANTE, tenue d'un seul tenant — même forme que `monatSperreAusKasten`
//  a dû prendre dans `managementRepository.js` pour la même raison.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync } from "node:fs";

// Le banc de la campagne tourne aussi sous Windows.
const lireSource = (rel) =>
  readFileSync(new URL(rel, import.meta.url), "utf8").replace(/\r\n/g, "\n");

const HOOKS = lireSource("../../modules/ln/hooks.js");
const HOOKS_L = HOOKS.split("\n");
const APP = lireSource("../../legacy/App.jsx");
const VUE = lireSource("../../modules/ln/components/LnManagementView.jsx");

/** Le corps d'`anmahnen` du hook, borné par le code et non par un numéro
 *  écrit à la main : on cherche sa déclaration, puis la suivante. */
const corpsAnmahnen = () => {
  const i = HOOKS_L.findIndex((l) => l.includes("const anmahnen = async ()"));
  expect(i, "`anmahnen` existe dans le hook").toBeGreaterThan(-1);
  const j = HOOKS_L.findIndex((l, k) => k > i && /^ {4}const \w+ = (async )?\(/.test(l));
  return HOOKS_L.slice(i, j > i ? j : i + 30).join("\n");
};

describe("① les deux écrans portent le MÊME geste", () => {
  it("les deux annoncent la même chose aux mêmes gens", () => {
    const CLE = "Erinnerung(en) gehen per App-Mitteilung an Sakra bzw. Team.";
    expect(APP, "la vue classique l'annonce").toContain(CLE);
    // et le hook envoie bien des relances « LN fehlt » aux Sakra ou à l'équipe
    expect(HOOKS).toContain("const anmahnen = async ()");
    expect(HOOKS).toContain("Erinnerung(en) gesendet");
  });

  it("la vue classique DEMANDE avant d'envoyer", () => {
    expect(APP).toContain('titel:tt("Fehlende LN anmahnen?")');
    expect(APP).toContain('okLabel:tt("Anmahnen")');
  });
});

describe("② et le remède est déjà celui de la maison, dans ce fichier", () => {
  it("le hook importe la boîte et s'en sert ailleurs", () => {
    expect(HOOKS).toContain('import { frage } from "../../lib/frage.js";');
    const usages = [...HOOKS.matchAll(/await frage\(\{/g)].length;
    expect(usages, "la boîte est l'idiome du fichier, pas un apport").toBeGreaterThanOrEqual(5);
  });

  it("et le bouton de l'écran appelle le geste sans rien autour", () => {
    expect(VUE).toContain("onClick={() => mgmt.anmahnen()}");
  });
});

describe("③ les quatre phrases existent déjà dans les cinq langues", () => {
  it("aucune entrée de dictionnaire n'est ajoutée par cette pose", () => {
    const DICT = lireSource("../../i18n.auto.js");
    for (const k of ["Fehlende LN anmahnen?",
      "Erinnerung(en) gehen per App-Mitteilung an Sakra bzw. Team.",
      "Anmahnen", "Nichts anzumahnen"]) {
      const n = DICT.split(`"${k}"`).length - 1;
      expect(n, `« ${k} » dans les cinq langues`).toBe(5);
    }
  });
});

describe("④ LA POSE : la confirmation est là, et rien n'a glissé", () => {
  it("`anmahnen` du hook demande maintenant confirmation", () => {
    const corps = corpsAnmahnen();
    expect(corps).toContain('tt("Fehlende LN anmahnen?")');
    expect(corps).toContain('okLabel: tt("Anmahnen")');
  });

  it("elle est posée AVANT toute écriture, et seulement s'il y a de quoi", () => {
    const corps = corpsAnmahnen();
    const iFrage = corps.indexOf("Fehlende LN anmahnen?");
    const iEcriture = corps.indexOf("setM([");
    expect(iFrage, "la question vient avant l'écriture").toBeLessThan(iEcriture);
    // et elle ne dérange personne quand il n'y a rien à relancer
    expect(corps).toMatch(/offen\.length &&/);
  });

  it("DÉCALAGE NUL : `anmahnen` est restée à sa ligne, et le fichier à son compte", () => {
    const no = HOOKS_L.findIndex((l) => l.includes("const anmahnen = async ()")) + 1;
    expect(no, "ln/hooks.js:786, comme le drehbuch le cite").toBe(786);
    expect(HOOKS_L.length - 1, "1229 lignes avant comme après").toBe(1229);
  });

  it("et les 44 lignes citées du fichier existent toujours", () => {
    // On ne vérifie pas ici CE QUE chaque ligne dit (c'est le travail des
    // contrôles de K4) mais qu'aucune citation ne tombe hors du fichier.
    const dir = new URL("../../../docs/AUTOPILOT/VT2609/LAUF-4/drehbuch/", import.meta.url);
    const nums = new Set();
    for (const f of readdirSync(dir).filter((x) => /\.v3\.json$/.test(x))) {
      const t = readFileSync(new URL(f, dir), "utf8");
      for (const m of t.matchAll(/src\/modules\/ln\/hooks\.js:(\d+)/g)) nums.add(Number(m[1]));
    }
    expect(nums.size, "le drehbuch cite bien ce fichier").toBeGreaterThan(5);
    for (const n of nums) expect(n, `citation ${n} hors fichier`).toBeLessThanOrEqual(HOOKS_L.length);
  });
});

describe("④bis le prix de la boîte, mesuré et non supposé", () => {
  // `lib/frage.js` est explicite : « Sans hôte monté, la promesse ATTEND :
  // on ne devine JAMAIS un oui à la place de quelqu'un. » Un geste qui
  // l'attend ne peut donc pas être joué par un banc sans que quelqu'un
  // réponde. C'est vrai de TOUS les gestes du hook qui l'emploient déjà
  // (`tankbelegDateiLoeschen` et les quatre autres), et c'est maintenant vrai
  // d'`anmahnen`. La question n'est donc pas « est-ce gênant ? » mais
  // « la campagne joue-t-elle un de ces gestes ? ». Mesuré : non.
  it("le drehbuch ne joue aucun geste de ce hook qui attende la boîte", () => {
    const dir = new URL("../../../docs/AUTOPILOT/VT2609/LAUF-4/drehbuch/", import.meta.url);
    const tors = new Set();
    for (const f of readdirSync(dir).filter((x) => /\.v3\.json$/.test(x))) {
      const d = JSON.parse(readFileSync(new URL(f, dir), "utf8"));
      for (const g of d.gesten || []) if (g.tor) tors.add(g.tor);
    }
    expect(tors.size, "le drehbuch est bien lu").toBeGreaterThan(50);
    expect([...tors].filter((t) => /anmahnen/i.test(t)),
      "aucun geste `anmahnen` joué par la campagne").toEqual([]);
    // et le geste Sakra que la campagne JOUE n'attend pas la boîte
    expect(tors.has("ln.sakraAnschreiben"), "celui-là est joué").toBe(true);
    const i = HOOKS_L.findIndex((l) => l.includes("const sakraAnschreiben = async"));
    const j = HOOKS_L.findIndex((l, k) => k > i && /^ {4}const \w+ = (async )?\(/.test(l));
    expect(HOOKS_L.slice(i, j).join("\n"), "et il ne demande rien").not.toContain("await frage(");
  });

  it("l'avertissement pour la suite est écrit, pas sous-entendu", () => {
    const corps = corpsAnmahnen();
    expect(corps, "le pourquoi du tenu-sur-une-ligne est dans le code").toContain("DECALAGE NUL");
    expect(corps, "et la distinction avec l'idempotence aussi").toContain("PAS l'idempotence");
  });
});

// ------------------------------------------------------------
//  ⑤ JOUÉ : CE QUE LA CONFIRMATION FAIT, ET CE QU'ELLE NE FAIT PAS
// ------------------------------------------------------------
const machGeste = (reponse) => {
  const boite = []; const demandes = []; const toasts = [];
  const frageFaux = async (q) => { demandes.push(q.titel); return reponse; };
  // `anmahnen` recopié dans sa forme NEUVE : la question, puis la boucle.
  const anmahnen = async (offen) => {
    if (offen.length && !(await frageFaux({ titel: "Fehlende LN anmahnen?" }))) return 0;
    const alle = [];
    for (const e of offen) alle.push({ id: `uid-${boite.length + alle.length}`, slot: e.slot, text: "📄 LN fehlt" });
    if (alle.length) boite.push(...alle);
    toasts.push(alle.length ? `${alle.length} Erinnerung(en) gesendet` : "Nichts anzumahnen");
    return alle.length;
  };
  return { boite, demandes, toasts, anmahnen };
};

describe("⑤ joué : elle arrête le clic involontaire, elle n'interdit rien", () => {
  const offen = [{ slot: "B06|2026-11-29" }, { slot: "B07|2026-11-29" }];

  it("⑤.a refusée : aucune lettre ne part", async () => {
    const g = machGeste(false);
    expect(await g.anmahnen(offen)).toBe(0);
    expect(g.demandes, "la question a bien été posée").toEqual(["Fehlende LN anmahnen?"]);
    expect(g.boite, "rien n'est parti").toHaveLength(0);
  });

  it("⑤.b acceptée : les lettres partent comme avant", async () => {
    const g = machGeste(true);
    expect(await g.anmahnen(offen)).toBe(2);
    expect(g.boite).toHaveLength(2);
    expect(g.toasts).toContain("2 Erinnerung(en) gesendet");
  });

  it("⑤.c CE N'EST PAS L'IDEMPOTENCE : un second envoi confirmé part encore", async () => {
    const g = machGeste(true);
    await g.anmahnen(offen);
    await g.anmahnen(offen);
    // DEUX relances, et c'est VOULU : tant que le LN manque, le dispatcheur
    // doit pouvoir relancer. La confirmation protège du clic involontaire ;
    // elle ne décide pas à la place de l'humain qui confirme deux fois.
    expect(g.boite, "la relance reste répétable").toHaveLength(4);
    expect(g.demandes).toHaveLength(2);
  });

  it("⑤.d et quand il n'y a rien à relancer, elle ne demande rien", async () => {
    const g = machGeste(false);
    expect(await g.anmahnen([])).toBe(0);
    expect(g.demandes, "aucune boîte inutile").toHaveLength(0);
    expect(g.toasts).toContain("Nichts anzumahnen");
  });
});
