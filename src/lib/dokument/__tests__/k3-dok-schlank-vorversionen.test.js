// ============================================================
//  K3-DOKUMENT-VERSIONEN · DOK-SCHLANK A et B (#43 6533023223, Ergänzung
//  6533064417) — CE QUI PEUT QUITTER LA CLÉ CHAUDE, ET CE QUI N'Y ENTRE PLUS.
//
//  MESURÉ EN PRODUCTION (Deploy, lecture seule, 30.10.2026 20:15Z) :
//  `state:dokumente` porte 1055 fiches et 8,4 Mo pour 171 CHAÎNES. 880 fiches
//  (87 %, 7,3 Mo) sont des versions dépassées, jusqu'à 71 par chaîne — dont
//  674 nées dans la seule semaine du 26.10 par le défaut du planFolger.
//
//  CE BANC PÈSE LA RÈGLE DU DÉPART (DOK-SCHLANK A, versionenArchiv.js) : la
//  version qui fait foi ne part jamais, une version signée ou sortie est TENUE
//  avec son motif NOMMÉ, une version dépassée nue part ; et la chaîne se
//  recompose sans doublon, la clé ayant le dernier mot.
//  ROUGE SUR LA BASE `6d694684f` : le module n'existe pas, le fichier ne se
//  charge pas (« no tests »). C'est un rouge faible, et je le dis : la preuve
//  qui PORTE, pour cette règle, est le banc pglite
//  (src/__tests__/w4/k3-dokumente-vorversionen-pglite.test.js), qui pèse ce
//  verdict contre celui du SERVEUR fiche par fiche, et les mutations.
//  DOK-SCHLANK B est dans son propre banc — k3-dok-schlank-gleicher-inhalt —
//  qui ne dépend d'AUCUN module neuf, et se charge donc sur la base, où il
//  tombe sur une ASSERTION et non sur un import.
//
//  L'INTERRUPTEUR EST ÉTEINT, et ce banc le vérifie pour ce qu'il commande
//  ENCORE : l'ÉCRITURE. La LECTURE ne le regarde plus (R3, #36).
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";

const zaehler = { geschrieben: 0 };
// R3 (#36, mutation N3 de K3-PRÜFER-XY) — ⑦ doit pouvoir jouer une archive
// NON VIDE : sans elle, une garde d'interrupteur remise sur le chemin de
// lecture (de n'importe quelle écriture) passait inaperçue. `ablage.kette`
// atteint l'archive par cette porte-là, et c'est la seule raison du mock.
const RPC = vi.hoisted(() => ({ kette: [], rufe: 0 }));
vi.mock("../../../supabase.js", () => ({
  supabase: { rpc: async (name) => {
    if (name !== "dokumente_versionen_lesen") return { data: null, error: new Error("unerwartet") };
    RPC.rufe += 1;
    return { data: { da: true, kette: RPC.kette }, error: null };
  } },
  IST_STAGING: false, UMGEBUNG: "test", sitzungOertlichSchliessen: () => {},
}));
vi.mock("../../storage.js", async (orig) => {
  const echt = await orig();
  return { ...echt, sSet: (k, v, ...r) => {
    if (k === "state:dokumente") zaehler.geschrieben += 1;
    return echt.sSet(k, v, ...r);
  } };
});

const { MEM, setDemo } = await import("../../storage.js");
const { setVerlaufAkteur } = await import("../../verlauf.js");
const { setSchreibRechteAktuell } = await import("../../roles.js");
const { dokumentAblage, DOKUMENTE_KEY } = await import("../ablage.js");
const A = await import("../versionenArchiv.js");

const BAU = "Bea Bauer";
const fiche = (id, extra = {}) => ({
  id, wurzel: extra.wurzel || id, vorgaenger: null, version: 1, modellVersion: 1,
  vorlage: "JOS-QM-CL-BAU-001", vorlageVersion: "3", zustand: "Entwurf",
  felder: { a: { wert: "x" } }, tabellen: null, zuErgaenzen: null, verlauf: [], ...extra,
});
/** Une chaîne de `n` versions sur une racine, la dernière faisant foi. */
const kette = (w, n, je = () => ({})) => Array.from({ length: n }, (_, i) => fiche(`${w}-v${i + 1}`, {
  wurzel: w, vorgaenger: i ? `${w}-v${i}` : null, version: i + 1, ...je(i + 1),
}));
const grundVon = (liste, id) => A.auslagerPlan(liste).find((p) => p.id === id).haltegrund;

beforeEach(() => {
  setDemo(true);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  setSchreibRechteAktuell(null);
  setVerlaufAkteur({ name: BAU, drole: "master" });
  zaehler.geschrieben = 0;
});

