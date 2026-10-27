// ============================================================
//  LAUF 4 · GS-0 · D3 ⑤ — UN DROIT RETIRÉ APRÈS LA CONSTRUCTION DES
//  ARGUMENTS NE RETIRE RIEN, ET LA PORTE PASSE À BON DROIT.
//
//  CE QUE LA PREUVE DIT. `aktenRepository.konsolidieren` · LIVE RIGHT REMOVED :
//  « droit « akte » retiré à « lnb », l'écriture passe encore »
//  (BEWEIS-BANC-2026-11-28.jsonl:482, colonne CODE `gruen`).
//
//  LA GARDE EXISTE, À SA LIGNE, ET ELLE EST JUSTE :
//    projekte/repository.js:255
//      if (!darfSchreiben("akte", wer, schreibRechte === undefined
//            ? schreibRechteAktuell() : schreibRechte)) throw akteAnlegenRechtFehlt(wer);
//  C'est l'idiome que la maison a posé le 18.10 (train 4, colonne PRÜFSTAND)
//  pour CETTE porte et sa sœur `setzen`, après avoir mesuré le trou inverse :
//  « `schreibRechte = null` par défaut : l'appelant qui ne passait rien faisait
//  juger la matrice d'usine ». Le contrat est écrit deux lignes plus haut :
//  **absent = l'ambiant, nommé = ce qui est nommé.**
//
//  ALORS POURQUOI L'ÉCRITURE PASSE-T-ELLE ? PARCE QUE LE BANC NOMME `null`.
//  Le contrôle rejoue les arguments du geste du jour — `k.built`
//  (`banc/pruefer.mjs`, « const h = await rufen(k.tor, a, k.built) ») — et ces
//  arguments ont été construits AVANT que le contrôle ne retire le droit
//  (`setSchreibRechteAktuell` est appelé deux lignes plus haut, après la
//  construction). Or le champ de session du banc lit l'ambiant AU MOMENT DE LA
//  CONSTRUCTION (`banc/aufrufer.mjs`, « schreibRechte: () => schreibRechteAktuell() »),
//  et l'ambiant était alors vide : l'appel part donc avec `schreibRechte: null`
//  EXPLICITE. La porte fait exactement ce que son contrat promet — « nommé =
//  ce qui est nommé », et ce qui est nommé est « aucune surcharge » — donc elle
//  juge la matrice d'usine, où `akte` est ouvert aux quinze profils
//  (`roles.js:1586`, « ouvert aux quinze depuis le 29.09 »). L'écriture passe.
//  **Le retrait du droit n'a jamais atteint la porte.**
//
//  CE N'EST PAS LE TROU DE 2026-10-18 QUI SERAIT REVENU, et ce banc le mesure
//  dans les deux sens : avec la surcharge NOMMÉE, la porte refuse (clause ①) ;
//  avec le champ ABSENT, elle lit l'ambiant et refuse aussi (clause ②).
//  Le seul chemin qui passe est celui où l'appelant nomme `null` — et c'est le
//  banc qui le nomme, pas l'écran (`ProjekteBereich`/`App.jsx` passent leur
//  prop vivante, c'est tout le sens du correctif du 18.10).
//
//  PROPRIÉTAIRE DU REMÈDE : le contrôle, pas la porte — `banc/pruefer.mjs`
//  (M4/K12), avec deux remèdes possibles et aucun dans mes fichiers :
//    · reconstruire les arguments APRÈS `setSchreibRechteAktuell` (le contrôle
//      WRONG ACTOR reconstruit déjà sous une autre session), ou
//    · faire lire le champ de session PARESSEUSEMENT, à l'appel et non à la
//      construction (K2, `banc/aufrufer.mjs`).
//  CE QU'IL NE FAUT SURTOUT PAS FAIRE POUR VERDIR : reprendre
//  `schreibRechte === undefined` en `== null` dans la porte. Cela rendrait un
//  `null` nommé indiscernable d'un champ absent, donc INATTEIGNABLE le cas
//  « la direction n'a posé aucune surcharge, juge la matrice d'usine », et
//  effacerait le correctif du 18.10 en croyant le prolonger. Aucune ligne de
//  produit ne change ici : la porte a raison.
//
//  CE QUE CE BANC NE TRANCHE PAS : si le même mécanisme aveugle d'autres
//  cellules LIVE RIGHT REMOVED. Il ne joue QUE cette porte ; la famille se
//  mesure au rejeu, pas par déduction. Ce qu'il peut dire : toute porte qui
//  reçoit `schreibRechte` comme champ de session est exposée au même décalage.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";

const S = await import("../../lib/storage.js");
S.setDemo(true);
const R = await import("../../lib/roles.js");
const { schreibRollen, setSchreibRechteAktuell, ALLE_PROFILE } = R;
const { setVerlaufAkteur } = await import("../../lib/verlauf.js");
const { aktenRepository } = await import("../../modules/projekte/repository.js");

