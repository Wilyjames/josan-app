// ============================================================
//  M4 · LES SIX AVIS QUI NE SONT PAS PARTIS — LA RÉSERVE, LEVÉE PAR LA MESURE.
//
//  POURQUOI CE BANC EXISTE. Après l'instruction de la famille de l'avis
//  (45 causes, 16 portes, `outils/M4/avis-conditions.json`), SIX causes restent
//  des défauts d'app : la porte sonne, la condition était remplie, et aucun avis
//  n'est parti. J'ai écrit dans la file une RÉSERVE sur quatre d'entre elles,
//  et elle doit être levée par une mesure, pas par un raisonnement :
//
//    · les deux portes d'`abschluss` envoient SANS condition —
//      `for (const an of ["dispo:chefin", "dispo:lohn"])` — mais dans un
//      `try/catch` qui n'écrit qu'un `console.warn` (abschluss/repository.js:275
//      et :381) ;
//    · les deux portes du `ln/postfach` envoient UNE FOIS PAR PROFIL qui a la
//      vue LN — `for (const drole of profileMitAnsicht(LN_ANSICHT))` — donc
//      rien du tout si ce tableau est vide (postfachRepository.js:263 et :355).
//
//  ET LE MODULE DES AVIS JETTE CE QU'IL NE SAIT PAS ADRESSER, en le disant :
//    notifications/repository.js:1346  « [notif] ohne Empfänger: <typ> »
//    notifications/repository.js:1357  « [notif] unbekannter Empfänger „X" —
//                                        diese Nachricht erreicht NIEMANDEN »
//  Un avis peut donc PARTIR et n'arriver nulle part. Les deux cas se corrigent
//  à des endroits opposés — une boucle vide est un monde de banc incomplet (K3),
//  un destinataire inconnu est un défaut d'app — et seul le journal du module
//  les sépare. CE BANC LE CAPTE.
//
//  COMMENT. Chaque geste est rejoué avec LA CHAÎNE DE SON JOUR, tous les gestes
//  jusqu'au sien inclus, dans le monde que la course avait vraiment : deux de
//  ces six décrivent leur donnée au lieu de la porter, et un rejeu isolé ne les
//  atteint pas (mesuré au rejeu des présumés, et la leçon est écrite là-bas).
//
//  À blanc : MEM, horloge pilotée, aucun réseau, aucune base.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { readFileSync, writeFileSync, existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { tagSpielen, schnappschussLesen, ordnen } from "../../../scripts/v10/lauf4/banc/spieler.mjs";
import { RACINE } from "../../../scripts/v10/lauf4/geste-schema.mjs";

const LAUF4 = join(RACINE, "docs/AUTOPILOT/VT2609/LAUF-4");
const SORTIE = globalThis.process?.env?.M4_AVIS_SORTIE || null;

/*  15.10.2026, TRAIN 98 — QUATRE DES SIX ONT SONNÉ, ET L'AUTEUR AVAIT ÉCRIT
 *  QUOI FAIRE CE JOUR-LÀ : « le jour où l'une de ces portes se met à sonner,
 *  c'est ICI que ça tombe — et c'est voulu : la file devra être relue. »
 *  La file est relue, le banc n'est pas rafistolé.
 *
 *  CE QUI A GUÉRI, ET POURQUOI CE N'ÉTAIT PAS UN DÉFAUT D'APP. L'en-tête de ce
 *  banc le disait déjà : « une boucle vide est un monde de banc incomplet
 *  (K3), un destinataire inconnu est un défaut d'app ». Les quatre qui
 *  tombent sont EXACTEMENT les quatre dont l'envoi est une boucle :
 *    · `abschluss.schliessen` et `.oeffnen` — `for (const an of ["dispo:chefin",
 *      "dispo:lohn"])` dans un try/catch muet ;
 *    · `lnPostfach.kwOeffnen` et `.erwartungZuruecknehmen` —
 *      `for (const drole of profileMitAnsicht(LN_ANSICHT))`, rien si vide.
 *  Le lot K2 a rempli le monde du banc (`aufrufer.mjs`, +409 lignes) : les
 *  boucles ne sont plus vides, et les avis partent. CE N'EST DONC PAS L'APP
 *  QUI A ÉTÉ CORRIGÉE — C'EST LA MESURE QUI A CESSÉ D'ÊTRE AVEUGLE, et les
 *  quatre n'auraient jamais dû être comptées comme défauts d'app.
 *
 *  VÉRIFIÉ DEUX FOIS AVANT DE LES RETIRER (A2, contrôle d'avant-fonte), parce
 *  qu'« un défaut qui disparaît » est la forme la plus facile à truquer :
 *    ① la logique de verdict de NOTIFICATION dans `pruefer.mjs` est INCHANGÉE —
 *       K2 n'y ajoute qu'un champ `wieder` dans la mesure ;
 *    ② dans les preuves l'avis EST là, nommé avec destinataire, type et titre
 *       (`ln_kw_geoeffnet`, `ln_erwartung_zurueckgenommen`,
 *       `lohn_monat_geschlossen`, `lohn_monat_wieder_geoeffnet`), et là où il
 *       ne part pas la preuve le dit.
 *
 *  LES DEUX QUI RESTENT SONT CELLES DONT L'ENVOI EST UNE CONDITION, PAS UNE
 *  BOUCLE (`if (status === …)`, `if (maId)`) : le monde du banc ne les
 *  explique pas, et elles restent des défauts d'app à instruire chez D1 et D3.
 */
