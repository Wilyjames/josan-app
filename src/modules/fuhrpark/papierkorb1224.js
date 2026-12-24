// ============================================================
//  LE PAPIERKORB DU FUHRPARK (24.12.2026, JUMEAU-3).
//  Quatre suppressions partaient sans retour : une police, une ligne de Kfz-Kosten, une pièce du Fahrzeugpostfach, une
//  voiture avec ses périodes, ses Ereignisse sans coût, ses papiers et ses procès-verbaux. Elles vont dans `papierkorb`,
//  DANS state:fuhrpark : la même écriture retire et range, rien ne peut tomber entre les deux.
//  Même forme que la corbeille de la Fahrgemeinschaft : gelöscht am, von, Grund, Wiederherstellen.
//  Clé : read_from["fuhrpark:papierkorb_1224"] = "an". Sans la clé rien n'est rangé et la porte refuse ; ce qui y est reste.
//  Module à part : fuhrpark/repository.js est cité par numéro de ligne (comme abzugTuer.js).
//  Le serveur ne montre ce champ qu'à qui lit tout le Fuhrpark (migration 20261224013000) : il porte des coûts.
// ============================================================
import { sGet, sSet, seriellesRepository } from "../../lib/storage.js";
import { torWache } from "../../lib/torwache.js";
import { schalterAn } from "../../lib/schalterKarte.js";
import { zuFehler } from "../../lib/monatUngelesen1224.js";
import { darfSchreiben, DROLE_LABEL } from "../../lib/roles.js";
import { clean, euro } from "../../lib/format.js";
import { akteurPerson, verlaufAkteur } from "../../lib/verlauf.js";
import { abschlussRepository } from "../abschluss/repository.js";
import { norm } from "./fuhrparkRein.js";
import { fahrzeugAndersBesetzt, fahrzeugKostenBleibt, kennzeichenNorm } from "./logic.js";

export const PAPIERKORB_KEY = "fuhrpark:papierkorb_1224";
export const papierkorbAn = () => schalterAn(PAPIERKORB_KEY);

const FUHRPARK_KEY = "state:fuhrpark";   // = repository.js#FUHRPARK_KEY
const LISTE = { versicherung: "versicherungen", kosten: "kfzKosten", dokument: "dokumente", fahrzeug: "fahrzeuge" };
const WORT = { versicherung: "Versicherung", kosten: "Kostenposition", dokument: "Dokument", fahrzeug: "Fahrzeug" };
/** Ce que la suppression d'une voiture emporte (l'argent reste où il est : `fahrzeugKostenBleibt`). */
const KASKADE = ["zuordnungen", "ereignisse", "dokumente", "protokolle"];
const arr = (x) => (Array.isArray(x) ? x : []);

/** La corbeille APRÈS ce geste. Clé éteinte : celle d'avant, telle quelle (absente = absente, l'écriture d'hier). */
export function mitKorb(S, art, eintrag, { akteur = "", rolle = "", grund = "" } = {}, jetzt = new Date().toISOString()) {
  const korb = S && S.papierkorb;
  if (!papierkorbAn() || !eintrag) return korb;
  const satz = { id: eintrag.id, art, eintrag, geloeschtAm: jetzt,
    geloeschtVon: clean(akteur) || akteurPerson(verlaufAkteur()) || DROLE_LABEL[clean(rolle)] || null, geloeschtGrund: clean(grund) || null };
  const fz = art === "fahrzeug" ? null : arr(S.fahrzeuge).find((f) => f && f.id === eintrag.fahrzeugId);
  if (fz && fz.kennzeichen) satz.kennzeichen = fz.kennzeichen;   // la ligne dit de quelle voiture il s'agit, même si elle part ensuite
  if (art === "fahrzeug") satz.kaskade = Object.fromEntries(KASKADE.map((k) => [k,
    arr(S[k]).filter((x) => x && x.fahrzeugId === eintrag.id && !fahrzeugKostenBleibt(k, x))]));
  return [...arr(korb), satz];
}

