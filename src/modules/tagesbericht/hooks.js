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
//    useErinnern()                → { erinnern({ profil, email, tage, absender }), laeuft, fehler }   (lot 5)
//      `erinnern` ne lève jamais : { id, text, kanal } ou { fehler, code } ; après chaque essai (accepté ou
//      refusé : « Heute schon erinnert », jours plus ouverts…), le stand est relu.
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
import { tagesberichtRepository, istFehler, KONFLIKT_CODE, zieleRepository } from "./repository.js";

/** La racine de toutes les clés du module. */
export const TB_SCHLUESSEL = Object.freeze(["tagesbericht"]);
export const berichtSchluessel = (profil, von, bis) => ["tagesbericht", "bericht", profil || "ich", von || "", bis || ""];
export const teamSchluessel = (von, bis) => ["tagesbericht", "team", von || "", bis || ""];
export const stammSchluessel = () => ["tagesbericht", "stamm"];
export const standSchluessel = (von, bis) => ["tagesbericht", "stand", von || "", bis || ""];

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
  const { mutateAsync } = m;
  const erinnern = useCallback((args) => mutateAsync(args).then((r) => r, (e) => fehlerVon(e)), [mutateAsync]);
  const fehler = istFehler(m.data) ? m.data : fehlerVon(m.error);
  return { erinnern, laeuft: m.isPending, fehler };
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
import { dialogRepository } from "./dialogRepository.js";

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
