// ============================================================
//  VT2609 · LE DREHBUCH VERSION 3 TIENT SON CONTRAT
//
//  CE BANC NE RECOPIE PAS LE GÉNÉRATEUR : il relit le FICHIER produit
//  (docs/AUTOPILOT/VT2609/DREHBUCH-14-TAGE.json) et le confronte à des sources
//  écrites AILLEURS et par d'autres :
//    · le CONCEPT du LAUF 3 (§3 la fenêtre, §6 les quatorze chaînes et leur
//      ligne de bilan, §5 bis la règle « un geste ou un motif ») ;
//    · le SOL du monde (datensatz.json : la période, les trois actes) ;
//    · l'INVENTAIRE de l'app (APP-STRUKTUR-LAUF-3.json, 1 300 éléments) ;
//    · le fichier des MOTIFS, écrit à côté du Drehbuch.
//  Chaque fait a son témoin contraire : un banc qui ne sait que dire « oui »
//  ne dit rien.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { ankerWelt, ankerBekannt } from "./drehbuch-anker.mjs";

const lire = (p) => JSON.parse(readFileSync(new URL(p, import.meta.url), "utf8"));
const auDepot = (p) => fileURLToPath(new URL("../../../../" + p, import.meta.url));
const DREHBUCH = lire("../../../../docs/AUTOPILOT/VT2609/DREHBUCH-14-TAGE.json");
const STRUKTUR = lire("../../../../docs/AUTOPILOT/VT2609/APP-STRUKTUR-LAUF-3.json");
const MOTIVE = lire("../../../../docs/AUTOPILOT/VT2609/DECKUNG-MOTIVE-LAUF-3.json");
const DATENSATZ = lire("./datensatz.json");

/** Tous les gestes, à plat, avec leur jour et leur profil. */
const GESTEN = [];
for (const t of DREHBUCH.tage) {
  for (const [profil, liste] of Object.entries(t.profile)) {
    liste.forEach((g, index) => GESTEN.push({ ...g, tag: t.datum, profil, index }));
  }
}
const MAILLONS = GESTEN.filter((g) => g.kette);
const CHIFFRES = ["①", "②", "③", "④", "⑤", "⑥", "⑦", "⑧", "⑨", "⑩", "⑪", "⑫", "⑬", "⑭", "⑮"];

describe("VT2609 · le Drehbuch v3, la fenêtre et les actes", () => {
  it("la période du Drehbuch est celle du SOL, et le J0 est la veille du premier jour", () => {
    expect(DREHBUCH.periode).toEqual(DATENSATZ.periode);
    expect(DREHBUCH.version).toBe(3);
    const veille = new Date(`${DATENSATZ.periode.von}T00:00:00`);
    veille.setDate(veille.getDate() - 1);
    const iso = `${veille.getFullYear()}-${String(veille.getMonth() + 1).padStart(2, "0")}-${String(veille.getDate()).padStart(2, "0")}`;
    expect(DREHBUCH.j0).toBe(iso);
  });

  it("chaque jour du Drehbuch est dans la fenêtre du sol, et il y en a autant que de jours", () => {
    expect(DREHBUCH.tage.length).toBe(DATENSATZ.periode.tage);
    for (const t of DREHBUCH.tage) {
      expect(t.datum >= DATENSATZ.periode.von).toBe(true);
      expect(t.datum <= DATENSATZ.periode.bis).toBe(true);
      // témoin contraire : un jour sans acte serait un jour hors des trois phases
      expect(DATENSATZ.phasen.some((p) => t.datum >= p.von && t.datum <= p.bis)).toBe(true);
      expect(t.akt).toBeTruthy();
    }
  });

  it("le J0 ne porte AUCUN geste : il est hors de la fenêtre (c'est une lecture et une clôture)", () => {
    expect(DREHBUCH.tage.some((t) => t.datum === DREHBUCH.j0)).toBe(false);
  });

  it("aucune date de septembre ou d'octobre ne survit dans le texte d'un geste", () => {
    // La prose du cahier nommait septembre et octobre ; la fenêtre a changé.
    // Un « 24.09. » ou un « Lohn septembre » resté dans un texte enverrait la
    // recette sur un mois que le lauf ne joue pas.
    const fautifs = GESTEN.filter((g) => /\b(?:0[1-9]|[12]\d|3[01])\.(?:09|10)\.|septembre|Septembre/.test(g.text));
    expect(fautifs.map((g) => `${g.tag}|${g.profil}|${g.text.slice(0, 70)}`)).toEqual([]);
  });

  it("témoin contraire : le banc ci-dessus sait reconnaître une date de septembre quand il y en a une", () => {
    expect(/\b(?:0[1-9]|[12]\d|3[01])\.(?:09|10)\.|septembre/.test("Lohn septembre, 24.09.")).toBe(true);
  });
});

