// ============================================================
//  ZIEL → PLAN · zielPlan1224/uebernehmen.js (ZWILLING-SMART-4, 24.12.2026) — T4 lot 3 : LE PLAN CHOISI ENTRE DANS LE WOCHENPLAN.
//  Un seul « Ja » : UN Kasten pour le chantier (une ligne, une Schicht par jour du but), l'équipe du plan dedans, par UNE écriture de
//  la semaine. Un seul « Rückgängig » : ce Kasten repart, s'il est resté tel que posé. Clé zwilling:ziel_drei_plaene_1224.
//  Le modèle est la porte de Wily « Schicht anlegen » (assistent/voll1224/haus-plan.js) : la semaine est RELUE AU SERVEUR dans la file
//  d'écriture (`writeWeekZusammengefuehrt`, `ausServer`) ; si elle n'est plus celle que le calcul a vue, rien ne s'écrit ; mois clos : rien.
//  Le Kasten a la forme de l'écran (`lib/woche.js emptyBlock`, comme planenSmart/planung/saetze.js `kastenMehrereTage`).
//  Un poste que le plan tient par un renfort externe reste une ligne OUVERTE avec sa fonction : aucune personne n'est inventée.
//  Ce que ce geste ne fait pas, et dit : « Plan senden » (les personnes ne sont prévenues que là), lit, véhicule, trajet.
// ============================================================
import { emptyBlock } from "../../lib/woche.js";
import { normFunktion } from "../../lib/funktionen.js";
import { wocheEntpacken } from "../v2/ziel/lesen/wocheEntpacken.js";
import { berlinTeile, isoWoche, istIsoTag } from "../v2/kern/index.js";

export const ZP_TUER = Object.freeze({ NEHMEN: "zielPlanUebernehmen", ZURUECK: "zielPlanUebernehmenZurueck" });
export const ZP_WIDERRUF = Object.freeze({ [ZP_TUER.NEHMEN]: { porte: ZP_TUER.ZURUECK, text: "Die neue Baustelle mit ihrem Team wieder aus dem Plan nehmen" } });
const NICHT = "Der Plan ist nicht gelesen. Es wird nichts geändert.";
const GEAENDERT = "Im Plan wurde inzwischen etwas geändert. Es wird nichts überschrieben. Rechne die Pläne bitte neu.";
const FEHLT = { code: "antwort_fehlt", text: "Die Antwort des Servers fehlt. Sieh bitte im Plan nach, ob die Baustelle eingetragen ist." };

const txt = (v) => (v == null ? "" : String(v)).trim();
const liste = (v) => (Array.isArray(v) ? v : []);
const nein = (code, text) => ({ ok: false, refus: { code, text } });
const TAGE = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];

/** Ce que le calcul a vu d'une semaine : chantiers, heures, état, et qui tient quoi. Une autre semaine au moment du oui : rien ne s'écrit. */
export function wocheBild(woche) {
  const w = wocheEntpacken(woche);
  if (!w) return "";
  return JSON.stringify(w.blocks.map((b) => [liste(b && b.titles).map(txt), liste(b && b.days).map((d) => [txt(d && d.uhrzeit), txt(d && d.status)]),
    liste(b && b.pers).map((p) => liste(p && p.perDay).map((z) => [txt(z && z.funktion), txt(z && z.gemeldet), txt(z && z.abgerechnet), txt(z && z.maId)].join("|")))]));
}
/** Tout ce qu'une personne peut avoir changé dans le Kasten posé (le retour ne l'enlève que s'il est resté tel quel). */
export const kastenBild = (b) => JSON.stringify([liste(b && b.titles).map(txt), liste(b && b.days).map((d) => ["uhrzeit", "kunde", "anr", "ap", "tp", "status", "ln", "bemerkung"].map((f) => txt(d && d[f]))), txt(b && b.addr),
  liste(b && b.pers).map((p) => liste(p && p.perDay).map((z) => [txt(z && z.funktion), txt(z && z.gemeldet), txt(z && z.abgerechnet), txt(z && z.maId)].join("|")))]);

