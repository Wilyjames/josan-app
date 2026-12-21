// ============================================================
//  TAGESBERICHT — LES HOOKS DE DONNÉES (lot A3, 24.11.2026, SUIVI 1065n).
//  TanStack Query autour de repository.js, comme la maison (koordination/hooks.js…), avec le
//  client de l'app NOMMÉ (`useQuery(…, queryClient)`) : l'écran se rend aussi hors Provider
//  (bancs), comme kraftstoff/LeitstandAnfragen.jsx et einsatzsteuerung/useWaOhne.js.
//
//    useBericht(profil, von, bis) → { bericht, laedt, fehler, neuLaden }
//    useTagSpeichern()            → { speichern({ datum, tag, version }), laeuft, fehler, zuruecksetzen }
//    useTeam(von, bis)            → { team, laedt, fehler, neuLaden }
//    useStamm()                   → { stamm, laedt, fehler, neuLaden, schreiben(ops), laeuft, schreibFehler }
//    useStand(von, bis)           → { stand, laedt, fehler, neuLaden }                       (lot 5, QM et leitung)
//    useErinnern()                → { erinnern({ profil, email, tage, absender }), vermerken({ id, kanal }), laeuft, fehler }   (lot 5 ; vermerken : FIX5)
//      `erinnern` ne lève jamais : { id, text, kanal } ou { fehler, code } ; après chaque essai (accepté ou
//      refusé : « Heute schon erinnert », jours plus ouverts…), le stand est relu.
//    useHinweis({ an })           → { hinweis, laedt, fehler, bestaetigen(fassung, text), laeuft, bestaetigenFehler }   (A+2 ; r2 : le couple)
//      `an` faux (clé tagesbericht:datenschutz AUS, lecture d'un autre) : AUCUNE requête ; « Verstanden » pose la
//      réponse du serveur dans le cache (la carte part sans relecture).
//    useHinweisAngaben({ an })    → { angaben, laedt, fehler, neuLaden, schreiben({ felder, version }), laeuft }   (A+2b)
//      `an` faux : AUCUNE requête. `schreiben` ne lève jamais : Angaben ou { fehler, code } ; un accepté pose la réponse
//      dans le cache et relit le Hinweis (Fassung neuve) ; un conflit (PT409 → KONFLIKT_CODE) ne relit RIEN de lui-même :
//      l'éditeur offre « Neu laden » (= neuLaden), pour que la saisie en cours ne disparaisse pas sans un geste.
//    useAuskunft(jahr, { an })    → { auskunft, laedt, fehler, neuLaden }   (A+2 ; jahr null = le sommaire ; toujours soi)
//    auskunftHolen(jahr)          → la même réponse, hors rendu (le téléchargement Art. 20) : AuskunftJahr | { fehler, code }
//    useSchwaerzen()              → { schwaerzen({ profil, datum, thema_id, feld, version }), laeuft, fehler }   (A+2)
//      ne lève jamais : Tag ou { fehler, code } ; après un accepté ET après un 40001, le rapport et l'Auskunft
//      sont relus (la version neuve) ; un 22023/42501 ne relit rien.
//    useVorschlag(datum, { an })  → { vorschlag, laedt, fehler, neuLaden }   (F2 ; `an` faux : AUCUNE requête ; soi seul)
//    useHerkunft(datum, { an })   → { herkunft, laedt, fehler, setzen({ thema_id, feld, wert }), abwaehlen(aus) }   (F2)
//      `setzen` et `abwaehlen` ne lèvent jamais : la réponse du serveur ou { fehler, code } ; après une marque posée,
//      la provenance du jour est relue ; après l'opposition (Art. 21), le Vorschlag aussi.
//
//    useLernen(von, bis, { an })  → { quellen, entscheide, laedt, fehler, neuLaden, annehmen(args), ablehnen(args), laeuft }   (G3)
//      `an` faux (clé tagesbericht:lernen AUS) : AUCUNE requête. Les deux gestes ne lèvent jamais ; après un accepté,
//      les décisions, le référentiel et les sources sont relus (la tâche neuve apparaît au Stamm).
//  D2 (étape D, clé tagesbericht:vertretung — contrat D1, voir repository.js ; LES hooks de l'étape D, D3 compris) :
//    useVertretung(von, bis, { an })      → { vertretung, laedt, fehler, neuLaden }        (soi)
//    useVertretungsplan(von, bis, { an }) → { plan, laedt, fehler, neuLaden }              (leitung)
//    useFensterSchreiben()  → { schreiben({ fenster, version }), laeuft, fehler }
//    useKannNicht()         → { kannNicht({ funktion_id, datum, zurueck }), laeuft, fehler }   (zurueck = archiver)
//    useRang()              → { rangSetzen(zuordnung, rang), geteiltSetzen(funktion, geteilt), laeuft, fehler }
//      `an` faux (tagesberichtVertretungAn() faux) : AUCUNE requête, une clé de cache à part. Les écritures ne lèvent
//      jamais (la donnée ou { fehler, code }) ; après un accepté ET après un conflit (PT409 → KONFLIKT_CODE), la Vertretung, le plan et le
//      rapport sont relus (un rang ou la case « geteilt » : tout le module) ; un 22023/42501 ne relit rien.
//
//  `fehler` vaut `{ fehler, code }` (le message allemand du serveur, le SQLSTATE) ou null.
//  `speichern` et `schreiben` ne lèvent jamais : ils rendent la donnée du serveur, ou `{ fehler, code }`.
//  Après une écriture acceptée — et après un 40001, pour que l'écran relise la version neuve —
//  les lectures du Tagesbericht sont invalidées (["tagesbericht", …]). Un refus 22023/42501 ne
//  relit rien : rien n'a changé au serveur.
//  Les clés de cache ne portent pas le compte : le cache entier est vidé à chaque changement
//  d'identité (data/queryClient.js, cacheIdentitaet).
// ============================================================
import { useCallback } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { queryClient } from "../../data/queryClient.js";
import { tagesberichtRepository, lernenRepository, vertretungRepository, istFehler, KONFLIKT_CODE, zieleRepository } from "./repository.js";
import { dialogRepository } from "./dialogRepository.js";   // B · Dialog (k97p n° 16 : en tête, import/first)

