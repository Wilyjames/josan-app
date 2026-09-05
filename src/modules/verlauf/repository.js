// ============================================================
//  05.09.2026 · S18 — LA RICHTIGSTELLUNG, PORTE DE MODULE.
//
//  MESURÉ À L'ÉCRAN (S18, lauf 2026-09-05) : le formulaire de Richtigstellung
//  s'ouvre bien sur une ligne réelle du Verlauf global, et AUCUN bouton de
//  suppression n'existe nulle part sur cet écran, pas même sous
//  master/Administrator. Cette moitié-là du scénario est verte, et elle est
//  verte parce qu'il n'y a rien à supprimer : **ce fichier n'ouvre aucune
//  porte d'effacement, et c'est délibéré.** Le journal est append-only ; une
//  correction est une entrée de PLUS.
//
//  CE QUI MANQUAIT, et que trois cellules du tableau d'impact réclamaient :
//
//   ① « ligne de correction AVANT / APRÈS ». L'écran n'avait qu'un champ,
//      « Was war falsch? » — le motif. Il n'existait AUCUN endroit où dire
//      ce qui est JUSTE, et `korrigieren` écrivait donc `nachher: null` :
//      la ligne de correction affichait « … → — » pour toujours. Le scénario
//      demande mot pour mot « avant: akteur=Kevin Braun / après: akteur=
//      Nadine Roth ». `korrekturEintrag` (konsequenzen.js) portait déjà le
//      paramètre `aenderung` — quatrième forme du défaut maison : la donnée
//      était prévue, personne ne la remplissait.
//
//   ② « deux cloches — einsatzleiter (la personne dont on corrige le nom)
//      et master ». Il n'y en avait ZÉRO. Corriger le nom de quelqu'un dans
//      le journal sans le lui dire, c'est la signature d'échec nommée par le
//      scénario : « Nadine non prévenue qu'on a corrigé son nom ».
//
//   ③ « double clic sur Richtigstellung speichern → UNE seule ligne ».
//      `korrigieren` était un `onClick` async sans garde : deux clics =
//      deux entrées. La garde vit ICI et pas seulement sur le bouton — un
//      bouton grisé n'est pas un refus, c'est une politesse.
//
//  CE QUE CETTE PORTE NE FAIT PAS, et c'est la preuve du scénario : elle
//  n'écrit QUE dans le journal. Pas un euro (Lohn-Monat inchangé au centime),
//  pas un Nachweis, pas une serrure de mois (« une Richtigstellung n'ouvre
//  pas un mois »), pas une statistique. Un mois clos ne bloque donc PAS une
//  correction de journal, et une correction de journal ne rouvre PAS un mois :
//  les deux serrures ne se touchent pas. Le banc
//  `agenten-szenario-s18-richtigstellung-porte.test.js` le tient par un
//  relevé de TOUTES les clés de stockage avant/après.
// ============================================================
import { logEreignis, verlaufListe, verlaufAkteur } from "../../lib/verlauf.js";
import { korrekturEintrag, istKorrektur } from "../../lib/konsequenzen.js";
import { notificationsRepository } from "../notifications/repository.js";
import { istAdmin, ansichtenVon } from "../../lib/roles.js";

const clean = (s) => String(s == null ? "" : s).trim();

/** Le préfixe d'identité des cloches — une correction = une cloche par
 *  boîte, réémise à l'identique si le geste se répète. */
export const RICHTIGSTELLUNG_PRAEFIX = "verlauf-richtiggestellt:";

/** §12.3 — CORRIGER N'EST PAS SUPPRIMER. Le droit de correction suit le
 *  droit de LIRE LE JOURNAL GLOBAL (master / chefin / teamleiter, la vue
 *  `verlauf` de DISPO_ALLOW) : qui ne voit qu'un journal de domaine ne
 *  corrige pas. Le droit de SUPPRESSION, lui, n'existe pour personne — il
 *  n'y a aucune fonction à qui le demander dans ce fichier. */
export function darfRichtigstellen(drole) {
  const d = clean(drole);
  if (!d) return false;
  return istAdmin(d) || (ansichtenVon(d) || []).includes("verlauf");
}

/** LE « AVANT » D'UNE CORRECTION, lisible.
 *
 *  Ce qu'on corrige, c'est ce que la ligne AFFIRMAIT. Une entrée de journal
 *  affirme, dans cet ordre de force : son `nachher` (l'état qu'elle a posé),
 *  sinon son `vorher`, sinon la personne qu'elle nomme, sinon son action.
 *  Rendu en texte — un objet ne devient jamais « [object Object] » (n°128).
 */
export function korrigierterWert(original) {
  const o = original || {};
  const txt = (v) => {
    if (v == null) return "";
    if (typeof v === "object") return clean(v.name || v.email || v.akteur || v.id || "");
    return clean(v);
  };
  return txt(o.nachher) || txt(o.vorher) || txt(o.akteur) || clean(o.aktion) || "";
}

