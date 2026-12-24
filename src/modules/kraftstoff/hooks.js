// ============================================================
//  Hooks Kraftstoff — TanStack Query autour du repository (P3).
//    useKraftstoff(me)        : anfragen + saldo + actions du MA.
//    useFahrzeuge()           : Fuhrpark (étape ④ du Stepper).
//    useMeineSchichten(name)  : Schichten du MA via le repository
//                               planung (étape ① du Stepper).
// ============================================================
import { useEffect, useMemo, useSyncExternalStore } from "react";
import { useQuery } from "@tanstack/react-query";
import { queryClient } from "../../data/queryClient.js";
import { planungRepository, wochenLesen } from "../../data/repositories/planung.js";
import { weekEinsaetzeGemerkt as weekEinsaetze } from "../../lib/weekEinsaetzeCache.js";
import { dayDate, today0 } from "../../lib/dates.js";
import { clean, gleicherName } from "../../lib/format.js"; import { baustellenAdresse } from "../../lib/baustellen-adresse.js";
import { kraftstoffRepository, kraftstoffKorrektur, kraftstoffAusnahme, FUELREQ_KEY } from "./repository.js"; import { leseFehlerFuer } from "../../lib/leseFehler.js"; import { useLeseFehler } from "../../lib/leseFehlerHook.js";   // Z1 audit-fix 13.12 : Leitstand lu / non lu (modèle fuhrpark/hooks.js leseFehler)
import { schichtWaehlbar, schichtWochenImFenster, schichtAuswahl } from "./logic.js";
// Bloc 17 : « une Tank-Anfrage ne peut être créée que pour une Schicht
// CONFIRMÉE » — l'état Bestätigung voyage avec chaque Schicht proposée.
import { sGet, DEMO, aufRejeu, aufSchreiben, neueInDerSchlange } from "../../lib/storage.js"; import { wochenPrognose, zuLoesendeOrte, kmSchluessel } from "./wochenPrognose.js"; import { tankbelegAnforderungSchliessen } from "./anforderungSchliessen.js";
import { CONF_KEY, CONF2_KEY } from "../bestaetigung/repository.js";
import { fremderEinsatz } from "../maHeute/nurIch1219.js";   // I156 (ma:sicht_nur_ich_1219, AUS : rien)
import { wochenStatus, selbstAntwortErlaubt } from "../bestaetigung/logic.js";
// Clauses 416 et 419 : l estimation de la semaine lit la matrice des
// distances, le lit du soir et le seuil ; chacun par la porte de son module.
import { distanzRepository, DISTANZ_QK } from "../einsatzsteuerung/repository.js";
import { unterkunftRepository, UNTERKUNFT_QK } from "../unterkunft/repository.js";
import { wochenVerbrauch } from "./verbrauchSchaetzung.js";
// Ordre du 24.10 : la Weg-Toleranz s'applique aussi à l'estimation — même
// règle lue (verbrauchRegeln), jamais un second chiffre.
import { wegToleranzWert } from "./wegToleranz.js";
import { wartendMerken, mitWartenden, wartendAbonnieren, wartendVersion, wartendeMarkieren, wartendeBelegeMarkieren } from "./offlineWartend.js";   // BA-05 E2E hors ligne
import { istOffline } from "./freigabeQuittung.js"; import { ausgangAbonnieren, ausgangMarkieren, ausgangText, ausgangVerbinden } from "./belegAusgang.js"; import { saveFile } from "../../lib/files.js";   // MA-3 24.12 : le Beleg gardé sur le téléphone (tank:beleg_ausgang_1224, AUS)

export const VERBRAUCH_REGELN_QK = ["kraftstoff", "verbrauch-regeln"];