/** La racine de toutes les clés du module. */
export const TB_SCHLUESSEL = Object.freeze(["tagesbericht"]);
export const berichtSchluessel = (profil, von, bis) => ["tagesbericht", "bericht", profil || "ich", von || "", bis || ""];
export const teamSchluessel = (von, bis) => ["tagesbericht", "team", von || "", bis || ""];
export const stammSchluessel = () => ["tagesbericht", "stamm"];
export const standSchluessel = (von, bis) => ["tagesbericht", "stand", von || "", bis || ""];
export const hinweisSchluessel = () => ["tagesbericht", "hinweis"];
export const angabenSchluessel = () => ["tagesbericht", "hinweis_angaben"];
export const auskunftSchluessel = (jahr) => ["tagesbericht", "auskunft", jahr == null ? "summe" : String(jahr)];
export const lernQuellenSchluessel = (von, bis) => ["tagesbericht", "lernen", "quellen", von || "", bis || ""];
export const lernEntscheideSchluessel = () => ["tagesbericht", "lernen", "entscheide"];
/** D2 : éteint (`an` faux), une clé à part, jamais celle d'une période (la racine en tête, lue par echtzeit-karte). */
export const vertretungSchluessel = (von, bis, an = true) => ["tagesbericht", "vertretung", ...(an ? [von || "", bis || ""] : ["aus"])];
export const vertretungsplanSchluessel = (von, bis, an = true) => ["tagesbericht", "vertretungsplan", ...(an ? [von || "", bis || ""] : ["aus"])];
export const vorratSchluessel = () => ["tagesbericht", "vorrat"];
export const vorschlagSchluessel = (datum) => ["tagesbericht", "vorschlag", datum || ""];
export const herkunftSchluessel = (datum) => ["tagesbericht", "herkunft", datum || ""];

/** Un refus devient une erreur de requête, qui garde `fehler` et `code`. */
function alsFehler(r) { return Object.assign(new Error(r.fehler), { fehler: r.fehler, code: r.code ?? null, ohneNetz: !!r.ohneNetz }); }
const lesenOderWerfen = (fn) => async () => { const r = await fn(); if (istFehler(r)) throw alsFehler(r); return r; };
/** Ce que l'écran lit d'une erreur. */
function fehlerVon(e) {
  if (!e) return null;
  return { fehler: e.fehler || e.message || "Tagesbericht konnte nicht geladen werden.", code: e.code ?? null, ...(e.ohneNetz ? { ohneNetz: true } : {}) };
}
// Un refus du serveur ne se rejoue pas (droit, saisie, version) ; une chute du réseau, deux fois.
const nochmal = (n, e) => !!(e && e.ohneNetz) && n < 2;

/** Relire le Tagesbericht (rapports et équipe ; `alles` : le référentiel aussi). */
export function tagesberichtNeuLaden({ alles = false } = {}, client = queryClient) {
  const fertig = () => {};
  const warn = (e) => console.warn("[tagesbericht] Auffrischung", e);
  if (alles) return client.invalidateQueries({ queryKey: TB_SCHLUESSEL }).then(fertig, warn);
  return Promise.all([
    client.invalidateQueries({ queryKey: ["tagesbericht", "bericht"] }),
    client.invalidateQueries({ queryKey: ["tagesbericht", "team"] }),
  ]).then(fertig, warn);
}

