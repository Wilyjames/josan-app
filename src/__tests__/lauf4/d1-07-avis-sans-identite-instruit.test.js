// ============================================================
//  LAUF 4 · LOT D1 · `D-AVIS-SANS-IDENTITE-AUTRES`, INSTRUIT — LE CONSTAT
//  VISE LE TRANSPORT, ET LE TRANSPORT NE PEUT PAS INVENTER UNE IDENTITÉ.
//
//  CE QUE LA FILE DE M4 M'ATTRIBUE : `D-AVIS-SANS-IDENTITE-AUTRES`, 1 geste
//  (`2026-11-26|einsatzleiter|passage|notificationsRepository.sende#kontrolle`),
//  marqué **PRÉSUMÉ, non instruit** — « même forme que le premier, sur 3
//  portes dont les avis ne passent pas par `ereignisse.js` ». COORD a demandé
//  de l'instruire AVANT de corriger, et de dire si ce n'en est pas un.
//
//  CE QUE « SANS IDENTITÉ » VEUT DIRE ICI, et ce n'est pas l'acteur : c'est
//  l'`id` STABLE de l'avis. La règle de la maison, écrite et mesurée en
//  production le 08.08 : « RÉÉMETTRE À L'IDENTIQUE N'EST PAS ÉMETTRE ». Avec
//  un `id` stable, une réémission au même contenu rend l'entrée d'origine et
//  n'écrit rien ; sans `id`, elle EMPILE. C'est ce doublon-là que le constat ⑧
//  a mesuré sur `bestaetigungRepository.antwort` (corrigé au train 66).
//
//  POURQUOI CE N'EST PAS UN DÉFAUT DE `sende`. Le geste porte sur
//  `notificationsRepository.sende`, qui est le TRANSPORT. L'identité d'un avis
//  est la chose que seul son APPELANT connaît : deux événements réellement
//  distincts peuvent porter le même texte, et dédupliquer sur le contenu les
//  confondrait. `sende` tient la règle dès qu'on lui donne une identité, et ne
//  peut rien tenir sans. Le mesurer ici, c'est mesurer le transport et lui
//  reprocher de ne pas devenir voyant.
//
//  CE QUE J'AI TROUVÉ EN L'INSTRUISANT, et qui vaut mieux qu'un correctif :
//  **39 appels d'app envoient un avis sans `id` stable** (relevé par lecture
//  de source sur `src/modules/**`). Ce n'est pas 3. Mais ce n'est pas non plus
//  39 défauts : un avis n'EMPILE que si sa porte peut REJOUER. Là où la porte
//  refuse le second passage, l'avis ne peut pas doubler, `id` ou pas — mesuré
//  ci-dessous sur `kraftstoffRepository.belegPruefen`, qui lève
//  « nicht prüfbar » au second appel.
//
//  MA RECOMMANDATION À COORD, dans ce banc pour qu'elle ne se perde pas :
//  ne touchez pas à `sende`. Repointez le constat sur les portes qui PEUVENT
//  rejouer et qui envoient sans `id` — c'est un sous-ensemble mesurable, et
//  c'est là que le doublon est possible. Donner un `id` aux 39 à l'aveugle
//  serait un balayage de confort, pas une correction de défaut, et il
//  toucherait quatre lots à la fois.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { _resetDemo, notificationsRepository } from "../../modules/notifications/repository.js";
import { kraftstoffRepository, FUELREQ_KEY } from "../../modules/kraftstoff/repository.js";

const MA = { id: "P-D1-07", name: "Timon Ruf" };
const CHEF = "Kraftstoff-Manager";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
  setVerlaufAkteur({ name: "Wilfrid", rolle: "Administrator" });
});

const glocke = () => notificationsRepository.list({ art: "ma", id: MA.id });
const AVIS = { an: "ma:" + MA.id, typ: "essai_d1", prioritaet: "info",
  titel: "Essai", text: "Le même texte, mot pour mot.", ziel: { tab: "antr" } };

// ------------------------------------------------------------
//  ① LE MÉCANISME — L'IDENTITÉ EST CE QUI PERMET DE NE PAS EMPILER
// ------------------------------------------------------------
describe("① `sende` tient la règle dès qu'on lui donne une identité", () => {
  it("AVEC un `id` stable, réémettre à l'identique n'écrit rien de plus", async () => {
    const avant = (await glocke()).length;
    await notificationsRepository.sende({ ...AVIS, id: "d1-essai-stable" });
    const apresUn = (await glocke()).length;
    expect(apresUn, "le premier avis est écrit").toBe(avant + 1);
    await notificationsRepository.sende({ ...AVIS, id: "d1-essai-stable" });
    expect((await glocke()).length, "le second ne double pas").toBe(apresUn);
  });

  it("SANS `id`, elle empile — et c'est exactement le défaut du constat ⑧", async () => {
    const avant = (await glocke()).length;
    await notificationsRepository.sende({ ...AVIS });
    await notificationsRepository.sende({ ...AVIS });
    expect((await glocke()).length, "deux lignes pour un seul fait").toBe(avant + 2);
  });

  it("et le transport NE PEUT PAS la deviner : deux faits distincts peuvent porter le même texte", async () => {
    // C'est la raison de fond, et elle n'est pas un détail : dédupliquer sur
    // le CONTENU confondrait deux événements réels. L'identité appartient à
    // l'appelant, qui seul sait si c'est le même fait.
    const avant = (await glocke()).length;
    await notificationsRepository.sende({ ...AVIS, id: "fait-A" });
    await notificationsRepository.sende({ ...AVIS, id: "fait-B" });
    expect((await glocke()).length, "deux faits, deux lignes, même texte").toBe(avant + 2);
  });
});

// ------------------------------------------------------------
//  ② UN AVIS SANS `id` N'EMPILE QUE SI SA PORTE PEUT REJOUER
// ------------------------------------------------------------
describe("② Là où la porte refuse le rejeu, l'avis ne peut pas doubler", () => {
  it("`belegPruefen` envoie sans `id`, et ne peut pourtant pas doubler : elle lève au second appel", async () => {
    const a = await kraftstoffRepository.einreichen({
      maId: MA.id, name: MA.name, maName: MA.name, besonderheit: true,
      besonderheitGrund: "x", startAdresse: "a", zielAdresse: "b",
      kmBerechnet: 10, betragVorschlag: 50, fahrzeugId: "DA-AB 1100" });
    const tx = await kraftstoffRepository.annehmen({
      anfrageId: a.id, betragFreigegeben: 50, notiz: "ok", bearbeiter: CHEF });
    await kraftstoffRepository.belegEinreichen({
      maId: MA.id, transaktionId: tx.transaktionId, dateiId: "d", belegBetrag: 50, ocrBetrag: 50 });
    const bel = MEM[FUELREQ_KEY].belege.find((b) => b.transaktionId === tx.transaktionId);

    const avant = (await glocke()).length;
    await kraftstoffRepository.belegPruefen({ belegId: bel.id, betragFinal: 50, bearbeiter: CHEF });
    const apresUn = (await glocke()).length;
    expect(apresUn, "un avis part").toBe(avant + 1);

    await expect(kraftstoffRepository.belegPruefen({
      belegId: bel.id, betragFinal: 50, bearbeiter: CHEF })).rejects.toThrow(/nicht prüfbar/i);
    expect((await glocke()).length, "le rejeu est refusé, donc rien ne double").toBe(apresUn);
  });
});
