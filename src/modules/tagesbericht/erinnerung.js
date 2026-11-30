// ============================================================
//  TAGESBERICHT · ERFASSUNGSSTAND & ERINNERUNG — LA PARTIE PURE (lot 5, A12, 24.11.2026).
//  Ordre direct du propriétaire : le Qualitätsmanager voit qui n'est pas à jour de son Tagesbericht
//  et lui envoie un rappel par le Dispo-Team.
//
//  Aucune dépendance à React, au réseau ni à l'horloge (« heute » est toujours passé).
//    · tagKurz("2026-11-23")          → "Mo 23.11."
//    · erinnerungText(tage)           → le message, MOT POUR MOT celui du serveur
//      (public.tagesbericht_erinnerung_text, 20261124230000) : 10 jours au plus, puis « und n weitere Tage » ;
//    · zeitraumFuer(art, heute)       → { von, bis } : "woche" (lundi → aujourd'hui), "monat" (le 1er →
//      aujourd'hui), "dreissig" (les 30 derniers jours) ;
//    · standListe(stand, namen)       → { verzug, aktuell } : les personnes en retard (le plus de jours
//      ouverts d'abord, puis le nom), puis les personnes à jour (par nom) ;
//    · offenText(n)                   → "1 Tag offen" / "3 Tage offen".
//  Rien d'autre : jamais un texte de rapport, jamais un statut, jamais une heure de travail.
// ============================================================
import { berlinTagPlus } from "../../lib/dates.js";
import { nameAusEmail, nameSauber } from "../../lib/roles.js";

export const ERINNERUNG_MAX_LISTE = 10;
const WOCHENTAGE = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];
const ISO_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

/** Le jour de la semaine (0 = lundi), arithmétique UTC sur la date seule. */
const wochentag = (iso) => { const m = ISO_RE.exec(iso); return (new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])).getUTCDay() + 6) % 7; };
const istIso = (x) => typeof x === "string" && ISO_RE.test(x);

/** "2026-11-23" → "Mo 23.11." ; autre chose → "". */
export function tagKurz(iso) {
  const s = String(iso == null ? "" : iso).slice(0, 10);
  if (!istIso(s)) return "";
  return `${WOCHENTAGE[wochentag(s)]} ${s.slice(8, 10)}.${s.slice(5, 7)}.`;
}

/** Le message d'un rappel, identique au serveur. Les jours sont dédoublonnés et triés. */
export function erinnerungText(tage) {
  const liste = [...new Set((Array.isArray(tage) ? tage : []).map((d) => String(d == null ? "" : d).slice(0, 10)).filter(istIso))].sort();
  const gezeigt = liste.slice(0, ERINNERUNG_MAX_LISTE).map(tagKurz).join(", ");
  const rest = liste.length - ERINNERUNG_MAX_LISTE;
  const mehr = rest === 1 ? " und 1 weiteren Tag" : rest > 1 ? ` und ${rest} weitere Tage` : "";
  return `Erinnerung: Bitte trage deinen Tagesbericht für ${gezeigt}${mehr} nach.`;
}

/** Les trois filtres de période de la vue. */
export const STAND_ZEITRAEUME = Object.freeze([
  { key: "woche", label: "Diese Woche" },
  { key: "monat", label: "Dieser Monat" },
  { key: "dreissig", label: "Letzte 30 Tage" },
]);

/** La période d'un filtre, bornée à aujourd'hui (le serveur s'arrête de toute façon à hier). */
export function zeitraumFuer(art, heute, sieben = false, monatGestern = false) {   // M9 (30.11) : `sieben` = « Letzte 7 Tage » glissant (hier : la semaine depuis lundi seule) ; M9 (01.12) : `monatGestern` = le mois d'HIER (hier : sans)
  const h = String(heute || "").slice(0, 10);
  if (!istIso(h)) return null;
  if (art === "monat") return { von: `${(monatGestern ? berlinTagPlus(h, -1) : h).slice(0, 8)}01`, bis: h };   // M9 (01.12) : sous la clé, le mois d'hier — le 1er, le mois précédent entier (hier : le mois d'aujourd'hui, le 1er rien de dû)
  if (art === "dreissig") return { von: berlinTagPlus(h, -30), bis: h };
  return { von: berlinTagPlus(h, sieben ? -7 : -wochentag(h)), bis: h };   // M9 (30.11) : sous la clé, 7 jours glissants (hier : depuis lundi — un lundi, rien n'était dû)
}

/** "1 Tag offen", "3 Tage offen". */
export const offenText = (n) => (Number(n) === 1 ? "1 Tag offen" : `${Number(n) || 0} Tage offen`);

/** Le nom d'une personne : celui du compte (`namen[profil_id]`), sinon tiré de l'adresse, sinon l'adresse. */
export function nameVon(person, namen) {
  const n = namen && person ? namen[person.profil_id] : null;
  const e = String((person && person.email) || "").trim();
  return nameSauber(n || "") || nameAusEmail(e) || e || "—";
}

/** Les personnes du stand, rangées : en retard d'abord (le plus de jours ouverts en haut), puis à jour. */
export function standListe(stand, namen = {}) {
  const personen = stand && Array.isArray(stand.personen) ? stand.personen : [];
  const zeilen = personen.filter((p) => p && p.profil_id).map((p) => ({
    profil_id: p.profil_id,
    email: p.email || null,
    name: nameVon(p, namen),
    offen: (Array.isArray(p.offen) ? p.offen : []).filter(istIso).sort(),
    erfasst: Number(p.erfasst) || 0,
    soll: Number(p.soll) || 0,
    letzter_tag: istIso(p.letzter_tag) ? p.letzter_tag : null,
    letzte_erinnerung: p.letzte_erinnerung || null,
    heute_erinnert: p.heute_erinnert === true,
  }));
  const nachName = (a, b) => a.name.localeCompare(b.name, "de") || (a.profil_id < b.profil_id ? -1 : a.profil_id > b.profil_id ? 1 : 0);
  return {
    verzug: zeilen.filter((z) => z.offen.length > 0).sort((a, b) => b.offen.length - a.offen.length || nachName(a, b)),
    aktuell: zeilen.filter((z) => z.offen.length === 0).sort(nachName),
  };
}

// M9 (30.11) : le libellé d'un filtre — « woche » devient « Letzte 7 Tage » sous tagesbericht:stand_letzte_7_tage_1201.
export const standZeitraumLabel = (z, sieben = false, vormonat = false) => (sieben && z && z.key === "woche" ? "Letzte 7 Tage" : vormonat && z && z.key === "monat" ? "Letzter Monat" : (z && z.label) || "");   // M9 (01.12) : + `vormonat` (hier : sans)

// M9 (01.12) : le 1er du mois, « Dieser Monat » (le 1er → aujourd'hui, le serveur compte jusqu'à hier) ne comptait
//  AUCUN jour dû. Sous tagesbericht:stand_monat_erster_1201, le filtre prend le mois d'HIER : le 1er, c'est le mois
//  précédent entier, libellé « Letzter Monat » ; les autres jours, rien ne change. Vrai seulement le 1er avec la clé.
export const standVormonat = (heute, an = false) => an === true && istIso(String(heute || "").slice(0, 10)) && String(heute).slice(8, 10) === "01";
