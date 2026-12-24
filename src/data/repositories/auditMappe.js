// ============================================================
//  08.10.2026 · CLAUSE 396 — LE MAGASIN DE L'AUDIT-MAPPE.
//
//  ORDRE DE PROPRIETAIRE (Q6, 07.10) : « il doi avoir tout les outils necessaires
//  pour preparer un audit de la DB. ( et ence moment cette preparation est
//  tres mediocre et pas conforfortable) ». Puis, clause 396 : « non inclues
//  les lots Les lots Q5, Q6 et Q7 dans ce deploiement ci ».
//
//  CE QUI MANQUAIT, ET QUE LE COMMIT DE Q6 DISAIT LUI-MÊME : « la Mappe se
//  garde d'un jour à l'autre (un audit se prépare en plusieurs jours) et cela
//  demande un magasin, qui viendra avec l'écran ». Le voici. La LOGIQUE ne vit
//  pas ici : le tirage, la chaîne, les lacunes et la pièce sont dans
//  `lib/audit/auditMappe.js`, et la Gleissicherung dans `lib/gleissicherung.js`.
//  Ce fichier garde ce que la personne qui prépare a DÉCIDÉ et SAISI.
//
//  LA CLÉ, `state:auditmappen`, une liste de Mappen. Chaque Mappe porte :
//    · son identifiant `AM-<jour>-<rang>` (le rang tranche, pas l'horloge) ;
//    · son titre, sa création (qui, quand) ;
//    · son PÉRIMÈTRE : la demande (période, client, taille d'échantillon,
//      graine) et ce que `umfangWaehlen` en a tiré, chantiers compris ; la
//      graine est gardée, donc le tirage se rejoue devant l'auditeur ;
//    · ses CONSTATS À LA MAIN, par chantier et par maillon, avec leur auteur
//      et leur heure ;
//    · sa GLEISSICHERUNG par chantier (forme du Sicherungsplan requise et
//      présente, hommes en fonction de sécurité avec Fortbildung et preuve),
//      que les verdicts de Q7 lisent ;
//    · sa VERSION, qui monte d'une unité à chaque écriture, et la liste de ses
//      versions (qui, quand, quel geste).
//
//  LES VERSIONS SERVENT À NE PAS ÉCRASER L'AUTRE. Un audit se prépare à
//  plusieurs mains et sur plusieurs jours : une porte qui reçoit `basis` (la
//  version que l'écran a lue) refuse d'écrire sur une Mappe qui a bougé depuis,
//  au lieu d'effacer en silence ce qu'un collègue vient de poser.
//
//  LE VERLAUF. Chaque geste laisse sa ligne (domaine « audit »), avec un
//  « vorher » et un « nachher » lisibles. Un journal muet ne fait jamais
//  échouer l'acte, mais il se plaint.
//
//  RIEN NE S'EFFACE. Il n'y a pas de porte de suppression : une Mappe montrée
//  à un auditeur est une pièce, et une pièce ne disparaît pas. Le chemin de
//  retour d'une Mappe ouverte est son RETRAIT, avec motif (`zurueckziehen`),
//  et le retrait a lui-même son retour (`wiederherstellen`).
//
//  LE DROIT. Le domaine `audit_mappe` de la matrice (roles.js) : le
//  Qualitätsmanagement, dont c'est l'outil, et les deux profils qui écrivent
//  partout. Le refus se REND, dans la forme des autres refus du module audit,
//  au lieu de lever : un seul chemin dans l'écran.
// ============================================================
import { sGet, sSet, seriellesRepository } from "../../lib/storage.js"; import { neueElementSid, istElementSid } from "../../lib/elementSid.js";   // LOT C (11.11.2026)
import { torWache } from "../../lib/torwache.js";
import { logEreignis, ohneWarten, akteurPerson, verlaufAkteur } from "../../lib/verlauf.js";
import { clean } from "../../lib/format.js"; import { kennungsTag } from "../../lib/audit/kennungsTag.js";   // M3 c3ox (29.11)
import { DROLE_LABEL } from "../../lib/roles.js";
import { umfangWaehlen, istMaillon, MAILLON_STAND } from "../../lib/audit/auditMappe.js";
import { SICHERUNGSPLAN_FORMEN } from "../../lib/gleissicherung.js";

