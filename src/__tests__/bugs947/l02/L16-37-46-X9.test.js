// ============================================================
//  BUGS-947 · L02 · TROIS DEFAUTS ROUTES PAR LE LOT L16
//  (survivants de l'ancienne branche `main` dans `v2-socle`)
//
//  #37 · `src/AuthGate.jsx` — LE PROFIL DE L'HOMME D'AVANT. L'effet de
//  chargement commence par `if (!session) return;` et ne posait AUCUN
//  `setProfile(undefined)` avant la lecture : il n'y en avait que sur les
//  chemins d'erreur. `zustandBeiNeuerSitzung` conserve `ok` a dessein. Entre
//  deux sessions — un autre compte se connecte dans le meme onglet, un
//  appareil partage change de main — l'app tournait donc avec le role, les
//  droits et le monde du PRECEDENT le temps d'un aller-retour serveur. Sur
//  une application qui porte des salaires, c'est une fuite de droits.
//
//  La nuance que L16 demande de porter au correctif : le renouvellement de
//  jeton passe par le MEME evenement, toutes les heures, en pleine session.
//  Remettre `undefined` a chaque fois demonterait l'app sous les doigts de
//  quelqu'un qui saisit — c'est le choix documente de l'ecran, et il reste
//  juste. Le remede distingue donc « meme `user.id` » de « autre `user.id` ».
//
//  #46 · `src/i18n.js` — LA COUPE SUR LA PREMIERE PARENTHESE. La regex du
//  pli etait paresseuse : pour « Datei (optional) (2) », la tete valait
//  « Datei », si bien que « Datei (optional) » — qui EST au dictionnaire —
//  n'etait jamais essayee. L'ecran rendait un libelle a moitie traduit.
//
//  X9 · `src/AuthGate.jsx` — LA DEMONSTRATION SURVIVAIT AU DEPART. `signOut`
//  nettoyait la memoire hors ligne, le monde, la Mappe et tous les
//  `josan_drole*` — mais jamais `josan_demo`. Le Mitarbeiter suivant, dans le
//  MEME onglet, arrivait en mode demonstration : il voyait des donnees
//  d'exercice en croyant voir les siennes, et ses gestes ne partaient nulle
//  part.
//
//  NOTE SUR LE BANC DE L16. `src/__tests__/bugs947/l16/l16-vivants.test.js`
//  n'existe pas sur cette branche (il vit sur `bugs947/l16-ancienne-main`), et
//  son cas `A#46` ne rougira PAS a cette reparation : il RECOPIE la regex en
//  litteral (`"Datei (optional) (2)".match(/^(.*?)…/)`) au lieu d'appeler
//  `tt`. C'est un temoin, pas un garde — le rapport le signale a la
//  coordination. Le garde, le voici.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import auto from "../../../i18n.auto.js";
import { tt, ttFor, setActiveLang } from "../../../i18n.js";
import { DEMO_KEY, AUFTRAG_KEY, ANGEBOTEN_KEY, auftragSetzen, auftragLesen } from "../../../lib/tutorial/welt.js";
import { gemerkteWelt, merkbareWelt, sitzungsWelt, weltZugang } from "../../../lib/profil-laden.js";

const GATE = fs.readFileSync(path.resolve(process.cwd(), "src/AuthGate.jsx"), "utf8");

