// ============================================================
//  24.12.2026 · T3 — CE QUE L'ÉCRAN DIT D'UNE RÉPÉTITION (PUR). Une ligne par panne jouée qui ouvre des heures : qui tombe, ce que cela
//  ouvre, ce que le plan de rechange fait, son état. Les noms viennent des Stammdaten que l'app a lues pour ce profil (namenAus), jamais
//  du calcul. Les pannes qui n'ouvrent rien ne font pas de ligne : elles sont comptées dans la phrase du bas.
// ============================================================
import { stundenText } from "../v2/kern/zeit.js";
import { ohneMedizin } from "../einsatzsteuerung/besterPlan/ungeprueft1226.js";

const L = (v) => (Array.isArray(v) ? v : []), txt = (v) => (v == null ? "" : String(v)).trim();
export const ZUSTAND_WORT = Object.freeze({ bereit: "Ersatzplan bereit", hand: "Von Hand zu regeln", teil: "Teillösung", ohne: "Keine Lösung" });

export function haeuserAus(stand) {
  const m = new Map();
  for (const u of L(stand && stand.unterkuenfte)) if (u && u.id != null) m.set(String(u.id), txt(u.name));
  return (id) => m.get(txt(id)) || "";
}
/** Qui tombe, en mots. Sans nom lu : le mot neutre. */
export function werFaellt(p, { name, fahrzeug, haus }) {
  if (p.art === "person") return name(p.id) || "Eine Person";
  if (p.art === "fahrzeug") return `Fahrzeug ${fahrzeug(p.id) || "ohne Kennzeichen"}`;
  return `Unterkunft ${haus(p.id) || "ohne Namen"}`;
}
/**
 * @returns null (pas lu) | { satz, tag, zeilen: [{ key, art, wer, offen, weg, zustand, wort }], fuss }
 */
export function probeSicht(probe, { name = () => "", fahrzeug = () => "", haus = () => "" } = {}) {
  if (!probe || !probe.gelesen) return null;
  const zeilen = L(probe.plaene).filter((p) => p.zustand !== "ruhig").map((p) => ({ key: p.key, art: p.art, wer: werFaellt(p, { name, fahrzeug, haus }),
    offen: `${stundenText(p.minutenVerlust)} offen`, zustand: p.zustand, wort: ZUSTAND_WORT[p.zustand],
    weg: p.option ? `${p.option.titel}${p.zustand === "teil" ? `, ${stundenText(p.minutenRest)} bleiben offen` : ""}${p.bestaetigungOffen ? ", Bestätigung offen" : ""}` : txt(p.ohneOption && p.ohneOption.text) || "Niemand kann einspringen." }));
  const g = probe.geprueft || {}, n = (g.person || 0) + (g.fahrzeug || 0) + (g.haus || 0);
  const teile = [g.person ? `${g.person} ${g.person === 1 ? "Person" : "Personen"}` : "", g.fahrzeug ? `${g.fahrzeug} ${g.fahrzeug === 1 ? "Fahrzeug" : "Fahrzeuge"}` : "", g.haus ? `${g.haus} ${g.haus === 1 ? "Unterkunft" : "Unterkünfte"}` : ""].filter(Boolean);
  const mehr = [n ? `Durchgespielt: ${teile.join(", ")}.` : "", probe.zahl.ruhig ? `${probe.zahl.ruhig === 1 ? "1 Ausfall öffnet" : `${probe.zahl.ruhig} Ausfälle öffnen`} keine Schicht.` : "",
    L(probe.ohneRechnung).length ? `${probe.ohneRechnung.length === 1 ? "1 Ausfall ließ" : `${probe.ohneRechnung.length} Ausfälle ließen`} sich nicht rechnen.` : "",
    ohneMedizin(probe.nichtGelesen).length ? `Nicht gelesen: ${ohneMedizin(probe.nichtGelesen).join(", ")}.` : ""].filter(Boolean);
  return { satz: probe.satz, tag: probe.tag, zeilen, fuss: mehr.join(" ") };
}

/** Lot 2c · ce qui est déjà tombé, à l'écran : { satz, zeilen: [{ key, plan, wer, wann, offen, weg, zustand, wort }] } | null. */
export function schonSicht(schon, { name = () => "", fahrzeug = () => "" } = {}) {
  if (!schon || !schon.gelesen || !L(schon.plaene).length) return null;
  return { zeilen: schon.plaene.map((p) => ({ key: p.key, plan: { art: p.art, id: p.id, tag: p.tag, bis: p.art === "fahrzeug" ? null : p.bis || p.tag }, art: p.art, wer: p.art === "fahrzeug" ? `Fahrzeug ${fahrzeug(p.id) || "ohne Kennzeichen"}` : name(p.id) || "Eine Person",
    wann: p.art === "fahrzeug" ? `ab ${tagKurzWort(p.tag)}` : p.bis && p.bis !== p.tag ? `${tagKurzWort(p.tag)} bis ${tagKurzWort(p.bis)}` : tagKurzWort(p.tag), offen: `${stundenText(p.minutenVerlust)} offen`, zustand: p.zustand, wort: ZUSTAND_WORT[p.zustand],
    weg: p.option ? `${p.option.titel}${p.zustand === "teil" ? `, ${stundenText(p.minutenRest)} bleiben offen` : ""}` : txt(p.ohneOption && p.ohneOption.text) || "Niemand kann einspringen." })) };
}

const WT = ["So.", "Mo.", "Di.", "Mi.", "Do.", "Fr.", "Sa."];
/** « Mo., 28.12. » d'un jour « AAAA-MM-JJ ». */
export function tagKurzWort(tag) { const [j, m, t] = String(tag).split("-").map(Number); return `${WT[new Date(Date.UTC(j, m - 1, t)).getUTCDay()]}, ${String(t).padStart(2, "0")}.${String(m).padStart(2, "0")}.`; }
/** Lot 3 · la semaine à l'écran : la phrase, puis un jour par ligne ; nommées, seulement les pannes sans solution entière. */
export function wocheSicht(woche, { name = () => "", fahrzeug = () => "", haus = () => "" } = {}) {
  if (!woche || !woche.gelesen) return null;
  const tage = L(woche.tage).map((t) => {
    const z = t.zahl || {}, teile = [z.bereit ? `${z.bereit} bereit` : "", z.hand ? `${z.hand} von Hand` : "", z.teil ? `${z.teil} Teillösung` : "", z.ohne ? `${z.ohne} ohne Lösung` : ""].filter(Boolean);
    return { tag: t.tag, wort: tagKurzWort(t.tag), ton: !t.gelesen ? "ng" : z.ohne || z.teil ? "offen" : "gut",
      text: !t.gelesen ? "nicht gelesen" : !t.von ? "niemand eingeplant" : teile.length ? teile.join(" · ") : "kein Ausfall öffnet eine Schicht",
      schwer: L(t.schwer).map((p) => ({ key: `${t.tag}:${p.key}`, wer: werFaellt(p, { name, fahrzeug, haus }), offen: `${stundenText(p.minutenVerlust)} offen`, wort: ZUSTAND_WORT[p.zustand],
        weg: p.option ? `${p.option.titel}, ${stundenText(p.minutenRest)} bleiben offen` : txt(p.ohneOption && p.ohneOption.text) || "Niemand kann einspringen." })) };
  });
  return { satz: woche.satz, tage };
}
