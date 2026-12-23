// ============================================================
//  FuhrparkWaechter — sentinelle invisible (modèle MaterialWaechter).
//  Wortlaut 23.07 : « les voitures dont la TÜV finit : 1er Meldung
//  2 mois avant, 2e 1 mois avant, 3e 1 semaine avant ».
//  Ids DÉTERMINISTES fz-tuev:<fzId>:<stufe> → sende() remplace au lieu
//  d'empiler (jamais de spam) ; cache de session pour ne pas réécrire.
//  Destinataires : Fuhrpark-Manager + Leitung (« on doit recevoir »).
// ============================================================
//  n°266 — et elle sait SORTIR : une TÜV renouvelée (ou un véhicule mis hors
//  service) retire ses propres relances. Voir `hinfaelligeMeldungIds`.
import { useEffect, useRef, useState } from "react"; import { nachAnzeige } from "../../../lib/motorReihe1223.js";
import { useFuhrpark as useFuhrparkRoh } from "../hooks.js"; import { fuhrparkWaechterAktiv, quelleNurMitRecht } from "../../../lib/waechterGate.js"; import { schreibRechteAktuell } from "../../../lib/roles.js"; import { useAkteurDrole } from "../../../lib/akteurDrole.js"; function useFuhrpark() { return quelleNurMitRecht(useFuhrparkRoh(), fuhrparkWaechterAktiv(useAkteurDrole(), schreibRechteAktuell())); }   // O1 fix:lesen_ohne_schreiben_1219 : sans le droit `fuhrpark`, la flotte est « nicht gelesen » pour la sentinelle — rien ne s'écrit (AUS : le même objet, la sentinelle d'hier)
import { fuhrparkGlockeEmpfaenger } from "../logic.js"; import { useVorratRuhe, useMitRuhe, ruheEmpfaenger } from "../../tagesbericht/vorratRuhe.js"; import { berlinDatum } from "../../../lib/dates.js";   // REV-FUHRPARK 9 : la cloche dit la date en allemand
import { notificationsRepository } from "../../notifications/repository.js"; import { lotOhne60, server60SchalterAn, TUEV_60_SERVER_SCHALTER } from "../server60.js"; import { reglerLot } from "../reglerSeuils.js"; import { tuevBezeichnung } from "../glockeLot2.js";   // M10 T4a (04.12) : le palier 60 au serveur sous sa clé (AUS : hier)   // M40-T6AB (04.12) lot T6a-bis : import { reglerLot } ajouté sur cette ligne (fichier zeilenneutral : 107 lignes, k3-fuhrpark-mittel-09)   // M9 int7 : + M12 lot 2 · D8 (prod) : « Fahrzeug » sans Kennzeichen sous fuhrpark:glocke_lot2_1205 (AUS : `${f.kennzeichen}`)
import { waechterTor, sollSignatur } from "../../notifications/waechterTor.js"; import { useFahrzeugBedarfGlocke } from "../bedarfGlocke.js"; import { tuevGlockeStufen, TUEV_STUFE_HEUTE } from "../tuevGlocke.js"; import { useBerlinTag } from "../tagesTakt.js"; import FuehrerscheinWaechter from "./FuehrerscheinWaechter.jsx"; import { useOhneUebergabeGlocke } from "../ohneUebergabeGlocke.js";   // n°1065f ③ : cloche « ohne Übergabe » (AUS fuhrpark:glocke_ohne_uebergabe_1124 : aucun appel)   // BA-05 F-03 : les paliers TÜV se recalculent à minuit (ligne collée : fichier zeilenneutral, k3-fuhrpark-mittel-09) · FZ-02 (09-K6)

const STUFE_TEXT = { 60: "in weniger als 2 Monaten", 30: "in weniger als 1 Monat", 7: "in weniger als 1 Woche" };

