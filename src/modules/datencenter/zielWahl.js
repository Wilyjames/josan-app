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

const txt = (v) => String(v == null ? "" : v).trim();

/** Les cibles connues : `[{ art, id, label, key }]`. Une source absente n'en
 *  fabrique aucune. */
export function zielKandidaten({ personen = null, fahrzeuge = null, weeks = null } = {}) {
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
      out.push({ art: "kasten", id: `${txt(w.tag)}|${bi}`, label: `${titel}${anr ? " · " + anr : ""} (${txt(w.tag)})` });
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