export function useKraftstoff(me) {
  const maId = (me && me.id) || null;
  const maName = (me && me.name) || "";
  const q = useQuery({
    queryKey: ["kraftstoff", "uebersicht", maId || "?"],
    queryFn: () => kraftstoffRepository.uebersicht(maId),
    enabled: !!maId,
  });
  const daten = q.data || { anfragen: [], bewegungen: [], saldo: 0, chats: [], lohnabzuege: [] }; const gefallen = !!useLeseFehler(FUELREQ_KEY);   // MA-3 23.12 : nicht gelesen ≠ 0,00 €
  const wartendN = useSyncExternalStore(wartendAbonnieren, wartendVersion, wartendVersion);   // BA-05 : une demande mise en file hors ligne redessine TOUTES les listes
  const inSchlange = (h) => { const a = aufSchreiben(h), b = aufRejeu(h); return () => { a(); b(); }; }, schlange = useSyncExternalStore(inSchlange, () => neueInDerSchlange("state:fuelreq", "anfragen", "clientRequestId"), () => ""), belegSchlange = useSyncExternalStore(inSchlange, () => neueInDerSchlange("state:fuelreq", "belege", "clientRequestId"), () => "");   // MA-TELEFON 23.12 : ce que la file garde vraiment
  const ausgang = useSyncExternalStore(ausgangAbonnieren, ausgangText, () => "");
  useEffect(() => { if (maId) ausgangVerbinden(async ({ art, args, fotos, maId: fuer }) => {   // la même porte que la feuille, au même nom d'envoi
    const ids = art === "anfrage" ? args.dateiIds || [] : [args.dateiId, ...(args.dateiIds || [])]; for (let i = 0; i < fotos.length; i++) await saveFile(ids[i], fotos[i]);
    if (art === "anfrage") await kraftstoffRepository.einreichen({ ...args, maId: fuer || maId }); else if (art === "nach") await kraftstoffRepository.belegErgaenzen(args, maName || "Mitarbeiter"); else await kraftstoffRepository.belegEinreichen({ ...args, maId: fuer || maId });
    await queryClient.invalidateQueries({ queryKey: ["kraftstoff", "uebersicht", maId] });
  }); }, [maId, maName]);

  return useMemo(() => {
    const refresh = () =>
      queryClient.invalidateQueries({ queryKey: ["kraftstoff", "uebersicht", maId || "?"] });
    return {
      laedt: q.isLoading, gefallen, gelesen: !!q.data,
      anfragen: ausgangMarkieren(wartendeBelegeMarkieren(wartendeMarkieren(mitWartenden(maId, daten.anfragen), schlange), belegSchlange), ausgang),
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
      einreichen: async (anfrage, opt) => {   // R3.4 : `opt.geschrieben` — l'écran confirme dès l'écriture
        const offline = istOffline();
        const r = await kraftstoffRepository.einreichen({ ...anfrage, maId }, mitRelesen(opt, refresh));
        if (offline) wartendMerken(maId, anfrage);
        refresh();
        return r;
      }, korrigieren: async ({ anfrageId, eingabe, akteur }) => { const r = await kraftstoffKorrektur.anfrageKorrigieren({ anfrageId, maId, eingabe, akteur }); refresh(); return r; },   // HOTFIX TANK (C) 13.11 : sa demande offen, sous kraftstoff:anfrage_korrektur
      belegEinreichen: async (args, opt) => {   // R3.4 : même contrat que `einreichen`
        const r = await kraftstoffRepository.belegEinreichen({ ...args, maId, geschrieben: mitRelesen(opt, refresh).geschrieben });
        refresh(); void tankbelegAnforderungSchliessen({ ergebnis: r, transaktionId: args && args.transaktionId });   // décision n° 15 : interrupteur AUS par défaut, best-effort, jamais attendu
        return r;
      },
      // 06.09.2026 · K029 — DÉCISION n°11, ② LA CLOCHE AU FUHRPARK. L'écran
      // refuse le véhicule sans TÜV AVANT la porte du magasin (il ne le rend
      // même plus choisissable) : sans cette main, le refus ne laissait NI
      // trace NI cloche — mesuré au Verlauf de la production, zéro ligne.
      // Le magasin re-juge la Sperre lui-même : l'écran ne peut pas faire
      // sonner le Fuhrpark sur un véhicule qui n'est pas bloqué.
      tuevAbweisen: async (args) => {
        const r = await kraftstoffRepository.tuevAbweisen({ ...args, maId });
        // La cloche est POUR LE FUHRPARK : c'est SA liste qu'il faut relire.
        queryClient.invalidateQueries({ queryKey: ["notifications"] });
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
      }, belegTeilHinzufuegen: async (args) => { const r = await kraftstoffRepository.belegTeilHinzufuegen({ ...args, maId, akteur: maName || "Mitarbeiter" }); refresh(); queryClient.invalidateQueries({ queryKey: ["notifications"] }); return r; },   // M9 (01.12) kraftstoff-mehrere-belege (hier : un Teilbeleg de plus, clé kraftstoff:mehrere_belege_1201, AUS)
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [maId, maName, q.data, q.isLoading, gefallen, wartendN, schlange, belegSchlange, ausgang]);
}

function mitRelesen(opt, refresh) { const g = opt && opt.geschrieben; return { ...opt, geschrieben: (w) => { refresh(); if (typeof g === "function") g(w); } }; } export function useFahrzeuge() {   // R3.4 (mitRelesen) : la relecture part dès l'écriture, en fond
  const q = useQuery({
    queryKey: ["kraftstoff", "fahrzeuge"],
    queryFn: () => kraftstoffRepository.fahrzeuge(),
  });
  // BUGS-947 S150-5 : `fehler` manquait. `bereit` exige `gelesen`
  // (`isSuccess`) ; une lecture du parc qui ECHOUE ne rend donc jamais
  // `gelesen`, et le seul etat que l ecran savait dire etait « laedt ». La
  // roue tournait pour toujours sur un echec, sans un mot a l homme.
  return { fahrzeuge: q.data || [], laedt: q.isLoading, gelesen: q.isSuccess, fehler: q.isError };
}

// ============================================================
//  CLAUSES 416 ET 419 . LA SEMAINE ESTIMEE, POUR TROIS ECRANS.
//  Le Leitstand (table par semaine), le profil du Mitarbeiter (sa ligne)
//  et le Pruefassistent du Lohn (les depassements du mois) lisent la MEME
//  chose : `wochenVerbrauch`, une fois, ici. Tant qu une source n est pas
//  lue, `wochen` vaut `null` : l ecran dit « wird geladen », jamais 0.
//  `anfragen` : la liste deja jointe par l appelant, ou `null` pour que le
//  hook lise celle du Leitstand (meme clef de cache que `useLeitstand`).
// ============================================================
export function useVerbrauchsWochen({ weeks = [], mitarbeiter = [], preisEurL = null,
  anfragen = null, enabled = true } = {}) {
  const fz = useFahrzeuge();
  const distQ = useQuery({ queryKey: DISTANZ_QK, queryFn: () => distanzRepository.lesen(), enabled: !!enabled });
  const ukQ = useQuery({ queryKey: UNTERKUNFT_QK, queryFn: () => unterkunftRepository.liste(), enabled: !!enabled });
  const regelnQ = useQuery({ queryKey: VERBRAUCH_REGELN_QK,
    queryFn: () => kraftstoffRepository.verbrauchRegeln(), enabled: !!enabled });
  const ltQ = useQuery({ queryKey: ["kraftstoff", "leitstand"],
    queryFn: () => kraftstoffRepository.leitstand(), enabled: !!enabled && anfragen == null });
  const liste = anfragen != null ? anfragen : (ltQ.data && ltQ.data.anfragen) || null;
  // Le lit du soir : une lecture echouee ne bloque pas l estimation, elle
  // part alors du domicile (`unterkuenfte: null`, la regle de `planFahrten`).
  const ukFertig = ukQ.isSuccess || ukQ.isError;
  const bereit = !!enabled && distQ.isSuccess && regelnQ.isSuccess && fz.gelesen && ukFertig && liste != null;
  const schwelleProzent = regelnQ.data ? regelnQ.data.schwelleProzent : null;
  // Weg-Toleranz (ordre du 24.10) : `bereit` exige regelnQ.isSuccess, donc la
  // règle est LUE quand on calcule — jamais un défaut d'écran à sa place.
  const wegToleranzProzent = regelnQ.data ? wegToleranzWert(regelnQ.data) : 0;
  const wochen = useMemo(() => {
    if (!bereit) return null;
    const unterkuenfte = ukQ.isSuccess && Array.isArray(ukQ.data) ? ukQ.data : null;
    return (weeks || []).filter(Boolean).map((week) => wochenVerbrauch({
      week, mitarbeiter, unterkuenfte, matrix: distQ.data || {}, fahrzeuge: fz.fahrzeuge,
      preisEurL, anfragen: liste, schwelleProzent, wegToleranzProzent,
    }));
  }, [bereit, weeks, mitarbeiter, ukQ.isSuccess, ukQ.data, distQ.data, fz.fahrzeuge, preisEurL, liste, schwelleProzent, wegToleranzProzent]);
  return {
    // BUGS-947 S150-5 : l echec de la lecture du PARC compte comme les autres.
    // Sans lui, `laedt` restait vrai sans fin et l ecran n avait rien a dire.
    wochen, laedt: !bereit,
    fehler: distQ.isError || regelnQ.isError || ltQ.isError || fz.fehler,
    regeln: regelnQ.data || null,
  };
}

/** Vue GESTIONNAIRE (Leitstand P3) : toutes les anfragen + konten + chats
 *  + les actions miroir des RPCs. Chaque action invalide kraftstoff ET
 *  notifications (les cloches MA/Dispo reflètent l'action tout de suite). */
export function useLeitstand({ enabled = true, bearbeiter, rolle = null, schreibRechte = null } = {}) {
  const q = useQuery({
    queryKey: ["kraftstoff", "leitstand"],
    queryFn: () => kraftstoffRepository.leitstand(),
    enabled: !!enabled,
  });
  const daten = q.data || { anfragen: [], bewegungen: [], konten: {}, chats: [], rueckzahlungen: [],
    lohnabzuege: [], belegverluste: [] }; const lf = leseFehlerFuer(FUELREQ_KEY);   // Z1 audit-fix 13.12 : `sGet` ne jette pas — lecture tombée sans anfragen = pas « 0 offen »

  return useMemo(() => {
    const refresh = () => {
      queryClient.invalidateQueries({ queryKey: ["kraftstoff"] });
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    };
    const aktion = (fn) => async (args) => {
      let r; try { r = await fn({ bearbeiter, ...args }); } catch (e) { refresh(); throw e; }   // P063-F1 : après un refus (« bereits bearbeitet »), l'écran relit l'état réel
      refresh();
      return r;
    };
    // 04.09.2026 — les portes de RÉVISION portent le RÔLE jusqu'au magasin.
    // `bearbeiter` est une personne (n°158) ; le droit, lui, se décide sur le
    // profil. Un écran qui cacherait le bouton ne suffit pas : le magasin doit
    // refuser (leçon de S050), et il ne peut refuser que ce qu'il reçoit.
    const revision = (fn) => async (args) => {
      let r; try { r = await fn({ bearbeiter, rolle, schreibRechte, ...args }); } catch (e) { refresh(); throw e; }
      refresh();
      return r;
    };
    // 05.09.2026 · S71 — LES DEUX DÉCISIONS D'ARGENT PORTENT LE DROIT, ELLES
    // AUSSI. `revision` le faisait déjà pour les portes de retour ; `aktion`,
    // qui sert `annehmen` et `ablehnen`, ne passait NI rôle NI surcharge de la
    // maison — le magasin ne pouvait donc rien refuser, faute de recevoir de
    // quoi décider. Le tableau SCHREIBRECHTE des Stammdaten voyage désormais
    // jusqu'à la porte : le retrait mord sur la session vivante, sans reload.
    const entscheidung = (fn) => async (args) => {
      let r; try { r = await fn({ bearbeiter, rolle, schreibRechte, ...args }); } catch (e) { refresh(); throw e; }
      refresh();
      return r;
    };
    const fehler = (!!q.isError && q.data === undefined) || (!!lf && !(daten.anfragen || []).length); return {
      laedt: q.isLoading, fehler, gelesen: !!q.isSuccess && !fehler, erneut: () => q.refetch().then(() => {}, () => {}),   // Z1 audit-fix 13.12 : « gelesen » ≠ « leer »
      anfragen: daten.anfragen,
      bewegungen: daten.bewegungen,
      konten: daten.konten,
      chats: daten.chats,
      refresh,
      annehmen: entscheidung((a) => kraftstoffRepository.annehmen({ ...a, geschrieben: mitRelesen(a, refresh).geschrieben })),   // R3.4 : `geschrieben` voyage dans les arguments ; la relecture part à l'écriture
      ablehnen: entscheidung((a) => kraftstoffRepository.ablehnen({ ...a, geschrieben: mitRelesen(a, refresh).geschrieben })),
      schreibRechte,
      // « Wieder öffnen » et « Korrigieren » sur la carte TRANCHÉE (Proprietaire,
      // 04.09) — la porte de retour que le module n'avait pas.
      rolle,
      anfrageWiederOeffnen: revision((a) => kraftstoffRepository.anfrageWiederOeffnen(a)),
      freigabeKorrigieren: revision((a) => kraftstoffRepository.freigabeKorrigieren(a)),
      // BUGS-947 S147-1 / S152-2 / S152-5 (16.10.2026) — UNE SERRURE QUE
      // PERSONNE NE NOURRIT NE FERME RIEN. Ces trois portes d argent
      // demandent le droit en parametre depuis les paquets `34ab96261` et
      // `24043c70c`, et le dépôt refuse bien ce qu il recoit : les clauses le
      // prouvent. Mais elles etaient servies par `aktion`, qui ne passe NI
      // role NI surcharge — exactement la lecon pour laquelle `entscheidung`
      // existe, ecrite vingt lignes plus haut (« un ecran qui cacherait le
      // bouton ne suffit pas : le magasin doit refuser, et il ne peut refuser
      // que ce qu il RECOIT »). Depuis l ecran, la serrure etait donc
      // decorative. `entscheidung` porte le droit ; `...args` reste pose en
      // DERNIER, donc un composant qui passe deja son propre `rolle`
      // (`BelegPruefung`, depuis S147-1) garde la main.
      //  · belegPruefen fixe LE montant qui compte pour la paie ;
      //  · rueckzahlungAnfordern pose une creance sur un homme ;
      //  · rueckzahlungErledigen en donne quittance.
      // Trois decisions d argent : trois portes qui doivent pouvoir refuser.
      belegPruefen: entscheidung((a) => kraftstoffRepository.belegPruefen(a)),
      belegAblehnen: entscheidung((a) => kraftstoffRepository.belegAblehnen(a)), belegTeilAnnehmen: entscheidung((a) => kraftstoffRepository.belegTeilAnnehmen(a)), belegTeilPruefen: entscheidung((a) => kraftstoffRepository.belegTeilPruefen(a)), belegTeilAblehnen: entscheidung((a) => kraftstoffRepository.belegTeilAblehnen(a)), belegAbschliessen: entscheidung((a) => kraftstoffRepository.belegAbschliessen(a)),   /* M9 (01.12) kraftstoff-mehrere-belege (hier : Prüfung/Ablehnung je Teilbeleg, « Beleg abschließen », AUS) */   // M3 28.11 : Teilannahme (clé kraftstoff:beleg_teilannahme_1128, AUS)   // M3 28.11 : « Beleg ablehnen » (clé kraftstoff:beleg_ablehnen, AUS) — le droit de la Prüfung voyage jusqu'à la porte
      // 04.09.2026 (ronde 7) — les portes de RETOUR du contrôle, de la dette
      // posée à la main, de la perte reconnue et de la quittance. Elles
      // portent le RÔLE jusqu'au magasin, comme les révisions d'Anfrage :
      // l'écran qui cache un bouton ne remplace pas un magasin qui refuse.
      pruefungWiederOeffnen: revision((a) => kraftstoffRepository.pruefungWiederOeffnen(a)),
      bewegungStornieren: revision((a) => kraftstoffRepository.bewegungStornieren(a)),
      belegverlustZuruecknehmen: revision((a) => kraftstoffRepository.belegverlustZuruecknehmen(a)),
      rueckzahlungWiederOeffnen: revision((a) => kraftstoffRepository.rueckzahlungWiederOeffnen(a)),
      // Zug r363.4s — DIE TÜR VERLANGT DAS RECHT, DAS RELAIS LIEFERTE ES NICHT.
      // `fix/cockpit-k4-k13-aufrechnung-tor` (`d32c6633e`, Cockpit K13.14b) hat
      // an der Tür `entscheidungsRechtFehler(rolle, schreibRechte)` gesät
      // (repository.js:2253) ; das Relais hier blieb `aktion`, das NUR
      // `bearbeiter` weitergibt. Die Tür konnte also nichts ablehnen, weil sie
      // nichts zu entscheiden bekam — genau die Lücke, die diese Bank sucht.
      // Sie rührt den LOHN an (sie meldet dem MA die Verrechnung), also trägt
      // sie `entscheidung` wie die drei anderen Geldentscheide. `...args` steht
      // im Relais zuletzt : der Aufrufer, der sein `rolle` schon selbst mitgibt
      // (LeitstandBelege.jsx:584), behält die Hand. Kein neues Recht, kein
      // Recht gelockert — nur das bestehende kommt jetzt immer an.
      aufrechnungFreischalten: entscheidung((a) => kraftstoffRepository.aufrechnungFreischalten(a)),
      erinnern: aktion((a) => kraftstoffRepository.erinnern(a)),
      chatSenden: aktion((a) => kraftstoffRepository.chatSenden(a)), chatZuruecknehmen: aktion((a) => kraftstoffRepository.chatZuruecknehmen(a)),
      rueckzahlungen: daten.rueckzahlungen || [],
      rueckzahlungAnfordern: entscheidung((a) => kraftstoffRepository.rueckzahlungAnfordern(a)), rueckzahlungAusnahmeGewaehren: entscheidung((a) => kraftstoffAusnahme.rueckzahlungAusnahmeGewaehren(a)), rueckzahlungAusnahmeZuruecknehmen: entscheidung((a) => kraftstoffAusnahme.rueckzahlungAusnahmeZuruecknehmen(a)),   /* M9 02.12 : le retour de l'exception */   // KS-04 : la troisième sortie de la créance, servie comme ses sœurs (rôle + surcharge jusqu'au magasin)
      rueckzahlungErledigen: entscheidung((a) => kraftstoffRepository.rueckzahlungErledigen(a)),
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
      lohnabzugVorschlagen: entscheidung((a) => kraftstoffRepository.lohnabzugVorschlagen(a)),   // BA-05 · AB-60 : la porte demande le droit, le relais le porte
      // 04.09.2026 — LA CORBEILLE DU TANKBELEG. Une pièce comptable retirée
      // depuis le Baustellen-Postfach n'est plus détruite : elle attend ici, et
      // elle revient avec un motif. La liste voyage dans le modèle de lecture
      // du Leitstand — une corbeille qu'il faut aller chercher ailleurs n'est
      // pas une corbeille.
      tankbelegPapierkorb: daten.tankbelegPapierkorb || [],
      tankbelegWiederherstellen: revision((a) => kraftstoffRepository.tankbelegWiederherstellen(a)),
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q.data, q.isLoading, q.isSuccess, q.isError, q.refetch, lf, bearbeiter, rolle, schreibRechte]);
}

/** Badge de la sidebar Dispo : anfragen eingereicht + Belege zu prüfen. */
export function useLeitstandBadge(enabled) {
  const q = useQuery({
    queryKey: ["kraftstoff", "leitstand"],
    queryFn: () => kraftstoffRepository.leitstand(),
    enabled: !!enabled,
  });
  const A = (enabled && q.data && q.data.anfragen) || [];
  return A.filter((a) => a.status === "eingereicht"
    || (a.beleg && a.beleg.status === "eingereicht")).length;
}

/** Adresse cible d'un Einsatz — même priorité que calcFuelWeek (v1) :
 *  adresse du Kasten > adresse Baustelle des Stammdaten > nom de la Baustelle. */
export function zielAdresseVon(week, e, sd) {
  return clean(week && week.blocks[e.block] && week.blocks[e.block].addr)
    || baustellenAdresse(sd && sd.baustellenAdr, e.baustelle)   // K1 30.10 : die Lesefunktion (Name ohne Rücksicht auf NFC/NFD, Groß/klein, Leerzeichen)
    || e.baustelle;
}

/** Schichten à venir du MA (J-1 inclus), chargées via le repository planung —
 *  le Stepper ① ne dépend pas de l'état legacy. `sd` sert au repli d'adresse. */
// ============================================================
//  n°345 (Wortlaut 169, décision de Proprietaire du 26.08) — LE GEL Q15 EST
//  LEVÉ : « Hans Müller » et « hans müller » sont le MÊME homme, PARTOUT.
//  La définition locale qui anticipait la bonne réponse disparaît ; ce
//  module lit l'autorité unique `lib/format.js#gleicherName`, désormais
//  insensible à la casse. Le filet que ce fichier gardait (le salarié
//  qui perdrait ses Schichten au Stepper) est devenu la loi commune.
// ============================================================

export function useMeineSchichten(name, sd, meId = null) {   // I156 : `meId` (ma:sicht_nur_ich_1219) — AUS : ignoré
  const q = useQuery({
    queryKey: ["kraftstoff", "schichten", name || "?"],
    enabled: !!name,
    // BA-05 E2E 11.11 : la confirmation vient d'être donnée dans le Plan → chaque ouverture de l'assistant la relit (staleTime global 30 s).
    refetchOnMount: "always",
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
      // 14.10.2026 · URGENCE (logic.js, `schichtWochenImFenster`) : seules les
      // semaines de la fenêtre, lues EN PARALLÈLE ; une semaine illisible est
      // ignorée sans emporter les autres.
      const wochen = await wochenLesen(schichtWochenImFenster(tags, ab), { basis: false }).catch(() => Promise.all(schichtWochenImFenster(tags, ab)   // HOTFIX 15.11 wochenplan-schnell ③ : les semaines de la fenêtre en UN plan_wochen_lesen (+ KV groupé) au lieu d'un plan_woche_lesen par semaine (prod 07:06:05Z : 6 dans la même ms)
        .map((tag) => planungRepository.readWeek(tag, { basis: false }).catch(() => null))));   // repli : la lecture groupée a rejeté → semaine par semaine, comme avant ; même contrat (ordre des tags, null pour une semaine illisible) — lignes égales, le fichier est cité par numéro
      for (const week of wochen) {
        if (!week) continue;
        const bstMap = wochenStatus(week, conf, conf2);
        for (const e of weekEinsaetze(week)) {
          // 508/509 : pas de Kraftstoff-Anfrage pour un jour Storniert NI Ausfallschicht
          // (payé ou non). statusWirkung.fuel est faux pour toutes ces variantes,
          // vrai pour une Schicht normale/Erfolgreich (contrairement à .zaehlt qui
          // reste vrai pour « Ausfall bezahlt »).
          // Comparaison INSENSIBLE à la casse et aux espaces : « Mitarbeiter 114 »
          // et « arvid  brachfeld » sont la même personne. Une différence de frappe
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
          if (fremderEinsatz(e, meId)) continue;   // I156 : AN, la Schicht d'un homonyme (même nom, autre fiche) n'est pas proposée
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
            // Ordre de Proprietaire, 23.10 (A3) : le Treffpunkt de la cellule de
            // plan, lu ici (deja porte par weekEinsaetze), pour que
            // KraftstoffAnfrage.jsx puisse le PROPOSER (treffpunktVorschlag).
            tp: e.tp || "",
            // Bloc 17 : seule une Schicht CONFIRMÉE ouvre la Tank-Anfrage.
            bestaetigt: bst === "bestaetigt", bestaetigungSt: bst,
            // HOTFIX 07.12 : passée, une Schicht ne se confirme plus que par l'Einsatzleitung — l'écran le dit.
            selbstBestaetigbar: selbstAntwortErlaubt(e, week.monday),
          });
        }
      }
      // 14.10.2026 · URGENCE : la Schicht du jour et les suivantes ne sont plus
      // coupées par les passées (logic.js, `schichtAuswahl`).
      return schichtAuswahl(out, today0());
    },
  });
  return { schichten: q.data || [], laedt: q.isLoading };
}

