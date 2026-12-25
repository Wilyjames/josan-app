// ============================================================
//  Hooks Statistiker — TanStack Query autour du repository (P7).
//    useStatistik() : décisions de Zuordnung + Kosten propres +
//                     Kosten qui REMONTENT de la Verwaltung
//                     (state:verwaltung.kostenPositionen) consolidés en
//                     une seule liste « alleKosten » (Wortlaut §20 :
//                     « tout les kosten … doivent automatiquement
//                     remonter avec vorschlag du zuordnung »).
//  Les Kosten Lohn/Kraftstoff/Erlös par Einsatz viennent de buildGeld,
//  branché dans le composant (pas ici — ils ne sont pas persistés).
// ============================================================
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { kostenVollAn } from "./kostenVoll1224.js"; import { berlinTag } from "../../lib/dates.js"; import { queryClient } from "../../data/queryClient.js"; import { schalterAn } from "../../data/backendFlag.js";   // ST-11 (41) : interrupteur statistik.aktion_wartet_relesen, voir fin de fichier
import { materialErfassung } from "./fehltInKosten1224.js"; import { kostenAusFinanzen, versicherungSchonGebucht } from "./kostenQuellen1224.js"; import { lohnabzuegeLesen, lohnabzugPositionen } from "./lohnabzugNetto1224.js"; import { kostenAenderungen, nachAbschluss } from "./nachAbschluss1224.js"; import { gefalleneSpalten } from "./quellenGelesen1224.js"; import { sGet } from "../../lib/storage.js"; import { monatZahl } from "../../lib/dates.js";
import { statistikRepository } from "./repository.js";
import { verwaltungRepository } from "../verwaltung/repository.js";
import { fuhrparkRepository } from "../fuhrpark/repository.js";
import { materialRepository } from "../material/repository.js"; import { mitMietpreisen } from "./mietpreise1224.js";
import { FUELREQ_KEY } from "../kraftstoff/repository.js";
import { TANKBELEG_ZUORDNUNG_KEY } from "../ln/managementRepository.js";
import {
  abgeleiteteKosten, baustellenMitEchtemKraftstoff, kostenAusMaterial, lagerwert, herkunftsBilanz, unterkunftHorizont,
} from "./sammler.js";

const LEER = { zuordnungen: {}, eigeneKosten: [], papierkorb: [], verwaltungKosten: [], fuhrparkKosten: [],
  abgeleiteteKosten: [], alleKosten: [], echterKraftstoff: new Set(), lagerwert: 0, herkunftsBilanz: [] };

// Kosten de la Verwaltung normalisés vers le shape commun (déjà compatible).
function ausVerwaltung(kp) {
  return {
    id: kp.id, kategorie: kp.kategorie, kategorieFrei: kp.kategorieFrei || null,
    bezeichnung: kp.bezeichnung || null, betrag: +kp.betrag || 0, datum: kp.datum || null,
    baustelle: kp.baustelle || null, verteilungsregel: kp.verteilungsregel || "direkt",
    // CORRECTION 25.07 : ces trois-là étaient PERDUS à l'entrée du Statistiker.
    // La Verwaltung les écrit (mitarbeiterId, fahrzeugId, zielAnr, von/bis), et
    // ils disparaissaient ici : le montant arrivait, plus jamais son
    // rattachement. Impossible ensuite de dire à quel salarié ou quel véhicule
    // se rapportait une dépense — ni d'appliquer la période précise du Wortlaut.
    mitarbeiterId: kp.mitarbeiterId || null, fahrzeugId: kp.fahrzeugId || null,
    zielAnr: kp.zielAnr || null, von: kp.von || null, bis: kp.bis || null,
    wirkung: kp.wirkung || null, aufteilung: kp.aufteilung || null,
    erstelltRolle: kp.erstelltRolle || "verwaltung", quelle: kp.quelle || null, eigen: false,
  };
}

/** Projette les coûts Fuhrpark dans le ledger consolidé du Statistiker.
 *  Les données restent dans le Fuhrpark et ne sont donc jamais dupliquées. */