// ============================================================
//  #46 — LE PLI ESSAIE LA CLEF LA PLUS LONGUE
// ============================================================
describe("#46 — « Datei (optional) (2) » n'est plus traduit a moitie", () => {
  it("le terrain : la clef longue EST au dictionnaire, la plus longue encore ne l'est pas", () => {
    //  PREMISSE, PAS PROPRIETE. Ces trois faits vivent dans `src/i18n.auto.js`,
    //  qui est HORS de mon perimetre et que la coordination modifie pendant la
    //  campagne (elle y a pose la clef de S007-2, et les douze de L01 doivent
    //  suivre). Un rouge ICI ne dit donc PAS que la correction #46 est cassee :
    //  il dit que le dictionnaire du voisin a bouge sous la demonstration.
    //  C'est la forme que L10 a fait circuler — « une preuve adossee au
    //  fichier d'un autre lot tombe quand cet autre lot se corrige ». La
    //  PROPRIETE, elle, est mesuree juste en dessous sans nommer aucune clef.
    //  Mesure du 16.10 : les trois faits tiennent aussi sur
    //  `origin/bugs947/integration` (qui porte 10 clefs de plus que ma branche).
    expect(auto.fr["Datei (optional)"], "le dictionnaire du voisin a bouge : la clef longue a disparu").toBeTruthy();
    expect(auto.fr["Datei"], "le dictionnaire du voisin a bouge : la clef courte a disparu").toBeTruthy();
    expect(auto.fr["Datei (optional) (2)"], "le dictionnaire du voisin a bouge : la composee y est entree").toBeUndefined();
  });

  it("⭐ LA PROPRIETE, sans nommer aucune clef : le pli prend TOUJOURS la tete la plus longue", () => {
    //  On ne cite plus « Datei » : on CHERCHE dans le dictionnaire tel qu'il
    //  est une paire qui met la regle a l'epreuve — une clef `tete (queue)`
    //  dont la `tete` est AUSSI au dictionnaire. La mesure suit alors le
    //  fichier du voisin au lieu de s'y adosser : elle vaut sur ma branche,
    //  sur l'integration, et apres n'importe quelle regeneration.
    const paires = [];
    for (const k of Object.keys(auto.fr)) {
      const m = k.match(/^(.*\S)\s*\([^()]*\)$/);
      if (!m) continue;
      const tete = m[1];
      if (auto.fr[tete] == null) continue;
      if (auto.fr[k + " (2)"] != null) continue;   // la composee existe : elle gagnerait en direct
      paires.push({ k, tete });
      if (paires.length >= 25) break;
    }
    expect(paires.length, "aucune paire `tete (queue)` dans le dictionnaire : la regle n'est plus mise a l'epreuve").toBeGreaterThan(0);

    //  ET IL FAUT DISTINGUER LES PAIRES QUI TRANCHENT DE CELLES QUI NE
    //  TRANCHENT PAS. Pour beaucoup de clefs, la traduction longue EST la
    //  traduction de la tete suivie du meme suffixe — « Kosten ohne
    //  Mobilität (€) » donne « Coûts hors mobilité (€) », et « (€) » ne se
    //  traduit pas. Sur celles-la, l'ancien resultat et le nouveau SE
    //  CONFONDENT : rien ne peut les departager, et l'affirmer serait faux.
    //  (Premiere version de cette mesure : elle l'affirmait, et elle avait
    //  tort — c'est le banc qui s'est corrige, pas le code.)
    const tranchantes = paires.filter(({ k, tete }) =>
      auto.fr[k] !== auto.fr[tete] + k.slice(tete.length));
    expect(tranchantes.length, "aucune paire ne departage l'ancien du nouveau : cette mesure ne mesurerait rien").toBeGreaterThan(0);

    for (const { k } of paires) {
      //  Vrai pour TOUTES : la clef entiere gagne quand elle existe, et sur
      //  `k + " (2)"` le pli retient `k` — la tete la PLUS LONGUE.
      expect(ttFor("fr", k), k).toBe(auto.fr[k]);
      expect(ttFor("fr", k + " (2)"), k + " (2)").toBe(auto.fr[k] + " (2)");
    }
    for (const { k, tete } of tranchantes) {
      //  Et seulement sur celles qui tranchent : ce n'est PAS l'ancien
      //  resultat, celui qui coupait sur la premiere parenthese.
      expect(ttFor("fr", k + " (2)"), "retombe sur la tete courte : c'est le defaut #46")
        .not.toBe(auto.fr[tete] + k.slice(tete.length) + " (2)");
    }
  });

  it("⭐ la tete retenue est « Datei (optional) », pas « Datei »", () => {
    for (const l of ["fr", "en", "tr", "pl", "ro"]) {
      const longue = auto[l]["Datei (optional)"];
      if (!longue) continue;                       // langue sans cette clef : rien a exiger
      expect(ttFor(l, "Datei (optional) (2)"), `${l} : coupe au mauvais endroit`)
        .toBe(longue + " (2)");
    }
  });

  it("⭐ TEMOIN — l'ancienne regex paresseuse coupait bien sur la PREMIERE parenthese", () => {
    const m = "Datei (optional) (2)".match(/^(.*?)(\s*[(（].+[)）])$/);
    expect(m[1], "c'est bien la cause, pas une supposition").toBe("Datei");
    const ancien = auto.fr[m[1]] + m[2];
    expect(ancien, "le resultat d'avant, a moitie allemand").toBe(auto.fr["Datei"] + " (optional) (2)");
    expect(ancien).not.toContain(auto.fr["Datei (optional)"]);
    expect(ttFor("fr", "Datei (optional) (2)"), "et le resultat d'aujourd'hui").not.toBe(ancien);
  });

  it("la clef la plus longue gagne, meme avec TROIS parentheses", () => {
    expect(ttFor("fr", "Datei (optional) (2) (3)"))
      .toBe(auto.fr["Datei (optional)"] + " (2) (3)");
  });

  it("l'ancien comportement reste le DERNIER recours — rien de ce qui marchait ne se perd", () => {
    // « Datei (zwei) » n'est pas au dictionnaire ; la coupe doit donc
    // redescendre jusqu'a « Datei », exactement comme avant.
    expect(auto.fr["Datei (zwei)"]).toBeUndefined();
    expect(ttFor("fr", "Datei (zwei)")).toBe(auto.fr["Datei"] + " (zwei)");
  });

  it("une clef entiere qui porte des parentheses est trouvee TELLE QUELLE", () => {
    expect(ttFor("fr", "Datei (optional)")).toBe(auto.fr["Datei (optional)"]);
  });

  it("⭐ `tt` et `ttFor` se plient de la meme facon — les deux portes, une regle", () => {
    for (const l of ["de", "fr", "en", "tr", "pl", "ro"]) {
      setActiveLang(l);
      expect(tt("Datei (optional) (2)"), l).toBe(ttFor(l, "Datei (optional) (2)"));
    }
    setActiveLang("de");
  });

  it("une chaine sans parenthese finale n'est pas touchee par cette branche", () => {
    expect(ttFor("fr", "Kraftstoff: je Tag")).toBe(auto.fr["Kraftstoff: je Tag"]);
  });

  it("⭐ un nom herite d'Object ne devient JAMAIS une traduction", () => {
    // La boucle essaie beaucoup plus de clefs que l'ancienne ligne : sans
    // `hasOwnProperty`, « constructor (2) » rendrait une FONCTION a l'ecran.
    for (const herite of ["constructor (2)", "toString (2)", "valueOf (3)", "__proto__ (1)"]) {
      const sortie = ttFor("fr", herite);
      expect(typeof sortie, herite).toBe("string");
      expect(sortie, herite).toBe(herite);
    }
  });

  it("les formes abimees ne levent pas", () => {
    for (const s of ["()", "(", ")", " ()", "(a)", "   (b)"]) {
      expect(() => ttFor("fr", s), JSON.stringify(s)).not.toThrow();
      expect(typeof ttFor("fr", s)).toBe("string");
    }
  });
});

