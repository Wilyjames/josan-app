// ============================================================
//  LA QM-FREIGABE DES MODÈLES — 30.09.2026 · Wortlaut 270 ④.
//
//  LE FAIT. `lib/kontrolle.js` sait depuis le 28.09 ce qu'une libération
//  autorise (`versionsKonflikt`, `offiziellerExportPruefen`). Sans elle, un
//  Kontrollbogen se prépare, s'imprime et se télécharge, mais sa zone
//  « qm_freigabe » reste un manque OBLIGATOIRE : il ne part pas dans l'app et
//  ne se signe pas (teilen.js `versandSperre`, unterschrift.js). Et personne
//  ne pouvait la donner : `freigabe` arrivait toujours `null`, aucun écran ne
//  la saisissait, aucun magasin ne la portait (revue premium du 30.09).
//
//  QUI LA DONNE. Proprietaire, le 30.09 au soir : « teamleiter , geschaftführen ,
//  administrateur ». C'est le domaine « qm_freigabe » de la matrice
//  (lib/roles.js), réglable par la Geschäftsführung comme les autres. Cette
//  porte ne recopie aucune liste de profils : elle juge par `torWache`.
//
//  CE QU'ELLE PORTE. Par modèle, la version libérée, le jour, la personne et
//  son profil : `{ version, am, von, rolle }`, la forme que `versionsKonflikt`
//  lit déjà. Une libération vaut pour UNE version : le jour où la maison suit
//  une autre version du modèle, l'ancienne ne compte plus
//  (`falsche_freigabe`), sans que personne ait à l'effacer.
//
//  CE QU'ELLE NE FAIT PAS. Elle ne touche aucun Kontrollbogen déjà préparé :
//  un bogen porte l'état de SA préparation, c'est un fait daté. Après la
//  libération, « Kontrollbogen vorbereiten » en tire une nouvelle version
//  (`dokumentAblage.nachfuehren`), qui n'a plus le manque.
//
//  LE RETOUR. Une libération se retire, avec son motif : un retrait sans
//  motif ne se relit pas six mois plus tard. Les deux gestes passent au
//  Verlauf et sonnent chez la Geschäftsführung et chez le Teamleiter.
//
//  LE CADRE. C'est la première pièce du processus « Freigabe » du registre QM
//  que le concept DB nomme (docs/KONZEPT-DB-VERPFLICHTUNGSERKLAERUNG-2026-09-30.md,
//  R11 QM-Prozessregister et R14 Audit-Modul). Quand ce registre existera, il
//  lira ce magasin ; il n'en ouvrira pas un second.
// ============================================================
import { sGet, sSet, seriellesRepository } from "../../lib/storage.js"; import { gelesenOderFehler } from "./aktenAbfrage.js";
import { torWache } from "../../lib/torwache.js";
import { logEreignis, ohneWarten, akteurPerson, verlaufAkteur } from "../../lib/verlauf.js";
import { clean } from "../../lib/format.js";
import { berlinDatum } from "../../lib/dates.js";
import { DROLE_LABEL } from "../../lib/roles.js";
import { KONTROLLE_VORLAGE_ID, KONTROLLE_INTERNE_VERSION, KONTROLLE_REFUS } from "../../lib/kontrolle.js";
import { notificationsRepository } from "../notifications/repository.js"; import { erledigtSiebenAn, glockenErledigtWo } from "../notifications/erledigtSieben1223.js";

export const QM_FREIGABEN_KEY = "state:qm_freigaben";
export const QM_FREIGABEN_QK = ["qm-freigaben"];

/** Les modèles que le QM libère, et la version que la maison suit pour
 *  chacun. Un modèle absent d'ici ne se libère pas : la porte ne devine ni un
 *  modèle ni sa version. */
export const QM_VORLAGEN = Object.freeze({
  [KONTROLLE_VORLAGE_ID]: Object.freeze({ version: KONTROLLE_INTERNE_VERSION, titel: "Interne Baustellenkontrolle" }),
});

/** Qui la cloche prévient : les deux profils que Proprietaire a nommés avec
 *  l'Administrator. Celui qui fait le geste ne se prévient pas lui-même. */
//  01.10.2026 · le Qualitätsmanagement y entre, et c'est une ligne qui compte :
//  la libération d'un modèle est SA première Aufgabe, et sans ce nom il
//  n'apprendrait jamais qu'un AUTRE a libéré ou retiré la libération d'un
//  modèle qu'il suit. La cloche saute déjà celui qui fait le geste, donc il ne
//  se prévient pas lui-même. La porte, elle, n'a rien à corriger : elle juge
//  par `torWache("qm_freigabe")`, et le domaine de la matrice suffit.
export const QM_FREIGABE_MELDEN_AN = Object.freeze(["chefin", "teamleiter", "qm"]);