export function kostenAusFuhrpark(fp = {}) {
  const fahrzeuge = new Map((fp.fahrzeuge || []).map((f) => [f.id, f]));
  const kfzKosten = (fp.kfzKosten || []).map((k) => {
    const f = fahrzeuge.get(k.fahrzeugId);
    return {
      id: `fuhrpark:${k.id}`,
      kategorie: k.art === "leasing" ? "leasing" : (k.art === "versicherung" || k.art === "kfz_steuer" ? "steuern" : "frei"),
      kategorieFrei: k.art === "reparatur" ? "Kfz-Reparatur" : null,
      bezeichnung: k.bezeichnung || ["Fuhrpark", f?.kennzeichen].filter(Boolean).join(" · "),
      betrag: Number(k.betrag) || 0,
      datum: k.datum || null,
      baustelle: null,
      fahrzeugId: k.fahrzeugId || null,
      verteilungsregel: "pro_kopf_tag",
      erstelltRolle: "fuhrpark",
      quelle: "fuhrpark_kosten",
      quelleId: k.id,
      eigen: false,
    };
  });

  const bereitsGebucht = versicherungSchonGebucht(fp);
  const versicherungen = (fp.versicherungen || [])
    .filter((v) => !bereitsGebucht.has(v.id))
    .flatMap((v) => {
      const f = fahrzeuge.get(v.fahrzeugId);
      const beitrag = Number(v.beitrag) || 0;
      const beitragBisJanuar = Number(v.beitragBisJanuar) || 0;
      const gesamt = beitrag + beitragBisJanuar;
      const grund = {
        kategorie: "steuern",
        kategorieFrei: null,
        bezeichnung: `Kfz-Versicherung ${f?.kennzeichen || v.kennzeichen || ""}`.trim(),
        von: v.von || null,
        bis: v.bis || null,
        baustelle: null,
        fahrzeugId: v.fahrzeugId || null,
        verteilungsregel: "pro_kopf_tag",
        erstelltRolle: "fuhrpark",
        quelle: "fuhrpark_versicherung",
        quelleId: v.id,
        versicherungsnummer: v.versicherungsnummer || null,
        kostenAufschluesselung: { beitrag, beitragBisJanuar },
        eigen: false,
      };
      // ============================================================
      //  BUGS-947 · S191-5 — UNE PRIME D'UN AN TOMBAIT TOUT ENTIÈRE SUR UN
      //  SEUL MOIS.
      //
      //  La position ne portait qu'un `datum` (`v.bis`, sinon `v.von`), et
      //  la répartition écarte toute position dont le `datum` sort de la
      //  période (`verteileKostenPositionen`, `kostenInventar`). Une prime
      //  courant du 01.01 au 31.12 pesait donc, en vue MENSUELLE, 100 % sur
      //  décembre et 0 % sur les onze autres mois : la marge de décembre
      //  plongeait, celle des autres mois était flattée, et rien ne le
      //  disait. `von`/`bis` étaient là, personne ne les lisait.
      //
      //  La prime se répartit donc PAR MOIS COUVERT, comme le loyer d'une
      //  Unterkunft le fait déjà (`sammler.js` : une position par mois,
      //  `datum: monat + "-01"`, id stable). La somme des parts fait la
      //  prime : en vue annuelle, rien ne change d'un centime.
      //
      //  ET SEULEMENT QUAND IL Y A UNE PÉRIODE À RÉPARTIR : sans `von`, ou
      //  dans un seul mois, la position reste UNE, avec son id d'avant —
      //  c'est le cas courant, et on ne le touche pas.
      // ============================================================
      const monate = monatsSpanne(v.von, v.bis);
      if (gesamt <= 0) return [];
      if (monate.length < 2)
        return [{ ...grund, id: `fuhrpark:versicherung:${v.id}`, betrag: gesamt,
          datum: v.bis || v.von || (kostenVollAn() ? berlinTag(v.createdAt) : null) || null }];   // ohne Datum zählte die Prämie in JEDEM Monat ganz (kostenVoll1224.js)
      // Les centimes se répartissent sans se perdre : le dernier mois porte
      // le reste, donc la somme des parts est EXACTEMENT la prime.
      const cent = Math.round(gesamt * 100);
      const teil = Math.floor(cent / monate.length);
      return monate.map((monat, i) => ({ ...grund,
        id: `fuhrpark:versicherung:${v.id}:${monat}`,
        bezeichnung: `${grund.bezeichnung} · ${monatZahl(monat)}`,
        betrag: (i === monate.length - 1 ? cent - teil * (monate.length - 1) : teil) / 100,
        datum: monat + "-01",
        // R3.3 : le Leistungszeitraum d'une part est SON mois (borné par von/bis) —
        // sinon `verteileKostenPositionen` la répartit sur les chantiers actifs de l'année entière.
        von: monat + "-01" > String(v.von).slice(0, 10) ? monat + "-01" : String(v.von).slice(0, 10),
        bis: monatsEnde(monat) < String(v.bis).slice(0, 10) ? monatsEnde(monat) : String(v.bis).slice(0, 10),
        anteilVon: monate.length, monatsposten: true,   // 27.10.2026 R3.3 E2 (3) : tageweise anteilig
      })).filter((k) => k.betrag > 0);
    });

  return [...kfzKosten, ...versicherungen];
}