/** Les boîtes à prévenir : celle du RÔLE de la ligne corrigée (la personne
 *  dont on touche l'écriture) et celle de l'Administrator, toujours. Jamais
 *  deux fois la même boîte. */
export function glockenZiele(original) {
  const r = clean(original && original.rolle);
  const boxen = [];
  // La boîte doit EXISTER dans la matrice, sinon la cloche part « livrée à
  // personne » (pruefeEmpfaenger, audit 24.07) : `ansichtenVon` ne rend une
  // liste non vide que pour un vrai profil.
  if (r && r !== "master" && (ansichtenVon(r) || []).length) boxen.push(r);
  boxen.push("master");
  return [...new Set(boxen)];
}

/** La correction déjà écrite pour CE geste, s'il y en a une.
 *  Même ligne visée, même motif, même valeur juste = le même geste, donc la
 *  même entrée. C'est la garde du double clic, posée à la PORTE. */
function schonEingetragen(log, originalId, grund, richtig) {
  const g = clean(grund).toLowerCase();
  const r = clean(richtig).toLowerCase();
  return (Array.isArray(log) ? log : []).find((e) => {
    if (!e || e.aktion !== "eintrag_richtiggestellt") return false;
    if (istKorrektur(e).korrigiert !== originalId) return false;
    if (clean(e.grund).toLowerCase() !== g) return false;
    return clean(e.nachher).toLowerCase() === r;
  }) || null;
}

export const verlaufRepository = {
  /**
   * Entrer une Richtigstellung. Rend `{ ok, eintrag, doppelt, glocken, fehler }` —
   * jamais de levée pour un refus : l'écran doit pouvoir NOMMER le refus.
   */
  async richtigstellen({ original, grund, richtig = "", akteur = null, drole = null } = {}) {
    const sess = verlaufAkteur() || {};
    const wer = clean(akteur) || clean(sess.name);
    const rolle = clean(drole) || clean(sess.rolle);
    const o = original || {};

    if (!darfRichtigstellen(rolle)) {
      return { ok: false, fehler: "Richtigstellung nicht erlaubt — nur wer den ganzen Verlauf liest, darf ihn richtigstellen." };
    }
    // Une correction ne se corrige pas en boucle : on corrige la ligne
    // d'ORIGINE, sinon le journal devient un fil de repentirs.
    if (istKorrektur(o).korrektur) {
      return { ok: false, fehler: "Eine Korrektur wird nicht korrigiert — die ursprüngliche Zeile richtigstellen." };
    }
    const k = korrekturEintrag({
      original: o, akteur: wer, grund,
      aenderung: clean(richtig) ? { nachher: clean(richtig) } : null,
    });
    if (k.fehler) return { ok: false, fehler: k.fehler };

    // ③ le double clic : la ligne déjà écrite est RENDUE, pas doublée.
    const log = await verlaufListe();
    const doppelt = schonEingetragen(log, o.id, grund, richtig);
    if (doppelt) return { ok: true, doppelt: true, eintrag: doppelt, glocken: 0 };

    // ① avant → après. `vorher` est ce que la ligne affirmait ; `nachher`,
    // ce que la maison tient désormais pour juste.
    const vorherWert = korrigierterWert(o);
    const eintrag = await logEreignis({
      domaene: o.domaene || "app",
      aktion: "eintrag_richtiggestellt",
      akteur: wer || null,
      grund: clean(grund),
      ref: { korrigiert: o.id },
      vorher: vorherWert || null,
      nachher: clean(richtig) || null,
      details: { art: "korrektur", korrigiert: o.id, vorher: k.eintrag.vorher,
        ...(clean(richtig) ? { richtig: clean(richtig) } : {}) },
    });

    // ② les cloches — best effort : une cloche muette ne doit pas faire
    // échouer une correction déjà écrite dans un journal append-only.
    let glocken = 0;
    for (const box of glockenZiele(o)) {
      try {
        await notificationsRepository.sende({
          an: "dispo:" + box,
          typ: "verlauf_richtiggestellt",
          prioritaet: "info",
          id: RICHTIGSTELLUNG_PRAEFIX + o.id + ":" + box,
          titel: "Verlauf-Eintrag richtiggestellt",
          text: [clean(o.aktion), vorherWert ? vorherWert + " → " + (clean(richtig) || "—") : "",
            clean(grund), wer ? "(" + wer + ")" : ""].filter(Boolean).join(" · "),
          ziel: { view: "verlauf" },
        });
        glocken += 1;
      } catch (e) { console.warn("[verlauf] Glocke nicht zugestellt", e); }
    }
    return { ok: true, doppelt: false, eintrag, glocken };
  },
};
