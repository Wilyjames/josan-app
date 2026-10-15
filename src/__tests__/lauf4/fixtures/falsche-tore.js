// ============================================================
//  LAUF 4 · LES PORTES D'ESSAI, JUSTES ET FAUTIVES (Wortlaut 540, §5).
//
//  Les onze exécuteurs du Gate Sweep (scripts/v10/lauf4/banc/pruefer.mjs)
//  doivent savoir dire NON. Un exécuteur qui ne sait que dire oui ne mesure
//  rien : il faut donc des portes dont on SAIT qu'elles sont fautives, et une
//  porte dont on sait qu'elle est juste. Ce module les écrit avec les briques
//  de la maison, jamais avec des copies : le magasin (`sGet`/`sSet`), la file
//  et la garde (`seriellesRepository`, `torWache`), le journal (`logEreignis`),
//  la cloche (`notificationsRepository.sende`) et le verrou du mois
//  (`abschlussRepository.istGeschlossen`).
//
//  Elles écrivent sur une clef qui n'est à personne (`state:lauf4_essai`) et
//  ne touchent aucune donnée du monde VT2609. Elles ne figurent pas dans
//  `src/diagnose/gate-sweep.json` : le geste les désigne par son champ
//  `torDatei`, et leur stand vaut donc « inconnu », lu comme « gruen ».
//
//  LA PORTE JUSTE (`essaiRepository`) fait tout ce que le §5 demande :
//  garde de droit avant le magasin (domaine « buero »), motif obligatoire,
//  refus après la clôture du mois, idempotence par `satzId`, une seule
//  écriture pour deux appels en vol (la file de `seriellesRepository`), une
//  ligne au journal avec l'acteur et le motif, un avis au seul destinataire
//  dû, et un geste inverse qui remet l'état d'avant.
//
//  LES PORTES FAUTIVES, une faute par porte, nommée dans son commentaire.
// ============================================================
import { sGet, sSet, seriellesRepository } from "../../../lib/storage.js";
import { torWache } from "../../../lib/torwache.js";
import { logEreignis } from "../../../lib/verlauf.js";
import { notificationsRepository } from "../../../modules/notifications/repository.js";
import { abschlussRepository } from "../../../modules/abschluss/repository.js";

export const ESSAI_KEY = "state:lauf4_essai";
/** Le domaine de la matrice que la garde juge : « buero » (master, chefin, lohn). */
export const ESSAI_BEREICH = "buero";

const txt = (x) => String(x == null ? "" : x).trim();
const liste = () => sGet(ESSAI_KEY, []);
const satz = (a) => ({ id: `essai-${a.satzId}`, satzId: a.satzId, maId: a.maId, datum: a.datum,
  text: a.text || "", grund: txt(a.grund), ts: new Date().toISOString() });
const monatVon = (a) => String(a.datum || "").slice(0, 7);

// ------------------------------------------------------------
//  LA PORTE JUSTE
// ------------------------------------------------------------
const _juste = {
  async liste() { return liste(); },

  /** @rueckweg rueckweg */
  async schreiben(a) {
    if (!txt(a.grund)) throw new Error("Grund ist Pflicht");
    if (await abschlussRepository.istGeschlossen(monatVon(a)))
      throw new Error(`Monat ${monatVon(a)} ist geschlossen — Essai nicht mehr möglich.`);
    const alt = await liste();
    // L'idempotence par la clef du geste : une répétition ne double rien, et
    // deux appels en vol se croisent dans la file, pas dans le magasin.
    const schon = alt.find((x) => x.satzId === a.satzId);
    if (schon) return schon;
    const neu = satz(a);
    await sSet(ESSAI_KEY, [...alt, neu]);
    await logEreignis({ domaene: "lauf4-essai", aktion: "essai_geschrieben",
      ref: `${a.maId}|${a.datum}`, grund: neu.grund, details: { satzId: a.satzId } });
    // L'avis ne part qu'à la PREMIÈRE écriture, et au seul destinataire dû.
    await notificationsRepository.sende({ an: `ma:${a.maId}`, typ: "lauf4_essai",
      id: `lauf4-essai:${a.satzId}`, titel: "Essai LAUF 4", text: `${a.datum} · ${neu.text}`,
      ziel: { tab: "stunden" } });
    return neu;
  },

  /** Le geste inverse : il retire ce que `schreiben` a posé, sans laisser de trace. */
  async rueckweg(a) {
    if (!txt(a.grund)) throw new Error("Grund ist Pflicht");
    const alt = await liste();
    if (!alt.some((x) => x.satzId === a.satzId)) return false;
    await sSet(ESSAI_KEY, alt.filter((x) => x.satzId !== a.satzId));
    await logEreignis({ domaene: "lauf4-essai", aktion: "essai_zurueckgenommen",
      ref: `${a.maId}|${a.datum}`, grund: txt(a.grund), details: { satzId: a.satzId } });
    return true;
  },
};
export const essaiRepository = seriellesRepository(ESSAI_KEY, _juste,
  { nurLesen: ["liste"], wache: torWache(ESSAI_BEREICH) });

