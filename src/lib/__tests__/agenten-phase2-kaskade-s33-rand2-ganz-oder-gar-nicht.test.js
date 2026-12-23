// ============================================================
//  05.09.2026 · S33, BORD (2) — « PANNE RESEAU EN PLEINE CASCADE : AU RETOUR,
//  LA CASCADE EST SOIT ENTIERE SOIT NULLE, JAMAIS A MOITIE. »
//  (docs/AUTOPILOT/SZENARIEN-100-TERRAIN.md, S33, « Les bords joues » ;
//   S77 le redit d'un autre mot : « F5 pendant la cascade -> l'etat final est
//   coherent, pas a moitie fait ».)
//
//  CE QUI ETAIT MESURE, dans le code. La cascade de suppression est une suite
//  de CINQ branches best-effort et SEQUENTIELLES — chat, dateien, dateiindex,
//  speicher (le lot des ~40 magasins), glocke. Une coupure entre deux d'entre
//  elles laissait trois branches faites, deux non faites, et PERSONNE ne le
//  savait : ni l'ecran (un toast), ni le disque (l'audit vient apres le lot,
//  et une branche qui jette n'y arrive jamais), ni le prochain demarrage.
//  C'est la maladie nommee par K-1690/K-1691 (« cascade partielle, aucun
//  audit, aucune reprise »), vue cette fois d'un cran plus haut : la ce
//  n'etait qu'une clef, ici c'est la moitie du geste.
//
//  CE QUI EST POSE : un JOURNAL D'INTENTIONS (`lib/kaskade-journal.js`).
//  L'intention s'ecrit AVANT la premiere branche ; chaque branche marque son
//  achevement ; une branche qui tombe PERD sa marque ; quand toutes sont la,
//  l'intention se ferme ; sinon elle reste ouverte et la reprise rejoue ce
//  qui manque — UNE SEULE FOIS, parce que l'identifiant de cascade est
//  DETERMINISTE (art + noms de chantier).
//
//  CE QUE LA REPRISE NE REJOUE PAS, et le banc l'epingle (⑥) : la
//  REINDEXATION des Kasten restants n'est pas idempotente — la rejouer
//  decalerait tout une seconde fois. La reprise reconstruit donc son plan a
//  partir des NOMS et des semaines TELLES QU'ELLES SONT : le Kasten encore
//  la se reindexe une fois, le Kasten deja parti ne laisse que des purges.
//
//  La coupure est simulee sur le NOM de la clef, en memoire (MEM/DEMO), sans
//  reseau — meme montage que le banc R08 du 03.09.
//
//  HOTFIX 06.11.2026 (incident staging, nuit du 05 au 06.11) — LE PAVÉ
//  CI-DESSUS ÉTAIT FAUX SUR UN POINT, ET C'EST CELUI QUI A MORDU. « Le Kasten
//  encore là se réindexe une fois » supposait que quelqu'un réécrirait ensuite
//  la semaine : la reprise (`wiederaufnahme:true`) ne l'écrit pas. Sur une
//  semaine qui porte encore les Kästen, chaque reprise renumérotait de
//  nouveau (ist/anwesen décalés, conf du Kasten suivant vidé). La reprise ne
//  part donc plus d'elle-même (barre : un avis ; reprise : un clic, après son
//  aperçu) et, tant que le Kasten est planifié, elle ne rejoue RIEN (2 bis ;
//  tour 3 : pas même `tabellen`, dont le serveur retire aussi la ligne
//  plan_bloecke) ; tout se refait par le GESTE HUMAIN, qui rejoint la même
//  intention et la ferme. « Entière ou nulle » tient toujours — par ce geste.
//  Ce banc est ADAPTÉ en conséquence : ② ③ ③ bis ④ ⑥ ⑧ (voir chacun).
// ============================================================
import { beforeEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";

/** Arme : la prochaine ecriture sur cette clef (ou sur ce prefixe) tombe. */
let PANNE_SUR_CLEF = null;
let PANNE_PRAEFIX = null;
vi.mock("../storage.js", async (orig) => {
  const echt = await orig();
  // HOTFIX 06.11.2026 : `{ ...echt }` FIGEAIT `DEMO` à false pour les modules qui l'importent —
  //  ce banc, qui dit `setDemo(true)`, jouait la cascade HORS démo et sans client, et ne passait
  //  que parce que le verrou des mois clos et la sonde rendaient `[]` sans client. Tous deux sont
  //  désormais fail-closed hors DEMO (incident staging, point 1 ; H1.2) : le getter rend au banc
  //  le monde qu'il déclare.
  return { ...echt, get DEMO() { return echt.DEMO; }, sSet: async (key, val) => {
    const k = String(key);
    if ((PANNE_SUR_CLEF && k === PANNE_SUR_CLEF) || (PANNE_PRAEFIX && k.startsWith(PANNE_PRAEFIX)))
      throw new Error("Netzabbruch: " + k);
    return echt.sSet(key, val);
  } };
});

const { MEM, sGet, sSet, setDemo } = await import("../storage.js");
const { baustellenLoeschplan, baustelleSidecarsLoeschen, kaskadeWiederaufnahmeVorschau, baustelleKaskadeWiederaufnehmen,
  KASKADE_WIEDERAUFNAHME_ZU, KASKADE_WIEDERAUFNAHME_POSITIONEN, KASKADE_WIEDERAUFNAHME_PLAN_GEAENDERT,
  KASKADE_ART_BAUSTELLE, KASKADE_ZWEIGE, BAUSTELLE_DELETE_AUDIT_KEY } = await import("../baustelleCascade.js");
const { KASKADE_JOURNAL_KEY, kaskadeId, offeneKaskaden, offeneZweige, alleZweigeDa,
  absichtSchreiben, zweigErledigt, zweigGescheitert, absichtSchliessen } = await import("../kaskade-journal.js");
const { EVENTLOG_KEY } = await import("../verlauf.js");

const ZIEL = "P-4102";
const NACHBAR = "P-4101";
const KID = kaskadeId(KASKADE_ART_BAUSTELLE, [ZIEL]);
const block = (titel) => ({ titles: [titel, "", "", "", "", "", ""], days: [{ anr: "A-1" }], pers: [], mat: [] });
const weeks = () => [{ tag: "KW38", blocks: [block(NACHBAR), block(ZIEL)] }];
const plan = () => baustellenLoeschplan(weeks(), { weekTag: "KW38", bi: 1, baustelle: ZIEL });

/** Le sol : du materiel des deux chantiers, et un fil de chat sur le Kasten
 *  qui part (c'est la PREMIERE branche — celle qu'on coupe en ①). */
async function sol() {
  await sSet("state:material", { inventar: [], rueckgaben: [], vorschlagEntscheidungen: {}, audit: [],
    bewegungen: [{ id: "m1", artikelId: "a1", typ: "ausgabe", menge: 3, baustelle: ZIEL },
      { id: "m2", artikelId: "a1", typ: "ausgabe", menge: 2, baustelle: NACHBAR }] });
  await sSet("state:chatindex", ["b_kw38_b1"]);
  await sSet("chat:konv:b_kw38_b1", { nachrichten: [{ id: "n1", text: "23 Nachrichten" }] });
  await sSet("state:lohn", [{ id: "l1", name: "Max", baustelle: ZIEL },
    { id: "l2", name: "Ida", baustelle: NACHBAR }]);
}
const journal = async () => (await sGet(KASKADE_JOURNAL_KEY, []));
const verlaufCodes = async (code) =>
  (await sGet(EVENTLOG_KEY, [])).filter((e) => e && e.aktion === code);
/** S77 : une sortie encore dehors ne PART pas — elle est MARQUEE. C'est donc
 *  la marque, et non la disparition, qui prouve que la branche a eu lieu. */
const materialMarke = async () => !!(((await sGet("state:material", {})).bewegungen || [])
  .find((b) => b.id === "m1") || {}).baustelleEntfallen;
const lohnIds = async () => (await sGet("state:lohn", [])).map((x) => x.id);
/** HOTFIX 06.11.2026 — la reprise est un GESTE : l'aperçu, puis la reprise avec CET aperçu. */
const MASTER = { name: "Nina Brandt", drole: "master" };
const vorschau = (w = weeks()) => kaskadeWiederaufnahmeVorschau(KID, { weeks: w, akteur: MASTER });
const nachholen = (v, w = weeks()) => baustelleKaskadeWiederaufnehmen(KID, { vorschau: v, weeks: w, akteur: MASTER });

describe("S33 bord (2) · la cascade coupee au milieu se rejoue entiere, une seule fois", () => {
  beforeEach(() => {
    setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]);
    PANNE_SUR_CLEF = null; PANNE_PRAEFIX = null;
  });

  it("① LE ROUGE — coupure ENTRE deux branches : l'intention reste OUVERTE et dit lesquelles manquent", async () => {
    await sol();
    PANNE_PRAEFIX = "chat:konv:";      // la coupure tombe sur la PREMIERE branche

    const e = await baustelleSidecarsLoeschen(plan(), { wer: "Nina Brandt", grund: "storniert", drole: "master" })
      .then(() => null, (err) => err);
    expect(e, "la cascade s'arrete, comme avant").toBeTruthy();

    // Le geste est tombe AVANT le lot : rien du metier n'a bouge.
    expect(await lohnIds(), "aucune purge : le lot n'a jamais ete envoye").toEqual(["l1", "l2"]);
    expect(await materialMarke(), "et la sortie encore dehors n'est meme pas marquee").toBe(false);
    // MAIS il n'est plus perdu : l'intention est ecrite, ouverte, complete.
    const offen = await offeneKaskaden(KASKADE_ART_BAUSTELLE);
    expect(offen, "une intention, pas zero, pas deux").toHaveLength(1);
    expect(offen[0].id, "identifiant deterministe (art + nom du chantier)").toBe(KID);
    expect(offen[0].zweige, "les cinq branches sont NOMMEES").toEqual(KASKADE_ZWEIGE);
    expect(offeneZweige(offen[0]), "aucune n'a abouti").toEqual(KASKADE_ZWEIGE);
    expect(offen[0].wer).toBe("Nina Brandt");
    expect(offen[0].drole, "le droit verifie au depart voyage avec l'intention").toBe("master");
    expect(offen[0].ziele).toEqual([ZIEL]);
  });

  it("② LA REPRISE DEMANDÉE refuse tant que le Kasten est planifié ; le GESTE refait rejoue tout, ferme l'intention, et le Verlauf le DIT", async () => {
    await sol();
    PANNE_PRAEFIX = "chat:konv:";
    await baustelleSidecarsLoeschen(plan(), { wer: "Nina Brandt", grund: "storniert", drole: "master" })
      .catch(() => {});

    PANNE_PRAEFIX = null;              // le reseau revient
    // HOTFIX 06.11.2026, tour 3 : le Kasten est encore planifié — la reprise ne
    // rejoue RIEN, pas même `tabellen` (le serveur retire aussi la ligne
    // plan_bloecke, la semaine relue des tables se compacte) : refus nommé.
    const v = await vorschau();
    expect(v.erlaubt, "Kasten encore planifié : aucune reprise").toBe(false);
    expect(String(v.grund)).toContain(KASKADE_WIEDERAUFNAHME_POSITIONEN);
    expect(String(v.grund), "le refus conseille le geste de la planification").toContain("bitte dort neu löschen");
    const nein = await nachholen({ ...v, erlaubt: true, marke: "m1:0000000000000000" }).then(() => null, (x) => x);
    expect(nein && nein.message, "la reprise refuse, nommée").toContain(KASKADE_WIEDERAUFNAHME_POSITIONEN);
    expect(await verlaufCodes("kaskade_wiederaufgenommen"), "aucune reprise tracée").toHaveLength(0);
    expect(await lohnIds(), "le lot n'a PAS été rejoué").toEqual(["l1", "l2"]);

    // LE GESTE HUMAIN, refait : il rejoint la même intention et finit tout.
    await baustelleSidecarsLoeschen(plan(), { wer: "Nina Brandt", grund: "storniert", drole: "master" });
    expect(await offeneKaskaden(KASKADE_ART_BAUSTELLE), "le journal n'a plus rien a rattraper").toEqual([]);
    // Le travail est REELLEMENT fait : la purge du chantier a eu lieu.
    expect(await lohnIds(), "le voisin reste, la ligne du chantier supprime part").toEqual(["l2"]);
    expect(await materialMarke(), "et la sortie encore dehors est marquee (S77)").toBe(true);
    expect(await sGet("state:chatindex", ["da"]), "le fil du Kasten supprime a quitte l'index").toEqual([]);
    // L'intention fermee reste lisible, et elle porte ses six branches.
    const zu = (await journal()).find((x) => x.id === KID);
    expect(zu.offen).toBe(false);
    expect(alleZweigeDa(zu)).toBe(true);
  });

  it("③ DOUBLE REPRISE : une fois l'intention fermée, la reprise ne fait RIEN — aucun effet double", async () => {
    await sol();
    PANNE_PRAEFIX = "chat:konv:";
    await baustelleSidecarsLoeschen(plan(), { wer: "Nina Brandt", grund: "storniert", drole: "master" })
      .catch(() => {});
    PANNE_PRAEFIX = null;
    await baustelleSidecarsLoeschen(plan(), { wer: "Nina Brandt", grund: "storniert", drole: "master" });

    const audits = (await sGet(BAUSTELLE_DELETE_AUDIT_KEY, [])).length;
    const material = JSON.stringify((await sGet("state:material", {})).bewegungen);
    const journalVorher = JSON.stringify(await journal());

    const v = await vorschau();
    expect(v.erlaubt, "plus rien d'ouvert : l'aperçu ne trouve rien a reprendre").toBe(false);
    expect(v.grund).toBe(KASKADE_WIEDERAUFNAHME_ZU);
    const e = await nachholen(v).then(() => null, (x) => x);
    expect(e && e.message, "et la reprise refuse, nommée").toBe(KASKADE_WIEDERAUFNAHME_ZU);
    expect((await sGet(BAUSTELLE_DELETE_AUDIT_KEY, [])).length, "pas un audit de plus").toBe(audits);
    expect(await verlaufCodes("kaskade_wiederaufgenommen"), "pas une trace de plus").toHaveLength(0);
    expect(JSON.stringify((await sGet("state:material", {})).bewegungen),
      "le magasin n'a pas bouge d'un octet — pas meme la date de la marque").toBe(material);
    expect(JSON.stringify(await journal()), "le journal non plus").toBe(journalVorher);
  });

  it("③ bis — DEUX REPRISES SIMULTANEES (deux clics sur le même aperçu) n'en font qu'une", async () => {
    await sol();
    // HOTFIX 06.11.2026, tour 3 : une reprise ne court que si la Baustelle n'a
    // plus aucun Kasten planifié — ici une suppression par NOM, semaine sans
    // le Kasten, coupée dans le lot.
    const ohneKasten = () => [{ tag: "KW38", blocks: [block(NACHBAR)] }];
    const namensPlan = baustellenLoeschplan(ohneKasten(), { baustellen: [ZIEL] });
    expect(namensPlan.refs, "aucun Kasten : rien de positionnel").toHaveLength(0);
    PANNE_SUR_CLEF = "state:material";
    await baustelleSidecarsLoeschen(namensPlan, { wer: "Nina Brandt", grund: "storniert", drole: "master" })
      .catch(() => {});
    PANNE_SUR_CLEF = null;

    // HOTFIX 06.11.2026 : deux clics sur le même aperçu (le bouton, puis le
    // même bouton) : une seule reprise court, la seconde attend la première.
    const v = await vorschau(ohneKasten());
    expect(v.erlaubt, String(v.grund)).toBe(true);
    const [a, b] = await Promise.all([nachholen(v, ohneKasten()), nachholen(v, ohneKasten())]);

    // Les deux appels rendent le MEME resultat : le second a attendu le
    // premier au lieu de rejouer par-dessus lui.
    expect(b, "la même promesse, le même résultat").toBe(a);
    const reprisen = (await sGet(BAUSTELLE_DELETE_AUDIT_KEY, [])).filter((x) => x.wiederaufnahme);
    expect(reprisen, "une seule cascade rejouee").toHaveLength(1);
    expect(reprisen[0].wiederaufnahmeVersuche, "un seul essai, pas deux").toBe(1);
    expect(await verlaufCodes("kaskade_wiederaufgenommen"), "une seule trace").toHaveLength(1);
  });

  it("④ COUPURE DANS LE LOT : seule la branche `speicher` manque — et, Kasten encore planifié, la reprise REFUSE de la rejouer", async () => {
    await sol();
    PANNE_SUR_CLEF = "state:material";   // le refus mesure de K-1690, ici en coupure

    const e = await baustelleSidecarsLoeschen(plan(), { wer: "Nina Brandt", grund: "storniert" })
      .then(() => null, (err) => err);
    expect(e.teilweise, "l'acte se declare partiel, comme depuis R08").toBe(true);
    expect(e.audit.kaskadeGeschlossen, "et l'audit dit que l'intention est RESTEE ouverte").toBe(false);
    expect(e.audit.journalGefuehrt, "le filet, lui, a bien ete tendu").toBe(true);

    const offen = await offeneKaskaden(KASKADE_ART_BAUSTELLE);
    expect(offen).toHaveLength(1);
    expect(offeneZweige(offen[0]), "les quatre autres branches ont abouti").toEqual(["speicher"]);
    expect(offen[0].fehler.speicher.grund, "et la cause est nommee").toContain("state:material");
    expect(await materialMarke(), "le magasin refuse n'a pas bouge").toBe(false);
    expect(await lohnIds(), "ses voisins du lot, eux, sont bien partis").toEqual(["l2"]);

    PANNE_SUR_CLEF = null;
    // HOTFIX 06.11.2026 (2 bis) : ses voisins du lot sont DÉJÀ renumérotés et la
    // semaine porte encore le Kasten — rejouer le lot décalerait une seconde
    // fois. C'est exactement le dégât de l'incident : la reprise refuse.
    const v = await vorschau();
    expect(v.erlaubt, "la reprise renumérotait une seconde fois : refusée").toBe(false);
    expect(v.grund, "nommée").toContain(KASKADE_WIEDERAUFNAHME_POSITIONEN);
    expect(await materialMarke(), "et rien n'est rejoué en douce").toBe(false);
    expect(await offeneKaskaden(KASKADE_ART_BAUSTELLE), "l'intention reste ouverte").toHaveLength(1);
  });

  it("⑤ deux tentatives du meme geste n'ouvrent qu'UNE intention (identifiant deterministe)", async () => {
    await sol();
    PANNE_PRAEFIX = "chat:konv:";
    await baustelleSidecarsLoeschen(plan(), { wer: "Nina Brandt", grund: "storniert" }).catch(() => {});
    await baustelleSidecarsLoeschen(plan(), { wer: "Nina Brandt", grund: "storniert" }).catch(() => {});

    const offen = await offeneKaskaden(KASKADE_ART_BAUSTELLE);
    expect(offen, "une seule intention pour deux essais").toHaveLength(1);
    expect(offen[0].versuche, "et elle compte les essais").toBe(2);
  });

  it("⑥ le Kasten deja parti : le plan n'est plus celui de l'ouverture, la reprise refuse — rien ne glisse", async () => {
    await sol();
    // Une decision de Durchfuehrung sur le Kasten VOISIN d'index 0 : si la
    // reindexation se rejouait, elle glisserait une seconde fois.
    await sSet("state:durchfuehrung", { "KW38_x": { schichten: { "b0:t1": { st: "nicht" } } } });
    PANNE_SUR_CLEF = "state:material";
    await baustelleSidecarsLoeschen(plan(), { wer: "Nina Brandt", grund: "storniert" }).catch(() => {});
    PANNE_SUR_CLEF = null;

    // L'ecran a fini par ecrire le plan : le Kasten supprime n'y est plus.
    const nachher = [{ tag: "KW38", blocks: [block(NACHBAR)] }];
    // HOTFIX 06.11.2026 : l'empreinte notée à l'ouverture ne tient plus — on ne
    // sait plus ce que le lot interrompu allait faire : refus nommé, et
    // l'intention reste ouverte (l'outil d'abandon est un lot séparé).
    const v = await vorschau(nachher);
    expect(v.erlaubt).toBe(false);
    expect(v.grund).toContain(KASKADE_WIEDERAUFNAHME_PLAN_GEAENDERT);
    const e = await nachholen(v, nachher).then(() => null, (x) => x);
    expect(e && e.message, "la reprise refuse aussi").toContain(KASKADE_WIEDERAUFNAHME_PLAN_GEAENDERT);
    expect((await sGet("state:durchfuehrung", {}))["KW38_x"].schichten,
      "le voisin n'a pas glisse une seconde fois").toEqual({ "b0:t1": { st: "nicht" } });
    expect(await offeneKaskaden(KASKADE_ART_BAUSTELLE), "rien n'est fermé de force").toHaveLength(1);
  });

  it("⑧ KETTE — la reprise est CABLEE au bouton de l'avis, et le montage ne fait que LIRE (la lecon du Fuhrpark G8 et du n°166)", () => {
    // Une porte sans appelant ne protege personne : la maison l'a mesure deux
    // fois (la cascade Fuhrpark de l'Austritt, ecrite et jamais appelee ; la
    // file d'ecritures que personne ne rouvrait au demarrage). Ce banc lit le
    // TEXTE du bandeau, la ou l'app montee reprend ce que la session
    // precedente a laisse a moitie.
    const LEISTE = readFileSync(new URL("../../components/OfflineLeiste.jsx", import.meta.url), "utf8")
      .replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
    const KARTE = readFileSync(new URL("../../components/LoeschResteKarte.jsx", import.meta.url), "utf8");   // 23.12.2026 : la ligne de l'Administrator
    expect(KARTE, "les portes sont importees")
      .toMatch(/import\s*\{[^}]*baustelleKaskadeWiederaufnehmen[^}]*kaskadeWiederaufnahmeVorschau[^}]*\}\s*from\s*["']\.\.\/lib\/baustelleCascade\.js["']/);
    const effekt = (LEISTE.match(/useEffect\(\(\) => \{\s*if \(modus\(\) !== "team"\) return undefined;[\s\S]*?\}, \[\]\);/) || [""])[0];
    expect(effekt, "l'effet de montage fait RELIRE les faits — le demarrage")
      .toMatch(/loeschResteKlaeren\(\)/);
    expect(effekt, "et n'en rejoue aucune").not.toMatch(/Wiederaufnehm/);
    expect(effekt, "et le retour du reseau relit l'avis")
      .toMatch(/addEventListener\("online"/);
    expect(KARTE, "la reprise part d'un clic, après l'aperçu")
      .toMatch(/const fertigLoeschen = \(rest, a\) => geste\(async[\s\S]*?kaskadeWiederaufnahmeVorschau\([\s\S]*?frage\([\s\S]*?baustelleKaskadeWiederaufnehmen\(/);
  });

  it("⑦ le journal lui-meme : une branche qui retombe PERD sa marque, et l'intention refuse de se fermer", async () => {
    await absichtSchreiben({ art: "probe", ziele: ["X"], zweige: ["a", "b"], wer: "Banc" });
    const kid = kaskadeId("probe", ["X"]);
    await zweigErledigt(kid, "a");
    await zweigErledigt(kid, "b");
    // Deuxieme passage : la branche `a` tombe. Son ancien succes ne vaut plus.
    await zweigGescheitert(kid, "a", new Error("Netzabbruch"));
    const zwischen = (await offeneKaskaden("probe"))[0];
    expect(offeneZweige(zwischen), "l'echec efface la marche d'avant").toEqual(["a"]);
    expect((await absichtSchliessen(kid)).geschlossen, "on ne ferme pas une cascade a moitie").toBe(false);
    await zweigErledigt(kid, "a");
    expect((await absichtSchliessen(kid)).geschlossen, "maintenant, oui").toBe(true);
    expect(await offeneKaskaden("probe")).toEqual([]);
  });

  it("⑨ l'identifiant ne se dedouble pas sur un accent : le nom brut et sa forme normalisee se rejoignent", () => {
    // La cascade fabrique son id a partir de noms DEJA normalises
    // (`planNamen` : minuscules, diacritiques retires). Une reprise, un banc
    // ou un ecran de diagnostic partent, eux, du nom tel qu'il s'ecrit. Si les
    // deux ne se rencontraient pas, un seul geste ouvrirait DEUX intentions et
    // la reprise en oublierait une — sans que rien ne le dise.
    expect(kaskadeId(KASKADE_ART_BAUSTELLE, ["Köln Hbf"]))
      .toBe(kaskadeId(KASKADE_ART_BAUSTELLE, ["koln hbf"]));
    // Et l'ordre des cibles ne fabrique pas deux identites non plus.
    expect(kaskadeId(KASKADE_ART_BAUSTELLE, [ZIEL, NACHBAR]))
      .toBe(kaskadeId(KASKADE_ART_BAUSTELLE, [NACHBAR, ZIEL]));
  });
});
