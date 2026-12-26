// ============================================================
//  LE VEILLEUR DE L'UNTERKUNFT — Wortlaut 322, troisième temps.
//
//  PROPRIETAIRE : « le prüfung se fait automatiquement et selectionne les
//  canditats.. ensuite un examen se fait humainement..en hintergrund ».
//
//  C'est ce composant qui fait tourner la Prüfung sans que personne ouvre un
//  écran. Il ne rend RIEN (`return null`) : il monte avec la coque, il lit, il
//  juge par la couche pure, et il franchit les portes du dépôt.
//
//  LA FORME EST CELLE DE LA MAISON, pas une invention : `KraftstoffWaechter`,
//  `MaterialWaechter`, `AbwesenheitWaechter` et `FuhrparkWaechter` font déjà
//  exactement cela. Un cinquième veilleur écrit autrement serait un second
//  patron à maintenir.
//
//  CE QU'IL NE FAIT JAMAIS : réserver, créer un logement, enregistrer une
//  décision. La Prüfung et la recommandation sont automatiques ; l'acte qui
//  engage l'argent reste un clic d'homme (tranché par la fenêtre intégratrice,
//  clause 317 ; le concept du 30.09 §6 l'écrit depuis sa naissance).
//
//  ━━ LE PIÈGE QUI M'A ARRÊTÉ, ET QUI VAUT POUR QUI TOUCHERA CE FICHIER ━━
//
//  L'ÉCRAN FILTRE LES CANDIDATS RETIRÉS (`.filter((k) => !k.entfernt)`), et
//  c'est juste pour l'écran : on ne montre pas ce qui a été écarté. Mais le
//  veilleur a besoin de la liste ENTIÈRE, retirés compris, parce que c'est
//  précisément un candidat `entfernt` qui doit NE PAS revenir demain. Lui
//  passer la liste filtrée réinscrirait chaque nuit tout ce qu'un homme a
//  écarté la veille : le pire comportement possible, et il aurait l'air de
//  marcher. La liste passée ici s'appelle donc `kandidatenAlle`, et un cas de
//  banc montre ce que la liste filtrée produirait.
//
//  ━━ ET IL NE TOURNE PAS EN ROND ━━
//
//  Écrire invalide les lectures, donc l'effet repasse. Trois gardes, dans cet
//  ordre : la SIGNATURE du monde (rien n'a changé, on sort), le cache de
//  SESSION (ce que cet onglet a déjà tenté ne se retente pas), et le refus de
//  doublon de la PORTE (le dernier mot, même entre deux onglets).
// ============================================================
import { useEffect, useRef, useState } from "react"; import { nachAnzeige } from "../../../lib/motorReihe1223.js"; import { offeneSignatur } from "../schirmRegeln.js";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { tt } from "../../../i18n.js";
import {
  unterkunftRepository, unterkunftZuordnungRepository,
  unterkunftEntscheidungRepository, unterkunftEntscheidungRegelnRepository,
  unterkunftVertragRepository, unterkunftRegelnRepository,
  UNTERKUNFT_QK,
} from "../repository.js";
import { UK_ENTSCHEIDUNG_ROH_QK, ukEntscheidungenAus, ukKandidatenAus } from "../entscheidungRoh.js";   // UK-08
import { kraftstoffRepository } from "../../kraftstoff/repository.js";
import { fahrgemeinschaftenRepository, fgVorschlagRepository, FAHRGN_KEY, FAHRG_VORSCHLAG_KEY } from "../../fahrgemeinschaft/repository.js"; import { leseFehlerFuer } from "../../../lib/leseFehler.js";   // N4 (13.12) : sGet ne jette pas — une lecture tombée se lit au Lesefehler-Stand
import { distanzRepository, DISTANZ_QK } from "../../einsatzsteuerung/repository.js";
import { notificationsRepository } from "../../notifications/repository.js";
import { waechterTor, sollSignatur } from "../../notifications/waechterTor.js";
//  30.10.2026 · QCM Q-143 (W1K.2) : die drei Glocken dieses Wächters sind
//  genau die, die der Befund 08-B2/B9 beim Namen nennt. Geht eine Familie
//  an den Server, schweigt sie hier — eine Familie hat einen Besitzer.
import { waechterUhrLesen, serverFuehrt, WAECHTER_FAMILIEN } from "../../notifications/waechterUhr.js";
import { pruefungLauf, fgGelesen, kandidatSchluessel, PRUEFUNG_AKTEUR,
  laufFassen, UNTERKUNFT_LAUF_QK } from "../pruefung.js";
