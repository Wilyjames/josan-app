// ============================================================
//  V2 · fix:v2_personal_ohne_id_1220 (compte 3, ordre C3 10:22Z, 20.12.2026) — livrée AUS. Lot frère de
//  Nom du fichier : « personalKeineId » et non « personalOhneId », qui contient « lOhn » et serait pris pour de la paie (/lohn/i).
//  fix:v2_dossier_ohne_id_1220 (anschluss/dossierOhneId1220.js), même règle que concept:v2_ohne_id_null_1219 (I) : aucun
//  identifiant technique visible ; là où l'engagementId servait de nom, on écrit la Baustelle et la Schicht.
//  Textes du moteur personnel qui portent des engagementIds bruts (forme « KW51-2026|0|0 ») et que l'app RÉELLE affiche :
//   · personal/fragen.js `koennenTeilen` (l. 50, 57, 59) → anschluss/echt.js `doppeltFall` (`satz`) → Dossier 17.2
//     « Wer ist zur selben Zeit zweimal eingeplant? » (anschluss/EchtAnsicht.jsx), calcul direct ou par étapes (rechnen.js) ;
//   · personal/motor.js l. 127, grund BEDARF_DOPPELT (« Bedarf <id> wurde doppelt gemeldet … ») → gruende des verdicts,
//     transformé dans anschluss/datenFehlen.js `mitDatenstand` (code BEDARF_DOPPELT SEULEMENT : les grunds
//     DOPPELT_EINGEPLANT / RESSOURCE_GETEILT relèvent de fix:v2_dossier_ohne_id_1220, jamais deux fois).
//  AN : chaque engagementId CONNU des bedarfe de la saisie, trouvé dans le texte, devient « Baustelle X · Mo 14.12., 22–6 Uhr »
//  (sans Baustelle lue : la Schicht seule). Un texte sans id connu reste tel quel. Aucun nom ajouté, aucun montant.
//  AUS (clé absente, « aus », illisible, lecture qui lève) : le texte du moteur, la même chaîne ; le même objet grund.
//  PUR : aucune écriture, aucun réseau, aucune paie. Le moteur n'est pas touché.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { berlinTeile } from "../kern/zeit.js";

export const V2_PERSONAL_OHNE_ID = "fix:v2_personal_ohne_id_1220";
export const personalOhneIdAn = () => { try { return schalterAn(V2_PERSONAL_OHNE_ID) === true; } catch { return false; } };

const WT = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];
const zwei = (n) => String(n).padStart(2, "0");
/** La Schicht en Berlin, même écriture que anschluss/echt.js `segmentText` (« Mo 14.12., 22–6 Uhr ») — le banc compare les deux. */
export function schichtZeit(s) {
  if (!s || !Number.isInteger(s.von) || !Number.isInteger(s.bis)) return "";
  const a = berlinTeile(s.von), b = berlinTeile(s.bis);
  const [y, m, d] = a.tag.split("-");
  const uhr = (t) => (t.minute ? `${t.stunde}:${zwei(t.minute)}` : String(t.stunde));
  return `${WT[new Date(Date.UTC(Number(y), Number(m) - 1, Number(d))).getUTCDay()]} ${d}.${m}., ${uhr(a)}–${uhr(b)} Uhr`;
}
/** Le nom lisible d'un bedarf : « Baustelle X · Schicht », la Schicht seule, ou null (rien de lisible). */
export function bedarfName(b) {
  const ort = b && b.baustelle != null ? String(b.baustelle).trim() : "";
  const zeit = b ? schichtZeit(b.segment) : "";
  return [ort ? `Baustelle ${ort}` : "", zeit].filter(Boolean).join(" · ") || null;
}

/** Un texte sans engagementId : chaque id connu (le plus long d'abord) → son nom lisible. AUS : la même chaîne. */
export function textOhneIds(text, bedarfe, an = personalOhneIdAn) {
  if (typeof text !== "string" || !an()) return text;
  const je = (Array.isArray(bedarfe) ? bedarfe : []).filter((b) => b && typeof b.engagementId === "string" && b.engagementId)
    .map((b) => [b.engagementId, bedarfName(b)]).filter(([, n]) => n).sort((x, y) => y[0].length - x[0].length);
  let t = text;
  for (const [id, n] of je) t = t.split(id).join(n);
  return t;
}

/** grund BEDARF_DOPPELT (personal/motor.js l. 127) : AUS → le même objet ; AN → une copie au texte sans id. */
export function bedarfDoppeltOhneId(g, anschluss, an = personalOhneIdAn) {
  if (!g || g.code !== "BEDARF_DOPPELT" || !an()) return g;
  const bedarfe = anschluss && anschluss.eingabe ? anschluss.eingabe.bedarfe : [];
  return { ...g, text: textOhneIds(g.text, bedarfe, an) };
}
