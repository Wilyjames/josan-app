// ============================================================
//  Hooks Fuhrpark — TanStack Query autour du repository (P3).
//    useFuhrpark()               : véhicules + Zuordnungen +
//                                  Einstellungen + actions.
//    useVerbrauchEinstellungen() : Verbrauch Auto/Bus programmés
//                                  (consommé par le Stepper ④).
//  Chaque action invalide fuhrpark ET kraftstoff : le Stepper MA
//  et le Leitstand lisent la même liste via le repository.
// ============================================================
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { queryClient } from "../../data/queryClient.js";
import { fuhrparkRepository, FUHRPARK_KEY } from "./repository.js"; import { quelleNeuLaden } from "../../lib/leseFehlerHook.js"; import { leseFehlerFuer } from "../../lib/leseFehler.js";   import { fuhrparkAbzugTuer } from "./abzugTuer.js";   // T07
import { fuhrparkPapierkorb } from "./papierkorb1224.js"; import { fahrzeugTuevQuelle, fuehrerscheinQuelle } from "../../lib/vorschau/fuhrpark.js";
import { schalterAn } from "../../data/backendFlag.js";   // HF1 ligne C #37

export function useFuhrpark() {
  const q = useQuery({
    queryKey: ["fuhrpark", "uebersicht"],
    queryFn: () => fuhrparkRepository.uebersicht(),
  });
  const lf = leseFehlerFuer(FUHRPARK_KEY); const daten = q.data || { fahrzeuge: [], zuordnungen: [], einstellungen: {}, ereignisse: [], kfzKosten: [], versicherungen: [] };

  return useMemo(() => {
    // SIM5 ABW-FUHRPARK-01 — LA RELECTURE EST ATTENDUE : l ecran se repeint au
    // RETOUR de l action ; un refus de relecture ne fait pas echouer l ecriture.
    // AUD-D10-307 (04.11.2026) — L'ÉCRAN N'ATTEND QUE SA PROPRE RELECTURE.
    // Mesuré : « Mit Grund speichern » 4 988 ms, « Ereignis speichern » 3 666 ms —
    // le geste attendait la relecture du Fuhrpark ET celle du Kraftstoff
    // (kv_tabellen_lesen_versioniert, 31 Ko) ET de la Statistik. Le Fuhrpark se
    // repeint au retour (ABW-FUHRPARK-01, inchangé) ; Kraftstoff et Statistik
    // sont invalidés dans la même foulée mais NON attendus : ils se relisent
    // en arrière-plan, et un échec n'y fait pas échouer l'écriture.
    const refresh = () => {
      for (const queryKey of [["kraftstoff"], ["statistik"]])
        Promise.resolve(queryClient.invalidateQueries({ queryKey })).catch((e) => console.warn("[fuhrpark] Auffrischung", e));
      return Promise.resolve(queryClient.invalidateQueries({ queryKey: ["fuhrpark"] }))
        .then(() => {}, (e) => console.warn("[fuhrpark] Auffrischung", e));
    };
    const aktion = (fn, geste = null) => async (args) => {
      const r = await fn(args); if (geste) import("../zwillingNacht/sofortTor.js").then((m) => m.fahrzeugSofort(m.gefallenesFahrzeug(geste, args, daten.fahrzeuge))).catch(() => {});   // T3 24.12 : un véhicule tombe → le plan de rechange, tout de suite (zwilling:nacht_probe_1224 AUS : rien)
      await refresh();
      return r;
    };
    return {
      laedt: q.isLoading,
      // R33 : « gelesen » ist nicht « leer ». Solange `uebersicht()` lädt oder
      // gescheitert ist, liefert dieser Hook das Ersatzobjekt mit
      // `fahrzeuge: []` — wer daraus Schlüsse zieht (der TÜV-Wächter räumt
      // Glocken ab), fragt zuerst hier.
      geladen: !!q.isSuccess, lesefehler: !!lf,   // M3 audit (28.11.2026) : `sGet` ne jette pas — lecture tombée = miroir/repli servi comme succès ; les sentinelles ne retirent rien dessus
      fehler: (!!q.isError && q.data === undefined) || (!!lf && !(daten.fahrzeuge || []).length), erneut: () => Promise.all([quelleNeuLaden(FUHRPARK_KEY), q.refetch()]).then(() => {}, () => {}), // W1-j (09-M3): gescheitert ohne Stand ≠ leer ; `sGet` wirft nie → Lesefehler-Stand (lib/leseFehler.js)
      fahrzeuge: daten.fahrzeuge,
      zuordnungen: daten.zuordnungen,
      einstellungen: daten.einstellungen,
      ereignisse: daten.ereignisse || [],
      kfzKosten: daten.kfzKosten || [],
      versicherungen: daten.versicherungen || [],
      refresh,
      speichern: aktion((a) => fuhrparkRepository.speichern(a), "speichern"),
      // 03.09.2026, R12/A13 — le hook n'avait qu'un id a offrir et la trace de
      // suppression restait anonyme. Il accepte desormais { id, akteur } sans
      // casser l'appel court `loeschen(id)`.
      // 06.09.2026, S45/KONF2 — le hook DEPLIAIT l'objet en deux champs et
      // jetait tout le reste : le { rolle, schreibRechte } que l'ecran injecte
      // mourait ICI, deux lignes avant la porte. L'objet complet part
      // desormais en troisieme argument ; l'appel court `loeschen(id)` reste
      // mot pour mot ce qu'il etait.
      loeschen: aktion((a) => (a && typeof a === "object")
        ? fuhrparkRepository.loeschen(a.id, a.akteur, a)
        : fuhrparkRepository.loeschen(a)),
      zuordnen: aktion((a) => fuhrparkRepository.zuordnen(a)),
      zuordnenPeriode: aktion((a) => fuhrparkRepository.zuordnungPeriodeSpeichern(a)),
      periodeBearbeiten: aktion((a) => fuhrparkRepository.zuordnungPeriodeBearbeiten(a)),
      periodeLoeschen: aktion((a) => fuhrparkRepository.zuordnungPeriodeLoeschen(a)),
      einstellungenSpeichern: aktion((a) => fuhrparkRepository.einstellungenSpeichern(a)),
      ereignisSpeichern: aktion((a) => fuhrparkRepository.ereignisSpeichern(a), "ereignisSpeichern"),
      ereignisLoeschen: aktion((a) => fuhrparkRepository.ereignisLoeschen(a)), abzugVorschlagen: aktion((a) => fuhrparkAbzugTuer.abzugVorschlagen(a)), abzugZurueckziehen: aktion((a) => fuhrparkAbzugTuer.abzugZurueckziehen(a)),   // T07
      kfzKostenSpeichern: aktion((a) => fuhrparkRepository.kfzKostenSpeichern(a)),
      kfzKostenLoeschen: aktion((a) => fuhrparkRepository.kfzKostenLoeschen(a)),
      versicherungSpeichern: aktion((a) => fuhrparkRepository.versicherungSpeichern(a)),
      versicherungLoeschen: aktion((a) => fuhrparkRepository.versicherungLoeschen(a)),
      // Wortlaut 23.07 : Führerschein-DB · Protokolle signés · Pannen-Zyklus
      fuehrerscheine: daten.fuehrerscheine || {},
      protokolle: daten.protokolle || [],
      dokumente: daten.dokumente || [],
      fahrzeugAnfragen: daten.fahrzeugAnfragen || [],
      fahrzeugAnfrageStellen: aktion((a) => fuhrparkRepository.fahrzeugAnfrageStellen(a)),
      fahrzeugAnfrageErledigen: aktion((a) => fuhrparkRepository.fahrzeugAnfrageErledigen(a)),
      fahrzeugDokumentAnlegen: aktion((a) => fuhrparkRepository.fahrzeugDokumentAnlegen(a)),
      fahrzeugDokumentLoeschen: aktion((a) => fuhrparkRepository.fahrzeugDokumentLoeschen(a)), papierkorb: daten.papierkorb || [], wiederherstellen: aktion((a) => fuhrparkPapierkorb.wiederherstellen(a)),   // fuhrpark:papierkorb_1224
      fuehrerscheinSetzen: aktion(({ maId, ...d }) => fuhrparkRepository.fuehrerscheinSetzen(maId, d)),
      protokollAnlegen: aktion((a) => fuhrparkRepository.protokollAnlegen(a)), rueckholungZurueck: aktion((a) => fuhrparkRepository.rueckholungZurueck(a)),
      // 04.09.2026, constructeur B — DIGNITÉ : le PV signé se révoque.
      // 05.09.2026, S11 — CETTE PORTE ÉTAIT MURÉE DEPUIS SON OUVERTURE.
      // `aktion` est un emballage à UN SEUL argument (`async (args) => fn(args)`)
      // : les trois autres — le motif Pflicht que l'écran vient d'exiger, le
      // nom qui signe, et le couple { rolle, schreibRechte } — n'arrivaient
      // JAMAIS au repository. L'écran (FuhrparkBereich.jsx, `widerrufen`)
      // appelle bien `fp.protokollWiderrufen(p.id, a.text, akteur, {…})`, et la
      // porte, elle, recevait `rolle: undefined` : sa toute première garde
      // (`darfSchreiben("fuhrpark", …)`, repository.js l.861) refusait donc le
      // Fuhrpark-Manager en lui disant « Nur der Fuhrpark darf ein
      // unterschriebenes Protokoll widerrufen ». Un homme gardait au dossier
      // une voiture qu'il n'avait jamais prise, et l'app accusait de n'avoir
      // pas le droit celui qui l'a. Les quatre arguments passent désormais.
      protokollWiderrufen: async (id, grund, wer, opt) => {
        const r = await fuhrparkRepository.protokollWiderrufen(id, grund, wer, opt);
        await refresh();
        return r;
      },
      panneMelden: aktion((a) => fuhrparkRepository.panneMelden(a), "panneMelden"),
      panneStatusSetzen: aktion(({ id, ...p }) => fuhrparkRepository.panneStatusSetzen(id, p)),
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q.data, q.isLoading, q.isSuccess, q.isError, q.refetch, lf]);
}

/** Verbrauch programmé (Auto & Bus) — repli du calcul quand aucun
 *  véhicule précis n'est choisi (Stepper ④ « le type suffit »). */
export function useVerbrauchEinstellungen({ enabled = true } = {}) {   // W1-k · 30.10.2026 : `enabled` pour le veilleur Unterkunft éteint (08-B2)
  const q = useQuery({
    queryKey: ["fuhrpark", "einstellungen"],
    queryFn: () => fuhrparkRepository.einstellungen(), enabled: !!enabled,
  });
  return q.data || {};
}

// ============================================================
//  07.10.2026 · SMART v2, lot J partie 1 (clauses 384 et 385) — LES DEUX
//  SOURCES DE LA VORSCHAU DU FUHRPARK, pour la file unique. Même forme que
//  `useMaterialMenueQuellen` : le même magasin que l'écran du Fuhrpark, le
//  producteur pur de `lib/vorschau/fuhrpark.js`, et `undefined` tant que rien
//  n'a été lu (une source absente se dit « nicht gemessen », jamais zéro).
// ============================================================
export function useFuhrparkVorschauQuellen(weeks, mitarbeiter) {
  const q = useQuery({
    queryKey: ["fuhrpark", "uebersicht"],
    queryFn: () => fuhrparkRepository.uebersicht(),
  });
  return useMemo(() => {
    const d = q.data;
    if (d === undefined || d === null || typeof d !== "object") {
      return { fahrzeugTuevLaeuftAb: undefined, fuehrerscheinLaeuftAb: undefined };
    }
    const jetzt = new Date();
    // HF1 ligne C #37 (fix:stundenkette_wahrheit_1213) : clé AN, le TÜV nomme les Schichten conduites avec le véhicule ; AUS : hier
    const mitPlan = (() => { try { return schalterAn("fix:stundenkette_wahrheit_1213") === true; } catch { return false; } })();
    const tuev = fahrzeugTuevQuelle({ fahrzeuge: d.fahrzeuge || [], jetzt, ...(mitPlan ? { weeks, mitarbeiter, zuordnungen: d.zuordnungen || [] } : {}) });
    const fs = fuehrerscheinQuelle({
      weeks, mitarbeiter, fuehrerscheine: d.fuehrerscheine || {}, zuordnungen: d.zuordnungen || [], jetzt,
    });
    return {
      fahrzeugTuevLaeuftAb: tuev === null ? undefined : tuev,
      fuehrerscheinLaeuftAb: fs === null ? undefined : fs,
    };
  }, [q.data, weeks, mitarbeiter]);
}
