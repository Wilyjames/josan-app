// ============================================================
//  V10 · LE REJEU DES DEUX FANTOMES DE LA PORTE (03.09)
//
//  n436 (K-1405) et n437 (K-1406) ont ete DEPOSES le 02.09 sans etre
//  corriges, et le motif etait juste : porte.mjs etait EN MESURE pendant
//  tout ce tick-la, et reecrire un instrument pendant sa propre course
//  fait bouger l'arbre sous la marche. Deux Portes vertes ont tourne
//  depuis le 03.09 au matin. ELLES NE PROUVENT RIEN : une marche verte
//  ne visite jamais le chemin du rouge — `slice(-8)` ne s'est pas
//  applique, aucun serveur emprunte n'est mort, aucun banc a processus
//  n'a rougi. Vert = le cas ne s'est PAS PRODUIT, jamais = le cas ne
//  PEUT PLUS se produire. Ce banc fait la difference : il tente de
//  PRODUIRE l'etat denonce, avec les portes reelles.
//
//  CE QU'IL MESURE, ET COMMENT :
//   ① n436, l'extrait qui perd la cause — une VRAIE sortie de crash node
//     (spawnSync, pile profonde) passee dans l'ancienne regle puis dans
//     la nouvelle. L'ancienne perd le message : DEFAUT REPRODUIT.
//   ② n436, le sol de P4 — un VRAI serveur http monte puis abattu, et
//     `bodenBesetzt` frappe dessus. Le fait est mesure, pas devine.
//   ③ n437, « le rouge dit lequel » — la sortie REELLE d'un
//     `npx vitest run` rouge, relevee le 03.09 sur une sonde jetable,
//     et les VRAIS bancs du depot lus par `startetProzess`.
//
//  POURQUOI CE BANC N'IMPORTE PAS porte.mjs : ce fichier prend la
//  fenetre MESS des sa premiere ligne executee et sort par `process.exit`
//  quand elle est tenue. C'est pour cela que les gestes reparables
//  vivent dans baumbewegung.mjs, ou un banc les atteint un par un.
//  Le CABLAGE dans porte.mjs, lui, ne se mesure que par la lecture — il
//  est verifie ici en dernier, nommement, et sans rien conclure d'autre.
//
//  CE BANC LANCE TROIS PROCESSUS EXTERNES EN TOUT, et pas un de plus :
//  le crash node de ①, puis (rejeu de 13 h, ④) un enfant MORT-NE et un
//  serveur qui VIT — la vie d'un processus est le fait meme qu'on
//  mesure, et un enfant simule n'en prouverait rien. Trois, et non un
//  par cas de test : n437 dit ce que coute la seconde maniere.
//
//  SUITE DU 03.09 A 13 h, APRES DEUX PORTES VERTES : ces Portes-la
//  n'ont pas ferme n436. Elles ont montre que le cas ne s'etait pas
//  produit. Rejoue ici, il se produit encore, deux fois — ③ le port
//  « libre » qui etait pris, ④ le serveur mort-ne pris pour le notre.
//  Les deux sont reparees dans le meme tick, et leurs preuves sont
//  vertes plus bas.
// ============================================================
import { describe, it, expect, afterAll } from "vitest";
import { spawnSync } from "node:child_process";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh); const { readFileSync, existsSync } = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import { createServer } from "node:http";
import { execPath } from "node:process";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const RACINE = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const { kopfUndSchwanz, bodenBesetzt, roteBancs, startetProzess } =
  await import("../../scripts/v10/porte/baumbewegung.mjs");

/** L'ANCIENNE regle, recopiee telle qu'elle etait dans porte.mjs jusqu'au
 *  03.09 (`ausgabe.split("\n").filter(Boolean).slice(-8).join("\n")`).
 *  Elle est ici pour PRODUIRE le defaut, pas pour le decrire. */
const alteRegel = (ausgabe) => ausgabe.split("\n").filter(Boolean).slice(-8).join("\n");