export const SIX = [
  // 16.10.2026 — RETIREE PAR LE HAUT (BUGS-947, L12, B-002 corrige 929520ba5) :
  // urlaubStornieren envoie desormais sa cloche au salarie sur le chemin
  // normal. Le defaut D3 que cette entree instruisait est ferme, l avis part,
  // et NOTIFICATION rend PASS — exactement ce que la fermeture promettait.
  //
  // 18.10.2026 (train 4) — LA DERNIERE ENTREE RETIREE, PAR LA REPARATION DU
  // REJEU : durchfuehrungRepository.setzen reconnait desormais la repetition
  // (le meme constat rejoue rend l existant sans reecrire, n°465 applique a
  // cette porte le 18.10). Le geste de cette entree, rejoue avec la chaine de
  // son jour, devient un no-op reconnu : NICHT_SPIELBAR « le geste n ecrit
  // rien dans l etat, il n y a pas d acte a tracer » — il ne peut plus
  // mesurer un avis manquant. Et au registre de la course 7, NOTIFICATION de
  // cette porte est VERTE (banc PASS) : le constat que cette entree tenait
  // n est plus mesurable par elle, et le registre dit le contraire de ce
  // qu elle affirmait. La ligne du grand livre garde l histoire, marquee.
];

/** Retirées le 15.10 au train 98 : boucle désormais non vide, avis mesuré parti. */
export const GUERIES_PAR_LE_MONDE_DU_BANC = [
  "lnPostfachRepository.kwOeffnen", "lnPostfachRepository.erwartungZuruecknehmen",
  "abschlussRepository.schliessen", "abschlussRepository.oeffnen",
];

/** Le dernier instantané STRICTEMENT antérieur — les 28 jours ne se suivent pas. */
function veilleDeLaCampagne(tag) {
  const d = new Date(`${tag}T00:00:00Z`); d.setUTCDate(d.getUTCDate() - 1);
  const veille = d.toISOString().slice(0, 10);
  if (existsSync(join(LAUF4, `SCHNAPPSCHUSS-BANC-${veille}.json`))) return null;
  const jours = readdirSync(LAUF4)
    .map((f) => /^SCHNAPPSCHUSS-BANC-(\d{4}-\d{2}-\d{2})\.json$/.exec(f))
    .filter(Boolean).map((m) => m[1]).filter((j) => j < tag).sort();
  const dernier = jours[jours.length - 1];
  return dernier ? join(LAUF4, `SCHNAPPSCHUSS-BANC-${dernier}.json`) : null;
}
const jourEntier = (tag) => readdirSync(join(LAUF4, "drehbuch"))
  .filter((f) => f.startsWith(`${tag}.`) && f.endsWith(".json"))
  .flatMap((f) => JSON.parse(readFileSync(join(LAUF4, "drehbuch", f), "utf8")).gesten || []);

const RESULTATS = [];
beforeAll(() => { vi.useFakeTimers({ now: new Date(2026, 10, 25, 6), toFake: ["Date"] }); });
afterAll(() => {
  vi.useRealTimers();
  if (SORTIE) writeFileSync(SORTIE, RESULTATS.map((x) => JSON.stringify(x)).join("\n") + "\n");
});

