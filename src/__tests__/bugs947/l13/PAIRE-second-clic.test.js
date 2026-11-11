// ============================================================
//  BUGS-947 · L13 — LE SECOND CLIC, ET LA PAIRE QUI LE REFUSE.
//
//  CE QUE CE BANC MESURE, ET POURQUOI IL EST ECRIT AINSI. Trois portes de
//  ce lot etaient `ohne -> rot` sur DOUBLE CLICK, confirmees par DEUX
//  chemins independants : lecture a la main du code, et le banc du Gate
//  Sweep qui REJOUE le geste (`banc = FAIL`). Les trois EMPILENT ou
//  CUMULENT avec une identite frappee a l'ecriture : rejouees, elles
//  n'atterrissent jamais au meme endroit.
//
//  LA CONSIGNE DE LA MAISON, EN ENTIER, ET CHAQUE MOT A SON CAS ICI :
//    « LA PAIRE et pas la moitie · clef frappee AU NIVEAU MODULE · tenue
//      en `ref` · effacee AU SUCCES SEULEMENT · le banc envoie le second
//      clic SANS clef autant qu'avec · et le lint ne justifie jamais de
//      remonter la frappe dans le rendu. »
//
//  LE CAS « SANS CLEF » EST LE PLUS IMPORTANT DE CE FICHIER, et il
//  n'affirme PAS que la garde marche : il affirme qu'elle NE MARCHE PAS
//  sans sa moitie ecran. C'est cette mesure-la qui a tranche contre un
//  correctif de moitie ailleurs dans la campagne — un magasin garde seul
//  laisse passer deux appels nus, parce que rien ne les distingue. Si
//  quelqu'un « reparait » un jour la moitie magasin en la croyant
//  suffisante, ce cas rougirait et dirait pourquoi.
//
//  ET LA MOITIE ECRAN SE MESURE SUR LE TEXTE DU FICHIER, pas en montant
//  React : c'est l'usage de la maison pour les ecrans (n°437 lit ses
//  composants de la meme facon). Ce qu'on epingle n'est pas une forme
//  jolie, c'est la PROPRIETE qui fait vivre la garde — la frappe hors du
//  rendu. `react-hooks/purity` interdit `Math.random()` dans le corps
//  d'un composant, et la reparation naturelle (frapper au rendu) detruit
//  la garde EN SILENCE pendant que le lint passe au vert : deux appels
//  portent alors deux clefs, et la moitie magasin ne voit plus rien.
//
//  Aucune donnee reelle, magasin en memoire.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { unterkunftRepository, unterkunftZahlungRepository,
  UNTERKUNFT_KEY, UNTERKUNFT_ZAHLUNG_KEY } from "../../../modules/unterkunft/repository.js";
import { entscheidungRepository } from "../../../modules/statistik/entscheidungen.js";

const RACINE = join(new URL(".", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1"),
  "..", "..", "..", "modules");

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur("Banc L13");
});

const hausAnlegen = () => unterkunftRepository.anlegen(
  { name: "Haus Paire", adresse: "Teststr. 1", plaetze: 4, kostenMonat: 900,
    betten: ["B1", "B2"] }, "Banc");

const SEJOUR = { maId: "ma-1", name: "Max Mustermann", von: "2026-10-12", bis: "2026-10-18", bett: "B1" };

const belegungenVon = async (id) => {
  const s = await sGet(UNTERKUNFT_KEY, {});
  const u = (s.unterkuenfte || []).find((x) => x.id === id);
  return (u && u.belegungen) || [];
};
const zahlungenVon = async (id) => {
  const s = await sGet(UNTERKUNFT_KEY, {});
  const u = (s.unterkuenfte || []).find((x) => x.id === id);
  return (u && u.zahlungen) || [];
};