// ------------------------------------------------------------
//  ① n436 — L'EXTRAIT DU RAPPORT PERDAIT LA CAUSE
// ------------------------------------------------------------
describe("n436 ① l'extrait d'une marche ROUGE garde la TETE, qui nomme la cause", () => {
  // Un VRAI crash node, avec une VRAIE pile profonde : le message est en
  // tete, la pile en queue — exactement la forme du P4 mort dans
  // `page.goto` et du P6b de wrangler du 02.09.
  const MOTIF = "OEIL: le serveur n'a pas repondu sur http://localhost:4173";
  // Le P4 du 02.09 mourait dans `page.goto`, au fond d'une pile de
  // playwright. On la refait a la bonne PROFONDEUR : node 24 tronque
  // l'affichage d'une exception non attrapee a une dizaine de cadres, ce
  // qui ne ferait pas 20 lignes — on ecrit donc la pile nous-memes, comme
  // le fait tout organe qui rapporte son propre echec.
  const crash = spawnSync(execPath, ["-e",
    "Error.stackTraceLimit = 80;"
    + `function f(n){ if(n===0) throw new Error(${JSON.stringify(MOTIF)}); return f(n-1); }`
    + "try { f(50); } catch (e) { process.stderr.write(e.stack + \"\\n\"); process.exit(1); }"],
  { encoding: "utf8", shell: false, timeout: 30000 });
  const sortie = (crash.stdout || "") + (crash.stderr || "");

  it("le crash mesure a bien sa cause en TETE et du bruit en QUEUE (sinon le banc ne prouve rien)", () => {
    expect(sortie, "node a bien crashe").toContain(MOTIF);
    const lignes = sortie.split("\n").filter(Boolean);
    expect(lignes.length, "la pile est assez profonde pour que l'extrait doive choisir").toBeGreaterThan(24);
    expect(lignes.findIndex((l) => l.includes(MOTIF)), "la cause est dans les toutes premieres lignes").toBeLessThan(5);
  });

  it("DEFAUT REPRODUIT : l'ancienne regle (slice(-8)) perd la cause de ce crash reel", () => {
    expect(alteRegel(sortie)).not.toContain(MOTIF);
  });

  it("REPARE : le nouvel extrait garde la cause ET la queue, et DIT ce qu'il a jete", () => {
    const extrait = kopfUndSchwanz(sortie);
    const lignes = sortie.split("\n").filter(Boolean);
    expect(extrait, "la cause, perdue par l'ancienne regle").toContain(MOTIF);
    expect(extrait, "la queue, que l'ancienne regle gardait deja").toContain(lignes[lignes.length - 1]);
    expect(extrait, "la coupure ne se cache pas").toMatch(/ligne\(s\) omise\(s\) au milieu/);
  });

  it("une sortie COURTE passe ENTIERE — on ne raccourcit jamais un extrait qui tenait", () => {
    const court = ["a", "b", "c"].join("\n");
    expect(kopfUndSchwanz(court)).toBe(court);
    expect(kopfUndSchwanz("")).toBe("");
  });

  it("la forme de wrangler du 02.09 : « Common causes » ne commence plus au milieu d'une phrase", () => {
    // Reconstitution de la forme mesuree : un en-tete qui NOMME l'operation,
    // puis 30 lignes de detail. L'ancienne regle commencait apres l'en-tete.
    const wrangler = ["✘ [ERROR] A request to the Cloudflare API failed.",
      ...Array.from({ length: 30 }, (_, i) => `  detail ${i}`),
      "Common causes: ... fetch failed"].join("\n");
    expect(alteRegel(wrangler)).not.toContain("A request to the Cloudflare API failed");
    expect(kopfUndSchwanz(wrangler)).toContain("A request to the Cloudflare API failed");
  });
});

