// ============================================================
//  WORTLAUT 254 — LA MARQUE DU KASTEN SURVIT A L ENREGISTREMENT.
//
//  le propriétaire (30.09.2026, remarque 7) : « le eigentum du maßnahme se lit
//  egalement dans le panel du baustelle (wochenplannung) ..sur chaque
//  baustelle on doit pouvoir dire si c est de josan ou si c est d une
//  fremdfirma...tu prend tout ces infos la bas ».
//
//  CE QUE CE BANC GARDE. La fenetre voisine a livre la LECTURE (le composant
//  BaustelleEigentum, `tagEigentum`, la Checkliste qui choisit sa section) ;
//  il manquait l ECRITURE. `packWeek` jette tout ce qu il ne nomme pas : une
//  marque posee a l ecran et absente de la serialisation serait partie a la
//  premiere sauvegarde de la semaine, SANS UNE ERREUR — exactement le defaut
//  que `zusatzNormalisieren` documente pour `z.lnw`, et exactement celui que
//  la Betra a paye une fois (clause 247).
//
//  Le Kasten porte donc la cle `e` a cote de `n` (le Nachweis de S1), et les
//  trois chemins qui DUPLIQUENT ou FUSIONNENT un Kasten la gardent.
//
//  L INVARIANT QUI COMPTE AUTANT : la relecture n invente rien. Un Kasten
//  ancien n a pas de champ `eigentum` du tout, et la Checkliste le lit
//  « unbekannt » — jamais « Josan » par habitude (n°450).
// ============================================================
import { describe, it, expect } from "vitest";
import { emptyBlock, packWeek, unpackWeek } from "../woche.js";
import { blockMitNeuenSids, wocheMitNeuenSids } from "../schichtId.js";
import { dispoZusammenfuehren } from "../dispoImport.js";
import { checklisteEntwurf, checklisteGrappen, postfachDerGruppe } from "../checkliste.js";
import { kastenEigentumNormalisieren } from "../../modules/einsatzsteuerung/zusatz.js";

const FREMDFIRMA = "Beispielbau Musterstadt GmbH";

const ANR = "A-MUSTER-254";

function wocheMitKasten(eigentum) {
  const b = emptyBlock();
  b.addr = "Musterweg 1, 00000 Beispielstadt";
  // Deux jours de Schicht avec leur equipe : `istSchichtTag` ne compte un
  // jour que s il porte des personnes, et c est sur les jours de Schicht que
  // la marque du Kasten parle (`tagEigentum`). Un fixture a un seul jour vide
  // rendrait un brouillon sans A-Nummer — le temoin ci-dessous le mesure.
  const p = () => ({ perDay: Array(7).fill(null).map(() => ({})) });
  b.pers = [p(), p()];
  for (const d of [0, 1]) {
    b.titles[d] = "Musterstrecke Nord";
    b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:00", kunde: "Beispielkunde AG", anr: ANR };
  }
  b.pers[0].perDay[0] = { gemeldet: "Zora Musterfall", funktion: "150 SA" };
  b.pers[0].perDay[1] = { gemeldet: "Zora Musterfall", funktion: "150 SA" };
  b.pers[1].perDay[0] = { gemeldet: "Cem Beispielweg", funktion: "200 ARB" };
  if (eigentum) b.eigentum = eigentum;
  return { tag: "28.09-04.10.26", monday: new Date(2026, 8, 28).toISOString(), blocks: [b] };
}

const hinUndZurueck = (w) => unpackWeek(packWeek(w));