export const AUDIT_MAPPE_KEY = "state:auditmappen";
export const AUDIT_MAPPE_QK = ["auditmappen"];
export const AUDIT_MAPPE_BEREICH = "audit_mappe";

/** Les refus, chacun avec sa phrase allemande : un refus exige son motif. */
export const AM_REFUS = Object.freeze({
  ohne_titel: "Die Audit-Mappe braucht einen Titel.",
  schon_angelegt: "Eine Audit-Mappe mit diesem Titel gibt es schon.",
  unbekannt: "Diese Audit-Mappe gibt es nicht.",
  veraltet: "Die Audit-Mappe wurde inzwischen geändert. Bitte neu laden.",
  ohne_graine: "Eine Stichprobe braucht einen Startwert, sonst lässt sie sich nicht wiederholen.",
  ohne_baustellen: "Für diesen Umfang wurde keine Baustelle gefunden.",
  ausser_umfang: "Diese Baustelle gehört nicht zum Umfang der Mappe.",
  unbekanntes_glied: "Dieses Kettenglied gibt es nicht.",
  unbekannter_stand: "Dieser Stand ist nicht vorgesehen.",
  unbekannte_form: "Diese Form des Sicherungsplans ist nicht vorgesehen.",
  keine_berechtigung: "Dein Profil darf die Audit-Mappe nicht bearbeiten.",
  ohne_grund: "Bitte einen Grund angeben.", unbekannte_art: "Diese Art von Audit ist nicht vorgesehen.",   // P82 (M2) · parcours guide (meme ligne : ce fichier est cite par numero de ligne)
  zurueckgezogen: "Diese Audit-Mappe ist zurückgezogen. Erst wiederherstellen, dann bearbeiten.",
  schon_zurueckgezogen: "Diese Audit-Mappe ist schon zurückgezogen.",
  nicht_zurueckgezogen: "Diese Audit-Mappe ist nicht zurückgezogen.",
});

export const amRefus = (code, extra) => ({ refus: { code, text: AM_REFUS[code], ...(extra || null) } });

const txt = (v) => clean(v);
const nurListe = (roh) => (Array.isArray(roh) ? roh.filter((m) => m && txt(m.id)) : []);

/** La personne et le profil de celui qui agit : un rôle n'est jamais pris
 *  pour une personne. */
function handelnde(von) {
  const sitzung = verlaufAkteur() || {};
  return {
    person: [akteurPerson(von), akteurPerson(sitzung), txt(sitzung.name)].find((p) => p && !String(p).includes("@")) || null,   // B11/F16 (14.11) : un nom affiché, jamais une adresse e-mail (données déjà écrites : inchangées)
    rolle: txt(sitzung.drole) || null,
  };
}

async function spure(e) {
  try { const lauf = logEreignis({ domaene: "audit", ...e }); await ohneWarten(lauf); }
  catch (err) { console.warn("[auditmappe] Verlauf", err); }
}

/** Une Mappe relue, dans sa forme complète : un champ absent devient sa forme
 *  vide, jamais un `undefined` qu'un écran lirait de travers. */
export function mappeNormalisieren(m) {
  const x = m || {};
  return {
    id: txt(x.id), ...(istElementSid(x.sid) ? { sid: x.sid } : {}),   // LOT C : la sid de naissance survit à chaque version ; une ancienne Mappe n'en a pas
    titel: txt(x.titel),
    angelegtAm: txt(x.angelegtAm) || null,
    angelegtVon: txt(x.angelegtVon) || null,
    version: Number.isInteger(x.version) && x.version > 0 ? x.version : 1,
    versionen: Array.isArray(x.versionen) ? x.versionen : [],
    auswahl: x.auswahl && typeof x.auswahl === "object" ? x.auswahl : null,
    umfang: x.umfang && typeof x.umfang === "object" ? x.umfang : null,
    baustellen: Array.isArray(x.baustellen) ? x.baustellen : [],
    hand: x.hand && typeof x.hand === "object" ? x.hand : {},
    gleis: x.gleis && typeof x.gleis === "object" ? x.gleis : {},
    zurueckgezogen: x.zurueckgezogen && typeof x.zurueckgezogen === "object" ? x.zurueckgezogen : null, ...(x.rahmen && typeof x.rahmen === "object" ? { rahmen: rahmenNormalisieren(x.rahmen) } : {}), ...(x.paket && x.paket.fertigAm ? { paket: x.paket } : {}),   // P82 : une Mappe sans cadre se relit exactement comme avant
  };
}

