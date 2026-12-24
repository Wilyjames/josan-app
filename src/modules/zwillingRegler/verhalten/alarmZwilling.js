// ============================================================
//  Z1 · F5b (13.12.2026) — GROUPE « ALARM » (concept ch. 6) : Dokumentation, Datencenter, Abwesenheit → Ersatz,
//  Arbeitsunfall → Geschäftsführung. Clé zwilling:modul_verhalten_1213. Logique PURE : aucune lecture, aucune écriture.
//
//   · dokumentationBefund — « Nachweise und Leitfäden an ihrem Objekt » : chaque pièce archivée de l'Abteilung à son
//     objet. Le SEUL lien lisible est le Fokus de la pièce (texte choisi au moment du tirage) : il est reconnu comme
//     Mitarbeiter (liste des Stammdaten) ou Fahrzeug (Kennzeichen du Fuhrpark) ; un Fokus que rien ne reconnaît est dit
//     tel quel (« Objekt nicht erkannt ») ; une pièce sans Fokus vaut pour toute l'Abteilung. Les Leitfäden : aucune
//     donnée de la maison ne les porte → « nicht gemessen ».
//   · datencenterBefund — « Ein eingegangenes Dokument hängt sich an sein Objekt und schließt die passende Anfrage » :
//     chaque pièce au Stand « neu » à son objet, lu de sa source (LN → Schicht = Kasten + Tag ; Rechnung, Foto →
//     Baustelle ; Mitarbeiter-Dokument → Mitarbeiter ; Fahrzeug-Dokument, Übergabe → Fahrzeug), et la réclamation
//     ouverte qu'elle règle (cloche « Dokument angefordert » de la Verwaltung, « Dokument läuft ab » du Datencenter :
//     même homme, même type de pièce). La catégorie santé et la paie n'entrent jamais ici. Fermer = geste explicite :
//     le Stand passe à « bearbeitet » par la porte du Datencenter (droit `dateien`, Verlauf), puis la cloche réglée
//     est retirée par la porte des cloches — exactement ce que fait `anforderungErledigen` (verwaltung).
//   · ersatzBefund — une absence accordée (quel que soit son motif, jamais lu ici : la question est posée à
//     `abwesend(schicht)`, le prédicat de abwesenheit/deckung.js) rend les Schichten de la personne « ohne Besetzung »
//     dans les 14 jours ; le remplaçant : même fonction, libre au plan, pas absent, et planbar ce jour-là pour cette
//     fonction selon `maPlanbar` (la porte de l'Einplanung). L'IMPACT mesuré de ces Schichten (concept, ligne 373),
//     seulement depuis des sources déjà lues par l'app : heures (schichtStunden/stundenSumme d'etape5/impakt.js —
//     inconnu = null, jamais 0), LN du Kasten-jour déjà commencé (state:ln, lnKey/lnRecMitInhalt), Fahrgemeinschaft
//     de la personne ce jour-là (maFgStatusAm), nuits réservées libérées (unterkunftZwilling.js : même règle de nuit).
//     Une source non lue est dite « nicht gemessen ».
//   · unfallBefund — chaque « Arbeitsunfall gemeldet » du Verlauf (14 jours) : date, Baustelle. Rien d'autre n'est lu
//     de l'entrée (ni la personne, ni un mot sur la blessure : ils n'y sont d'ailleurs pas).
// ============================================================
import { maPlanbar, funktionsSchluessel, funktionenVon } from "../../verwaltung/logic.js";
import { namensSchluessel } from "../../../lib/format.js";
import { schichtStunden, stundenSumme } from "../etape5/impakt.js";
import { offeneStuecke, typenDerAnforderung } from "../../verwaltung/anforderungSammeln.js";
import { lnKey, lnRecMitInhalt } from "../../ln/logic.js";
import { maFgStatusAm } from "../../fahrgemeinschaft/logic.js";
import { arbeitsTage, tageVon, deckt, aktiv } from "./unterkunftZwilling.js";