describe("Wortlaut 254 · UNIT — la marque du Kasten traverse pack/unpack", () => {
  it("garde « Josan » mot pour mot", () => {
    const zurueck = hinUndZurueck(wocheMitKasten({ massnahme: "josan" }));
    expect(zurueck.blocks[0].eigentum).toEqual({ massnahme: "josan" });
  });

  it("garde « Fremdfirma » AVEC le nom de la firme", () => {
    const zurueck = hinUndZurueck(wocheMitKasten({ massnahme: "fremd", firma: FREMDFIRMA }));
    expect(zurueck.blocks[0].eigentum).toEqual({ massnahme: "fremd", firma: FREMDFIRMA });
  });

  it("garde une firme SEULE — la question est posee, la reponse pas encore", () => {
    const zurueck = hinUndZurueck(wocheMitKasten({ firma: FREMDFIRMA }));
    expect(zurueck.blocks[0].eigentum).toEqual({ firma: FREMDFIRMA });
  });

  it("n ECRIT PAS la cle quand le Kasten ne porte aucune marque : le volume ne bouge pas", () => {
    const kompakt = packWeek(wocheMitKasten(null));
    expect("e" in kompakt.blocks[0]).toBe(false);
    expect(unpackWeek(kompakt).blocks[0].eigentum).toBeUndefined();
  });

  it("n ECRIT PAS un « unbekannt » muet : l absence dit ce qu elle dit deja", () => {
    const kompakt = packWeek(wocheMitKasten({ massnahme: "unbekannt" }));
    expect("e" in kompakt.blocks[0]).toBe(false);
    expect(unpackWeek(kompakt).blocks[0].eigentum).toBeUndefined();
  });

  it("n INVENTE RIEN a la relecture d un Kasten ancien (aucune cle `e` stockee)", () => {
    const kompakt = packWeek(wocheMitKasten({ massnahme: "fremd", firma: FREMDFIRMA }));
    delete kompakt.blocks[0].e;
    expect(unpackWeek(kompakt).blocks[0].eigentum).toBeUndefined();
  });

  it("la cle courte est `e`, a cote de `n` — jamais une position dans un tableau", () => {
    const kompakt = packWeek(wocheMitKasten({ massnahme: "josan" }));
    expect(kompakt.blocks[0].e).toEqual({ massnahme: "josan" });
  });

  it("l aller-retour est IDEMPOTENT : deux passages rendent le meme objet", () => {
    const w = wocheMitKasten({ massnahme: "fremd", firma: FREMDFIRMA });
    expect(hinUndZurueck(hinUndZurueck(w)).blocks[0].eigentum)
      .toEqual(hinUndZurueck(w).blocks[0].eigentum);
  });

  it("la cle `e` cohabite avec le Nachweis du Kasten (`n`), sans se recouvrir", () => {
    const w = wocheMitKasten({ massnahme: "josan" });
    w.blocks[0].nachweis = { vorlage: "FWD" };
    const zurueck = hinUndZurueck(w);
    expect(zurueck.blocks[0].eigentum).toEqual({ massnahme: "josan" });
    expect(zurueck.blocks[0].nachweis && zurueck.blocks[0].nachweis.vorlage).toBe("FWD");
  });
});

describe("Wortlaut 254 · UNIT — la marque suit le Kasten qu on copie", () => {
  it("la duplication d un Kasten garde la marque (les sid changent, elle non)", () => {
    const b = wocheMitKasten({ massnahme: "fremd", firma: FREMDFIRMA }).blocks[0];
    const kopie = blockMitNeuenSids(b);
    expect(kopie.eigentum).toEqual({ massnahme: "fremd", firma: FREMDFIRMA });
    expect(kopie.days[0].sid).not.toBe(b.days[0].sid);
  });

  it("« Woche kopieren » garde la marque de chaque Kasten", () => {
    const w = wocheMitKasten({ massnahme: "josan" });
    expect(wocheMitNeuenSids(w).blocks[0].eigentum).toEqual({ massnahme: "josan" });
  });

  it("une copie de semaine passee par pack/unpack la garde encore", () => {
    const w = wocheMitNeuenSids(wocheMitKasten({ massnahme: "josan" }));
    expect(hinUndZurueck(w).blocks[0].eigentum).toEqual({ massnahme: "josan" });
  });
});

describe("Wortlaut 254 · UNIT — la fusion de la Dispo ne l efface pas", () => {
  const importiert = () => wocheMitKasten(null);

  it("une marque DEJA posee ne bouge pas quand la Dispo reimporte la semaine", () => {
    const bestehend = wocheMitKasten({ massnahme: "fremd", firma: FREMDFIRMA });
    const out = dispoZusammenfuehren(bestehend, importiert());
    expect(out.blocks[0].eigentum).toEqual({ massnahme: "fremd", firma: FREMDFIRMA });
  });

  it("une case vide prend celle de l import, si l import en porte une", () => {
    const out = dispoZusammenfuehren(wocheMitKasten(null), wocheMitKasten({ massnahme: "josan" }));
    expect(out.blocks[0].eigentum).toEqual({ massnahme: "josan" });
  });

  it("deux cases vides restent vides — la fusion n invente pas de proprietaire", () => {
    const out = dispoZusammenfuehren(wocheMitKasten(null), importiert());
    expect(out.blocks[0].eigentum).toBeUndefined();
  });

  it("la marque de l import ne remplace JAMAIS celle qui est deja la", () => {
    const out = dispoZusammenfuehren(
      wocheMitKasten({ massnahme: "josan" }),
      wocheMitKasten({ massnahme: "fremd", firma: FREMDFIRMA }));
    expect(out.blocks[0].eigentum).toEqual({ massnahme: "josan" });
  });
});