describe("VT2609 · les seize profils", () => {
  it("le Drehbuch déclare seize profils, dont le Qualitätsmanager", () => {
    expect(DREHBUCH.profile.length).toBe(16);
    expect(DREHBUCH.profile).toContain("qm");
  });

  it("le Qualitätsmanager porte vraiment des gestes, et pas seulement une place dans la liste", () => {
    const siens = GESTEN.filter((g) => g.profil === "qm");
    expect(siens.length).toBeGreaterThan(5);
    // et il tient la chaîne de la qualité, T7
    expect(siens.some((g) => g.kette === "T7")).toBe(true);
  });

  it("aucun geste n'est posé sous un profil que le Drehbuch ne déclare pas", () => {
    const inconnus = [...new Set(GESTEN.map((g) => g.profil))].filter((p) => !DREHBUCH.profile.includes(p));
    expect(inconnus).toEqual([]);
  });
});

describe("VT2609 · les quatorze chaînes transversales (concept §6)", () => {
  const attendues = Array.from({ length: 14 }, (_, i) => `T${i + 1}`);

  it("les quatorze chaînes T1 à T14 existent, et aucune autre", () => {
    const vues = [...new Set(MAILLONS.map((g) => g.kette))].sort((a, b) => Number(a.slice(1)) - Number(b.slice(1)));
    expect(vues).toEqual(attendues);
  });

  it("chaque chaîne a au moins quatre maillons : une chaîne de deux gestes ne traverse rien", () => {
    for (const k of attendues) {
      expect(MAILLONS.filter((g) => g.kette === k).length, `chaîne ${k}`).toBeGreaterThanOrEqual(4);
    }
  });

  it("chaque chaîne traverse au moins DEUX profils : c'est la définition d'une chaîne", () => {
    for (const k of attendues) {
      const profils = new Set(MAILLONS.filter((g) => g.kette === k).map((g) => g.profil));
      expect(profils.size, `chaîne ${k} : ${[...profils].join(", ")}`).toBeGreaterThanOrEqual(2);
    }
  });

  it("les rangs d'une chaîne sont 1, 2, 3 … sans trou ni doublon", () => {
    for (const k of attendues) {
      const rangs = MAILLONS.filter((g) => g.kette === k).map((g) => g.maillon).sort((a, b) => a - b);
      expect(rangs, `chaîne ${k}`).toEqual(rangs.map((_, i) => i + 1));
    }
  });

  it("LE RANG SUIT LE TEMPS : un maillon ne précède jamais son prédécesseur", () => {
    // C'est ce qui rend lisible la ligne de bilan d'une chaîne (concept §6,
    // dernière phrase : « maillons PASS, maillon rompu »). Si le ⑥ se jouait
    // avant le ⑤, « rompue au ⑤ » ne voudrait plus rien dire.
    for (const k of attendues) {
      const tri = MAILLONS.filter((g) => g.kette === k).sort((a, b) => a.maillon - b.maillon);
      for (let i = 1; i < tri.length; i++) {
        expect(tri[i].tag >= tri[i - 1].tag,
          `chaîne ${k} : le maillon ${tri[i].maillon} (${tri[i].tag}) précède le ${tri[i - 1].maillon} (${tri[i - 1].tag})`).toBe(true);
      }
    }
  });

  it("le marqueur écrit dans le texte dit le MÊME rang que le champ : une valeur, un écrivain", () => {
    const faux = MAILLONS.filter((g) => !g.text.startsWith(`${g.kette} ${CHIFFRES[g.maillon - 1]} `));
    expect(faux.map((g) => `${g.kette}/${g.maillon} : ${g.text.slice(0, 40)}`)).toEqual([]);
  });

  it("une cloche de maillon nomme un profil que le Drehbuch orchestre, et jamais celui qui l'envoie", () => {
    for (const g of MAILLONS.filter((x) => x.glocke)) {
      expect(DREHBUCH.profile, `${g.kette} ${g.maillon}`).toContain(g.glocke);
      expect(g.glocke, `${g.kette} ${g.maillon} : une cloche ne se renvoie pas à soi`).not.toBe(g.profil);
    }
  });

  it("chaque cloche attendue est relue chez son destinataire par un geste de ce profil", () => {
    const destinataires = new Set(MAILLONS.filter((g) => g.glocke).map((g) => g.glocke));
    for (const d of destinataires) {
      const relecture = GESTEN.filter((g) => g.profil === d && /^CLOCHES ·/.test(g.text));
      expect(relecture.length, `le profil ${d} reçoit des cloches mais ne les relit pas`).toBeGreaterThan(0);
    }
  });
});

