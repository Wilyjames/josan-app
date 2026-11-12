// ============================================================
//  SIM5 · A14 — LA PORTE QUI ABZEICHNET UN PUNKT DE LA CHECKLISTE.
//
//  Wortlaut, note 29, amendée le 22.10.2026 sur la parole de le propriétaire, donnée
//  directement : « oui, la personne qui a contrôlé peut cocher elle-même dans
//  l'app avec son nom et l'heure ».
//
//  L'écran est livré (0c78f780f) et il NE PEUT PAS écrire : son propre banc
//  lui interdit `new Date(` et tout `Repository`. Tout ce que l'amendement
//  promet — le nom, l'heure, le rôle, la trace d'une reprise, le Verlauf —
//  dépend donc entièrement de CETTE porte. Si elle ne pose pas l'heure,
//  l'heure n'existe nulle part, et une case cochée sans heure ne satisfait
//  pas la note 29.
//
//  CE BANC EST LE ROUGE D'ABORD (§9 de la campagne) : il est écrit avant la
//  porte et il échoue tant qu'elle n'existe pas.
//
//  DEUX ÉTAGES, parce que la coche traverse deux maisons :
//    LA PORTE  — le vrai `lib/storage.js` en mémoire (MEM/DEMO), le vrai
//                journal, les vrais droits. Rien n'est bouchonné : on mesure
//                la règle, pas un décor.
//    LE FIL    — la source de l'écran et celle du module qui le monte : la
//                clé de rangement, le droit sous lequel le geste passe, et
//                l'absence de porte improvisée dans la vue.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { readFileSync } from "node:fs";

vi.mock("../../../supabase.js", () => ({
  supabase: null, IST_STAGING: false, UMGEBUNG: "test",
  sitzungOertlichSchliessen: () => {},
}));

const { MEM, setDemo, sSet, sGet } = await import("../../../lib/storage.js");
const { AKTEN_KEY } = await import("../../../lib/akte.js");
const { setVerlaufAkteur, verlaufListe } = await import("../../../lib/verlauf.js");
const { aktenRepository } = await import("../repository.js");
const L = await import("../../../lib/checkliste.js");
const { emptyBlock } = await import("../../../lib/woche.js");

const SRC_SCHIRME = readFileSync("src/modules/phasec/PhaseCSchirme.jsx", "utf8");
const SRC_JSX = readFileSync("src/modules/projekte/components/Checkliste.jsx", "utf8");
const SRC_PORTE = readFileSync("src/modules/projekte/repository.js", "utf8");
const SRC_LOGIK = readFileSync("src/lib/checkliste.js", "utf8");

const NR = "AKTE-2026-0007";
const CHEF = { name: "Nom Prénom", rolle: "Bauleiter", drole: "projektmanager" };
const DROIT = { drole: "projektmanager" };

/** Le dossier, seul dans son registre. */
async function dossier(pruefungen) {
  await sSet(AKTEN_KEY, { eintraege: [{
    nummer: NR, schluessel: ["a:a-4103"], baustelle: "Köln Süd",
    ...(pruefungen ? { pruefungen } : {}),
  }] });
}
const lire = async () => {
  const r = await sGet(AKTEN_KEY, null);
  return (r.eintraege.find((e) => e.nummer === NR) || {}).pruefungen || null;
};

beforeEach(async () => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  setVerlaufAkteur(CHEF);
});

