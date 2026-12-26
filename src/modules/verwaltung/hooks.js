// ============================================================
//  Hooks Verwaltung — TanStack Query autour du repository (P5).
//    useVerwaltung() : dokumentTypen + maDokumente + schulungen +
//                      urlaubKonto + kostenPositionen + maFunktionen
//                      + toutes les actions (invalident ["verwaltung"]).
//  Les Kfz-Kosten remonteront au Statistiker (P7) ; le blocage
//  planbar est calculé côté logic à l'affichage.
// ============================================================
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { queryClient } from "../../data/queryClient.js";
import { verwaltungRepository, VERWALTUNG_KEY } from "./repository.js"; import { useAbgelehnt } from "../../lib/leseAbgelehnt.js"; import { abwesendVergessen } from "../../lib/storage.js"; import { lesefehlerMelden, lesestandMelden, ohneWertNachlesen, UNGELESENE_LISTE } from "./leseFehlerUrteil.js";   // VW-17
import { urlaubFreigabenLesen, freigabenSicht } from "./urlaubFreigabenLesen.js"; import { personalLeseAn, personalLeseOptionen } from "./personalLeseReprise1122.js";

const LEER = {
  dokumentTypen: [], maDokumente: UNGELESENE_LISTE, schulungen: [], kostenPositionen: [],
  urlaubKonto: {}, maFunktionen: {}, medizinischZugriffe: [],
  psaArtikel: [], psaBestellungen: [],
  schulungenPapierkorb: [], kostenPapierkorb: [],
  dokumentTypenPapierkorb: [], psaArtikelPapierkorb: [], psaBestellungenPapierkorb: [],
};

const nachlesen = (q) => ohneWertNachlesen(q.state.data, q.state.dataUpdateCount), antworten = () => queryClient.getQueryState(["verwaltung", "uebersicht"])?.dataUpdateCount || 0;   // R24 : « rien » n'est pas « lu et vide »
/** MA-1 24.12 — für die Büroschirme : hat der Server « nichts » geantwortet, wird gefragt, ob dieses Konto lesen darf. Solange : « wird geladen » ;
 *  darf es nicht : ein Lesefehler (« Personal konnte nicht geladen werden »), nie « 0 von 0 Dokumenten ». Sonst dasselbe Objekt wie `useVerwaltung`. */