describe("VT2609 · la couverture des 1 300 éléments (concept §5 bis)", () => {
  const ids = new Set(STRUKTUR.elemente.map((e) => `${e.art}:${e.id}`));
  const gedeckt = new Set();
  for (const g of GESTEN) for (const d of g.deckt || []) gedeckt.add(d);
  const motifsParId = new Map(MOTIVE.map((m) => [m.id, m]));

  // ============================================================
  //  08.10.2026 (couverture 2) — TROIS NOMBRES ÉTAIENT ÉCRITS EN DUR, ET UNE
  //  LOI ÉCRITE EN ARITHMÉTIQUE DÉRIVE ([[une-loi-ecrite-en-arithmetique-derive]]).
  //
  //  Ce banc épinglait « 1 300 éléments », « 688 fonctions » et « la photo
  //  s'arrête à la clause 485 ». Les trois étaient vrais le 08.10 à 02 h 08 et
  //  faux huit heures plus tard : l'inventaire régénéré sur la tête du lot H
  //  porte 1 415 éléments, 765 fonctions et va jusqu'à la clause 521. Un banc
  //  qui garde un chiffre périmé ne mesure plus la règle, il mesure la date de
  //  sa dernière lecture ([[un-banc-qui-garde-un-chiffre-perime]]).
  //
  //  CE QUI REMPLACE LE CHIFFRE N'EST PAS « RIEN », C'EST UN SECOND LECTEUR.
  //  L'inventaire écrit ses totaux DEUX fois, par deux chemins : la liste
  //  `elemente` et le bloc `summe`, écrit par un compteur séparé dans
  //  app-struktur.mjs. Les confronter prouve la règle sans épingler l'année :
  //  si les deux divergent, l'inventaire s'est écrit de travers, et le banc le
  //  dit. Un plancher garde en plus contre un inventaire VIDE, qui passerait
  //  toutes les égalités : zéro élément, zéro orphelin
  //  ([[une-source-absente-et-un-zero-disent-deux-choses]]).
  // ============================================================
  it("l'inventaire se compte LUI-MÊME deux fois sans se contredire, et chacun de ses éléments a un geste OU un motif, jamais aucun des deux", () => {
    // ① aucun identifiant deux fois : `art:id` est la clef, et elle est unique.
    expect(ids.size, "deux éléments portent le même art:id").toBe(STRUKTUR.elemente.length);
    // ② le bloc `summe` de l'inventaire et sa liste disent le même nombre.
    const parArt = {};
    for (const e of STRUKTUR.elemente) parArt[e.art] = (parArt[e.art] || 0) + 1;
    const clefDeSumme = { ansicht: "ansicht", "ma-tab": "maTab", "schirm-p5": "schirmP5", funktion: "funktion", komponente: "komponente", klausel: "klausel" };
    for (const [art, clef] of Object.entries(clefDeSumme)) {
      expect(STRUKTUR.summe[clef].gesamt, `l'inventaire se contredit sur l'art ${art}`).toBe(parArt[art] || 0);
    }
    // ③ et il n'est pas vide : un inventaire vide passerait les deux égalités.
    expect(ids.size, "un inventaire presque vide n'est pas une mesure de l'app").toBeGreaterThan(1000);
    const orphelins = [...ids].filter((x) => !gedeckt.has(x) && !motifsParId.has(x));
    expect(orphelins.slice(0, 20)).toEqual([]);
  });

  it("aucun élément n'a les DEUX à la fois : un geste et un motif se contrediraient", () => {
    const doubles = [...ids].filter((x) => gedeckt.has(x) && motifsParId.has(x));
    expect(doubles.slice(0, 20)).toEqual([]);
  });

  it("TOUTES les fonctions de l'app ont un geste, sauf celles qu'une DÉCISION ÉCRITE exclut", () => {
    // Une fonction se joue à l'écran : elle n'a pas de motif de « processus »
    // ni de « banc ». La SEULE exception admise est une décision écrite.
    //
    // 08.10.2026 (couverture 2) — LA LISTE DES EXCLUSIONS SE LIT CHEZ SON
    // ÉCRIVAIN. Elle ne portait que le Werksreset (décision 217) ; le registre
    // de couverture en écrit onze, par son champ `ausgelassen: {klausel,
    // motif}`, au titre de la clause 497 (« ce qui ne peut pas se faire est
    // laissé, NOMMÉ »). Les recopier ici en ferait une seconde liste à tenir,
    // et un désaccord entre les deux passerait pour une vérité : le banc lit
    // donc le registre, et il exige en plus que la décision 217 y soit TOUJOURS
    // (une exclusion antérieure au registre ne doit pas disparaître avec lui).
    const ABDECKUNG = lire("../../../../src/diagnose/seiten-abdeckung.json");
    const EXCLUES = {};
    for (const z of ABDECKUNG.zeilen || []) {
      if (z.szenario && z.ausgelassen) EXCLUES[`funktion:${z.szenario}`] = String(z.ausgelassen.klausel);
    }
    EXCLUES["funktion:BE|master|master-werksreset"] = "217";
    expect(Object.keys(EXCLUES).length, "le registre doit porter ses exclusions écrites").toBeGreaterThan(1);
    const fonctions = STRUKTUR.elemente.filter((e) => e.art === "funktion").map((e) => `funktion:${e.id}`);
    // Le nombre de fonctions n'est plus épinglé : il se CONFRONTE au compteur
    // séparé que l'inventaire écrit lui-même (voir le cas précédent).
    expect(fonctions.length).toBe(STRUKTUR.summe.funktion.gesamt);
    expect(fonctions.length, "un inventaire sans fonctions ne mesure rien").toBeGreaterThan(500);
    const sans = fonctions.filter((x) => !gedeckt.has(x));
    // chaque fonction sans geste est exactement une des exclusions nommées…
    expect(sans.sort()).toEqual(Object.keys(EXCLUES).sort());
    // … et elle porte le motif de SA décision, pas un autre.
    for (const [id, decision] of Object.entries(EXCLUES)) {
      const m = motifsParId.get(id);
      expect(m, `${id} doit porter son motif`).toBeTruthy();
      expect(m.motif).toBe("ausgeschlossen");
      expect(m.decision).toBe(decision);
    }
  });

  it("tout motif appartient à la liste FERMÉE de quatre, et un `teil-von` nomme une cible qui a un geste", () => {
    const permis = new Set(["prozess", "banc", "ausgeschlossen", "teil-von"]);
    for (const m of MOTIVE) {
      expect(permis, `motif de ${m.id}`).toContain(m.motif);
      expect(m.texte, `${m.id} : un motif sans texte ne motive rien`).toBeTruthy();
      if (m.motif === "teil-von") expect(gedeckt, `${m.id} → ${m.cible}`).toContain(m.cible);
      if (m.motif === "banc") expect(m.banc, `${m.id} : un motif « banc » doit NOMMER son banc`).toBeTruthy();
      if (m.motif === "ausgeschlossen") expect(m.decision, `${m.id} : une exclusion doit nommer sa décision`).toBeTruthy();
    }
  });

  it("un geste qui nomme un élément le nomme sous la forme art:id d'un art connu", () => {
    const arts = new Set(STRUKTUR.elemente.map((e) => e.art));
    for (const x of gedeckt) {
      const art = String(x).split(":")[0];
      expect(arts, `${x} : art inconnu`).toContain(art);
    }
  });

  // 08.10.2026 (relecture de la phase 0) — L'ART NE SUFFIT PAS, L'IDENTIFIANT
  // COMPTE. Le cas ci-dessus ne lisait que le PRÉFIXE : un geste pouvait donc
  // couvrir un élément que l'inventaire ne contient pas, et rien ne le disait.
  // Il y en a quatre, et ils ne sont PAS une faute : l'inventaire est une PHOTO
  // prise le 08.10 à 02 h 08, arrêtée à la clause 485, et le registre des
  // ordres a continué. Un geste qui couvre une clause plus récente que la photo
  // est un bien. Mais l'aveu ne vivait que dans un `console.log` du générateur,
  // qui disparaît avec la sortie du terminal : ici il devient une DETTE
  // NOMMÉE, et la liste ne peut plus grandir en silence
  // ([[une-source-absente-et-un-zero-disent-deux-choses]]).
  // 08.10.2026 (couverture 2) — LA DERNIÈRE CLAUSE DE LA PHOTO ÉTAIT ÉCRITE EN
  // DUR ELLE AUSSI (« la photo s'arrête à la clause 485 »), et avec elle la
  // liste des quatre dettes. L'inventaire régénéré va jusqu'à la 521 : les
  // quatre dettes sont désormais DANS la photo, et la liste en dur rendait le
  // banc rouge pour un rattrapage réussi. La RÈGLE, elle, ne change pas et
  // c'est elle qu'on écrit : un geste peut couvrir une clause plus récente que
  // la photo — c'est un bien — mais JAMAIS un identifiant que le registre des
  // ordres ne porte pas, et jamais un élément d'un autre art.
  it("un geste ne couvre hors de la photo que des clauses POSTÉRIEURES à elle, et chacune existe vraiment au registre", () => {
    const hors = [...gedeckt].filter((x) => !ids.has(x)).sort();
    const WORTLAUT = readFileSync(auDepot("docs/ANFORDERUNGEN-WORTLAUT.md"), "utf8");
    // La dernière clause que la photo porte : lue dans la photo, jamais écrite.
    const num = STRUKTUR.elemente.filter((e) => e.art === "klausel").map((e) => Number(e.id)).filter((n) => !Number.isNaN(n));
    expect(num.length, "la photo doit porter des clauses").toBeGreaterThan(100);
    const derniere = Math.max(...num);
    for (const x of hors) {
      // ① seule une CLAUSE peut être hors de la photo : une vue, un onglet, un
      // écran P5, une fonction ou un composant hors inventaire serait un
      // fantôme, et le geste le couvrirait pour rien.
      expect(x.split(":")[0], `${x} : seul un art « klausel » peut être hors de la photo`).toBe("klausel");
      // ② elle est POSTÉRIEURE à la photo : une clause antérieure et absente
      // voudrait dire que la photo en a perdu une.
      const n = Number(x.split(":")[1]);
      expect(n, `${x} doit être postérieure à la dernière clause de la photo (${derniere})`).toBeGreaterThan(derniere);
      // ③ et elle existe au registre des ordres, pas seulement dans un geste.
      expect(new RegExp(`\\(${n}[),\\s]`).test(WORTLAUT), `${x} : aucune clause de ce numéro dans ANFORDERUNGEN-WORTLAUT.md`).toBe(true);
    }
  });

  it("témoin contraire : un identifiant qui n'est NI dans la photo NI une clause du registre serait vu", () => {
    const WORTLAUT = readFileSync(auDepot("docs/ANFORDERUNGEN-WORTLAUT.md"), "utf8");
    expect(ids.has("klausel:9999")).toBe(false);
    expect(/\(9999[),\s]/.test(WORTLAUT)).toBe(false);
  });

  it("le fichier des motifs porte une file par clef : aucun identifiant deux fois, aucun motif sur un élément que l'inventaire ne contient pas", () => {
    // `new Map(MOTIVE.map(...))` écrase en silence un doublon : la clef perdrait
    // un écrivain ([[une-file-par-cle-tous-les-ecrivains]]). Et un motif posé
    // sur un identifiant absent de l'inventaire excuserait un fantôme.
    const vus = new Set(); const doubles = [];
    for (const m of MOTIVE) { if (vus.has(m.id)) doubles.push(m.id); vus.add(m.id); }
    expect(doubles).toEqual([]);
    expect(MOTIVE.filter((m) => !ids.has(m.id)).map((m) => m.id)).toEqual([]);
    expect(MOTIVE.length).toBe(vus.size);
  });

  it("un motif « banc » nomme un banc QUI EXISTE sur le disque — un nom de leçon n'est pas un fichier", () => {
    // LE DÉFAUT QUE CE CAS GARDE. La clause 308 portait
    // « src/__tests__/banc-cascade-css-hors-ligne », qui est le nom de la LEÇON
    // en mémoire, pas un chemin : aucun fichier de ce nom n'existe. Le cas
    // d'à côté ne vérifiait que la PRÉSENCE du champ, jamais sa vérité ; un
    // motif « banc » dont le banc est introuvable dit seulement qu'on a cru
    // prouver quelque part ([[un-banc-cite-sa-source]]).
    const manquants = [];
    for (const m of MOTIVE.filter((x) => x.motif === "banc")) {
      const chemins = [...String(m.banc).matchAll(/(src\/[\w./-]*?\.test\.(?:js|jsx|mjs))/g)].map((x) => x[1]);
      if (!chemins.length) { manquants.push(`${m.id} : « ${m.banc} » ne nomme aucun chemin de banc`); continue; }
      for (const c of chemins) if (!existsSync(auDepot(c))) manquants.push(`${m.id} : ${c} absent du disque`);
    }
    expect(manquants).toEqual([]);
  });

  it("témoin contraire : le garde ci-dessus sait reconnaître un banc absent et un nom de leçon", () => {
    const chemins = (s) => [...String(s).matchAll(/(src\/[\w./-]*?\.test\.(?:js|jsx|mjs))/g)].map((x) => x[1]);
    expect(chemins("src/__tests__/banc-cascade-css-hors-ligne (le balayage du conteneur)")).toEqual([]);
    expect(chemins("src/__tests__/ce-banc-n-existe-pas.test.js")).toEqual(["src/__tests__/ce-banc-n-existe-pas.test.js"]);
    expect(existsSync(auDepot("src/__tests__/ce-banc-n-existe-pas.test.js"))).toBe(false);
    expect(existsSync(auDepot("src/__tests__/wortlaut-308-die-textspalte-hat-wieder-einen-boden.test.js"))).toBe(true);
  });

  it("le Werksreset porte son motif d'exclusion, et aucun geste ne le joue", () => {
    const m = motifsParId.get("funktion:BE|master|master-werksreset");
    expect(m, "la sortie d'usine doit porter un motif, jamais un geste").toBeTruthy();
    expect(m.motif).toBe("ausgeschlossen");
    expect(m.decision).toBe("217");
    expect([...gedeckt]).not.toContain("funktion:BE|master|master-werksreset");
  });

  it("le Werksreset et le cleanup ne sont pas des gestes du lauf", () => {
    // La phrase qui DIT qu'ils ne sont pas joués n'est pas un geste qui les
    // joue : elle est au contraire ce qu'on veut lire. On écarte donc les
    // textes qui portent cette dénégation, et on cherche le reste. La
    // précédence du premier écrit de ce banc était fausse (l'exemption ne
    // s'appliquait qu'à la branche du cleanup) et deux faux rouges passaient ;
    // mais l'un des deux n'était pas faux, et c'est lui qui a fait trouver que
    // la passe de couverture emportait le Werksreset avec les fonctions de la
    // Diagnose du Master.
    const nomme = (t) => /werksreset|sortie d'usine|\bcleanup\b/i.test(t);
    const nie = (t) => /ne sont pas des gestes|pas joué|pas jouée|restent|Ni Werksreset|hors du lauf/i.test(t);
    const interdits = GESTEN.filter((g) => nomme(g.text) && !nie(g.text));
    expect(interdits.map((g) => `${g.tag}|${g.profil}|${g.text.slice(0, 80)}`)).toEqual([]);
  });

  it("témoin contraire : la dénégation elle-même est bien reconnue, et un vrai geste ne l'est pas", () => {
    const nomme = (t) => /werksreset|sortie d'usine|\bcleanup\b/i.test(t);
    const nie = (t) => /ne sont pas des gestes|pas joué|pas jouée|restent|Ni Werksreset|hors du lauf/i.test(t);
    expect(nomme("Werksreset ausführen") && !nie("Werksreset ausführen")).toBe(true);
    expect(nomme("Ni Werksreset ni cleanup : les données du lauf restent")
      && !nie("Ni Werksreset ni cleanup : les données du lauf restent")).toBe(false);
  });
});