function leseErgebnis(q) {
  return { laedt: q.isLoading, fehler: fehlerVon(q.error), neuLaden: () => q.refetch() };
}

/** Le rapport d'une personne (`profil` null = soi) sur la période `von`–`bis` (« YYYY-MM-DD »). */
export function useBericht(profil, von, bis) {
  const q = useQuery({
    queryKey: berichtSchluessel(profil, von, bis),
    queryFn: lesenOderWerfen(() => tagesberichtRepository.lesen({ profil: profil || null, von, bis })),
    enabled: !!von && !!bis,
    retry: nochmal,
  }, queryClient);
  return { bericht: q.data || null, ...leseErgebnis(q) };
}

/** Écrire un jour. `speichern` rend le Tag (version neuve) ou `{ fehler, code }` ; 40001 → relecture. */
export function useTagSpeichern() {
  const m = useMutation({
    mutationFn: (args) => lesenOderWerfen(() => tagesberichtRepository.tagSchreiben(args || {}))(),
    onSuccess: () => tagesberichtNeuLaden(),
    onError: (e) => (e && e.code === KONFLIKT_CODE ? tagesberichtNeuLaden() : undefined),
  }, queryClient);
  const { mutateAsync, reset } = m;
  const speichern = useCallback(({ datum, tag, version = null } = {}) =>
    mutateAsync({ datum, tag, version }).then((r) => r, (e) => fehlerVon(e)), [mutateAsync]);
  return { speichern, laeuft: m.isPending, fehler: fehlerVon(m.error), zuruecksetzen: reset };
}

/** Le tableau d'équipe (GF) sur la période. */
export function useTeam(von, bis) {
  const q = useQuery({
    queryKey: teamSchluessel(von, bis),
    queryFn: lesenOderWerfen(() => tagesberichtRepository.team({ von, bis })),
    enabled: !!von && !!bis,
    retry: nochmal,
  }, queryClient);
  return { team: q.data || null, ...leseErgebnis(q) };
}

/** Le référentiel (GF) : lecture et écriture en bloc. Une écriture acceptée relit tout le module. */
export function useStamm() {
  const q = useQuery({
    queryKey: stammSchluessel(),
    queryFn: lesenOderWerfen(() => tagesberichtRepository.stammLesen()),
    retry: nochmal,
  }, queryClient);
  const m = useMutation({
    mutationFn: (ops) => lesenOderWerfen(() => tagesberichtRepository.stammSchreiben(ops))(),
    onSuccess: () => tagesberichtNeuLaden({ alles: true }),
  }, queryClient);
  const { mutateAsync } = m;
  const schreiben = useCallback((ops) => mutateAsync(ops).then((r) => r, (e) => fehlerVon(e)), [mutateAsync]);
  return { stamm: q.data || null, ...leseErgebnis(q), schreiben, laeuft: m.isPending, schreibFehler: fehlerVon(m.error) };
}

/** Lot 5 · le stand de saisie (QM, leitung) sur la période. */
export function useStand(von, bis) {
  const q = useQuery({
    queryKey: standSchluessel(von, bis),
    queryFn: lesenOderWerfen(() => tagesberichtRepository.standLesen({ von, bis })),
    enabled: !!von && !!bis,
    retry: nochmal,
  }, queryClient);
  return { stand: q.data || null, ...leseErgebnis(q) };
}

/** Lot 5 · rappeler (serveur, puis Team au nom de l'expéditeur, puis canal). Le stand est relu après chaque essai. */
export function useErinnern() {
  const m = useMutation({
    // le refus reste une DONNÉE ({ fehler, code, id?, kanal? }) : il garde l'id et le canal d'un Team en échec
    mutationFn: (args) => tagesberichtRepository.erinnern(args || {}),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["tagesbericht", "stand"] }).then(() => {}, (e) => console.warn("[tagesbericht] Auffrischung", e)),
  }, queryClient);
  // FIX5 (C2) · « Erneut versuchen » : vermerker le canal d'un rappel (l'issue de l'envoi), puis relire le stand
  const v = useMutation({
    mutationFn: (args) => tagesberichtRepository.erinnerungVermerken(args || {}),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["tagesbericht", "stand"] }).then(() => {}, (e) => console.warn("[tagesbericht] Auffrischung", e)),
  }, queryClient);
  const { mutateAsync } = m;
  const { mutateAsync: vermerkenAsync } = v;
  const erinnern = useCallback((args) => mutateAsync(args).then((r) => r, (e) => fehlerVon(e)), [mutateAsync]);
  const vermerken = useCallback((args) => vermerkenAsync(args).then((r) => r, (e) => fehlerVon(e)), [vermerkenAsync]);
  const fehler = istFehler(m.data) ? m.data : fehlerVon(m.error);
  return { erinnern, vermerken, laeuft: m.isPending || v.isPending, fehler };
}

