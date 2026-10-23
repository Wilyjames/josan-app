// ============================================================
//  BUGS-947 · L13 — UN OUBLI D ETAT NE S EFFACE QUE S IL EST LE SIEN.
//
//  POURQUOI CE BANC EXISTE, ET C EST UN DEFAUT DE MA PROPRE CORRECTION.
//  La coordination a fait circuler la lecon de L02, qui s etait pris lui-meme
//  en defaut : il avait ajoute deux oublis d etat « PAR SYMETRIE » avec trois
//  endroits voisins du meme fichier, et sur un appareil partage un compte
//  SANS droit Disposition passait de REFUSE a ADMIS EN SILENCE — parce que la
//  porte venait justement d ECRIRE cet etat-la.
//  Sa lecon : la symetrie apparente est un mauvais guide ; verifie que rien
//  n a ecrit l etat juste avant ton oubli, et REJOUE au lieu de te souvenir.
//
//  Rejoue sur mon diff : un seul de mes gestes est un oubli AJOUTE, S184-6
//  dans projekte/components/KontrolleVorbereiten.jsx. Et il tombe tout droit
//  dans le piege de L02 : `nachgefuehrt.current = zeichen` est ecrit DOUZE
//  LIGNES AU-DESSUS, juste avant l appel dont le `.then`/`.catch` portait mon
//  oubli — et mon oubli etait INCONDITIONNEL.
//
//  (Les cinq autres vidages d etat de mon diff — S179-1 et S179-3 — vont dans
//  l autre sens : la base vidait SANS CONDITION, je les ai rendus
//  conditionnels a un vrai succes. Deux cas ci-dessous le mesurent, pour que
//  personne n ait a me croire sur parole.)
//
//  Aucune donnee reelle.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const lis = (rel) => readFileSync(new URL(rel, import.meta.url), "utf8");
const KVB = lis("../../../modules/projekte/components/KontrolleVorbereiten.jsx");
const MAS = lis("../../../modules/notation/components/MaStellungnahme.jsx");

// ------------------------------------------------------------
//  ① LA COURSE, rejouee — c est le fait, et il se mesure sans React
// ------------------------------------------------------------
describe("S184-6 — l oubli inconditionnel relancait le geste d un AUTRE appel", () => {
  /** La marque du suivi, telle que l ecran la tient : une seule case. */
  const marque = () => {
    const ref = { current: "" };
    return {
      ref,
      /** L effet : il ne repart pas sur une signature deja marquee. */
      effet(zeichen) {
        if (ref.current === zeichen) return false;   // deja en cours, on se tait
        ref.current = zeichen;
        return true;                                  // l appel part
      },
    };
  };
  const oubliAncien = (ref) => { ref.current = ""; };
  const oubliNeuf = (ref, zeichen) => { if (ref.current === zeichen) ref.current = ""; };

  it("le defaut : l echec de Z1 effaçait la marque de Z2, encore en vol", () => {
    const m = marque();
    expect(m.effet("Z1"), "l appel A part").toBe(true);
    expect(m.effet("Z2"), "les fils de l hote changent : l appel B part aussi").toBe(true);
    expect(m.ref.current, "la marque est celle de B").toBe("Z2");

    oubliAncien(m.ref);                               // A echoue, et efface tout
    expect(m.ref.current, "la marque de B est detruite").toBe("");
    expect(m.effet("Z2"), "DONC le rendu suivant relance B une SECONDE fois").toBe(true);
  });

  it("l oubli conditionnel laisse la marque de l appel encore en vol", () => {
    const m = marque();
    m.effet("Z1"); m.effet("Z2");
    oubliNeuf(m.ref, "Z1");                           // A echoue, mais la marque est a B
    expect(m.ref.current, "B garde la sienne").toBe("Z2");
    expect(m.effet("Z2"), "et B n est pas relance").toBe(false);
  });

  it("et la correction d origine tient : un echec SEUL se reessaie bien", () => {
    // C est tout l objet de S184-6 : sans oubli du tout, une mise a jour
    // ratee gelait CE contenu pour toute la vie de l ecran.
    const m = marque();
    expect(m.effet("Z1")).toBe(true);
    oubliNeuf(m.ref, "Z1");                           // aucun appel plus recent
    expect(m.ref.current).toBe("");
    expect(m.effet("Z1"), "le prochain rendu reessaie").toBe(true);
  });

  it("sans oubli du tout — le defaut d avant S184-6 — rien ne se reessaie", () => {
    const m = marque();
    m.effet("Z1");
    expect(m.effet("Z1"), "gele pour la vie de l ecran").toBe(false);
  });
});