describe("VT2609 · les ancres", () => {
  it("une ancre seulement PROPOSÉE n'est jamais écrite sous `anker`", () => {
    const vorschlaege = lire("../../../../docs/AUTOPILOT/VT2609/DREHBUCH-ANKER-VORSCHLAEGE.json");
    const proposees = new Set(vorschlaege.vorschlaege.map((v) => v.anker));
    for (const g of GESTEN) {
      for (const a of g.anker || []) {
        expect(proposees, `${g.tag}|${g.profil} : ${a} est une proposition et se lit comme une ancre`).not.toContain(a);
      }
    }
  });

  it("témoin contraire : les propositions existent bien, et elles sont écrites sous `ankerVorschlag`", () => {
    const avec = GESTEN.filter((g) => g.ankerVorschlag && g.ankerVorschlag.length);
    expect(avec.length).toBeGreaterThan(0);
  });

  // ------------------------------------------------------------
  //  LES GABARITS DE FAMILLE (08.10.2026, passe ANCRES 3)
  //
  //  L'app écrit certaines ancres en les CONSTRUISANT : une par entrée du menu
  //  (`"menue-eintrag-"+id`, src/legacy/App.jsx:5262), une par onglet du
  //  Mitarbeiter (`"ma-tab-"+id`, App.jsx:19327), une par zone de refus d'une
  //  NamensWahl (`${anker}-refus`, NamensWahl.jsx:274). Le balayage des
  //  littéraux ne les voit pas, et `drehbuch-anker.mjs` lit donc aussi la
  //  partie FIXE de ces expressions. Ce garde-fou a un prix — il confirme une
  //  FAMILLE, pas un membre — et les deux témoins ci-dessous mesurent où
  //  s'arrête sa permissivité : sans eux il garderait tout, donc rien
  //  ([[garde-fou-cache-manque]]).
  // ------------------------------------------------------------
  it("un gabarit confirme un membre de sa famille, et la famille est lue chez son producteur", () => {
    const { set, gabarit } = ankerWelt(auDepot(""));
    expect(gabarit.praefixe, "le préfixe des entrées du menu").toContain("menue-eintrag-");
    expect(gabarit.praefixe, "celui des onglets du Mitarbeiter").toContain("ma-tab-");
    expect(gabarit.suffixe, "le suffixe de refus d'une NamensWahl").toContain("-refus");
    expect(ankerBekannt("menue-eintrag-plan", set, gabarit)).toBe(true);
    expect(ankerBekannt("ma-tab-plan", set, gabarit)).toBe(true);
    expect(set.has("k2-gemeldet"), "la base du refus est elle-même une ancre connue").toBe(true);
    expect(ankerBekannt("k2-gemeldet-refus", set, gabarit)).toBe(true);
  });

  it("témoin contraire : ni le préfixe nu, ni un suffixe sur une base inconnue, ni une famille à un seul séparateur", () => {
    const { set, gabarit } = ankerWelt(auDepot(""));
    expect(ankerBekannt("menue-eintrag-", set, gabarit), "le préfixe nu n'est pas une ancre").toBe(false);
    expect(set.has("jamais-ecrit-nulle-part"), "la base du témoin n'existe nulle part").toBe(false);
    expect(ankerBekannt("jamais-ecrit-nulle-part-refus", set, gabarit), "un suffixe sur une base inconnue ne confirme rien").toBe(false);
    // `dokument-` est une famille de l'app à UN seul séparateur : trop large
    // pour confirmer quoi que ce soit, donc elle n'est pas retenue.
    expect(gabarit.praefixe).not.toContain("dokument-");
    expect(ankerBekannt("dokument-nimportequoi", set, gabarit)).toBe(false);
  });

  it("les vues du menu et les onglets du Mitarbeiter sont CONFIRMÉS, et plus seulement proposés", () => {
    const vorschlaege = lire("../../../../docs/AUTOPILOT/VT2609/DREHBUCH-ANKER-VORSCHLAEGE.json");
    const proposees = vorschlaege.vorschlaege.map((v) => v.anker);
    expect(proposees.filter((a) => a.startsWith("navg.") || a.startsWith("ma-tab."))).toEqual([]);
    const ancres = GESTEN.flatMap((g) => g.anker || []);
    expect(ancres.filter((a) => a.startsWith("menue-eintrag-")).length, "les entrées du menu sont jouées par leur ancre d'item").toBeGreaterThan(0);
    expect(ancres.filter((a) => a.startsWith("ma-tab-")).length, "les onglets du Mitarbeiter aussi").toBeGreaterThan(0);
  });

  it("chaque ancre encore PROPOSÉE est nommée à la coordination, avec l'endroit où elle manque", () => {
    const vorschlaege = lire("../../../../docs/AUTOPILOT/VT2609/DREHBUCH-ANKER-VORSCHLAEGE.json");
    const fehlen = lire("../../../../docs/AUTOPILOT/VT2609/ANKER-FEHLEN-FUER-KOORDINATION.json");
    const nommees = new Set(Object.keys(fehlen.absentes || {}));
    const orphelines = vorschlaege.vorschlaege.map((v) => v.anker).filter((a) => !nommees.has(a));
    expect(orphelines, "une proposition sans son manque écrit est un manque qui se tait").toEqual([]);
    // Un manque sans adresse ne se répare pas : chaque absence dit OÙ.
    for (const [nom, e] of Object.entries(fehlen.absentes || {})) {
      expect(typeof e.ou === "string" && e.ou.length > 20, `${nom} : le manque doit nommer son endroit`).toBe(true);
    }
  });
});