// ---- A+2 · Datenschutz ----

/** Le Datenschutzhinweis de soi. `an` faux : rien n'est demandé au serveur. */
export function useHinweis({ an = true } = {}) {
  const q = useQuery({
    queryKey: hinweisSchluessel(),
    queryFn: lesenOderWerfen(() => tagesberichtRepository.hinweisLesen()),
    enabled: !!an,
    retry: nochmal,
  }, queryClient);
  const m = useMutation({
    // r2 : le couple (fassung en base, version du texte) ; un nombre seul = l'appel d'avant r2 (le repository y met la version du code)
    mutationFn: (a) => lesenOderWerfen(() => (a && typeof a === "object"
      ? tagesberichtRepository.hinweisBestaetigen(a.fassung, a.text)
      : tagesberichtRepository.hinweisBestaetigen(a)))(),
    onSuccess: (r) => {
      queryClient.setQueryData(hinweisSchluessel(), r);
      queryClient.invalidateQueries({ queryKey: ["tagesbericht", "auskunft"] }).then(() => {}, () => {});
    },
  }, queryClient);
  const { mutateAsync } = m;
  const bestaetigen = useCallback((fassung, text) => mutateAsync(text === undefined ? fassung : { fassung, text })
    .then((r) => r, (e) => fehlerVon(e)), [mutateAsync]);
  return { hinweis: q.data || null, ...leseErgebnis(q), bestaetigen, laeuft: m.isPending, bestaetigenFehler: fehlerVon(m.error) };
}

/** A+2b · les Angaben du Datenschutzhinweis (Art. 13) ; `schreiben` pour la leitung. `an` faux : rien n'est demandé. */
export function useHinweisAngaben({ an = true } = {}) {
  const q = useQuery({
    queryKey: angabenSchluessel(),
    queryFn: lesenOderWerfen(() => tagesberichtRepository.hinweisAngabenLesen()),
    enabled: !!an,
    retry: nochmal,
  }, queryClient);
  const m = useMutation({
    mutationFn: (args) => lesenOderWerfen(() => tagesberichtRepository.hinweisAngabenSchreiben(args || {}))(),
    onSuccess: (r) => {
      queryClient.setQueryData(angabenSchluessel(), r);
      queryClient.invalidateQueries({ queryKey: hinweisSchluessel() }).then(() => {}, () => {});
    },
  }, queryClient);
  const { mutateAsync } = m;
  const schreiben = useCallback((args) => mutateAsync(args || {}).then((r) => r, (e) => fehlerVon(e)), [mutateAsync]);
  return { angaben: q.data || null, ...leseErgebnis(q), schreiben, laeuft: m.isPending };
}

/** L'Auskunft de soi : `jahr` null = le sommaire ; sinon les jours de l'année. `an` faux : rien n'est demandé. */
export function useAuskunft(jahr = null, { an = true } = {}) {
  const q = useQuery({
    // éteint : une clé à part (jamais celle du sommaire, que `jahr` null désignerait aussi)
    queryKey: auskunftSchluessel(an ? jahr : "aus"),
    queryFn: lesenOderWerfen(() => tagesberichtRepository.auskunft({ jahr })),
    enabled: !!an,
    retry: nochmal,
  }, queryClient);
  return { auskunft: q.data || null, ...leseErgebnis(q) };
}

/** L'Auskunft d'une année hors rendu (le fichier Art. 20) : la réponse du cache, sinon du serveur. Ne lève jamais. */
export function auskunftHolen(jahr, client = queryClient) {
  return client.fetchQuery({ queryKey: auskunftSchluessel(jahr), queryFn: lesenOderWerfen(() => tagesberichtRepository.auskunft({ jahr })) })
    .then((r) => r, (e) => fehlerVon(e));
}

/** Schwärzen (Art. 17). Après un accepté — et après un 40001, pour relire la version neuve — le rapport, l'équipe
 *  et l'Auskunft sont relus. */
export function useSchwaerzen() {
  const neu = () => Promise.all([
    tagesberichtNeuLaden(),
    queryClient.invalidateQueries({ queryKey: ["tagesbericht", "auskunft"] }),
  ]).then(() => {}, (e) => console.warn("[tagesbericht] Auffrischung", e));
  const m = useMutation({
    mutationFn: (args) => lesenOderWerfen(() => tagesberichtRepository.schwaerzen(args || {}))(),
    onSuccess: neu,
    onError: (e) => (e && e.code === KONFLIKT_CODE ? neu() : undefined),
  }, queryClient);
  const { mutateAsync } = m;
  const schwaerzen = useCallback((args) => mutateAsync(args || {}).then((r) => r, (e) => fehlerVon(e)), [mutateAsync]);
  return { schwaerzen, laeuft: m.isPending, fehler: fehlerVon(m.error) };
}

