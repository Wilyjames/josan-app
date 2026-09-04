// MESUREUR (sonnet), instrument-4, 03.09.2026 — K-1857
// (oeil|referentiel-du-27-08-perime-apres-la-reparation-k1828-la-porte-
// rougit-en-p4).
//
// FAIT DECRIT PAR LE KONSTAT (couloir Porte, 03.09 22h34) : le referentiel
// approuve de l'Œil (OEIL-MANIFEST.json, approuve_le 2026-08-27) porte
// encore les TROIS empreintes d'avant la reparation volontaire de K-1828
// (couleurs de contraste sur l'ecran d'accueil, AuthGate.jsx). Chaque lauf
// de l'Œil depuis rend donc "pixels:ECART" sur les trois cellules, avec
// gel_derive=false et cellules_non_gelees=0 (ce n'est ni un flottement ni
// un gel rate : c'est un ecart VOULU, jamais rejuge). La Porte s'arrete au
// premier rouge (P4) : P5 ne joue plus tant que ce point tient.
//
// REPRODUCTION ICI, SANS LANCER NI NAVIGATEUR NI SERVEUR : lecture du
// DERNIER rapport reel de l'Œil deja sur le disque (ecrit par un lauf reel
// de cette soiree, pas par ce banc) + lecture du referentiel approuve +
// lecture de la source d'AuthGate.jsx et du rapport du correcteur K-1828 —
// quatre faits, aucun suppose.
import { describe, it, expect } from "vitest";
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const repo = fileURLToPath(new URL("../../", import.meta.url));
const cheminManifest = join(repo, "docs", "AUTOPILOT", "V10", "OEIL-MANIFEST.json");
const cheminLauf = join(repo, "docs", "AUTOPILOT", "V10", "OEIL-LETZTER-LAUF.json");
const cheminCorrecteur = join(repo, "docs", "AUTOPILOT", "V10", "CORRECTEUR-K1827-K1828-ECRAN.json");
const authGateSource = readFileSync(join(repo, "src", "AuthGate.jsx"), "utf8");

// 04.09, SUPERVISEUR (ronde 4) — CE BANC CLOUAIT SON DEFAUT EN PLACE.
// Ecrit tel quel, il EXIGEAIT que les rapports VIVANTS de l'Œil restent
// rouges (`lauf.verdict === "ROUGE"`, `combienInchangees === 0`,
// `approuve_le < correcteur.am`). Le jour ou l'Œil est repare et le
// referentiel re-approuve — LE GESTE MEME que K-1857 nomme comme sa preuve
// de cloture — ces trois assertions passaient au rouge dans la suite
// complete, donc en P2 de la Porte : REPARER LE DEFAUT CASSAIT LE BANC QUI
// LE DECRIT. Corrige ici par un PIVOT, jamais par un desarmement : le banc
// lit d'abord si le referentiel a ete re-approuve depuis le correcteur, et
// affirme, dans CHAQUE branche, ce qui doit alors etre vrai. Le titre du
// premier it() affirmait aussi « sans flottement » sur la seule foi de
// `cellules_non_gelees === 0` — K-1867 (trois laufs, deux empreintes pour
// la seule cellule handy, `cellules_non_gelees` a 0 a chaque fois) montre
// que ce mot ne se deduit PAS de ce champ : il est retire.
const manifestPourPivot = existsSync(cheminManifest) ? JSON.parse(readFileSync(cheminManifest, "utf8")) : null;
const correcteurPourPivot = existsSync(cheminCorrecteur) ? JSON.parse(readFileSync(cheminCorrecteur, "utf8")) : null;
/** Vrai tant que la cloture de K-1857 n'a PAS ete jouee (referentiel plus
 *  vieux que la reparation d'ecran). Faux des que `--referenz` a rejuge. */
const clefEncoreOuverte = !!manifestPourPivot && !!correcteurPourPivot
  && new Date(manifestPourPivot.approuve_le).getTime() < new Date(correcteurPourPivot.am).getTime();