function FuhrparkWaechter({ data = null, mitarbeiter = null } = {}) {   /* eslint-disable-line react-refresh/only-export-components -- exporté en bas, par nachAnzeige */   // HOTFIX-FLOTTE F-BEDARF : le plan (props, App.jsx) nourrit la cloche du besoin véhicule
  const ruhe = useVorratRuhe(); const fp = useMitRuhe(useFuhrpark(), ruhe); const ruheRef = useRef(ruhe);   /* C4 (26.11, tagesbericht:vorrat_ruhe ; AUS : RUHE_LEER, mêmes objets) */
  const gesendet = useRef(new Set());
  // 26.10.2026 · PERF WP3 : un tour par soll NEUF, jamais deux en parallèle
  // (mesuré : `raeumeAuf` relisait `state:notifv2` à chaque relecture du parc).
  const [tor] = useState(() => waechterTor()); const tag = useBerlinTag();   // BA-05 F-03 (NON COUVERT n°5 de M2) : un TÜV qui expire à minuit sonne sans attendre une relecture

  useEffect(() => {
    // ============================================================
    //  BUGS-947 S136-8 — UNE FLOTTE VIDE RESTE UNE FLOTTE A RANGER. Le garde
    //  d entree sortait aussi sur `![]` : quand le DERNIER vehicule etait
    //  supprime, `raeumeAuf` ne tournait plus et les relances TÜV du disparu
    //  restaient dans les cloches (son `loeschen` ne les retire pas non plus).
    //  On ne sort donc que tant que la liste n est pas LUE.
    // ============================================================
    // R33 — UND « NICHT GELESEN » IST NICHT « LEER ». Der Hook liefert beim
    // Laden und nach einem Lesefehler `fahrzeuge: []` ; der Garde darunter
    // griff also nie, und `raeumeAuf` mit leerem Soll zog JEDE TÜV-Glocke
    // zurück (bei jedem Start, nach einem Lesefehler endgültig).
    if (!fp.geladen || fp.lesefehler) return;   // M3 audit (28.11.2026) : une lecture TOMBÉE rend le miroir comme un succès (`sGet` ne jette pas) — son soll retirait des cloches encore vraies (prod 27.11, TÜV au 30.11 ; sans résurrection, 1064)
    if (!fp.fahrzeuge) return;
    // On rassemble d'abord, on envoie ensuite EN UN LOT : avec vingt véhicules
    // à deux destinataires, la boucle relisait quarante fois la même liste.
    const lot = []; if (ruheRef.current !== ruhe) { ruheRef.current = ruhe; gesendet.current.clear(); }   // C4 : le repos change → tout se repose (une cloche rendue à la Leitung revient)
    const soll = []; // ce que la règle émettrait MAINTENANT — cache ignoré
    const neueKeys = []; const ids60 = new Set();   // M10 T4a : les cloches du palier 60 (le serveur les pose quand il mène)
    const sig = []; // ce que la règle dirait, cache compris : la signature du tour
    for (const f of fp.fahrzeuge) {
      if (f.status === "stillgelegt") continue;
      for (const { stufe, tage, abgelaufen } of tuevGlockeStufen(f)) {   /* audit A2 (30.11) : le jour J = palier 0, id et texte propres (un retrait à tort ne l'efface plus) */   // Audit 09-M1 (30.10.2026) : nur die TIEFSTE erreichte Stufe steht im Soll — die höheren räumt `raeumeAuf` ab (vorher bis 6 Glocken je Fahrzeug)
        // ============================================================
        //  BUGS-947 S137-2 / S137-1 — LA CLE DISAIT MOINS QUE LA CLOCHE.
        //
        //  S137-2 : une TÜV PERIMEE rend `stufe` 7 (le dernier etage,
        //  logic.js#tuevMeldungStufen) — exactement la cle de l etage « moins
        //  d une semaine » deja posee dans le cache. La version « TÜV ist
        //  ABGELAUFEN », celle qui est critique, ne partait donc JAMAIS dans
        //  une session qui avait deja vu passer l etage 7.
        //
        //  S137-1 : et la cle ne portait pas la DATE. Une TÜV repoussee puis
        //  echue a nouveau dans la meme session — ou corrigee a une date plus
        //  proche — ne donnait aucune cloche neuve.
        //
        //  La cle porte donc ce que la cloche dit : le vehicule, sa date, et
        //  l etat (etage franchi, ou perime).
        // ============================================================
        const key = `fz-tuev:${f.id}:${f.tuevBis || "-"}:${abgelaufen ? "abgelaufen" : stufe}`;
        const empfaenger = ruheEmpfaenger(fuhrparkGlockeEmpfaenger(f, fp.protokolle, { abgelaufen }), ruhe, { stufe, abgelaufen });   /* C4 : la Leitung se tait au palier de 30 jours seulement (k97p R3), quand la fonction a un titulaire ; le Fuhrpark et le Fahrer jamais */   /* FP.2 (QCM 30.10) : der Mann per Protokoll auf jeder Sprosse — und ohne Protokoll der Mann aus dem Spiegel, sobald der TÜV abgelaufen ist (Audit 09-M2, Auflage (b) K3-PRÜFER-W) */
        for (const an of empfaenger) soll.push(`${key}:${an}`); if (!abgelaufen && stufe === 60) for (const an of empfaenger) ids60.add(`${key}:${an}`);   // M10 T4a : restent au soll (jamais retirées à tort)
        sig.push(`${key}|${f.kennzeichen || ""}|${f.name || ""}`);
        if (gesendet.current.has(key)) continue;
        neueKeys.push(key);
        const text = tage < 0
          ? `${tuevBezeichnung(f)}${f.name ? " · " + f.name : ""} — TÜV ist ABGELAUFEN (${berlinDatum(f.tuevBis)}).`
          : `${tuevBezeichnung(f)}${f.name ? " · " + f.name : ""} — TÜV läuft ${stufe === TUEV_STUFE_HEUTE ? "HEUTE" : STUFE_TEXT[stufe]} ab (${berlinDatum(f.tuevBis)}).`;
        for (const an of empfaenger) {
          lot.push({
            id: `${key}:${an}`, an, typ: "fz_tuev",
            // Q59 — 02.09.2026, agents : le titre et la priorité se choisissaient
            // sur le seul `stufe`, alors que le TEXTE, lui, lisait déjà `tage < 0`.
            // La même cloche annonçait donc « TÜV-Termin planen » en priorité
            // NORMALE sur un corps qui dit « TÜV ist ABGELAUFEN ». Un message qui
            // ment sur son propre contenu ne réveille personne : titre, priorité
            // et texte lisent maintenant la MÊME chose (`abgelaufen`/`tage`).
            prioritaet: abgelaufen || stufe <= 7 ? "kritisch" : stufe <= 30 ? "hoch" : "normal",
            titel: abgelaufen ? "TÜV ist ABGELAUFEN" : stufe === TUEV_STUFE_HEUTE ? "TÜV läuft HEUTE ab" : stufe <= 7 ? "TÜV läuft JETZT ab" : "TÜV-Termin planen",
            text, ziel: an.startsWith("ma:") ? { tab: "profil" } : { view: "fzwartung" },   // 09-M2 : der Fahrer landet auf « MEIN FAHRZEUG »
          });
        }
      }
    }
    // n°266 — SORTIE (§11.1) : une TÜV repoussée, un véhicule `stillgelegt`,
    // et l'étage franchi ne concerne plus personne. La source est chargée (le
    // garde ci-dessus), donc une famille absente du soll est vraiment réglée.
    tor.lauf(sollSignatur(sig, soll), async () => {
      { const r = reglerLot(lot); if (r !== lot) lot.splice(0, lot.length, ...r); } if (ids60.size && server60SchalterAn(TUEV_60_SERVER_SCHALTER)) { const senden = await lotOhne60(lot, ids60, TUEV_60_SERVER_SCHALTER); if (senden.length) await notificationsRepository.sendeAlle(senden); } else if (lot.length) await notificationsRepository.sendeAlle(lot);   // M10 T4a : clé AUS → la ligne d'hier, aucune lecture de plus   // M40-T6AB lot T6a-bis : en tête de ligne, reglerLot = priorité réglée et texte du palier 1 (décision 62), recopiés dans le MÊME tableau ; clé AUS → rien ne bouge
      // BUGS-947 S137-3 — LE CACHE NE RETIENT QUE CE QUI EST PARTI. Les cles
      // etaient posees dans `gesendet` AVANT l envoi, et le `catch` ne faisait
      // qu avertir la console : un envoi echoue n etait donc plus jamais
      // retente de la session — la cloche la plus critique de ce module se
      // perdait sur un reseau d une seconde. Elles n entrent qu apres le
      // succes ; une prochaine passe de l effet reessaiera.
      for (const k of neueKeys) gesendet.current.add(k);
      await notificationsRepository.raeumeAuf({ praefix: "fz-tuev:", typen: ["fz_tuev"], sollIds: soll });
    }).catch((e) => console.warn("[fuhrpark] tuev notification", e));
  }, [fp.fahrzeuge, fp.protokolle, fp.geladen, tag]);   // FP.2 : die Protokolle entscheiden mit, wer die Glocke bekommt

  useFahrzeugBedarfGlocke({ fp, data, mitarbeiter: mitarbeiter || (data && data.stammdaten && data.stammdaten.mitarbeiter) || [] }); useOhneUebergabeGlocke({ fp, data, tag }); return <FuehrerscheinWaechter fp={fp} />;   // FZ-02 (09-K6) : le permis sonne comme le TÜV (AUS : rend null, aucune cloche)
} export default nachAnzeige(FuhrparkWaechter, "FuhrparkWaechter");   // Z5 23.12 · perf:start_motoren_1223 (AUS : comme hier)