// ---- G3 · Lernen ----

/** G3 · les sources des propositions (`von`–`bis`) et les décisions ; les deux gestes de la GF. `an` faux : rien. */
export function useLernen(von, bis, { an = true } = {}) {
  const qQuellen = useQuery({
    queryKey: lernQuellenSchluessel(von, bis),
    queryFn: lesenOderWerfen(() => lernenRepository.quellen({ von, bis })),
    enabled: !!an && !!von && !!bis,
    retry: nochmal,
  }, queryClient);
  const qEntscheide = useQuery({
    queryKey: lernEntscheideSchluessel(),
    queryFn: lesenOderWerfen(() => lernenRepository.lesen()),
    enabled: !!an,
    retry: nochmal,
  }, queryClient);
  const neu = () => Promise.all([
    queryClient.invalidateQueries({ queryKey: ["tagesbericht", "lernen"] }),
    queryClient.invalidateQueries({ queryKey: stammSchluessel() }),
  ]).then(() => {}, (e) => console.warn("[tagesbericht] Auffrischung", e));
  const mAn = useMutation({ mutationFn: (args) => lesenOderWerfen(() => lernenRepository.annehmen(args || {}))(), onSuccess: neu }, queryClient);
  const mAb = useMutation({ mutationFn: (args) => lesenOderWerfen(() => lernenRepository.ablehnen(args || {}))(), onSuccess: neu }, queryClient);
  const { mutateAsync: an1 } = mAn;
  const { mutateAsync: ab1 } = mAb;
  const annehmen = useCallback((args) => an1(args).then((r) => r, (e) => fehlerVon(e)), [an1]);
  const ablehnen = useCallback((args) => ab1(args).then((r) => r, (e) => fehlerVon(e)), [ab1]);
  return {
    quellen: qQuellen.data || null,
    entscheide: qEntscheide.data || null,
    laedt: qQuellen.isLoading || qEntscheide.isLoading,
    fehler: fehlerVon(qQuellen.error) || fehlerVon(qEntscheide.error),
    neuLaden: () => Promise.all([qQuellen.refetch(), qEntscheide.refetch()]),
    annehmen, ablehnen, laeuft: mAn.isPending || mAb.isPending,
  };
}

// ---- D2 · Vertretung (clé tagesbericht:vertretung) ----

/** Relire ce que l'étape D montre : ma Vertretung, le plan, et le rapport (le serveur y calcule vertretung_aktiv).
 *  Audit lot C (28.11) : une fenêtre posée ou un « Kann nicht » change aussi ce que lisent l'Übergabe (D4 : mes
 *  fenêtres, « Für dich »), « Gelesen » et la Rückgabe, montées sur le même écran — relues aussi (une requête éteinte
 *  ou absente n'est que marquée périmée : rien n'est demandé de plus). */
export function vertretungNeuLaden(client = queryClient) {
  return Promise.all([
    client.invalidateQueries({ queryKey: ["tagesbericht", "vertretung"] }),
    client.invalidateQueries({ queryKey: ["tagesbericht", "vertretungsplan"] }),
    client.invalidateQueries({ queryKey: ["tagesbericht", "bericht"] }),
    client.invalidateQueries({ queryKey: ["tagesbericht", "uebergabe"] }),
    client.invalidateQueries({ queryKey: ["tagesbericht", "uebergabe_quittung"] }),
    client.invalidateQueries({ queryKey: ["tagesbericht", "rueckgabe"] }),
  ]).then(() => {}, (e) => console.warn("[tagesbericht] Auffrischung", e));
}

/** Mes jours « zu vertreten », mes fenêtres, mes « Kann nicht » (soi). `an` faux : rien n'est demandé. */
export function useVertretung(von, bis, { an = true } = {}) {
  const q = useQuery({
    queryKey: vertretungSchluessel(von, bis, !!an),
    queryFn: lesenOderWerfen(() => vertretungRepository.lesen({ von, bis })),
    enabled: !!an && !!von && !!bis,
    retry: nochmal,
  }, queryClient);
  return { vertretung: q.data || null, ...leseErgebnis(q) };
}

/** Le Vertretungsplan (leitung). `an` faux : rien n'est demandé. */
export function useVertretungsplan(von, bis, { an = true } = {}) {
  const q = useQuery({
    queryKey: vertretungsplanSchluessel(von, bis, !!an),
    queryFn: lesenOderWerfen(() => vertretungRepository.planLesen({ von, bis })),
    enabled: !!an && !!von && !!bis,
    retry: nochmal,
  }, queryClient);
  return { plan: q.data || null, ...leseErgebnis(q) };
}

