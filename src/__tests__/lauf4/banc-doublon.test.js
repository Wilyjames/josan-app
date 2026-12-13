// ============================================================
//  LAUF 4 · DEUX ÉCRITURES QUI DOUBLENT AU SECOND CLIC (Wortlaut 540, §5).
//
//  L'instruction des 87 FAIL du 26.11 (12.10.2026) a trouvé DEUX portes que
//  le Gate Sweep déclare vertes sur DOUBLE CLICK et sur IDEMPOTENCE, et qui
//  doublent pourtant au second appel. Les mesures du Drehbuch les montrent 20
//  fois ; ce banc les montre UNE fois chacune, avec ce que le doublon COÛTE —
//  un chiffre, pas une crainte.
//
//  ① LE BÜROTAG PAYÉ DEUX FOIS. `bueroRepository.eintragen`
//  (src/modules/lohn/buero.js:227) frappe `id: rid()` à chaque appel et ne
//  relit RIEN : ni une clef d'appelant (la porte n'en prend pas), ni le
//  couple (homme, jour, heures) déjà saisi. Deux appels en vol — le pouce qui
//  glisse, le réseau qui revient — posent donc deux lignes payables pour la
//  même journée. Le Gate Sweep dit DOUBLE CLICK vert et IDEMPOTENCE vert.
//  La mesure va jusqu'à la PAIE : ce banc relit les heures de bureau du mois
//  par le lecteur du monde, et compte combien d'heures le second clic ajoute.
//
//  ② LA CLOCHE DE LA CONFIRMATION — FERMÉE LE 14.10.2026 (constat M4 ⑧).
//  `bestaetigungRepository.antwort` (src/modules/bestaetigung/repository.js:315-317)
//  envoyait `zuweisungStatusNotif` à CHAQUE appel, et cet avis-là ne portait
//  pas d'`id` — quand son voisin `schichtZuweisungNotif` en frappe un stable
//  par `schichtZuweisungId`. L'ÉTAT ne doublait pas : la semaine se réécrit à
//  l'identique. C'était la cloche de l'Einsatzleitung qui prenait une seconde
//  ligne, mot pour mot la même.
//
//  CE QUI L'A FERMÉE : `zuweisungStatusId(name, tag, schichtKey, status)`
//  (notifications/ereignisse.js), l'idiome de la voisine, qui arme la règle
//  que la maison tenait déjà depuis le 08.08 — « réémettre à l'identique
//  n'est pas émettre ». Le rejeu unique de K2 comptait 163 DOUBLE CLICK et
//  163 IDEMPOTENCE sur cette seule porte, avec pour seul écart
//  `<meldungen> : n → n+1` ; ce banc les rejoue et les lit VERTS.
//  La règle de la voisine est gardée entière : un geste qui ne NOMME PAS sa
//  Schicht n'invente aucune clef, et son avis garde son identifiant libre.
//  Le banc neuf qui porte la correction, ses témoins contraires et ce qu'elle
//  ne doit pas emporter : `befunde-08-die-glocke-der-antwort-ohne-identitaet`.
//
//  Ce banc ne corrige rien et n'attend rien d'autre que ce qui est : chaque
//  cas est VERT quand la mesure confirme le doublon, et il tombe le jour où
//  la maison le ferme — c'est alors qu'il faudra le relire.
//
//  À blanc : MEM, mode démo, horloge pilotée, aucun réseau, aucune base.
// ============================================================
import { tzZurueck } from "./_tz-berlin.js";   // rouge-t3 (13.12) : EN PREMIER, comme banc-spielen (Z1-HF4) et banc-last (d445754095) — le joueur exige Europe/Berlin (spieler.mjs zeitzonePruefen) ; sous TZ=UTC le banc tombait sur ce refus
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { bueroRepository } from "../../modules/lohn/buero.js";
import { zuweisungStatusNotif, schichtZuweisungNotif } from "../../modules/notifications/ereignisse.js";
import { weltJ0, tagSpielen } from "../../../scripts/v10/lauf4/banc/spieler.mjs";
import { zustandSetzen, zustandNehmen, neueMeldungen } from "../../../scripts/v10/lauf4/banc/sandkasten.mjs";
import { torZeile } from "../../../scripts/v10/lauf4/banc/tore.mjs";
import { bueroMonatJeMitarbeiter } from "../vt2609/welt/messung.js";
import { weltLesen } from "../../../scripts/v10/lauf4/banc/leser.mjs";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

