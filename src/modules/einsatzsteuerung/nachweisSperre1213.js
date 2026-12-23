// ============================================================
//  Z1 · LOT N3 (13.12.2026) — audit app-BUSINESS-1213, MOYEN « 2 Planung / Pflichten » : UNE SCHICHT APRÈS L'ÉCHÉANCE
//  D'UN NACHWEIS NE PART PLUS SANS MOTIF DE LA GF (clé business:nachweis_abgelaufen_sperre_1213, AUS par défaut).
//
//  Constat : un justificatif périmé le jour de la Schicht ne faisait qu'avertir (expiredCerts : « avertit, ne bloque
//  jamais ») ; une pièce qui expire entre la planification et l'Einsatz ne donnait qu'une entrée orange. Le concept
//  demande « aucune Schicht sans Nachweis valide ».
//  AN, à l'envoi du plan (planAnAlleSenden — les deux surfaces : le bouton du Wochenplan et l'écran Kommunikation) :
//   · chaque Schicht à envoyer est jugée au JOUR DE LA SCHICHT (expiredCerts, la règle de la maison, identifiant d'abord) ;
//   · hors GF : les Schichten touchées NE PARTENT PAS (ni Mitteilung, ni cloche « bitte bestätigen »), et l'écran les
//     nomme (personne, jour, pièce) ; le reste du plan part ;
//   · la GF (profil principal chefin ou master) peut les envoyer quand même, avec un MOTIF obligatoire, écrit au Verlauf
//     (aucun nom de pièce médicale : le nom du Schein tel que la Verwaltung l'a saisi, comme l'écran d'hier) ;
//   · registre des Nachweise illisible : rien n'est bloqué, et l'écran le dit (un registre muet ne vaut pas « tout va bien »,
//     mais il ne vaut pas non plus « tout est périmé »).
//  AUS : rien n'est lu, la fonction rend « personne n'est bloqué » : l'envoi d'hier, à l'octet.
//
//  23.12.2026 — ORDRE DU CHEF : « c'est dans le cas où la Sperre est activée. Sans la Sperre il ne doit y avoir aucun
//  blocage. » La garde lisait `state:qualis` (expiredCerts) : TOUT papier échu retenait l'envoi, même sans Sperre. Elle
//  pose maintenant LA question de la maison (`sperreAktiv`, verwaltung/sperreFrage1223.js) : papier échu, ou absent si la
//  case dit « sperrt auch wenn fehlt », pour la fonction de CETTE Schicht (et sa Zweitfunktion), au jour de la Schicht.
//  Sans Sperre, la Schicht part ; le rappel reste dans les cellules du plan.
// ============================================================
import { sperreAktiv, plansperreHauptAn, SPERRE_ORT } from "../verwaltung/sperreFrage1223.js";
import { medizinVorab } from "../verwaltung/medizinUrteil.js";
import { funktionenVon } from "../verwaltung/logic.js";
import { mitStandardFunktion } from "../../lib/funktionen.js";
import { readFromKarte } from "../../lib/schalterKarte.js";
import { sGet } from "../../lib/storage.js";
import { dayDate, isoDay } from "../../lib/dates.js";
import { namensSchluessel } from "../../lib/format.js";

export const NACHWEIS_SPERRE_SCHALTER = "business:nachweis_abgelaufen_sperre_1213";
export const nachweisSperreAn = (karte) => { try { return ((karte || readFromKarte()) || {})[NACHWEIS_SPERRE_SCHALTER] === "an"; } catch { return false; } };
export const GF_PROFILE = Object.freeze(["chefin", "master"]);
const KEIN = Object.freeze({ gesperrt: () => false, treffer: [], grund: "" });
const schluessel = (e) => `${e && e.block}|${e && e.tag}|${e && e.pi}|${namensSchluessel((e && e.name) || "")}`;
const de = (iso) => (iso ? `${iso.slice(8, 10)}.${iso.slice(5, 7)}.` : "");

/** Les Schichten de `eins` (semaine du lundi `monday`) fermées CE JOUR-LÀ par une Sperre activée. `verwaltung` = la
 *  valeur de state:verwaltung ({ dokumentTypen, maDokumente }). `scheine` : les papiers, `fehlt` : tous absents. PUR. */