function montagVon(w) {
  const m = w && w.monday;
  if (typeof m === "string" && istIsoTag(m)) return isoWoche(m).montag;
  if (m) { const d = new Date(m); if (!Number.isNaN(d.getTime())) return isoWoche(berlinTeile(Math.floor(d.getTime() / 60000)).tag).montag; }
  const t = txt(w && w.tag).slice(0, 10);
  return istIsoTag(t) ? isoWoche(t).montag : null;
}

/** Le mot que le plan emploie pour une fonction (« 100 SI ») : le plus fréquent parmi ceux que la maison normalise vers ce code. Sinon le code. */
export function funktionWort(weeks, code) {
  const n = new Map();
  for (const w0 of liste(weeks)) { const w = wocheEntpacken(w0); if (!w) continue;
    for (const b of w.blocks) for (const p of liste(b && b.pers)) for (const z of liste(p && p.perDay)) { const f = txt(z && z.funktion); if (f && (f === code || (normFunktion(f) || f) === (normFunktion(code) || code))) n.set(f, (n.get(f) || 0) + 1); } }
  return [...n].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).map((x) => x[0])[0] || normFunktion(code) || code;
}

/**
 * Le plan choisi → ce que la porte écrira, et ce que la carte montre AVANT le oui. PUR, n'écrit rien.
 * @param plan      un plan de `dreiPlaene` (A, B ou C)
 * @param ergebnis  le résultat entier (le but)
 * @param stand     appStand() : la semaine et les noms
 * @returns { ok: true, args, zeilen: [[libellé, texte]], offen: [phrases], text } | { ok: false, halt }
 */
export function auftragAus(plan, ergebnis, stand) {
  const k = ergebnis && ergebnis.ziel;
  if (!plan || !k || !stand || !Array.isArray(stand.weeks)) return { ok: false, halt: NICHT };
  const woche = stand.weeks.find((w) => montagVon(w) === k.woche.montag);
  if (!woche || !txt(woche.tag)) return { ok: false, halt: "Diese Woche ist im Plan nicht geladen." };
  const tage = plan.tage.filter((t) => t.besetzt);
  if (!tage.length) return { ok: false, halt: "Dieser Plan besetzt keine Schicht. Es gibt nichts einzutragen." };
  const namen = new Map(liste(stand.sd && stand.sd.mitarbeiter).map((m) => [txt(m && m.id), txt(m && m.name)]));
  const index = new Map(k.tage.map((t) => [t.tag, t.index]));
  // une ligne par poste : la k-ième personne de la fonction, jour après jour
  const zeilen = [];
  for (const p of k.team) for (let i = 0; i < p.anzahl; i += 1) zeilen.push({ funktion: funktionWort(stand.weeks, p.funktion), code: p.funktion, nr: i, perDay: {} });
  let extern = 0; const ohneName = [];
  for (const t of tage) {
    const d = index.get(t.tag), je = new Map();
    for (const x of t.personen) {
      const i = je.get(x.rolle) || 0; je.set(x.rolle, i + 1);
      const z = zeilen.find((r) => r.code === x.rolle && r.nr === i); if (!z) continue;
      if (x.extern) { extern += 1; z.perDay[d] = { name: "", maId: "" }; continue; }
      const name = namen.get(txt(x.id)) || "";
      if (!name) ohneName.push(x.id);
      z.perDay[d] = { name, maId: txt(x.id) };
    }
  }
  if (ohneName.length) return { ok: false, halt: "Für einen Teil des Teams ist kein Name gelesen. Es wird nichts eingetragen." };
  const uhrzeit = `${k.schicht.von}-${k.schicht.bis}`, personen = new Set(zeilen.flatMap((z) => Object.values(z.perDay).map((x) => x.maId).filter(Boolean)));
  const tagText = tage.map((t) => `${TAGE[index.get(t.tag)]} ${t.datum.slice(0, 6)}`).join(", ");
  return { ok: true,
    args: { weekTag: txt(woche.tag), baustelle: k.baustelle, uhrzeit, tage: tage.map((t) => index.get(t.tag)), zeilen: zeilen.map(({ funktion, perDay }) => ({ funktion, perDay })), gesehen: wocheBild(woche), plan: plan.buchstabe },
    zeilen: [["Baustelle", k.baustelle], ["Woche", `KW ${k.woche.kw}`], ["Tage", tagText], ["Uhrzeit", `${k.schicht.von}–${k.schicht.bis} Uhr`], ["Plan", `${plan.buchstabe} · ${plan.titel}`],
      ["Team", `${personen.size} ${personen.size === 1 ? "Person" : "Personen"}, ${zeilen.length} ${zeilen.length === 1 ? "Posten" : "Posten"} je Schicht`]],
    offen: [...(extern ? [`${extern} ${extern === 1 ? "Posten bleibt" : "Posten bleiben"} offen: dafür ist externe Verstärkung nötig.`] : []),
      ...(plan.nachweisOffen ? [`${plan.nachweisOffen} ${plan.nachweisOffen === 1 ? "Nachweis ist" : "Nachweise sind"} noch zu bestätigen.`] : []),
      "Die Personen erfahren es erst mit „Plan senden“. Unterkunft, Fahrzeug und Fahrt trägst du danach ein."],
    text: `${k.baustelle} in KW ${k.woche.kw} mit dem Team von Plan ${plan.buchstabe} in den Wochenplan eintragen` };
}