/** Les lignes d un fichier du depot, lues depuis la racine (le temoin epingle par CONTENU). */
const RACINE_DEPOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const zeilenVon = (f) => readFileSync(join(RACINE_DEPOT, f), "utf8").split(String.fromCharCode(10));
import { maVon } from "../vt2609/welt/welt.js";

const TAG = "2026-11-26";
const MONAT = "2026-11";
let J0 = null;

const geste = (x) => ({
  tag: TAG, uhr: `${TAG}T10:00`, quelle: "kontrolle", banc: { spielbar: true },
  ecran: { spielbar: true }, herkunft: "src/__tests__/lauf4/banc-doublon.test.js", ...x,
});
const kon = (z, name) => (z.kontrollen || []).find((k) => k.kontrolle === name);

beforeAll(async () => {
  vi.useFakeTimers({ now: new Date(2026, 10, 25, 6), toFake: ["Date"] });
  J0 = await weltJ0();
}, 300000);
afterAll(() => { vi.useRealTimers(); tzZurueck(); });   // rouge-t3 (13.12) : le fuseau d’avant le banc

// ------------------------------------------------------------
//  ① Le Bürotag payé deux fois
// ------------------------------------------------------------
describe("LAUF 4 · constat ① · deux saisies du même Bürotag font deux journées payables", () => {
  const MA = "m04";
  let avant = null; let apres = null; let lignes = null;

  beforeAll(async () => {
    await zustandSetzen(J0);
    const ma = maVon(MA);
    const saisie = { maId: ma.id, datum: TAG, von: "08:00", bis: "12:00",
      notiz: "VT2609 · constat du doublon", akteur: "VT2609 Lohn · Sabine Krug" };
    // Les heures de bureau du mois AVANT le geste, lues par le MÊME chemin que
    // l'écran de la Lohn : `bueroMonatJeMitarbeiter` sur le monde relu
    // (leser.mjs, `weltLesen`), jamais un total recompté ici.
    const heures = async () => bueroMonatJeMitarbeiter(await weltLesen(), MONAT)[ma.id]
      || { erfasst: 0, stunden: 0 };
    avant = await heures();
    // DEUX APPELS EN VOL, comme un double clic : rien d'autre ne change.
    await Promise.all([bueroRepository.eintragen(saisie), bueroRepository.eintragen(saisie)]);
    apres = await heures();
    lignes = (await bueroRepository.alle()).filter((e) => e.maId === ma.id && e.datum === TAG && !e.geloescht);
  }, 300000);

  it("① le registre du Gate Sweep NE DÉCLARE PLUS cette porte verte : il dit ce que ② et ③ mesurent", () => {
    // ============================================================
    //  16.10.2026 · BUGS-947 · L15 — CETTE CLAUSE EXIGEAIT « gruen », ET
    //  C'ÉTAIT LE NŒUD DU CONSTAT : le registre déclarait verte une porte que
    //  les clauses ② et ③ mesurent fausse, et le constat valait exactement par
    //  cet écart. L'écart est fermé — non pas du côté de la porte (elle pose
    //  toujours deux lignes, et ③ le mesure encore), mais du côté de
    //  l'instrument : une garde d'EXISTENCE (`if (!dok) …`) ne compte plus
    //  comme garde de second clic, et une identité frappée à l'écriture ne
    //  compte plus comme idempotence.
    //
    //  LA CLAUSE GARDE SA PLACE, retournée : elle veillait à ce que l'écart
    //  soit nommé, elle veille maintenant à ce qu'il ne se rouvre pas. Un
    //  rouge porte toujours son motif, sans quoi l'écran n'aurait rien à
    //  montrer et « rouge » vaudrait « inconnu ».
    // ============================================================
    const k = torZeile("bueroRepository.eintragen").kontrollen;
    // 17.10.2026 (train 4) — RETOURNÉE UNE SECONDE FOIS, et c'est le jour que
    // l'en-tête de ce banc annonçait (« il tombe le jour où la maison le
    // ferme — c'est alors qu'il faudra le relire »). ② et ③ ne mesurent plus
    // le doublon depuis le 16.10 (la garde de contenu de buero, L12) ; le
    // registre dit désormais la même chose qu'eux : l'instrument reconnaît
    // la garde `gleicherInhalt` (recherche au contenu entier puis retour de
    // la pièce écrite) comme adresse de rejeu. didem-13 ① porte la même
    // bascule, datée du même jour.
    expect(k.IDEMPOTENCE.stand, "le registre doit dire ce que ② et ③ mesurent : la porte est fermée").toBe("gruen");
    // ET LE VERT QUI RESTE EST NOMMÉ, parce qu'il est FAUX et qu'on sait le
    // dire : DOUBLE CLICK cite `if (sperre) throw new Error(sperre)`
    // (buero.js:222), c'est-à-dire le verrou de la FREIGABE de la paie — qui
    // rend la même chose au premier et au second clic. La vraie garde de cette
    // porte vit trente lignes plus bas (`if (gleicherRuf) return gleicherRuf`,
    // :251, posée le 14.10) et ne protège QUE l'appelant qui frappe sa clef ;
    // ② et ③ appellent sans clef, et mesurent les deux lignes. Trois règles de
    // lecture ont été essayées pour écarter ce vert : chacune faisait perdre
    // des gardes bien réelles ailleurs (mesure en tête de ⑦ dans
    // gate-sweep.mjs, et RAPPORT-L15). Le vert reste donc, NOMMÉ ici : une
    // clause qui le passe sous silence le rendrait invisible.
    expect(k["DOUBLE CLICK"].stand, "le vert faux a bougé : relire la mesure en tête de ⑦").toBe("gruen");
    // 16.10.2026 — L'ÉPINGLE SE DIT PAR LE CONTENU, PLUS PAR UN NUMÉRO : la
    // fusion des seize a déplacé la ligne (222 → 233) sans changer d'un mot ce
    // qu'elle est. On lit la ligne que le registre cite et on exige qu'elle
    // SOIT le verrou de la Freigabe — le numéro peut dériver, le fait non.
    const zitat = zeilenVon("src/modules/lohn/buero.js")[k["DOUBLE CLICK"].zeile - 1] || "";
    expect(zitat, "le vert faux ne cite plus le verrou de la Freigabe").toMatch(/if \(sperre\) throw new Error\(sperre\)/);
  });

  it("② MESURE RETOURNÉE (16.10.2026, BUGS-947 L12) : deux appels en vol ne posent plus qu'UNE ligne", () => {
    // Le constat d'origine mesurait DEUX lignes pour deux envois sans clef.
    // La porte porte désormais la garde des envois SANS clef : égalité de
    // contenu entière dans la minute (des instants absolus, donc sans fuseau).
    // Deux appels en vol du même contenu rendent la même ligne — et didem-13 ⑥
    // garde l'autre moitié : deux CLEFS distinctes restent deux lignes.
    expect(lignes).toHaveLength(1);
  });

  it("③ RETOURNÉE : le mois ne compte la matinée qu'UNE fois, et la paie suit la fermeture", async () => {
    const uneFois = lignes[0].stunden;
    expect(uneFois).toBeGreaterThan(0);
    // 16.10.2026 — le coût mesuré par ce témoin (matinée saisie deux fois,
    // payée deux fois) n'existe plus : une seule ligne est entrée.
    expect(apres.erfasst - avant.erfasst).toBeCloseTo(uneFois, 2);
    expect(apres.stunden).toBe(0);
    for (const e of lignes) await bueroRepository.pruefen(e.id, "VT2609 Lohn · Prüfer");   // QCM B6 : vier Augen
    const m = bueroMonatJeMitarbeiter(await weltLesen(), MONAT)[maVon(MA).id];
    expect(m.stunden).toBeCloseTo(uneFois, 2);
  }, 300000);
});

