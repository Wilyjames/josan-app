// ============================================================
//  M3 · 12.12.2026 — LES LN DE PROJETS BÜRO, À PART (clé ln:postfach_design_1212, voir lnPostfachDesign1212.js ⑤).
//  Propriétaire : « les LN de projets doivent être SÉPARÉS et faciles à trouver, jamais mélangés aux autres ».
//
//  DÉCISION (fiche docs/schalter/ln-postfach-design-1212.md) :
//   · un LN de projet = un dossier qui porte `lnProjekt` (le LN Büro né du plan, OF-1), OU dont le Kasten
//     appartient à un projet « Infrago Büro » (`istBueroProjekt` + `gehoertZuProjekt`, la règle d'OF-1 —
//     lue seulement si la liste des projets est là, clé ln:projekt_buero_1203) ;
//   · sous AN, ces dossiers vivent dans l'onglet « Projekte » SEUL ; « Zu tun », « Nach Zeitraum »,
//     « Deckung » et « Eingang » lisent la lecture SANS eux, et la barre des comptes porte une seule puce-lien
//     « N Projekt-LN → Projekte » ; la Deckung affichée laisse les attentes des Kästen de projet à l'onglet ;
//   · la clôture d'une semaine (`abschlussDeck`) lit toujours la lecture ENTIÈRE : la vérité ne change pas,
//     seul l'endroit où on la regarde change.
//  PUR : ni React, ni I/O. AUS : l'appelant n'appelle rien ici.
// ============================================================
import { zaehlen } from "./postfach.js";
import { istBueroProjekt } from "./projektBuero.js";
import { gehoertZuProjekt } from "../projekte/logic.js";
import { einsatzAusKasten } from "../projekte/einsatzProjekt.js";
import { kwVonDossier } from "./eingangNavigation.js";
import { lnNummerVon } from "./lnPostfachDesign1212.js";

const txt = (v) => (v == null ? "" : String(v).trim());

/** Les clés de Kasten (`<semaine>|<bi>`) qui appartiennent à un projet Büro, avec ce projet. */
export function projektKaesten(weeks, bueroProjekte) {
  const m = new Map();
  const projekte = (Array.isArray(bueroProjekte) ? bueroProjekte : []).filter(istBueroProjekt);
  if (!projekte.length || !Array.isArray(weeks)) return m;
  for (const w of weeks) {
    if (!w || !Array.isArray(w.blocks)) continue;
    w.blocks.forEach((b, bi) => {
      if (!b) return;
      for (let d = 0; d < 7; d++) {
        const D = (b.days && b.days[d]) || {};
        if (!txt(D.pnr) && !txt(D.anr) && !txt(b.titles && b.titles[d])) continue;
        const e = einsatzAusKasten(b, d);
        const p = projekte.find((x) => gehoertZuProjekt(x, e));
        if (p) { m.set(`${txt(w.tag)}|${bi}`, p); return; }
      }
    });
  }
  return m;
}

/** Le dossier est-il un LN de projet ? */
export function istProjektLn(d, kaesten = null) {
  if (!d || typeof d !== "object") return false;
  if (txt(d.lnProjekt)) return true;
  return !!(kaesten && kaesten.has && kaesten.has(txt(d.baustelleKey)));
}

/** La lecture partagée en deux : `ohne` (même forme que la lecture, comptes refaits) et `projekt` (dossiers). */
export function projektTeilen(lesung, { weeks = null, bueroProjekte = null } = {}) {
  const kaesten = projektKaesten(weeks, bueroProjekte);
  if (!lesung || !Array.isArray(lesung.dossiers)) return { ohne: lesung, projekt: [], kaesten, schluessel: new Set() };
  const projekt = [], rest = [];
  for (const d of lesung.dossiers) (istProjektLn(d, kaesten) ? projekt : rest).push(d);
  const schluessel = new Set([...kaesten.keys(), ...projekt.map((d) => txt(d.baustelleKey)).filter(Boolean)]);
  return { ohne: { ...lesung, dossiers: rest, zaehler: zaehlen(rest, { gemessen: lesung.gemessen }) }, projekt, kaesten, schluessel };
}

// ------------------------------------------------------------
//  LE ZUSTAND D'UN LN DE PROJET — le parcours Büro, en mots (OF-1) : vorbereitet → (Büro signe) → freigegeben
//  / versendet → unterschrieben (Bauüberwacher) → akzeptiert. Lu, jamais écrit.
// ------------------------------------------------------------
export const PROJEKT_ZUSTAND = Object.freeze({
  vorbereitet: { label: "Vorbereitet · zu ergänzen", ton: "grau" },
  entwurf: { label: "Vorbereitet · zur Unterschrift", ton: "blau" },   // 24.12.2026 (Chef : « die LN vorbereitet … wo sind sie? ») : le mot reste, même quand rien ne manque
  buero: { label: "Büro unterschrieben · zu versenden", ton: "blau" },
  freigegeben: { label: "Freigegeben · zur Unterschrift", ton: "blau" },
  versendet: { label: "Versendet · wartet auf Unterschrift", ton: "amber" },
  unterschrieben: { label: "Unterschrieben · zu prüfen", ton: "violett" },
  korrektur: { label: "In Korrektur", ton: "amber" },
  abgelehnt: { label: "Abgelehnt", ton: "rot" },
  akzeptiert: { label: "Akzeptiert", ton: "gruen" },
  archiviert: { label: "Archiviert", ton: "grau" },
});
export const PROJEKT_ZUSTAND_REIHE = Object.freeze(Object.keys(PROJEKT_ZUSTAND));
/** Préparé, pas encore parti : ce que l'onglet « Vorbereitete LN der Projekte » montre d'abord et compte. */
export const istVorbereitetLn = (d) => ["vorbereitet", "entwurf", "buero"].includes(projektZustand(d));