describe("① belegen — un lit pose deux fois n'est pas deux lits", () => {
  it("AVEC la clef : le second clic rend le MEME sejour et n'empile rien", async () => {
    const u = await hausAnlegen();
    const a = await unterkunftRepository.belegen(u.id, { ...SEJOUR, clientRequestId: "r-test-1" }, "Banc");
    const b = await unterkunftRepository.belegen(u.id, { ...SEJOUR, clientRequestId: "r-test-1" }, "Banc");
    expect(await belegungenVon(u.id)).toHaveLength(1);
    expect(b.id).toBe(a.id);
    expect(b.doppelt).toBe(true);
  });

  it("le rejeu rend les MEMES faits de lecture que le premier appel", async () => {
    const u = await hausAnlegen();
    const a = await unterkunftRepository.belegen(u.id, { ...SEJOUR, clientRequestId: "r-test-2" }, "Banc");
    const b = await unterkunftRepository.belegen(u.id, { ...SEJOUR, clientRequestId: "r-test-2" }, "Banc");
    // Le sejour est deja au magasin : s'il n'etait pas exclu de son propre
    // calcul, il se heurterait lui-meme et le rejeu inventerait un conflit.
    expect(b.bettKonflikte).toEqual(a.bettKonflikte);
    expect(b.bettWarnung).toBe(a.bettWarnung);
    expect(b.hausKonflikte).toEqual(a.hausKonflikte);
  });

  it("SANS clef : deux appels nus posent DEUX sejours — la moitie magasin ne garde rien seule", async () => {
    const u = await hausAnlegen();
    await unterkunftRepository.belegen(u.id, SEJOUR, "Banc");
    await unterkunftRepository.belegen(u.id, SEJOUR, "Banc");
    // CE CAS EST VOLONTAIREMENT VERT SUR DEUX. Il n'excuse pas la porte :
    // il nomme la raison pour laquelle la moitie ECRAN existe, et il
    // rougirait si quelqu'un croyait un jour la moitie magasin suffisante.
    expect(await belegungenVon(u.id)).toHaveLength(2);
  });

  it("deux clefs DIFFERENTES sont deux gestes : la maison ne les avale pas", async () => {
    const u = await hausAnlegen();
    await unterkunftRepository.belegen(u.id, { ...SEJOUR, clientRequestId: "r-a" }, "Banc");
    await unterkunftRepository.belegen(u.id, { ...SEJOUR, clientRequestId: "r-b" }, "Banc");
    expect(await belegungenVon(u.id)).toHaveLength(2);
  });
});

describe("② zahlungErfassen (porte legacy) — un loyer encaisse une fois", () => {
  it("AVEC la clef : un seul paiement, et le rejeu rend celui qui existe", async () => {
    const u = await hausAnlegen();
    const a = await unterkunftRepository.zahlungErfassen(u.id,
      { monat: "2026-10", betrag: 900, clientRequestId: "r-z-1" }, "Banc");
    const b = await unterkunftRepository.zahlungErfassen(u.id,
      { monat: "2026-10", betrag: 900, clientRequestId: "r-z-1" }, "Banc");
    const z = await zahlungenVon(u.id);
    expect(z).toHaveLength(1);
    expect(b.id).toBe(a.id);
    expect(z.reduce((s, x) => s + x.betrag, 0)).toBe(900);
  });

  it("SANS clef : 1800 € pour un loyer de 900 — l'ecran est la seconde moitie", async () => {
    const u = await hausAnlegen();
    await unterkunftRepository.zahlungErfassen(u.id, { monat: "2026-10", betrag: 900 }, "Banc");
    await unterkunftRepository.zahlungErfassen(u.id, { monat: "2026-10", betrag: 900 }, "Banc");
    const z = await zahlungenVon(u.id);
    expect(z).toHaveLength(2);
    expect(z.reduce((s, x) => s + x.betrag, 0)).toBe(1800);
  });
});

describe("③ erfassen (la route NORMALE, celle d'une maison planifiee)", () => {
  const echeance = async (u) => unterkunftZahlungRepository.planen(
    { unterkunftId: u.id, vertragId: "v-1", monat: "2026-10",
      faelligAm: "2026-10-05", betragSoll: 900 }, "Banc");
  const istVon = async (id) => {
    const s = await sGet(UNTERKUNFT_ZAHLUNG_KEY, {});
    const z = (s.zahlungen || []).find((x) => x.id === id);
    return z && z.betragIst;
  };

  it("AVEC la clef : le montant ne GONFLE pas — 900, pas 1800", async () => {
    const u = await hausAnlegen();
    const e = await echeance(u);
    await unterkunftZahlungRepository.erfassen(e.id, { betrag: 900, clientRequestId: "r-e-1" }, "Banc");
    await unterkunftZahlungRepository.erfassen(e.id, { betrag: 900, clientRequestId: "r-e-1" }, "Banc");
    expect(await istVon(e.id)).toBe(900);
  });

  it("un acompte PUIS un solde passent : la clef garde la liste, pas la derniere", async () => {
    const u = await hausAnlegen();
    const e = await echeance(u);
    await unterkunftZahlungRepository.erfassen(e.id, { betrag: 400, clientRequestId: "r-acompte" }, "Banc");
    await unterkunftZahlungRepository.erfassen(e.id, { betrag: 500, clientRequestId: "r-solde" }, "Banc");
    expect(await istVon(e.id)).toBe(900);
    // et le rejeu de l'ACOMPTE, arrive APRES le solde, ne regonfle rien :
    // c'est ce qu'une clef unique retenue seule aurait laisse passer.
    await unterkunftZahlungRepository.erfassen(e.id, { betrag: 400, clientRequestId: "r-acompte" }, "Banc");
    expect(await istVon(e.id)).toBe(900);
  });

  // PR-verw-c-05 (r28, 11.11.2026) : le temoin « 1800 encaisses pour 900 » decrivait un defaut que la porte
  // refuse maintenant — une echeance soldee ne prend un second versement que CONFIRME (surpaye nommee).
  it("SANS clef : le second versement sur une echeance soldee est refuse ; confirme, il passe (1800)", async () => {
    const u = await hausAnlegen();
    const e = await echeance(u);
    await unterkunftZahlungRepository.erfassen(e.id, { betrag: 900 }, "Banc");
    await expect(unterkunftZahlungRepository.erfassen(e.id, { betrag: 900 }, "Banc"))
      .rejects.toMatchObject({ code: "bereits_bezahlt" });
    expect(await istVon(e.id)).toBe(900);
    await unterkunftZahlungRepository.erfassen(e.id, { betrag: 900, ueberzahlungBestaetigt: true }, "Banc");
    expect(await istVon(e.id)).toBe(1800);
  });
});