// ------------------------------------------------------------
//  ② La cloche de la confirmation, sans identité
// ------------------------------------------------------------
describe("LAUF 4 · constat ② (FERMÉ) · la confirmation rejouée ne sonne plus deux fois", () => {
  let z = null;

  beforeAll(async () => {
    await zustandSetzen(J0);
    const r = await tagSpielen({
      tag: TAG, schreiben: false, start: J0,
      gesten: [geste({
        id: `${TAG}|mitarbeiter|constat-cloche|m01`,
        akteur: { profil: "mitarbeiter", konto: "p-vt2609-m01" },
        tor: "bestaetigungRepository.antwort",
        eingabe: { baustelle: "B05", schicht: "13:00-19:00", antwort: "bestaetigt" },
        erwartet: { ergebnis: "ok" },
        kontrollen: ["DOUBLE CLICK", "IDEMPOTENCE"],
        deckt: ["tor:bestaetigungRepository.antwort", "kontrolle:DOUBLE CLICK"],
        text: "M01 confirme sa Schicht de B05, puis le même clic est rejoué",
      })],
    });
    z = r.zeilen[0];
  }, 300000);

  it("① l'avis de la RÉPONSE porte désormais une identité, comme celui de l'ASSIGNATION", () => {
    const antwort = zuweisungStatusNotif({ name: "Jonas Weber", status: "bestaetigt",
      baustelle: "VT2609-B05 Darmstadt", tag: "23.11-29.11.2026", schichtKey: "b0:t3:0",
      ziel: { bi: 0, tag: 3 } });
    expect(typeof antwort.id).toBe("string");
    // CE QUE CELA REMPLACE : `undefined`. Et la règle de la voisine tient
    // entière — sans schichtKey, aucune clef n'est inventée.
    expect(zuweisungStatusNotif({ name: "Jonas Weber", status: "bestaetigt",
      baustelle: "VT2609-B05 Darmstadt", tag: "23.11-29.11.2026" }).id).toBeUndefined();
    const zuweisung = schichtZuweisungNotif("m01", "VT2609-B05 Darmstadt", { weekTag: "23.11-29.11.2026", block: 0, tag: 3 });
    expect(typeof zuweisung.id).toBe("string");
    expect(zuweisung.id.length).toBeGreaterThan(0);
  });

  it("② MESURE : le double clic et le rejeu n'ajoutent plus rien — les deux contrôles sont VERTS", () => {
    expect(z.ergebnis.erhalten).toBe("ok");
    for (const nom of ["DOUBLE CLICK", "IDEMPOTENCE"]) {
      const k = kon(z, nom);
      // CE QUE CELA REMPLACE : FAIL, avec `abweichung: ["<meldungen>"]` — un
      // avis de plus pour un clic de plus. Mesuré par la MÊME machinerie que
      // le rejeu des 28 jours, sur le même geste.
      expect(k.verdict, nom).toBe("PASS");
      expect(k.mesure.abweichung, nom).toEqual([]);
    }
  });

  it("③ la réponse rejouée ne laisse qu'un avis — et un geste sans Schicht garde l'ancien comportement", async () => {
    await zustandSetzen(J0);
    const vor = await zustandNehmen();
    const { bestaetigungRepository } = await import("../../modules/bestaetigung/repository.js");
    const { setVerlaufAkteur } = await import("../../lib/verlauf.js");
    const ma = maVon("m01");
    setVerlaufAkteur({ name: ma.name, rolle: "mitarbeiter", drole: "mitarbeiter" });
    const args = { name: ma.name, maId: ma.id, status: "bestaetigt", schichtKey: "b0:t3:0",
      baustelle: "VT2609-B05 Darmstadt", tag: "23.11-29.11.2026", ziel: { bi: 0, tag: 3 } };
    await bestaetigungRepository.antwort(args);
    await bestaetigungRepository.antwort(args);
    const avis = neueMeldungen(vor, await zustandNehmen()).filter((n) => n.typ === "zuweisung_status");
    // CE QUE CELA REMPLACE : 2 avis, mot pour mot les mêmes, à la même cloche.
    expect(avis).toHaveLength(1);
    expect(avis[0].id).toBeTruthy();

    // LE BORD QUE LA CORRECTION NE FRANCHIT PAS : un appel qui ne nomme pas
    // sa Schicht n'a pas de clef, donc pas d'identité — l'avis garde le
    // comportement d'avant, et c'est la règle que la voisine tient aussi.
    await zustandSetzen(J0);
    const vor2 = await zustandNehmen();
    setVerlaufAkteur({ name: ma.name, rolle: "mitarbeiter", drole: "mitarbeiter" });
    const sansSchicht = { ...args, schichtKey: undefined };
    await bestaetigungRepository.antwort(sansSchicht);
    await bestaetigungRepository.antwort(sansSchicht);
    const libres = neueMeldungen(vor2, await zustandNehmen()).filter((n) => n.typ === "zuweisung_status");
    expect(libres).toHaveLength(2);
    expect(libres[0].id).not.toBe(libres[1].id);
  }, 300000);
});