/** Vue LOHNBUCHHALTUNG (Wortlaut 25.07, 24) : les coupures proposées par le
 *  Kraftstoff, à confirmer ou à refuser. C'est le SEUL endroit d'où une dette
 *  carburant peut être soldée par la paie — le compte revient alors à zéro. */
export function useLohnabzuege({ monat = null, bearbeiter, rolle = null } = {}) {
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
      laedt: q.isLoading, fehler: q.isError ? (q.error || new Error("Lesefehler")) : null,   // M3 08.12 (audit Lohn n°13) : une lecture tombée n'est pas « aucune retenue »
      liste,
      offen: liste.filter((l) => l.status === "vorgeschlagen"),
      bestaetigen: async (args) => {
        // P053-4 : un refus (« bereits bearbeitet ») relit aussi la liste — sinon l'onglet périmé garde ses boutons.
        try { return await kraftstoffRepository.lohnabzugBestaetigen({ bearbeiter, ...args }); } finally { refresh(); }
      },
      ablehnen: async (args) => {
        // P053-4 : un refus (« bereits bearbeitet ») relit aussi la liste — sinon l'onglet périmé garde ses boutons.
        try { return await kraftstoffRepository.lohnabzugAblehnen({ bearbeiter, ...args }); } finally { refresh(); }
      },
      // 04.09.2026 — LA PORTE DE RETOUR DE L'ARGENT RETENU (rang 1 de l'audit).
      // Le bouton vit dans l'écran de la Lohnbuchhaltung (module `lohn`) ; la
      // porte, le droit, le motif, le verrou du mois et la contre-écriture
      // vivent ici, prêts à être appelés en une ligne.
      bestaetigt: liste.filter((l) => l.status === "bestaetigt"),
      stornieren: async (args) => {
        // P053-4 : un refus (« bereits bearbeitet ») relit aussi la liste — sinon l'onglet périmé garde ses boutons.
        try { return await kraftstoffRepository.lohnabzugStornieren({ bearbeiter, rolle, ...args }); } finally { refresh(); }
      },
      refresh,
    };
  }, [q.data, q.isLoading, q.isError, q.error, bearbeiter, rolle]);
}

