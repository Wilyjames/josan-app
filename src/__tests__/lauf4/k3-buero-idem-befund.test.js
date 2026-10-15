// ============================================================
//  LAUF 4 · K3 (l'oracle) — LE CONSTAT `D-IDEM-SANS-GARDE` DE M4, REJOUÉ SUR
//  LA VRAIE PORTE, ET SON ARGENT MESURÉ AU CENTIME.
//
//  POURQUOI CE BANC EXISTE, et pourquoi il est chez moi. L'ordre de la
//  campagne (relayé le 15.10) : quand je n'ai plus de rouge à moi, je sers la
//  file de M4 sur les clefs que l'oracle touche, je le déclare, et je corrige.
//  `bueroRepository.eintragen` est une de ces clefs — c'est elle qui alimente
//  `orakel.json#bueroMonat.2026-11` et le compteur du soir `bueroTage` — et le
//  constat porte de l'ARGENT, donc il passe devant.
//
//  CE QUE LA FILE DE M4 EN DIT (`BEFUNDE-M4-PART-D-APP.jsonl`, défaut
//  `D-IDEM-SANS-GARDE`, 15 gestes, 30 causes) : « bueroRepository.eintragen :
//  aucune garde du tout, 8 h payables au lieu de 4. Même racine que
//  D-IDEM-PATRON, même BLOQUÉ. »
//
//  CE QUE LE CODE D'AUJOURD'HUI FAIT (clause 546), et c'est le fond de ce
//  banc : le constat est JUSTE SUR L'ARGENT et PÉRIMÉ SUR LA CAUSE.
//    ① « Aucune garde du tout » n'est plus vrai. Depuis le 14.10 (forme (a),
//       tranchée par Wilfrid) la porte PORTE une garde — `clientRequestId`,
//       frappée par l'ÉMETTEUR — et elle MORD : même clef deux fois, une seule
//       ligne, et le second appel rend la première sans erreur
//       (`src/modules/lohn/buero.js:249-252`).
//    ② Mais la garde ne mord QUE si l'émetteur frappe une clef. Au banc,
//       PERSONNE ne la frappe : les 39 gestes du Drehbuch sur cette porte en
//       portent ZÉRO, et `aufrufer.mjs` n'en frappe que pour une autre porte
//       (`banc:${ctx.geste.id}`, ligne 1675).
//    ③ Et le paiement a UN PAS DE PLUS que le constat ne le dit : le doublon
//       est ENREGISTRÉ tout de suite (`erfasst`) mais n'est PAYÉ qu'une fois le
//       mois VALIDÉ — `monatPruefen` fait passer `erfasst` dans `stunden`.
//
//  DONC LE CONSTAT N'EST PAS « BLOQUÉ SUR LA FORME DU CORRECTIF » : la forme a
//  été tranchée et livrée. Ce qui reste est LA CLEF DE L'ÉMETTEUR, une ligne
//  chez l'appelant du banc (lot K2), avec son précédent déjà dans ce fichier.
//  Je ne l'écris pas : `aufrufer.mjs` n'est pas mon lot. Je la prouve.
//
//  CE BANC N'ÉCRIT RIEN DANS L'APP. Il rejoue, il mesure, il nomme.
//    TZ=Europe/Berlin npx vitest run src/__tests__/lauf4/k3-buero-idem-befund.test.js
// ============================================================
import { describe, it, expect, beforeAll, vi } from "vitest";
import { AKTEURE, alsAkteur, stammdatenLesenNorm } from "../vt2609/welt/welt.js";
import { mondeJusqua } from "../vt2609/welt/messung.js";
import { bueroRepository, bueroLohnMonat } from "../../modules/lohn/buero.js";

const MONAT = "2026-12";
const TAG = "2026-12-14";          // un jour de la fenêtre, dans un mois OUVERT
const HOMME = "m01";               // le seul homme de bureau du sol sur ce mois

/** La saisie de la matinée, telle que le Drehbuch l'écrit (sans clef). */
const matinee = (extra = {}) => ({ maId: HOMME, datum: TAG, von: "08:00", bis: "12:00",
  notiz: "LAUF 4, rejeu du constat D-IDEM de M4", akteur: AKTEURE.lohn.name, ...extra });

const essai = async (f) => { try { return { ok: true, r: await f() }; }
  catch (e) { return { ok: false, grund: String((e && e.message) || e) }; } };

/** La paie du bureau de cet homme sur ce mois, par SON moteur, jamais à la main. */
async function paie() {
  const sd = await stammdatenLesenNorm();
  const m = bueroLohnMonat(await bueroRepository.liste(), sd, MONAT,
    await bueroRepository.konfigListe());
  return (m && m[HOMME]) || null;
}

