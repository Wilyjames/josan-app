// ============================================================
//  K3/fn-datencenter : LE SÉLECTEUR DE CIBLE (« Ziel zuordnen »).
//
//  `registerRepository.zeigerSetzen` accepte les natures de ZIEL_ARTEN et les
//  sens de ZEIGER_ROLLEN. Le Datencenter sait NOMMER trois sortes de cibles
//  (`blicke.js#zielNamen`) : Person, Fahrzeug, Baustelle (Kasten). Ce sont
//  elles que le sélecteur propose — une cible qu'on ne sait pas nommer
//  n'est pas offerte. C'est l'HUMAIN qui choisit ; rien n'est pré-choisi et
//  ce module ne propose jamais une cible « probable » (les propositions ont
//  leur propre chemin : vorschlagLauf).
// ============================================================
import { ZEIGER_ROLLEN } from "../../lib/dokument/register.js";
import { planFuerZuordnung } from "../../lib/dokument/aktionsplan.js";
import { berlinTag, berlinTagPlus } from "../../lib/dates.js";

const txt = (v) => String(v == null ? "" : v).trim();

/** Les mois (AAAA-MM) qu'une semaine du plan touche : celui du lundi et celui
 *  du dimanche (une semaine à cheval en a deux). Sans lundi lisible : aucun.
 *  t5 (relecture K3-t4) : `monday` est le minuit LOCAL du lundi écrit en ISO
 *  (addWeek, App.jsx:2598) — « 2026-05-31T22:00Z » pour le lundi 01.06. Le
 *  jour se lit donc en jour de BERLIN (berlinTag), jamais en UTC. */
export function kastenMonate(w) {
  const mo = w && w.monday ? berlinTag(w.monday) : "";
  if (!mo) return [];
  const so = berlinTagPlus(mo, 6);
  return [...new Set([mo.slice(0, 7), String(so || mo).slice(0, 7)])];
}

/** Les cibles connues : `[{ art, id, label, key }]`. Une source absente n'en
 *  fabrique aucune.
 *  K3 t4 (relecture K3-t3) : `monatZu(AAAA-MM)` dit si un mois est clos. Une
 *  Baustelle d'un mois clos reste proposée — le Zeiger va au registre, aucun
 *  chiffre du mois n'est écrit — mais elle porte `monatZu: true` et la mention
 *  « Monat abgeschlossen » : la couverture d'un mois clos change, l'humain le
 *  voit avant de choisir. Sans `monatZu` : `monatZu: null`, aucune mention. */
export function zielKandidaten({ personen = null, fahrzeuge = null, weeks = null, monatZu = null } = {}) {
  const out = [];
  for (const p of Array.isArray(personen) ? personen : []) {
    if (p && txt(p.id) && txt(p.name)) out.push({ art: "person", id: txt(p.id), label: txt(p.name) });
  }
  for (const f of Array.isArray(fahrzeuge) ? fahrzeuge : []) {
    const l = [txt(f && f.kennzeichen), txt(f && f.name)].filter(Boolean).join(" · ");
    if (f && txt(f.id) && l) out.push({ art: "fahrzeug", id: txt(f.id), label: l });
  }
  for (const w of Array.isArray(weeks) ? weeks : []) {
    if (!w || !Array.isArray(w.blocks)) continue;
    w.blocks.forEach((b, bi) => {
      const titel = b && Array.isArray(b.titles) ? txt(b.titles.find(Boolean)) : "";
      if (!titel) return;
      const anr = (b && Array.isArray(b.days) ? b.days : []).map((d) => txt(d && d.anr)).find(Boolean) || "";
      const zu = typeof monatZu === "function" ? kastenMonate(w).some((m) => !!monatZu(m)) : null;
      out.push({ art: "kasten", id: `${txt(w.tag)}|${bi}`, monatZu: zu,
        label: `${titel}${anr ? " · " + anr : ""} (${txt(w.tag)})${zu ? " — Monat abgeschlossen" : ""}` });
    });
  }
  return out.map((k) => ({ ...k, key: `${k.art}:${k.id}` }));
}

/** Le plan pour le choix de l'humain, ou un refus NOMMÉ. */
export function zuordnungsPlan({ stueck, kandidaten = [], zielKey = "", rolle = "" } = {}) {
  if (!stueck || !txt(stueck.wurzel)) return { refus: "Kein Dokument gewählt." };
  if (!txt(zielKey)) return { refus: "Bitte ein Ziel wählen." };
  if (!txt(rolle)) return { refus: "Bitte die Bedeutung der Zuordnung wählen." };
  const ziel = (Array.isArray(kandidaten) ? kandidaten : []).find((k) => k.key === zielKey);
  if (!ziel) return { refus: "Ziel unbekannt — es steht nicht in der Liste des Datencenters." };
  if (!ZEIGER_ROLLEN.includes(rolle)) return { refus: "Bedeutung unbekannt." };
  const plan = planFuerZuordnung({ wurzel: stueck.wurzel, name: stueck.name, ziel: { art: ziel.art, id: ziel.id }, rolle, zielText: ziel.label });
  return plan ? { plan } : { refus: "Kein Plan möglich." };
}
