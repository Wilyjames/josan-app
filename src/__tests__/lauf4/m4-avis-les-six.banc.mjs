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
const SORTIE = process.env.M4_AVIS_SORTIE || null;

/** Les six causes `D-AVIS-QUI-NE-PART-PAS` qui restent classe A. */
export const SIX = [
  { id: "2026-11-26|einsatzleiter|durchfuehrung-feststellen|M05-B01-1300#v3",
    tor: "durchfuehrungRepository.setzen", chez: "D1", envoi: "if (status === \"durchgefuehrt\" && maId)" },
  { id: "2026-11-28|lnb|passage|lnPostfachRepository.kwOeffnen#kontrolle",
    tor: "lnPostfachRepository.kwOeffnen", chez: "D2", envoi: "for (const drole of profileMitAnsicht(LN_ANSICHT))" },
  { id: "2026-11-28|lnb|passage|lnPostfachRepository.erwartungZuruecknehmen#kontrolle",
    tor: "lnPostfachRepository.erwartungZuruecknehmen", chez: "D2", envoi: "for (const drole of profileMitAnsicht(LN_ANSICHT))" },
  { id: "2026-11-30|gf|passage|verwaltungRepository.urlaubStornieren#kontrolle",
    tor: "verwaltungRepository.urlaubStornieren", chez: "D3", envoi: "if (maId) await melde(…)" },
  { id: "2026-12-06|master|t8-9-monat-schliessen|2026-11#v3",
    tor: "abschlussRepository.schliessen", chez: "D2", envoi: "for (const an of [\"dispo:chefin\", \"dispo:lohn\"])" },
  { id: "2026-12-06|master|t8-9-monat-oeffnen|2026-11#v3",
    tor: "abschlussRepository.oeffnen", chez: "D2", envoi: "for (const an of [\"dispo:chefin\", \"dispo:lohn\"])" },
];


// ============================================================
//  15.10.2026 — RÉÉCRIT PAR LA SECONDE FENÊTRE M4 (`l4c-m4-b`), SUR LE MOT DE
//  LA COORDINATION, POUR SON COÛT. Rien de la mesure n'est retiré.
//
//  CE QUI N'A PAS CHANGÉ : les six cas, les six portes, et les assertions sur
//  la ligne de preuve — `NOTIFICATION` à FAIL, `mesure.avis` à `[]`, la porte
//  nommée. Aucun plafond n'est relevé.
//
//  CE QUI COÛTAIT, MESURÉ AVANT DE TOUCHER UNE LIGNE :
//    2026-11-26  jour=984 gestes   chaîne rejouée=477
//    2026-11-28  jour=816          chaînes=713 et 707
//    2026-11-30  jour=728          chaîne=674
//    2026-12-06  jour=266          chaînes=109 et 87
//    TOTAL rejoué = 2 767 gestes — SIX rejeux de la vraie chaîne pour QUATRE
//    jours, et un plafond par essai de 1 800 000 ms (trente minutes).
//  Donc ce banc ne « n'arrivait pas à finir » en 240 s : il prenait le temps que
//  son propre plafond lui accordait. Le plafond était le symptôme.
//
//  CE QUI CHANGE : UN REJEU PAR JOUR, au plus long préfixe de ce jour, réutilisé
//  par les cas de ce jour. 2 767 → 1 973 gestes, −28,7 %. Et l'allocation totale
//  passe de 6 × 1 800 000 ms à UN SEUL 1 800 000 ms : le plafond ne monte pas,
//  il est divisé par six.
//
//  ET LA SEULE CHOSE QUI CHANGE D'UNITÉ, DITE PLUTÔT QUE GLISSÉE SOUS LE TAPIS.
//  Le journal `[notif]` est capté pendant le rejeu, et `tagSpielen` n'offre
//  aucun crochet par geste : avec un rejeu par jour, on ne peut plus découper le
//  journal geste par geste. L'assertion « aucun avis jeté faute de destinataire
//  connu » passe donc du GESTE au JOUR. Elle est strictement PLUS forte que la
//  somme des six (elle couvre tout le préfixe le plus long, pas seulement les
//  six gestes), et elle est CORRECTEMENT ATTRIBUÉE : au jour, pas à un geste.
//  La refuser au geste et la garder au jour est le seul choix honnête — une
//  assertion de geste nourrie du journal d'un autre geste serait une fausse
//  accusation, et c'est précisément ce que ce lot passe ses nuits à refuser.
//  **Un total ne prouve pas sa population, et il ne dit pas non plus son unité.**
//  (La rallonge est de D2.)
// ============================================================