// ------------------------------------------------------------
//  ② n436 — LE SOL DE P4, MESURE SUR UN VRAI SERVEUR
// ------------------------------------------------------------
describe("n436 ② le sol de P4 : « quelqu'un tient-il deja le port ? » est un FAIT", () => {
  let serveur = null;
  afterAll(() => { if (serveur) serveur.close(); });

  it("un port que PERSONNE ne tient est libre — sinon la Porte n'oserait jamais prendre le sol", async () => {
    // 45999 : hors de la plage des organes (4173 l'Œil, 5173 vite).
    expect(await bodenBesetzt("http://127.0.0.1:45999", 800)).toBe(false);
  });

  it("un serveur VIVANT est vu — c'est l'etat ou l'Œil emprunte le serveur d'autrui", async () => {
    serveur = createServer((_, res) => { res.writeHead(200); res.end("ok"); });
    await new Promise((res) => serveur.listen(45998, "127.0.0.1", res));
    expect(await bodenBesetzt("http://127.0.0.1:45998", 2000)).toBe(true);
  });

  it("et il redevient libre quand son proprietaire le tue — le fantome du 02.09, en petit", async () => {
    await new Promise((res) => { serveur.close(res); });
    serveur = null;
    expect(await bodenBesetzt("http://127.0.0.1:45998", 800)).toBe(false);
  });
});

// ------------------------------------------------------------
//  ③ n437 — LE ROUGE DIT LEQUEL, ET UN BANC A PROCESSUS SE REJOUE
// ------------------------------------------------------------
//  SORTIE REELLE, relevee le 03.09 par `npx vitest run` sur une sonde
//  jetable rouge (scripts/v10/tmp/_tmp-echec-porte.test.js, effacee
//  depuis). Elle est recopiee ici mot pour mot : c'est la FORME que la
//  Porte doit savoir lire, et la rejouer a chaque passage de la suite
//  couterait un `npx vitest` par execution — exactement ce que n437
//  reproche a n398.
const VITEST_ROT = [
  " ❯ scripts/v10/tmp/_tmp-echec-porte.test.js (1 test | 1 failed) 9ms",
  "     × echoue expres 8ms",
  "",
  "⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯",
  "",
  " FAIL  scripts/v10/tmp/_tmp-echec-porte.test.js > sonde jetable > echoue expres",
  "AssertionError: expected 1 to be 2 // Object.is equality",
  "",
  " ❯ scripts/v10/tmp/_tmp-echec-porte.test.js:3:41",
  "      3|   it(\"echoue expres\", () => { expect(1).toBe(2); });",
  "⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯",
  "",
  " Test Files  1 failed (1)",
  "      Tests  1 failed (1)",
].join("\n");

describe("n437 ③ le rouge de P2 NOMME le banc, et un banc a processus se rejoue une fois", () => {
  it("le banc rouge est nomme depuis une sortie vitest REELLE — le 02.09 le rapport ne disait que « [2/2] »", () => {
    expect(roteBancs(VITEST_ROT)).toEqual(["scripts/v10/tmp/_tmp-echec-porte.test.js"]);
  });

  it("une sortie VERTE ne nomme personne — la garde ne se declenche pas sur un vert", () => {
    expect(roteBancs(" ✓ src/__tests__/x.test.js (5 tests) 12ms\n Test Files  1 passed (1)")).toEqual([]);
    expect(roteBancs("")).toEqual([]);
  });

  it("les couleurs du terminal ne cachent pas le nom du banc", () => {
    const esc = String.fromCharCode(27);
    expect(roteBancs(`${esc}[31m FAIL ${esc}[39m src/__tests__/a.test.js > x > y`)).toEqual(["src/__tests__/a.test.js"]);
  });

  it("n398, le banc REEL du 02.09, est bien reconnu comme lançant un processus externe", () => {
    const n398 = "src/__tests__/n398-marqueur-destructif.test.js";
    expect(existsSync(join(RACINE, n398)), "le banc mesure le 02.09 existe toujours").toBe(true);
    // Le fait, lu dans la source et non devine : ce banc EXECUTE la regle.
    expect(readFileSync(join(RACINE, n398), "utf8")).toMatch(/powershell|spawnSync/i);
    expect(startetProzess(RACINE, n398)).toBe(true);
  });

  it("un banc qui ne lance RIEN n'obtient pas de reprise — la garde reste etroite", () => {
    expect(startetProzess(RACINE, "src/__tests__/porte-lintet-keine-einwegsonden.test.js")).toBe(false);
    // 06.11.2026 : un banc PGlite appelle `db.exec(` et ne lance AUCUN processus.
    expect(startetProzess(RACINE, "src/__tests__/k3-wiedervorlage-geteilt-pglite.test.js")).toBe(false);
  });

  it("ne pas savoir se DIT : un chemin hors du depot ou illisible rend null, jamais false", () => {
    expect(startetProzess(RACINE, "src/__tests__/ce-banc-n-existe-pas.test.js")).toBe(null);
    expect(startetProzess(RACINE, "../ailleurs/x.test.js")).toBe(null);
    expect(startetProzess(RACINE, "C:/Windows/x.test.js")).toBe(null);
    expect(startetProzess(RACINE, "")).toBe(null);
  });
});