/** Les mois « AAAA-MM » que couvre une période, bornes comprises. Rend []
 *  dès qu'une borne manque ou ne se lit pas : sans période, rien à répartir
 *  (BUGS-947 · S191-5). Borne dure de 20 ans, comme `monateImBereich`. */
/** NOM : `src/lib/lnw.js` porte deja un `monateZwischen` prive qui prend
 *  deux `Date` et rend « MM/AAAA » ; celle-ci prend deux jours ISO et rend
 *  « AAAA-MM ». Meme nom, autre type d'entree ET autre format de sortie :
 *  un piege muet si l'un des deux devient exporte. D'ou `monatsSpanne`. */
/** Le dernier jour ISO d'un mois « AAAA-MM ». */
function monatsEnde(monat) {
  const [j, m] = monat.split("-").map(Number);
  return `${monat}-${String(new Date(j, m, 0).getDate()).padStart(2, "0")}`;
}

export function monatsSpanne(von, bis) {
  const a = String(von || "").slice(0, 7);
  const b = String(bis || "").slice(0, 7);
  if (!/^\d{4}-\d{2}$/.test(a) || !/^\d{4}-\d{2}$/.test(b) || b < a) return [];
  const out = [];
  let [j, m] = a.split("-").map(Number);
  for (let i = 0; i < 240; i++) {
    const mm = `${j}-${String(m).padStart(2, "0")}`;
    out.push(mm);
    if (mm >= b) break;
    m++; if (m > 12) { m = 1; j++; }
  }
  return out;
}