describe("M4 · les six avis qui ne sont pas partis, rejoués avec la chaîne de leur jour", () => {
  it("la file est soldée : chaque entrée retirée porte sa fermeture, et le grand livre la garde", () => {
    // 18.10.2026 — les six constats sont clos (quatre guéris par le monde du
    // banc, un corrigé par le haut, le dernier retiré quand la porte a appris
    // le rejeu). Une suite vide serait une erreur muette ; ce gardien tient
    // la place : si une entrée revient dans SIX, les rejeux au-dessous
    // reprennent, et chaque ligne du grand livre doit dire son état.
    const livre = readFileSync(join(LAUF4, "BEFUNDE-M4-AVIS-LES-SIX.jsonl"), "utf8")
      .trim().split("\n").map((l) => JSON.parse(l)).filter((x) => !x._entete);
    expect(livre.length).toBeGreaterThanOrEqual(6);
    for (const x of livre.filter((y) => y.etat === "RETIRÉE"))
      expect(String(x.retiree || "").length, `fermeture de ${x.tor}`).toBeGreaterThan(60);
    const vivantes = new Set(SIX.map((c) => c.tor));
    for (const x of livre) {
      if (vivantes.has(x.tor)) continue;
      const gueri = GUERIES_PAR_LE_MONDE_DU_BANC.includes(x.tor) || x.etat === "RETIRÉE"
        || x.tor === "verwaltungRepository.urlaubStornieren";
      expect(gueri, `${x.tor} n'est ni vivante, ni guérie, ni retirée : la file ment`).toBe(true);
    }
  });

  for (const cas of SIX) {
    const tag = cas.id.split("|")[0];
    it(`${cas.tor} — ${tag}`, async () => {
      const tous = ordnen(jourEntier(tag).filter((g) => g.tag === tag));
      const i = tous.findIndex((g) => g.id === cas.id);
      expect(i, `geste absent du jour ${tag}`).toBeGreaterThanOrEqual(0);
      const start = veilleDeLaCampagne(tag);
      // LE JOURNAL DU MODULE DES AVIS, CAPTÉ PENDANT LE REJEU. C'est la seule
      // chose qui sépare « l'avis n'est jamais parti » de « l'avis est parti et
      // n'est arrivé nulle part ».
      const dits = [];
      const vrai = console.warn;
      console.warn = (...a) => {
        const t = a.map((x) => (typeof x === "string" ? x : JSON.stringify(x))).join(" ");
        if (/\[notif\]/.test(t)) dits.push(t); else vrai(...a);
      };
      let r;
      try {
        r = await tagSpielen({ tag, aus: LAUF4, schreiben: false,
          ...(start ? { start: schnappschussLesen(start).zustand } : {}),
          gesten: tous.slice(0, i + 1) });
      } finally { console.warn = vrai; }
      const z = r.zeilen.find((x) => x.id === cas.id);
      expect(z, "ligne de preuve absente").toBeTruthy();
      const k = (z.kontrollen || []).find((x) => x.kontrolle === "NOTIFICATION") || null;
      // Les avis que le module a refusé d'adresser, et ceux qui nomment la porte.
      const sansDestinataire = dits.filter((t) => /ohne Empfänger/.test(t));
      const inconnus = dits.filter((t) => /unbekannter Empfänger/.test(t));
      // L'AFFIRMATION, écrite APRÈS la mesure du 15.10 et pas avant : les six
      // retombent FAIL avec `avis: []`, et AUCUN avis n'a été jeté pour un
      // destinataire inconnu. Le jour où l'une de ces portes se met à sonner,
      // c'est ICI que ça tombe — et c'est voulu : la file devra être relue.
      expect(k, "le contrôle NOTIFICATION").toBeTruthy();
      expect(k.verdict, `NOTIFICATION sur ${cas.tor}`).toBe("FAIL");
      expect((k.mesure || {}).avis, `les avis de ${cas.tor}`).toEqual([]);
      // ET LA RÉSERVE QUE J'AVAIS ÉCRITE EST LEVÉE, CONTRE MOI : aucun avis
      // n'est parti pour n'arriver nulle part. « unbekannter Empfänger …
      // erreicht NIEMANDEN » ne se produit sur aucun des six.
      expect(inconnus, `avis jetés faute de destinataire connu (${cas.tor})`).toEqual([]);
      RESULTATS.push({ id: cas.id, tor: cas.tor, chez: cas.chez, envoi: cas.envoi,
        chaine: i + 1, verdict: z.verdict,
        notif: k ? { verdict: k.verdict, motif: k.motif, mesure: k.mesure } : null,
        journalAvis: dits.length, sansDestinataire: sansDestinataire.length,
        inconnus: inconnus.length,
        dits: [...new Set(dits)].slice(0, 8) });
      expect(z.tor).toBe(cas.tor);
    }, 1800000);
  }
});