describe("Wortlaut 254 · KETTE — la marque enregistree arrive dans la Checkliste", () => {
  // Le chemin complet : l ecran pose la marque sur le Kasten, la semaine est
  // ENREGISTREE (packWeek) puis RELUE (unpackWeek), et la Checkliste choisit
  // sa section avec. Sans la persistance, cette chaine rendrait « unbekannt »
  // apres le premier enregistrement, et personne ne l aurait vu passer.
  // La porte s appelle avec un BÜNDEL, pas avec des semaines : c est le
  // chemin exact de l ecran (`checklisteGrappen` → `postfachDerGruppe` →
  // `checklisteEntwurf`). Le raccourci aurait rendu un brouillon vide, et
  // trois cas seraient passes au vert sans rien mesurer.
  const entwurfVon = (week) => {
    const g = { ...checklisteGrappen({ weeks: [week] })[0], nurAnr: ANR };
    return checklisteEntwurf(postfachDerGruppe([week], g), { akte: "AKTE-2026-0254" });
  };

  it("TEMOIN DE LA MESURE — le brouillon lit bien CETTE Baustelle", () => {
    // Sans lui, les cas suivants passeraient par vacuite : un brouillon vide
    // ne dit « josan » pour personne.
    const e = entwurfVon(hinUndZurueck(wocheMitKasten({ massnahme: "josan" })));
    expect(e.anr).toBe(ANR);
    expect(e.bund && e.bund.kaesten.length).toBeGreaterThan(0);
  });

  it("« Fremdfirma » pose au Kasten ressort apres l enregistrement, avec sa firme", () => {
    const relu = hinUndZurueck(wocheMitKasten({ massnahme: "fremd", firma: FREMDFIRMA }));
    const e = entwurfVon(relu);
    expect(e.auftrag).toBe("fremd");
    expect(e.sektion).toBe("B");
    expect(e.fremd).toBe(true);
    expect(e.firma).toBe(FREMDFIRMA);
  });

  it("« Josan » pose au Kasten ressort apres l enregistrement", () => {
    const e = entwurfVon(hinUndZurueck(wocheMitKasten({ massnahme: "josan" })));
    expect(e.auftrag).toBe("josan");
    expect(e.sektion).toBe("A");
  });

  it("TEMOIN NEGATIF — sans marque, la Checkliste ne dit pas « Josan » par habitude", () => {
    const e = entwurfVon(hinUndZurueck(wocheMitKasten(null)));
    expect(e.auftrag).toBe("unbekannt");
    expect(e.sektion).toBeNull();
    expect(JSON.stringify(e)).not.toContain(FREMDFIRMA);
  });

  it("TEMOIN DE LA PERSISTANCE — la marque NON enregistree se perdrait", () => {
    // La preuve que la chaine ci-dessus mesure bien l ECRITURE : on retire la
    // cle du blob compact, et la Checkliste retombe sur l inconnu. Sans ce
    // temoin, les trois cas precedents passeraient meme si `packWeek` gardait
    // l objet vivant en memoire au lieu de l ecrire.
    const kompakt = packWeek(wocheMitKasten({ massnahme: "fremd", firma: FREMDFIRMA }));
    delete kompakt.blocks[0].e;
    const e = entwurfVon(unpackWeek(kompakt));
    expect(e.auftrag).toBe("unbekannt");
    expect(e.sektion).toBeNull();
    expect(JSON.stringify(e)).not.toContain(FREMDFIRMA);
  });
});

describe("Wortlaut 254 · la regle est CITEE, jamais recopiee", () => {
  it("`woche.js` applique la MEME normalisation que `zusatz.js`", () => {
    // Deux copies d une regle finissent toujours par diverger : c est
    // l histoire que `woche.js` raconte lui-meme a propos du Zusatz. Le banc
    // le mesure sur une entree que seule la porte commune sait nettoyer.
    const sale = { massnahme: "  JOSAN  ", firma: "   ", unbekanntesFeld: "x" };
    expect(hinUndZurueck(wocheMitKasten(sale)).blocks[0].eigentum)
      .toEqual(kastenEigentumNormalisieren(sale));
  });
});