import { regelMitKraftstoff } from "../entscheidung.js"; import { freigabeGlocken, UK_FREIGABE_PRAEFIX, UK_FREIGABE_TYP } from "../planFreigabe.js"; import { planKreisAn, bedarfGlockenKreis, bedarfFolgeDossiers } from "../planKreis.js"; import { unterkunftElMarkeRepository, UK_EL_MARKE_QK } from "../elMarke.js"; import { bedarfMelden } from "../planBedarf.js";   // 08.12 · clé unterkunft:plan_kreis_1208 (AUS) : D1 · D2 · D3
import { bedarfGlocken, leerstandGlocken, planEintraegeAb, UK_BEDARF_PRAEFIX, UK_BEDARF_TYP,
  UK_LEERSTAND_PRAEFIX, UK_LEERSTAND_TYP } from "../glocken.js";
import { REGELN_STANDARD } from "../logic.js"; import { useNurGelesen } from "../ungelesen.js";   // S2 24.12 : nicht gelesen ist nicht leer
import { baustellenAdresse } from "../../../lib/baustellen-adresse.js"; import { schalterAn } from "../../../lib/schalterKarte.js";
import { heuteIso } from "../../../lib/dates.js"; import { useQuellenGelesen } from "../../../lib/quellenGelesen1223.js";
import { useVerbrauchEinstellungen } from "../../fuhrpark/hooks.js";
import { torWache } from "../../../lib/torwache.js"; import { sinnAbgleichen, unterkunftKonstate, leerstandKonstate } from "../../zwillingZustand/assistenten.js";   // Z1 fix 4 (zeilenneutral)

/** Le préfixe des cloches de ce veilleur : il émet ET il retire, et il ne
 *  touche qu'à ses propres avis (§11.1 de la maison). */
export const UK_PRUEFUNG_PRAEFIX = "uk-pruefung:"; const PRUEFUNG_RUHE_MS = 800, BEDARF_RUHE_MS = 4000;   // länger als das Nachlesen der Woche (zielPlan1224/uebernehmenTuer.js, 1,8 s)