export function gesperrteEinsaetze(eins, verwaltung, monday, stammdaten = null) {
  if (!Array.isArray(eins) || !verwaltung || !Array.isArray(verwaltung.dokumentTypen) || !monday) return [];
  const mas = (stammdaten && Array.isArray(stammdaten.mitarbeiter)) ? stammdaten.mitarbeiter : [];
  const out = [];
  for (const e of eins) {
    if (!e || !e.name || !Number.isInteger(e.tag)) continue;
    const dd = dayDate(monday, e.tag); if (!dd) continue;
    // sans identifiant : le nom ne désigne quelqu'un que s'il est porté par UNE fiche (un homonyme ne retient personne)
    const gleich = e.maId ? [] : mas.filter((m) => m && namensSchluessel(m.name) === namensSchluessel(e.name));
    const maId = String(e.maId || (gleich.length === 1 && gleich[0].id) || "");
    const fiche = mas.find((m) => m && String(m.id) === maId);
    const fn = [e.funktion, e.zweitfunktion].map((x) => String(x || "").trim()).filter(Boolean);
    const u = sperreAktiv({ maId, maDokumente: verwaltung.maDokumente, dokumentTypen: verwaltung.dokumentTypen, einstellungen: stammdaten,
      funktionen: fn.length ? fn : mitStandardFunktion(funktionenVon(fiche, verwaltung.maFunktionen)), datum: dd });
    if (u.gesperrt) out.push({ e, name: e.name, datum: isoDay(dd), scheine: [...new Set(u.gruende.map((g) => g.typName || "Nachweis"))],
      fehlt: u.gruende.every((g) => !!g.fehlt) });
  }
  return out;
}

/**
 *  La garde de l'envoi. Rend `{ gesperrt(e), treffer, grund }` ; `abbruch: true` seulement si la GF annule la boîte.
 *  Injectables : `verwaltungLesen`, `bestaetigen` (frage), `toast`, `akteur` (() => { drole }), `protokoll`.
 */
export async function nachweisSperre({ week, eins, stammdaten = null, bestaetigen, toast = () => {}, akteur = () => null,
  verwaltungLesen = () => sGet("state:verwaltung", null), protokoll = null, abTag = "" } = {}) {
  if (!nachweisSperreAn() || !plansperreHauptAn()) return KEIN;
  let vw;
  try { vw = await verwaltungLesen(); } catch { vw = null; }
  if (!vw || !Array.isArray(vw.dokumentTypen)) { toast("Nachweise nicht gelesen — abgelaufene Nachweise konnten vor dem Senden nicht geprüft werden.", "warn"); return KEIN; }
  const treffer = (await medizinVorab(() => gesperrteEinsaetze(eins, vw, week && week.monday, stammdaten))).filter((t) => !abTag || t.datum >= abTag);   // A1 23.12 : une Schicht déjà passée ne se retient plus ; qui ne lit pas les pièces médicales attend le oui / non du serveur
  if (!treffer.length) return KEIN;
  const zeilen = treffer.map((t) => `${t.name} · ${de(t.datum)} · ${t.scheine.join(", ")}${t.fehlt ? " (fehlt)" : ""}`);
  const a = (() => { try { return akteur() || null; } catch { return null; } })();
  const gf = !!(a && GF_PROFILE.includes(a.drole));
  if (gf && typeof bestaetigen === "function") {
    const r = await bestaetigen({ titel: "Schichten nach Ablauf eines Nachweises",
      text: `${treffer.length} ${treffer.length === 1 ? "Schicht liegt" : "Schichten liegen"} nach dem Ablauf eines Nachweises. Ohne Begründung werden sie nicht gesendet; der übrige Plan geht raus.`,
      details: zeilen.join("\n"), okLabel: "Mit Begründung senden", abbrechenLabel: "Ohne diese Schichten",
      eingabe: { label: "Begründung der Geschäftsführung", pflicht: true, mehrzeilig: true } });
    const grund = r && r.ok ? String(r.text || "").trim() : "";
    if (grund) {
      try {
        const log = protokoll || (await import("../../lib/verlauf.js")).logEreignis;
        await log({ aktion: "plan.nachweis_abgelaufen_freigegeben", akteur: (a && a.name) || "", rolle: a.drole, domaene: "planung",
          ref: String((week && week.tag) || ""), grund, details: { schichten: zeilen } });
      } catch (e) { console.warn("[plan] Nachweis-Begründung nicht protokolliert", e); }
      return { gesperrt: () => false, treffer, grund };
    }
  }
  const zu = new Set(treffer.map((t) => schluessel(t.e)));
  if (abTag) {   // A1 23.12 : tout ce qui vient est retenu → ses seuls jours PASSÉS ne font pas d'elle une destinataire (sinon « Plan gesendet » pour qui n'a rien reçu)
    const wer = (e) => namensSchluessel(e.name), kommt = (e) => isoDay(dayDate(week.monday, e.tag)) >= abTag, alle = eins.filter((e) => e && e.name && Number.isInteger(e.tag));
    const frei = new Set(alle.filter((e) => kommt(e) && !zu.has(schluessel(e))).map(wer)), betroffen = new Set(treffer.map((t) => wer(t.e)));
    for (const e of alle) if (betroffen.has(wer(e)) && !frei.has(wer(e))) zu.add(schluessel(e));
  }
  toast(`Nicht gesendet — ${treffer.every((t) => t.fehlt) ? "Nachweis fehlt" : "Nachweis abgelaufen"}: ${zeilen.join(" · ")}. Gesperrt, weil die Sperre dafür eingeschaltet ist (${SPERRE_ORT}).`, "warn");
  return { gesperrt: (e) => zu.has(schluessel(e)), treffer, grund: "" };
}