// ============================================================
//  HOTFIX-FLOTTE K-PROGNOSE (11.11.2026) — la Wochenprognose et le livre
//  de la semaine. Les liens de carte des Treffpunkte se résolvent ICI
//  (kartenlink → point → adresse), les distances hors matrice aussi
//  (geo.distanceKm) ; la logique pure ne voit que des résultats. En démo,
//  AUCUN appel externe (V-13) : les liens restent non résolus, le repli
//  « basis / geschätzt » le dit. Un échec réseau ne bloque rien.
// ============================================================
export const WOCHEN_BUCH_QK = ["kraftstoff", "wochenBuch"];
const KEIN_LINK = Object.freeze({});

export function useWochenBuch({ enabled = true } = {}) {
  return useQuery({ queryKey: WOCHEN_BUCH_QK, queryFn: () => kraftstoffRepository.wochenBuch(), enabled: !!enabled });
}

/** Chaque (semaine, bloc, jour) qui porte un trajet : son lieu par LA fonction
 *  centrale `baustellenOrt` (src/lib/baustellenOrt.js). En démo, aucun chemin
 *  réseau n'est passé : un Treffpunkt en texte se lit, un lien reste
 *  « ohne_wege » et le repli (base, puis geschätzt) le dit. */
async function orteAufloesen(ziele) {
  const out = {};
  if (!ziele.length) return out;
  const { baustellenOrt } = await import("../../lib/baustellenOrt.js");
  let deps = {};
  if (!DEMO) {
    const [geo, kl] = await Promise.all([import("../../lib/geo.js"), import("../../lib/kartenlink.js")]);
    deps = { adresseAusPunkt: geo.adresseAusPunkt, kurzLinkPunkt: kl.kurzLinkPunkt };
  }
  for (const z of ziele) {
    try { out[z.schluessel] = await baustellenOrt(z.block, z.tag, deps); } catch { /* repli local */ }
  }
  return out;
}