describe("VT2609 · les gestes BLOCKED de septembre deviennent jouables", () => {
  const texte = GESTEN.map((g) => `${g.tag}|${g.profil}|${g.text}`).join("\n");

  it("l'AU arrive au J+3, et le jour nommé est bien trois jours après la Krankmeldung du sol", () => {
    const au = GESTEN.find((g) => /AU/.test(g.text) && /J\+3/.test(g.text) && g.kette === "T5");
    expect(au, "le maillon de l'AU au J+3 existe").toBeTruthy();
    // La Krankmeldung la plus ancienne du sol, et son J+3 : le geste doit
    // tomber ce jour-là, sinon le palier « ERINNERT · 3 TAGE » n'existe pas.
    const krank = Object.entries(DATENSATZ.kalender.mitarbeiter)
      .flatMap(([maId, k]) => k.abwesenheit.filter((a) => a.typ === "krank").map((a) => ({ maId, von: a.von })))
      .sort((a, b) => (a.von < b.von ? -1 : 1))[0];
    const d = new Date(`${krank.von}T00:00:00`);
    d.setDate(d.getDate() + 3);
    const j3 = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    expect(au.tag, `la Krankmeldung la plus ancienne est celle de ${krank.maId} au ${krank.von}`).toBe(j3);
    expect(j3 <= DATENSATZ.periode.bis, "le J+3 doit tomber DANS la fenêtre").toBe(true);
  });

  it("l'Ausfall de M13 tombe un jour où le sol lui donne une Schicht", () => {
    const ausfall = GESTEN.find((g) => /Ausfall de M13/.test(g.text));
    expect(ausfall, "le geste de l'Ausfall de M13 existe").toBeTruthy();
    const schicht = DATENSATZ.kalender.mitarbeiter.m13.sonder.find((s) => s.datum === ausfall.tag);
    expect(schicht, `M13 n'a aucune Schicht le ${ausfall.tag} : l'Ausfall serait BLOCKED comme en septembre`).toBeTruthy();
  });

  it("la Rechnung de B07 est POSÉE avant qu'on essaie de la storner puis de la rattacher", () => {
    expect(/RE-VT2609-9007-S est POSÉE/.test(texte)).toBe(true);
    expect(/STORNÉE/.test(texte)).toBe(true);
  });

  it("aucune Kraftstoff-Anfrage ne tombe un jour où son homme n'a pas de Schicht au sol", () => {
    const anfragen = GESTEN.filter((g) => /Kraftstoff-Anfrage nr \d+/.test(g.text) && g.ref && g.ref.maId);
    expect(anfragen.length, "le monde porte bien des Anfragen").toBeGreaterThan(10);
    const fautives = anfragen.filter((g) => {
      const kal = DATENSATZ.kalender.mitarbeiter[g.ref.maId];
      if (!kal) return true;
      const travaille = kal.sonder.some((s) => s.datum === g.tag) || (kal.ausgleich || []).some((a) => a.datum === g.tag);
      return !travaille;
    });
    expect(fautives.map((g) => `${g.tag}|${g.ref.maId}|${g.text.slice(0, 60)}`)).toEqual([]);
  });

  it("il n'y a aucun Feiertag dans la fenêtre, et aucun geste n'en nomme un comme s'il en existait", () => {
    expect(DATENSATZ.zuschlaege.feiertage).toEqual([]);
    const fautifs = GESTEN.filter((g) => /Feiertag \(FZ\)|Feiertag :/.test(g.text));
    expect(fautifs.map((g) => `${g.tag}|${g.text.slice(0, 60)}`)).toEqual([]);
  });

  // ============================================================
  //  08.10.2026 (jour 1 et soir) — LES KFZ-KOSTEN NE SE JOUENT PAS LE JOUR OÙ
  //  LE SOL N'EN POSE AUCUN.
  //  Les maillons T10 ② (saisie) et ③ (affectation « le jour même ») étaient
  //  rangés au 26.11, où le sol n'en porte pas une seule : ils jouaient un
  //  objet avant le jour où il existe, et le ③ affectait des positions que
  //  personne n'avait posées. Ce cas garde la correction.
  // ============================================================
  it("un maillon qui saisit ou affecte des Kfz-Kosten tombe un jour où le sol en porte", () => {
    const joursDuSol = new Set(DATENSATZ.kfzKosten.map((k) => k.datum));
    expect(joursDuSol.size, "le sol porte bien des Kfz-Kosten").toBeGreaterThan(1);
    const maillons = MAILLONS.filter((g) => /Kfz-Kosten/.test(g.text));
    expect(maillons.length, "la chaîne T10 porte bien des maillons de Kfz-Kosten").toBeGreaterThan(1);
    const fautifs = maillons.filter((g) => !joursDuSol.has(g.tag));
    expect(fautifs.map((g) => `${g.tag}|${g.kette}·${g.maillon}|${g.text.slice(0, 50)}`)).toEqual([]);
  });

  it("témoin contraire : le garde ci-dessus verrait bien un jour que le sol ne porte pas", () => {
    const joursDuSol = new Set(DATENSATZ.kfzKosten.map((k) => k.datum));
    expect(joursDuSol.has(DREHBUCH.periode.von), "le sol ne pose aucun Kfz-Kosten le premier jour — c'était la faute").toBe(false);
  });
});