// ============================================================
//  #37 — LE PROFIL NE TRAVERSE PLUS UN CHANGEMENT DE COMPTE
// ============================================================
describe("#37 — le profil du precedent ne survit plus a un changement de compte", () => {
  /** La regle de l'effet, isolee telle qu'elle est ecrite dans le fichier :
   *  faut-il oublier le profil en place ? */
  const vergessen = (zuletzt, jetzt) => !!(zuletzt && jetzt && zuletzt !== jetzt);

  it("⭐ un AUTRE compte : le profil en place est oublie avant la lecture", () => {
    expect(vergessen("yilmaz-id", "nowak-id")).toBe(true);
  });

  it("⭐ la MEME personne : le profil reste — le jeton se renouvelle toutes les heures", () => {
    // C'est la nuance que L16 demande de porter au correctif, et c'est le
    // choix documente de l'ecran : on ne demonte pas l'app sous les doigts
    // de quelqu'un qui saisit.
    expect(vergessen("yilmaz-id", "yilmaz-id")).toBe(false);
  });

  it("la toute PREMIERE session n'oublie rien : il n'y avait rien a oublier", () => {
    expect(vergessen(null, "yilmaz-id")).toBe(false);
  });

  it("une session sans identifiant lisible n'efface rien par surprise", () => {
    expect(vergessen("yilmaz-id", null)).toBe(false);
    expect(vergessen("yilmaz-id", undefined)).toBe(false);
  });

  // ----------------------------------------------------------
  //  RELECTURE · LE POINT AVEUGLE DE LA MESURE CI-DESSUS.
  //  Elle mesure que la garde NE PART PAS quand l'identifiant est illisible
  //  — ce qui est juste. Elle ne mesurait pas ce que devenait la MEMOIRE,
  //  et c'est la qu'etait le trou : l'ecriture `profilFuer.current =
  //  werJetzt` etait INCONDITIONNELLE, donc une session sans `user`
  //  effacait le souvenir de A. La personne suivante arrivait alors avec un
  //  `current` vide, la garde exige un `current` connu, et son
  //  `setProfile(undefined)` ne partait plus.
  //
  //  C'est la forme que le lot L08 a fait circuler, prise par l'autre bout :
  //  « la valeur VIDE du discriminant passe pour une nouvelle identite. »
  //  Chez lui elle levait deux oublis au lieu de zero ; ici elle en perd un.
  //
  //  LATENT, PAS VIVANT : `if (!session) return;` passe avant, donc une
  //  deconnexion ordinaire ne traverse jamais ce code. Mais la regle est
  //  posee dans CET ecran pour ne pas dependre de ce que ses appelants
  //  garantissent.
  // ----------------------------------------------------------
  describe("#37 · relecture — une identite illisible n'efface pas celle qu'on tenait", () => {
    /** Ce que la memoire retient, telle que le fichier l'ecrit aujourd'hui. */
    const merken = (zuletzt, jetzt) => (jetzt || zuletzt) || null;
    /** L'ecriture inconditionnelle d'avant — le temoin. */
    const merkenAlt = (zuletzt, jetzt) => jetzt || null;

    it("une identite connue remplace la precedente", () => {
      expect(merken("yilmaz-id", "nowak-id")).toBe("nowak-id");
    });

    it("⭐ une identite illisible laisse en place celle qu'on tenait", () => {
      expect(merken("yilmaz-id", null)).toBe("yilmaz-id");
      expect(merken("yilmaz-id", undefined)).toBe("yilmaz-id");
    });

    it("la premiere identite s'installe normalement", () => {
      expect(merken(null, "yilmaz-id")).toBe("yilmaz-id");
    });

    it("⭐ la sequence qui compte : A, une session sans `user`, puis B — B est bien oublie", () => {
      let m = merken(null, "yilmaz-id");
      m = merken(m, null);              // la session sans `user` traverse
      expect(m, "le souvenir de A doit tenir").toBe("yilmaz-id");
      expect(vergessen(m, "nowak-id"), "B doit obtenir son oubli").toBe(true);
    });

    it("⭐ TEMOIN — avec l'ecriture inconditionnelle, B gardait le profil de A", () => {
      let m = merkenAlt(null, "yilmaz-id");
      m = merkenAlt(m, null);           // ici le souvenir de A tombe
      expect(m).toBe(null);
      expect(vergessen(m, "nowak-id"), "c'est la fuite de droits que #37 ferme").toBe(false);
    });

    it("⭐ le fichier livre ne retient qu'une identite connue, et n'ecrit la memoire qu'une fois", () => {
      const ecritures = GATE.split("\n").filter((l) => /profilFuer\.current\s*=/.test(l));
      expect(ecritures.length, "un seul endroit ecrit la memoire d'identite").toBe(1);
      expect(ecritures[0], "l'ecriture n'est pas gardee par `werJetzt`").toMatch(/\bif\s*\(\s*werJetzt\s*\)/);
    });
  });

  it("⭐ le fichier livre pose bien l'oubli, et sous cette condition-la", () => {
    expect(GATE).toContain("const profilFuer = useRef(null);");
    expect(GATE).toContain("const werJetzt = (session.user && session.user.id) || null;");
    expect(GATE).toContain("if (profilFuer.current && werJetzt && profilFuer.current !== werJetzt) {");
    expect(GATE).toContain("profilFuer.current = werJetzt;");
  });

  it("⭐ ce qui est oublie : le profil et l'etat, et RIEN DE PLUS", () => {
    const i = GATE.indexOf("if (profilFuer.current && werJetzt && profilFuer.current !== werJetzt) {");
    const bloc = GATE.slice(i, GATE.indexOf("profilFuer.current = werJetzt;", i));
    expect(bloc).toContain('setProfile(undefined); setZustand("laedt");');
    // RELECTURE DE MA PROPRE CORRECTION — voir le bloc ci-dessous. Toucher au
    // monde ici detruit le choix d'onglet que la porte vient de ranger pour le
    // compte QUI ARRIVE, et fait tomber une digue.
    expect(bloc, "le monde ne s'oublie pas ici").not.toContain("weltRef.current = null");
    expect(bloc).not.toContain("setWelt(null)");
  });

  // ----------------------------------------------------------
  //  POURQUOI LE MONDE NE S'OUBLIE PAS DANS CE BLOC.
  //  Un premier jet de #37 y ajoutait `setWelt(null); weltRef.current = null;`
  //  par symetrie apparente avec les trois autres endroits qui oublient le
  //  monde. C'etait faux deux fois, et ce bloc mesure les deux.
  // ----------------------------------------------------------
  describe("#37 · relecture — le choix d'onglet du compte QUI ARRIVE survit", () => {
    const A = "a@josan.de", B = "b@josan.de";

    it("① c'etait INUTILE : le monde d'un autre compte ne fuyait deja pas", () => {
      // `gemerkteWelt` refuse un choix range sous un autre courriel. La
      // protection que ce jet ajoutait existait donc deja, une couche plus bas.
      expect(gemerkteWelt(merkbareWelt(A, "disposition"), B)).toBe(null);
      expect(gemerkteWelt(merkbareWelt(A, "disposition"), A)).toBe("disposition");
    });

    it("⭐ ② et c'etait NUISIBLE : sans le choix de la porte, une digue tombe", () => {
      // Le chemin ordinaire d'un appareil partage : A se deconnecte, B se
      // connecte. `profilFuer.current` porte encore A, donc le bloc part pour
      // la session de B — dont la porte VIENT de ranger le choix d'onglet.
      const choixDeLaPorte = merkbareWelt(B, "disposition");
      const role = "mitarbeiter";          // B n'a PAS le droit d'etre Disposition

      // Avec le choix garde : la porte refuse, comme le 14.10 l'a decide.
      const avec = sitzungsWelt({ welt: gemerkteWelt(choixDeLaPorte, B), role });
      expect(avec).toBe("disposition");
      expect(weltZugang({ welt: avec, role }), "la digue tient")
        .toEqual({ ok: false, grund: "kein_dispo" });

      // Avec `weltRef` mis a null et le stockage REFUSE (le cas meme pour
      // lequel `weltRef` existe) : le choix est perdu, et le refus devient
      // une admission silencieuse dans l'autre monde.
      const sans = sitzungsWelt({ welt: gemerkteWelt(null, B), role });
      expect(sans, "on retombe sur le monde du ROLE").toBe("mitarbeiter");
      expect(weltZugang({ welt: sans, role }), "REFUSE est devenu ADMIS")
        .toEqual({ ok: true });
    });

    it("le profil et l'etat suffisent : c'est eux que l'app lit pour les droits", () => {
      // Ce que #37 doit empecher — voir l'app tourner avec le profil du
      // precedent — est entierement porte par `profile` et `zustand`.
      expect(GATE).toContain('setProfile(undefined); setZustand("laedt");');
    });
  });

  it("l'oubli est pose AVANT la lecture du profil — sinon il ne sert a rien", () => {
    const oubli = GATE.indexOf("profilFuer.current = werJetzt;");
    const lecture = GATE.indexOf('supabase.from("profiles").select("role,drole,mitarbeiter_id,email,aktiv")');
    expect(oubli).toBeGreaterThan(0);
    expect(lecture).toBeGreaterThan(0);
    expect(oubli).toBeLessThan(lecture);
  });

  it("le choix documente du renouvellement de jeton n'a pas ete retire", () => {
    expect(GATE, "le profil deja lu reste sur un simple rafraichissement")
      .toContain("Un profil DÉJÀ lu, lui, reste");
    expect(GATE).toContain("setZustand(zustandBeiNeuerSitzung); setSession(data.session);");
  });
});