/** Une écriture : relit la liste, trouve la Mappe, juge la version, applique,
 *  monte la version, écrit. `aendern` rend `{ neu, vorher, nachher, details,
 *  art }` ou un refus. La TRACE se pose dans chaque porte, avec son code
 *  écrit en clair (`spure({ aktion: "auditmappe_…" })`) : c'est ainsi que le
 *  balayage du Verlauf voit qu'un libellé de la table a son émetteur. */
async function schreiben({ id, basis = null, von = null, jetzt = null, geste, auchZurueckgezogen = false, ruf = null }, aendern) {
  const alle = nurListe(await sGet(AUDIT_MAPPE_KEY, null));
  const i = alle.findIndex((m) => txt(m.id) === txt(id));
  if (i < 0) return amRefus("unbekannt");
  const alt = mappeNormalisieren(alle[i]);
  if (basis != null && Number(basis) !== alt.version) return amRefus("veraltet", { version: alt.version });
  if (alt.zurueckgezogen && !auchZurueckgezogen) return amRefus("zurueckgezogen");
  const { person, rolle } = handelnde(von);
  const am = jetzt || new Date().toISOString();
  const r = aendern(alt, { person, rolle, am });
  if (!r || r.refus) return r;
  // LE MÊME ÉTAT REPOSÉ N'EST PAS UNE VERSION : rien n'est écrit, l'acte se nomme.
  if (r.unveraendert) return { art: r.art, mappe: alt, unveraendert: true };
  const version = alt.version + 1;
  const neu = {
    ...r.neu, version,
    // 24.10.2026 · GATE SWEEP ① — LA CLEF DE L'ENVOI VIT DANS LA VERSION
    // QU'ELLE A POSÉE. C'est la seule trace qui survit à la montée de
    // `version` : `basis` est périmée dès le premier appel, le contenu peut
    // être reposé légitimement, mais la clef dit « cet envoi-ci est déjà
    // atterri ». Un geste sans clef garde le comportement d'hier.
    versionen: [...alt.versionen, { version, am, von: person, geste, ...(ruf ? { ruf } : {}) }],
  };
  const naechste = alle.slice();
  naechste[i] = neu;
  await sSet(AUDIT_MAPPE_KEY, naechste);
  return {
    art: r.art, mappe: mappeNormalisieren(neu),
    spur: {
      akteur: person, rolle: DROLE_LABEL[rolle] || rolle, ref: alt.id,
      // 18.10.2026 · train 4 — un geste qui exige son motif le fait VOYAGER
      // jusqu'à la ligne du Verlauf (colonne Grund), pas seulement dans
      // `nachher` : le banc des 28 jours lisait « le motif n'est pas au
      // journal » sur zurueckziehen, dont la garde refuse pourtant sans lui.
      ...(r.grund ? { grund: r.grund } : {}),
      vorher: r.vorher == null ? null : r.vorher, nachher: r.nachher == null ? null : r.nachher,
      details: r.details || null,
    },
  };
}

/** Ce que la porte rend à l'écran : l'acte et la Mappe, sans la trace. */
const ergebnis = (r) => (r && r.refus ? r
  : { art: r.art, mappe: r.mappe, ...(r.unveraendert ? { unveraendert: true } : {}) });

