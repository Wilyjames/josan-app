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
import { rueckgabeFaelligNotifikationen, RUECKGABE_FAELLIG_PRAEFIX }
  from "../../notifications/ereignisse.js";
import { notificationsRepository } from "../../notifications/repository.js";

export default function MaterialWaechter({ weeks = [], mitarbeiter = [] }) {
  const mat = useMaterial();
  // `null` et non `""` : une signature VIDE est un état légitime (« plus rien
  // n'est überfällig ») — c'est même celui du n°266. Partir de `""` faisait
  // taire le tout premier tour dans ce cas précis, donc le balayage de sortie
  // n'avait jamais lieu au chargement.
  const zuletzt = useRef(null);

  const offen = useMemo(
    () => offeneRueckgaben(mat.inventar, mat.bewegungen, weeks, new Date(), mat.rueckgaben),
    [mat.inventar, mat.bewegungen, weeks, mat.rueckgaben]);

  useEffect(() => {
    // n°266 — NE JAMAIS BALAYER SUR UNE SOURCE VIDE. Un inventaire pas encore
    // chargé ressemble trait pour trait à « tout est rentré » : sans ce garde,
    // le premier render d'une page effacerait toutes les relances en cours.
    // (L'émission, elle, ne produisait déjà rien dans cet état.)
    // Le personnel en fait partie : il sert de repli d'identification pour les
    // remises anciennes sans `empfaengerId` — sans lui, ces porteurs-là
    // sortiraient du soll et leur relance serait retirée à tort.
    if (mat.laedt || !(mat.inventar || []).length || !(mitarbeiter || []).length) return;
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
    if (signatur === zuletzt.current) return;
    zuletzt.current = signatur;
    // ENTRER puis SORTIR, dans cet ordre et dans le même tour (n°266).
    // Un LOT, pas une boucle : une seule lecture de la liste pour tout le
    // paquet (avant, chaque tour relisait l'état complet des notifications).
    (async () => {
      if (notifs.length) await notificationsRepository.sendeAlle(notifs);
      // §11.1 — l'émetteur retire, avec les ids qu'il avait utilisés. Ce que la
      // règle émettrait MAINTENANT est la seule liste légitime : le reste de sa
      // famille (une position rentrée, un porteur qui a rendu sa part, un
      // chantier re-planifié, et l'ancien id global `…:ma` d'avant le n°265)
      // affirme un fait qui n'est plus vrai. Une seule autorité décide de
      // l'émission ET de la survie.
      await notificationsRepository.raeumeAuf({ praefix: RUECKGABE_FAELLIG_PRAEFIX,
        typen: ["material_rueckgabe_faellig"], sollIds: notifs.map((n) => n.id) });
    })().catch((e) => console.warn("[material] waechter", e));
  }, [offen, mat.laedt, mat.inventar, mat.bewegungen, mitarbeiter]);

  return null;
}
