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
import { artikelStand, baustellenMitMaterialbedarf, offeneRueckgaben, traegerAnteile } from "../logic.js";
import { rueckgabeFaelligNotifikationen, RUECKGABE_FAELLIG_PRAEFIX,
  BESTAND_NIEDRIG_PRAEFIX, hinfaelligeUebernommenIds, uebernommenId,
  hinfaelligeMaterialGeplantIds, materialGeplantId }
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
    const traegerVon = (o, menge = Math.round(((o.menge || 0) - (o.inPruefung || 0)) * 100) / 100) =>
      traegerAnteile(mat.bewegungen,
        { artikelId: o.artikelId, baustelle: o.baustelle, menge })
      .anteile.map((t) => {
        const ausId = clean(t.bewegung && t.bewegung.empfaengerId);
        const m = !ausId && t.name
          && (mitarbeiter || []).find((x) => clean(x.name).toLowerCase() === clean(t.name).toLowerCase());
        return { id: ausId || (m && m.id) || null, name: t.name, menge: t.menge };
      });
    const notifs = rueckgabeFaelligNotifikationen(offen, traegerVon);
    // n°268 — CE QUE LES AVIS DU GESTE DEVRAIENT ENCORE DIRE, AUJOURD'HUI.
    // `traegerVon` avec la menge PLEINE (sans retirer l'inPrüfung) : « Material
    // übernommen » s'adresse au MA, et l'écran du MA (`meinMaterial`, NOCH BEI
    // MIR) compte encore chez lui ce dont la Rückgabe attend sa Freigabe. Une
    // Rückgabe déposée n'est pas une Rückgabe bookée.
    const porteurs = offen.map((o) => ({ o, t: traegerVon(o, o.menge).filter((x) => x && x.id && (x.menge || 0) > 0) }));
    const uebernommenSoll = porteurs.flatMap(({ o, t }) => t.map((x) => uebernommenId(x.id, o)).filter(Boolean));
    const traegerMitBestand = [...new Set(porteurs.flatMap(({ t }) => t.map((x) => x.id)))];
    // Le stock est repassé au-dessus du Mindestbestand → « bitte nachbestellen »
    // n'a plus d'objet. `artikelStand().imLager` est la règle du module, celle
    // que le producteur lit déjà avant d'alerter.
    const bestandSoll = (mat.inventar || [])
      .filter((a) => a && a.mindest != null
        && Number(artikelStand(a, mat.bewegungen).imLager) < Number(a.mindest))
      .map((a) => BESTAND_NIEDRIG_PRAEFIX + a.id);
    // n°269 — « Material geplant » : les chantiers qui ont encore un besoin
    // ouvert. `null` (et non `[]`) tant que le PLAN n'est pas lisible : un
    // `weeks` vide ne se distingue pas de « plus rien à préparer », et le
    // balayage effacerait alors TOUS les avis (garde du n°266, autre source).
    // L'id est composé par la fabrique de l'ÉMETTEUR, jamais réécrit ici.
    const geplantSoll = (weeks || []).length
      ? baustellenMitMaterialbedarf(mat.inventar, mat.bewegungen, weeks,
        { entscheidungen: mat.vorschlagEntscheidungen, rueckgaben: mat.rueckgaben })
        .map(materialGeplantId).filter(Boolean)
      : null;
    const signatur = [notifs.map((n) => n.id + "|" + n.text).join(";"),
      uebernommenSoll.join(","), traegerMitBestand.join(","), bestandSoll.join(","),
      geplantSoll === null ? "?" : geplantSoll.join(",")].join("#");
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
      // n°268 — LA SORTIE DES AVIS ÉCRITS PAR LE GESTE, pas par une sentinelle.
      // Le n°266 avait donné la sortie aux sentinelles : elles repassent devant
      // leur fait, donc elles peuvent constater qu'il a cessé. « Material
      // übernommen » et « Mindestbestand unterschritten » sont émis UNE FOIS,
      // au moment du geste — personne ne repassait jamais devant eux. Mesuré en
      // production le 19.08 : deux hommes qui ne portaient plus rien gardaient
      // leur « bitte Rückgabe im Blick behalten », et un article revenu à 5 au
      // Lager gardait son « Bestand 2, Mindestbestand 3 ». Famille (iii), une
      // porte plus loin. La sentinelle, qui repasse déjà, porte leur sortie.
      const posee = await notificationsRepository.meldungenVomTyp(["material_ausgegeben"]);
      const weg = hinfaelligeUebernommenIds(posee, uebernommenSoll, traegerMitBestand);
      if (weg.length) await notificationsRepository.zurueckziehenAlle(weg);
      await notificationsRepository.raeumeAuf({ praefix: BESTAND_NIEDRIG_PRAEFIX,
        typen: ["material_bestand_niedrig"], sollIds: bestandSoll });
      // n°269 — 3ᵉ occurrence du même motif, celle que le balayage du n°268
      // avait laissée : « Material geplant — bitte Status & Bestand pflegen »
      // est écrit par le GESTE de planification. Sa condition de clôture était
      // illisible (« pflegen » ne dit pas QUAND c'est fait) ; elle l'est
      // devenue en la lisant dans le module (`baustellenMitMaterialbedarf`)
      // au lieu de l'inventer. Mesuré en production le 19.08 : trois avis pour
      // `P-TEST13-BAU`, qui n'a plus AUCUN matériel planifié, et un pour
      // `P-TEST17-STORNO`, dont le jour est storniert.
      if (geplantSoll) {
        const geplantPosee = await notificationsRepository.meldungenVomTyp(["material_geplant"]);
        const wegGeplant = hinfaelligeMaterialGeplantIds(geplantPosee, geplantSoll);
        if (wegGeplant.length) await notificationsRepository.zurueckziehenAlle(wegGeplant);
      }
    })().catch((e) => console.warn("[material] waechter", e));
    // n°269 — `weeks`, `vorschlagEntscheidungen` et `rueckgaben` entrent dans
    // les dépendances : le soll des avis de planification les lit. Sans elles,
    // une ligne de matériel retirée du plan ou un Vorschlag refusé ne
    // réveillait la sentinelle que par le rebond d'identité d'un autre champ —
    // une sortie qui dépend d'un hasard de rendu n'est pas une sortie. Le
    // garde de signature absorbe les tours superflus.
  }, [offen, mat.laedt, mat.inventar, mat.bewegungen, mat.rueckgaben,
    mat.vorschlagEntscheidungen, mitarbeiter, weeks]);

  return null;
}