const _roh = {
  /** Toutes les Mappen, de la plus récente à la plus ancienne. */
  async liste() {
    return nurListe(await sGet(AUDIT_MAPPE_KEY, null))
      .map(mappeNormalisieren)
      .sort((a, b) => txt(b.angelegtAm).localeCompare(txt(a.angelegtAm)));
  },

  /** ① OUVRIR UNE MAPPE. Le second appui n'en ouvre pas une seconde : même
   *  titre, c'est la même Mappe, rendue telle quelle. */
  async anlegen({ titel = "", rahmen = null, von = null, jetzt = null } = {}) {
    const t = txt(titel);
    if (!t) return amRefus("ohne_titel"); if (rahmen && txt(rahmen.art) && !Object.prototype.hasOwnProperty.call(AUDIT_ARTEN, txt(rahmen.art))) return amRefus("unbekannte_art");   // P82 : un type d'audit inconnu est REFUSE, pas range
    const alle = nurListe(await sGet(AUDIT_MAPPE_KEY, null));
    const zwilling = alle.find((m) => txt(m.titel) === t);
    if (zwilling) return amRefus("schon_angelegt", { id: zwilling.id });
    const { person, rolle } = handelnde(von);
    const am = jetzt || new Date().toISOString();
    const m = mappeNormalisieren({
      id: `AM-${kennungsTag(am)}-${String(await mappeLaufVergeben(alle, t)).padStart(4, "0")}`, sid: neueElementSid(),   // LOT G 3 (11.11.2026) : le serveur donne le numéro quand l'interrupteur est EIN (fin du fichier)   // M3 c3ox (29.11) : le JOUR DE BERLIN pour une Mappe neuve (hier : le jour UTC, la veille entre 00:00 et 01:00/02:00) ; le serveur ne lit aucun jour (zone unique) : aucune collision
      titel: t, angelegtAm: am, angelegtVon: person, version: 1,
      versionen: [{ version: 1, am, von: person, geste: "angelegt" }], ...(rahmen ? { rahmen: rahmenNormalisieren(rahmen) } : {}),   // P82 : sans `rahmen`, la Mappe d'hier, mot pour mot
    });
    await sSet(AUDIT_MAPPE_KEY, [...alle, m]);
    await spure({
      aktion: "auditmappe_angelegt", akteur: person, rolle: DROLE_LABEL[rolle] || rolle,
      ref: m.id, vorher: null, nachher: t, details: null,
    });
    return { art: "angelegt", mappe: m };
  },

  /** ② LE PÉRIMÈTRE. La Mappe reçoit les chantiers LUS par l'écran et la
   *  demande ; le tirage se fait ICI, par `umfangWaehlen`, et son résultat
   *  est gardé avec sa graine. Sans graine, pas de tirage : le refus de la
   *  logique remonte tel quel. */
  async umfangSetzen({ id, basis = null, baustellen = [], auswahl = {}, von = null, jetzt = null,
    clientRequestId = null } = {}) {
    const a = auswahl && typeof auswahl === "object" ? auswahl : {};
    const r = umfangWaehlen(baustellen, {
      zeitraum: a.zeitraum || null, kunde: a.kunde || "", aNummern: a.aNummern || null,
      stichprobe: a.stichprobe || 0, graine: a.graine || "",
    });
    if (r.refus === "ohne_graine") return amRefus("ohne_graine");
    if (!r.baustellen.length) return amRefus("ohne_baustellen");
    const gewaehlt = r.baustellen.map((b) => ({
      aNummer: txt(b.aNummer), name: txt(b.name || b.bezeichnung) || null,
      kunde: txt(b.kunde) || null, von: txt(b.von) || null, bis: txt(b.bis) || null,
    }));
    const neueAuswahl = {
      zeitraum: a.zeitraum && (a.zeitraum.von || a.zeitraum.bis)
        ? { von: txt(a.zeitraum.von) || null, bis: txt(a.zeitraum.bis) || null } : null,
      kunde: txt(a.kunde) || null,
      stichprobe: Number(a.stichprobe) > 0 ? Math.floor(Number(a.stichprobe)) : null,
      graine: txt(a.graine) || null,
    };
    // 18.10.2026 · train 4 — LE MÊME PÉRIMÈTRE REPOSÉ N'EST PAS UNE VERSION.
    // Le tirage est déterministe (même graine, mêmes chantiers → même choix) ;
    // le rejoué à l'identique (double clic, F5) empilait pourtant une entrée
    // `versionen` de plus à chaque appel (mesuré au banc : le rejeu change
    // `state:auditmappen[0].versionen`). Une Mappe qui porte déjà exactement
    // cette auswahl, cet umfang et ces chantiers se rend telle quelle.
    //
    // 24.10.2026 · GATE SWEEP ① (groupe « garde de rejeu absente ») — ET LA
    // GARDE DE CONTENU CI-DESSUS NE TENAIT PAS LE DOUBLE CLIC. Elle ne
    // s'arme que si `basis` est encore la version courante ; or l'écran
    // envoie la version qu'il a LUE, et le PREMIER appel la périme. Mesuré au
    // banc : le second départ du même clic ne reposait pas le périmètre — il
    // se faisait REFUSER « veraltet ». Deux appels en vol n'égalaient donc
    // pas un appel, et l'écran annonçait un échec pour un geste réussi.
    // LA CLEF DE L'ENVOI PARLE AVANT `basis` (`clientRequestId`, l'idiome de
    // la maison : `zeitbefundRepository.abrechnungNachtragen`, l.992-999 de
    // `zeitbefund/repository.js`). Elle est frappée par l'ÉMETTEUR, elle
    // survit à la montée de version parce qu'elle vit DANS la version
    // qu'elle a posée, et elle rend la Mappe déjà écrite — sans refus, sans
    // seconde version, sans seconde ligne au Verlauf. Elle ne transforme
    // jamais un geste refusé en geste accepté : les deux refus de forme
    // (`ohne_graine`, `ohne_baustellen`) ont parlé plus haut. Et deux envois
    // DÉLIBÉRÉS restent deux actes : ils portent deux clefs.
    const ruf = txt(clientRequestId) || null;
    {
      const alleM = nurListe(await sGet(AUDIT_MAPPE_KEY, null));
      const altM = alleM.find((m) => txt(m.id) === txt(id));
      if (altM) {
        const an = mappeNormalisieren(altM);
        if (ruf && (an.versionen || []).some((v) => v && v.ruf === ruf))
          return { art: "umfang", mappe: an, unveraendert: true };
        if (basis == null || Number(basis) === an.version) {
          if (JSON.stringify(an.auswahl) === JSON.stringify(neueAuswahl)
            && JSON.stringify(an.baustellen) === JSON.stringify(gewaehlt)
            && JSON.stringify(an.umfang) === JSON.stringify(r.umfang))
            return { art: "umfang", mappe: an, unveraendert: true };
        }
      }
    }
    const r1 = await schreiben({ id, basis, von, jetzt, geste: "umfang", ruf }, (alt) => ({
      neu: {
        ...alt,
        // une seule autorité sur la forme : celle que le no-op ci-dessus compare
        auswahl: neueAuswahl,
        umfang: r.umfang,
        baustellen: gewaehlt,
      },
      vorher: alt.baustellen.length ? alt.baustellen.map((b) => b.aNummer).join(", ") : null,
      nachher: gewaehlt.map((b) => b.aNummer).join(", "),
      details: { graine: r.umfang && r.umfang.graine, ausWievielen: r.umfang && r.umfang.ausWievielen },
      art: "umfang",
    }));
    if (r1 && !r1.refus) await spure({ aktion: "auditmappe_umfang", ...r1.spur });
    return ergebnis(r1);
  },

  /** ③ UN CONSTAT À LA MAIN, sur un maillon d'un chantier du périmètre.
   *  « nicht_gemessen » retire le constat : la personne revient sur sa main,
   *  elle n'efface pas la trace (le Verlauf garde le « vorher »). */
  async befundSetzen({ id, basis = null, aNummer = "", glied = "", stand = "", hinweis = "", von = null, jetzt = null } = {}) {
    const g = txt(glied);
    if (!istMaillon(g)) return amRefus("unbekanntes_glied");
    const s = txt(stand);
    if (!Object.values(MAILLON_STAND).includes(s)) return amRefus("unbekannter_stand");
    const an = txt(aNummer);
    const r1 = await schreiben({ id, basis, von, jetzt, geste: "befund" }, (alt, { person, am }) => {
      if (!alt.baustellen.some((b) => b.aNummer === an)) return amRefus("ausser_umfang");
      const jeBaustelle = { ...(alt.hand[an] || {}) };
      const bisher = jeBaustelle[g] || null;
      // Un constat identique (même état, même hinweis) ne fait pas de version.
      const schon = s === MAILLON_STAND.UNGEMESSEN ? !bisher
        : !!bisher && bisher.stand === s && (bisher.hinweis || null) === (txt(hinweis) || null);
      if (schon) return { unveraendert: true, art: "befund" };
      const vorher = jeBaustelle[g] ? jeBaustelle[g].stand : MAILLON_STAND.UNGEMESSEN;
      if (s === MAILLON_STAND.UNGEMESSEN) delete jeBaustelle[g];
      else jeBaustelle[g] = { stand: s, hinweis: txt(hinweis) || null, von: person, am };
      return {
        neu: { ...alt, hand: { ...alt.hand, [an]: jeBaustelle } },
        vorher: `${an} · ${g} · ${vorher}`,
        nachher: `${an} · ${g} · ${s}`,
        details: { aNummer: an, glied: g },
        art: "befund",
      };
    });
    if (r1 && !r1.refus && !r1.unveraendert) await spure({ aktion: "auditmappe_befund", ...r1.spur });
    return ergebnis(r1);
  },

  /** ④ LA GLEISSICHERUNG D'UN CHANTIER (Q7) : la forme du Sicherungsplan
   *  requise et celle au dossier, et les hommes en fonction de sécurité. Les
   *  formes inconnues sont refusées ; une date vide reste vide (« non
   *  mesuré »), jamais « aujourd'hui ». */
  async gleisSetzen({ id, basis = null, aNummer = "", sicherungsplan = null, posten = [], von = null, jetzt = null } = {}) {
    const sp = sicherungsplan && typeof sicherungsplan === "object" ? sicherungsplan : {};
    const form = (v) => txt(v).toUpperCase();
    for (const f of [form(sp.erwartet), form(sp.vorhanden)]) {
      if (f && !SICHERUNGSPLAN_FORMEN.includes(f)) return amRefus("unbekannte_form");
    }
    const an = txt(aNummer);
    const liste = (Array.isArray(posten) ? posten : [])
      .filter((p) => p && txt(p.name))
      .map((p, i) => ({
        id: txt(p.id) || `p${i + 1}`,
        name: txt(p.name),
        funktion: txt(p.funktion) || null,
        fortbildung: txt(p.fortbildung) || null,
        nachweisArt: ["ELBA", "PAPIER"].includes(txt(p.nachweisArt).toUpperCase())
          ? txt(p.nachweisArt).toUpperCase() : null,
      }));
    const r1 = await schreiben({ id, basis, von, jetzt, geste: "gleis" }, (alt) => {
      if (!alt.baustellen.some((b) => b.aNummer === an)) return amRefus("ausser_umfang");
      const vorher = alt.gleis[an] || null;
      const neu = {
        sicherungsplan: { erwartet: form(sp.erwartet) || null, vorhanden: form(sp.vorhanden) || null },
        posten: liste,
      };
      // Une Gleissicherung identique à celle au dossier ne fait pas de version.
      const schon = !!vorher && JSON.stringify(vorher) === JSON.stringify(neu);
      if (schon) return { unveraendert: true, art: "gleis" };
      const kurz = (x) => (x
        ? `SiPla ${(x.sicherungsplan && x.sicherungsplan.vorhanden) || "?"}/${(x.sicherungsplan && x.sicherungsplan.erwartet) || "?"} · ${(x.posten || []).length}`
        : null);
      return {
        neu: { ...alt, gleis: { ...alt.gleis, [an]: neu } },
        vorher: vorher ? `${an} · ${kurz(vorher)}` : null,
        nachher: `${an} · ${kurz(neu)}`,
        details: { aNummer: an },
        art: "gleis",
      };
    });
    if (r1 && !r1.refus && !r1.unveraendert) await spure({ aktion: "auditmappe_gleis", ...r1.spur });
    return ergebnis(r1);
  },

  /** ⑤ LE CHEMIN DE RETOUR D'UNE MAPPE OUVERTE : on la RETIRE, avec son
   *  motif, on ne l'efface pas. Une Mappe retirée reste lisible, garde ses
   *  versions, et n'accepte plus d'écriture jusqu'à ce qu'on la rétablisse.
   *  Sans motif, pas de retrait : un refus exige son motif, un retrait aussi. */
  async zurueckziehen({ id, basis = null, grund = "", von = null, jetzt = null } = {}) {
    // 08.10.2026 · LAUF 3 (Gate Sweep, motif G1) : la garde existait, sous un
    // nom d'une lettre que le moteur ne lit pas (« une garde derrière un alias
    // est invisible »). Même règle, nom qui dit ce qu'il garde.
    const sauberGrund = txt(grund);
    if (!sauberGrund) return amRefus("ohne_grund");
    const g = sauberGrund;
    const r1 = await schreiben({ id, basis, von, jetzt, geste: "zurueckgezogen", auchZurueckgezogen: true },
      (alt, { person, am }) => (alt.zurueckgezogen
        ? amRefus("schon_zurueckgezogen")
        : {
          neu: { ...alt, zurueckgezogen: { am, von: person, grund: g } },
          vorher: null, nachher: g, grund: g, details: null, art: "zurueckgezogen",
        }));
    if (r1 && !r1.refus) await spure({ aktion: "auditmappe_zurueckgezogen", ...r1.spur });
    return ergebnis(r1);
  },

  /** ⑥ ET SON RETOUR : la Mappe retirée se rétablit, le motif du retrait
   *  reste au Verlauf. */
  async wiederherstellen({ id, basis = null, von = null, jetzt = null } = {}) {
    const r1 = await schreiben({ id, basis, von, jetzt, geste: "wiederhergestellt", auchZurueckgezogen: true },
      (alt) => (!alt.zurueckgezogen
        ? amRefus("nicht_zurueckgezogen")
        : {
          neu: { ...alt, zurueckgezogen: null },
          vorher: alt.zurueckgezogen.grund || null, nachher: null, details: null, art: "wiederhergestellt",
        }));
    if (r1 && !r1.refus) await spure({ aktion: "auditmappe_wiederhergestellt", ...r1.spur });
    return ergebnis(r1);
  },
};

