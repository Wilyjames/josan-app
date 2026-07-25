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
import { queryClient } from "../../data/queryClient.js";
import { statistikRepository } from "./repository.js";
import { verwaltungRepository } from "../verwaltung/repository.js";
import { fuhrparkRepository } from "../fuhrpark/repository.js";

const LEER = { zuordnungen: {}, eigeneKosten: [], verwaltungKosten: [], fuhrparkKosten: [], alleKosten: [] };

// Kosten de la Verwaltung normalisés vers le shape commun (déjà compatible).
function ausVerwaltung(kp) {
  return {
    id: kp.id, kategorie: kp.kategorie, kategorieFrei: kp.kategorieFrei || null,
    bezeichnung: kp.bezeichnung || null, betrag: +kp.betrag || 0, datum: kp.datum || null,
    baustelle: kp.baustelle || null, verteilungsregel: kp.verteilungsregel || "direkt",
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

  const bereitsGebucht = new Set((fp.kfzKosten || []).flatMap((k) => [k.versicherungId, k.quelleId].filter(Boolean)));
  const versicherungen = (fp.versicherungen || [])
    .filter((v) => !bereitsGebucht.has(v.id))
    .map((v) => {
      const f = fahrzeuge.get(v.fahrzeugId);
      const beitrag = Number(v.beitrag) || 0;
      const beitragBisJanuar = Number(v.beitragBisJanuar) || 0;
      return {
        id: `fuhrpark:versicherung:${v.id}`,
        kategorie: "steuern",
        kategorieFrei: null,
        bezeichnung: `Kfz-Versicherung ${f?.kennzeichen || v.kennzeichen || ""}`.trim(),
        betrag: beitrag + beitragBisJanuar,
        datum: v.bis || v.von || null,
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
    })
    .filter((k) => k.betrag > 0);

  return [...kfzKosten, ...versicherungen];
}

export function useStatistik() {
  const q = useQuery({
    queryKey: ["statistik", "uebersicht"],
    queryFn: async () => {
      const [st, vw, fp] = await Promise.all([
        statistikRepository.uebersicht(),
        verwaltungRepository.uebersicht(),
        fuhrparkRepository.uebersicht(),
      ]);
      const verwaltungKosten = (vw.kostenPositionen || []).map(ausVerwaltung);
      const fuhrparkKosten = kostenAusFuhrpark(fp);
      const eigeneKosten = st.eigeneKosten || [];
      return {
        zuordnungen: st.zuordnungen || {},
        einstellungen: st.einstellungen || { kostenmodell: {} },
        eigeneKosten,
        verwaltungKosten,
        fuhrparkKosten,
        alleKosten: [...verwaltungKosten, ...fuhrparkKosten, ...eigeneKosten],
      };
    },
  });
  const daten = q.data || LEER;

  return useMemo(() => {
    const refresh = () => {
      queryClient.invalidateQueries({ queryKey: ["statistik"] });
      queryClient.invalidateQueries({ queryKey: ["verwaltung"] });
      queryClient.invalidateQueries({ queryKey: ["fuhrpark"] });
    };
    const aktion = (fn) => async (...args) => {
      const r = await fn(...args);
      refresh();
      return r;
    };
    return {
      laedt: q.isLoading,
      zuordnungen: daten.zuordnungen,
      eigeneKosten: daten.eigeneKosten,
      verwaltungKosten: daten.verwaltungKosten,
      fuhrparkKosten: daten.fuhrparkKosten,
      alleKosten: daten.alleKosten,
      // Le modèle réglé (Wortlaut 25.07, 26-27) : c'est lui qui décide
      // désormais comment chaque catégorie de coûts se répartit.
      einstellungen: daten.einstellungen || { kostenmodell: {} },
      refresh,
      zuordnungSetzen: aktion((a) => statistikRepository.zuordnungSetzen(a)),
      eigeneKostenSpeichern: aktion((a) => statistikRepository.eigeneKostenSpeichern(a)),
      eigeneKostenLoeschen: aktion((a) => statistikRepository.eigeneKostenLoeschen(a)),
      kostenmodellSetzen: aktion((a) => statistikRepository.kostenmodellSetzen(a)),
      kostenmodellZuruecksetzen: aktion((a) => statistikRepository.kostenmodellZuruecksetzen(a)),
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q.data, q.isLoading]);
}
