// ============================================================
//  MaterialWaechter — sentinelle INVISIBLE montée dans le shell Dispo.
//  Émet les notifications « Material-Rückgabe fällig » (au dernier détenteur
//  ET à la Materialwirtschaft) dès qu'un Einsatz est terminé et que du
//  matériel est encore dehors — sans que personne n'ait à ouvrir la vue.
//  IDs déterministes → notificationsRepository.sende REMPLACE (pas de spam) ;
//  un petit cache mémoire évite de réécrire le même lot à chaque render.
// ============================================================
import { useEffect, useMemo, useRef } from "react";
import { clean } from "../../../lib/format.js";
import { useMaterial } from "../hooks.js";
import { offeneRueckgaben, traegerAnteile } from "../logic.js";
import { rueckgabeFaelligNotifikationen, rueckgabeFaelligBasis } from "../../notifications/ereignisse.js";
import { notificationsRepository } from "../../notifications/repository.js";

export default function MaterialWaechter({ weeks = [], mitarbeiter = [] }) {
  const mat = useMaterial();
  const zuletzt = useRef("");

  const offen = useMemo(
    () => offeneRueckgaben(mat.inventar, mat.bewegungen, weeks, new Date(), mat.rueckgaben),
    [mat.inventar, mat.bewegungen, weeks, mat.rueckgaben]);

  useEffect(() => {
    // n°265 — UN MESSAGE PAR PORTEUR, CHACUN AVEC SA QUANTITÉ.
    // Avant : `letzterEmpfaenger` → un seul nom, le dernier servi, à qui on
    // réclamait le total de la position. La répartition réelle est une règle du
    // module (`traegerAnteile`), celle-là même que l'aperçu applique depuis le
    // n°264 : on la lit au lieu d'en refaire une deuxième.
    // L'id vient du mouvement (`empfaengerId`, écrit par le repository à
    // l'Ausgabe) ; le rapprochement par NOM ne sert que de repli pour les
    // remises anciennes qui n'en portent pas.
    const traegerVon = (o) => traegerAnteile(mat.bewegungen,
      { artikelId: o.artikelId, baustelle: o.baustelle,
        menge: Math.round(((o.menge || 0) - (o.inPruefung || 0)) * 100) / 100 })
      .anteile.map((t) => {
        const ausId = clean(t.bewegung && t.bewegung.empfaengerId);
        const m = !ausId && t.name
          && (mitarbeiter || []).find((x) => clean(x.name).toLowerCase() === clean(t.name).toLowerCase());
        return { id: ausId || (m && m.id) || null, name: t.name, menge: t.menge };
      });
    const notifs = rueckgabeFaelligNotifikationen(offen, traegerVon);
    const signatur = notifs.map((n) => n.id + "|" + n.text).join(";");
    if (!notifs.length || signatur === zuletzt.current) return;
    zuletzt.current = signatur;
    // Un LOT, pas une boucle : une seule lecture de la liste pour tout le
    // paquet (avant, chaque tour relisait l'état complet des notifications).
    notificationsRepository.sendeAlle(notifs)
      // §11.1 — l'émetteur retire, avec l'id qu'il avait utilisé. Avant le
      // n°265 la relance d'une position portait UN id global `…:ma` (le dernier
      // servi, la quantité de tous) ; elle n'a plus d'émetteur, donc plus
      // personne pour la remplacer, et elle resterait à côté des neuves.
      // `zurueckziehen` ne lit qu'une fois et n'écrit que s'il retire vraiment.
      .then(() => Promise.all(offen.filter((o) => o.ueberfaellig)
        .map((o) => notificationsRepository.zurueckziehen(rueckgabeFaelligBasis(o) + ":ma"))))
      .catch((e) => console.warn("[material] waechter", e));
  }, [offen, mat.bewegungen, mitarbeiter]);

  return null;
}