/** La libération d'un modèle telle que le magasin la porte, ou `null`.
 *  `hasOwnProperty` et non `alle[vorlage]` : un nom comme « toString »
 *  rendrait sinon une fonction héritée d'Object. */
export function freigabeVon(roh, vorlage) {
  const alle = roh && typeof roh === "object" && !Array.isArray(roh) ? roh : {};
  const id = clean(vorlage);
  const f = id && Object.prototype.hasOwnProperty.call(alle, id) ? alle[id] : null;
  if (!f || typeof f !== "object" || !clean(f.version)) return null;
  return {
    version: clean(f.version),
    am: clean(f.am) || null,
    von: clean(f.von) || null,
    rolle: clean(f.rolle) || null,
  };
}

/** Le modèle nommé, ou un refus nommé. */
function vorlageVon(vorlage) {
  const id = clean(vorlage);
  if (!id || !Object.prototype.hasOwnProperty.call(QM_VORLAGEN, id)) {
    throw new Error("Unbekannte Vorlage: keine QM-Freigabe möglich");
  }
  return { id, def: QM_VORLAGEN[id] };
}

/** La personne et le profil de celui qui agit. Un rôle n'est jamais pris
 *  pour une personne (`akteurPerson`), et le profil vient d'abord de la
 *  session, que la garde a déjà jugée. */
function handelnde(von, drole) {
  const sitzung = verlaufAkteur() || {};
  return {
    person: akteurPerson(von) || akteurPerson(sitzung) || null,
    rolle: clean(sitzung.drole) || clean(drole) || null,
  };
}

/** LA LIBÉRATION TELLE QU'ON LA LIT AU VERLAUF — 01.10.2026.
 *
 *  Mesuré à l'écran du Verlauf ce matin : la ligne du retrait affichait
 *  `{"version":"2.0","am":"2026-10-01T03:52:40.555Z","von":"Proprietaire",
 *  "rolle":"master"} → —`. Le magasin, lui, est juste. C'est l'AFFICHAGE qui
 *  était faux : `vorher` et `nachher` sont les deux valeurs que le Verlauf
 *  montre côte à côte, et toute la maison y écrit une valeur courte et lisible
 *  (un statut, un titre, un nombre). Un objet JSON s'y lit comme une absence,
 *  et la date ISO qu'il porte contredit la règle de la maison, qui écrit
 *  01.10.2026. Le détail structuré, lui, garde sa place dans `details`.
 *
 *  La phrase dit les trois choses qui comptent six mois plus tard : QUELLE
 *  version, QUEL jour, QUELLE main. */
export function freigabeAlsText(freigabe) {
  const f = freigabe && typeof freigabe === "object" ? freigabe : null;
  if (!f || !clean(f.version)) return null;
  return [`Version ${clean(f.version)}`, clean(f.am) ? berlinDatum(f.am) : null, clean(f.von) || null]
    .filter(Boolean).join(" · ");
}

/** Trace : un journal muet ne fait jamais échouer l'acte, mais il se plaint. */
async function spure(e) {
  try { const lauf = logEreignis({ domaene: "projekte", ...e }); await ohneWarten(lauf); }
  catch (err) { console.warn("[qm-freigabe] Verlauf", err); }
}

async function melde(n) {
  try { imHintergrund(() => notificationsRepository.sende(n), "[qm-freigabe] notification"); }   // NUIT 21.11 (n°158) · règle du train n°1 : la cloche part en tâche de fond (file ordonnée, voir imHintergrund) — une cloche muette figeait le geste ET la file du magasin
  catch (e) { console.warn("[qm-freigabe] notification", e); }
} /* NUIT 21.11 (n°158) — LA FILE DES CLOCHES DE LA QM-FREIGABE : elles partent EN TÂCHE DE FOND, l'une après l'autre dans l'ordre où les gestes les ont demandées (comme avant, quand chaque geste les attendait), sans qu'aucun geste ne les attende. Une cloche MUETTE ne retient la suivante que QM_GLOCKE_FRIST_MS ; un refus est avalé (console.warn), comme avant. `_qmGlockenRuhe` : pour les bancs, rend la main quand la file est vide. */ export const QM_GLOCKE_FRIST_MS = 4000; let glockenReihe = Promise.resolve(); function imHintergrund(fn, wo) { const lauf = () => { let uhr = null; return Promise.race([Promise.resolve().then(fn), new Promise((r) => { uhr = setTimeout(r, QM_GLOCKE_FRIST_MS); })]).catch((e) => console.warn(wo, e)).finally(() => { if (uhr) clearTimeout(uhr); }); }; glockenReihe = glockenReihe.then(lauf, lauf); } export async function _qmGlockenRuhe() { let p; do { p = glockenReihe; await p; } while (p !== glockenReihe); }