/** Les cas groupés par JOUR : c'est le jour qui porte le rejeu, pas le geste. */
const PAR_JOUR = new Map();
for (const cas of SIX) {
  const tag = cas.id.split("|")[0];
  if (!PAR_JOUR.has(tag)) PAR_JOUR.set(tag, []);
  PAR_JOUR.get(tag).push(cas);
}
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
/** tag → { r, dits, tous, rang } — UN rejeu par jour, construit une seule fois. */
const REJEU = new Map();

beforeAll(async () => {
  vi.useFakeTimers({ now: new Date(2026, 10, 25, 6), toFake: ["Date"] });
  for (const [tag, cas] of PAR_JOUR) {
    const tous = ordnen(jourEntier(tag).filter((g) => g.tag === tag));
    const rang = new Map(cas.map((c) => [c.id, tous.findIndex((g) => g.id === c.id)]));
    const imax = Math.max(...rang.values());
    const start = veilleDeLaCampagne(tag);
    // LE JOURNAL DU MODULE DES AVIS, CAPTÉ PENDANT LE REJEU. C'est la seule
    // chose qui sépare « l'avis n'est jamais parti » de « l'avis est parti et
    // n'est arrivé nulle part ». Capté pour le JOUR, voir l'en-tête.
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
        gesten: tous.slice(0, imax + 1) });
    } finally { console.warn = vrai; }
    REJEU.set(tag, { r, dits, tous, rang, chaine: imax + 1 });
  }
}, 1800000);

afterAll(() => {
  vi.useRealTimers();
  if (SORTIE) writeFileSync(SORTIE, RESULTATS.map((x) => JSON.stringify(x)).join("\n") + "\n");
});

describe("M4 · les six avis qui ne sont pas partis, rejoués avec la chaîne de leur jour", () => {
  for (const [tag, cas] of PAR_JOUR) {
    for (const c of cas) {
      it(`${c.tor} — ${tag}`, () => {
        const j = REJEU.get(tag);
        expect(j, `le rejeu du jour ${tag}`).toBeTruthy();
        expect(j.rang.get(c.id), `geste absent du jour ${tag}`).toBeGreaterThanOrEqual(0);
        const z = j.r.zeilen.find((x) => x.id === c.id);
        expect(z, "ligne de preuve absente").toBeTruthy();
        const k = (z.kontrollen || []).find((x) => x.kontrolle === "NOTIFICATION") || null;
        // L'AFFIRMATION, écrite APRÈS la mesure du 15.10 et pas avant : les six
        // retombent FAIL avec `avis: []`. Le jour où l'une de ces portes se met
        // à sonner, c'est ICI que ça tombe — et c'est voulu : la file devra
        // être relue.
        expect(k, "le contrôle NOTIFICATION").toBeTruthy();
        expect(k.verdict, `NOTIFICATION sur ${c.tor}`).toBe("FAIL");
        expect((k.mesure || {}).avis, `les avis de ${c.tor}`).toEqual([]);
        expect(z.tor).toBe(c.tor);
        RESULTATS.push({ id: c.id, tor: c.tor, chez: c.chez, envoi: c.envoi,
          chaine: j.rang.get(c.id) + 1, chaineRejouee: j.chaine, verdict: z.verdict,
          notif: k ? { verdict: k.verdict, motif: k.motif, mesure: k.mesure } : null });
      });
    }

    // L'ASSERTION QUI A CHANGÉ D'UNITÉ, et elle le dit dans son nom.
    it(`${tag} — aucun avis jeté faute de destinataire connu (journal du JOUR, pas du geste)`, () => {
      const j = REJEU.get(tag);
      expect(j, `le rejeu du jour ${tag}`).toBeTruthy();
      const inconnus = j.dits.filter((t) => /unbekannter Empfänger/.test(t));
      const sansDestinataire = j.dits.filter((t) => /ohne Empfänger/.test(t));
      // ET LA RÉSERVE QUE LA PREMIÈRE FENÊTRE AVAIT ÉCRITE RESTE LEVÉE, CONTRE
      // ELLE : aucun avis n'est parti pour n'arriver nulle part.
      expect(inconnus, `avis jetés faute de destinataire connu, jour ${tag} (chaîne de ${j.chaine} gestes)`)
        .toEqual([]);
      RESULTATS.push({ jour: tag, chaineRejouee: j.chaine, journalUnite: "jour",
        journalAvis: j.dits.length, sansDestinataire: sansDestinataire.length,
        inconnus: inconnus.length, dits: [...new Set(j.dits)].slice(0, 8) });
    });
  }
});