// ============================================================
//  08.10.2026 (jour 1 et soir) — LA CHARGE DE L'ACTE 1 EST NIVELÉE, ET ELLE
//  DOIT LE RESTER.
//
//  CE QUI A ÉTÉ MESURÉ, ET CORRIGÉ. Le 26.11 portait 161 gestes contre 85 au
//  dimanche 29.11. Trois causes, chacune nommée à sa place : dix-sept maillons
//  de chaîne rangés au premier jour sans qu'un fait les y retienne
//  (drehbuch-ketten.mjs), un compteur de charge qui partait de zéro sur une
//  balance déjà chargée, et une unité de poids qui comptait les fonctions au
//  lieu des gestes (drehbuch-abdeckung.mjs). Après correction : 125, 125, 124,
//  124, 124.
//
//  LE PLANCHER EST ARITHMÉTIQUE, ET CE BANC NE PRÉTEND PAS LE FRANCHIR. L'acte
//  1 porte 622 gestes sur cinq jours, soit 124,4 par jour nivelé : aucun
//  rangement ne descend sous cette moyenne tant que la passe de régression
//  reste enfermée dans l'acte 1 par le concept §10 point 5. Ce banc garde donc
//  l'ÉCART à la moyenne, et jamais un chiffre
//  ([[un-banc-qui-garde-un-chiffre-perime]]).
// ============================================================
describe("VT2609 · la charge des jours de l'acte 1 (concept §10 point 5)", () => {
  const ACTE_1 = DREHBUCH.tage[0].akt;
  const parJour = DREHBUCH.tage.map((t) => ({ tag: t.datum, akt: t.akt,
    n: Object.values(t.profile).reduce((s, g) => s + g.length, 0) }));
  const acte1 = parJour.filter((x) => x.akt === ACTE_1);
  const moyenne = acte1.reduce((s, x) => s + x.n, 0) / acte1.length;
  const ECART_MAX = 6;

  it("l'acte 1 compte bien cinq jours, et chacun porte des gestes", () => {
    expect(acte1.length).toBe(5);
    for (const x of acte1) expect(x.n, `${x.tag} est vide`).toBeGreaterThan(0);
  });

  it("aucun jour de l'acte 1 ne s'écarte de plus de six gestes de la moyenne de l'acte", () => {
    for (const x of acte1) {
      expect(Math.abs(x.n - moyenne), `${x.tag} : ${x.n} gestes contre une moyenne de ${Math.round(moyenne)} — la balance de drehbuch-abdeckung.mjs ne voit plus la charge du jour`).toBeLessThanOrEqual(ECART_MAX);
    }
  });

  it("témoin contraire : le garde ci-dessus reconnaîtrait bien le déséquilibre d'avant (161 contre 85)", () => {
    const avant = [161, 135, 117, 85, 124];
    const m = avant.reduce((s, n) => s + n, 0) / avant.length;
    expect(Math.max(...avant.map((n) => Math.abs(n - m)))).toBeGreaterThan(ECART_MAX);
  });

  it("le jour le plus chargé de tout le lauf est un jour de l'acte 1, et il ne dépasse pas la moyenne de l'acte de plus de six", () => {
    // Si un jour des actes 2 ou 3 devenait le plus chargé, c'est qu'un geste de
    // la passe de régression y aurait été déplacé — ce que le concept §10
    // point 5 interdit.
    const plusCharge = parJour.reduce((a, b) => (b.n > a.n ? b : a));
    expect(plusCharge.akt).toBe(ACTE_1);
    expect(plusCharge.n - moyenne).toBeLessThanOrEqual(ECART_MAX);
  });
});