// ============================================================
//  X9 — LA DEMONSTRATION PART AVEC LA PERSONNE
// ============================================================
describe("X9 — `josan_demo` ne survit plus a la deconnexion", () => {
  /** Le nettoyage de `signOut`, joue sur un sessionStorage de banc. */
  function nettoyer(depart) {
    const m = { ...depart };
    const speicher = {
      get length() { return Object.keys(m).length; },
      key: (i) => Object.keys(m)[i] ?? null,
      getItem: (k) => (Object.prototype.hasOwnProperty.call(m, k) ? m[k] : null),
      setItem: (k, v) => { m[k] = String(v); },
      removeItem: (k) => { delete m[k]; },
    };
    // Le corps livre, dans l'ordre du fichier.
    for (let i = speicher.length - 1; i >= 0; i--) {
      const k = speicher.key(i);
      if (k && k.indexOf("josan_drole") === 0) speicher.removeItem(k);
    }
    speicher.removeItem(DEMO_KEY);
    speicher.removeItem(AUFTRAG_KEY);
    return m;
  }

  it("le terrain : les deux clefs du monde d'exercice sont bien celles-la", () => {
    //  PREMISSE, PAS PROPRIETE — meme remarque que pour le dictionnaire.
    //  Ces deux valeurs vivent dans `src/lib/tutorial/welt.js`, hors de mon
    //  perimetre. Un rouge ici dit que le voisin a RENOMME sa clef, pas que
    //  la correction X9 est cassee : `AuthGate.jsx` IMPORTE ces constantes et
    //  suit donc le renommage tout seul — c'est exactement pour cela qu'il les
    //  importe au lieu de recopier les chaines. Les mesures de propriete, en
    //  dessous, n'utilisent que les constantes importees.
    expect(DEMO_KEY, "le voisin a renomme sa clef de demonstration").toBe("josan_demo");
    expect(AUFTRAG_KEY, "le voisin a renomme sa clef d'ordre de mission").toBe("josan_tutorial");
  });

  it("⭐ apres le depart, la demonstration est eteinte", () => {
    const reste = nettoyer({ [DEMO_KEY]: "1", "josan_drole:a@b.c": "mitarbeiter" });
    expect(reste[DEMO_KEY], "le suivant arriverait en demonstration").toBeUndefined();
  });

  it("⭐ l'ordre de mission part avec elle — `auftragSetzen` ecrit les DEUX ensemble", () => {
    const speicher = (() => {
      const m = {};
      return { m, getItem: (k) => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = String(v); }, removeItem: (k) => { delete m[k]; } };
    })();
    expect(auftragSetzen(speicher, { profil: "mitarbeiter", kapitel: "k1" }), "le terrain").toBe(true);
    expect(speicher.m[DEMO_KEY]).toBe("1");
    expect(auftragLesen(speicher)).toBeTruthy();

    const reste = nettoyer(speicher.m);
    expect(reste[DEMO_KEY]).toBeUndefined();
    expect(reste[AUFTRAG_KEY], "un ordre orphelin serait relu au prochain demarrage").toBeUndefined();
  });

  it("⭐ TEMOIN — l'ancien nettoyage laissait les deux en place", () => {
    const m = { [DEMO_KEY]: "1", [AUFTRAG_KEY]: '{"profil":"mitarbeiter"}', "josan_drole:a@b.c": "x" };
    // L'ANCIEN corps : la boucle `josan_drole` seule.
    const cles = Object.keys(m);
    for (let i = cles.length - 1; i >= 0; i--) if (cles[i].indexOf("josan_drole") === 0) delete m[cles[i]];
    expect(m[DEMO_KEY], "c'est bien la que ca fuyait").toBe("1");
    expect(m[AUFTRAG_KEY]).toBeTruthy();
  });

  it("les `josan_drole*` partent toujours — l'acquis d'avant n'est pas abime", () => {
    const reste = nettoyer({ "josan_drole:a@b.c": "x", "josan_drole": "y", [DEMO_KEY]: "1" });
    expect(Object.keys(reste).filter((k) => k.indexOf("josan_drole") === 0)).toEqual([]);
  });

  it("« le Tutorial a deja ete propose » RESTE : c'est une memoire de l'appareil", () => {
    const reste = nettoyer({ [ANGEBOTEN_KEY]: "1", [DEMO_KEY]: "1" });
    expect(reste[ANGEBOTEN_KEY], "le reproposer a chaque depart serait une brimade").toBe("1");
  });

  it("rien a nettoyer ne leve pas", () => {
    expect(nettoyer({})).toEqual({});
  });

  it("⭐ le fichier livre efface bien les deux clefs, et les LIT de leur module", () => {
    expect(GATE).toContain('import { DEMO_KEY, AUFTRAG_KEY } from "./lib/tutorial/welt.js";');
    expect(GATE).toContain("sessionStorage.removeItem(DEMO_KEY);");
    expect(GATE).toContain("sessionStorage.removeItem(AUFTRAG_KEY);");
    expect(GATE, "un nom en dur divergerait au premier renommage")
      .not.toContain('sessionStorage.removeItem("josan_demo")');
  });

  it("l'effacement est dans le `try` du nettoyage : un stockage refuse ne leve pas", () => {
    const i = GATE.indexOf("sessionStorage.removeItem(DEMO_KEY);");
    const suite = GATE.slice(i, GATE.indexOf("}", GATE.indexOf("catch", i) + 1) + 1);
    expect(suite).toContain("} catch { /* sessionStorage indisponible : rien à nettoyer */ }");
  });

  it("la sortie reste LOCALE — « Abmelden » n'est pas une sortie globale", () => {
    // Decision de Wilfrid du 24.09, gardee par
    // src/__tests__/abmelden-nur-dieses-geraet.test.js : on ne l'abime pas
    // en reparant le nettoyage.
    expect(GATE).toContain('supabase.auth.signOut({ scope: "local" })');
  });
});
