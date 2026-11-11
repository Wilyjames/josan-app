// ============================================================
//  BUGS-947 · L13 — LE RESIDU DE MA PROPRE GARDE, MESURE ET NOMME.
//
//  CE BANC N'EST PAS UN CORRECTIF. Il n'y a pas de defaut ouvert derriere
//  lui. Il enregistre LE PRIX d'une pose deja faite (la clef relachee au
//  changement de montant, cf. `PAIRE-second-clic.test.js` §⑤ cas 17) pour
//  que ce prix soit lisible, et surtout pour qu'un REFINEMENT plausible ne
//  l'augmente pas sans s'en apercevoir. Le §② est tout l'objet du fichier.
//
//  LA CAUSE, ET ELLE EST UNIQUE. Les deux portes d'encaissement posent
//  l'ecriture PUIS journalisent :
//      await sSet(...);            <- l'argent EST pose
//      await logEreignis({ ... }); <- et CECI peut lever
//  `logEreignis` passe par `sSeriell` donc par `mitWiederholung`, qui
//  RELEVE apres ses essais. Donc : ecriture reussie, journal en echec, la
//  porte jette, l'ecran annonce « echec » — alors que l'argent est pose.
//  C'est « UNE ECRITURE REUSSIE DONT LA REPONSE EST PERDUE ». L'ordre
//  « ecrire puis journaliser » est celui de toute la maison : ce n'est pas
//  a ce lot de le retourner, et on ne le retourne pas.
//
//  LES DEUX BRANCHES, ET POURQUOI CELLE-CI. Apres cet echec apparent
//  l'ecran garde la phrase ET la clef. Si l'utilisateur CORRIGE le montant
//  (900 mal saisi, il voulait 950) :
//    · clef GARDEE    -> meme clef -> la porte rend le paiement deja ecrit,
//      l'ecran dit ✓ et se vide. 900 € au magasin, 950 € dans la tete de
//      celui qui a clique. LA CORRECTION EST AVALEE, et rien, nulle part,
//      ne la contredit : toutes les colonnes sont coherentes et fausses.
//    · clef RELACHEE  -> clef neuve -> la correction part, ET LA PREMIERE
//      RESTE. `erfassen` CUMULE : 1850 € pour 900 dus.
//  On garde la seconde, et c'est un argument d'asymetrie, pas de gout :
//  une correction avalee ne laisse AUCUNE trace, un cumul en laisse une
//  qui se lit (§①), et les deux portes de remede existent deja
//  (`korrigieren` pour l'echeance, `zahlungLoeschen` pour la porte
//  legacy). Entre « faux sans trace » et « faux avec trace reparable »,
//  l'ordre n'est pas discutable.
//
//  MAIS LE PRIX EST REEL ET ON NE LE PRESENTE PAS COMME NUL — c'est §①.
//  La trace n'est PAS a l'endroit du geste : la carte de la maison, ou le
//  clic a eu lieu, montre une pastille « Bezahlt » exactement comme un
//  loyer paye au centime. Elle n'est que dans l'echeancier du contrat.
//  Le vrai remede n'est aucune des deux clefs : c'est que l'ecran RELISE
//  avant de declarer l'echec — si l'ecriture y est, ce n'etait pas un
//  echec, c'etait une reponse perdue. C'est un changement de ce que
//  l'ecran fait d'une erreur, donc une DECISION, et ce banc ne la prend
//  pas ; il la rend seulement impossible a oublier.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { unterkunftRepository, unterkunftZahlungRepository,
  UNTERKUNFT_KEY, UNTERKUNFT_ZAHLUNG_KEY } from "../../../modules/unterkunft/repository.js";
import { zahlungStatus, zahlungDifferenz, zahlungVorgabe } from "../../../modules/unterkunft/logic.js";

const RACINE = join(new URL(".", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1"),
  "..", "..", "..", "modules");

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur("Banc L13");
});

const hausAnlegen = () => unterkunftRepository.anlegen(
  { name: "Haus Residu", adresse: "Teststr. 2", plaetze: 4, kostenMonat: 900,
    betten: ["B1", "B2"] }, "Banc");

const echeance = (u) => unterkunftZahlungRepository.planen(
  { unterkunftId: u.id, vertragId: "v-1", monat: "2026-10",
    faelligAm: "2026-10-05", betragSoll: 900 }, "Banc");

