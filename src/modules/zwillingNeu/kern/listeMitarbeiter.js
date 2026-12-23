// ZWILLING NEU — la liste du Mitarbeiter : SES Schichten à confirmer, SES points avant la Schicht, SES pièces. PUR.
// Source : lageMitarbeiter() (lib/smart), la même que son onglet Heute ; aucun collègue, aucun montant.
import { bisText, deTag, isoTag, tagWort, tagePlus } from "./zeit.js"; import { nochGueltig } from "./nachweisWort.js";
import { wortVon } from "./worte.js";
const L = (x) => (Array.isArray(x) ? x : []), s = (x) => String(x ?? "").trim();
const ziel = (reiter) => ({ view: "ma", anker: null, reiter, pfad: `/ma/${reiter}` });
/** 23.12 (ordre du Chef : sans Sperre activée, aucun papier ne bloque) ; seul le Führerschein échu interdit de conduire. */
const OHNE = "Schick den neuen Nachweis. Ohne ihn kann dich das Büro für Schichten sperren.", FAHREN = "Ohne gültigen Führerschein darfst du nicht fahren.", FAHREN_BALD = "Ab dann darfst du ohne neuen Führerschein nicht fahren.";
// les mots de la liste du bureau parlent de « einer Person » : ici on parle à elle
const DU = {
  pflicht_vor_einsatz: ["Dir fehlt ein Pflicht-Nachweis", OHNE], nachweis_laeuft_ab: ["Dein Nachweis läuft bald ab", OHNE],
  einweisung_fehlt: ["Deine Einweisung ist nicht unterschrieben", "Unterschreibe sie vor der Schicht."], schicht_unbestaetigt: ["Deine Zusage fehlt", "Das Büro weiß nicht, ob du kommst."],
  material_nicht_bereit: ["Dein Material ist nicht bereit", "Du fährst ohne dieses Material los."], ma_nicht_planbar: ["Dir fehlt ein gültiger Nachweis", "Du kannst nicht eingeplant werden."],
};

export function mitarbeiterListe({ personId, ma, heute, vorneVon }) {
  const nicht = [], alles = [], M = ma && typeof ma === "object" ? ma : null, monat = M ? L(M.horizonte)[L(M.horizonte).length - 1] : null, gelesen = !!M && Array.isArray(M.schichten);
  if (!gelesen) nicht.push("Deine Schichten");
  if (!monat || !monat.kompass || !monat.kompass.gelesen) nicht.push("Punkte vor deinen Schichten");
  if (!monat || !monat.nachweise || !monat.nachweise.gelesen) nicht.push("Deine Nachweise");
  const wer = s(personId) || "ich", bald = (t) => !!t && t <= tagePlus(heute, 1);
  const neu = (e) => ({ art: "meldung", wo: null, wann: null, warumDu: "Das kannst nur du tun.", folge: null, bis: null, dringend: false, quelle: "Dein Tag", anzahl: 1, person: null, warum: null, fall: null, schwere: "orange", ...e, ids: [e.id], ziel: { ...e.ziel, text: e.geste } });
  for (const x of gelesen ? M.schichten : []) if (x.unbestaetigt) alles.push(neu({ id: `zusage:${wer}:${x.tag}:${x.von || ""}`, regel: "schicht_unbestaetigt", was: DU.schicht_unbestaetigt[0], wo: x.baustelle, wann: `${tagWort(x.tag)}${x.von ? `, ${x.von} Uhr` : ""}`, folge: DU.schicht_unbestaetigt[1], bis: bisText(x.von ? `${x.tag}T${x.von}` : x.tag, heute), dringend: bald(x.tag), geste: "Zusagen oder absagen", ziel: ziel("plan"), tag: x.tag }));
  for (const q of monat && monat.kompass ? L(monat.kompass.punkte) : []) {
    if (q.regel === "schicht_unbestaetigt") continue;   // déjà là, Schicht par Schicht
    const w = wortVon(q.regel), t = isoTag(q.tag), d = DU[q.regel] || [w.was || q.text, w.folge];
    alles.push(neu({ id: s(q.id), regel: q.regel, was: d[0], wo: q.baustelle || null, wann: t ? tagWort(t) : null, folge: d[1], bis: bisText(t, heute), dringend: q.schwere === "rot" || bald(t), geste: "Ansehen", ziel: ziel("heute"), tag: t, schwere: q.schwere || "orange" }));
  }
  for (const n of monat && monat.nachweise ? L(monat.nachweise.liste) : []) {
    const st = n.stueck || {}, t = isoTag(st.gueltigBis), ab = !nochGueltig(t, heute) && (!!t || s(st.stand) === "abgelaufen"), name = s(st.label || st.name || st.art) || "Dein Nachweis";
    alles.push(neu({ id: `nachweis:${wer}:${s(st.id) || name}`, regel: "nachweis_laeuft_ab", was: ab ? `${name}: abgelaufen` : t ? `${name}: läuft ${t === heute ? "heute" : `am ${deTag(t)}`} ab` : `${name}: Gültigkeit unbekannt`, wann: t && ab ? `gültig bis ${deTag(t)}` : null, folge: /f(ü|ue)hrerschein/i.test(name) ? (ab ? FAHREN : FAHREN_BALD) : OHNE, bis: bisText(t, heute), dringend: ab, geste: "Neuen Nachweis schicken", ziel: ziel("profil"), tag: t, schwere: ab ? "rot" : "orange" }));
  }
  const rang = (e) => (bald(e.tag) && e.regel !== "nachweis_laeuft_ab" ? 2 : 0) + (e.schwere === "rot" ? 1 : 0);
  alles.forEach((e) => { e.rang = rang(e); }); alles.sort((a, b) => b.rang - a.rang || s(a.tag || "9").localeCompare(s(b.tag || "9")) || a.id.localeCompare(b.id));
  const fern = (e) => !e.dringend && !!e.tag && e.tag > tagePlus(heute, 7), eintraege = alles.filter((e) => !fern(e)), g = new Map();
  for (const e of alles) { const x = g.get(e.regel) || { thema: e.regel === "schicht_unbestaetigt" ? "Schichten ohne deine Zusage" : wortVon(e.regel).thema || e.was, anzahl: 0, geste: e.geste, ziel: e.ziel, regel: e.regel, rot: 0, ids: [] }; x.anzahl += 1; if (e.schwere === "rot") x.rot += 1; x.ids.push(e.id); g.set(e.regel, x); }
  return { laedt: [], eintraege, vorn: vorneVon(eintraege), gruppen: [...g.values()].map((x) => ({ ...x, einheit: x.anzahl === 1 ? "offener Punkt" : "offene Punkte" })), danach: alles.filter(fern), vertagt: [], andere: null, stand: null, hinweis: null, zahlen: { offen: nicht.length === 3 ? null : alles.length, rot: nicht.length === 3 ? null : alles.filter((e) => e.schwere === "rot").length, lohn: null, faelle: null, vorgaenge: null }, naechste: (M && M.naechste) || null, nichtGelesen: nicht };
}