function UnterkunftWaechter({ aktiv = true, weeks: weeksRoh = null, mitarbeiter: mitarbeiterRoh = null,   // eslint-disable-line react-refresh/only-export-components -- exporté en bas, par nachAnzeige
  baustellenAdr = null, kraftstoffWerte = null }) { const gelesen = useQuellenGelesen({ weeks: weeksRoh || [], mitarbeiter: mitarbeiterRoh }), weeks = gelesen.plan ? weeksRoh : null, mitarbeiter = gelesen.stamm ? mitarbeiterRoh : null;   // A4 23.12 : non lu = `null`, jamais une liste vide (le tour le sait déjà : « nicht gelesen »)
  // LES HUIT LECTURES, ÉCRITES EN CLAIR. Mon premier jet les posait par une
  // petite fonction auxiliaire : le linter l'a refusé, et il avait raison —
  // un hook ne s'appelle pas depuis une fonction qui n'est ni un composant ni
  // un hook, sinon l'ordre des hooks peut changer d'un rendu à l'autre.
  //
  // LES CLÉS SONT CELLES DU MODULE, à la lettre : React Query ne refait donc
  // aucune requête quand l'écran est ouvert en même temps, et le veilleur ne
  // fabrique pas une seconde lecture du même magasin.
  const qU = useNurGelesen(useQuery({ queryKey: UNTERKUNFT_QK,
    queryFn: () => unterkunftRepository.liste(), enabled: !!aktiv }), "haus");
  const qZ = useNurGelesen(useQuery({ queryKey: ["unterkunft", "zuordnungen"],
    queryFn: () => unterkunftZuordnungRepository.liste(), enabled: !!aktiv }), "zuordnung");
  const qK = useNurGelesen(useQuery({ queryKey: UK_ENTSCHEIDUNG_ROH_QK, select: ukKandidatenAus, enabled: !!aktiv,   // UK-08 : la même lecture que l'écran
    queryFn: () => unterkunftEntscheidungRepository.beides() }), "entscheidung");
  const qR = useNurGelesen(useQuery({ queryKey: ["unterkunft", "entscheidung-regeln"],
    queryFn: () => unterkunftEntscheidungRegelnRepository.lesen(), enabled: !!aktiv }), "entscheidungRegeln");
  const qLt = useNurGelesen(useQuery({ queryKey: ["kraftstoff", "leitstand"],
    queryFn: () => kraftstoffRepository.leitstand(), enabled: !!aktiv }), "kraftstoff");
  const qFg = useQuery({ queryKey: ["fahrgemeinschaft", "bestaetigt"],
    queryFn: () => fahrgemeinschaftenRepository.liste(), enabled: !!aktiv });
  const qFgV = useQuery({ queryKey: ["fahrgemeinschaft", "vorschlaege"],
    queryFn: () => fgVorschlagRepository.liste(), enabled: !!aktiv });
  const qD = useNurGelesen(useQuery({ queryKey: DISTANZ_QK,
    queryFn: () => distanzRepository.lesen(), enabled: !!aktiv }), "distanz");
  const verbrauch = useVerbrauchEinstellungen({ enabled: !!aktiv });   // W1-k : éteint, il ne lit rien
  // Lot G du 455 : les deux avis du concept §16 (besoin ouvert, Leerstand) lisent
  // les contrats et les réglages du module, sous les MÊMES clés que l'écran.
  const qVt = useNurGelesen(useQuery({ queryKey: ["unterkunft", "vertraege"],
    queryFn: () => unterkunftVertragRepository.liste(), enabled: !!aktiv }), "vertrag");
  const qRg = useNurGelesen(useQuery({ queryKey: ["unterkunft", "regeln"],
    queryFn: () => unterkunftRegelnRepository.lesen(), enabled: !!aktiv }), "regeln");

  const qc = useQueryClient();
  const getan = useRef(new Set());
  const zuletzt = useRef("");
  // 26.10.2026 · PERF WP3 : chaque famille de cloches part sur un soll NEUF,
  // un tour à la fois. Mesuré au repos : `sendeAlle` + `raeumeAuf` repartaient
  // à chaque nouvelle référence du plan ou d'une requête, à l'identique.
  const [tore] = useState(() => ({ pruefung: waechterTor(), leerstand: waechterTor(),
    bedarf: waechterTor(), freigabe: waechterTor() }));

  useEffect(() => {
    if (!aktiv) return undefined;
    const warte = setTimeout(() => {   // Z2 26.12 : beim Öffnen kommen acht Lesungen kurz nacheinander, und jede ließ die ganze Prüfung neu rechnen (bis 1 s Stillstand der Seite). Sie rechnet einmal, wenn es ruhig ist
    // `null` TANT QUE LA LECTURE N'A PAS ABOUTI, jamais `[]` : une liste vide
    // inventée ferait dire au tour « personne n'a besoin de rien », et
    // `praemissenLesen` ne pourrait plus distinguer les deux.
    const unterkuenfte = qU.isSuccess && Array.isArray(qU.data) ? qU.data : null;
    const zuordnungen = qZ.isSuccess && Array.isArray(qZ.data) ? qZ.data : null;
    // LA LISTE ENTIÈRE, retirés compris (voir l'en-tête : un candidat écarté
    // doit ne pas revenir, et seule la liste complète le dit).
    const kandidatenAlle = qK.isSuccess && Array.isArray(qK.data) ? qK.data : null;
    const tankAnfragen = qLt.isSuccess && qLt.data && Array.isArray(qLt.data.anfragen)
      ? qLt.data.anfragen : null;
    const regeln = qR.isSuccess ? regelMitKraftstoff(qR.data, kraftstoffWerte || verbrauch) : null;
    const distanzMatrix = qD.isSuccess ? qD.data : null;

    const lauf = pruefungLauf({
      weeks, mitarbeiter, baustellenAdr, unterkuenfte, zuordnungen,
      kandidaten: kandidatenAlle || [], tankAnfragen, distanzMatrix, regeln,
      // N4 (13.12, app-B MOYEN) : `null` tant que la lecture n'a pas réussi — avant, `[]` faisait calculer
      // « pas de covoiturage » (fgRolle), puis le tour inscrivait/retirait des candidats et des cloches.
      fahrgemeinschaften: qFg.isSuccess && Array.isArray(qFg.data) && !leseFehlerFuer(FAHRGN_KEY) ? qFg.data : null,
      fgVorschlaege: qFgV.isSuccess && Array.isArray(qFgV.data) && !leseFehlerFuer(FAHRG_VORSCHLAG_KEY) ? qFgV.data : null,
    });

    // LE TOUR SE DIT, MEME QUAND IL NE FAIT RIEN — et surtout quand il ne
    // fait rien. Trouve a l ecran le 01.10 a 23 h 30 : sans cela, « aucun
    // candidat inscrit » ne se distingue pas de « le veilleur n a pas
    // tourne », et le compte rendu que j avais bati mourait dans cette
    // fonction. La porte ecrase l etat courant et n ecrit PAS au Verlauf : le
    // registre des actes humains ne doit pas etre noye par le battement d une
    // machine. 02.10 : il ne va plus dans un MAGASIN non plus — trois gardes
    // de la maison l ont refuse, et elles avaient raison (voir la note de
    // repository.js). Il vit dans le cache de session, aussi longtemps que le
    // fait qu il rapporte.
    qc.setQueryData(UNTERKUNFT_LAUF_QK, laufFassen(lauf));
    // UN TOUR QUI N A RIEN LU NE FAIT RIEN, et c est la couche pure qui le dit.
    if (!lauf.praemissen.tragfaehig || kandidatenAlle === null) return;
    // N4 (13.12) : Fahrgemeinschaften ou Vorschläge non lus → RIEN : ni inscription, ni retrait, ni cloche, ni balayage.
    if (!fgGelesen(lauf.praemissen)) return;

    // LA SIGNATURE DU MONDE : sans elle, chaque écriture relance l'effet, qui
    // réécrit, qui relance. Elle porte ce que le tour a DÉCIDÉ, pas l'heure —
    // une signature qui contient l'heure change à chaque tour et ne garde rien.
    const signatur = [
      lauf.anlegen.map((a) => kandidatSchluessel(a)).sort().join(";"),
      lauf.entfernen.map((e) => e.id).sort().join(";"),
      lauf.bericht.map((b) => `${b.grund}:${b.anzahl}`).join(";"), offeneSignatur(kandidatenAlle, kandidatSchluessel),   // MOD-1111 : et ce qui SONNE — un candidat écarté à la main relance le balayage de sa cloche
    ].join("#");
    if (signatur === zuletzt.current) return;
    zuletzt.current = signatur;

    // R3.4 (28.10.2026, Wächter ohne Vorlauf) : un profil SANS `unterkunft` (teamleiter, lohn …)
    // ne tente ni inscription ni retrait — la porte refusait, et son refus écrivait une ligne
    // `zugriff_verweigert` à chaque ouverture. Question SILENCIEUSE (`still`), sans trace.
    const ohneRecht = !!torWache("unterkunft").still("kandidatHinzufuegen");
    (async () => {
      // ① LES INSCRIPTIONS. La porte refuse un doublon en levant : c'est son
      // droit, et ce refus n'est pas une panne. On le laisse passer en
      // silence, parce que l'autre onglet (ou le tour précédent) a raison.
      for (const k of (ohneRecht ? [] : lauf.anlegen)) {
        const s = kandidatSchluessel(k);
        if (getan.current.has(s)) continue;
        getan.current.add(s);
        try { await unterkunftEntscheidungRepository.kandidatHinzufuegen(k, PRUEFUNG_AKTEUR); }
        catch { /* déjà inscrit, ou refusé par la porte : elle a le dernier mot */ }
      }
      // ② LES RETRAITS, et seulement les siens (la couche pure l'a déjà filtré).
      for (const e of (ohneRecht ? [] : lauf.entfernen)) {
        const s = `weg:${e.id}`;
        if (getan.current.has(s)) continue;
        getan.current.add(s);
        try {
          await unterkunftEntscheidungRepository.kandidatEntfernen({
            id: e.id, grund: e.grund, akteur: PRUEFUNG_AKTEUR });
        } catch { /* déjà retiré */ }
      }
      // ③ LA CLOCHE : un avis par cas sélectionné, en UN lot, avec un id
      // déterministe (le même cas ne sonne pas deux fois). Elle s'adresse au
      // métier qui examine, jamais à une personne.
      const offen = (kandidatenAlle || []).filter((k) => k && !k.entfernt
        && String(k.quelle || "") === "automatisch");
      const lot = offen.map((k) => ({
        id: `${UK_PRUEFUNG_PRAEFIX}${kandidatSchluessel(k)}`,
        an: "dispo:unterkunft", typ: "unterkunft_pruefung_kandidat",
        // « mittel » n est pas un niveau de la maison (prioKlasse) : il
        // tombait dans « info » sans que personne le dise. Le mot est
        // maintenant celui qui s affiche vraiment.
        prioritaet: "info",
        titel: tt("Unterkunft prüfen"),
        text: `${k.mitarbeiterName} · ${k.baustelle}${k.grund ? ` — ${k.grund}` : ""}`,
        ziel: { view: "unterkunft" },   // AUD E6 ⑥ (05.11.2026) : une cloche de la Disposition s'ouvre par `view` (App.jsx oeffneZiel) — l'ancien `tab` « dispo » était la forme du Mitarbeiter, le clic n'ouvrait rien ; le Bereich s'ouvre sur « Entscheidung », où sont les candidats (migration 20261105040500 aligne les lignes vivantes)
      }));
      await tore.pruefung.lauf(sollSignatur(lot), async () => {
        if (lot.length) await notificationsRepository.sendeAlle(lot);
        // ET LA SORTIE, dans le même tour (§11.1) : ce que la règle émettrait
        // MAINTENANT est la seule liste légitime. Un candidat examiné, écarté ou
        // disparu du plan emporte sa cloche ; sans cela elle affirmerait un fait
        // qui n'est plus vrai.
        await notificationsRepository.raeumeAuf({ praefix: UK_PRUEFUNG_PRAEFIX,
          typen: ["unterkunft_pruefung_kandidat"], sollIds: lot.map((n) => n.id) });
      });
    })().catch((e) => console.warn("[unterkunft] Prüfung im Hintergrund", e));
    }, PRUEFUNG_RUHE_MS); return () => clearTimeout(warte);
  }, [qc, aktiv, weeks, mitarbeiter, baustellenAdr, kraftstoffWerte, verbrauch,
    qU.isSuccess, qU.data, qZ.isSuccess, qZ.data, qK.isSuccess, qK.data,
    qR.isSuccess, qR.data, qLt.isSuccess, qLt.data, qD.isSuccess, qD.data,
    qFg.isSuccess, qFg.data, qFgV.isSuccess, qFgV.data]);

  // ============================================================
  //  LOT G DU 455 . LE BESOIN OUVERT ET LE LEERSTAND SONNENT, ET S'EN VONT.
  //
  //  Chaque famille se balaie sous SON préfixe et ne touche qu'à ses propres
  //  avis. Un soll bâti sur une source non lue ne se distingue pas d'un fait
  //  réglé : on n'émet ni ne retire RIEN tant que les sources de la famille ne
  //  sont pas lues. L'émission est idempotente (id déterministe, réémission à
  //  l'identique sans écriture) : l'effet peut repasser sans bruit.
  // ============================================================
  useEffect(() => {
    if (!aktiv) return;
    const unterkuenfte = qU.isSuccess && Array.isArray(qU.data) ? qU.data : null;
    const zuordnungen = qZ.isSuccess && Array.isArray(qZ.data) ? qZ.data : null;
    const vertraege = qVt.isSuccess && Array.isArray(qVt.data) ? qVt.data : null;
    const regeln = qRg.isSuccess ? (qRg.data || REGELN_STANDARD) : null;   // MOD-1111 : pas de tour avant la lecture des règles — sinon le standard RETIRE des cloches que les vraies règles renvoient une seconde après
    let still = true; const heute = heuteIso();
    (async () => {
      const uhr = await waechterUhrLesen();
      if (regeln && unterkuenfte && zuordnungen && vertraege
        && !serverFuehrt(uhr, WAECHTER_FAMILIEN.UK_LEERSTAND)) {
        const l = leerstandGlocken({ unterkuenfte, zuordnungen, vertraege, heute,
          warnAuslastung: regeln.warnAuslastung, tt }); sinnAbgleichen("unterkunft_leerstand", (f) => leerstandKonstate(f, heute), l.funde);   // Z1-HF4 l. 189 (zwilling:objekt_unterkunft_1213, AUS : rien ne part)
        await tore.leerstand.lauf(sollSignatur(l.lot, l.sollIds), async () => {
          if (l.lot.length) await notificationsRepository.sendeAlle(l.lot);
          await notificationsRepository.raeumeAuf({ praefix: UK_LEERSTAND_PRAEFIX,
            typen: [UK_LEERSTAND_TYP], sollIds: l.sollIds });
        });
      }
      if (regeln && unterkuenfte && zuordnungen && Array.isArray(weeks) && Array.isArray(mitarbeiter)
        && !serverFuehrt(uhr, WAECHTER_FAMILIEN.UK_BEDARF)) {
        //  24.12.2026 (zwilling:ziel_drei_plaene_1224) : « Rückgängig » d'un plan rend les lits, puis le Kasten ; la page apprend les lits tout de suite, la semaine deux secondes après.
        //  Sans ce repos, le bureau recevait « 3 ohne Unterkunft » pour un chantier déjà parti. Une source qui bouge pendant le repos : c'est le tour suivant qui parle.
        if (schalterAn("zwilling:ziel_drei_plaene_1224")) { await new Promise((f) => setTimeout(f, BEDARF_RUHE_MS)); if (!still) return; }
        const b = planKreisAn() ? bedarfGlockenKreis({ weeks, mitarbeiter, buch: baustellenAdr || {}, zuordnungen, unterkuenfte, regeln, heute, tt })   // 08.12 · D2 + D3 sous la clé (planKreis.js)
          : bedarfGlocken({ planEintraege: planEintraegeAb(weeks, mitarbeiter, heute),
          baustellenAdr: (n) => baustellenAdresse(baustellenAdr, n), zuordnungen, unterkuenfte,
          regeln, heute, tt }); sinnAbgleichen("unterkunft_bedarf", unterkunftKonstate, b.befunde);   // Z1 fix 4 (zwilling:alle_sinne_1213, AUS : rien ne part)
        await tore.bedarf.lauf(sollSignatur(b.lot, b.sollIds), async () => {
          if (b.lot.length) await notificationsRepository.sendeAlle(b.lot);
          await notificationsRepository.raeumeAuf({ praefix: UK_BEDARF_PRAEFIX,
            typen: [UK_BEDARF_TYP], sollIds: b.sollIds });
        });
      }
    })().catch((e) => console.warn("[unterkunft] Bedarf und Leerstand", e));
    return () => { still = false; };
  }, [aktiv, weeks, mitarbeiter, baustellenAdr, qU.isSuccess, qU.data, qZ.isSuccess, qZ.data,
    qVt.isSuccess, qVt.data, qRg.isSuccess, qRg.data]);

  // ============================================================
  //  23.10.2026 · TRAIN 5 · A15 ② — « UNTERKUNFT FREIGEGEBEN » CHEZ LE MA.
  //
  //  Proprietaire, 22.10 a 21 h 00 : « la personne concerner voit sur ces info q
  //  un unterkunft a ete freigegeben ». L'avis etait calcule puis jete
  //  (relecture lot B, 9566e33a9 : 0 veilleur l'emettait). Il part d'ici, au
  //  SEUL salarie concerne (`ma:<id>`), et s'en va quand la decision est
  //  reprise — sous SON prefixe, sans toucher a aucun autre avis.
  //
  //  LA CLE EST CELLE DE L'ECRAN (UnterkunftBereich) : aucune seconde lecture
  //  du meme magasin. Et RIEN tant qu'elle n'a pas abouti : une liste vide
  //  inventee se lirait « tout est regle » et balaierait les avis de tous.
  // ============================================================
  const qEnt = useNurGelesen(useQuery({ queryKey: UK_ENTSCHEIDUNG_ROH_QK, select: ukEntscheidungenAus, enabled: !!aktiv,   // UK-08 : même clé, même lecture
    queryFn: () => unterkunftEntscheidungRepository.beides() }), "entscheidung");
  useEffect(() => {
    if (!aktiv) return;
    if (!qEnt.isSuccess || !Array.isArray(qEnt.data) || !gelesen.stamm) return;
    const f = freigabeGlocken({ entscheidungen: qEnt.data,
      mitarbeiter: Array.isArray(mitarbeiter) ? mitarbeiter : [], tt });
    if (f.ohneKonto.length)
      console.warn("[unterkunft] freigegeben ohne Mitarbeiter-ID — kein Empfänger:", f.ohneKonto);
    (async () => {
      if (serverFuehrt(await waechterUhrLesen(), WAECHTER_FAMILIEN.UK_FREIGABE)) return;
      await tore.freigabe.lauf(sollSignatur(f.lot, f.sollIds), async () => {
        if (f.lot.length) await notificationsRepository.sendeAlle(f.lot);
        await notificationsRepository.raeumeAuf({ praefix: UK_FREIGABE_PRAEFIX,
          typen: [UK_FREIGABE_TYP], sollIds: f.sollIds });
      });
    })().catch((e) => console.warn("[unterkunft] Unterkunft freigegeben", e));
  }, [aktiv, mitarbeiter, gelesen.stamm, qEnt.isSuccess, qEnt.data]);

  // ============================================================
  //  08.12.2026 · M3 · D1 — LES SÉJOURS PLANIFIÉS APRÈS LA CASE COCHÉE.
  //  Clé `unterkunft:plan_kreis_1208` (AUS : la lecture n'est pas même
  //  lancée, rien ne part). La case de l'Einsatzleiter vaut pour le couple
  //  (personne, chantier) ; le dossier, lui, ne couvrait que la semaine du
  //  clic. Les jours planifiés qu'aucune décision — reprises comprises — ne
  //  couvre partent au manager par la porte existante (`bedarfMelden`), un
  //  par un ; un refus (droit, mois clos, doublon) est dit en console et le
  //  même dossier n'est pas retenté dans cette session.
  // ============================================================
  const kreis = planKreisAn();
  const qEm = useNurGelesen(useQuery({ queryKey: UK_EL_MARKE_QK, enabled: !!aktiv && kreis,
    queryFn: () => unterkunftElMarkeRepository.liste() }), "elMarke");
  const folgeVersucht = useRef(new Set());
  useEffect(() => {
    if (!aktiv || !kreis) return;
    if (!qEnt.isSuccess || !qEm.isSuccess || !qU.isSuccess || !Array.isArray(weeks)) return;
    const neu = bedarfFolgeDossiers({ weeks, marken: qEm.data, dossiers: qEnt.data,
      unterkuenfte: Array.isArray(qU.data) ? qU.data : [], heute: heuteIso() })
      .filter((d) => !folgeVersucht.current.has(`${d.mitarbeiterId || d.mitarbeiterName}@${d.baustelle}@${d.von}`));
    if (!neu.length) return;
    (async () => {
      for (const d of neu) {
        folgeVersucht.current.add(`${d.mitarbeiterId || d.mitarbeiterName}@${d.baustelle}@${d.von}`);
        try { await bedarfMelden({ repo: unterkunftEntscheidungRepository, dossier: d, kreis: true }); }
        catch (e) { console.warn("[unterkunft] Folge-Dossier", e); }
      }
    })();
  }, [aktiv, kreis, weeks, qEnt.isSuccess, qEnt.data, qEm.isSuccess, qEm.data, qU.isSuccess, qU.data]);

  return null;
} export default nachAnzeige(UnterkunftWaechter, "UnterkunftWaechter");   // Z5 23.12 · perf:start_motoren_1223 (AUS : comme hier)