// ------------------------------------------------------------
//  LA PORTE SANS GARDE — WRONG ACTOR et LIVE RIGHT REMOVED
// ------------------------------------------------------------
//  Aucune garde devant le magasin : n'importe quel profil écrit, et un droit
//  retiré en cours de session ne change rien.
const _ohneWache = {
  async schreiben(a) {
    const alt = await liste();
    if (alt.some((x) => x.satzId === a.satzId)) return alt.find((x) => x.satzId === a.satzId);
    const neu = satz(a);
    await sSet(ESSAI_KEY, [...alt, neu]);
    return neu;
  },
};
export const ohneWacheRepository = seriellesRepository(ESSAI_KEY, _ohneWache, { nurLesen: [] });

// ------------------------------------------------------------
//  LES AUTRES FAUTES, une par porte (toutes gardées : la faute est ailleurs)
// ------------------------------------------------------------
const _lax = {
  /** DOUBLE CLICK et IDEMPOTENCE : elle AJOUTE à chaque appel, sans clef. */
  async doppelt(a) {
    const alt = await liste();
    const neu = satz(a);
    await sSet(ESSAI_KEY, [...alt, neu]);
    return neu;
  },

  /** LES QUATRE CONTRÔLES DU PASSAGE : elle rend un SUCCÈS SANS RIEN ÉCRIRE.
   *
   *  C'est la forme du faux vert mesuré au rejeu du 15.10.2026 :
   *  `notificationsRepository.zurueckziehenAlle` recevait une enveloppe au
   *  lieu d'un tableau, `Array.isArray` était faux, et la porte rendait
   *  `{ entfernt: 0 }` sans lever. Le banc lisait « ok », le registre dit
   *  « l'écriture passe encore », et le vert tombait — alors que RIEN n'avait
   *  été écrit et que l'affirmation du registre n'était ni confirmée ni
   *  démentie.
   *
   *  Elle est donc « fautive » au sens du banc sans l'être au sens de l'app :
   *  une porte a le droit de ne rien avoir à faire. C'est au CONTRÔLE de ne
   *  pas conclure. */
  async stillSchweigend() {
    return { entfernt: 0 };
  },

  /** AUDIT : elle écrit, et ne dit rien au journal. */
  async ohneJournal(a) {
    const alt = await liste();
    if (alt.some((x) => x.satzId === a.satzId)) return alt.find((x) => x.satzId === a.satzId);
    const neu = satz(a);
    await sSet(ESSAI_KEY, [...alt, neu]);
    return neu;
  },

  /** CLOSED MONTH : elle écrit une date de novembre après la clôture de novembre. */
  async ohneMonatsschloss(a) {
    if (!txt(a.grund)) throw new Error("Grund ist Pflicht");
    const alt = await liste();
    if (alt.some((x) => x.satzId === a.satzId)) return alt.find((x) => x.satzId === a.satzId);
    const neu = satz(a);
    await sSet(ESSAI_KEY, [...alt, neu]);
    return neu;
  },

  /** CLOSED MONTH, LE CAS QUI COMPTE : elle lit l'HORLOGE AMBIANTE et non un
   *  champ de date du geste, comme le font les portes réelles mesurées
   *  (`fuhrparkRepository.panneMelden`, `bueroRepository.konditionSetzen` via
   *  `heuteIso()` / `laufenderMonat()`). Elle est JUSTE : elle refuse quand le
   *  mois courant est clos. Son seul rôle est de prouver que le banc l'appelle
   *  à l'horloge du GESTE : appelée à une horloge avancée d'un mois, elle
   *  écrira légitimement, parce qu'on l'interroge sur un mois jamais clos — et
   *  c'est le faux verdict que mon banc fabriquait. */
  async nachUmgebungsUhr(a) {
    const jetztMonat = new Date().toISOString().slice(0, 7);
    if (await abschlussRepository.istGeschlossen(jetztMonat))
      throw new Error(`Monat ${jetztMonat} ist abgeschlossen — keine Meldung mehr (zuerst den Monat wieder öffnen)`);
    const alt = await liste();
    const neu = satz(a);
    await sSet(ESSAI_KEY, [...alt, neu]);
    return neu;
  },

  /** MISSING REASON : le motif est reçu, jamais exigé. */
  async ohneGrund(a) {
    const alt = await liste();
    if (alt.some((x) => x.satzId === a.satzId)) return alt.find((x) => x.satzId === a.satzId);
    const neu = satz(a);
    await sSet(ESSAI_KEY, [...alt, neu]);
    return neu;
  },

  /** NOTIFICATION : l'avis part, mais pas à qui il est dû. */
  async falscherEmpfaenger(a) {
    const neu = satz(a);
    await sSet(ESSAI_KEY, [...(await liste()), neu]);
    await notificationsRepository.sende({ an: "dispo:einsatzleiter", typ: "lauf4_essai",
      id: `lauf4-essai-falsch:${a.satzId}`, titel: "Essai LAUF 4", text: neu.text, ziel: { view: "plan" } });
    return neu;
  },

  /** NOTIFICATION : l'avis part au bon destinataire ET à un autre. */
  async zweiEmpfaenger(a) {
    const neu = satz(a);
    await sSet(ESSAI_KEY, [...(await liste()), neu]);
    await notificationsRepository.sendeAlle([
      { an: `ma:${a.maId}`, typ: "lauf4_essai", id: `lauf4-essai-a:${a.satzId}`,
        titel: "Essai LAUF 4", text: neu.text, ziel: { tab: "stunden" } },
      { an: "dispo:verwaltung", typ: "lauf4_essai", id: `lauf4-essai-b:${a.satzId}`,
        titel: "Essai LAUF 4", text: neu.text, ziel: { view: "plan" } },
    ]);
    return neu;
  },

  /** RÜCKWEG : le geste inverse laisse sa trace dans la donnée même. */
  async rueckwegMitSpur(a) {
    const alt = await liste();
    await sSet(ESSAI_KEY, alt.map((x) => (x.satzId === a.satzId
      ? { ...x, geloescht: true, geloeschtGrund: txt(a.grund) } : x)));
    return true;
  },

  /** RÜCKWEG : le geste inverse refuse. */
  async rueckwegVerweigert() {
    throw new Error("Essai : dieser Rückweg ist nicht vorgesehen");
  },

  /** GOOD ACTOR : elle refuse même celui qui a le droit, ET elle le refuse
   *  SUR SON DROIT. La nuance est entrée le 13.10.2026, mesurée : sur les
   *  jours rejoués, 498 échecs GOOD ACTOR sur 498 portaient sur un refus, et
   *  la quasi-totalité de ces refus ne parlaient pas de droits (« Titel ist
   *  Pflicht », « Belegung nicht gefunden », « Büro-Monat ist geschlossen »).
   *  Un refus de champ ou de règle ne dit RIEN du rôle : l'exécuteur se
   *  déclare donc sans objet et nomme le refus. Pour qu'il reste capable de
   *  dire NON quand c'est le DROIT qui est nié à qui l'a, cette porte-ci
   *  refuse dans la langue de la garde. */
  async immerRefus() {
    throw new Error("Keine Berechtigung: Rolle „lohn“ darf im Bereich „lauf4-essai“ nicht schreiben");
  },

  /** GOOD ACTOR, l'autre côté : un refus de CHAMP, qui ne juge pas le rôle.
   *  L'exécuteur doit se taire ici, et nommer la raison pour qu'on remonte à
   *  l'entrée du geste et non à la matrice de l'app. */
  async refusChamp() {
    throw new Error("Titel ist Pflicht");
  },
};
export const laxRepository = seriellesRepository(ESSAI_KEY, _lax, { wache: torWache(ESSAI_BEREICH) });

// ------------------------------------------------------------
//  LA PORTE QUI VOIT LA COLLISION — STALE VERSION/CAS
// ------------------------------------------------------------
//  En MEM, le magasin de la maison ne tient aucune version
//  (src/lib/storage.js:691) : aucune porte réelle ne peut donc montrer une
//  collision au banc. Celle-ci la porte elle-même, pour que l'exécuteur de
//  STALE VERSION/CAS ait un vert à trouver : la seconde écriture de la même
//  clef est refusée avec une erreur de collision, celle que lit `istKollision`.
const _kollision = {
  async schreiben(a) {
    const alt = await liste();
    if (alt.some((x) => x.satzId === a.satzId)) {
      const e = new Error(`Kollision (veraltet): ${ESSAI_KEY} — bitte neu laden`);
      e.kollision = true;
      throw e;
    }
    const neu = satz(a);
    await sSet(ESSAI_KEY, [...alt, neu]);
    return neu;
  },
};
export const kollisionRepository = seriellesRepository(ESSAI_KEY, _kollision, { wache: torWache(ESSAI_BEREICH) });