// ------------------------------------------------------------
describe("A14 ① · la porte existe, et le balayeur peut la voir", () => {
  it("elle est une méthode d'un repository exporté, pas une fonction de module", () => {
    // Le piège ③ du contrat, payé sur ABW-CHAT-203-01 : Gate Sweep résout les
    // méthodes d'un objet `…Repository` exporté. Une écriture sortie dans une
    // fonction de module fait lire « Nur Lesen » à la porte — sept contrôles
    // étaient passés `gruen → ohne` ce jour-là.
    expect(typeof aktenRepository.punktGeprueft, "aktenRepository.punktGeprueft").toBe("function");
    const m = /\n\s*async punktGeprueft\(([^\n]*)\)\s*\{/.exec(SRC_PORTE);
    expect(m, "sa signature tient sur UNE ligne — le balayeur découpe la porte à partir d'elle").toBeTruthy();
  });
});

// ------------------------------------------------------------
describe("A14 ② · QUI HORODATE : la porte, et elle seule", () => {
  it("elle pose l'heure elle-même, et la vue n'en pose aucune", async () => {
    await dossier(null);
    const avant = Date.now();
    await aktenRepository.punktGeprueft(NR, "A.2.1", true, DROIT);
    const p = (await lire())["A.2.1"];
    expect(p.geprueft).toBe(true);
    expect(typeof p.geprueftAm, "l'heure est posée ICI").toBe("string");
    const t = Date.parse(p.geprueftAm);
    expect(Number.isNaN(t), "et c'est une vraie date").toBe(false);
    expect(t).toBeGreaterThanOrEqual(avant - 1000);
    // L'écran s'interdit de s'horodater : c'est ce qui sépare « une personne
    // coche » de « l'application fabrique une attestation ».
    expect(SRC_JSX, "une vue qui s'horodate fabrique une attestation").not.toMatch(/new Date\(/);
  });

  it("le nom et le rôle viennent de la SESSION, jamais d'un argument d'écran", async () => {
    await dossier(null);
    // Un appelant qui se déclare autrement ne choisit pas qui a contrôlé.
    await aktenRepository.punktGeprueft(NR, "A.2.1", true, { ...DROIT, akteur: "Quelqu'un d'autre" });
    const p = (await lire())["A.2.1"];
    expect(p.geprueftVon, "la session d'abord").toBe(CHEF.name);
    expect(p.rolle).toBe(CHEF.rolle);
  });
});

// ------------------------------------------------------------
describe("A14 ③ · une reprise GARDE SA TRACE", () => {
  it("décocher n'efface ni qui avait coché ni quand", async () => {
    await dossier(null);
    await aktenRepository.punktGeprueft(NR, "A.3.2", true, DROIT);
    const pose = (await lire())["A.3.2"];
    // 24.10.2026, ORDRE DE LE PROPRIÉTAIRE (hotfix) : le Teamleiter perd `projekte` (roles.js
    // l.1575, metier du Projektmanager), et `punktGeprueft` demande CE domaine
    // (projekte/repository.js l.205). Le SECOND ACTEUR de cette clause devient donc
    // le Projektmanager : ce que la clause mesure — « decocher n efface ni qui avait
    // coche ni quand » — ne depend pas de QUEL profil decoche, mais du fait qu un
    // AUTRE que le premier le fasse. Le refus du Teamleiter est mesure juste apres.
    setVerlaufAkteur({ name: "Autre Nom", rolle: "Projektmanager", drole: "projektmanager" });
    await aktenRepository.punktGeprueft(NR, "A.3.2", false, { drole: "projektmanager" });
    const p = (await lire())["A.3.2"];
    expect(p.geprueft).toBe(false);
    // Le refus du Teamleiter, mesure ici meme : `aktenRolle` (repository.js l.124)
    // lit la ROLE DE LA SESSION en premier, donc la session change aussi.
    setVerlaufAkteur({ name: "TL", rolle: "Teamleiter", drole: "teamleiter" });
    await expect(aktenRepository.punktGeprueft(NR, "A.3.2", true, { drole: "teamleiter" }))
      .rejects.toThrow();
    expect(p.geprueftVon, "l'aller reste").toBe(CHEF.name);
    expect(p.geprueftAm, "et son heure aussi").toBe(pose.geprueftAm);
    expect(p.zurueckVon, "la reprise se nomme").toBe("Autre Nom");
    expect(typeof p.zurueckAm).toBe("string");
  });
});

// ------------------------------------------------------------
describe("A14 ④ · les contrôles que le balayeur posera", () => {
  it("WRONG ACTOR — sans le droit d'écrire, elle refuse et n'écrit rien", async () => {
    await dossier(null);
    setVerlaufAkteur({ name: "Qui Passe", rolle: "Fahrer", drole: "fahrer" });
    await expect(aktenRepository.punktGeprueft(NR, "A.2.1", true, { drole: "fahrer" })).rejects.toThrow();
    expect(await lire(), "un refus n'écrit pas").toBe(null);
  });

  it("IDEMPOTENCE — deux fois le même état n'écrit qu'une fois et ne journalise qu'une fois", async () => {
    await dossier(null);
    await aktenRepository.punktGeprueft(NR, "A.2.1", true, DROIT);
    const une = (await lire())["A.2.1"];
    const n1 = (await verlaufListe()).filter((e) => e.aktion === "checkliste_punkt_geprueft").length;
    await aktenRepository.punktGeprueft(NR, "A.2.1", true, DROIT);
    const deux = (await lire())["A.2.1"];
    expect(deux.geprueftAm, "la seconde ne réhorodate pas").toBe(une.geprueftAm);
    const n2 = (await verlaufListe()).filter((e) => e.aktion === "checkliste_punkt_geprueft").length;
    expect(n2, "ni une seconde ligne au journal").toBe(n1);
  });

  it("AUDIT — aucune écriture muette (n°158) : le Verlauf porte le point et l'acteur", async () => {
    await dossier(null);
    await aktenRepository.punktGeprueft(NR, "A.2.1", true, DROIT);
    const l = (await verlaufListe()).filter((e) => e.aktion === "checkliste_punkt_geprueft");
    expect(l.length).toBe(1);
    expect(l[0].akteur).toBe(CHEF.name);
    expect(JSON.stringify(l[0])).toContain("A.2.1");
  });

  it("un dossier inconnu est refusé — on ne coche pas une Akte qui n'existe pas", async () => {
    await dossier(null);
    await expect(aktenRepository.punktGeprueft("AKTE-2026-9999", "A.2.1", true, DROIT)).rejects.toThrow();
  });

  it("ses refus sont des phrases CONSTANTES — sans quoi tt() ne les traduit pas", () => {
    // `geste()`/`schreibFehlerText` passent `e.message` à `tt()`. Un message
    // interpolé n'est une clé d'aucun dictionnaire : le refus sortirait en
    // allemand nu devant celui qui ne le lit pas.
    const bloc = SRC_PORTE.slice(SRC_PORTE.indexOf("A14"), SRC_PORTE.indexOf("async konsolidieren"));
    const messages = [...bloc.matchAll(/new Error\(\s*("(?:[^"\\]|\\.)*")\s*\)/g)].map((m) => m[1]);
    expect(messages.length, "le balayage ne voit aucun refus").toBeGreaterThan(1);
    for (const s of messages) {
      expect(s, `message interpolé : ${s}`).not.toMatch(/\$\{|"\s*\+|\+\s*"/);
    }
  });
});

// ------------------------------------------------------------
describe("A14 ⑤ · LA CLÉ STABLE — une coche ne migre pas sur un autre matériel", () => {
  it("la logique pose `schluessel` sur les lignes de matériel, et c'est la clé de la l.917", () => {
    expect(SRC_LOGIK, "la clé est calculée une seule fois, au regroupement").toMatch(/schluessel:\s*k\b/);
  });

  //  LA SEMAINE EST CELLE DE LA MAISON. Ce bâtisseur est copié de
  //  `src/lib/__tests__/f1-der-plan-fuellt-die-checkliste.test.js` (banc de
  //  cette logique), paramètre `mat` compris. Un `bund` écrit à la main
  //  mesurerait mon imagination : le mien, essayé d'abord, tombait dans
  //  `toISOString` d'un `zeitraum` que je n'avais pas su remplir.
  //  DONNÉES INVENTÉES, comme là-bas : « Musterstrecke West », « A-MUSTER-30 ».
  const NAME = "Musterstrecke West", KUNDE = "Muster Bahn AG", ANR = "A-MUSTER-30";
  const woche = (mat) => {
    const b = emptyBlock();
    b.addr = "Musterweg 3, 99999 Musterstadt";
    const p = () => ({ perDay: Array(7).fill(null).map(() => ({})) });
    b.pers = [p()];
    for (const d of [0, 1]) {
      b.titles[d] = NAME;
      b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:00", kunde: KUNDE, anr: ANR };
    }
    b.pers[0].perDay[0] = { gemeldet: "Zora Muster", funktion: "150 SA" };
    b.mat = mat;
    // Sans propriétaire d'Auftrag, les deux tables A.4/B.4 prennent le chemin
    // du BOUCHON (`materialOhneInhalt`, une ligne « Material » sans clé) et il
    // n'y a rien à mesurer. `josan` met le matériel en A.4, comme le banc F1.
    b.eigentum = { massnahme: "josan" };
    return { tag: "05.10-11.10.26", monday: new Date(2026, 9, 5).toISOString(), blocks: [b] };
  };
  const lignes = (mat) => {
    const weeks = [woche(mat)];
    const g = { ...L.checklisteGrappen({ weeks })[0], nurAnr: ANR };
    const e = L.checklisteEntwurf(L.postfachDerGruppe(weeks, g, null), { akte: NR });
    return [...(e.tabellen.a4 || []), ...(e.tabellen.b4 || [])]
      .filter((z) => z.schluessel).map((z) => ({ nr: z.nr, cle: z.schluessel, nom: z.material }));
  };

  it("le plan change, A.4.x change de numéro — la clé stable ne change pas", () => {
    // Deux articles qui se trient dans cet ordre : retirer le premier décale
    // le second d'un rang. C'est le défaut muet que la clé empêche.
    const A = { tag: 0, name: "Absperrgitter Muster", artikelId: "std-gitter", menge: "4", einheit: "Stk" };
    const B = { tag: 0, name: "SH2 Scheibe", artikelId: "std-sh2-scheibe", menge: "6", einheit: "Stk" };
    const avec = lignes([A, B]);
    expect(avec.length, "deux lignes de matériel, chacune avec sa clé").toBe(2);
    // L'ORDRE EST CELUI DU TRI DE LA LOGIQUE (sorte, puis nom) : on ne le
    // suppose pas, on le LIT, puis on retire celui qui passe PREMIER — c'est
    // ce retrait-là qui décale le suivant.
    const premier = avec[0], second = avec[1];
    expect(premier.nr).toBe("A.4.1");
    expect(second.nr).toBe("A.4.2");
    const reste = lignes([A, B].filter((m) => m.name !== premier.nom));
    expect(reste.length).toBe(1);
    expect(reste[0].cle, "la clé du second survit au retrait du premier").toBe(second.cle);
    expect(reste[0].nr, "son NUMÉRO, lui, a bougé — d'où le piège").not.toBe(second.nr);
    expect(reste[0].nr).toBe("A.4.1");
    expect(second.cle, "et la clé est bien celle de la l.917 : « a: » + artikelId")
      .toBe("a:" + [A, B].find((m) => m.name === second.nom).artikelId);
  });

});

// ------------------------------------------------------------
describe("A14 ⑥ · le geste est câblé là où vivent ses frères", () => {
  it("il est passé à <Checkliste> par le module phasec, sous SON droit", () => {
    const i = SRC_SCHIRME.indexOf("<Checkliste");
    expect(i, "<Checkliste> est monté par ce module").toBeGreaterThan(-1);
    const balise = SRC_SCHIRME.slice(i, SRC_SCHIRME.indexOf("/>", i));
    expect(balise, "onPunktGeprueft est passé").toMatch(/onPunktGeprueft=\{/);
    expect(balise, "sous son droit, comme onAkteAnlegen et onEntwurfSpeichern")
      .toMatch(/onPunktGeprueft=\{kann[A-Za-z]+ \?/);
    expect(balise, "et l'état des contrôles est passé, jamais deviné").toMatch(/pruefungen=\{/);
  });

  it("il range sur la CLÉ, jamais sur le numéro seul", () => {
    expect(SRC_JSX, "l'écran cherche la clé stable avant le numéro").toMatch(/schluessel/);
  });

  it("et la porte n'est pas improvisée dans la vue", () => {
    expect(SRC_JSX, "aucun repository dans un écran").not.toMatch(/Repository/);
    expect(SRC_JSX).not.toMatch(/new Date\(/);
  });
});