/** Les lignes d'un genre, la plus récente d'abord. */
export const korbListe = (korb, art = null) => arr(korb).filter((x) => x && x.eintrag && (!art || x.art === art))
  .sort((a, b) => String(b.geloeschtAm || "").localeCompare(String(a.geloeschtAm || "")));

/** La phrase de la boîte « Löschen ? », clé allumée (éteinte : « Dieser Schritt ist unwiderruflich. », comme hier). */
export const KORB_SATZ = "Danach liegt der Eintrag im Papierkorb und kann wiederhergestellt werden.";

async function spure(e) {
  try {
    const { logEreignis, ohneWarten } = await import("../../lib/verlauf.js");
    await ohneWarten(logEreignis({ domaene: "fuhrpark", ...e }));
  } catch (err) { console.warn("[fuhrpark] Verlauf", err); }
}
/** Le mois clos vaut dans les deux sens : ce qui ne s'y efface pas n'y revient pas non plus. */
async function monatsWache(tag, was) {
  const m = String(tag || "").slice(0, 7);
  if (/^\d{4}-\d{2}$/.test(m) && await abschlussRepository.istGeschlossen(m))
    throw zuFehler(`Monat ${m} ist geschlossen — ${was} nicht mehr möglich. Erst den Monatsabschluss öffnen.`);
}
/** Qui est encore dans l'entreprise. `null` = pas lu : alors on ne conclut rien. */
async function personenDa() {
  const sd = await sGet("app:stammdaten", null).catch(() => null);
  const ma = sd && Array.isArray(sd.mitarbeiter) ? sd.mitarbeiter : null;
  return ma && ma.length ? new Set(ma.map((m) => m && m.id)) : null;
}

/**
 * La voiture revient avec ce qu'elle avait emporté. Une seule chose peut avoir changé entre-temps : son conducteur. S'il a
 * une autre voiture ou n'est plus là, sa période finit au jour de la suppression ; tout le reste revient tel quel.
 */
function fahrzeugZurueck(S, weg, da) {
  const fz = weg.eintrag, k = weg.kaskade || {};
  const frei = (maId) => !!maId && !fahrzeugAndersBesetzt(S, fz.id, maId) && (!da || da.has(maId));
  const ohneFahrer = !!fz.mitarbeiterId && !frei(fz.mitarbeiterId);
  const dazu = (feld, liste) => { const ids = new Set(arr(S[feld]).map((x) => x && x.id)); return [...arr(S[feld]), ...arr(liste).filter((x) => x && !(x.id && ids.has(x.id)))]; };
  return { ohneFahrer, S: {
    fahrzeuge: [...S.fahrzeuge, ohneFahrer ? { ...fz, mitarbeiterId: null } : fz],
    fahrzeugeArchiv: arr(S.fahrzeugeArchiv).filter((x) => !x || x.id !== fz.id),
    zuordnungen: dazu("zuordnungen", arr(k.zuordnungen).map((z) => (z && !z.bis && z.mitarbeiterId && !frei(z.mitarbeiterId)
      ? { ...z, bis: weg.geloeschtAm, beendetVon: weg.geloeschtVon || "", beendetAm: weg.geloeschtAm } : z))),
    ereignisse: dazu("ereignisse", k.ereignisse), dokumente: dazu("dokumente", k.dokumente), protokolle: dazu("protokolle", k.protokolle) } };
}