const TAGE = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];
const iso10 = (t) => String(t || "").slice(0, 10);
const gueltigIso = (t) => /^\d{4}-\d{2}-\d{2}$/.test(iso10(t));
const plus = (t, n) => { const d = new Date(`${iso10(t)}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const kurz = (t) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(t || "")); return m ? `${m[3]}.${m[2]}.` : ""; };
const tagKurz = (t) => { if (!gueltigIso(t)) return ""; const d = new Date(`${iso10(t)}T12:00:00Z`); return `${TAGE[d.getUTCDay()]} ${kurz(t)}`; };
const n1 = (n, ein, mehr) => `${n} ${n === 1 ? ein : mehr}`;
const txt = (x) => String(x == null ? "" : x).trim();
const BERLIN_TAG = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit" });
const BERLIN_ZEIT = new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit", hour12: false });
/** Le jour (Berlin) d'un horodatage ; un jour nu reste tel quel. */
export function tagVon(x) {
  const s = txt(x);
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  const d = new Date(s);
  return s && !Number.isNaN(d.getTime()) ? BERLIN_TAG.format(d) : "";
}
const zeitVon = (x) => { const d = new Date(txt(x)); return txt(x) && !Number.isNaN(d.getTime()) && !/^\d{4}-\d{2}-\d{2}$/.test(txt(x)) ? BERLIN_ZEIT.format(d).replace(/^24:/, "00:") : ""; };

// ------------------------------------------------------------
//  ① DOKUMENTATION — la pièce archivée à son objet (Fokus)
// ------------------------------------------------------------
const PERIODE = Object.freeze({ tag: "Tag", woche: "Woche", monat: "Monat", jahr: "Jahr" });

/** L'objet d'un Fokus : { art, name } ou null (pas de Fokus) ; art "unbekannt" quand rien ne le reconnaît. */
export function fokusObjekt(fokus, { mitarbeiter = [], fahrzeuge = [] } = {}) {
  const f = txt(fokus);
  if (!f) return null;
  const m = (Array.isArray(mitarbeiter) ? mitarbeiter : []).find((x) => x && x.name && namensSchluessel(x.name) === namensSchluessel(f));
  if (m) return { art: "Mitarbeiter", name: m.name };
  const kz = (s) => txt(s).toUpperCase().replace(/[\s-]+/g, "");
  const fz = (Array.isArray(fahrzeuge) ? fahrzeuge : []).find((x) => x && x.kennzeichen && kz(x.kennzeichen) === kz(f));
  if (fz) return { art: "Fahrzeug", name: fz.kennzeichen };
  return { art: "unbekannt", name: f };
}

export function dokumentationBefund({ archiv = [], mitarbeiter = [], fahrzeuge = null, oeffnen = null } = {}) {
  const liste = (Array.isArray(archiv) ? archiv : []).filter((e) => e && e.nummer);
  const fzGelesen = Array.isArray(fahrzeuge);
  const gruppen = new Map();
  const unbekannt = [];
  const ohne = [];
  for (const e of liste) {
    const o = fokusObjekt(e.fokus, { mitarbeiter, fahrzeuge: fzGelesen ? fahrzeuge : [] });
    if (!o) { ohne.push(e); continue; }
    if (o.art === "unbekannt") { unbekannt.push({ e, o }); continue; }
    const k = `${o.art}|${o.name}`;
    if (!gruppen.has(k)) gruppen.set(k, { o, stuecke: [] });
    gruppen.get(k).stuecke.push(e);
  }
  const neueste = (l) => l.slice().sort((a, b) => String(b.erstelltAm || "").localeCompare(String(a.erstelltAm || "")))[0];
  const zeilen = [];
  for (const { e, o } of unbekannt) {
    zeilen.push({ key: `dok|u|${e.id || e.nummer}`, tag: kurz(tagVon(e.erstelltAm)), klein: `Version ${e.version || 1}`, wer: e.nummer, was: `Fokus „${o.name}“`,
      grund: fzGelesen ? "Objekt nicht erkannt — kein Mitarbeiter und kein Fahrzeug dieses Namens" : "Objekt nicht erkannt — kein Mitarbeiter dieses Namens (Fahrzeuge nicht gelesen)",
      warum: ["Der Fokus ist ein frei geschriebener Text; er kann eine Baustelle oder ein Artikel sein — das ist nicht lesbar.", "Mitarbeiter: Namen der Stammdaten. Fahrzeuge: Kennzeichen des Fuhrparks."],
      ton: "orange", rang: 0, stueck: e });
  }
  for (const [k, g] of gruppen) {
    const n = neueste(g.stuecke);
    zeilen.push({ key: `dok|${k}`, tag: kurz(tagVon(n.erstelltAm)), klein: n1(g.stuecke.length, "Stück", "Stücke"), wer: g.o.name, was: g.o.art,
      grund: `Neueste: ${n.nummer} · Version ${n.version || 1} · ${PERIODE[n.art] || n.art || ""} ${n.schluessel || ""}`.trim(),
      warum: g.stuecke.slice(0, 6).map((x) => `${x.nummer} · Version ${x.version || 1}${x.stand === "endgueltig" ? " · endgültig" : " · vorläufig"}`),
      ton: "info", rang: 1, stueck: n });
  }
  if (ohne.length) {
    const n = neueste(ohne);
    zeilen.push({ key: "dok|ohne", tag: kurz(tagVon(n.erstelltAm)), klein: n1(ohne.length, "Stück", "Stücke"), wer: "Ganze Abteilung", was: "ohne Fokus",
      grund: "Ohne Objekt: gilt für die ganze Abteilung im Zeitraum", warum: ohne.slice(0, 6).map((x) => `${x.nummer} · Version ${x.version || 1}`), ton: "ok", rang: 2, stueck: n });
  }
  zeilen.sort((a, b) => a.rang - b.rang);
  const anObjekt = liste.length - ohne.length - unbekannt.length;
  const erste = zeilen.find((z) => z.stueck && z.stueck.dateiId);
  return {
    titel: !liste.length ? "Noch keine archivierte Dokumentation in dieser Abteilung"
      : unbekannt.length ? `${n1(unbekannt.length, "Stück", "Stücke")} mit Fokus ohne erkanntes Objekt`
        : `${n1(anObjekt, "Stück", "Stücke")} an ${n1(gruppen.size, "Objekt", "Objekten")}`,
    ruhig: !liste.length,
    ruhigText: "Noch keine archivierte Dokumentation in dieser Abteilung",
    ruhigSub: "Leitfäden gehören in der App zu keinem Objekt, sie stehen im Tutorial.",
    sub: "Jede archivierte Dokumentation an ihrem Objekt (Fokus: Mitarbeiter oder Fahrzeug). Leitfäden gehören in der App zu keinem Objekt, sie stehen im Tutorial.",
    zahlen: [
      { n: anObjekt, text: "an Objekt", ton: anObjekt ? "info" : "ok" },
      { n: unbekannt.length, text: "nicht erkannt", ton: unbekannt.length ? "orange" : "ok" },
      { n: ohne.length, text: "ganze Abteilung", ton: "ok" },
    ],
    zeilen,
    listeLabel: "Dokumentationen an ihrem Objekt",
    aktion: erste && typeof oeffnen === "function" ? { text: `${erste.stueck.nummer} öffnen`, anker: "zwilling.doku-oeffnen", los: () => oeffnen(erste.stueck) } : null,
  };
}

// ------------------------------------------------------------
//  ② DATENCENTER — la pièce entrée, son objet, la réclamation qu'elle règle
// ------------------------------------------------------------
/** Catégories qui n'entrent jamais dans ce panneau (santé et paie d'une personne). */
export const DC_NIE = Object.freeze(["au", "lohn"]);

/** Le lundi d'une semaine du plan d'après son tag « 14.12-20.12.26 ». */
export function montagAusTag(tag) {
  const m = /^(\d{2})\.(\d{2})-(\d{2})\.(\d{2})\.(\d{2})$/.exec(txt(tag));
  if (!m) return "";
  const jahr = 2000 + Number(m[5]) - (Number(m[2]) > Number(m[4]) ? 1 : 0);
  return `${jahr}-${m[2]}-${m[1]}`;
}

/** L'objet d'une pièce du centre, lu de sa source : { art, name } ou null. */
export function dokObjekt(d, { maName = () => "" } = {}) {
  if (!d) return null;
  const h = d.herkunft || {};
  const bezug = txt(d.bezug);
  if (d.kategorie === "ln" && h.key) {
    const [tag, , dd] = String(h.key).split("|");
    const mo = montagAusTag(tag);
    const iso = mo && Number.isFinite(Number(dd)) ? plus(mo, Number(dd)) : "";
    return bezug ? { art: iso ? "Schicht" : "Baustelle", name: iso ? `${bezug} · ${tagKurz(iso)}` : bezug } : null;
  }
  if (["rechnung", "foto"].includes(d.kategorie)) return bezug ? { art: "Baustelle", name: bezug } : null;
  if (d.kategorie === "ma_dokument") {
    const id = h.view === "stamm" ? h.id : h.maId;
    const n = txt(maName(id)) || txt(bezug.split(" · ")[0]);
    return n ? { art: "Mitarbeiter", name: n } : null;
  }
  if (d.kategorie === "fahrzeug") return bezug ? { art: "Fahrzeug", name: bezug } : null;
  if (d.kategorie === "protokoll") { const kz = txt(String(d.name || "").split(" · ")[1]); return kz ? { art: "Fahrzeug", name: kz } : null; }
  return null;
}

/** La réclamation ouverte que la pièce `d` règle : la cloche, ou null. `eintraege` : maDokumente ; `typen` : dokumentTypen. */
export function passendeAnfrage(d, { eintraege = [], typen = [], anfragen = [] } = {}) {
  if (!d || !String(d.id || "").startsWith("md:")) return null;
  const eid = String(d.id).slice(3);
  const liste = Array.isArray(eintraege) ? eintraege : [];
  const e = liste.find((x) => x && String(x.id) === eid);
  if (!e || !e.mitarbeiterId || !e.typId) return null;
  const typ = (Array.isArray(typen) ? typen : []).find((t) => t && t.id === e.typId);
  if (typ && typ.kategorie === "medizinisch") return null;   // la pièce médicale ne se nomme ni ne se rapproche ici
  const eingang = tagVon(e.createdAt);
  for (const a of Array.isArray(anfragen) ? anfragen : []) {
    if (!a || !a.id) continue;
    const id = String(a.id);
    let trifft = id.startsWith(`dokument-angefordert:${e.mitarbeiterId}:`) && typenDerAnforderung(a).includes(e.typId) && !offeneStuecke(a, liste).length;   // eine Liste von Stücken : erst wenn das letzte da ist
    if (!trifft && id.startsWith("unterlage-angefordert:md:")) {
      const alt = liste.find((x) => x && String(x.id) === id.slice("unterlage-angefordert:md:".length));
      trifft = !!alt && String(alt.id) !== eid && alt.mitarbeiterId === e.mitarbeiterId && alt.typId === e.typId;
    }
    if (!trifft) continue;
    const gestellt = tagVon(a.created_at);
    if (eingang && gestellt && eingang < gestellt) continue;   // la pièce était là AVANT la demande : elle n'y répond pas
    return { anfrage: a, typName: (typ && (typ.name || typ.label)) || "Dokument", gestellt };
  }
  return null;
}

export function datencenterBefund({ dokumente = [], eintraege = [], typen = [], anfragen = null, mitarbeiter = [], schliessen = null } = {}) {
  const maName = (id) => { const m = (Array.isArray(mitarbeiter) ? mitarbeiter : []).find((x) => x && id && x.id === id); return (m && m.name) || ""; };
  const neu = (Array.isArray(dokumente) ? dokumente : []).filter((d) => d && !d.geloescht && (d.bearbStatus || "neu") === "neu" && !DC_NIE.includes(d.kategorie));
  const anfragenGelesen = Array.isArray(anfragen);
  const zeilen = [];
  let mitObjekt = 0, ohneObjekt = 0, erledigt = 0;
  for (const d of neu) {
    const o = dokObjekt(d, { maName });
    const p = anfragenGelesen ? passendeAnfrage(d, { eintraege, typen, anfragen }) : null;
    if (o) mitObjekt++; else ohneObjekt++;
    if (p) erledigt++;
    const grund = p ? `Schließt die Anfrage vom ${kurz(p.gestellt) || "—"}: ${p.typName}`
      : o ? `Hängt an ${o.art === "Schicht" ? "der Schicht" : o.art === "Baustelle" ? "der Baustelle" : o.art === "Fahrzeug" ? "dem Fahrzeug" : "dem Mitarbeiter"}`
        : "Kein Objekt aus der Quelle lesbar — bitte zuordnen";
    zeilen.push({
      key: `dc|${d.id}`, tag: kurz(tagVon(d.datum)), klein: o ? o.art : "ohne Objekt", wer: o ? o.name : (d.name || "Dokument"), was: o ? (d.name || "Dokument") : "",
      grund,
      warum: [
        o ? `Objekt aus der Quelle des Dokuments gelesen (${o.art}).` : "Die Quelle dieses Dokuments nennt keine Baustelle, keine Schicht, keinen Mitarbeiter und kein Fahrzeug.",
        p ? "Gleicher Mitarbeiter, gleicher Dokumenttyp, nach der Anfrage eingegangen." : "",
        p ? "„Erledigen“: Stand „bearbeitet“ (mit Verlauf) und die Anfrage wird beim Mitarbeiter geschlossen." : "",
      ].filter(Boolean),
      ton: p ? "orange" : o ? "info" : "orange", rang: p ? 0 : o ? 2 : 1, dok: d, passend: p,
    });
  }
  zeilen.sort((a, b) => a.rang - b.rang || String(b.dok.datum || "").localeCompare(String(a.dok.datum || "")));
  const erste = zeilen.find((z) => z.passend);
  return {
    titel: !neu.length ? "Kein neues Dokument wartet"
      : erledigt ? `${n1(erledigt, "eingegangenes Dokument schließt", "eingegangene Dokumente schließen")} eine offene Anfrage`
        : `${n1(neu.length, "neues Dokument", "neue Dokumente")}: ${mitObjekt} an ihrem Objekt`,
    ruhig: !neu.length,
    ruhigText: "Kein neues Dokument wartet — jedes Dokument ist bearbeitet",
    sub: anfragenGelesen
      ? "Jedes neue Dokument an seinem Objekt (Baustelle, Schicht, Mitarbeiter, Fahrzeug) und die offene Anfrage, die es erfüllt. Geschlossen wird nur auf Knopfdruck."
      : "Jedes neue Dokument an seinem Objekt. Offene Anfragen: nicht gelesen.",
    zahlen: [
      { n: mitObjekt, text: "an Objekt", ton: mitObjekt ? "info" : "ok" },
      { n: ohneObjekt, text: "ohne Objekt", ton: ohneObjekt ? "orange" : "ok" },
      { n: anfragenGelesen ? erledigt : "—", text: "Anfragen erfüllt", ton: erledigt ? "orange" : "ok" },
    ],
    zeilen,
    listeLabel: "Neue Dokumente an ihrem Objekt",
    aktion: erste ? { text: "Anfrage erledigen", anker: "zwilling.dc-anfrage-erledigen",
      grund: typeof schliessen === "function" ? "" : "Auf diesem Schirm nicht verfügbar.",
      los: typeof schliessen === "function" ? () => schliessen(erste.dok, erste.passend.anfrage) : undefined } : null,
  };
}

// ------------------------------------------------------------
//  ③ ABWESENHEIT → ERSATZ : les Schichten d'une personne absente, sans Besetzung, et qui peut les reprendre
// ------------------------------------------------------------
export const ERSATZ_HORIZONT = 14;
const personKey = (s) => (s && s.maId ? `id:${s.maId}` : `n:${namensSchluessel((s && s.name) || "")}`);
const dezimal = (x) => String(x).replace(".", ",");
const gleich = (a, b) => (a.maId && b.maId ? a.maId === b.maId : !!namensSchluessel(a.name || "") && namensSchluessel(a.name || "") === namensSchluessel(b.name || ""));

/**
 * L'impact mesuré des Schichten libérées par une absence — rien d'autre que ce que l'app lit déjà ; une source `null`
 * (non lue) est dite « nicht gemessen », jamais comptée zéro.
 *  · LN : la Schicht tombe dans un Kasten-jour (`${weekTag}|${block}|${tag}`) dont le Leistungsnachweis est déjà
 *    commencé ou envoyé (lnRecMitInhalt : la coquille vide ne compte pas) → « Nachweis ändert sich » ;
 *  · Fahrt : la Fahrgemeinschaft (bestätigt, ou en « Problem ») où la personne est inscrite ce jour-là (maFgStatusAm) ;
 *  · Bett : une nuit réservée (deckt) qui ne servait QUE la Schicht libérée — on dort là où l'on travaille, la veille
 *    ou le jour même (même règle que unterkunftZwilling.js) ; une nuit encore utile à une autre Schicht reste prise.
 * → { zeile(s) : lignes « Warum? », summe() : phrases du sous-titre, zahlen() : { lnAendert, fahrten, naechte } }
 */
export function ersatzWirkung({ alle = [], istAbw = () => null, lnState = null, fahrgemeinschaften = null, unterkuenfte = null } = {}) {
  const lnGelesen = !!lnState && typeof lnState === "object";
  const fgListe = Array.isArray(fahrgemeinschaften) ? fahrgemeinschaften : null;
  const ukListe = Array.isArray(unterkuenfte) ? unterkuenfte.filter(aktiv) : null;
  const rest = ukListe ? arbeitsTage(alle.filter((x) => !istAbw(x))) : null;
  const naechteVergeben = new Set();
  let lnAendert = 0, naechte = 0, lnOhneOrt = 0;
  const gruppen = new Set();
  const zeile = (s) => {
    const out = [];
    const sh = schichtStunden(s);
    out.push(sh == null ? "Stunden: ohne Uhrzeit im Plan — nicht gemessen" : `${dezimal(sh)} Stunden Schicht frei`);
    if (lnGelesen && (s.weekTag == null || s.block == null || s.tag == null)) lnOhneOrt++;
    if (!lnGelesen || s.weekTag == null || s.block == null || s.tag == null) out.push("LN nicht gemessen");
    else if (lnRecMitInhalt(lnState[lnKey(s.weekTag, s.block, s.tag)])) { lnAendert++; out.push("Nachweis ändert sich: der Leistungsnachweis dieses Tages ist schon begonnen oder gesendet"); }
    if (!fgListe) out.push("Fahrt nicht gemessen");
    else {
      let st = s.maId ? maFgStatusAm({ fahrgemeinschaften: fgListe, maIdOderName: s.maId, datum: s.datum }) : { stufe: "nicht_organisiert" };
      if (!st.fg && s.name) st = maFgStatusAm({ fahrgemeinschaften: fgListe, maIdOderName: s.name, datum: s.datum });
      if (st.fg) {
        const fg = st.fg;
        gruppen.add(fg.id || `${fg.datum}|${fg.baustelle}|${(fg.fahrer && fg.fahrer.name) || ""}`);
        const andere = [fg.fahrer, ...(fg.mitfahrer || [])].filter((p) => p && (p.maId || p.name) && !gleich(p, s)).length;
        out.push(`Fahrt neu ordnen: Gruppe ${txt(fg.baustelle) || "ohne Baustelle"}${st.stufe === "fahrer" ? ", am Steuer" : ""} (${andere} Mitfahrende)`);
      }
    }
    if (!ukListe) out.push("Bett nicht gemessen");
    else {
      for (const u of ukListe) for (const b of u.belegungen || []) {
        if (!b || !gleich(b, s)) continue;
        const genutzt = tageVon(rest, b);
        const frei = [plus(s.datum, -1), s.datum].filter((t) => deckt(b, t) && !genutzt.has(t) && !genutzt.has(plus(t, 1)) && !naechteVergeben.has(`${u.id}|${b.id || b.name}|${t}`));
        if (!frei.length) continue;
        for (const t of frei) naechteVergeben.add(`${u.id}|${b.id || b.name}|${t}`);
        naechte += frei.length;
        out.push(`Bett: ${n1(frei.length, "Nacht", "Nächte")} frei${u.name ? ` (${u.name})` : ""}`);
      }
    }
    return out;
  };
  const lnGemessen = () => lnGelesen && !lnOhneOrt;   // une Schicht sans Kasten-jour : le LN n'est pas mesuré pour le lot
  return {
    zeile,
    zahlen: () => ({ lnAendert: lnGemessen() ? lnAendert : null, fahrten: fgListe ? gruppen.size : null, naechte: ukListe ? naechte : null }),
    summe: () => [
      !lnGemessen() ? "LN nicht gemessen" : lnAendert ? `Nachweis ändert sich bei ${n1(lnAendert, "Schicht", "Schichten")}` : "kein begonnener Nachweis betroffen",
      !fgListe ? "Fahrt nicht gemessen" : gruppen.size ? `Fahrt neu ordnen: ${n1(gruppen.size, "Gruppe", "Gruppen")}` : "keine Fahrgemeinschaft betroffen",
      !ukListe ? "Bett nicht gemessen" : naechte ? `${n1(naechte, "Nacht", "Nächte")} Bett frei` : "kein gebuchtes Bett betroffen",
    ],
  };
}

/**
 * `schichten` : [{ maId, name, datum, funktion, baustelle, von, bis }] ; `abwesend(s)` : le prédicat de la maison
 * (abwesenheit/deckung.js) — vrai quand une absence accordée couvre ce jour pour cette personne. Rien d'autre de
 * l'absence n'est lu.
 */
export function ersatzBefund({ schichten = [], abwesend = null, mitarbeiter = [], maDokumente = [], dokumentTypen = [], maFunktionen = {}, einstellungen = null, heute = "", horizont = ERSATZ_HORIZONT, lnState = null, fahrgemeinschaften = null, unterkuenfte = null } = {}) {
  const istAbw = typeof abwesend === "function" ? abwesend : () => null;
  const ende = gueltigIso(heute) ? plus(heute, horizont - 1) : "";
  const alle = (Array.isArray(schichten) ? schichten : []).filter((s) => s && gueltigIso(s.datum));
  const fenster = alle.filter((s) => ende && s.datum >= heute && s.datum <= ende).sort((a, b) => (a.datum < b.datum ? -1 : a.datum > b.datum ? 1 : 0));
  const plantAm = new Map();
  for (const s of alle) { if (!plantAm.has(s.datum)) plantAm.set(s.datum, new Set()); plantAm.get(s.datum).add(personKey(s)); plantAm.get(s.datum).add(`n:${namensSchluessel(s.name || "")}`); }
  const ma = (Array.isArray(mitarbeiter) ? mitarbeiter : []).filter((m) => m && m.id && !m.deletedAt && !m.geloescht);
  const fnVon = new Map(ma.map((m) => [m.id, new Set(funktionsSchluessel(funktionenVon(m, maFunktionen)))]));
  const doksVon = new Map();
  for (const d of Array.isArray(maDokumente) ? maDokumente : []) { if (!d || d.deletedAt) continue; if (!doksVon.has(d.mitarbeiterId)) doksVon.set(d.mitarbeiterId, []); doksVon.get(d.mitarbeiterId).push(d); }
  const urteil = new Map();
  const planbar = (m, fn, datum) => {
    const k = `${m.id}|${fn}|${datum}`;
    if (!urteil.has(k)) { let p = null; try { p = maPlanbar(doksVon.get(m.id) || [], dokumentTypen, fn ? [fn] : funktionenVon(m, maFunktionen).slice(0, 1), new Date(`${datum}T12:00:00`), einstellungen, { maId: m.id }); } catch { p = null; } urteil.set(k, !!(p && p.planbar)); }
    return urteil.get(k);
  };
  const zeilen = [];
  const personen = new Set();
  let ohneErsatz = 0;
  const wirkung = ersatzWirkung({ alle, istAbw, lnState, fahrgemeinschaften, unterkuenfte });
  const freigeworden = [];
  for (const s of fenster) {
    if (!istAbw(s)) continue;
    freigeworden.push(s);
    const w = wirkung.zeile(s);
    personen.add(personKey(s));
    const code = funktionsSchluessel(s.funktion ? [s.funktion] : [])[0] || "";
    const geplant = plantAm.get(s.datum) || new Set();
    const frei = ma.filter((x) => personKey({ maId: x.id }) !== personKey(s) && namensSchluessel(x.name || "") !== namensSchluessel(s.name || "")
      && (!code || (fnVon.get(x.id) || new Set()).has(code))
      && !geplant.has(`id:${x.id}`) && !geplant.has(`n:${namensSchluessel(x.name || "")}`)
      && !istAbw({ maId: x.id, name: x.name, datum: s.datum })
      && planbar(x, s.funktion || "", s.datum));
    if (!frei.length) ohneErsatz++;
    zeilen.push({
      key: `ez|${personKey(s)}|${s.datum}|${s.baustelle || ""}|${zeilen.length}`, tag: tagKurz(s.datum), klein: s.funktion || "ohne Funktion",
      wer: s.baustelle || "Baustelle", was: `statt ${s.name || "Person"}`,
      grund: frei.length ? `Ohne Besetzung — Ersatz: ${frei.slice(0, 3).map((x) => x.name).join(", ")}${frei.length > 3 ? ` (+${frei.length - 3})` : ""}` : "Ohne Besetzung — kein Ersatz frei und einsetzbar",
      warum: [
        `${s.name || "Die Person"} ist an diesem Tag abwesend gemeldet; die Schicht steht noch auf ${s.name ? "ihrem Namen" : "dieser Person"}.`,
        `${s.von && s.bis ? `${s.von}–${s.bis} · ` : ""}${s.funktion ? `Funktion ${s.funktion}` : "Ohne Funktion im Plan"}`,
        "Ersatz: gleiche Funktion, laut Plan frei, nicht abwesend, Nachweise zum Tag gültig (wie bei der Einplanung).",
        ...frei.slice(3, 8).map((x) => `auch ${x.name}`),
        ...w,
      ],
      ton: frei.length ? "orange" : "rot", rang: frei.length ? 1 : 0,
    });
  }
  zeilen.sort((a, b) => a.rang - b.rang);
  const h = stundenSumme(freigeworden);
  const hText = h.stunden == null ? "Stunden frei (ohne Uhrzeit im Plan)" : h.bekannt < h.gesamt ? `Stunden frei (${h.bekannt} von ${h.gesamt} Schichten mit Uhrzeit)` : "Stunden frei";
  return {
    titel: !zeilen.length ? "Keine Schicht der nächsten 14 Tage fällt durch eine Abwesenheit aus"
      : ohneErsatz ? `${n1(zeilen.length, "Schicht", "Schichten")} ohne Besetzung, ${ohneErsatz} davon ohne Ersatz`
        : `${n1(zeilen.length, "Schicht", "Schichten")} ohne Besetzung — Ersatz verfügbar`,
    ruhig: !zeilen.length,
    ruhigText: "Keine Schicht der nächsten 14 Tage fällt durch eine Abwesenheit aus",
    sub: `Eine gemeldete Abwesenheit macht die Schichten der Person frei; vorgeschlagen wird, wer sie übernehmen kann. Besetzt wird wie gewohnt im Plan.${zeilen.length ? ` Wirkung: ${wirkung.summe().join(" · ")}.` : ""}`,
    wirkung: zeilen.length ? { stunden: h.stunden, stundenBekannt: h.bekannt, ...wirkung.zahlen() } : null,
    zahlen: [
      { n: zeilen.length, text: "ohne Besetzung", ton: zeilen.length ? "orange" : "ok" },
      { n: ohneErsatz, text: "ohne Ersatz", ton: ohneErsatz ? "rot" : "ok" },
      { n: h.stunden == null ? "—" : dezimal(h.stunden), text: hText, ton: h.stunden ? "info" : "ok" },
      { n: personen.size, text: personen.size === 1 ? "Person abwesend" : "Personen abwesend", ton: personen.size ? "info" : "ok" },
    ],
    zeilen,
    listeLabel: "Schichten ohne Besetzung",
  };
}

// ------------------------------------------------------------
//  ④ ARBEITSUNFALL → GESCHÄFTSFÜHRUNG
// ------------------------------------------------------------
export const UNFALL_AKTION = "arbeitsunfall_gemeldet";
export const UNFALL_FENSTER = 14;
/** La Baustelle d'une trace « arbeitsunfall_gemeldet » (details « Baustelle: … ») — rien d'autre n'en est lu. */
export function unfallBaustelle(e) {
  const d = e && e.details;
  if (d && typeof d === "object") return txt(d.baustelle);
  const m = /^Baustelle:\s*(.+)$/.exec(txt(d));
  return m ? txt(m[1]) : "";
}

export function unfallBefund({ eintraege = [], heute = "", fenster = UNFALL_FENSTER } = {}) {
  const ab = gueltigIso(heute) ? plus(heute, -(fenster - 1)) : "";
  const gesehen = new Set();
  const liste = [];
  for (const e of Array.isArray(eintraege) ? eintraege : []) {
    if (!e || e.aktion !== UNFALL_AKTION) continue;
    const id = txt(e.ref && e.ref.arbeitsunfallId) || txt(e.id);
    if (id && gesehen.has(id)) continue;
    const tag = tagVon(e.ts);
    if (!tag || (ab && tag < ab) || (heute && tag > heute)) continue;
    if (id) gesehen.add(id);
    liste.push({ id: id || `${tag}|${liste.length}`, tag, zeit: zeitVon(e.ts), baustelle: unfallBaustelle(e) });
  }
  liste.sort((a, b) => (a.tag < b.tag ? 1 : a.tag > b.tag ? -1 : 0));
  const heuteN = liste.filter((x) => x.tag === heute).length;
  const baustellen = new Set(liste.map((x) => x.baustelle).filter(Boolean));
  return {
    titel: !liste.length ? "Kein Arbeitsunfall in den letzten 14 Tagen gemeldet" : `${n1(liste.length, "Arbeitsunfall", "Arbeitsunfälle")} gemeldet`,
    ruhig: !liste.length,
    ruhigText: "Kein Arbeitsunfall in den letzten 14 Tagen gemeldet",
    sub: "Direkt an die Geschäftsführung: Tag und Baustelle jeder Meldung. Angaben zur Verletzung stehen nur im Verbandbuch.",
    zahlen: [
      { n: heuteN, text: "heute", ton: heuteN ? "rot" : "ok" },
      { n: liste.length, text: "in 14 Tagen", ton: liste.length ? "rot" : "ok" },
      { n: baustellen.size, text: baustellen.size === 1 ? "Baustelle" : "Baustellen", ton: baustellen.size ? "orange" : "ok" },
    ],
    zeilen: liste.map((x) => ({ key: `au|${x.id}`, tag: tagKurz(x.tag), klein: x.zeit ? `${x.zeit} Uhr` : "", wer: x.baustelle || "Baustelle nicht angegeben", was: "",
      grund: "Arbeitsunfall gemeldet", warum: ["Gemeldet über „Arbeitsunfall melden“; die Verwaltung führt den Eintrag im Verbandbuch, die Einsatzleitung prüft den Einsatz."], ton: "rot" })),
    listeLabel: "Gemeldete Arbeitsunfälle",
  };
}