/** Une écriture de l'étape D : relit après un accepté et après un conflit (KONFLIKT_CODE) ; ne lève jamais. */
function useVertretungSchreiben(fn, neu = () => vertretungNeuLaden()) {
  const m = useMutation({
    mutationFn: (args) => lesenOderWerfen(() => fn(args))(),
    onSuccess: neu,
    onError: (e) => (e && e.code === KONFLIKT_CODE ? neu() : undefined),
  }, queryClient);
  const { mutateAsync } = m;
  const los = useCallback((args) => mutateAsync(args).then((r) => r, (e) => fehlerVon(e)), [mutateAsync]);
  return { los, laeuft: m.isPending, fehler: fehlerVon(m.error) };
}

/** « Ich bin abwesend » (ou la leitung pour quiconque) : poser, déplacer, archiver une fenêtre. */
export function useFensterSchreiben() {
  const { los, laeuft, fehler } = useVertretungSchreiben((args) => vertretungRepository.fensterSchreiben(args || {}));
  return { schreiben: los, laeuft, fehler };
}

/** « Kann nicht vertreten » (sans motif). */
export function useKannNicht() {
  const { los, laeuft, fehler } = useVertretungSchreiben((args) => vertretungRepository.kannNicht(args || {}));
  return { kannNicht: los, laeuft, fehler };
}

/** Le rang d'un remplaçant, la case « geteilte Funktion » (référentiel, leitung) : tout le module est relu. */
export function useRang() {
  const alles = () => tagesberichtNeuLaden({ alles: true });
  const r = useVertretungSchreiben(({ zuordnung, rang } = {}) => vertretungRepository.rangSetzen(zuordnung, rang), alles);
  const g = useVertretungSchreiben(({ funktion, geteilt } = {}) => vertretungRepository.geteiltSetzen(funktion, geteilt), alles);
  const rangLos = r.los, geteiltLos = g.los;
  const rangSetzen = useCallback((zuordnung, rang) => rangLos({ zuordnung, rang }), [rangLos]);
  const geteiltSetzen = useCallback((funktion, geteilt) => geteiltLos({ funktion, geteilt }), [geteiltLos]);
  return { rangSetzen, geteiltSetzen, laeuft: r.laeuft || g.laeuft, fehler: r.fehler || g.fehler };
}

/** C1 · la réserve de la KW en cours (soi). `an` faux (clé tagesbericht:vorrat AUS) : rien n'est demandé au serveur.
 *  Relue avec le rapport (préfixe « tagesbericht ») ; aucune cloche, aucune pastille : une lecture, c'est tout. */
export function useVorrat({ an = true } = {}) {
  const q = useQuery({
    queryKey: vorratSchluessel(),
    queryFn: lesenOderWerfen(() => tagesberichtRepository.vorratLesen()),
    enabled: !!an,
    retry: nochmal,
  }, queryClient);
  return { vorrat: q.data || null, ...leseErgebnis(q) };
}

// ============================================================
//  B · DIALOG (étape B, clé tagesbericht:dialog). Mêmes règles que plus haut : le client de l'app NOMMÉ, un refus
//  devient `{ fehler, code }`, rien ne lève.
//    useDialog(profil, von, bis, { an })  → { dialog, laedt, fehler, neuLaden }   (an = false : aucune requête)
//    usePunkteOffen({ an })               → { offen, laedt, fehler, neuLaden }     (leitung)
//    useDialogAktion()                    → { ausfuehren(name, args), laeuft }     (rend la donnée ou { fehler, code })
//  Après une action acceptée (ou refusée : l'état a pu changer ailleurs), le dialogue, les points ouverts ET les
//  rapports sont relus (une Weitergabe acceptée change les tâches du jour).
// ============================================================
//  (dialogRepository : importé en tête du fichier, avec les autres — remarque k97p n° 16, import/first)

export const dialogSchluessel = (profil, von, bis) => ["tagesbericht", "dialog", profil || "ich", von || "", bis || ""];
export const punkteSchluessel = () => ["tagesbericht", "punkte"];
const DIALOG_AKTIONEN = Object.freeze(["schreiben", "korrigieren", "zuruecknehmen", "gelesen", "punktSetzen", "punktZurueckziehen",
  "punktErledigen", "weitergabeAnbieten", "weitergabeEntscheiden", "weitergabeZurueckziehen"]);

/** Le dialogue d'un rapport sur la période. `an` faux (clé AUS) : la requête ne part pas. */
export function useDialog(profil, von, bis, { an = true } = {}) {
  const q = useQuery({
    queryKey: dialogSchluessel(profil, von, bis),
    queryFn: lesenOderWerfen(() => dialogRepository.lesen({ profil: profil || null, von, bis })),
    enabled: !!an && !!von && !!bis,
    retry: nochmal,
  }, queryClient);
  return { dialog: q.data || null, ...leseErgebnis(q) };
}