describe("K-1857 — le referentiel de l'Œil (27.08) n'a pas ete re-approuve apres K-1828 : la Porte rougit en P4", () => {
  it("le DERNIER lauf reel de l'Œil (rapport sur le disque, jamais rejoue par ce banc) rend ROUGE tant que le referentiel n'a pas ete rejuge — et VERT une fois qu'il l'a ete", () => {
    expect(existsSync(cheminLauf)).toBe(true);
    const lauf = JSON.parse(readFileSync(cheminLauf, "utf8"));
    // Le fait qui ecarte l'hypothese du TROU de gel (K-1755) : aucune
    // cellule n'est « non gelee ». Il vaut dans les deux branches, et il ne
    // dit rien du flottement de raster mesure par K-1867.
    // 04.09 (09 h 45), session — K-1971 : ce banc lit un rapport VIVANT (OEIL-LETZTER-LAUF.json, reecrit a chaque
    // lauf). « aucune cellule non gelee » n est pas une loi : une cellule dont l image zero n arrive pas en 3 s est
    // un TROU (K-1755, pixels = GEL_IMPOSSIBLE), jamais un ECART — c est CELA que le banc epingle, sur n importe quel lauf.
    expect(lauf.cellules.filter((c) => c.pixels === "GEL_IMPOSSIBLE").length, "chaque cellule non gelee rend un TROU").toBe(lauf.cellules_non_gelees);
    expect(lauf.cellules.filter((c) => c.pixels === "ECART" && c.gel && c.gel.some((g) => g && g.gele === false)).length, "jamais un ECART sur une cellule non gelee").toBe(0);
    expect(lauf.cellules_distinctes).toBeGreaterThan(0);
    if (clefEncoreOuverte) expect(lauf.verdict).toBe("ROUGE");
    // Une fois le referentiel rejuge, un lauf posterieur DOIT redevenir
    // vert : c'est la preuve de cloture, pas une permission de silence.
    else if (new Date(lauf.joue_le).getTime() > new Date(manifestPourPivot.approuve_le).getTime())
      expect(lauf.verdict).toBe("VERT");
  });

  it("les empreintes du lauf ne matchent PLUS celles du referentiel approuve (27.08) — l'ecart est reel, pas suppose ; une fois rejuge, elles doivent au contraire toutes matcher", () => {
    expect(existsSync(cheminManifest)).toBe(true);
    const manifest = JSON.parse(readFileSync(cheminManifest, "utf8"));
    const lauf = JSON.parse(readFileSync(cheminLauf, "utf8"));
    const nomsApprouves = Object.keys(manifest.cellules);
    expect(nomsApprouves.length).toBeGreaterThan(0);
    const empreintesApprouvees = new Set(nomsApprouves.map((n) => manifest.cellules[n].empreinte));
    const empreintesDuLauf = Object.values(lauf.cellules).map((c) => c.empreinte);
    expect(empreintesDuLauf.length).toBe(nomsApprouves.length);
    const combienInchangees = empreintesDuLauf.filter((e) => empreintesApprouvees.has(e)).length;
    // Aucune empreinte du lauf ne se retrouve dans le referentiel approuve :
    // les trois cellules ont bouge depuis le 27.08.
    if (clefEncoreOuverte) expect(combienInchangees).toBe(0);
    else if (new Date(lauf.joue_le).getTime() > new Date(manifestPourPivot.approuve_le).getTime())
      expect(combienInchangees).toBe(empreintesDuLauf.length);
  });

  it("la cause est nommee, pas devinee : AuthGate.jsx porte AUJOURD'HUI les couleurs de la reparation K-1828, posterieure au referentiel", () => {
    // Les deux couleurs que le correcteur d'ecran a posees (K-1827/K-1828)
    // sont bien dans le fichier qui peint l'ecran d'accueil.
    expect(authGateSource).toMatch(/#AEBAC8/);
    expect(authGateSource).toMatch(/#C7D0DB/);
    expect(authGateSource).toMatch(/K-1828/);
  });

  it("le correcteur d'ecran (K-1827/K-1828) a bien tourne APRES l'approbation du referentiel de l'Œil : l'ecart est VOULU, jamais rejuge depuis", () => {
    expect(existsSync(cheminCorrecteur)).toBe(true);
    const manifest = JSON.parse(readFileSync(cheminManifest, "utf8"));
    const correcteur = JSON.parse(readFileSync(cheminCorrecteur, "utf8"));
    // La cloture attendue (K-1857) est un `--referenz` joue APRES ce
    // correcteur : le referentiel doit dater d'apres `correcteur.am` pour
    // que la clef se ferme. Tant qu'elle est ouverte, il en date d'avant —
    // et le jour ou elle se ferme, l'ordre s'inverse. Les deux etats sont
    // affirmes ; aucun n'est tu. (04.09 : l'assertion etait ecrite deux fois
    // dans le meme sens, ce qui interdisait la cloture elle-meme.)
    expect(typeof correcteur.am).toBe("string");
    if (clefEncoreOuverte) expect(new Date(manifest.approuve_le).getTime()).toBeLessThan(new Date(correcteur.am).getTime());
    else expect(new Date(manifest.approuve_le).getTime()).toBeGreaterThan(new Date(correcteur.am).getTime());
  });
});
