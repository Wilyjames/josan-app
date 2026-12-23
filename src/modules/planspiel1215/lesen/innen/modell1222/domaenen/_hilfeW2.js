// ============================================================
//  C2-PS-INNEN-W2 · 22.12.2026 — AIDE PURE des cinq domaines de cette fenêtre (fuhrpark, kraftstoff, fahrgemeinschaft, unterkunft,
//  material) pour la clé planspiel:innen_modell_1222. Ni React, ni réseau, ni horloge (« heute » est passé), ni paie.
//  Règle unique : ce qui n'a pas été lu vaut null et se nomme dans `nichtGelesen` ; jamais 0, jamais une valeur supposée.
// ============================================================
import { euro as euroApp } from "../../../../../../lib/format.js";   // la monnaie n'est jamais composée à la main (n°91)
import { txt, liste, istObj, isoTag, istFehler, namenRegel, nurSelbst, bueroSicht, baustellenIndex } from "../../_innen.js";
import { kwGrenzen, kwVon } from "../../kw.js";
import { adresseBauen, linkAdresse } from "../../../../../../lib/navigation/adresse.js";
import { berlinTag } from "../../../../../../lib/dates.js";

export { txt, liste, istObj, isoTag, baustellenIndex };

/** Le jour (AAAA-MM-JJ) d'une date ou d'un instant : un instant se lit au jour de Berlin. null si illisible. */
export function tagAus(v) {
  const s = txt(v);
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  if (/^\d{4}-\d{2}-\d{2}T/.test(s)) return berlinTag(s) || null;
  return isoTag(s) || null;
}
/** TT.MM.JJJJ, ou null. */
export function datumDe(v) {
  const t = tagAus(v);
  return t ? `${t.slice(8, 10)}.${t.slice(5, 7)}.${t.slice(0, 4)}` : null;
}
export function plusTage(tag, n) {
  const t = tagAus(tag);
  return t ? new Date(Date.parse(`${t}T00:00:00Z`) + n * 86400000).toISOString().slice(0, 10) : null;
}
/** Jours de `von` à `bis` (bis − von), ou null. */
export function tageBis(von, bis) {
  const a = tagAus(von), b = tagAus(bis);
  return a && b ? Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / 86400000) : null;
}
/** Un nombre lu, ou null (« 3 » et « 3,5 » se lisent ; vide ou texte : null). */
export function zahl(v) {
  if (typeof v === "number") return Number.isFinite(v) ? v : null;
  const s = txt(v).replace(",", ".");
  return /^-?\d+(\.\d+)?$/.test(s) ? Number(s) : null;
}
export const zahlDe = (n) => String(Math.round(n * 100) / 100).replace(".", ",");
export const mehr = (n, eins, viele) => `${zahlDe(n)} ${n === 1 ? eins : viele}`;
/** Des kilomètres lisibles : « 84.200 ». */
export const kmDe = (n) => { const [ganz, rest] = zahlDe(n).split(","); return ganz.replace(/\B(?=(\d{3})+(?!\d))/g, ".") + (rest ? `,${rest}` : ""); };   // sans « regard en arrière » : un vieil iPhone ne lirait plus la page (alte-iphones-1222)
const KONTAKT = /[^\s@]+@[^\s@]+|(?:\+|\b0(?!\d\.\d{1,2}\.\d{2}))[\d][\d\s/().-]{5,}\d/g;
/** Un texte écrit à la main, d'une ligne, sans point final ; un téléphone ou un e-mail n'en sort pas. null si vide. */
export function freiText(v, max = 160) {
  const t = txt(v).replace(/\d{4}-\d{2}-\d{2}(T\S*)?/g, (d) => datumDe(d) || "").replace(KONTAKT, "(Kontakt ausgelassen)").replace(/\s+/g, " ").replace(/\.{2,}/g, ",").replace(/\s+\./g, ".").replace(/[\s.;,]+$/, "").trim();
  return !t ? null : t.length > max ? `${t.slice(0, max).trim()} (gekürzt)` : t;
}
/** « A, B und C ». */
export const reihe = (l) => (l.length < 2 ? l.join("") : `${l.slice(0, -1).join(", ")} und ${l[l.length - 1]}`);
export const gleich = (a, b) => txt(a).toLowerCase().replace(/\s+/g, " ") === txt(b).toLowerCase().replace(/\s+/g, " ");

export const WOCHENTAG = Object.freeze(["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"]);

/** La semaine demandée (kw « 2026-W52 » ou une date), sinon celle de `heute` ; null si aucune n'est lisible. */
export const woche = (kw, heute) => kwGrenzen(kw || "") || (tagAus(heute) ? kwGrenzen(kwVon(tagAus(heute))) : null);
/** L'achse du temps : les sept jours de la semaine, un pas par jour. */
export const wochenStufen = (g) => (g ? g.tage.map((t, i) => ({ id: t, name: `${WOCHENTAG[i]} ${datumDe(t)}` })) : []);

/** Une source lue, sous la forme attendue ; sinon null et son mot dans `nichtGelesen`. */
export function leser(gelesen) {
  const q = istObj(gelesen) ? gelesen : {};
  const nichtGelesen = [];
  const fehlt = (wort) => { if (wort && !nichtGelesen.includes(wort)) nichtGelesen.push(wort); return null; };
  return {
    q, nichtGelesen, fehlt,
    reihe: (name, wort) => (Array.isArray(q[name]) ? q[name].filter(istObj) : fehlt(wort)),
    objekt: (name, wort) => (istObj(q[name]) && !istFehler(q[name]) ? q[name] : fehlt(wort)),
    teil: (o, name, wort) => (istObj(o) && Array.isArray(o[name]) ? o[name].filter(istObj) : fehlt(wort)),
  };
}

