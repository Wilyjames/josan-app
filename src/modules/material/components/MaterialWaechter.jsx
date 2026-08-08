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
import { offeneRueckgaben, letzterEmpfaenger } from "../logic.js";
import { rueckgabeFaelligNotifikationen } from "../../notifications/ereignisse.js";
import { notificationsRepository } from "../../notifications/repository.js";

export default function MaterialWaechter({ weeks = [], mitarbeiter = [] }) {
  const mat = useMaterial();
  const zuletzt = useRef("");

  const offen = useMemo(
    () => offeneRueckgaben(mat.inventar, mat.bewegungen, weeks, new Date(), mat.rueckgaben),
    [mat.inventar, mat.bewegungen, weeks, mat.rueckgaben]);

  useEffect(() => {
    const idVon = (o) => {
      const name = letzterEmpfaenger(mat.bewegungen, o.artikelId, o.baustelle);
      const m = name && (mitarbeiter || []).find((x) => clean(x.name).toLowerCase() === clean(name).toLowerCase());
      return (m && m.id) || null;
    };
    const notifs = rueckgabeFaelligNotifikationen(offen, idVon);
    const signatur = notifs.map((n) => n.id + "|" + n.text).join(";");
    if (!notifs.length || signatur === zuletzt.current) return;
    zuletzt.current = signatur;
    // Un LOT, pas une boucle : une seule lecture de la liste pour tout le
    // paquet (avant, chaque tour relisait l'état complet des notifications).
    notificationsRepository.sendeAlle(notifs)
      .catch((e) => console.warn("[material] waechter", e));
  }, [offen, mat.bewegungen, mitarbeiter]);

  return null;
}