/** A5 (23.12, clé glocke:erledigt_sieben_1223) : l'étape suivante ferme les cloches de l'étape d'avant du MÊME modèle ; dans la file, donc avant les neuves. */
const alteWeg = (id) => { if (erledigtSiebenAn()) imHintergrund(() => glockenErledigtWo(["qm_freigabe"], (n) => [`qm-freigabe:${id}:`, `qm-freigabe-zurueck:${id}:`].some((p) => String(n.id).startsWith(p))), "[qm-freigabe] alte Glocken"); };
const nurObjekt = (roh) => (roh && typeof roh === "object" && !Array.isArray(roh) ? roh : {});

const _qmFreigabeRoh = {
  /** Toutes les libérations, par modèle. */
  async liste() {   // P1 23.12 : une lecture tombée lève — l'écran ne la dit plus « offen »
    return nurObjekt(await gelesenOderFehler(QM_FREIGABEN_KEY));
  },

  /** Libérer UNE version d'un modèle. La version doit être celle que la
   *  maison suit : libérer une autre version ne libérerait rien. */
  async freigabeErteilen({ vorlage, version, von = null, drole = null } = {}) {
    const { id, def } = vorlageVon(vorlage);
    const v = clean(version);
    if (v !== def.version) throw new Error(KONTROLLE_REFUS.falsche_freigabe);
    const { person, rolle } = handelnde(von, drole);
    const alt = nurObjekt(await sGet(QM_FREIGABEN_KEY, null));
    const vorher = freigabeVon(alt, id);
    // Le second appui trouve la libération déjà posée : il ne réécrit rien,
    // et il le dit.
    if (vorher && vorher.version === v) return { art: "unveraendert", freigabe: vorher };
    const freigabe = { version: v, am: new Date().toISOString(), von: person, rolle };
    await sSet(QM_FREIGABEN_KEY, { ...alt, [id]: freigabe });
    await spure({
      aktion: "qm_freigabe_erteilt", akteur: person, rolle: DROLE_LABEL[rolle] || rolle,
      ref: id, vorher: freigabeAlsText(vorher), nachher: freigabeAlsText(freigabe),
      details: { vorlage: id, version: v },
    });
    alteWeg(id); for (const an of QM_FREIGABE_MELDEN_AN) {
      if (an === rolle) continue;
      await melde({
        an: "dispo:" + an, typ: "qm_freigabe", prioritaet: "info",
        id: `qm-freigabe:${id}:${v}:${freigabe.am}:${an}`,
        titel: "QM-Freigabe erteilt",
        text: `${def.titel} (${id}) · Version ${v}${person ? " · " + person : ""}`,
        ziel: { view: "postfach" },
      });
    }
    return { art: "erteilt", freigabe };
  },

  /** Retirer la libération d'un modèle — avec son motif, toujours. */
  async freigabeZurueckziehen({ vorlage, grund = "", von = null, drole = null } = {}) {
    if (!clean(grund)) throw new Error("Grund ist Pflicht: warum wird die QM-Freigabe zurückgezogen?");
    const { id, def } = vorlageVon(vorlage);
    const { person, rolle } = handelnde(von, drole);
    const alt = nurObjekt(await sGet(QM_FREIGABEN_KEY, null));
    // 17.10.2026 (BUGS-947 · train 4, D1) — meme garde, dite dans l'idiome de
    // la maison : la piece se lit PAR SA CLEF (`alt[id]`), et le retrait est
    // un `delete` sur la copie (la forme que la garde du retrait dur sait
    // lire). Une entree malformee (sans version) reste traitee comme avant :
    // rien a retirer, rien n'est reecrit.
    const vorher = alt[id] ? freigabeVon(alt, id) : null;
    // Rien à retirer : le second appui ne réécrit rien.
    if (!vorher) return { art: "unveraendert", freigabe: null };
    const rest = { ...alt };
    delete rest[id];
    await sSet(QM_FREIGABEN_KEY, rest);
    await spure({
      aktion: "qm_freigabe_zurueckgezogen", akteur: person, rolle: DROLE_LABEL[rolle] || rolle,
      ref: id, grund: clean(grund), vorher: freigabeAlsText(vorher), nachher: null,
      details: { vorlage: id, version: vorher.version },
    });
    const jetzt = new Date().toISOString();
    alteWeg(id); for (const an of QM_FREIGABE_MELDEN_AN) {
      if (an === rolle) continue;
      await melde({
        an: "dispo:" + an, typ: "qm_freigabe", prioritaet: "wichtig",
        id: `qm-freigabe-zurueck:${id}:${vorher.version}:${jetzt}:${an}`,
        titel: "QM-Freigabe zurückgezogen",
        text: `${def.titel} (${id}) · Version ${vorher.version} · ${clean(grund)}`,
        ziel: { view: "postfach" },
      });
    }
    return { art: "zurueckgezogen", freigabe: null };
  },
};

export const qmFreigabeRepository = seriellesRepository(QM_FREIGABEN_KEY, _qmFreigabeRoh,
  { nurLesen: ["liste"], wache: torWache("qm_freigabe") });