/** Les points « Braucht GF » ouverts (leitung). */
export function usePunkteOffen({ an = true } = {}) {
  const q = useQuery({
    queryKey: punkteSchluessel(),
    queryFn: lesenOderWerfen(() => dialogRepository.punkteOffen()),
    enabled: !!an,
    retry: nochmal,
  }, queryClient);
  return { offen: q.data || null, ...leseErgebnis(q) };
}

/** Relire le dialogue, les points et les rapports. */
export function dialogNeuLaden(client = queryClient) {
  const warn = (e) => console.warn("[tagesbericht] Auffrischung", e);
  return Promise.all([
    client.invalidateQueries({ queryKey: ["tagesbericht", "dialog"] }),
    client.invalidateQueries({ queryKey: punkteSchluessel() }),
    client.invalidateQueries({ queryKey: ["tagesbericht", "bericht"] }),
  ]).then(() => {}, warn);
}

/** Une action du dialogue par son nom (méthode de dialogRepository). « gelesen » ne relit que le dialogue. */
export function useDialogAktion() {
  const m = useMutation({
    mutationFn: ({ name, args }) => {
      if (!DIALOG_AKTIONEN.includes(name)) return Promise.resolve({ fehler: "Aktion unbekannt", code: "22023" });
      return dialogRepository[name](args || {});
    },
    onSettled: (_r, _e, v) => (v && v.name === "gelesen"
      ? queryClient.invalidateQueries({ queryKey: ["tagesbericht", "dialog"] }).then(() => {}, () => {})
      : dialogNeuLaden()),
  }, queryClient);
  const { mutateAsync } = m;
  const ausfuehren = useCallback((name, args) => mutateAsync({ name, args }).then((r) => r, (e) => fehlerVon(e)), [mutateAsync]);
  return { ausfuehren, laeuft: m.isPending };
}

// ============================================================
//  SECTION E · ZIELE (étape E1–E3, 25.11.2026). Mêmes règles que plus haut : `fehler` = { fehler, code } ou
//  null ; les écritures ne lèvent jamais ; une écriture acceptée relit les lectures E (["tagesbericht", "ziele"]).
//    useZiele(von, bis)        → { ziele, laedt, fehler, neuLaden }          (lecture : objectifs + ses Bezüge)
//    useZieleJauge(von, bis)   → { jauge, laedt, fehler, neuLaden }          (leitung)
//    useZieleSchreiben()       → { schreiben(ops), messpunkt(args), bezug(args), auszuege(args), laeuft }
//  Le cache vit sous la racine du module : un changement d'identité le vide (data/queryClient.js).
// ============================================================
export const zieleSchluessel = (von, bis) => ["tagesbericht", "ziele", "lesen", von || "", bis || ""];
export const jaugeSchluessel = (von, bis) => ["tagesbericht", "ziele", "jauge", von || "", bis || ""];

/** Relire les lectures E. */
export function zieleNeuLaden(client = queryClient) {
  return client.invalidateQueries({ queryKey: ["tagesbericht", "ziele"] }).then(() => {}, (e) => console.warn("[tagesbericht] Auffrischung", e));
}

export function useZiele(von, bis, { aktiv = true } = {}) {
  const q = useQuery({
    queryKey: zieleSchluessel(von, bis),
    queryFn: lesenOderWerfen(() => zieleRepository.zieleLesen({ von, bis })),
    enabled: !!aktiv && !!von && !!bis,
    retry: nochmal,
  }, queryClient);
  return { ziele: q.data || null, ...leseErgebnis(q) };
}

export function useZieleJauge(von, bis, { aktiv = true } = {}) {
  const q = useQuery({
    queryKey: jaugeSchluessel(von, bis),
    queryFn: lesenOderWerfen(() => zieleRepository.zieleJauge({ von, bis })),
    enabled: !!aktiv && !!von && !!bis,
    retry: nochmal,
  }, queryClient);
  return { jauge: q.data || null, ...leseErgebnis(q) };
}

/** Les écritures E : chacune rend la donnée du serveur ou { fehler, code } ; acceptée (ou 40001) → relecture E. */
export function useZieleSchreiben() {
  const m = useMutation({
    mutationFn: async ({ art, args }) => {
      const r = art === "ops" ? await zieleRepository.zieleSchreiben(args)
        : art === "messpunkt" ? await zieleRepository.messpunktSchreiben(args)
          : art === "bezug" ? await zieleRepository.zielbezugSchreiben(args)
            : await zieleRepository.hindernisAuszuege(args);
      return r;
    },
    onSettled: (r, _e, v) => {
      if (v && v.art === "auszuege") return undefined;
      if (!istFehler(r) || r.code === KONFLIKT_CODE) return zieleNeuLaden();
      return undefined;
    },
  }, queryClient);
  const { mutateAsync } = m;
  const lauf = useCallback((art, args) => mutateAsync({ art, args }).then((r) => r, (e) => fehlerVon(e)), [mutateAsync]);
  return {
    schreiben: useCallback((ops) => lauf("ops", ops), [lauf]),
    messpunkt: useCallback((args) => lauf("messpunkt", args), [lauf]),
    bezug: useCallback((args) => lauf("bezug", args), [lauf]),
    auszuege: useCallback((args) => lauf("auszuege", args), [lauf]),
    laeuft: m.isPending,
  };
}