describe("④ statusSetzen — un pas du cycle ne s'ecrit pas deux fois", () => {
  const vorschlag = async () => entscheidungRepository.vorschlagen({
    baustelle: "B01", bereich: "unterkunft", problem: "Leerstand",
    massnahme: "Haus wechseln", potenzialKosten: 400, potenzialErloes: 0,
    verantwortlich: "Verwaltung", verantwortlichDrole: "verwaltung" }, "GF");

  it("AVEC la clef : une seule ligne de verlauf pour un seul geste", async () => {
    const e = await vorschlag();
    const vorher = (e.verlauf || []).length;
    await entscheidungRepository.statusSetzen(e.id, "In Prüfung", "GF", null, { clientRequestId: "r-s-1" });
    const apres = await entscheidungRepository.statusSetzen(e.id, "In Prüfung", "GF", null,
      { clientRequestId: "r-s-1" });
    expect(apres.verlauf).toHaveLength(vorher + 1);
  });

  // mod-statistik 5 (11.11.2026) : le Cockpit appelle cette porte SANS clef (befehle.metier.js) — le temoin
  // « deux lignes pour un seul pas » decrivait donc un defaut vivant a l'ecran. Le pas deja tenu, sans note,
  // ne s'ecrit plus ; le temoin du besoin de la clef reste, sur le cas ou elle seule peut trancher (une note).
  it("SANS clef : le pas deja tenu, sans note, ne s'ecrit pas deux fois", async () => {
    const e = await vorschlag();
    const vorher = (e.verlauf || []).length;
    await entscheidungRepository.statusSetzen(e.id, "In Prüfung", "GF");
    const apres = await entscheidungRepository.statusSetzen(e.id, "In Prüfung", "GF");
    expect(apres.verlauf).toHaveLength(vorher + 1);
  });

  it("SANS clef, AVEC une note : deux lignes, deux horodatages — c'est la clef qui dedouble un rejeu", async () => {
    const e = await vorschlag();
    const vorher = (e.verlauf || []).length;
    await entscheidungRepository.statusSetzen(e.id, "In Prüfung", "GF", "Angebot liegt vor");
    const apres = await entscheidungRepository.statusSetzen(e.id, "In Prüfung", "GF", "Angebot liegt vor");
    expect(apres.verlauf).toHaveLength(vorher + 2);
  });
});