/** Le Kasten à poser : une ligne de Baustelle, une Schicht par jour, une ligne par poste. */
export function kastenAus({ baustelle, uhrzeit, tage, zeilen }) {
  const b = emptyBlock();
  for (const d of tage) { b.titles[d] = baustelle; b.days[d] = { ...b.days[d], uhrzeit }; }
  for (const z of zeilen) b.pers.push({ perDay: Array.from({ length: 7 }, (_, d) => (tage.includes(d) ? { gemeldet: txt(z.perDay[d] && z.perDay[d].name), funktion: z.funktion, abgerechnet: "", maId: txt(z.perDay[d] && z.perDay[d].maId) } : {})) });
  return b;
}

const hausRepo = async () => (await import("../../data/repositories/planung.js")).planungRepository;
const hausVerlauf = async (e) => { try { await (await import("../../lib/verlauf.js")).logEreignis({ domaene: "plan", ...e }); } catch { /* la trace de l'ordre reste */ } };
const hausMonatZu = async (monate) => {
  const [{ ersterGesperrterMonat }, { abschlussRepository }, { monthLabel }] = await Promise.all([import("../../lib/bugs947/monatsgarde.js"), import("../abschluss/repository.js"), import("../../lib/dates.js")]);
  const m = await ersterGesperrterMonat(monate, (k) => abschlussRepository.istGeschlossen(k));
  return m ? `${monthLabel(m)}: Monat abgeschlossen, keine Änderung mehr möglich.` : null;
};
/** L'écran relit la semaine après la fenêtre anti-écho, comme après « Plan senden » (haus-plan.js `nachlesen`). */
const hausNachlesen = (tag) => { setTimeout(async () => { try { await (await import("../../lib/leseFehler.js")).zustandNeuLesen([`plan:week:${tag}`]); } catch { /* l'écran relira au prochain signal */ } }, 1800); };

/**
 * Les deux portes. `mit` : injecté par les essais (repo, verlauf, monatZu, nachlesen) ; défaut : ceux de la maison.
 * Aller  : { weekTag, baustelle, uhrzeit, tage, zeilen, gesehen, von } → { ok, neu, inhalt, offen } | { ok: false, refus }
 * Retour : { weekTag, baustelle, ergebnis, von } → { ok } | { ok: false, refus }
 */