function mitAblehnung(vw, stand) {
  return !stand ? vw : { ...vw, laedt: vw.laedt || stand === "offen", ...(stand === "nein" ? { lesefehler: true, leseOhneDaten: true, refresh: () => { abwesendVergessen(VERWALTUNG_KEY); return vw.refresh(); } } : {}) };
}
export function useVerwaltung({ buero = false } = {}) {
  const leseAn = personalLeseAn(); const q = useQuery(leseAn ? { ...personalLeseOptionen(["verwaltung", "uebersicht"], () => verwaltungRepository.uebersicht(), queryClient), refetchInterval: nachlesen } : {   // n°145 : personal:lese_reprise_1122 AN = échéance 2,5 s, l'erreur se dit (personalLeseReprise1122.js) ; AUS = la requête d'avant, à l'identique
    queryKey: ["verwaltung", "uebersicht"],
    queryFn: () => verwaltungRepository.uebersicht(), refetchInterval: nachlesen,
  });
  const daten = q.data || LEER; lesefehlerMelden(q.isError); const ohneWert = !!daten.ohneWert; lesestandMelden(ohneWert ? (antworten() > 2 ? "fehler" : "laedt") : q.data !== undefined ? null : q.isError && !(q.error && q.error.laeuftNoch) ? "fehler" : "laedt");   // VW-17 : la lecture TOMBÉE ne se confond plus avec « aucune pièce » — `maPlanbar` la lit (leseFehlerUrteil.js, interrupteur AUS)
  // LAUF 4 · tour 5 (M1) : les urlaubFreigaben se lisent AVEC leur état de lecture
  // (un `{}` tombé n'est pas un `{}` lu) — même clé de cache « verwaltung », donc
  // le même `refresh`.
  const fq = useQuery({ queryKey: ["verwaltung", "urlaubFreigaben"], queryFn: () => urlaubFreigabenLesen() });
  const fSicht = freigabenSicht({ data: fq.data, isError: fq.isError });

  const vw = useMemo(() => {
    const refresh = () => { queryClient.invalidateQueries({ queryKey: ["statistik"] }); return queryClient.invalidateQueries({ queryKey: ["verwaltung"] }); };   // 25.12.2026 : Schulung, PSA et Kosten bougent aussi la Statistik (comme fuhrpark et material)
    // r29b, 11.11.2026 — on relit AUSSI après un refus : « inzwischen geändert —
    // bitte neu öffnen » rouvrait sinon la même fiche périmée, sans fin.
    const aktion = (fn) => async (...args) => {
      try { return await fn(...args); }
      finally { refresh(); }
    };
    return {
      ohneWert, laedt: q.isLoading, lesefehler: q.isError === true, fehler: q.isError ? (q.error || null) : null, ...(leseAn ? { leseOhneDaten: q.isError === true && q.data === undefined } : {}),   // VW-17 : l'échec de lecture se DIT ; sous AUS rien ne change pour qui ne le lit pas
      dokumentTypen: daten.dokumentTypen,
      maDokumente: ohneWert ? UNGELESENE_LISTE : daten.maDokumente,
      schulungen: daten.schulungen,
      kostenPositionen: daten.kostenPositionen,
      urlaubKonto: daten.urlaubKonto,
      // LAUF 4 · ma-erreichbarkeit R1 (06.11) — la saisine de l'Einsatzleitung sur
      // un Urlaub (« offen », « abgelehnt », « freigegeben »). `undefined` tant que
      // rien n'est SÛR (pas encore lu, ou lecture tombée) : le plan n'écarte personne.
      // Tour 4/5 (P3, M1) : « gelesen », « laedt » ou « fehler » — l'écran le dit.
      urlaubFreigaben: fSicht.urlaubFreigaben,
      urlaubFreigabenStand: fSicht.urlaubFreigabenStand,
      maFunktionen: daten.maFunktionen,
      medizinischZugriffe: daten.medizinischZugriffe,
      psaArtikel: daten.psaArtikel,
      psaBestellungen: daten.psaBestellungen,
      // 04.09.2026, ronde 7 — LES CORBEILLES SE VOIENT. Une pièce à la
      // corbeille qu'aucun écran ne liste est une pièce perdue avec une
      // cérémonie en plus : les deux listes sortent du magasin comme les autres.
      schulungenPapierkorb: daten.schulungenPapierkorb || [],
      kostenPapierkorb: daten.kostenPapierkorb || [],
      // 04.09.2026, ronde ABC — les trois corbeilles neuves (Dokumenttyp,
      // PSA-Artikel, PSA-Bestellung). Même leçon qu'au-dessus : une corbeille
      // qu'aucun écran ne lit est une perte avec une cérémonie en plus.
      dokumentTypenPapierkorb: daten.dokumentTypenPapierkorb || [],
      psaArtikelPapierkorb: daten.psaArtikelPapierkorb || [],
      psaBestellungenPapierkorb: daten.psaBestellungenPapierkorb || [],
      // 04.09.2026, ronde 7 — la marque « le report de l'année N a été
      // déclaré perdu ». L'écran ne pouvait pas la lire, donc pas la démentir.
      uebertragVerfallGebucht: daten.uebertragVerfallGebucht || {},
      urlaubVorlage: daten.urlaubVorlage || null,
      refresh,
      dokumentTypSpeichern: aktion((a) => verwaltungRepository.dokumentTypSpeichern(a)),
      dokumentTypLoeschen: aktion((a, b, g) => verwaltungRepository.dokumentTypLoeschen(a, b, g)),
      dokumentTypWiederherstellen: aktion((a) => verwaltungRepository.dokumentTypWiederherstellen(a)),
      dokumentTypEndgueltigLoeschen: aktion((a) => verwaltungRepository.dokumentTypEndgueltigLoeschen(a)),
      // 04.09.2026 — LE BOUTON EXISTAIT, LA PORTE EXISTAIT, LE HOOK NE LES
      // PRÉSENTAIT PAS L'UN À L'AUTRE (audit SZENARIEN, « fonctions sans
      // écran » n°176, verdict PARTIEL).
      // MESURÉ : `VerwaltungBereich.jsx` rend « ⚠ Pflicht » / « · » sur chaque
      // Dokumenttyp et appelle `vw.dokumentTypPflichtUmschalten(...)` ; les 23
      // autres actions étaient ici, celle-là non. `vw.dokumentTypPflichtUmschalten`
      // valait donc `undefined`, le `TypeError` tombait dans le
      // `catch (e) { toast(tt(e.message)) }` de l'écran, et le clic ne
      // produisait qu'un toast d'erreur. CONSÉQUENCE RÉELLE : la Verwaltung ne
      // pouvait PAS rendre un document obligatoire — c'est-à-dire pas armer le
      // blocage `planbar` J-30/J-7, la garde qui empêche d'envoyer sur un
      // chantier un homme dont le Schein a expiré. Un écran qui ment sur son
      // seul geste, exactement la famille « l'application ment à l'écran ».
      dokumentTypPflichtUmschalten: aktion((id, akteur, pflicht) => verwaltungRepository.dokumentTypPflichtUmschalten(id, akteur, pflicht)),
      dokumentSpeichern: aktion((a) => verwaltungRepository.dokumentSpeichern(a)),
      // 05.09.2026, S39 — le second argument (akteur, grund) traverse le hook.
      // Il ne le traversait pas : l'écran connaissait le nom de qui retire, le
      // passe-plat n'en prenait qu'un seul, et la ligne de Verlauf du retrait
      // repartait anonyme — le journal disait qu'un document médical avait
      // disparu sans jamais dire par qui.
      dokumentLoeschen: aktion((a, opts) => verwaltungRepository.dokumentLoeschen(a, opts)),
      // 05.09.2026, S39 — la purge de la pièce archivée (Art. 17 DSGVO).
      dokumentEndgueltigLoeschen: aktion((a) => verwaltungRepository.dokumentEndgueltigLoeschen(a)),
      // 04.09.2026, ronde 7 — LES QUATRE RETOURS. Sans ce passe-plat, la porte
      // est écrite, prouvée… et l'écran ne peut pas l'appeler (leçon
      // `dokumentTypPflichtUmschalten`, juste au-dessus : une porte absente du
      // hook vaut `undefined`, et le clic ne rend qu'un toast d'erreur).
      dokumentWiederherstellen: aktion((a) => verwaltungRepository.dokumentWiederherstellen(a)),
      dokumentPruefen: aktion((a) => verwaltungRepository.dokumentPruefen(a)),
      // n°483 : réclamer une pièce au porteur, depuis le radar ou depuis
      // l'Unterlagenkasten — les deux écrans où la Verwaltung voit le trou.
      dokumentAnfordern: aktion((a) => verwaltungRepository.dokumentAnfordern(a)), dokumenteAnfordern: aktion((a) => verwaltungRepository.dokumenteAnfordern(a)),
      urlaubVorlageSetzen: aktion((a) => verwaltungRepository.urlaubVorlageSetzen(a)),
      // 24.09.2026 — le retour de la Vorlage : sans ce passe-plat la porte est
      // écrite et l'écran ne peut pas l'appeler (leçon dokumentTypPflichtUmschalten).
      urlaubVorlageEntfernen: aktion((a) => verwaltungRepository.urlaubVorlageEntfernen(a)),
      uebertragVerfallBuchen: aktion((a) => verwaltungRepository.uebertragVerfallBuchen(a)),
      uebertragVerfallAufheben: aktion((a) => verwaltungRepository.uebertragVerfallAufheben(a)),
      standardTypenSicherstellen: aktion(() => verwaltungRepository.standardTypenSicherstellen()),
      dokumentTypenDublettenZusammenfuehren: aktion(() => verwaltungRepository.dokumentTypenDublettenZusammenfuehren()),
      medizinischOeffnen: aktion((a) => verwaltungRepository.medizinischOeffnen(a)),
      personalakteTrennen: aktion(() => verwaltungRepository.personalakteTrennen()),
      // 03.09.2026 — LE DÉCLENCHEUR D'ÉCHÉANCE, sorti du `useEffect` de
      // l'onglet « Dokumente & Scheine » : il partait seulement si quelqu'un
      // ouvrait cet écran-là. Il est appelé au chargement de la Verwaltung,
      // et il est idempotent par jour (voir `dokumentAblaufMelden`).
      dokumentAblaufMelden: aktion((a) => verwaltungRepository.dokumentAblaufMelden(a)),
      schulungSpeichern: aktion((a) => verwaltungRepository.schulungSpeichern(a)),
      schulungLoeschen: aktion((a, opts) => verwaltungRepository.schulungLoeschen(a, opts)),
      schulungWiederherstellen: aktion((a) => verwaltungRepository.schulungWiederherstellen(a)),
      // 02.09.2026, agents (R04, n°227) : la correction manuelle porte le nom
      // de qui l'a faite — l'écran le passe, le repository l'écrit et le trace.
      urlaubSpeichern: aktion((maId, konto, akteur) => verwaltungRepository.urlaubSpeichern(maId, konto, akteur)),
      // 03.09.2026, Q22 — LA PORTE DE PREMIÈRE LECTURE. `urlaubSpeichern` est la
      // porte du FORMULAIRE ; celle-ci fait la même bascule d'année sans qu'un
      // humain saisisse quoi que ce soit, pour qu'un compte resté sur l'année
      // d'avant porte ses jours DÉJÀ PRIS avant que l'écran n'affiche un solde.
      // Sans ce passe-plat, la porte du repository était écrite et prouvée mais
      // aucun écran ne pouvait l'appeler : six jours de congé pris restaient
      // invisibles au solde — de l'argent.
      urlaubJahrUebernehmen: aktion((maId, jahr, akteur) => verwaltungRepository.urlaubJahrUebernehmen(maId, jahr, akteur)),
      kostenSpeichern: aktion((a) => verwaltungRepository.kostenSpeichern(a)),
      kostenLoeschen: aktion((a, opts) => verwaltungRepository.kostenLoeschen(a, opts)),
      kostenWiederherstellen: aktion((a) => verwaltungRepository.kostenWiederherstellen(a)),
      funktionenSetzen: aktion((maId, fn) => verwaltungRepository.funktionenSetzen(maId, fn)),
      psaArtikelSpeichern: aktion((a) => verwaltungRepository.psaArtikelSpeichern(a)),
      psaArtikelLoeschen: aktion((a, opts) => verwaltungRepository.psaArtikelLoeschen(a, opts)),
      psaArtikelWiederherstellen: aktion((a) => verwaltungRepository.psaArtikelWiederherstellen(a)),
      psaBestellungSpeichern: aktion((b) => verwaltungRepository.psaBestellungSpeichern(b)),
      psaBestellungLiefern: aktion((id) => verwaltungRepository.psaBestellungLiefern(id)),
      psaBestellungStand: aktion((a) => verwaltungRepository.psaBestellungStand(a)),
      psaBestellungPapier: aktion((a) => verwaltungRepository.psaBestellungPapier(a)),
      psaBestellungLoeschen: aktion((id, opts) => verwaltungRepository.psaBestellungLoeschen(id, opts)),
      psaBestellungWiederherstellen: aktion((a) => verwaltungRepository.psaBestellungWiederherstellen(a)),
      psaLieferungStornieren: aktion((a) => verwaltungRepository.psaLieferungStornieren(a)),
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q.data, q.isLoading, fq.data, fq.isError]);
  // M10-B4 (04.12.2026) — UNE RELECTURE TOMBÉE SE DIT. Une relecture qui échoue garde q.data et q.isLoading :
  // le memo ci-dessus ne se refait pas, et l'objet rendu gardait lesefehler: false / fehler: null alors que
  // react-query est en erreur (et que lesefehlerMelden(true) a levé le drapeau global). L'état de lecture est
  // donc reposé ici, sur ses propres dépendances ; tout le reste est l'objet d'avant, inchangé.
  // Banc : b4-verwaltung-lesefehler-refetch-browser.
  const abgelehnt = useAbgelehnt(VERWALTUNG_KEY, buero && ohneWert);
  const lesefehler = q.isError === true, fehler = q.isError ? (q.error || null) : null;
  return useMemo(() => mitAblehnung(vw.lesefehler === lesefehler && vw.fehler === fehler ? vw
    : { ...vw, lesefehler, fehler, ...(leseAn ? { leseOhneDaten: lesefehler && q.data === undefined } : {}) }, abgelehnt),
  [vw, lesefehler, fehler, leseAn, q.data, abgelehnt]);
}