async function distanzenErgaenzen(paare) {
  const out = {};
  if (DEMO || !paare.length) return out;
  const geo = await import("../../lib/geo.js"); try { await geo.distanzenVorladen(paare); } catch { /* le chemin d'avant */ }   // 15.11 lenteur : adresses et routes connues lues en deux lectures groupées, plus 3 par trajet à la file
  for (const [von, nach] of paare) {
    try { const km = await geo.distanceKm(von, nach); if (+km > 0) out[kmSchluessel(von, nach)] = +km; } catch { /* nicht berechnet */ }
  }
  return out;
}

function prognosenRechnen(b, zusatzKm) {
  const out = {};
  for (const week of b.liste) out[week.tag] = wochenPrognose({ week, mitarbeiter: b.mitarbeiter, unterkuenfte: b.unterkuenfte,
    matrix: b.matrix || {}, zusatzKm, fahrzeuge: b.fahrzeuge, preisEurL: b.preisEurL, wegToleranzProzent: b.wegToleranzProzent, orte: b.orte });
  return out;
}

/** Les prévisions de PLUSIEURS semaines du plan (Treffpunkt résolu) — une
 *  seule lecture des sources, une seule résolution des liens. Rend
 *  `{ prognosen: { [weekTag]: prognose } | null, laedt, regeln, fehler }`. */