describe("⑤ LA MOITIE ECRAN — la frappe est HORS DU RENDU, et le lint n'y change rien", () => {
  const ECRAN = readFileSync(join(RACINE, "unterkunft", "components", "UnterkunftHaeuser.jsx"), "utf8");

  it("la fabrique de la clef est declaree AU NIVEAU MODULE", () => {
    // Au niveau module = colonne zero. Une declaration indentee vivrait
    // dans le corps du composant, ou `react-hooks/purity` l'interdit et ou
    // chaque rendu donnerait une clef neuve.
    expect(ECRAN).toMatch(/^const neuerZahlungsRuf = \(\) =>/m);
  });

  it("la clef est tenue dans un `ref`, jamais dans un etat ni dans une variable de rendu", () => {
    expect(ECRAN).toMatch(/const zahlungRufRef = useRef\(""\)/);
  });

  it("le geste frappe la clef A LA DEMANDE et la passe aux DEUX portes du meme bouton", () => {
    expect(ECRAN).toMatch(/if \(!zahlungRufRef\.current\) zahlungRufRef\.current = neuerZahlungsRuf\(\)/);
    // r28 (PR-verw-c-05) : le geste a grandi (Ist affiche, confirmation) — la fenetre est le geste ENTIER,
    // de sa declaration a sa fermeture, plus un nombre de caracteres.
    const geste = ECRAN.slice(ECRAN.indexOf("const zahlungSpeichern"),
      ECRAN.indexOf("\n  };\n", ECRAN.indexOf("const zahlungSpeichern")));
    // Les deux portes : `erfassen` quand une echeance tient le mois,
    // `zahlungErfassen` sans echeance. Un seul bouton, donc une seule clef.
    // r28 (PR-verw-c-05) : `erfassen` passe par l'aide `einzahlen(zid, betrag, rufKey)`, qui pose
    // `clientRequestId: rufKey` ; la route d'une echeance unique lui donne LA clef du bouton, la route
    // repartie en derive une par echeance (`ruf + ":" + t.id`, ruf = la meme clef).
    expect((geste.match(/clientRequestId: zahlungRufRef\.current/g) || []).length).toBe(1);
    expect(geste).toMatch(/clientRequestId: rufKey/);
    expect(geste).toMatch(/einzahlen\(faellig\.id, \+zahlung\.betrag, zahlungRufRef\.current\)/);
    expect(geste).toMatch(/const ruf = zahlungRufRef\.current;/);
    expect(geste).toMatch(/einzahlen\(t\.id, t\.betrag, ruf \+ ":" \+ t\.id\)/);
  });

  it("la clef est effacee APRES l'await et AVANT rien d'autre — au succes seulement", () => {
    // r28 (PR-verw-c-05) : le geste a grandi (Ist affiche, confirmation) — la fenetre est le geste ENTIER,
    // de sa declaration a sa fermeture, plus un nombre de caracteres.
    const geste = ECRAN.slice(ECRAN.indexOf("const zahlungSpeichern"),
      ECRAN.indexOf("\n  };\n", ECRAN.indexOf("const zahlungSpeichern")));
    const iAwait = geste.lastIndexOf("await unterkunftRepository.zahlungErfassen");
    const iVide = geste.indexOf('zahlungRufRef.current = "";', iAwait);
    const iCatch = geste.indexOf("} catch", iAwait);
    expect(iVide, "l'effacement doit exister apres l'ecriture").toBeGreaterThan(iAwait);
    // ET AVANT le `catch` : un effacement place dans le `catch` ou dans un
    // `finally` rendrait la clef perdue sur un echec, et le geste repris
    // deviendrait un SECOND versement.
    expect(iVide, "l'effacement ne doit pas vivre dans le catch/finally").toBeLessThan(iCatch);
  });

  it("un geste NEUF repart d'une clef vide : un second versement VOULU n'est pas avale", () => {
    expect(ECRAN).toMatch(/zahlungRufRef\.current = "";\s*\n\s*setZahlung\(\{ unterkunftId: u\.id/);
  });

  it("CINQUIEME EXIGENCE — changer le mois OU le montant relache la clef", () => {
    // ============================================================
    //  La clef survit a un echec, pour qu'une reprise reste LE MEME
    //  versement. Mais si l'ecriture a REUSSI au magasin pendant que sa
    //  reponse s'est perdue, l'ecran a dit « echec » et la clef est encore
    //  la : l'homme corrige le montant, reclique, et la porte rend le
    //  versement DEJA ECRIT. L'ecran annonce ✓ et la correction est avalee.
    //  De l'argent faux, sans un mot.
    //
    //  Donc : changer le contenu DECLARE un autre versement. L'exigence
    //  vient de L09 (`SakraKanal.jsx`, une phrase modifiee est un geste
    //  neuf) et c'est un cas special de la regle generale — un geste non
    //  repetable garde sa clef tant que c'est LE MEME geste, et pas une
    //  seconde apres.
    // ============================================================
    const champs = ECRAN.slice(ECRAN.indexOf("{zahlung && zahlung.unterkunftId === u.id"),
      ECRAN.indexOf("{zahlung && zahlung.unterkunftId === u.id") + 2600);
    // Les DEUX champs modifiables : le mois et le montant.
    const relaches = (champs.match(/zahlungRufRef\.current = "";/g) || []).length;
    expect(relaches, "le mois ET le montant relachent la clef").toBe(2);
    // et chaque relachement precede bien son `setZahlung`
    expect(champs).toMatch(/onChange=\{\(e\) => \{ zahlungRufRef\.current = "";\s*\n\s*setZahlung\(\{ \.\.\.zahlung, monat:/);
    expect(champs).toMatch(/onChange=\{\(e\) => \{ zahlungRufRef\.current = "";\s*\n\s*setZahlung\(\{ \.\.\.zahlung, betrag:/);
  });
});
