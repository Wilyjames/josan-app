// ============================================================
//  Wortlaut 455, lot C (08.10.2026) — LE MAGASIN DES INSTANTANÉS DE LA FILE.
//  (Concept V5 SMART V2 §9 et §12.6 ; dette de la clause 385.)
//
//  UNE CLÉ, UNE FILE. « state:smart-bilanz » dans app_state, lue par `sGet`,
//  écrite par `sSet` (la version du magasin voyage avec), et chaque écriture
//  passe par `seriellesRepository`. La règle vit dans `lib/smart/bilanzWoche.js`.
//
//  QUI ÉCRIT. La photo de la semaine est prise par l'écran qui montre le
//  bilan, à son ouverture, pour les quatre profils qui le lisent :
//  l'Administrator, la Geschäftsführung, le Teamleiter et le Qualitätsmanagement
//  (concept §9 : « pour la Geschäftsführung, le Teamleiter et le QM » ; la
//  coordination y ajoute l'Administrator, qui voit tout). Un autre profil est
//  refusé avec son motif, et le refus laisse sa trace (`zugriffVerweigert`).
//
//  CE QU'ELLE NE FAIT PAS. Elle ne remplace jamais une photo : la première de
//  la semaine gagne, une seconde est refusée par la règle. Elle ne prévient
//  personne : une photo ne décide rien, elle garde ce qui était là.
// ============================================================
import { sGet, sSet, seriellesRepository } from "../../lib/storage.js";
import { logEreignis, zugriffVerweigert } from "../../lib/verlauf.js";
import { wochenLesen, wochenbildEintragen } from "../../lib/smart/bilanzWoche.js";
import { rechtOderStandard } from "../../lib/rechteSpeicher.js";   // W4 · 27.10.2026 : droits nommés (role_permissions)

export const BILANZ_KEY = "state:smart-bilanz";
export const BILANZ_QK = ["smart", "bilanz"];
export const BILANZ_DOMAENE = "smart";

/** Les profils qui lisent le bilan, et donc qui le photographient. */
export const BILANZ_PROFILE = Object.freeze(["master", "chefin", "teamleiter", "qm"]);

/** Le mot du refus de droit : une clé allemande, l'écran la traduit. */
export const BILANZ_RECHT_TEXT = "Nur Geschäftsführung, Teamleitung, Qualitätsmanagement und Administration legen die Momentaufnahme an.";

const rolleFehler = async (rolle, porte) => {
  if (rechtOderStandard("sonder.josan_bilanz", String(rolle || ""), BILANZ_PROFILE)) return null;   // W4 · 27.10.2026 : `sonder.josan_bilanz`
  await zugriffVerweigert({ domaene: BILANZ_DOMAENE, porte, rolle: rolle || null, grund: BILANZ_RECHT_TEXT });
  return BILANZ_RECHT_TEXT;
};

const roh = {
  /** Lecture pure, hors file. Une clé absente est un magasin VIDE (aucune
   *  semaine photographiée), pas un magasin muet. */
  async wochen() {
    const v = await sGet(BILANZ_KEY, null);
    return wochenLesen(v === null ? undefined : v);
  },

  /** La photo de la semaine qui court. Refus nommés : droit, file non lue,
   *  semaine déjà photographiée. */
  async wochenbildVormerken({ file, jetzt = null, wer = null, rolle = null } = {}) {
    const fehler = await rolleFehler(rolle, "bilanzRepository.wochenbildVormerken");
    if (fehler) return { refus: { code: "kein_recht", text: fehler } };
    const gelesen = await sGet(BILANZ_KEY, null);
    const r = wochenbildEintragen(wochenLesen(gelesen === null ? undefined : gelesen), { file, jetzt, wer });
    if (r.refus) return r;
    await sSet(BILANZ_KEY, { v: 1, wochen: r.liste });
    await logEreignis({ domaene: BILANZ_DOMAENE, aktion: "bilanz_momentaufnahme_angelegt",
      akteur: wer, rolle, ref: r.eintrag.woche,
      details: { woche: r.eintrag.woche, aufgaben: r.eintrag.file.length } });
    return r;
  },
};

export const _bilanzRepositoryRoh = roh;
export const bilanzRepository = seriellesRepository(BILANZ_KEY, roh, { nurLesen: ["wochen"] });