export function useWochenPrognosen({ weeks = [], mitarbeiter = [], preisEurL = null, enabled = true } = {}) {
  const liste = useMemo(() => (weeks || []).filter(Boolean), [weeks]);
  const an = !!enabled && liste.length > 0;
  const fz = useFahrzeuge();
  const distQ = useQuery({ queryKey: DISTANZ_QK, queryFn: () => distanzRepository.lesen(), enabled: an });
  const ukQ = useQuery({ queryKey: UNTERKUNFT_QK, queryFn: () => unterkunftRepository.liste(), enabled: an });
  const regelnQ = useQuery({ queryKey: VERBRAUCH_REGELN_QK, queryFn: () => kraftstoffRepository.verbrauchRegeln(), enabled: !!enabled });
  const ziele = useMemo(() => liste.flatMap((w) => zuLoesendeOrte(w)), [liste]);
  const zielSig = useMemo(() => ziele.map((z) => z.sig).sort(), [ziele]);
  const linkQ = useQuery({ queryKey: ["kraftstoff", "baustellenOrte", zielSig], queryFn: () => orteAufloesen(ziele),
    enabled: an, staleTime: 6 * 3600 * 1000, retry: false });
  const ukFertig = ukQ.isSuccess || ukQ.isError;
  const basisBereit = an && distQ.isSuccess && regelnQ.isSuccess && fz.gelesen && ukFertig && (linkQ.isSuccess || linkQ.isError);
  const unterkuenfte = ukQ.isSuccess && Array.isArray(ukQ.data) ? ukQ.data : null;
  const orte = linkQ.data || null;
  const wegToleranzProzent = regelnQ.data ? wegToleranzWert(regelnQ.data) : 0;
  const basis = useMemo(() => ({ liste, mitarbeiter, unterkuenfte, matrix: distQ.data, fahrzeuge: fz.fahrzeuge, preisEurL, wegToleranzProzent, orte }),
  [liste, mitarbeiter, unterkuenfte, distQ.data, fz.fahrzeuge, preisEurL, wegToleranzProzent, orte]);
  const fehlendePaare = useMemo(() => {
    if (!basisBereit) return [];
    const s = new Map();
    for (const p of Object.values(prognosenRechnen(basis, KEIN_LINK)))
      for (const f of p.fahrten) if ((f.geschaetzt || f.km == null) && f.ort.quelle !== "geschätzt" && clean(f.von) && clean(f.nach)) s.set(kmSchluessel(f.von, f.nach), [f.von, f.nach]);
    return [...s.entries()].sort((x, y) => x[0].localeCompare(y[0])).map((e) => e[1]);
  }, [basisBereit, basis]);
  const kmQ = useQuery({ queryKey: ["kraftstoff", "prognoseKm", fehlendePaare], queryFn: () => distanzenErgaenzen(fehlendePaare),
    enabled: basisBereit && fehlendePaare.length > 0, staleTime: 6 * 3600 * 1000, retry: false });
  const kmFertig = !fehlendePaare.length || kmQ.isSuccess || kmQ.isError;
  const prognosen = useMemo(() => (basisBereit && kmFertig ? prognosenRechnen(basis, kmQ.data || KEIN_LINK) : null),
    [basisBereit, kmFertig, basis, kmQ.data]);
  return { prognosen, laedt: an && !prognosen, regeln: regelnQ.data || null,
    fehler: distQ.isError || regelnQ.isError || fz.fehler };
}

/** La prévision d'une semaine du plan, Treffpunkt résolu. */
export function useWochenPrognose({ week = null, mitarbeiter = [], preisEurL = null, enabled = true } = {}) {
  const weeks = useMemo(() => (week ? [week] : []), [week]);
  const r = useWochenPrognosen({ weeks, mitarbeiter, preisEurL, enabled });
  return { prognose: week && r.prognosen ? r.prognosen[week.tag] || null : null, laedt: r.laedt,
    regeln: r.regeln, fehler: r.fehler };
}

const aufrechnungAus = (d) => !!(d && d.aufrechnungFreigeschaltet);
/** KS-08 · K3-FIX-WAECHTER-SERVER (Audit 10-K3) : l'Aufrechnung du MA est-elle ouverte ?
 *  La MÊME requête que `useKraftstoff` (même clé, même porte) : aucune lecture de plus. */
export function useAufrechnungFreigeschaltet(me) {
  const maId = (me && me.id) || null;
  const q = useQuery({
    queryKey: ["kraftstoff", "uebersicht", maId || "?"],
    queryFn: () => kraftstoffRepository.uebersicht(maId),
    enabled: !!maId, select: aufrechnungAus,
  });
  return !!q.data;
}