export function projektZustand(d) {
  if (!d || typeof d !== "object") return "vorbereitet";
  const z = txt(d.zustand);
  const k = d.kontrolle ? txt(d.kontrolle.stand) : "";
  if (z === "archiviert" || txt(d.klassischZustand) === "archiviert") return "archiviert";
  if (k === "angenommen" || k === "klassisch_geprueft") return "akzeptiert";
  if (k === "abgelehnt" || z === "abgelehnt") return "abgelehnt";
  if (k === "korrektur") return "korrektur";
  const us = d.nachweise && Array.isArray(d.nachweise.unterschriften) ? d.nachweise.unterschriften : [];
  const ag = us.some((u) => u && u.zone === "auftraggeber");
  if (ag || z === "unterschrieben" || z === "zurück erhalten" || (d.nachweise && d.nachweise.papier) || d.herkunft === "klassisch") return "unterschrieben";
  if (z === "gesendet") return "versendet";
  if (d.freigabe) return "freigegeben";
  if (us.some((u) => u && u.zone === "ln_management")) return "buero";
  if (z === "zu ergänzen" && d.bueroStand === null && Array.isArray(d.offenePflicht) && !d.offenePflicht.length) return "entwurf";   // LN Büro né avec « Sakra » seul : rien ne manque
  if (z === "zu ergänzen") return "vorbereitet";
  if (z === "Entwurf") return Array.isArray(d.offenePflicht) && d.offenePflicht.length ? "vorbereitet" : "entwurf";
  return "vorbereitet";
}

/** Les projets, puis leurs semaines. Chaque projet : titre, Projekt-Nr, sites, comptes par zustand, semaines
 *  (KW décroissante : la plus récente d'abord), lignes triées par numéro de LN. */
export function projektGruppen(dossiers, { bueroProjekte = null, kaesten = null } = {}) {
  const projekte = Array.isArray(bueroProjekte) ? bueroProjekte : [];
  const je = new Map();
  for (const d of Array.isArray(dossiers) ? dossiers : []) {
    const p = (txt(d.lnProjekt) && projekte.find((x) => x && String(x.id) === txt(d.lnProjekt)))
      || (kaesten && kaesten.get && kaesten.get(txt(d.baustelleKey))) || null;
    const id = p ? "p:" + p.id : txt(d.lnProjekt) ? "l:" + txt(d.lnProjekt) : txt(d.pnr) ? "n:" + txt(d.pnr) : "s:" + txt(d.baustelle);
    if (!je.has(id)) {
      je.set(id, { id, titel: (p && (txt(p.titel) || txt(p.pnr))) || null, pnr: (p && txt(p.pnr)) || txt(d.pnr) || null,
        kunde: (p && txt(p.kunde)) || txt(d.kunde) || null, buchstabe: (p && txt(p.ln_buchstabe)) || null,
        sites: [], dossiers: [] });
    }
    const g = je.get(id);
    g.dossiers.push(d);
    const s = txt(d.baustelle); if (s && !g.sites.includes(s)) g.sites.push(s);
    if (!g.pnr && txt(d.pnr)) g.pnr = txt(d.pnr);
  }
  const out = [...je.values()].map((g) => {
    g.sites.sort((a, b) => a.localeCompare(b, "de"));
    if (!g.titel) g.titel = g.pnr ? `Projekt ${g.pnr}` : (g.sites[0] || "Projekt");
    const zaehler = Object.fromEntries(PROJEKT_ZUSTAND_REIHE.map((z) => [z, 0]));
    for (const d of g.dossiers) zaehler[projektZustand(d)] += 1;
    const wochen = new Map();
    for (const d of g.dossiers) {
      const k = kwVonDossier(d);
      const s = k ? k.schluessel : "";
      if (!wochen.has(s)) wochen.set(s, { schluessel: s || null, dossiers: [] });
      wochen.get(s).dossiers.push(d);
    }
    const ws = [...wochen.values()].sort((a, b) => String(b.schluessel || "").localeCompare(String(a.schluessel || "")));
    for (const w of ws) w.dossiers.sort((a, b) => String(lnNummerVon(a) || "~").localeCompare(String(lnNummerVon(b) || "~")) || String(a.baustelle || "").localeCompare(String(b.baustelle || ""), "de"));
    return { ...g, anzahl: g.dossiers.length, zaehler, wochen: ws };
  });
  return out.sort((a, b) => a.titel.localeCompare(b.titel, "de"));
}
