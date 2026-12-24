// ============================================================
//  MaterialWaechter — sentinelle INVISIBLE montée dans le shell Dispo.
//  Émet les notifications « Material-Rückgabe fällig » (au dernier détenteur
//  ET à la Materialwirtschaft) dès qu'un Einsatz est terminé et que du
//  matériel est encore dehors — sans que personne n'ait à ouvrir la vue.
//  IDs déterministes → notificationsRepository.sende REMPLACE (pas de spam) ;
//  un petit cache mémoire évite de réécrire le même lot à chaque render.
// ============================================================
import { useEffect, useMemo, useRef, useState } from "react"; import { nachAnzeige } from "../../../lib/motorReihe1223.js"; import { useSinnMelden, materialKonstate } from "../../zwillingZustand/assistenten.js"; import { heuteIso as berlinHeuteSinn } from "../../../lib/dates.js";   // Z1 fix 4 (zeilenneutral)
import { clean } from "../../../lib/format.js"; import { useQuellenGelesen } from "../../../lib/quellenGelesen1223.js"; import { materialWaechterAktiv } from "../../../lib/waechterGate.js"; import { schreibRechteAktuell } from "../../../lib/roles.js"; import { useAkteurDrole } from "../../../lib/akteurDrole.js";   // fix:lesen_ohne_schreiben_1219 (AUS : toujours vrai)
import { useMaterial } from "../hooks.js";
import { artikelStand, baustellenMitMaterialbedarf, offeneRueckgaben, traegerAnteile } from "../logic.js";
import { rueckgabeFaelligNotifikationen, RUECKGABE_FAELLIG_PRAEFIX,
  BESTAND_NIEDRIG_PRAEFIX, bestandNiedrigNotifikationen,
  hinfaelligeUebernommenIds, uebernommenId,
  hinfaelligeMaterialGeplantIds, materialGeplantId }
  from "../../notifications/ereignisse.js";
import { notificationsRepository } from "../../notifications/repository.js"; import { istVerweigerung } from "../../notifications/waechterTor.js"; import { useVorratRuhe, ruheMeldungen } from "../../tagesbericht/vorratRuhe.js";
import { waechterUhrLesen } from "../../notifications/waechterUhr.js"; import { materialRueckgabeServerSchalterAn, materialRueckgabeServerFuehrt } from "../rueckgabeServer.js"; import { materialBestandServerSchalterAn, materialBestandServerFuehrt } from "../bestandServer.js";   // M10 T4b (04.12) : le Mindestbestand au serveur sous sa clé (AUS : hier)   // vague 3 F2 (30.11, C14) : la passation au serveur

