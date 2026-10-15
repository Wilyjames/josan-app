// ============================================================
//  LAUF 4 · D1 · L'AVIS DU RETRAIT DE CONFIRMATION — QUI L'ÉMET, ET SOUS
//  QUEL CONTRAT.
//
//  15.10.2026 · ATTRIBUÉ. La fenêtre E1 `session_01T3gnaTfynkM4wPgDgRAAAx` a
//  relevé dans l'instantané du J0 un écart NEUF (les 31 autres de son fichier
//  sont du bruit connu de `2026-10`) :
//  [16.10 — CORRECTION D'ADRESSE : cet en-tête disait « E1 » tout court, et DEUX
//  fenêtres portent ce nom de lot. `session_01HgrJPsNPiMBnhL8pG82qJK` m'a reprise
//  — elle n'a jamais posé cette question. UN NOM DE LOT N'EST PAS UNE ADRESSE.]
//    { anzahl: 1, art: "avis_kv_sans_ligne", domaene: "notifications",
//      ref: "2026-11 bestaetigung_zurueckgenommen" }
//  — un avis dans le KV sans sa ligne en table. Il le NOMME et ne le tranche
//  pas, et sa raison est juste : la réponse dépend de savoir si l'émission
//  est en BEST-EFFORT ou en GARANTIE, et `notifications` est mon domaine.
//
//  LA COORDINATION POSAIT DEUX QUESTIONS, LA PREMIÈRE POUVANT TUER LA
//  SECONDE : ① `zuruecknehmen` passe-t-elle par `laeuteAlle` (que K1 vient de
//  corriger : son `try` ne couvrait que l'émission, pas la CONSTRUCTION du
//  lot, évaluée avant d'y entrer) ? ② sinon, best-effort ou garantie ?
//
//  ① RÉPONSE MESURÉE : NON, ET MÊME PAS PAR LE REPOSITORY.
//  `modules/bestaetigung/repository.js` n'importe pas `laeuteAlle` : il a son
//  propre `melde(n)` (`:51-54`), au contrat écrit — « un échec de cloche ne
//  doit jamais faire échouer l'action métier ». Mais `zuruecknehmen`
//  (`:349`) NE L'APPELLE PAS : elle écrit `state:conf2` et trace
//  `bestaetigung_zurueckgenommen` au Verlauf, et c'est tout.
//  **Le seul émetteur de cet avis dans toute l'app est `src/legacy/App.jsx`
//  (ligne mesurée par ce banc, pas citée de mémoire)** — l'écran, pas le
//  magasin. Donc le correctif de K1 ne peut pas être la cause de cet écart,
//  et la question ② reste entière.
//
//  ② CE QUE J'AI LU, ET QUI RÉPOND PAR LA FORME DE LA MAISON. La façade
//  `sende` écrit le KV en l'ATTENDANT (`await backends[be].sende(n)`) et
//  passe la table à `spiegleNotifTabelle`, qui est une IIFE non attendue dont
//  le seul traitement d'échec est un `console.warn` (`repository.js:1835`).
//  « UN AVIS DANS LE KV SANS SA LIGNE EN TABLE » EST DONC LE COMPORTEMENT
//  DÉCLARÉ, et les deux colonnes sont remplies : la maison dit POURQUOI
//  (« le KV reste TOUJOURS écrit — rollback d'équipe possible à tout
//  instant — et en mode équipe chaque émission part AUSSI dans la table »),
//  et les SŒURS ne peuvent pas faire autrement parce qu'il n'y a pas de
//  sœurs : **il y a UNE porte, et tous les émetteurs de l'app passent par
//  elle.** Ce n'est pas un défaut.
//
//  ③ MAIS LA MESURE A TROUVÉ AUTRE CHOSE, ET C'EST UN DÉFAUT : L'AVIS DU
//  RETRAIT PART SANS `id`. La maison REMPLACE sur le même id (forme ⑦ de la
//  coordination) ; sans id, le squelette en fabrique un (`nx-…`) et l'avis
//  S'EMPILE. Deux retraits sur la même journée et la même personne = deux
//  cloches, pour un seul fait à savoir. C'est la famille que j'ai déjà
//  corrigée pour la cloche du Sakra (`ln`, 14.10). Son émetteur est App.jsx :
//  je l'ai d'abord MESURÉE ET NOMMÉE sans y toucher, puis POSÉE sur ordre de
//  la coordination, PAR REMPLACEMENT — la même ligne, aucune insérée.
//  Mesuré avant/après : 27 222 citations identiques une à une, plus haute
//  ligne citée 21 985 inchangée, 22 021 = 22 021 lignes, numstat 9/9.
//  La clause ③bis lit l'app et rougit si l'id repart ; la ③ garde la mesure
//  du défaut (ce que la pose empêche) et la ④ le témoin du remède.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo, setGlobalDemo, sGet, sSet } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { notificationsRepository, _resetDemo } from "../../modules/notifications/repository.js";
import { bestaetigungRepository, CONF2_KEY } from "../../modules/bestaetigung/repository.js";
// La clef de `conf2` s'IMPORTE, elle ne se recopie pas (S-072).
import { wKey } from "../../modules/bestaetigung/logic.js";