describe("DOK-SCHLANK A · qui peut quitter la clé chaude", () => {
  it("① la version qui FAIT FOI ne part jamais, et son motif est nommé « geltend »", () => {
    const l = kette("k", 4);
    const plan = A.auslagerPlan(l);
    expect(plan.filter((p) => p.geltend).map((p) => p.id)).toEqual(["k-v4"]);
    expect(grundVon(l, "k-v4")).toBe("geltend");
    // …et les trois autres partent : c'est tout l'objet de la mesure de Prod.
    expect(A.auslagerbareIds(l)).toEqual(["k-v1", "k-v2", "k-v3"]);
  });

  it("② une version dépassée qui porte une SIGNATURE ou une SORTIE est tenue, avec son motif", () => {
    const faelle = [
      ["unterschrift", { unterschriften: [{ zone: "z", name: "N", zeit: "t", bild: "data:image/png;base64,AA" }] }],
      ["rueckgabe", { rueckgabe: { dateiId: "f1", name: "n", version: 1 } }],
      ["ausgabe", { ausgabe: { dateiId: "f2", name: "n" } }],
      ["verteilt", { verteilt: { am: "t", von: "N", weg: "mail" } }],
      ["umlauf", { umlauf: [{ art: "weiter", am: "t" }] }],
      ["rueckmeldung", { rueckmeldung: { am: "t", von: "N", dateiId: "f3" } }],
      ["zustand:gesendet", { zustand: "gesendet" }],
      ["zustand:zurück erhalten", { zustand: "zurück erhalten" }],
      ["zustand:unterschrieben", { zustand: "unterschrieben" }],
    ];
    for (const [erwartet, extra] of faelle) {
      // v1 porte le fait, v2 fait foi : v1 est donc DÉPASSÉE et pourtant tenue.
      const l = kette("k", 2, (v) => (v === 1 ? extra : {}));
      expect(grundVon(l, "k-v1"), `Fall ${erwartet}`).toBe(erwartet);
      expect(A.auslagerbareIds(l), `Fall ${erwartet}`).toEqual([]);
    }
  });

  it("②bis une signature à demi lisible TIENT quand même sa version — on juge la fiche brute, comme le serveur", () => {
    // `normDokument` jette une entrée dont le `bild` n'est pas un data-URL
    // d'image. Pesée après elle, cette fiche passerait pour nue, alors que le
    // serveur (jsonb_array_length) la tient. Les deux doivent dire la même
    // chose, et c'est la lecture la PLUS PRUDENTE qui gagne.
    const l = kette("k", 2, (v) => (v === 1 ? { unterschriften: [{ zone: "z", name: "N", zeit: "t", bild: "kein-data-url" }] } : {}));
    expect(grundVon(l, "k-v1")).toBe("unterschrift");
    expect(A.auslagerbareIds(l)).toEqual([]);
  });

  it("③ une liste VIDE de signatures ou d'Umlauf ne tient rien : « rien n'a circulé » se lit comme son absence", () => {
    const l = kette("k", 2, (v) => (v === 1 ? { unterschriften: [], umlauf: [] } : {}));
    expect(grundVon(l, "k-v1")).toBe(null);
  });

  it("④ une chaîne ENTIÈREMENT close garde son dernier mot — il fait foi, donc il reste", () => {
    const l = kette("k", 3, () => ({ zustand: "archiviert" }));
    expect(grundVon(l, "k-v3")).toBe("geltend");
    expect(A.auslagerbareIds(l)).toEqual(["k-v1", "k-v2"]);
  });

  it("⑤ la bilan compte comme la mesure de Prod : 171 chaînes dans 1055 fiches ⇒ 171 restent", () => {
    // La forme de Prod, en petit : 171 chaînes, la moitié à 3 versions nues.
    const l = [];
    for (let i = 0; i < 171; i++) l.push(...kette("w" + i, i % 2 ? 3 : 1));
    const b = A.auslagerBilanz(l);
    expect(b.ketten).toBe(171);
    expect(b.geltend).toBe(171);
    expect(b.gesamt).toBe(b.geltend + b.auslagerbar + b.gehalten);
    expect(b.gehalten).toBe(0);
    expect(b.auslagerbar).toBe(l.length - 171);
  });

  it("⑥ la chaîne se recompose sans doublon, la CLÉ a le dernier mot, l'ordre est celui de la maison", () => {
    const kv = [fiche("k-v3", { wurzel: "k", version: 3 })];
    const archiv = [
      fiche("k-v2", { wurzel: "k", version: 2 }),
      fiche("k-v1", { wurzel: "k", version: 1 }),
      // la MÊME fiche que la clé, mais vieille : la clé doit gagner.
      fiche("k-v3", { wurzel: "k", version: 3, felder: { a: { wert: "ALT" } } }),
    ];
    const g = A.ketteVereinen(kv, archiv);
    expect(g.map((d) => d.id)).toEqual(["k-v1", "k-v2", "k-v3"]);
    expect(g[2].felder.a.wert).toBe("x");   // celle de la clé, pas celle de l'archive
  });

  it("⑦ L'INTERRUPTEUR EST ÉTEINT : il ne s'allume pas tout seul, et `kette` rend la clé quand l'archive est vide", async () => {
    expect(await A.archivAktiv()).toBe(false);
    let gerufen = 0;
    const aus = await A.archivKette("k", { rpc: async () => { gerufen += 1; return { kette: [] }; } });
    expect(aus).toEqual([]);           // la porte rend une liste, jamais un jet
    expect(gerufen).toBe(1);           // R3 (#36) : la LECTURE ne demande pas la permission de l'interrupteur
    MEM[DOKUMENTE_KEY] = kette("k", 3);
    expect((await dokumentAblage.kette("k")).map((d) => d.id)).toEqual(["k-v1", "k-v2", "k-v3"]);
    expect(zaehler.geschrieben).toBe(0);   // lire une chaîne ne déplace RIEN
  });

  it("⑦ter L'ARCHIVE EST PLEINE ET L'INTERRUPTEUR ÉTEINT : `kette` rend quand même la chaîne ENTIÈRE", async () => {
    // LE CAS QUI MANQUAIT (R3 #36, mutation N3 de K3-PRÜFER-XY). Avec une
    // archive VIDE, ⑦ ne pouvait pas distinguer « la lecture a eu lieu et n'a
    // rien trouvé » de « la lecture n'a pas eu lieu ». Une garde
    // d'interrupteur remise sur ce chemin — même écrite sans le mot
    // `archivAktiv` — survivait donc à tout. Ici l'archive porte 2 fassungen :
    // si la lecture est bridée, la chaîne retombe à 1 et ce banc rougit.
    expect(await A.archivAktiv(), "l'interrupteur est bien ÉTEINT").toBe(false);
    MEM[DOKUMENTE_KEY] = [kette("k", 3)[2]];        // après le passage : la seule qui fait foi
    RPC.kette = kette("k", 3).slice(0, 2);          // k-v1 et k-v2 sont parties à l'archive
    RPC.rufe = 0;
    const ganz = await dokumentAblage.kette("k");
    expect(RPC.rufe, "la lecture de l'archive a bien eu lieu").toBe(1);
    expect(ganz.map((d) => d.id)).toEqual(["k-v1", "k-v2", "k-v3"]);
    expect(zaehler.geschrieben, "et elle ne déplace toujours rien").toBe(0);
    RPC.kette = [];
  });

  it("⑦bis « Versionen anzeigen » : rien à ajouter ⇒ LA MÊME référence, sinon la chaîne entière", () => {
    // Les écrans ne lisent pas `dokumentAblage.kette()` : ils calculent la
    // chaîne sur le catalogue qu'ils ont en main (MaDokument.jsx,
    // PhaseCSchirme.jsx). `ketteErgaenzt` est toute la décision du crochet.
    const kv = [fiche("a-v71", { wurzel: "a", version: 71 })];
    // Rien à ajouter : la MÊME référence. Pas une copie — les écrans passent
    // cette chaîne à un `useEffect` qui fait sauter vers la version non
    // dépassée ; un tableau neuf à chaque rendu relancerait le saut en boucle.
    expect(A.ketteErgaenzt(kv, [])).toBe(kv);
    expect(A.ketteErgaenzt(kv, null)).toBe(kv);
    expect(A.ketteErgaenzt(kv, undefined)).toBe(kv);
    // Prod : jusqu'à 71 versions sur une racine. 1 dans la clé, 70 sorties.
    const archiv = Array.from({ length: 70 }, (_, i) => fiche(`a-v${i + 1}`, { wurzel: "a", version: i + 1 }));
    const voll = A.ketteErgaenzt(kv, archiv);
    expect(voll.length).toBe(71);
    expect(voll.map((d) => d.version)).toEqual(Array.from({ length: 71 }, (_, i) => i + 1));
    expect(new Set(voll.map((d) => d.id)).size).toBe(71);
  });

  it("⑧ une porte absente ou en panne laisse la chaîne de la clé — elle ne jette pas", async () => {
    expect(await A.archivKette("k", { rpc: async () => { throw new Error("42883 function does not exist"); } })).toEqual([]);
    expect(await A.archivKette("k", { rpc: async () => ({ nichts: true }) })).toEqual([]);
    const r = await A.versionArchivieren("state:dokumente", "k-v1", 7, { rpc: async () => { throw new Error("42501"); } });
    expect(r.ok).toBe(false);
    expect(r.grund).toBe("porte");
  });
});