describe("S184-6 — et la source porte bien l oubli conditionnel", () => {
  it("l oubli passe par un liberateur qui compare la signature", () => {
    expect(KVB).toMatch(/const markeFreigeben = \(zeichen\) => \{\s*\n\s*if \(nachgefuehrt\.current === zeichen\) nachgefuehrt\.current = "";/);
    expect(KVB).toMatch(/if \(r && r\.refus\) \{ markeFreigeben\(zeichen\); setRefusText/);
    expect(KVB).toMatch(/\.catch\(\(\) => \{ markeFreigeben\(zeichen\);/);
  });

  it("et l oubli INCONDITIONNEL ne revient pas par la porte de derriere", () => {
    // `nachgefuehrt.current = ""` nu : la forme qui ETAIT le defaut.
    expect(KVB).not.toMatch(/nachgefuehrt\.current = "";\s*setRefusText/);
    expect(KVB).not.toMatch(/\.catch\(\(\) => \{ nachgefuehrt\.current = "";/);
    // La seule ecriture nue autorisee est dans le liberateur, sous sa garde.
    const nues = KVB.match(/nachgefuehrt\.current = ""/g) || [];
    expect(nues, "une seule, celle du liberateur").toHaveLength(1);
  });

  it("le nom ne marche pas sur celui d un voisin : `freigeben` etait DEJA PRIS", () => {
    // La porte de la Vorlage, dans le meme fichier. Un nom repris ici aurait
    // ete une erreur de compilation ; ailleurs c est un piege muet.
    expect(KVB).toMatch(/const freigeben = async \(\) => \{/);
    expect(KVB).toMatch(/const markeFreigeben = /);
  });
});

// ------------------------------------------------------------
//  ② LES CINQ AUTRES VIDAGES VONT DANS L AUTRE SENS
// ------------------------------------------------------------
describe("S179-1 / S179-3 — ces vidages-la, je les ai rendus CONDITIONNELS", () => {
  it("le champ ne se vide plus qu apres un vrai succes", () => {
    expect(MAS).toMatch(/if \(await onAntwort\(s\.id, text\)\) setText\(""\)/);
    // La forme de la base — vider sans attendre — a disparu.
    expect(MAS).not.toMatch(/onAntwort\(s\.id, text\); setText\(""\)/);
  });

  it("et la regle : une panne ne mange plus les mots de l homme", () => {
    // Le champ est une case que l ecran tient ; `envoi` est la porte.
    const vidageAncien = (envoi) => {
      const champ = { valeur: "mon texte" };
      try { envoi(champ.valeur); } catch { /* le toast rouge, et c est tout */ }
      champ.valeur = "";                       // sans condition : c etait le defaut
      return champ.valeur;
    };
    const vidageNeuf = (envoi) => {
      const champ = { valeur: "mon texte" };
      let ok;
      try { ok = envoi(champ.valeur); } catch { ok = false; }
      if (ok) champ.valeur = "";
      return champ.valeur;
    };
    const panne = () => { throw new Error("reseau"); };
    const succes = () => true;
    expect(vidageAncien(panne), "le texte partait quand meme").toBe("");
    expect(vidageNeuf(panne), "il retrouve ses mots et peut reessayer").toBe("mon texte");
    expect(vidageNeuf(succes), "et un vrai succes vide bien").toBe("");
  });
});

// ------------------------------------------------------------
//  ③ LA QUESTION DE L08 : aucun identifiant accentue chez moi
// ------------------------------------------------------------
describe("Aucun identifiant a accent ou umlaut dans mon lot", () => {
  const MIENS = [
    "../../../modules/statistik/wirtschaft.js",
    "../../../modules/unterkunft/logic.js",
    "../../../modules/projekte/logic.js",
    "../../../modules/unterkunft/pruefung.js",
    "../../../modules/unterkunft/tankgeld.js",
    "../../../modules/unterkunft/verbund.js",
    "../../../modules/unterkunft/neubewertung.js",
    "../../../modules/statistik/hooks.js",
    "../../../modules/notation/repository.js",
  ];

  it("aucune DECLARATION ne porte un caractere hors ASCII", () => {
    for (const rel of MIENS) {
      const src = lis(rel);
      // Pas de classe de caracteres de controle ici (le lint la refuse, et il
      // a raison) : on lit les noms declares, puis leurs POINTS DE CODE.
      const noms = [...src.matchAll(/\b(?:function|const|let|var|class)\s+(\S+)/g)].map((m) => m[1]);
      const mauvais = noms.filter((n) => [...n].some((ch) => ch.codePointAt(0) > 127));
      expect(mauvais, rel).toEqual([]);
      expect(noms.length, `${rel} : des noms ont bien ete lus`).toBeGreaterThan(3);
    }
  });

  it("et l euro s ecrit en ECHAPPEMENT a la source — qui n est plus ici", () => {
    // Un signe euro litteral dans une classe de caracteres n est PAS un
    // identifiant : la reponse a L08 reste non. Mais beaucoup de bancs d ici
    // lisent le TEXTE des sources, et un glyphe litteral pose a cote de deux
    // echappements (l espace insecable et le moins unicode) est une
    // irregularite qui finit par couter.
    //
    //  CE CAS A CHANGE DE CIBLE, ET C EST MA PROPRE LOI QUI ME L A IMPOSE.
    //  Il lisait les TROIS copies de l analyseur dans mes trois modules.
    //  La fenetre a depuis fait unifier la lecture dans `lib/format.js`
    //  (n°319) : les trois copies n existent plus, et un cas qui les lit
    //  encore rougit sur une correction qui a REUSSI. C est exactement la
    //  loi de L10 — une correction qui deplace une source fait tomber les
    //  decors qui lisaient l ancien endroit — appliquee a moi.
    //  Il mesure donc la meme exigence a l endroit ou elle vit maintenant,
    //  ET l absence de toute copie survivante : le constat est plus fort
    //  qu avant, pas plus faible.
    const FORMAT = lis("../../../lib/format.js");
    expect(FORMAT).toMatch(/replace\(\/\[\\s\\u00a0\\u20ac\]\/g, ""\)/);
    expect(FORMAT).not.toMatch(/\\s\\u00a0€/);
    for (const rel of MIENS.slice(0, 3)) {
      const src = lis(rel);
      expect(src, `${rel} ne garde aucune copie`).not.toMatch(/function zahlAusDe/);
      expect(src, `${rel} prend la lecture a sa source`)
        .toMatch(/import \{[^}]*\bzahlAusDe\b[^}]*\} from "\.\.\/\.\.\/lib\/format\.js";/);
    }
  });
});
