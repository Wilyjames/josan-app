// ============================================================
//  VERLAUF · lesejournalZeilen1222.js (C2-KONZEPT-RECHTE P2, 22.12.2026) — le journal des lectures : lire, dire, régler. PUR sauf
//  les deux appels au serveur. Le journal ne garde que des empreintes : le nom d'une personne est retrouvé ICI, à la lecture, dans
//  les Stammdaten que le lecteur a déjà ; une personne partie reste une Kennung.
// ============================================================
import { empreinte } from "../../lib/navigation/adresse.js";
import { berlinZeit } from "../../lib/dates.js";

const txt = (v) => (v == null ? "" : String(v)).trim();
export const ZEITRAEUME = Object.freeze([[7, "7 Tage"], [30, "30 Tage"], [90, "90 Tage"], [366, "1 Jahr"]]);
export const DAUERN = Object.freeze([[null, "Nie löschen"], [2, "2 Monate"], [6, "6 Monate"], [12, "12 Monate"], [24, "24 Monate"], [36, "36 Monate"]]);
export const dauerWort = (m) => (m == null ? "Nichts wird gelöscht." : `Einträge werden nach ${m} ${m === 1 ? "Monat" : "Monaten"} gelöscht.`);

const DING = Object.freeze({ akte: "Akte der Baustelle", dossier: "Dossier", dokument: "Dokument" });

/** Le libellé d'un écran, dans le menu de l'app (`nav` = [[groupe, [[vue, libellé, …]]]]). */
export function ansichtWort(ansicht, nav) {
  if (ansicht === "v2_dossier") return "Dossier im Wochenplan";
  for (const g of Array.isArray(nav) ? nav : []) for (const it of (g && g[1]) || []) if (it && it[0] === ansicht && txt(it[1])) return txt(it[1]);
  return `Ansicht ${ansicht}`;
}

/** Une ligne du serveur → { zeit, wer, was }. `personen` : Map(empreinte → nom). */
export function zeileLesen(z, { nav = null, personen = new Map() } = {}) {
  let was = ansichtWort(z.ansicht, nav);
  if (z.art === "person") was = `Personalakte: ${personen.get(z.objekt) || `Person nicht mehr in den Stammdaten (Kennung ${z.objekt})`}`;
  else if (z.art === "akte") { const m = /^kw(\d+)-(\d+)-(\d+)$/.exec(z.objekt || ""); was = m ? `Akte der Baustelle: KW ${m[1]}/${m[2]}, Kasten ${Number(m[3]) + 1}` : DING.akte; }
  else if (DING[z.art]) was = `${DING[z.art]} (Kennung ${z.objekt})`;
  return { zeit: berlinZeit(z.am), wer: txt(z.wer) || "Konto nicht mehr vorhanden", profil: txt(z.profil), was };
}

export const personenKarte = (mitarbeiter) => new Map((Array.isArray(mitarbeiter) ? mitarbeiter : []).filter((m) => m && m.id != null && txt(m.name)).map((m) => [empreinte(m.id), txt(m.name)]));

const ruf = async (sb, name, args) => {
  const { data, error } = await sb.rpc(name, args);
  if (error) throw Object.assign(new Error(error.message || "Lesejournal nicht gelesen."), { code: error.code });
  return data;
};
export async function journalLesen(sb, { tage = 7, konto = null, max = 200 } = {}) {
  const d = await ruf(sb, "v2_lesejournal_lesen", { p_tage: tage, p_konto: konto, p_max: max });
  if (!d || !Array.isArray(d.zeilen)) throw new Error("Lesejournal nicht gelesen.");
  return { zeilen: d.zeilen, mehr: d.mehr === true, monate: Number.isInteger(d.monate) ? d.monate : null, seit: d.seit_beginn || null };
}
export const aufbewahrungSetzen = (sb, monate) => ruf(sb, "v2_lesejournal_aufbewahrung_setzen", { p_monate: monate });