// 09.11.2026 (A tlca, audit fonctions) : la lecture de useStatistik, exportée telle quelle, pour que le
// banc lise la MÊME file de Kosten-Zuordnung que l'écran (statzuord), sans recopier un seul collecteur.
// (Lignes neutres : le corps garde ses numéros, que le registre des liens cite.)
export async function statistikDatenLaden() {
  // Wortlaut §20 : « le statistiker doit avoir en sa possession TOUT LES
  // KOSTEN ». Six domaines produisent de l'argent — on les lit tous. 25.12.2026 : `await null` laisse d'abord marquer toutes les files périmées ; la Statistik, relancée la première, relisait sinon le vieux Fuhrpark et la vieille Verwaltung (gardés 30 s)
  await null; const [st, vw, fp, mat, fuelreq, tbZuordnung, sd, uk, ukZu, ukVer, ukZahl, finanzen, abzuege, abschluss] = await Promise.all([
    statistikRepository.uebersicht(),
    queryClient.fetchQuery({ queryKey: ["verwaltung", "uebersicht"], queryFn: () => verwaltungRepository.uebersicht() }), // W2 P12 (26.10.2026) : la requête CANONIQUE de la source,
    queryClient.fetchQuery({ queryKey: ["fuhrpark", "uebersicht"], queryFn: () => fuhrparkRepository.uebersicht() }), // partagée avec l'écran du domaine : une invalidation
    queryClient.fetchQuery({ queryKey: ["material", "inventar"], queryFn: () => materialRepository.uebersicht() }).then((m) => mitMietpreisen(m)), // ne relit plus deux fois la même source
    sGet(FUELREQ_KEY, {}),
    sGet(TANKBELEG_ZUORDNUNG_KEY, {}),
    sGet("app:stammdaten", null),
    sGet("state:unterkunft", {}), // Wortlaut 45 : les loyers remontent aussi
    // Konzept 07.08 : les Zuordnungen éclatent le loyer par Baustelle,
    // les Verträge font le Soll du mois.
    sGet("state:unterkunft_zuordnungen", {}),
    sGet("state:unterkunft_vertraege", {}),
    // BUGS-947 · R1-20 : et les VERSEMENTS. La clé sœur des échéances
    // (§5D) n'était lue que par dokumentation ; le collecteur ignorait
    // donc le loyer réellement sorti de la caisse sur un mois que ni
    // contrat ni champ legacy ne chiffre.
    sGet("state:unterkunft_zahlungen", {}),
    sGet("state:finanzen", {}),   // 24.12.2026 (Chef) : ihre « Ausgaben (real) » fehlten hier
    lohnabzuegeLesen(), sGet("state:monatsabschluss", {}).catch(() => null),   // 24.12.2026 : Bußgeld und Selbstbeteiligung zählen netto (lohnabzugNetto1224.js)
  ]);
  const verwaltungKosten = (vw.kostenPositionen || []).map(ausVerwaltung);
  const fuhrparkKosten = kostenAusFuhrpark(fp);
  const eigeneKosten = st.eigeneKosten || [];
  // Positions DÉRIVÉES : matériel consommé/cassé/perdu, carburant réel,
  // formations, pannes. Recalculées à chaque lecture, jamais recopiées.
  const abgeleitet = abgeleiteteKosten({
    material: mat, fuelreq, verwaltung: vw, fuhrpark: fp,
    unterkunft: uk,
    // R3.4 S2 : jusqu'au dernier mois qu'une Zuordnung ou un versement nomme.
    bisMonat: unterkunftHorizont({ heute: new Date(), unterkunft: uk, zuordnungen: (ukZu && ukZu.zuordnungen) || [],
      zahlungen: (ukZahl && ukZahl.zahlungen) || [] }),
    unterkunftZuordnungen: (ukZu && ukZu.zuordnungen) || [],
    unterkunftVertraege: (ukVer && ukVer.vertraege) || [],
    unterkunftZahlungen: (ukZahl && ukZahl.zahlungen) || [],
    tankbelegZuordnung: tbZuordnung,
    mitarbeiter: (sd && sd.mitarbeiter) || [],
  });
  abgeleitet.push(...kostenAusFinanzen(finanzen, [...verwaltungKosten, ...fuhrparkKosten, ...eigeneKosten, ...abgeleitet]), ...lohnabzugPositionen(abzuege, [...fuhrparkKosten, ...abgeleitet], fp.kfzKosten, mat));   // dieselbe Ausgabe an der Abteilung : einmal
  return {
    zuordnungen: st.zuordnungen || {}, ungelesen: gefalleneSpalten([["kraftstoff", FUELREQ_KEY, fuelreq], ["material", "state:material", { a: mat.bewegungen, b: mat.miete }], ["unterkunft", "state:unterkunft", uk], ["unterkunft", "state:unterkunft_zuordnungen", ukZu], ["unterkunft", "state:unterkunft_vertraege", ukVer], ["unterkunft", "state:unterkunft_zahlungen", ukZahl], ["sonstige", "state:verwaltung", { a: vw.kostenPositionen, b: vw.schulungen }], ["sonstige", "state:fuhrpark", { a: fp.fahrzeuge, b: fp.kfzKosten, c: fp.ereignisse }], ["sonstige", "state:statistik", { a: st.eigeneKosten, b: st.zuordnungen }], ["sonstige", "state:finanzen", finanzen]]),   // 24.12. : eine gefallene Lesung ist keine 0
    einstellungen: st.einstellungen || { kostenmodell: {} },
    eigeneKosten,
    // La corbeille du Statistiker — elle ne compte dans AUCUN total
    // (elle reste hors de `alleKosten`), elle se relit et elle se rend.
    papierkorb: st.papierkorb || [],
    verwaltungKosten,
    fuhrparkKosten,
    // EXT-01 (28.10.2026) : ce qu'il faut pour répartir un coût de véhicule par ses jours planifiés (fuhrpark/kostenAnteil.js).
    fahrzeugPlan: { fahrzeuge: fp.fahrzeuge || [], zuordnungen: fp.zuordnungen || [], anfragen: (fuelreq && fuelreq.anfragen) || [], mitarbeiter: (sd && sd.mitarbeiter) || [] },
    abgeleiteteKosten: abgeleitet,
    // Les chantiers dont on connaît le carburant RÉEL : pour eux,
    // l'estimation hebdomadaire doit se taire (sinon double compte).
    echterKraftstoff: baustellenMitEchtemKraftstoff(abgeleitet),
    lagerwert: lagerwert(mat), erfassung: { material: materialErfassung(mat, kostenAusMaterial(mat, { nurMitPreis: false })), abzuegeUngelesen: abzuege === null, nachAbschluss: nachAbschluss(kostenAenderungen({ fuhrpark: fp, verwaltung: vw, material: mat, eigene: eigeneKosten, finanzen }), abschluss) },   // 24.12.2026 : ce qu'une position ne dit pas (fehltInKosten1224.js)
    herkunftsBilanz: herkunftsBilanz([...verwaltungKosten, ...fuhrparkKosten, ...eigeneKosten, ...abgeleitet]),
    alleKosten: [...verwaltungKosten, ...fuhrparkKosten, ...eigeneKosten, ...abgeleitet],
  };
}
export function useStatistik() { const q = useQuery({ queryKey: ["statistik", "uebersicht"], queryFn: statistikDatenLaden });
  const daten = q.data || LEER;

  return useMemo(() => {
    const refresh = () => {
      queryClient.invalidateQueries({ queryKey: ["statistik"] });
      queryClient.invalidateQueries({ queryKey: ["verwaltung"] });
      queryClient.invalidateQueries({ queryKey: ["fuhrpark"] });
    };
    const aktion = (fn) => async (...args) => {
      const r = await fn(...args);
      if (aktionWartetAn()) await dreiQuellenNeuLesen(); else refresh();   // ST-11 (41) : EIN = l'action rend la main après la relecture des 3 files
      return r;
    };
    return {
      laedt: q.isLoading,
      // M3 audit-fix 08.12 (16) : une lecture tombée rendait LEER — l'écran affichait 0 € comme un vrai total. L'erreur se dit.
      fehler: q.isError && !q.data ? (q.error || true) : null,   // M3 (08.12) : des données déjà en cache restent à l'écran ; seule une lecture sans rien la remplace
      zuordnungen: daten.zuordnungen,
      eigeneKosten: daten.eigeneKosten,
      papierkorb: daten.papierkorb || [],
      verwaltungKosten: daten.verwaltungKosten,
      fuhrparkKosten: daten.fuhrparkKosten,
      alleKosten: daten.alleKosten, fahrzeugPlan: daten.fahrzeugPlan || null,   // c-stat 02 (11.11.2026) : le plan des véhicules (EXT-01, 28.10) n'était jamais rendu par ce hook — la règle « coûts du véhicule sur les chantiers de ses jours planifiés » n'agissait qu'au Wirtschaftsbuch, pas à l'écran
      abgeleiteteKosten: daten.abgeleiteteKosten || [],
      echterKraftstoff: daten.echterKraftstoff || new Set(),
      lagerwert: daten.lagerwert || 0,
      herkunftsBilanz: daten.herkunftsBilanz || [],
      // Le modèle réglé (Wortlaut 25.07, 26-27) : c'est lui qui décide
      // désormais comment chaque catégorie de coûts se répartit.
      einstellungen: daten.einstellungen || { kostenmodell: {} }, ungelesen: daten.ungelesen || null, erfassung: daten.erfassung || null,
      refresh,
      zuordnungSetzen: aktion((a) => statistikRepository.zuordnungSetzen(a)),
      eigeneKostenSpeichern: aktion((a) => statistikRepository.eigeneKostenSpeichern(a)),
      // 04.09.2026 (audit §6.6) — CE HOOK MANGEAIT L'AUTEUR. La porte prend
      // `(id, akteur, {drole, grund})` ; ce pont n'en transmettait qu'UN, donc
      // `logEreignis({akteur: undefined})` : un geste d'argent journalisé sans
      // nom, contre la doctrine que le repository cite lui-même. Les trois
      // arguments passent.
      eigeneKostenLoeschen: aktion((id, akteur, opt) =>
        statistikRepository.eigeneKostenLoeschen(id, akteur, opt)),
      eigeneKostenWiederherstellen: aktion((a) => statistikRepository.eigeneKostenWiederherstellen(a)),
      kostenmodellSetzen: aktion((a) => statistikRepository.kostenmodellSetzen(a)),
      kostenmodellZuruecksetzen: aktion((a) => statistikRepository.kostenmodellZuruecksetzen(a)),
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q.data, q.isLoading, q.isError, q.error]);
}

// ============================================================
//  ST-11 (train 41, C2b Statistik) — interrupteur `statistik.aktion_wartet_relesen`
//  (fiche docs/schalter/statistik-aktion-wartet-relesen.md). Code neuf en FIN de fichier :
//  ce fichier est cité par numéro de ligne (drehbuch).
//  AUS (défaut) : une action de useStatistik lance la relecture de statistik, verwaltung et fuhrpark
//  et rend la main tout de suite ; l'écran peut montrer un instant les chiffres d'avant.
//  EIN (« an ») : l'action attend que les 3 files soient relues avant de rendre la main.
//  Une relecture qui échoue ne fait pas échouer l'action (l'écriture est faite) : elle reste à l'écran de la file.
// ============================================================
export const AKTION_WARTET_SCHALTER = "statistik.aktion_wartet_relesen";
export const AKTION_QUELLEN = [["statistik"], ["verwaltung"], ["fuhrpark"]];
function aktionWartetAn() { try { return schalterAn(AKTION_WARTET_SCHALTER); } catch { return false; } }
export async function dreiQuellenNeuLesen(qc = queryClient) {
  await Promise.all(AKTION_QUELLEN.map((queryKey) => Promise.resolve()
    .then(() => qc.invalidateQueries({ queryKey })).catch(() => {})));
}