describe("D-IDEM-SANS-GARDE, rejoué sur `bueroRepository.eintragen`", () => {
  beforeAll(() => { vi.useFakeTimers(); });

  it("① la garde EXISTE et elle MORD : même clef deux fois, une seule ligne", async () => {
    await mondeJusqua(TAG);
    const avant = await paie();
    expect(avant, "le sol porte bien une ligne de bureau pour cet homme").toBeTruthy();

    const res = await alsAkteur(AKTEURE.lohn, async () => {
      const a = await essai(() => bueroRepository.eintragen(matinee({ clientRequestId: "k3-idem-1" })));
      const b = await essai(() => bueroRepository.eintragen(matinee({ clientRequestId: "k3-idem-1" })));
      return { a, b };
    });
    expect(res.a.ok, "le premier appel passe").toBe(true);
    expect(res.b.ok, "le second aussi — la garde ne rend PAS d'erreur à l'appelant").toBe(true);
    expect(res.b.r.id, "et il rend la ligne DÉJÀ ÉCRITE, le même identifiant")
      .toBe(res.a.r.id);

    const apres = await paie();
    expect(apres.eintraege - avant.eintraege,
      "UNE seule ligne de plus, pour deux appels : c'est la garde qui mord").toBe(1);
    expect(apres.erfasst - avant.erfasst, "et quatre heures enregistrées, pas huit").toBe(4);
  }, 300000);

  it("② sans clef, la garde ne peut pas mordre : deux appels, DEUX lignes", async () => {
    await mondeJusqua(TAG);
    const avant = await paie();
    const res = await alsAkteur(AKTEURE.lohn, async () => {
      const a = await essai(() => bueroRepository.eintragen(matinee()));
      const b = await essai(() => bueroRepository.eintragen(matinee()));
      return { a, b };
    });
    expect(res.a.ok && res.b.ok, "les deux appels passent, et aucun ne refuse").toBe(true);
    expect(res.b.r.id === res.a.r.id,
      "et ce sont DEUX lignes distinctes : `id: rid()` est frappé à chaque appel").toBe(false);

    const apres = await paie();
    expect(apres.eintraege - avant.eintraege, "deux lignes de plus pour une seule matinée").toBe(2);
    expect(apres.erfasst - avant.erfasst,
      "HUIT heures enregistrées pour quatre travaillées — le constat de M4 est juste").toBe(8);
  }, 300000);

  it("③ et l'argent : le doublon n'est payé qu'une fois le mois VALIDÉ, puis il l'est en plein", async () => {
    await mondeJusqua(TAG);
    const seul = await paie();

    const apresDoublons = await alsAkteur(AKTEURE.lohn, async () => {
      await bueroRepository.eintragen(matinee());
      await bueroRepository.eintragen(matinee());
      return paie();
    });
    // AVANT la validation : les heures sont ENREGISTRÉES, l'argent ne bouge pas.
    expect(apresDoublons.erfasst, "les heures enregistrées ont triplé").toBe(seul.erfasst * 3);
    expect(apresDoublons.betrag,
      "mais l'argent n'a PAS bougé : le bureau ne paie que les heures validées").toBe(seul.betrag);

    // APRÈS la validation : `monatPruefen` fait passer `erfasst` dans `stunden`.
    // Appel POSITIONNEL — la forme mesurée le 15.10 (rapport §17.6) : passée en
    // un objet, cette porte ne lirait pas son mois.
    const paye = await alsAkteur(AKTEURE.lohn, async () => {
      const r = await essai(() => bueroRepository.monatPruefen(MONAT, AKTEURE.lohn.name));
      expect(r.ok, `la validation du mois doit passer (${r.grund || ""})`).toBe(true);
      return paie();
    });
    expect(paye.stunden, "les douze heures sont désormais celles qui FONT FOI")
      .toBe(seul.erfasst * 3);
    expect(paye.betrag, "ET L'ARGENT A TRIPLÉ pour une seule matinée travaillée")
      .toBe(Math.round(seul.betrag * 3 * 100) / 100);
    expect(paye.betrag - seul.betrag,
      "le trou, en euros, pour UN homme et UNE matinée saisie trois fois")
      .toBeGreaterThan(0);
  }, 300000);

  it("④ et personne ne frappe la clef : les 39 gestes du Drehbuch n'en portent aucune", async () => {
    const { readdirSync, readFileSync } = await import("node:fs");
    const DIR = "docs/AUTOPILOT/VT2609/LAUF-4/drehbuch";
    let gestes = 0, avecClef = 0;
    for (const f of readdirSync(DIR).filter((x) => x.endsWith(".json"))) {
      let j; try { j = JSON.parse(readFileSync(`${DIR}/${f}`, "utf8")); } catch { continue; }
      const liste = Array.isArray(j) ? j : (j.gesten || j.schritte || j.eintraege || []);
      if (!Array.isArray(liste)) continue;
      for (const g of liste) {
        if (g.tor !== "bueroRepository.eintragen") continue;
        gestes++;
        if (/clientRequestId/.test(JSON.stringify(g.eingabe || {}))) avecClef++;
      }
    }
    expect(gestes, "le Drehbuch frappe bien cette porte, et souvent").toBeGreaterThan(30);
    expect(avecClef, "et AUCUN de ses gestes ne porte la clef que la garde attend").toBe(0);
    // LE REMÈDE, chez l'appelant du banc (lot K2), que je ne touche pas :
    //   "bueroRepository.eintragen": (eingabe, ctx) => ({ objekt: { ...eingabe,
    //     clientRequestId: eingabe.clientRequestId || `banc:${ctx.geste.id}` } })
    // Le précédent est DÉJÀ dans ce fichier, ligne 1675, pour une autre porte.
    // Et la clef `banc:<id du geste>` est la bonne forme pour les deux contrôles
    // qui portent ce rouge : DOUBLE CLICK et IDEMPOTENCE rejouent LE MÊME geste,
    // donc la même clef, donc la garde mord ; deux gestes DIFFÉRENTS qui
    // saisissent la même matinée gardent des clefs différentes, et c'est juste.
  });
});
