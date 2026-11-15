// ============================================================
//  08.10.2026 · WORTLAUT 484 — UNE AUDIT-MAPPE EN PRÉPARATION (clause 396).
//
//  CE QUE LA DÉMO RACONTE ICI. Le Qualitätsmanagement prépare un audit de la
//  DB sur les chantiers de la semaine affichée. La Mappe est ouverte, son
//  PÉRIMÈTRE est tiré sur les projets de la démo (les deux A-Nummern de
//  Kaiserslautern Hbf et de Mannheim Rbf), et la chaîne de preuve se lit
//  maillon par maillon, avec ses trois états :
//
//   · Kaiserslautern Hbf : la Betra et le Sicherungsplan V12 sont au dossier
//     (« vorhanden »), les hommes en fonction de sécurité sont nommés avec
//     leur Fortbildung, et la preuve ELBA ;
//   · Mannheim Rbf : le Sicherungsplan attendu est un V11 et le dossier n'en
//     porte qu'un V10, la Kontrolle signée MANQUE (« fehlt », avec la phrase
//     de la personne qui l'a relevé), et l'Unterweisung n'est pas encore
//     mesurée : elle reste « nicht gemessen », pas « fehlt ».
//
//  Une seconde Mappe, plus ancienne, a été RETIRÉE avec son motif : la démo
//  montre ainsi le chemin de retour (une pièce ne s'efface pas, elle se
//  retire, et se rétablit).
//
//  PAR LES PORTES de `auditMappeRepository` (titre, périmètre, constat,
//  Gleissicherung, retrait), chacune versionnée et tracée au Verlauf. Une clé
//  déjà remplie n'est pas touchée. Les dates suivent la semaine affichée.
// ============================================================
import { dayDate, isoDay } from "../dates.js";

const WER = "Demo";
const MONAT_MS = 30 * 24 * 3600 * 1000;

export async function seede(l) {
  const w1 = l && l.w1;
  if (!w1) return "keine Woche: nichts gesät";
  const { auditMappeRepository } = await import("../../data/repositories/auditMappe.js");
  const { projekteRepository } = await import("../../modules/projekte/repository.js");
  const da = await auditMappeRepository.liste();
  if (Array.isArray(da) && da.length) return `${da.length} Audit-Mappe(n) schon da`;

  // Les chantiers que la Mappe peut prendre : la même lecture que l'écran
  // (une ligne par A-Nummer d'un projet).
  const projekte = (await projekteRepository.liste()) || [];
  const baustellen = [];
  for (const p of projekte) {
    for (const a of (p && Array.isArray(p.anrs) ? p.anrs : [])) {
      if (baustellen.some((b) => b.aNummer === a)) continue;
      baustellen.push({ aNummer: a, name: p.titel || null, kunde: p.kunde || null,
        von: (p.zeitraum && p.zeitraum.von) || null, bis: (p.zeitraum && p.zeitraum.bis) || null });
    }
  }
  if (!baustellen.length) return "keine Projekte gelesen: keine Audit-Mappe";

  const kw = isoDay(dayDate(w1.monday, 0));
  const alt = await auditMappeRepository.anlegen({ titel: "Probeaudit Vorquartal (verworfen)", von: WER });
  if (alt && alt.mappe) {
    await auditMappeRepository.zurueckziehen({ id: alt.mappe.id, basis: alt.mappe.version, von: WER,
      grund: "Der Auditor hat den Umfang geändert; die neue Mappe ersetzt diese." });
  }
  const r = await auditMappeRepository.anlegen({ titel: `DB-Audit ab ${kw}`, von: WER });
  if (!r || !r.mappe) return `Audit-Mappe nicht angelegt: ${(r && r.refus && r.refus.code) || "?"}`;
  let m = r.mappe;
  const u = await auditMappeRepository.umfangSetzen({ id: m.id, basis: m.version, baustellen, von: WER,
    auswahl: { zeitraum: { von: kw, bis: isoDay(dayDate(w1.monday, 13)) } } });
  if (!u || !u.mappe) return `Umfang abgelehnt: ${(u && u.refus && u.refus.code) || "?"}`;
  m = u.mappe;
  const [erste, zweite] = m.baustellen.map((b) => b.aNummer);
  let befunde = 0;
  const befund = async (aNummer, glied, stand, hinweis = "") => {
    if (!aNummer) return;
    const x = await auditMappeRepository.befundSetzen({ id: m.id, basis: m.version, aNummer, glied, stand, hinweis, von: WER });
    if (x && x.mappe) { m = x.mappe; befunde += 1; }
  };
  await befund(erste, "betra", "vorhanden", "Betra liegt in der Akte der Baustelle.");
  await befund(erste, "sicherungsplan", "vorhanden");
  await befund(zweite, "kontrolle", "fehlt", "Bericht der Baustellenkontrolle ohne Unterschrift.");
  await befund(zweite, "material", "vorhanden");
  // La Gleissicherung : la forme exigée et celle au dossier, et les hommes.
  const fortbildung = isoDay(new Date(Date.now() - 5 * MONAT_MS));
  const g1 = erste && await auditMappeRepository.gleisSetzen({ id: m.id, basis: m.version, aNummer: erste, von: WER,
    sicherungsplan: { erwartet: "V12", vorhanden: "V12" },
    posten: [{ name: "Enno Sandmark", funktion: "100", fortbildung, nachweisArt: "ELBA" },
      { name: "Arvid Brachfeld", funktion: "150", fortbildung, nachweisArt: "PAPIER" }] });
  if (g1 && g1.mappe) m = g1.mappe;
  const g2 = zweite && await auditMappeRepository.gleisSetzen({ id: m.id, basis: m.version, aNummer: zweite, von: WER,
    sicherungsplan: { erwartet: "V11", vorhanden: "V10" },
    posten: [{ name: "Linus Tannreich", funktion: "300", fortbildung: "", nachweisArt: "" }] });
  if (g2 && g2.mappe) m = g2.mappe;
  return `2 Audit-Mappen (1 zurückgezogen), ${m.baustellen.length} Baustellen, ${befunde} Befunde, Version ${m.version}`;
}
