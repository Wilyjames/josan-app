// ============================================================
//  Hooks Kraftstoff — TanStack Query autour du repository (P3).
//    useKraftstoff(me)        : anfragen + saldo + actions du MA.
//    useFahrzeuge()           : Fuhrpark (étape ④ du Stepper).
//    useMeineSchichten(name)  : Schichten du MA via le repository
//                               planung (étape ① du Stepper).
// ============================================================
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { queryClient } from "../../data/queryClient.js";
import { planungRepository } from "../../data/repositories/planung.js";
import { weekEinsaetze } from "../../lib/woche.js";
import { dayDate } from "../../lib/dates.js";
import { clean } from "../../lib/format.js";
import { kraftstoffRepository } from "./repository.js";
import { schichtWaehlbar } from "./logic.js";
// Bloc 17 : « une Tank-Anfrage ne peut être créée que pour une Schicht
// CONFIRMÉE » — l'état Bestätigung voyage avec chaque Schicht proposée.
import { sGet } from "../../lib/storage.js";
import { CONF_KEY, CONF2_KEY } from "../bestaetigung/repository.js";
import { wochenStatus } from "../bestaetigung/logic.js";

export function useKraftstoff(me) {
  const maId = (me && me.id) || null;
  const maName = (me && me.name) || "";
  const q = useQuery({
    queryKey: ["kraftstoff", "uebersicht", maId || "?"],
    queryFn: () => kraftstoffRepository.uebersicht(maId),
    enabled: !!maId,
  });
  const daten = q.data || { anfragen: [], bewegungen: [], saldo: 0, chats: [], lohnabzuege: [] };

  return useMemo(() => {
    const refresh = () =>
      queryClient.invalidateQueries({ queryKey: ["kraftstoff", "uebersicht", maId || "?"] });
    return {
      laedt: q.isLoading,
      anfragen: daten.anfragen,
      bewegungen: daten.bewegungen,
      saldo: daten.saldo,
      // Wortlaut 25.07 (25) : le fil du Tankbeleg doit être lisible ET répondable
      // ici. (24) : la coupure sur salaire proposée/confirmée le concernant.
      chats: daten.chats || [],
      lohnabzuege: daten.lohnabzuege || [],
      refresh,
      chatSenden: async (args) => {
        const r = await kraftstoffRepository.chatSenden({ ...args, von: "ma" });
        refresh();
        return r;
      },
      einreichen: async (anfrage) => {
        const r = await kraftstoffRepository.einreichen({ ...anfrage, maId });
        refresh();
        return r;
      },
      belegEinreichen: async (args) => {
        const r = await kraftstoffRepository.belegEinreichen({ ...args, maId });
        refresh();
        return r;
      },
      // DEFAUT n249 — cahier §7 : « un deuxieme ticket retrouve se NACHREICHT,
      // il n ecrase jamais le premier ». La commande existait au magasin,
      // documentee et testee ; aucun hook ne l exposait, donc aucun ecran ne
      // pouvait l appeler. Le ticket retrouve APRES coup n avait pas de porte :
      // `belegFehlt` devient faux des le premier depot, l upload disparait, et
      // `belegEinreichen` refuse un second envoi (« Tankbeleg bereits
      // eingereicht »). Famille (iii), 2e occurrence apres le n248.
      belegErgaenzen: async (args) => {
        const r = await kraftstoffRepository.belegErgaenzen(args, maName || "Mitarbeiter");
        refresh();
        // La piece nouvelle change la file du gestionnaire et sa cloche.
        queryClient.invalidateQueries({ queryKey: ["notifications"] });
        return r;
      },
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [maId, maName, q.data, q.isLoading]);
}

export function useFahrzeuge() {
  const q = useQuery({
    queryKey: ["kraftstoff", "fahrzeuge"],
    queryFn: () => kraftstoffRepository.fahrzeuge(),
  });
  return { fahrzeuge: q.data || [], laedt: q.isLoading };
}

/** Vue GESTIONNAIRE (Leitstand P3) : toutes les anfragen + konten + chats
 *  + les actions miroir des RPCs. Chaque action invalide kraftstoff ET
 *  notifications (les cloches MA/Dispo reflètent l'action tout de suite). */
export function useLeitstand({ enabled = true, bearbeiter } = {}) {
  const q = useQuery({
    queryKey: ["kraftstoff", "leitstand"],
    queryFn: () => kraftstoffRepository.leitstand(),
    enabled: !!enabled,
  });
  const daten = q.data || { anfragen: [], bewegungen: [], konten: {}, chats: [], rueckzahlungen: [],
    lohnabzuege: [], belegverluste: [] };

  return useMemo(() => {
    const refresh = () => {
      queryClient.invalidateQueries({ queryKey: ["kraftstoff"] });
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    };
    const aktion = (fn) => async (args) => {
      const r = await fn({ bearbeiter, ...args });
      refresh();
      return r;
    };
    return {
      laedt: q.isLoading,
      anfragen: daten.anfragen,
      bewegungen: daten.bewegungen,
      konten: daten.konten,
      chats: daten.chats,
      refresh,
      annehmen: aktion((a) => kraftstoffRepository.annehmen(a)),
      ablehnen: aktion((a) => kraftstoffRepository.ablehnen(a)),
      belegPruefen: aktion((a) => kraftstoffRepository.belegPruefen(a)),
      aufrechnungFreischalten: aktion((a) => kraftstoffRepository.aufrechnungFreischalten(a)),
      erinnern: aktion((a) => kraftstoffRepository.erinnern(a)),
      chatSenden: aktion((a) => kraftstoffRepository.chatSenden(a)),
      rueckzahlungen: daten.rueckzahlungen || [],
      rueckzahlungAnfordern: aktion((a) => kraftstoffRepository.rueckzahlungAnfordern(a)),
      rueckzahlungErledigen: aktion((a) => kraftstoffRepository.rueckzahlungErledigen(a)),
      // Bloc 17 : « si elle n'est pas remboursée → argent manquant » — la
      // dette part au KONTO carburant du MA (jamais mélangée au salaire).
      vorschussFehlend: aktion(({ akteur, rolle, ...a }) => kraftstoffRepository.vorschussFehlend(a, akteur, rolle)),
      // DEFAUT n248 — §4.3 Belegverlust. La regle, la limite mensuelle, le
      // motif de refus et l'ecriture existaient depuis longtemps ; AUCUN ecran
      // ne pouvait les appeler, faute d'etre exposees ici. Trois lecteurs
      // attendaient pourtant le fait : `belegFehlt` (arret du badge et des
      // Mahnungen), `stornoKandidaten` (« perte reconnue : autre regime ») et
      // le Verlauf de §4.3.
      belegverluste: daten.belegverluste || [],
      belegverlustErfassen: aktion(({ akteur, rolle, ...a }) => kraftstoffRepository.belegverlustErfassen(a, akteur, rolle)),
      // Coupure sur salaire (Wortlaut 25.07, 24) : le gestionnaire PROPOSE.
      lohnabzuege: daten.lohnabzuege || [],
      lohnabzugVorschlagen: aktion((a) => kraftstoffRepository.lohnabzugVorschlagen(a)),
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q.data, q.isLoading, bearbeiter]);
}

/** Badge de la sidebar Dispo : anfragen eingereicht + Belege zu prüfen. */
export function useLeitstandBadge(enabled) {
  const q = useQuery({
    queryKey: ["kraftstoff", "leitstand"],
    queryFn: () => kraftstoffRepository.leitstand(),
    enabled: !!enabled,
  });
  const A = (q.data && q.data.anfragen) || [];
  return A.filter((a) => a.status === "eingereicht"
    || (a.beleg && a.beleg.status === "eingereicht")).length;
}

/** Adresse cible d'un Einsatz — même priorité que calcFuelWeek (v1) :
 *  adresse du Kasten > adresse Baustelle des Stammdaten > nom de la Baustelle. */
export function zielAdresseVon(week, e, sd) {
  return clean(week && week.blocks[e.block] && week.blocks[e.block].addr)
    || clean(sd && sd.baustellenAdr && sd.baustellenAdr[e.baustelle])
    || e.baustelle;
}

/** Schichten à venir du MA (J-1 inclus), chargées via le repository planung —
 *  le Stepper ① ne dépend pas de l'état legacy. `sd` sert au repli d'adresse. */
// ============================================================
//  21.08 · GELÉ SUR `Q15` — NE PAS ALIGNER SANS RÉPONSE DE WILFRID.
//
//  Cette définition LOCALE répond à la même question que
//  `lib/format.js#gleicherName` (n°319) — « ce nom désigne-t-il le même
//  homme ? » — sur le même fait : nom de la cellule du plan ⇄ nom canonique
//  des Stammdaten. Elle diverge dans un sens connu : elle ajoute
//  `toLowerCase()`. « Hans Müller » et « hans müller » sont donc le MÊME
//  homme ici, et DEUX hommes pour l'autorité.
//
//  Mesuré le 21.08 sur les données de production (11 semaines, 26 cellules
//  nommées) : AUCUNE cellule ne diverge par la casse, aucune par l'espace.
//  La tolérance est donc INERTE aujourd'hui — personne ne la doit.
//
//  Et pourtant elle ne se retire pas d'un trait de plume, pour deux raisons
//  qui vont en sens contraire :
//    · la retirer ôterait un filet dont la perte est SILENCIEUSE — le
//      salarié ne verrait plus ses Schichten dans le Stepper ①, donc plus
//      de demande de carburant ;
//    · `modules/einsatzsteuerung/logic.js` l. 46 — l'autorité que l'app
//      s'est donnée pour dire QUI occupe une cellule du plan — normalise
//      elle aussi en minuscules. Ce module-ci est donc d'accord avec elle,
//      et c'est `gleicherName` qui est la minorité pour CE champ.
//
//  Les deux directions touchent « qui a droit à quoi ». La décision
//  appartient à Wilfrid : `docs/TEST-ULTIME/FRAGEN-WILFRID.md` § Q15.
//  Jusque-là, ce site NE BOUGE PAS.
// ============================================================
const gleicherName = (a, b) =>
  String(a || "").trim().toLowerCase().replace(/\s+/g, " ")
  === String(b || "").trim().toLowerCase().replace(/\s+/g, " ");

export function useMeineSchichten(name, sd) {
  const q = useQuery({
    queryKey: ["kraftstoff", "schichten", name || "?"],
    enabled: !!name,
    queryFn: async () => {
      const tags = (await planungRepository.listWeeks()) || [];
      // Correctif 24.07 (« le schicht du mitarbeiter n'est pas automatiquement
      // reconnue dans le anfrage du tank ») : la fenêtre ne remontait que de
      // 36 h. Or une demande de carburant se fait APRÈS avoir roulé — un MA qui
      // réclame ses frais 3 jours plus tard ne voyait plus AUCUNE Schicht et
      // croyait à une panne. On remonte à 21 jours (les Schichten à venir
      // restent proposées, elles servent à anticiper le plein).
      const RUECKBLICK_TAGE = 21;
      const ab = new Date(Date.now() - RUECKBLICK_TAGE * 24 * 3600000);
      const out = [];
      // Bloc 17 : la porte de confirmation — lue UNE fois pour toutes les semaines.
      const conf = await sGet(CONF_KEY, {});
      const conf2 = await sGet(CONF2_KEY, {});
      // Correctif 24.07 (« l'Anfrage carburant ne détecte pas les Schichten ») :
      // on parcourait `tags.slice(-8)`. Dès que plan:index dépasse 8 semaines —
      // ou qu'il n'est pas rangé chronologiquement — des semaines VALIDES
      // étaient purement ignorées et le MA ne voyait aucune Schicht. Le coût
      // est négligeable (quelques semaines) : on les parcourt TOUTES.
      for (const tag of tags) {
        const week = await planungRepository.readWeek(tag);
        if (!week) continue;
        const bstMap = wochenStatus(week, conf, conf2);
        for (const e of weekEinsaetze(week)) {
          // 508/509 : pas de Kraftstoff-Anfrage pour un jour Storniert NI Ausfallschicht
          // (payé ou non). statusWirkung.fuel est faux pour toutes ces variantes,
          // vrai pour une Schicht normale/Erfolgreich (contrairement à .zaehlt qui
          // reste vrai pour « Ausfall bezahlt »).
          // Comparaison INSENSIBLE à la casse et aux espaces : « Franck Nami »
          // et « franck  nami » sont la même personne. Une différence de frappe
          // dans le plan ne doit pas priver le MA de sa demande.
          //
          // n°243 — `wirk.fuel` répond à DEUX questions à la fois, et le Bloc 17
          // n'en pose qu'une. Une Schicht NON CONFIRMÉE reçoit elle aussi
          // NICHT_BESTAETIGT (fuel:false, woche.js l. 306) : filtrée ici, elle
          // n'atteignait JAMAIS la liste, et toute la machinerie du Bloc 17 en
          // aval — la puce « ⛔ nicht bestätigt », le blocage au clic, celui de
          // `senden`, le bouton « Zur Bestätigung » — était du code mort. Le MA
          // lisait « Keine anstehende Schicht gefunden … außer Storniert und
          // Ausfallschicht » : un motif FAUX, qui l'envoyait déclarer une
          // Besonderheit, c'est-à-dire contourner la confirmation manquante.
          //   « ne déclenche jamais de frais » (Storniert/Ausfall) → exclue ;
          //   « pas ENCORE confirmée »                             → MONTRÉE, bloquée.
          // La règle vit désormais sous un nom, dans `logic.js` — un seul point
          // de passage, lisible par un banc sans monter React.
          if (!gleicherName(e.name, name) || !schichtWaehlbar(e)) continue;
          const datum = dayDate(week.monday, e.tag);
          if (!datum || datum < ab) continue;
          const bst = (bstMap.get(e.id) || { st: "offen" }).st;
          out.push({
            schichtId: e.id, datum, baustelle: e.baustelle, uhrzeit: e.uhrzeit,
            funktion: e.funktion, tag: e.tag,
            // n°243 : « ramène à l'étape manquante » a besoin de l'ADRESSE de
            // l'étape — la semaine et le bloc du plan, pas seulement un id.
            weekTag: week.tag, block: e.block,
            zielAdresse: zielAdresseVon(week, e, sd),
            // Bloc 17 : seule une Schicht CONFIRMÉE ouvre la Tank-Anfrage.
            bestaetigt: bst === "bestaetigt", bestaetigungSt: bst,
          });
        }
      }
      return out.sort((a, b) => a.datum - b.datum).slice(0, 15);
    },
  });
  return { schichten: q.data || [], laedt: q.isLoading };
}

/** Vue LOHNBUCHHALTUNG (Wortlaut 25.07, 24) : les coupures proposées par le
 *  Kraftstoff, à confirmer ou à refuser. C'est le SEUL endroit d'où une dette
 *  carburant peut être soldée par la paie — le compte revient alors à zéro. */
export function useLohnabzuege({ monat = null, bearbeiter } = {}) {
  const q = useQuery({
    queryKey: ["kraftstoff", "lohnabzuege", monat || "alle"],
    queryFn: () => kraftstoffRepository.lohnabzuege(monat),
  });
  return useMemo(() => {
    const refresh = () => {
      queryClient.invalidateQueries({ queryKey: ["kraftstoff"] });
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    };
    const liste = q.data || [];
    return {
      laedt: q.isLoading,
      liste,
      offen: liste.filter((l) => l.status === "vorgeschlagen"),
      bestaetigen: async (args) => {
        const r = await kraftstoffRepository.lohnabzugBestaetigen({ bearbeiter, ...args });
        refresh();
        return r;
      },
      ablehnen: async (args) => {
        const r = await kraftstoffRepository.lohnabzugAblehnen({ bearbeiter, ...args });
        refresh();
        return r;
      },
      refresh,
    };
  }, [q.data, q.isLoading, bearbeiter]);
}