export const auditMappeRepository = seriellesRepository(AUDIT_MAPPE_KEY, _roh, {
  nurLesen: ["liste"],
  // Le domaine s'écrit EN CLAIR ici, et non par sa constante : une garde
  // derrière un alias est invisible au balayage des portes (Gate Sweep).
  wache: torWache("audit_mappe"),
  verweigert: (grund) => amRefus("keine_berechtigung", { grund }),
});

// ============================================================
//  11.11.2026 · LOT G 3 — LE NUMÉRO D'UNE MAPPE NEUVE EST DEMANDÉ AU SERVEUR.
//  Avant : `alle.length + 1` — deux appareils ouvrent la Mappe n° 7, et une
//  Mappe retirée de la liste rendait son numéro à la suivante. Le calcul local
//  reste le REPLI (interrupteur AUS, fonction absente, hors ligne), à l'octet ;
//  le plancher envoyé est le plus haut numéro VU (compte ou suffixe), donc le
//  serveur ne rend jamais un numéro déjà porté (lib/serverNummer.js).
// ============================================================
import { nummerZiehen, anfrageFuer } from "../../lib/serverNummer.js";
export const mappeLaufBoden = (alle) => Math.max((alle || []).length,
  ...(alle || []).map((m) => { const x = /^AM-\d{8}-(\d{1,7})$/.exec(String((m && m.id) || "")); return x ? Number(x[1]) : 0; }));