const zeileVon = async (id) => {
  const s = await sGet(UNTERKUNFT_ZAHLUNG_KEY, {});
  return (s.zahlungen || []).find((x) => x.id === id);
};

// La correction apres une reponse perdue, telle que l'ecran la produit :
// DEUX clefs differentes pour UN seul geste voulu. C'est exactement ce que
// `zahlungRufRef.current = ""` dans les deux `onChange` fabrique.
// PR-verw-c-05 (r28, 11.11.2026) : sur une echeance SOLDEE, le second versement est refuse
// (`bereits_bezahlt`) ; l'ecran demande « Bereits bezahlt — trotzdem erfassen? » et ne cumule
// qu'apres ce oui. Le cumul mesure ci-dessous est donc celui d'une surpaye CONFIRMEE.
const zweiRufe = async (e) => {
  await unterkunftZahlungRepository.erfassen(e.id, { betrag: 900, clientRequestId: "r-perdu" }, "Banc");
  await unterkunftZahlungRepository.erfassen(e.id, { betrag: 950, clientRequestId: "r-korrigiert",
    ueberzahlungBestaetigt: true }, "Banc");
};

describe("① LE PRIX DE LA BRANCHE CHOISIE — ou la trace est, et ou elle n'est PAS", () => {
  it("le cumul a lieu : 1850 € pour 900 dus (deux clefs, un seul geste voulu)", async () => {
    const u = await hausAnlegen();
    const e = await echeance(u);
    // PR-verw-c-05 : sans le oui, la correction est REFUSEE et rien ne cumule
    await unterkunftZahlungRepository.erfassen(e.id, { betrag: 900, clientRequestId: "r-perdu" }, "Banc");
    await expect(unterkunftZahlungRepository.erfassen(e.id, { betrag: 950, clientRequestId: "r-korrigiert" }, "Banc"))
      .rejects.toMatchObject({ code: "bereits_bezahlt" });
    expect((await zeileVon(e.id)).betragIst).toBe(900);
    // avec le oui (la boite de l'ecran), le cumul a lieu
    await unterkunftZahlungRepository.erfassen(e.id, { betrag: 950, clientRequestId: "r-korrigiert",
      ueberzahlungBestaetigt: true }, "Banc");
    expect((await zeileVon(e.id)).betragIst).toBe(1850);
  });

  it("LA PASTILLE NE LE DIT PAS : « Bezahlt », comme un loyer paye au centime", async () => {
    const u = await hausAnlegen();
    const e = await echeance(u);
    await zweiRufe(e);
    const z = await zeileVon(e.id);
    expect(zahlungStatus(z, new Date("2026-10-20T12:00:00"))).toBe("Bezahlt");
    // et le temoin qui rend la mesure utile : un paiement EXACT rend le
    // meme mot. C'est ce qui fait que l'endroit du geste est muet — pas
    // une pastille mal choisie, une pastille qui ne distingue pas.
    expect(zahlungStatus({ betragSoll: 900, betragIst: 900 }, new Date("2026-10-20T12:00:00")))
      .toBe("Bezahlt");
  });

  it("LA VUE D'ENSEMBLE NE LE DIT PAS : son filtre ne garde que Überfällig/Fällig", async () => {
    const u = await hausAnlegen();
    const e = await echeance(u);
    await zweiRufe(e);
    const status = zahlungStatus(await zeileVon(e.id), new Date("2026-10-20T12:00:00"));
    // `UnterkunftUebersicht.jsx` — « if (status !== "Überfällig" && status
    // !== "Fällig") continue; ». L'avis et la ligne d'alarme sortent tous
    // deux de la, donc un trop-paye n'atteint ni l'un ni l'autre.
    expect(status === "Überfällig" || status === "Fällig").toBe(false);
  });

  it("LA BOITE NE REPROPOSE PAS LE DOUBLE : la proposition est bornee a 0", async () => {
    const u = await hausAnlegen();
    const e = await echeance(u);
    await zweiRufe(e);
    const z = await zeileVon(e.id);
    expect(zahlungVorgabe(z)).toBe(0);
    // et c'est bien une BORNE, pas la difference : la difference est
    // negative au meme instant. Les deux chiffres sont differents et
    // chacun est a sa place — §② tient cette difference-la.
    expect(zahlungDifferenz(z)).toBe(-950);
  });

  it("LA SEULE TRACE : trois colonnes qui se contredisent dans l'echeancier", async () => {
    const u = await hausAnlegen();
    const e = await echeance(u);
    await zweiRufe(e);
    const z = await zeileVon(e.id);
    // `UnterkunftVertraege.jsx` rend Soll · Ist · Differenz cote a cote,
    // sans filtre, pour chaque mois du contrat. C'est la, et seulement la,
    // qu'un lecteur voit que quelque chose ne va pas.
    expect(+z.betragSoll).toBe(900);
    expect(+z.betragIst).toBe(1850);
    expect(zahlungDifferenz(z)).toBeLessThan(0);
    expect(zahlungDifferenz(z)).not.toBe(0);   // sinon la cellule rend « — »
  });

  it("LA PORTE LEGACY, ELLE, laisse DEUX LIGNES — un residu qui se voit", async () => {
    const u = await hausAnlegen();
    await unterkunftRepository.zahlungErfassen(u.id,
      { monat: "2026-10", betrag: 900, clientRequestId: "r-perdu" }, "Banc");
    await unterkunftRepository.zahlungErfassen(u.id,
      { monat: "2026-10", betrag: 950, clientRequestId: "r-korrigiert" }, "Banc");
    const s = await sGet(UNTERKUNFT_KEY, {});
    const zs = ((s.unterkuenfte || []).find((x) => x.id === u.id) || {}).zahlungen || [];
    // DEUX lignes, pas un nombre gonfle : la porte qui EMPILE a le residu
    // benin, celle qui CUMULE a le residu muet. La gravite d'une reponse
    // perdue ne depend pas de la garde — elle depend de la forme de
    // l'ecriture en dessous. Et `zahlungLoeschen` existe pour celle-ci.
    expect(zs.length).toBe(2);
    expect(zs.map((x) => +x.betrag).sort((a, b) => a - b)).toEqual([900, 950]);
  });
});

