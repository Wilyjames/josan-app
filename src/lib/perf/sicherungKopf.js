// ============================================================
//  SAUVEGARDE-PERF, train 45 (19.11.2026, M6.perf) — L'ÉCRAN DATENSICHERUNG
//  NE TÉLÉCHARGE PLUS LES PHOTOS POUR EN AFFICHER LA DATE.
//  Interrupteur : perf:sicherung_nur_kopf_1119 (AUS) — docs/schalter/perf-sicherung-nur-kopf-1119.md
//
//  Ordre du propriétaire (16.11, 04:18Z) : « plus de sauvegarde, ça rend
//  l'app lente ». À l'ouverture de la Diagnose, trois photos ENTIÈRES de la
//  maison étaient relues (`backup:admin_reset:latest`, `backup:werksreset:latest`,
//  `backup:vor_monat_oeffnen:latest`, DiagnoseView l.346 et l.350) : chacune
//  porte toutes les clés de BACKUP_KEYS, les semaines, les fils, les pièces et
//  les vignettes. L'écran n'en montre que la date, le mois, le motif et la
//  personne. Même remède que `vorWiederherstellungBackup` (25.09.2026) :
//  l'index, pas la maison.
//
//  AUS (défaut) : DiagnoseView appelle les lecteurs d'avant (lib/backup.js).
//  EIN : les têtes seules (`select key, typ:value->>typ, erstelltAm:…`) ; la
//  photo entière du mois rouvert n'est lue qu'au clic « wiederherstellen »
//  (`vorMonatOeffnenBackupVoll`). Aucune photo n'est prise, retirée ni modifiée.
//  « Je ne sais pas » (démo, démo globale, poste sans le vrai serveur, lecture
//  tombée) → la photo entière, comme AUS : jamais « aucune photo » quand il y
//  en a une. Fichier à part : lib/backup.js est un fichier à jeton, il n'est
//  pas touché.
// ============================================================
import { DEMO, istGlobalDemo } from "../storage.js";
import { perfSchalterAn } from "../imLeerlauf.js";
import { AUTO_RESET_BACKUP_KEY, WERKSRESET_BACKUP_KEY, VOR_MONAT_OEFFNEN_KEY,
         letztesResetBackup, vorMonatOeffnenBackup } from "../backup.js";

export const SICHERUNG_NUR_KOPF_SCHALTER = "perf:sicherung_nur_kopf_1119";
export function sicherungNurKopfAn() { return perfSchalterAn(SICHERUNG_NUR_KOPF_SCHALTER); }

export const FOTO_KOPF_FELDER = Object.freeze(["typ", "erstelltAm", "monat", "grund", "wer", "anlass"]);

/** Le client, importé UNE fois (trois têtes partent ensemble à l'ouverture). */
let sbLaden = null;
const sbHolen = () => (sbLaden ||= import("../../supabase.js"));

/** La tête d'une photo, lue par le serveur : `null` (pas de photo), `undefined`
 *  (on ne sait pas : l'appelant relit la photo entière), ou { …champs, kopf: true }. */
export async function fotoKopf(key) {
  try {
    if (DEMO || istGlobalDemo() || typeof window === "undefined" || !window.storage) return undefined;
    const sb = await sbHolen();
    if (window.storage !== sb.supabaseSpeicher) return undefined;   // un autre magasin (banc, hôte) : la règle d'avant
    const sel = ["key", ...FOTO_KOPF_FELDER.map((f) => f + ":value->>" + f)].join(",");
    const { data, error } = await sb.supabase.from("app_state").select(sel)
      .eq("key", key).not("value", "is", null).maybeSingle();
    if (error) return undefined;
    if (!data) return null;
    const kopf = { kopf: true };
    for (const f of FOTO_KOPF_FELDER) kopf[f] = data[f] == null ? null : data[f];
    return kopf;
  } catch { return undefined; }
}

/** EIN : comme `letztesResetBackup`, la tête seule (date, source). */
export async function letztesResetBackupKopf() {
  const [a, w] = await Promise.all([fotoKopf(AUTO_RESET_BACKUP_KEY), fotoKopf(WERKSRESET_BACKUP_KEY)]);
  if (a === undefined || w === undefined) return letztesResetBackup();
  const kandidaten = [[a, AUTO_RESET_BACKUP_KEY], [w, WERKSRESET_BACKUP_KEY]]
    .filter(([b]) => b && typeof b === "object")
    .sort((x, y) => String(y[0].erstelltAm || "").localeCompare(String(x[0].erstelltAm || "")));
  if (!kandidaten.length) return null;
  const [kopf, quelle] = kandidaten[0];
  return { ...kopf, quelle };
}

/** EIN : comme `vorMonatOeffnenBackup`, la tête seule (date, mois, motif, personne).
 *  Une photo de `sammleBackup` porte `typ: "backup"` et ses `keys` : la tête juge par `typ`. */
export async function vorMonatOeffnenBackupKopf() {
  const k = await fotoKopf(VOR_MONAT_OEFFNEN_KEY);
  if (k === undefined) return vorMonatOeffnenBackup();
  return (k && k.typ === "backup") ? k : null;
}

/** La photo ENTIÈRE pour le geste : une tête se relit au clic, une photo entière passe telle quelle (AUS). */
export async function vorMonatOeffnenBackupVoll(gesehen) {
  return (gesehen && gesehen.kopf === true) ? vorMonatOeffnenBackup() : gesehen;
}