export async function mappeLaufVergeben(alle, titel) {
  const lokal = (alle || []).length + 1;
  const n = await nummerZiehen({ domaene: "auditmappe", bereich: "", boden: mappeLaufBoden(alle), anfrage: anfrageFuer("auditmappe|" + String(titel || "")) });
  return n || lokal;
}
// ============================================================
//  11.11.2026 · M2 — LE CADRE D'UNE MAPPE (parcours guidé, interrupteur
//  `audit:parcours_gefuehrt`). Posé EN FIN DE FICHIER : les lignes au-dessus
//  sont citées par numéro (Gate Sweep, lauf4/kontrollen) et ne bougent pas.
//  Même clé (`state:auditmappen`), même écriture (`schreiben` : version, base,
//  Verlauf), même garde (`torWache("audit_mappe")`) et même file sérielle que
//  les autres portes. Une Mappe sans cadre se relit exactement comme avant.
// ============================================================
/** Les types d'audit que le parcours guidé propose. La liste est FERMÉE : un
 *  type inconnu n'est pas rangé, il est refusé. */
export const AUDIT_ARTEN = Object.freeze({
  auftraggeber: "Audit des Auftraggebers (DB)",
  intern: "Internes Audit",
  zertifizierung: "Überwachungsaudit (Zertifizierung)",
});

