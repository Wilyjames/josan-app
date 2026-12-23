// ============================================================
//  V2 · EN-TÊTE DE LA LAGE, détails de la maquette 10.2 (audit QUELLEN, lot L1) — PUR (kern seulement).
//   ① « S51 · lundi 14 clos » → « KW 51 · Mo 14.12. abgeschlossen » : la semaine du moment de référence et le dernier
//      jour terminé (la veille, en heure de Berlin) ;
//   ② « Exécution estimée · Preuves non mesurées · Validation non mesurée » → les maillons 4, 5, 6 de la chaîne
//      (ansicht/lage/modell.js `kette7`, réutilisé tel qu'il sort : jamais un chiffre de plus) ;
//   ③ « Sources à vérifier » dans les engagements → le nombre d'Einsätze dont une source n'est pas « gelesen ».
//  Rien d'inventé : sans moment de référence → « nicht gelesen » ; un maillon non mesuré → « nicht gemessen ».
// ============================================================
import { berlinTeile, isoWoche, plusTage, istIsoTag } from "../../kern/zeit.js"; import { einFenster, tageText } from "../../../../lib/einFenster1222.js";

const WT = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];
const kurz = (iso) => { const [, m, d] = iso.split("-"); return `${d}.${m}.`; };
const wochentag = (iso) => WT[new Date(`${iso}T12:00:00Z`).getUTCDay()];

/** ① « KW 51 · So 13.12. abgeschlossen » pour un moment de référence (minute) ; inconnu → « Woche nicht gelesen ». */
export function wocheText(jetzt) {
  if (!Number.isInteger(jetzt)) return "Woche nicht gelesen";
  const heute = berlinTeile(jetzt).tag;
  if (!istIsoTag(heute)) return "Woche nicht gelesen";
  const ef = einFenster(heute); if (ef) return `KW ${String(isoWoche(ef.montag).woche).padStart(2, "0")} · ${tageText(heute)}`;   // PLAN 1222 (fix:ein_fenster_1222) : la fenêtre de tous les écrans
  const gestern = plusTage(heute, -1);
  return `KW ${String(isoWoche(heute).woche).padStart(2, "0")} · ${wochentag(gestern)} ${kurz(gestern)} abgeschlossen`;
}

const NAME = { 4: "Ausführung", 5: "Nachweise", 6: "Freigabe" };
/** ② les maillons 4-6 de `kette7` : « Ausführung geschätzt 96 Std. · Nachweise nicht gemessen · Freigabe nicht gelesen ».
 *  Nachweise mesurées : toujours avec leur dénominateur « von <Ausführung> » ; Ausführung non mesurée → « Nachweise nicht gelesen ». */
export function folgeText(glieder = []) {
  const l = Array.isArray(glieder) ? glieder : [];
  return [4, 5, 6].map((nr) => {
    const g = l.find((x) => x && x.nr === nr);
    if (!g) return `${NAME[nr]} nicht gemessen`;
    if (!g.gemessen && g.klar) return `${NAME[nr]} ${g.wert}${g.zusatz ? ` (${g.zusatz})` : ""}`;   // LAGE KLAR 23.12
    if (!g.gemessen) return `${NAME[nr]} ${g.wert === "nicht gelesen" ? "nicht gelesen" : "nicht gemessen"}`;
    if (nr === 5) {   // C2 R2 : les Nachweise n'ont de sens que rapportées aux heures exécutées (maillon 4) ; sans lui → « nicht gelesen »
      const a = l.find((x) => x && x.nr === 4);
      if (!a || !a.gemessen) return `${NAME[5]} nicht gelesen`;
      return `${NAME[5]}${g.geschaetzt ? " geschätzt" : ""} ${g.wert} von ${a.wert}${a.geschaetzt ? " (geschätzt)" : ""}`;
    }
    return `${NAME[nr]}${g.geschaetzt ? " geschätzt" : ""} ${g.wert}`;
  }).join(" · ");
}

/** ③ les Einsätze dont au moins une source n'est pas lue : { anzahl, ids[] } (ordre de la liste reçue). */
export function quellenPruefen(verdikte = []) {
  const ids = (Array.isArray(verdikte) ? verdikte : [])
    .filter((v) => v && Object.values(v.quellen || {}).some((s) => s !== "gelesen")).map((v) => v.id);
  return { anzahl: ids.length, ids };
}