/** Qui se voit et sous quel nom : la règle unique de _innen.js (Büro : tous ; Mitarbeiter : lui seul ; sinon personne). */
export function personen(profil, selbst, mitarbeiter) {
  const regel = namenRegel(profil, { selbst, mitarbeiter });
  const sicht = nurSelbst(profil, selbst);
  const team = bueroSicht(profil);
  return {
    team, sicht: (id) => sicht(txt(id)),
    /** Le nom montrable d'une personne, ou null. Une personne sans id : son nom écrit, pour le bureau seulement. */
    name(id, name) {
      const i = txt(id);
      if (!i) return team ? txt(name) || null : null;
      if (!sicht(i)) return null;
      regel.add(i, name);
      return (regel.karte() || {})[`mitarbeiter:${i}`] || null;
    },
    link: (id) => (txt(id) && sicht(txt(id)) ? `mitarbeiter:${txt(id)}` : null),
  };
}

const DAUER = /^(\d{1,2}):(\d{2})$/;
const minuten = (v) => { const m = DAUER.exec(txt(v)); return m && +m[1] < 25 && +m[2] < 60 ? +m[1] * 60 + +m[2] : null; };
/** Les heures d'une Schicht : portées par elle, sinon de son début et de sa fin (la nuit passe minuit). Pas de fin lue → null. */
export function schichtStunden(s) {
  if (!istObj(s)) return null;
  const h = zahl(s.stunden);
  if (h != null && h >= 0) return h;
  const a = minuten(s.von), b = minuten(s.bis);
  if (a == null || b == null) return null;
  return Math.round(((b - a + 1440) % 1440) / 60 * 100) / 100;
}
/** La somme des heures de Schichten : null dès qu'une seule n'est pas lisible (une somme partielle mentirait). */
export function stundenSumme(schichten) {
  if (!Array.isArray(schichten)) return null;
  let s = 0;
  for (const x of schichten) { const h = schichtStunden(x); if (h == null) return null; s += h; }
  return Math.round(s * 100) / 100;
}
/** Les Schichten d'une personne aux jours voulus, sans ses absences. null si le Wochenplan n'est pas lu. */
export const schichtenVon = (schichten, maId, imZeitraum) => (Array.isArray(schichten)
  ? schichten.filter((s) => istObj(s) && txt(maId) && txt(s.ma) === txt(maId) && s.abwesend !== true && imZeitraum(tagAus(s.datum))) : null);

/** Un geste de l'app : seulement si le profil ouvre l'écran où il se fait. */
export function gestenMacher(rechte) {
  const darf = Array.isArray(rechte) ? rechte : [];
  return (...wunsch) => wunsch.filter((g) => g && darf.includes(g[2])).map(([id, name, view]) => ({ id, name, p: adresseBauen({ view }) }))
    .filter((g) => g.p && g.p !== "/").map(({ id, name, p }) => ({ id, name, ziel: linkAdresse(p) }));
}

export const bed = (id, name, zustand) => ({ id, name, zustand: zustand === true ? "ok" : zustand === false ? "offen" : zustand == null ? "ohne" : zustand });

/** Un objet complet du contrat : chaque champ existe ; le geste des cinq questions est le premier geste possible, sinon la phrase donnée. */
export function objekt({ id, art, name, stufe = null, zustand = "ohne", grund = null, verantwortlich = null, frist = null, stunden = null,
  links = [], bedingungen = [], geplant = null, getan = null, beweise = null, fehlt = null, gesten = [], ohneGeste = "Hier ist gerade nichts zu tun." }) {
  return { id, art, name, stufe, zustand, grund, verantwortlich, frist: datumDe(frist), stunden,
    links: [...new Set(links.filter(Boolean))], bedingungen: bedingungen.filter(Boolean),
    fuenf: { geplant, getan, beweise, fehlt, geste: gesten.length ? gesten[0].name : ohneGeste }, gesten };
}

const RANG = { blockiert: 0, offen: 1, ohne: 2, ok: 3 };
/** Le plus grave d'abord, puis le délai le plus proche, puis l'id (ordre stable). */
export const ordnen = (objekte) => {
  const f = (o) => (o.frist ? `${o.frist.slice(6)}${o.frist.slice(3, 5)}${o.frist.slice(0, 2)}` : "9");
  return objekte.sort((a, b) => RANG[a.zustand] - RANG[b.zustand] || f(a).localeCompare(f(b)) || a.id.localeCompare(b.id));
};
/** Sans le droit d'ouvrir l'écran : rien d'autre que ce fait. */
export const darfDomaene = (rechte, ansichten) => Array.isArray(rechte) && ansichten.some((a) => rechte.includes(a));
export const ohneRecht = (domaene, frage) => ({ domaene, verweigert: true, frage, achse: { art: "zustand", stufen: [] }, objekte: [], nichtGelesen: [] });
/** Un montant écrit comme à l'écran (« 1.234,50 € »), ou null. Jamais inventé : seulement pour l'écran qui le montre déjà. */
export function euro(v) {
  const n = zahl(v);
  return n == null ? null : euroApp(n).replace(/^-/, "−");
}