export function zielPlanTueren({ repo = hausRepo, verlauf = hausVerlauf, monatZu = hausMonatZu, nachlesen = hausNachlesen } = {}) {
  const monate = (w, tage) => { const mo = montagVon(w); return mo ? [...new Set(tage.map((d) => { const t = new Date(`${mo}T12:00:00Z`); t.setUTCDate(t.getUTCDate() + d); return t.toISOString().slice(0, 7); }))] : []; };
  async function schreiben(weekTag, bauen) {
    const r0 = await repo(); let grund = null;
    try {
      const r = await r0.writeWeekZusammengefuehrt(weekTag, null, { ausServer: (w) => { grund = null; if (!w || !Array.isArray(w.blocks)) { grund = nein("nicht_gelesen", NICHT); return null; } const x = bauen(JSON.parse(JSON.stringify(w))); if (x.refus) { grund = x; return null; } return x; } });
      if (grund) return grund;
      if (!r || r.gespeichert !== true || !r.woche) return nein("nicht_gespeichert", "Der Plan wurde nicht gespeichert.");
      nachlesen(weekTag);
      return { ok: true, woche: r.woche };
    } catch (e) { if (grund) return grund; return nein(FEHLT.code, txt(e && e.message) ? `${FEHLT.text} (${txt(e.message).slice(0, 120)})` : FEHLT.text); }
  }
  return {
    [ZP_TUER.NEHMEN]: async ({ weekTag, baustelle, uhrzeit, tage, zeilen, gesehen, plan = "", von: wer } = {}) => {
      if (!txt(weekTag) || !txt(baustelle) || !liste(tage).length || !liste(zeilen).length) return nein("unvollstaendig", "Der Plan ist nicht vollständig. Es wird nichts eingetragen.");
      const w = await (await repo()).readWeek(weekTag, { basis: false });
      if (!w || !Array.isArray(w.blocks)) return nein("nicht_gelesen", NICHT);
      if (wocheBild(w) !== gesehen) return nein("geaendert", GEAENDERT);
      const zu = await monatZu(monate(w, tage)); if (zu) return nein("monat_geschlossen", zu);
      let neu = null;
      const r = await schreiben(weekTag, (s) => { if (wocheBild(s) !== gesehen) return nein("geaendert", GEAENDERT); s.blocks.push(kastenAus({ baustelle, uhrzeit, tage, zeilen })); neu = s.blocks.length - 1; return s; });
      if (!r.ok) return r;
      const n = r.woche.blocks[neu];
      if (!n || !liste(n.titles).some((t) => txt(t) === txt(baustelle))) return nein(FEHLT.code, FEHLT.text);
      const offen = liste(n.pers).reduce((s, p) => s + tage.filter((d) => !txt(p.perDay && p.perDay[d] && p.perDay[d].gemeldet)).length, 0);
      await verlauf({ aktion: "schichten_angelegt", ref: weekTag, nachher: baustelle, details: { woche: weekTag, block: neu, neu: [neu], zielPlan: plan, tage, posten: zeilen.length, offen, ueber: "zwilling", freigegebenVon: txt(wer) || null } });
      return { ok: true, neu, inhalt: kastenBild(n), offen, hinweis: offen ? `${offen} ${offen === 1 ? "Posten ist" : "Posten sind"} offen geblieben.` : null };
    },
    [ZP_TUER.ZURUECK]: async ({ weekTag, baustelle, ergebnis, von: wer } = {}) => {
      const e = ergebnis || {};
      if (!Number.isInteger(e.neu)) return nein("nichts", "Hier ist nichts zurückzunehmen.");
      const w = await (await repo()).readWeek(weekTag, { basis: false });
      if (!w || !Array.isArray(w.blocks)) return nein("nicht_gelesen", NICHT);
      if (w.blocks[e.neu]) { const tage = [0, 1, 2, 3, 4, 5, 6].filter((d) => txt(w.blocks[e.neu].titles && w.blocks[e.neu].titles[d])); const zu = await monatZu(monate(w, tage)); if (zu) return nein("monat_geschlossen", zu); }
      const r = await schreiben(weekTag, (s) => {
        const n = s.blocks[e.neu];
        if (!n || kastenBild(n) !== e.inhalt) return nein("geaendert", "In der neuen Baustelle wurde schon etwas geändert. Sie wird nicht gelöscht. Sieh bitte im Plan nach.");
        if (s.blocks.length - 1 !== e.neu) return nein("geaendert", "Danach kam noch eine Baustelle in den Plan. Lösch diese Baustelle bitte dort von Hand.");
        s.blocks.pop(); return s;
      });
      if (!r.ok) return r;
      await verlauf({ aktion: "schicht_geloescht", ref: weekTag, vorher: baustelle, details: { woche: weekTag, block: e.neu, ueber: "zwilling", rueckgaengig: true, freigegebenVon: txt(wer) || null } });
      return { ok: true };
    },
  };
}
