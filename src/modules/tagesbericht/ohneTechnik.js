// ============================================================
//  Z4 · 23.12.2026 — `ohneTechnik`, sorti de netzCockpit.js tel quel (mêmes motifs, même texte rendu).
//  Pourquoi un fichier à lui : ablaufSicht.js, que l'app charge au démarrage pour chaque profil, n'a besoin que de cette fonction ;
//  prise dans netzCockpit.js, elle faisait descendre avec elle les Vorschläge du Netz et le catalogue des Abläufe
//  (ablaeufeV2_1216.gen.json) — environ 200 Ko compressés sur le téléphone de chaque Mitarbeiter, sans qu'il les ouvre jamais.
//  N'IMPORTE RIEN : c'est ce qui la garde légère. Banc : src/__tests__/start-ma-leicht-1223/.
// ============================================================
const txt = (v) => (v == null ? "" : String(v).trim());
// M9 (02.12) r2 (L6, M3) : SEULS des motifs techniques ANCRÉS — une forme d'uuid entière, un jeton « pt_ » + 12 hex, un préfixe
// « starten:… », « :S31 » collé ; ni les « _ », ni « S12 » seul, ni un mot du métier ne sont touchés (r1 : « _ » → espace,
// \bS\d{2,}\b, pt_[0-9a-z]+)
const UUID = /\b[0-9a-f]{8}-?[0-9a-f]{4}-?[0-9a-f]{4}-?[0-9a-f]{4}-?[0-9a-f]{12}\b/gi;
const JETON = /\bpt_[0-9a-f]{12}\b/gi;
// r3 (M3) : « starten: » & co. seulement EN TÊTE du texte et suivi d'un motif technique (S31, uuid, pt_…) ; jamais dans la prose
const TECHNIK = /^\s*(?:starten|melden|beenden|funktion_folge):(?=S\d+|[0-9a-f]{8}-?[0-9a-f]{4}-?[0-9a-f]{4}|pt_[0-9a-f]{12})[^\s,;)]*/i;
const SIGNAL = /:S\d+\b/g;
/** M9 (02.12) : tout identifiant technique retiré d'un texte montré au Cockpit (défense en profondeur). */
export function ohneTechnik(s) {
  return txt(s).replace(TECHNIK, "").replace(UUID, "").replace(JETON, "").replace(SIGNAL, "").replace(/\bdarf_3\b/gi, "")
    .replace(/\s{2,}/g, " ").replace(/\s+([,.;:)])/g, "$1").replace(/[\s(:·,–-]+$/, "").trim();
}