/** Le cadre d'une Mappe : son type et les exigences qu'elle vise (codes de
 *  la matrice DB, V1 … M12). Une exigence vide veut dire « toutes ». */
export function rahmenNormalisieren(r) {
  const x = r && typeof r === "object" ? r : {};
  const art = Object.prototype.hasOwnProperty.call(AUDIT_ARTEN, txt(x.art)) ? txt(x.art) : null;
  const anforderungen = [...new Set((Array.isArray(x.anforderungen) ? x.anforderungen : []).map(txt).filter(Boolean))].sort();
  return { art, anforderungen };
}

/** ④ bis · LE CADRE (11.11.2026, M2 — parcours guidé). Le type d'audit et
 *  les exigences visées, posés au premier pas du parcours ou corrigés plus
 *  tard. Même porte d'écriture que les autres (`schreiben`, version, base,
 *  Verlauf) ; le même cadre reposé n'est pas une version. */
async function rahmenSetzen({ id, basis = null, art = "", anforderungen = [], von = null, jetzt = null } = {}) {
  if (txt(art) && !Object.prototype.hasOwnProperty.call(AUDIT_ARTEN, txt(art))) return amRefus("unbekannte_art");
  const neu = rahmenNormalisieren({ art, anforderungen });
  const kurz = (r) => (r ? [r.art ? AUDIT_ARTEN[r.art] : null, r.anforderungen.length ? r.anforderungen.join(", ") : null].filter(Boolean).join(" · ") || null : null);
  const r1 = await schreiben({ id, basis, von, jetzt, geste: "rahmen" }, (alt) => {
    const vorher = alt.rahmen || null;
    if (vorher && JSON.stringify(vorher) === JSON.stringify(neu)) return { unveraendert: true, art: "rahmen" };
    return {
      neu: { ...alt, rahmen: neu },
      vorher: kurz(vorher), nachher: kurz(neu),
      details: { art: neu.art, anforderungen: neu.anforderungen },
      art: "rahmen",
    };
  });
  if (r1 && !r1.refus && !r1.unveraendert) await spure({ aktion: "auditmappe_rahmen", ...r1.spur });
  return ergebnis(r1);
}