// ============================================================
//  A+3 · DSGVO DES ÉTAPES (20261125310000). Mêmes règles que plus haut : rien ne lève.
//    useStufenSchwaerzen() → { schwaerzen({ objekt, id, feld, version }), laeuft }
//      rend { objekt, id, feld, geschwaerzt, durch, version } ou { fehler, code } ; après un accepté ET après un
//      conflit (version dépassée), l'Auskunft, le dialogue et les objectifs sont relus ; un 22023/42501 ne relit rien.
// ============================================================
import { dsgvoStufenRepository } from "./repository.js";

/** Relire ce qu'un Schwärzen d'étape change : l'Auskunft, le dialogue (B), les objectifs (E). */
export function stufenNeuLaden(client = queryClient) {
  const warn = (e) => console.warn("[tagesbericht] Auffrischung", e);
  return Promise.all([
    client.invalidateQueries({ queryKey: ["tagesbericht", "auskunft"] }),
    client.invalidateQueries({ queryKey: ["tagesbericht", "dialog"] }),
    client.invalidateQueries({ queryKey: ["tagesbericht", "ziele"] }),
  ]).then(() => {}, warn);
}

export function useStufenSchwaerzen() {
  const m = useMutation({
    mutationFn: (args) => dsgvoStufenRepository.stufenSchwaerzen(args || {}),
    onSettled: (r) => (!istFehler(r) || r.code === KONFLIKT_CODE ? stufenNeuLaden() : undefined),
  }, queryClient);
  const { mutateAsync } = m;
  const schwaerzen = useCallback((args) => mutateAsync(args || {}).then((r) => r, (e) => fehlerVon(e)), [mutateAsync]);
  return { schwaerzen, laeuft: m.isPending };
}

// ---- F2 · Vorschlag ----

/** Les sources du brouillon de soi pour `datum` (comptes seulement). `an` faux : rien n'est demandé au serveur. */
export function useVorschlag(datum, { an = true } = {}) {
  const q = useQuery({
    queryKey: vorschlagSchluessel(an ? datum : "aus"),
    queryFn: lesenOderWerfen(() => tagesberichtRepository.vorschlagLesen({ datum })),
    enabled: !!an && !!datum,
    retry: nochmal,
  }, queryClient);
  return { vorschlag: q.data || null, ...leseErgebnis(q) };
}

/** La provenance des champs de soi ce jour-là, la marque à poser, l'opposition. `an` faux : aucune requête. */
export function useHerkunft(datum, { an = true } = {}) {
  const q = useQuery({
    queryKey: herkunftSchluessel(an ? datum : "aus"),
    queryFn: lesenOderWerfen(() => tagesberichtRepository.herkunftLesen({ datum })),
    enabled: !!an && !!datum,
    retry: nochmal,
  }, queryClient);
  const relesen = (welche) => Promise.all(welche.map((k) => queryClient.invalidateQueries({ queryKey: ["tagesbericht", k] })))
    .then(() => {}, (e) => console.warn("[tagesbericht] Auffrischung", e));
  const m = useMutation({
    mutationFn: (args) => lesenOderWerfen(() => tagesberichtRepository.herkunftSetzen(args || {}))(),
    onSuccess: () => relesen(["herkunft"]),
  }, queryClient);
  const a = useMutation({
    mutationFn: (aus) => lesenOderWerfen(() => tagesberichtRepository.vorschlagAbwahl(aus))(),
    onSuccess: () => relesen(["vorschlag", "herkunft"]),
  }, queryClient);
  const { mutateAsync } = m;
  const { mutateAsync: abwahlAsync } = a;
  const setzen = useCallback(({ thema_id, feld, wert = null } = {}) =>
    mutateAsync({ datum, thema_id, feld, wert }).then((r) => r, (e) => fehlerVon(e)), [mutateAsync, datum]);
  const abwaehlen = useCallback((aus) => abwahlAsync(aus).then((r) => r, (e) => fehlerVon(e)), [abwahlAsync]);
  return { herkunft: (q.data && q.data.herkunft) || null, ...leseErgebnis(q), setzen, abwaehlen, laeuft: m.isPending || a.isPending };
}