const PRUEFER = "scripts/v10/lauf4/banc/pruefer.mjs";
const AUFRUFER = "scripts/v10/lauf4/banc/aufrufer.mjs";
const ROLE = "lnb";
/** La surcharge du contrôle : tout le monde garde `akte`, sauf « lnb ». */
const SANS_LNB = { akte: schreibRollen("akte", null).filter((x) => x !== ROLE) };
/** La grappe telle que `akteSchluessel` la lit (`lib/akte.js:130`) : un objet
 *  qui nomme le chantier, pas un tableau. Sans clé, la porte ne consolide rien
 *  et « l'écriture passe encore » n'aurait rien mesuré. */
const GESTE = { gruppe: { baustelle: "VT2609-B02", anrs: ["AN-GS0-1"] }, kunde: "GS-0 Kunde", jahr: "2026", jetzt: new Date("2026-11-28T10:00:00Z") };
/** Le registre tel que les écrans le relisent — la porte de lecture de la
 *  maison (`aktenRepository.lesen`), pas une clé devinée. */
const registre = async () => ((await aktenRepository.lesen()) || {}).eintraege || [];

const appel = async (opts) => {
  try { return { ok: true, r: await aktenRepository.konsolidieren({ ...GESTE }, opts) }; }
  catch (e) { return { ok: false, motif: e.message }; }
};

beforeEach(async () => {
  for (const k of Object.keys(S.MEM)) delete S.MEM[k];
  setSchreibRechteAktuell(null);
  setVerlaufAkteur({ name: "GS-0 LN-Management", drole: ROLE });
});

describe("LAUF 4 · GS-0 · D3 ⑤ un droit retiré après la construction ne retire rien", () => {
  it("① la surcharge NOMMÉE arrive, et la porte refuse", async () => {
    const h = await appel({ drole: ROLE, schreibRechte: SANS_LNB, akteur: "GS-0", grund: "mesure" });
    expect(h.ok).toBe(false);
    expect(h.motif).toMatch(/[Bb]erechtigung|Recht/);
    expect(await registre()).toEqual([]);           // rien n'est écrit
  });

  it("② le champ ABSENT fait lire l'ambiant, et la porte refuse aussi (l'idiome du 18.10 tient)", async () => {
    setSchreibRechteAktuell(SANS_LNB);
    const h = await appel({ drole: ROLE, akteur: "GS-0", grund: "mesure" });
    setSchreibRechteAktuell(null);
    expect(h.ok).toBe(false);
    expect(h.motif).toMatch(/[Bb]erechtigung|Recht/);
    expect(await registre()).toEqual([]);
  });

  // ----------------------------------------------------------
  //  SI CETTE CLAUSE ROUGIT, LIS-LA AVANT DE LA RÉPARER : elle tient le
  //  contrat « nommé = ce qui est nommé ». Son rouge voudrait dire qu'un `null`
  //  nommé a cessé d'être distinguable d'un champ absent — c'est alors le
  //  correctif du 18.10 qu'on a effacé, et c'est lui qu'il faut remettre.
  it("③ LE CHEMIN DU BANC : `schreibRechte: null` nommé, l'ambiant vidé — la porte juge la matrice d'usine et écrit", async () => {
    setSchreibRechteAktuell(SANS_LNB);              // la direction a retiré le droit…
    const h = await appel({ drole: ROLE, schreibRechte: null, akteur: "GS-0", grund: "mesure" });
    setSchreibRechteAktuell(null);
    expect(h.ok).toBe(true);                        // … et l'appel nomme « aucune surcharge »
    expect(h.r.neu).toBe(true);
    expect((await registre()).length).toBe(1);      // l'écriture a bien eu lieu
  });

  it("④ la cause est dans l'instrument : le contrôle rejoue des arguments construits AVANT le retrait", () => {
    const p = readFileSync(PRUEFER, "utf8");
    const i = p.indexOf('async "LIVE RIGHT REMOVED"');
    const corps = p.slice(i, i + 1400);
    // le retrait, puis le rejeu des arguments du geste du jour — dans cet ordre
    const posRetrait = corps.indexOf("setSchreibRechteAktuell({");
    const posAppel = corps.indexOf("rufen(k.tor, a, k.built)");
    expect(posRetrait).toBeGreaterThan(-1);
    expect(posAppel).toBeGreaterThan(posRetrait);
    // et le champ de session lit l'ambiant AU MOMENT DE LA CONSTRUCTION
    expect(readFileSync(AUFRUFER, "utf8")).toContain("schreibRechte: () => schreibRechteAktuell()");
  });

  it("⑤ le retrait lui-même est bien formé : `akte` est ouvert aux quinze, le reste n'est pas vide", () => {
    // Une surcharge vide retomberait sur le standard (roles.js, « surcharge
    // inexploitable ») et le retrait serait un non-événement : ce n'est PAS le
    // cas ici, et il fallait le mesurer avant d'accuser l'ordre des étapes.
    expect(SANS_LNB.akte.length).toBeGreaterThan(0);
    expect(SANS_LNB.akte).not.toContain(ROLE);
    // 27.10.2026 R3.3 Inhaber-Entscheid : QM verliert `akte` (Migration 20261029144000).
    expect(schreibRollen("akte", null)).toEqual(ALLE_PROFILE.filter((p) => p !== "qm"));
    expect(schreibRollen("akte", SANS_LNB)).not.toContain(ROLE);
  });
});