const _rahmenTor = seriellesRepository(AUDIT_MAPPE_KEY, { rahmenSetzen }, {
  wache: torWache("audit_mappe"),
  verweigert: (grund) => amRefus("keine_berechtigung", { grund }),
});
auditMappeRepository.rahmenSetzen = _rahmenTor.rahmenSetzen;

/** N6 · 24.12.2026 (Z3) — DAS ERSTE FERTIGE NACHWEIS-PAKET EINER MAPPE : der Tag steht von selbst da, niemand tippt ihn.
 *  Beginn der Vorbereitung = die Mappe wurde angelegt. Ein weiteres Paket ändert den Tag nicht. */
async function paketFertig({ id, vollstaendig = false, von = null, jetzt = null } = {}) {
  const r1 = await schreiben({ id, von, jetzt, geste: "paket" }, (alt, { am }) => (alt.paket ? { unveraendert: true, art: "paket" }
    : { neu: { ...alt, paket: { fertigAm: am, vollstaendig: vollstaendig === true } }, vorher: null, nachher: vollstaendig ? "vollständig" : "mit Lücken", details: null, art: "paket" }));
  if (r1 && !r1.refus && !r1.unveraendert) await spure({ aktion: "auditmappe_paket", ...r1.spur });
  return ergebnis(r1);
}
auditMappeRepository.paketFertig = seriellesRepository(AUDIT_MAPPE_KEY, { paketFertig }, { wache: torWache("audit_mappe"), verweigert: (grund) => amRefus("keine_berechtigung", { grund }) }).paketFertig;