// ------------------------------------------------------------
//  LE CABLAGE DANS LA PORTE — la seule part qui ne se mesure pas, et
//  qui est donc lue. Elle est ici en dernier, et elle ne conclut rien
//  d'autre que « le geste repare est bien appele ».
// ------------------------------------------------------------
describe("le cablage de porte.mjs (lecture — porte.mjs ne s'importe pas)", () => {
  const PORTE = readFileSync(join(RACINE, "scripts", "v10", "porte", "porte.mjs"), "utf8");

  it("n436 : l'ancienne regle a DISPARU du code, et l'extrait passe par kopfUndSchwanz", () => {
    // On vise le GESTE, pas le mot : l'en-tete de porte.mjs cite
    // « slice(-8) » pour dire ce qui a ete repare, et il doit pouvoir le
    // citer. Ce qui ne doit plus exister, c'est la ligne qui le FAISAIT.
    expect(PORTE).not.toMatch(/split\("\\n"\)\.filter\(Boolean\)\.slice\(-8\)/);
    expect(PORTE).toMatch(/const queue = kopfUndSchwanz\(ausgabe\)/);
  });

  // 04.09 (K-1803) — CE BANC EST ADAPTE, PAS DESARME. Il exigeait que P4
  // prenne son sol (`bodenNehmen`, `bodenLoslassen`, « sol de P4 EMPRUNTE »).
  // Ce geste a ete RETIRE : sa premisse — « l'Œil le trouve debout, LE
  // REUTILISE » — est morte avec K-1741, et la Porte payait un vite preview
  // servi a personne tout en chassant l'Œil de son port habituel. La LECON
  // de n436 n'est pas desarmee pour autant : elle vit, mesuree et tenue par
  // un banc, dans solNehmen/portFrei/lebtNoch (baumbewegung.mjs), et c'est
  // l'Œil qui les emploie desormais. On l'affirme ici, a l'endroit meme ou
  // l'ancien geste etait exige.
  it("n436 : la lecon du sol vit toujours — mais chez l'Œil, qui prend son propre port ; P4 n'en prend plus (K-1803)", () => {
    expect(PORTE, "la Porte ne monte plus rien").not.toMatch(/const boden = await bodenNehmen\(\)/);
    expect(PORTE).not.toMatch(/solNehmen\s*\(/);
    // Et le rapport dit ce qu'il en est du sol, au lieu de se taire.
    expect(PORTE).toMatch(/rapport\.p4_boden = \{ eigen: false, grund: P4_BODEN_GRUND \}/);
    const OEIL = readFileSync(join(RACINE, "scripts", "v10", "oeil", "oeil.mjs"), "utf8");
    expect(OEIL, "les trois faits de n436 sont importes, jamais recopies")
      .toMatch(/import \{ portFrei, bodenBesetzt, lebtNoch \} from "\.\.\/porte\/baumbewegung\.mjs";/);
    expect(OEIL, "un port qui repond est a autrui : on demenage").toMatch(/il est a autrui, et son proprietaire le tue dans son finally \(n436\)/);
    expect(OEIL, "et notre vite mort-ne ne passe pas pour notre sol (n436 ②)").toMatch(/n436 ②/);
  });

  it("n437 : les bancs rouges entrent au rapport, et ceux a processus valent reprise", () => {
    expect(PORTE).toMatch(/rote_bancs/);
    expect(PORTE).toMatch(/prozess\.mit\.length/);
  });

  it("la reprise reste UNE : un seul second lancer dans `etape`", () => {
    const corps = PORTE.slice(PORTE.indexOf("function etape("), PORTE.indexOf("console.log(`PORTE V10"));
    expect(corps.match(/spawnSync\(commande, args, lauf\)/g)).toHaveLength(2);
  });
});

// ============================================================
//  LE REJEU DU REJEU (03.09, 13 h) — CE QUE LES PORTES VERTES DU MATIN
//  NE PROUVAIENT TOUJOURS PAS.
//
//  Le geste pose ce matin annonce « sol de P4 : PROPRE a la Porte » des
//  que QUELQU'UN repond sur 4173 apres le lancer de son `vite preview`.
//  Deux Portes vertes ont passe par la : elles n'ont fait que ne pas
//  rencontrer le cas. Rejoue ici avec des sockets et des processus
//  REELS, l'etat denonce se PRODUIT deux fois :
//
//   ③ un port PRIS par un socket qui accepte et se tait passait pour
//     LIBRE — `fetch` jette, l'ancienne prise lisait « libre » et
//     lancait un `--strictPort` voue a mourir. Mesure ci-dessous : le
//     bind rend EADDRINUSE la ou la frappe HTTP rend « libre ».
//
//   ④ un serveur MORT-NE passait pour le NOTRE — l'ancienne boucle ne
//     demandait qu'au PORT de repondre, jamais a notre enfant de vivre.
//     Le fantome du 02.09 revenait alors entier ET sans reprise, la
//     Porte se croyant proprietaire. Mesure ci-dessous avec un vrai
//     enfant qui meurt et un vrai serveur d'autrui qui arrive apres.
//
//  CE BANC LANCE DEUX PROCESSUS DE PLUS que le rejeu du matin (l'enfant
//  mort-ne et le serveur propre), et c'est le prix a payer : un enfant
//  simule ne prouverait rien de la vie d'un processus, qui est
//  precisement le fait mesure ici.
// ============================================================
import { createServer as tcpServer } from "node:net";
import { spawn } from "node:child_process";
const { readdirSync } = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture

const { portFrei, lebtNoch, solNehmen } = await import("../../scripts/v10/porte/baumbewegung.mjs");
const schlaf = (ms) => new Promise((res) => setTimeout(res, ms));
const toeten = (proc) => { try { if (proc && lebtNoch(proc)) proc.kill(); } catch { /* deja mort */ } };

describe("n436 ③ le port se choisit LIBRE — et « libre » est un bind, pas une reponse", () => {
  let stumm = null;
  // Un serveur MUET garde ses connexions ouvertes : `close()` attend la fin
  // des sockets et ne rendrait jamais la main. On les abat nous-memes.
  const drahte = [];
  const stummSchliessen = async () => {
    if (!stumm) return;
    const s = stumm; stumm = null;
    for (const d of drahte.splice(0)) d.destroy();
    await new Promise((res) => s.close(res));
  };
  afterAll(stummSchliessen);

  it("DEFAUT REPRODUIT : un port PRIS par un socket muet passe pour libre a la frappe HTTP", async () => {
    // Un VRAI socket, qui accepte la connexion et ne repond jamais : un
    // serveur qui monte encore, un tunnel, un vite d'autrui juste ne.
    stumm = tcpServer((d) => { drahte.push(d); /* accepte et se tait — c'est tout le defaut */ });
    await new Promise((res) => stumm.listen(45996, "127.0.0.1", res));
    expect(await bodenBesetzt("http://127.0.0.1:45996", 800),
      "la frappe HTTP dit « personne » — et elle a tort").toBe(false);
  });

  it("REPARE : le bind, lui, est un FAIT — le port pris est vu pris", async () => {
    expect(await portFrei(45996)).toBe(false);
  });

  it("et un port que personne ne tient est vu libre — sinon la Porte ne prendrait jamais son sol", async () => {
    await stummSchliessen();
    expect(await portFrei(45996)).toBe(true);
  });

  it("ne pas savoir se DIT : une adresse impossible rend null, jamais « libre »", async () => {
    expect(await portFrei(45996, "203.0.113.7", 3000)).toBe(null);
  });
});

describe("n436 ④ le sol n'est PROPRE que si NOTRE serveur vit encore", () => {
  const PORT = 45995;
  const URL_SOL = `http://127.0.0.1:${PORT}`;
  const enfants = [];
  let fremd = null;
  afterAll(async () => {
    for (const p of enfants) toeten(p);
    if (fremdTimer) clearTimeout(fremdTimer);
    if (fremd) await new Promise((res) => fremd.close(res));
  });

  /** L'ANCIENNE prise, recopiee telle qu'elle etait ce matin : elle ne
   *  demande qu'au PORT de repondre. Elle est ici pour PRODUIRE le defaut. */
  const alteNahme = async (starten) => {
    if (await bodenBesetzt(URL_SOL, 500)) return { eigen: false };
    const proc = starten();
    for (let i = 0; i < 40; i++) {
      if (await bodenBesetzt(URL_SOL, 400)) return { eigen: true, proc, pid: proc.pid };
      await schlaf(120);
    }
    return { eigen: false, proc };
  };

  /** Un enfant REEL qui meurt aussitot — c'est l'etat d'un
   *  `vite preview --strictPort` dont le port a ete pris entre-temps. */
  const totgeborener = () => {
    const p = spawn(execPath, ["-e", "process.exit(7)"], { stdio: "ignore" });
    enfants.push(p);
    return p;
  };

  // 01.10.2026 . QM3 — LE SERVEUR D AUTRUI ARRIVAIT DANS LE CAS SUIVANT.
  //  Mesure sur la suite entiere : « EADDRINUSE 127.0.0.1:45995 », exception
  //  NON RATTRAPEE, et le cas SAIN qui rougit sur « un serveur repondait deja
  //  AVANT P4 ». La cause n est pas dans l outil mesure, elle est ici : le
  //  serveur d autrui est arme par le `exit` d un enfant mort-ne, donc par un
  //  evenement qui peut tomber APRES la fin du cas qui l a demande. Il se
  //  posait alors sur le port du cas SUIVANT, qui le tenait deja.
  //  Chaque cas porte donc son NUMERO : ce qui est en vol pour un cas fini ne
  //  se pose plus, et un `listen` refuse ne devient jamais une exception nue.
  let fremdTimer = null;
  let lauf = 0;
  const fremderKommt = (nachMs, fuerLauf = lauf) => {
    fremdTimer = setTimeout(() => {
      if (fuerLauf !== lauf) return;
      const s = createServer((_, res) => { res.writeHead(200); res.end("ok"); });
      s.on("error", () => {});
      fremd = s;
      s.listen(PORT, "127.0.0.1");
    }, nachMs);
    return fremdTimer;
  };
  const fremderGeht = async () => {
    lauf += 1;
    if (fremdTimer) { clearTimeout(fremdTimer); fremdTimer = null; }
    if (!fremd) return;
    const s = fremd; fremd = null;
    await new Promise((res) => s.close(res));
  };

  // 16.09.2026 — « 250 ms » ETAIT UN PARI SUR UNE MACHINE CALME. Le serveur
  // d'autrui arrivait a 250 ms et l'enfant mort-ne devait etre mort AVANT :
  // avec quatre fenetres occupees, un `node -e process.exit(7)` met parfois plus
  // de 250 ms a seulement demarrer, et les deux assertions rougissaient sur une
  // course, pas sur un defaut (mesure : 91 puis 669 Mo libres sur 7 384). Le
  // serveur d'autrui arrive desormais A LA MORT de l'enfant — une condition,
  // pas un delai — et le scenario reste exactement celui du 02.09.
  const nachDemTod = () => {
    // Le numero est pris MAINTENANT, et non quand l enfant meurt : c est le
    // cas qui a arme le serveur d autrui qui doit le recevoir, pas celui qui
    // se trouvera la quand l enfant rendra l ame.
    const meinLauf = lauf;
    const p = totgeborener();
    p.once("exit", () => { fremderKommt(0, meinLauf); });
    return p;
  };

  it("DEFAUT REPRODUIT : l'ancienne prise declare le sol PROPRE alors que son serveur est MORT", async () => {
    const boden = await alteNahme(nachDemTod);
    expect(boden.eigen, "elle annonce la propriete...").toBe(true);
    expect(lebtNoch(boden.proc), "...d'un serveur qui n'existe plus").toBe(false);
    // Et c'est le fantome du 02.09 entier : le proprietaire REEL peut tuer
    // ce serveur sous P4, et la Porte n'aurait meme pas de reprise.
  });

  it("REPARE : solNehmen voit la mort de son enfant et rend le sol EMPRUNTE, avec le motif", async () => {
    await fremderGeht();
    // `frist` est la patience du BANC, pas une regle de l'app : sur une machine
    // chargee l'enfant met plus de 400 ms a mourir, et la prise rendait alors
    // « delai » au lieu de « MORT aussitot » — un motif faux pour un vrai fait.
    const boden = await solNehmen({ port: PORT, url: URL_SOL, starten: nachDemTod, takt: 120, frist: 4000 });
    expect(boden.eigen).toBe(false);
    expect(boden.grund).toMatch(/MORT aussitot/);
    expect(boden.grund, "et le motif nomme le defaut qu'il ferme").toContain("n436");
  });

  it("un sol qui repond DEJA reste emprunte — l'Œil le reutilisera, la Porte le DIT", async () => {
    // Ce cas monte SON serveur : il ne compte pas sur celui qu'un test
    // voisin aurait laisse debout. Un banc dont un cas depend de l'ordre
    // des autres est precisement le genre de rouge que ce fichier instruit.
    await fremderGeht();
    for (let i = 0; i < 40 && (await portFrei(PORT)) !== true; i++) await schlaf(100);
    fremd = createServer((_, res) => { res.writeHead(200); res.end("ok"); });
    await new Promise((res) => fremd.listen(PORT, "127.0.0.1", res));
    const boden = await solNehmen({ port: PORT, url: URL_SOL,
      starten: () => { throw new Error("la Porte ne doit RIEN lancer sur un sol occupe"); } });
    expect(boden.eigen).toBe(false);
    expect(boden.grund).toMatch(/repondait deja/);
  });

  it("SAIN, mesure de bout en bout : un serveur qui VIT et qui REPOND donne un sol PROPRE", async () => {
    await fremderGeht();
    for (let i = 0; i < 40 && (await portFrei(PORT)) !== true; i++) await schlaf(100);
    const boden = await solNehmen({ port: PORT, url: URL_SOL, takt: 150, frist: 500,
      starten: () => {
        const p = spawn(execPath, ["-e",
          `require("node:http").createServer((q,r)=>{r.writeHead(200);r.end("ok")}).listen(${PORT},"127.0.0.1");`
          + "setInterval(()=>{},60000);"], { stdio: "ignore" });
        enfants.push(p);
        return p;
      } });
    expect(boden.eigen, boden.grund || "").toBe(true);
    expect(lebtNoch(boden.proc), "et il vit encore quand la Porte le declare sien").toBe(true);
    expect(await portFrei(PORT), "le port est bien tenu — par nous").toBe(false);
    toeten(boden.proc);
    // Et le sol rendu redevient libre : c'est ce que le `finally` de P4 doit
    // laisser derriere lui, sans quoi la Porte fabrique le fantome suivant.
    for (let i = 0; i < 40 && (await portFrei(PORT)) !== true; i++) await schlaf(100);
    expect(await portFrei(PORT)).toBe(true);
  });
});

describe("n437, rejoue : la signature « banc a processus » reste ETROITE sur l'arbre REEL", () => {
  it("moins d'un banc sur six lance un processus — une garde qui vaudrait pour tous ne vaudrait rien", () => {
    // Le fait est releve sur les bancs REELS du depot, pas sur un echantillon :
    // une signature trop large ferait rejouer TOUT rouge de P2, ce que
    // baumbewegung.mjs interdit explicitement (« elle ne mesurerait plus rien »).
    const dossier = join(RACINE, "src", "__tests__");
    const bancs = readdirSync(dossier).filter((f) => f.endsWith(".test.js"));
    expect(bancs.length, "l'arbre reel est bien la").toBeGreaterThan(200);
    const mit = bancs.filter((f) => startetProzess(RACINE, `src/__tests__/${f}`) === true);
    expect(mit.length, "n398 en fait partie").toBeGreaterThan(0);
    expect(mit.length / bancs.length, `${mit.length}/${bancs.length} bancs lancent un processus`).toBeLessThan(0.17);
  });
});

// ------------------------------------------------------------
//  LE CABLAGE DU REJEU DE 13 h dans porte.mjs — lu, comme le reste du
//  cablage, et ne concluant rien d'autre.
// ------------------------------------------------------------
describe("le cablage du sol de P4 (lecture)", () => {
  const PORTE2 = readFileSync(join(RACINE, "scripts", "v10", "porte", "porte.mjs"), "utf8");

  // 04.09 (K-1803) — LES TROIS EXIGENCES DE CE BLOC PORTAIENT SUR UN GESTE
  // RETIRE (prendre le sol par solNehmen, abattre le lancer rate, tendre le
  // filet du Ctrl+C). Elles n'ont plus d'objet DANS LA PORTE — et c'est
  // exactement ce qu'on affirme : rien a prendre, donc rien a abattre, donc
  // rien a rattraper sur un signal. Les trois faits qu'elles gardaient sont
  // reportes chez leur nouveau porteur, l'Œil, ou ils sont ARMES.
  it("la Porte n'a plus rien a prendre, donc plus rien a abattre ni a rattraper sur un Ctrl+C", () => {
    expect(PORTE2).not.toMatch(/await solNehmen\(/);
    expect(PORTE2, "aucun abatteur de sol").not.toMatch(/function bodenLoslassen\(/);
    expect(PORTE2, "aucun filet de sortie pour un serveur").not.toMatch(/process\.on\("exit", raeumen\)/);
    expect(PORTE2, "et aucun vite preview lance").not.toMatch(/["']preview["']/);
    // La vieille boucle « quelqu'un repond ? » n'est pas revenue non plus.
    expect(PORTE2).not.toMatch(/for \(let i = 0; i < 40; i\+\+\) \{\s*if \(await bodenBesetzt/);
  });

  it("les trois gardes du sol sont ARMEES chez l'Œil, qui est desormais le seul a prendre un port pour la matrice", () => {
    const OEIL = readFileSync(join(RACINE, "scripts", "v10", "oeil", "oeil.mjs"), "utf8");
    // ① le port se choisit en le PRENANT (bind), jamais a la frappe HTTP.
    expect(OEIL).toMatch(/const libre = await portFrei\(port\);/);
    // ② un vite mort-ne ne passe pas pour notre sol.
    expect(OEIL).toMatch(/if \(!lebtNoch\(proc\)\)/);
    // ③ ce qu'on lance, on l'abat — arbre compris, sous Windows.
    expect(OEIL).toMatch(/function tuerLeServeur\(proc\)/);
    expect(OEIL).toMatch(/taskkill", \["\/PID", String\(proc\.pid\), "\/T", "\/F"\]/);
  });
});