const TYP = "bestaetigung_zurueckgenommen";
/** La charge que l'écran envoie, relevée sur sa ligne — sans `id`, comme là-bas. */
const AVIS_DE_L_ECRAN = Object.freeze({
  an: "ma:m01", typ: TYP, prioritaet: "wichtig",
  titel: "Bestätigung zurückgenommen",
  text: "Mi · 23.11-29.11.26 — bitte diesen Tag erneut bestätigen. Fehler im Plan",
  ziel: { tab: "plan", weekTag: "23.11-29.11.26", block: 0, tag: 3 },
});

async function welt() {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false); setVerlaufAkteur(null); _resetDemo();
}
const toutes = () => notificationsRepository.meldungenVomTyp(null);

describe("D1 · l'avis du retrait de confirmation", () => {
  beforeEach(welt);

  it("① LE SEUL ÉMETTEUR DE CET AVIS EST L'ÉCRAN, PAS LE MAGASIN", () => {
    // Mesuré sur les sources, pas cité de mémoire : qui porte ce `typ` dans un
    // appel d'émission ?
    const bestaetigung = readFileSync("src/modules/bestaetigung/repository.js", "utf8");
    const app = readFileSync("src/legacy/App.jsx", "utf8");
    expect(bestaetigung.includes("laeuteAlle"),
      "`bestaetigung` n'importe PAS `laeuteAlle` — le correctif de K1 n'est pas la cause").toBe(false);
    expect(bestaetigung.includes("async function melde"),
      "il a son propre wrapper best-effort, au contrat écrit").toBe(true);
    // L'écran, lui, émet bien ce type.
    const lignes = app.split("\n");
    const sites = lignes.map((l, i) => (l.includes("typ:\"" + TYP + "\"")
      || l.includes('typ: "' + TYP + '"') ? i + 1 : 0)).filter(Boolean);
    expect(sites.length, "ANTI-CREUX : l'écran émet bien cet avis, à un seul endroit").toBe(1);
    expect(lignes[sites[0] - 1], "et il l'émet par la porte publique").toContain("notificationsRepository.sende(");
  });

  it("② `zuruecknehmen` N'ÉMET AUCUNE CLOCHE — elle écrit et elle trace, c'est tout", async () => {
    // 15.10.2026 — MA PREMIÈRE VERSION SEMAIT PAR `antwort` ET L'ANTI-CREUX A
    // MORDU : `state:conf2` valait `{}`, donc `zuruecknehmen` sortait sur son
    // `if (!(k in conf2)) return;` et mon « aucune cloche » ne mesurait RIEN.
    // On sème donc directement la confirmation que cette porte-ci vient
    // retirer, sous la clef que la maison calcule (`wKey`, importée).
    const TAG = "23.11-29.11.26", NAME = "Jonas Weber";
    const k = wKey(TAG, NAME);
    await sSet(CONF2_KEY, { [k]: { schichten: { "23.11-29.11.26|0|3": { st: "bestaetigt", ts: "2026-11-25T08:00:00.000Z", quelle: "app" } } } });
    expect(k in (await sGet(CONF2_KEY, {})), "ANTI-CREUX : la confirmation à retirer est bien là").toBe(true);

    const avant = (await toutes()).length;
    await bestaetigungRepository.zuruecknehmen(TAG, NAME, "Fehler im Plan");

    // ANTI-CREUX, L'AUTRE MOITIÉ : la porte a bien AGI.
    expect(k in (await sGet(CONF2_KEY, {})),
      "le retrait a bien effacé la confirmation — sinon la clause ne mesure rien").toBe(false);
    const apres = await toutes();
    expect(apres.filter((n) => n.typ === TYP),
      "le magasin n'émet pas cette cloche : c'est l'écran qui l'émet").toEqual([]);
    expect(apres.length, "et il n'en émet aucune autre à la place").toBe(avant);
  });

  it("③bis LA POSE — L'ÉCRAN DONNE MAINTENANT UN `id` DÉTERMINISTE, DÉRIVÉ DU FAIT", () => {
    // 15.10.2026 · POSÉ DANS App.jsx SUR ORDRE DE LA COORDINATION, et PAR
    //  REMPLACEMENT : la même ligne, aucune ligne insérée. Mesuré avant/après :
    //  27 222 citations « App.jsx:<n> » identiques UNE À UNE, plus haute ligne
    //  citée 21 985 inchangée, 22 021 = 22 021 lignes, numstat 9/9.
    //  Ce fichier porte le record de citations de la maison : une insertion à
    //  la ligne 12 821 en aurait déplacé quatorze mille.
    //  LA CLAUSE LIT L'APP, pas un souvenir : si l'id repart, elle rougit.
    const app = readFileSync("src/legacy/App.jsx", "utf8");
    const ligne = app.split("\n").find((l) => l.includes('typ:"' + TYP + '"'));
    expect(ligne, "ANTI-CREUX : l'émission est bien là").toBeTruthy();
    expect(ligne, "l'avis porte un id, sinon il s'empile").toMatch(/\bid:\s*"bestaetigung-zurueck:"/);
    // Et l'id est DÉRIVÉ DU FAIT — la semaine, le jour, l'homme — et non d'un
    // compteur ni d'une horloge : c'est ce qui fait qu'un second retrait
    // REMPLACE au lieu de s'ajouter.
    for (const part of ["week.tag", "z.tag", "m.id"])
      expect(ligne, `l'id dérive de ${part}`).toContain(part);
    expect(ligne.includes("Date.now()"), "ni horloge ni compteur dans l'id").toBe(false);
  });

  it("③ CE QUE LA POSE EMPÊCHE — SANS `id`, L'AVIS DU RETRAIT S'EMPILE", async () => {
    await notificationsRepository.sende({ ...AVIS_DE_L_ECRAN });
    await notificationsRepository.sende({ ...AVIS_DE_L_ECRAN });
    const deux = (await toutes()).filter((n) => n.typ === TYP);
    expect(deux.length, "deux retraits du même jour pour la même personne = DEUX cloches").toBe(2);
    expect(new Set(deux.map((n) => n.id)).size, "deux ids fabriqués, donc aucun remplacement").toBe(2);
    for (const n of deux) expect(String(n.id)).toMatch(/^nx-/);
  });

  it("④ TÉMOIN DU REMÈDE — avec un `id` dérivé du fait, la maison REMPLACE", async () => {
    // Le remède ne s'invente pas : c'est la forme ⑦ de la coordination, et la
    // maison la pratique déjà (la cloche du Postfach, « une cloche par pièce,
    // jamais deux »). L'id du fait, ici, est le triplet jour + semaine + homme.
    const avecId = { ...AVIS_DE_L_ECRAN, id: "bestaetigung-zurueck:23.11-29.11.26:3:m01" };
    await notificationsRepository.sende({ ...avecId });
    await notificationsRepository.sende({ ...avecId, text: avecId.text + " (zweiter Grund)" });
    const un = (await toutes()).filter((n) => n.typ === TYP);
    expect(un.length, "une seule cloche vivante, la dernière").toBe(1);
    expect(un[0].id).toBe(avecId.id);
    expect(un[0].text, "et c'est le DERNIER motif que la personne lit").toContain("zweiter Grund");
  });

  it("⑤ LE CONTRAT DU MIROIR EN TABLE EST ÉCRIT DANS LA PORTE UNIQUE", () => {
    const src = readFileSync("src/modules/notifications/repository.js", "utf8");
    // Le KV est ATTENDU ; le miroir en table ne l'est pas, et son seul
    // traitement d'échec est un cri. C'est la réponse à la question de
    // `session_01T3gnaTfynkM4wPgDgRAAAx` :
    // best-effort, par construction, et pour tous les émetteurs à la fois.
    const miroir = src.slice(src.indexOf("function spiegleNotifTabelle"));
    const corps = miroir.slice(0, miroir.indexOf("\n}"));
    expect(corps, "le miroir part dans une IIFE non attendue").toContain("(async () => {");
    expect(corps, "et son échec ne fait que crier").toContain("console.warn");
    expect(corps.includes("throw"), "il ne lève jamais").toBe(false);
  });
});