const _roh = {
  async papierkorb() { return korbListe(norm(await sGet(FUHRPARK_KEY, null)).papierkorb); },

  async wiederherstellen({ id, art, grund, akteur = "", rolle = null, schreibRechte = null } = {}) {
    if (!papierkorbAn()) throw new Error("Der Papierkorb des Fuhrparks ist noch nicht eingeschaltet");
    if (clean(rolle) && !darfSchreiben("fuhrpark", clean(rolle), schreibRechte))
      throw new Error("Kein Schreibrecht „Fuhrpark“ — die Freigabe wurde entzogen");
    if (!clean(grund)) throw new Error("Grund ist Pflicht");
    const S = norm(await sGet(FUHRPARK_KEY, null));
    const weg = korbListe(S.papierkorb).find((x) => x.id === id && x.art === art);
    if (!weg || !LISTE[art]) throw new Error("Dieser Eintrag ist nicht im Papierkorb.");
    if (arr(S[LISTE[art]]).some((x) => x && x.id === id)) throw new Error("Dieser Eintrag existiert schon wieder.");
    const x = weg.eintrag, papierkorb = arr(S.papierkorb).filter((y) => y !== weg);
    let ohneFahrer = false;
    if (art === "fahrzeug") {
      const eng = (v) => kennzeichenNorm(v).replace(/\s+/g, "");
      if (S.fahrzeuge.some((f) => f && eng(f.kennzeichen) === eng(x.kennzeichen))) throw new Error("Kennzeichen bereits vergeben");
      const r = fahrzeugZurueck(S, weg, await personenDa()); ohneFahrer = r.ohneFahrer;
      await sSet(FUHRPARK_KEY, { ...S, fahrzeuge: r.S.fahrzeuge, fahrzeugeArchiv: r.S.fahrzeugeArchiv, zuordnungen: r.S.zuordnungen,
        ereignisse: r.S.ereignisse, dokumente: r.S.dokumente, protokolle: r.S.protokolle, papierkorb });
    } else if (art === "versicherung") {
      await monatsWache(x.von || x.datum, "Versicherung wiederherstellen");
      await sSet(FUHRPARK_KEY, { ...S, versicherungen: [...arr(S.versicherungen), x], papierkorb });
    } else if (art === "kosten") {
      await monatsWache(x.datum, "Kfz-Kosten wiederherstellen");
      await sSet(FUHRPARK_KEY, { ...S, kfzKosten: [...arr(S.kfzKosten), x], papierkorb });
    } else {
      if (x.fahrzeugId && !S.fahrzeuge.some((f) => f && f.id === x.fahrzeugId)) throw new Error("Das Fahrzeug dazu ist gelöscht — zuerst das Fahrzeug wiederherstellen.");
      await sSet(FUHRPARK_KEY, { ...S, dokumente: [...arr(S.dokumente), x], papierkorb });
    }
    await spure({ aktion: art === "fahrzeug" ? "fahrzeug_wiederhergestellt" : art === "versicherung" ? "versicherung_wiederhergestellt"
      : art === "kosten" ? "kfz_kosten_wiederhergestellt" : "fahrzeug_dokument_wiederhergestellt", ref: id, akteur: clean(akteur) || null, grund: clean(grund), vorher: "gelöscht", nachher: korbTitel(weg),
      details: { was: WORT[art], geloeschtVon: weg.geloeschtVon || null, geloeschtAm: weg.geloeschtAm || null,
        ...(ohneFahrer ? { fahrer: "nicht zurückgesetzt" } : {}) } });
    return { id, art, ohneFahrer };
  },
};

/** Ce qu'on lit sur la ligne : la chose, pas son numéro interne. */
export function korbTitel(weg) {
  const x = (weg && weg.eintrag) || {};
  if (weg.art === "fahrzeug") return [x.kennzeichen, x.name].filter(Boolean).join(" · ") || "—";
  if (weg.art === "versicherung") return [weg.kennzeichen || x.kennzeichen, x.versicherungsnummer].filter(Boolean).join(" · ") || "—";
  if (weg.art === "kosten") return [weg.kennzeichen, x.bezeichnung || null, euro(Number(x.betrag) || 0)].filter(Boolean).join(" · ");
  return [weg.kennzeichen, x.titel || x.dateiName].filter(Boolean).join(" · ") || "—";
}

export const fuhrparkPapierkorb = seriellesRepository(FUHRPARK_KEY, _roh, { nurLesen: ["papierkorb"], wache: torWache("fuhrpark", {}) });