function MaterialWaechter({ weeks = [], mitarbeiter = [] }) {   // eslint-disable-line react-refresh/only-export-components -- exporté en bas, par nachAnzeige
  const mat = useMaterial(); const ruhe = useVorratRuhe(); useSinnMelden("material_nachbestell_radar", (m) => materialKonstate(m.inventar.map((a) => ({ id: a.id, name: a.name, mindest: a.mindest, verfuegbar: artikelStand(a, m.bewegungen).imLager })), berlinHeuteSinn()), !mat.laedt && mat.inventar.length ? mat : null);   /* Z1 fix 4 (zwilling:alle_sinne_1213, AUS : rien n'est bâti) */   /* C4 (26.11, tagesbericht:vorrat_ruhe ; AUS : RUHE_LEER, mêmes objets) */
  // `null` et non `""` : une signature VIDE est un état légitime (« plus rien
  // n'est überfällig ») — c'est même celui du n°266. Partir de `""` faisait
  // taire le tout premier tour dans ce cas précis, donc le balayage de sortie
  // n'avait jamais lieu au chargement.
  const zuletzt = useRef(null); const { plan: planGelesen } = useQuellenGelesen({ weeks });   // A4 23.12 : une semaine non lue faisait croire le chantier fini

  // BUGS-947 · S174-7 — LE TEMPS QUI PASSE DOIT REVEILLER LE RADAR.
  //
  // `new Date()` etait lu DANS le useMemo, dont les dependances ne nomment que
  // les donnees. Le memo ne se recalculait donc jamais par le seul effet du
  // temps : dans une session restee ouverte — le poste du Lager, typiquement,
  // ouvert toute la journee — un retour qui devient ueberfaellig a 14 h
  // n'etait pas vu avant qu'une donnee de materiel bouge. La relance partait
  // le lendemain, ou pas du tout.
  //
  // L'horloge devient un ETAT, et elle entre dans les dependances. Un quart
  // d'heure est largement sous la maille du radar (`RADAR_TAGE` jours) et ne
  // coute qu'un recalcul pur.
  const [jetzt, setJetzt] = useState(() => new Date()); const darf = materialWaechterAktiv(useAkteurDrole(), schreibRechteAktuell());   // O1 : sans le droit `material`, regarder n'écrit rien (AUS : vrai)
  useEffect(() => {
    const id = setInterval(() => setJetzt(new Date()), 15 * 60 * 1000);
    return () => clearInterval(id);
  }, []);

  const offen = useMemo(
    () => offeneRueckgaben(mat.inventar, mat.bewegungen, weeks, jetzt, mat.rueckgaben),
    [mat.inventar, mat.bewegungen, weeks, mat.rueckgaben, jetzt]);

  useEffect(() => {
    // n°266 — NE JAMAIS BALAYER SUR UNE SOURCE VIDE. Un inventaire pas encore
    // chargé ressemble trait pour trait à « tout est rentré » : sans ce garde,
    // le premier render d'une page effacerait toutes les relances en cours.
    // (L'émission, elle, ne produisait déjà rien dans cet état.)
    // Le personnel en fait partie : il sert de repli d'identification pour les
    // remises anciennes sans `empfaengerId` — sans lui, ces porteurs-là
    // sortiraient du soll et leur relance serait retirée à tort.
    if (!darf || !planGelesen || mat.laedt || !(mat.inventar || []).length || !(mitarbeiter || []).length) return;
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
    const notifs = ruheMeldungen(rueckgabeFaelligNotifikationen(offen, traegerVon), ruhe);   // C4 : l'avis :dispo (dispo:material) se tait quand le titulaire actif a la Rückgabe dans sa réserve
    // n°268 — CE QUE LES AVIS DU GESTE DEVRAIENT ENCORE DIRE, AUJOURD'HUI.
    // `traegerVon` avec la menge PLEINE (sans retirer l'inPrüfung) : « Material
    // übernommen » s'adresse au MA, et l'écran du MA (`meinMaterial`, NOCH BEI
    // MIR) compte encore chez lui ce dont la Rückgabe attend sa Freigabe. Une
    // Rückgabe déposée n'est pas une Rückgabe bookée.
    const porteurs = offen.map((o) => ({ o, t: traegerVon(o, o.menge).filter((x) => x && x.id && (x.menge || 0) > 0) }));
    const uebernommenSoll = porteurs.flatMap(({ o, t }) => t.map((x) => uebernommenId(x.id, o)).filter(Boolean));
    const traegerMitBestand = [...new Set(porteurs.flatMap(({ t }) => t.map((x) => x.id)))];
    // ------------------------------------------------------------
    //  05.09.2026 · KONF2 · S43 — LA SENTINELLE BALAYAIT UNE FAMILLE QU'ELLE
    //  NE POSAIT PAS.
    //
    //  Elle savait dire « le stock est repassé au-dessus du Mindestbestand,
    //  cet avis n'a plus d'objet » (n°268) et ne savait pas dire l'inverse :
    //  seul LE GESTE (`meldeNiedrigenBestand`) posait l'avis. Mesuré à
    //  l'écran le 05.09 à 22 h 12 (S43.confirm.json) : plancher franchi
    //  depuis 21 h 21 sur `P-ART-ROTLICHT` (Verfügbar 0 < Mindest 2), table
    //  rouge, puce NACHBESTELLEN allumée, et pas un avis matériel dans le
    //  panneau. Aucun geste ne pouvait plus le poser — à Verfügbar 0
    //  l'Ausgabe est refusée à la porte et il n'y a rien dehors à perdre, à
    //  casser ni à rendre. L'alarme était inatteignable dans le seul état où
    //  elle compte.
    //
    //  Elle repasse déjà devant ce fait à chaque rendu : elle le POSE
    //  maintenant, exactement comme elle pose `rueckgabeFaellig` — l'ÉMISSION
    //  et la SURVIE dans la même main (l.97-98 ci-dessous). La fabrique est
    //  celle du module Notifications (`bestandNiedrigNotifikationen`), la
    //  même que le geste emprunte, et le `sollIds` du balayage n'est plus une
    //  seconde liste : ce sont les ids de ce qu'on vient d'écrire. Deux
    //  listes qui ne peuvent plus diverger, parce que c'est la même.
    //  L'id est déterministe (`material-bestand:<artId>`) : ré-émettre
    //  REMPLACE, et une ré-émission à l'identique n'écrit rien du tout
    //  (`meldungUnveraendert`) — ouvrir une page ne fait donc ni doublon ni
    //  ligne de Verlauf.
    // ------------------------------------------------------------
    const bestandNotifs = bestandNiedrigNotifikationen(mat.inventar,
      (a) => artikelStand(a, mat.bewegungen).imLager);
    const bestandSoll = bestandNotifs.map((n) => n.id);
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
    // S43 — le radar entre dans la signature AVEC SON TEXTE, comme la famille
    // voisine : l'id ne change pas quand le disponible tombe de 1 à 0, et le
    // garde de signature aurait alors avalé la mise à jour du chiffre.
    const signatur = [notifs.map((n) => n.id + "|" + n.text).join(";"),
      uebernommenSoll.join(","), traegerMitBestand.join(","),
      bestandNotifs.map((n) => n.id + "|" + n.text).join(";"),
      geplantSoll === null ? "?" : geplantSoll.join(",")].join("#");
    if (signatur === zuletzt.current) return;
    zuletzt.current = signatur;
    // ENTRER puis SORTIR, dans cet ordre et dans le même tour (n°266).
    // Un LOT, pas une boucle : une seule lecture de la liste pour tout le
    // paquet (avant, chaque tour relisait l'état complet des notifications).
    (async () => {
      // UN SEUL LOT pour les deux familles (n°266 : une lecture, une écriture
      // au plus). Le garde du haut (`inventar` vide ⇒ on sort) vaut aussi pour
      // celle-ci : on ne pose jamais un radar sur un magasin pas encore lu.
      // Vague 3 F2 (C14) : quand le serveur mène « Rückgabe fällig », la sentinelle n'émet ni ne retire CETTE
      // famille (ni les cloches :ma ni :dispo) ; les trois autres restent ici. Clé AUS : la question n'est pas posée.
      const server = materialRueckgabeServerSchalterAn() && materialRueckgabeServerFuehrt(await waechterUhrLesen()); const bestandServer = materialBestandServerSchalterAn() && materialBestandServerFuehrt(await waechterUhrLesen());   // M10 T4b : clé AUS → faux, aucune lecture
      const lot = [...notifs, ...bestandNotifs].slice(server ? notifs.length : 0); if (bestandServer) lot.splice(lot.length - bestandNotifs.length, bestandNotifs.length);   // M10 T4b : le serveur mène → ni émission (AUS : la ligne d'hier, rien de retiré)
      if (lot.length) await notificationsRepository.sendeAlle(lot);
      // §11.1 — l'émetteur retire, avec les ids qu'il avait utilisés. Ce que la
      // règle émettrait MAINTENANT est la seule liste légitime : le reste de sa
      // famille (une position rentrée, un porteur qui a rendu sa part, un
      // chantier re-planifié, et l'ancien id global `…:ma` d'avant le n°265)
      // affirme un fait qui n'est plus vrai. Une seule autorité décide de
      // l'émission ET de la survie.
      if (!server) await notificationsRepository.raeumeAuf({ praefix: RUECKGABE_FAELLIG_PRAEFIX,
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
      if (!bestandServer) await notificationsRepository.raeumeAuf({ praefix: BESTAND_NIEDRIG_PRAEFIX,   // M10 T4b : … ni retrait (le serveur retire)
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
    })().catch((e) => {
      // BUGS-947 · S174-6 — UN REFUS NE DOIT PAS ENDORMIR LA SENTINELLE.
      //
      // La signature etait posee AVANT le bloc asynchrone. Si `sendeAlle` ou
      // `raeumeAuf` echouait — reseau, collision d'ecriture, session expiree —
      // le refus partait dans un `console.warn` que personne ne lit, et la
      // signature INCHANGEE faisait sortir tous les tours suivants par le
      // `return` du haut. Plus une relance envoyee, plus un avis perime
      // retire, jusqu'a ce qu'une donnee de materiel bouge d'elle-meme. C'est
      // la doctrine B appliquee ici : « un refus ne s'avale pas », exactement
      // comme le `fehlschlagVerbuchen` de MaterialVerfolgung l'a appris.
      //
      // On remet donc la signature a `null` : le tour suivant rejoue le lot.
      //
      // MAIS SEULEMENT SI ELLE EST ENCORE LA MIENNE (question de L02, lot
      // i18n : « une symetrie apparente est un mauvais guide »). Entre la
      // pose de la signature et ce refus, un tour plus recent a pu en poser
      // une AUTRE et lancer son propre lot. L'effacer a l'aveugle jetterait
      // l'ecriture du tour suivant, pas la mienne.
      //
      // Ce que cela coutait aujourd'hui : un rejeu redondant, et rien de
      // plus — `notifications/repository.js` garantit que « reemettre a
      // l'identique n'est pas emettre » (mesure de production du 08.08),
      // c'est meme pourquoi les Waechter renvoient leurs constats a chaque
      // ouverture avec un id fixe. Donc aucun avis double, aucun droit
      // accorde en silence. Je le resserre quand meme, et pour la raison
      // meme que ce lot a defendue ailleurs : ne pas faire dependre sa
      // propre justesse de la garantie d'un module voisin quand deux mots
      // suffisent a s'en passer.
      if (zuletzt.current === signatur && !istVerweigerung(e)) zuletzt.current = null;   // R3.4 : un refus de droit ne se rejoue pas sans geste
      console.warn("[material] waechter", e);
    });
    // n°269 — `weeks`, `vorschlagEntscheidungen` et `rueckgaben` entrent dans
    // les dépendances : le soll des avis de planification les lit. Sans elles,
    // une ligne de matériel retirée du plan ou un Vorschlag refusé ne
    // réveillait la sentinelle que par le rebond d'identité d'un autre champ —
    // une sortie qui dépend d'un hasard de rendu n'est pas une sortie. Le
    // garde de signature absorbe les tours superflus.
  }, [offen, darf, mat.laedt, mat.inventar, mat.bewegungen, mat.rueckgaben,
    mat.vorschlagEntscheidungen, planGelesen, mitarbeiter, weeks, ruhe]);

  return null;
} export default nachAnzeige(MaterialWaechter, "MaterialWaechter");   // Z5 23.12 · perf:start_motoren_1223 (AUS : comme hier)