describe("② LA TRACE DOIT RESTER VISIBLE — et voici le refinement qui l'effacerait", () => {
  const VERTRAEGE = readFileSync(
    join(RACINE, "unterkunft", "components", "UnterkunftVertraege.jsx"), "utf8");

  // On ancre sur le `data-label`, qui est du CONTENU VU PAR L'UTILISATEUR,
  // et jamais sur un numero de ligne : un temoin qui tient une ADRESSE
  // rougit quand la correction DEPLACE, et se tait quand elle REFINE.
  const cellule = (etikett) => {
    const i = VERTRAEGE.indexOf('data-label={tt("' + etikett + '")}');
    expect(i, "la cellule " + etikett + " de l'echeancier existe").toBeGreaterThan(-1);
    const fin = VERTRAEGE.indexOf("</td>", i);
    return VERTRAEGE.slice(i, fin > i ? fin : i + 300);
  };

  it("la cellule Differenz rend la DIFFERENCE, non bornee", () => {
    const c = cellule("Differenz");
    expect(c).toContain("zahlungDifferenz(");
    // CE QUE CE CAS PROTEGE, ET C'EST TOUT LE FICHIER. `zahlungVorgabe =
    // Math.max(0, zahlungDifferenz(z))` vit DEUX LIGNES plus loin dans
    // `logic.js`. Borner cette cellule « par coherence » est donc le
    // prochain geste naturel — et il transformerait la SEULE trace d'un
    // trop-paye en « — ». Le faux avec trace deviendrait faux sans trace,
    // c'est-a-dire exactement la branche qu'on a refusee en §①.
    // Les deux chiffres sont deliberement differents : la PROPOSITION se
    // borne (on ne demande pas d'encaisser un negatif), la LECTURE ne se
    // borne pas (on ne cache pas un trop-paye).
    expect(c).not.toContain("zahlungVorgabe");
    expect(c).not.toContain("Math.max");
  });

  it("et la proposition, elle, RESTE bornee : les deux roles ne se confondent pas", () => {
    expect(zahlungVorgabe({ betragSoll: 900, betragIst: 1850 })).toBe(0);
    expect(zahlungDifferenz({ betragSoll: 900, betragIst: 1850 })).toBe(-950);
    // n°437 en miroir : un chiffre qui dit « quelque chose ne va pas » ne
    // se peint pas en neutre. Ici le neutre serait « — ».
  });
});
