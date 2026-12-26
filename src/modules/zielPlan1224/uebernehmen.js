// ============================================================
//  ZIEL → PLAN · zielPlan1224/uebernehmen.js (ZWILLING-SMART-4, 24.12.2026) — T4 lot 3 : LE PLAN CHOISI ENTRE DANS LE WOCHENPLAN.
//  Un seul « Ja » : les places ouvertes du chantier sont remplies, et UN Kasten naît pour ce qui manque (platz.js), par UNE écriture de
//  la semaine. Un seul « Rückgängig » : les places se libèrent et le Kasten repart, s'ils sont restés tels que posés. Clé zwilling:ziel_drei_plaene_1224.
//  Le modèle est la porte de Wily « Schicht anlegen » (assistent/voll1224/haus-plan.js) : la semaine est RELUE AU SERVEUR dans la file
//  d'écriture (`writeWeekZusammengefuehrt`, `ausServer`) ; si elle n'est plus celle que le calcul a vue, rien ne s'écrit ; mois clos : rien.
//  Le Kasten a la forme de l'écran (`lib/woche.js emptyBlock`, comme planenSmart/planung/saetze.js `kastenMehrereTage`).
//  Un poste que le plan tient par un renfort externe reste une ligne OUVERTE avec sa fonction : aucune personne n'est inventée.
//  Ce fichier est la part PURE (ce que la carte montre avant le oui) ; les deux portes, qui tirent lib/woche.js, sont dans uebernehmenTuer.js
//  et ne se chargent qu'au premier oui (`zielPlanTuerenFaul`) : aucun écran V2 n'importe la paie par ce chemin.
//  Ce que ce geste ne fait pas, et dit : « Plan senden » (les personnes ne sont prévenues que là), véhicule, trajet. Le lit : betten.js (`mitBetten`).
// ============================================================
import { materialGebrauchtAus } from "./gebraucht.js";
import { adresseVon } from "./anfahrt.js";
import { normFunktion } from "../../lib/funktionen.js";
import { wocheEntpacken } from "../v2/ziel/lesen/wocheEntpacken.js";
import { montagVon } from "./montag.js";
import { platzVerteilen, platzText } from "./platz.js";
export { montagVon };

export const ZP_TUER = Object.freeze({ NEHMEN: "zielPlanUebernehmen", ZURUECK: "zielPlanUebernehmenZurueck" });
export const ZP_WIDERRUF = Object.freeze({ [ZP_TUER.NEHMEN]: { porte: ZP_TUER.ZURUECK, text: "Das eingetragene Team wieder aus dem Plan nehmen" } });
const NICHT = "Der Plan ist nicht gelesen. Es wird nichts geändert.";

const txt = (v) => (v == null ? "" : String(v)).trim();
const liste = (v) => (Array.isArray(v) ? v : []);
const TAGE = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];

/** Ce que le calcul a vu d'une semaine : chantiers, heures, état, et qui tient quoi. Une autre semaine au moment du oui : rien ne s'écrit. */
export function wocheBild(woche) {
  const w = wocheEntpacken(woche);
  if (!w) return "";
  return JSON.stringify(w.blocks.map((b) => [...(b && b.soll ? [b.soll] : []), liste(b && b.titles).map(txt), liste(b && b.days).map((d) => [txt(d && d.uhrzeit), txt(d && d.status)]),
    liste(b && b.pers).map((p) => liste(p && p.perDay).map((z) => [txt(z && z.funktion), txt(z && z.gemeldet), txt(z && z.abgerechnet), txt(z && z.maId)].join("|")))]));
}
/** Tout ce qu'une personne peut avoir changé dans le Kasten posé (le retour ne l'enlève que s'il est resté tel quel). */
export const kastenBild = (b) => JSON.stringify([liste(b && b.titles).map(txt), liste(b && b.days).map((d) => ["uhrzeit", "kunde", "anr", "ap", "tp", "status", "ln", "bemerkung"].map((f) => txt(d && d[f]))), txt(b && b.addr),
  liste(b && b.pers).map((p) => liste(p && p.perDay).map((z) => [txt(z && z.funktion), txt(z && z.gemeldet), txt(z && z.abgerechnet), txt(z && z.maId)].join("|"))),
  liste(b && b.mat).map((m) => [m && m.tag, txt(m && m.artikelId), txt(m && m.name), txt(m && m.menge), txt(m && m.status), txt(m && m.empfaenger)].join("|"))]);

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
 * @param o.adresse l'adresse dite avec le but ; sinon celle d'un Kasten qui porte déjà ce chantier ; sinon rien (elle ne s'invente pas)
 * @returns { ok: true, args, zeilen: [[libellé, texte]], offen: [phrases], text } | { ok: false, halt }
 */
export function auftragAus(plan, ergebnis, stand, { adresse = "" } = {}) {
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
  for (let i = zeilen.length - 1; i >= 0; i -= 1) if (!Object.keys(zeilen[i].perDay).length) zeilen.splice(i, 1);   // des personnes sont déjà là : ce poste n'est pas cherché
  if (ohneName.length) return { ok: false, halt: "Für einen Teil des Teams ist kein Name gelesen. Es wird nichts eingetragen." };
  const uhrzeit = `${k.schicht.von}-${k.schicht.bis}`, personen = new Set(zeilen.flatMap((z) => Object.values(z.perDay).map((x) => x.maId).filter(Boolean)));
  const tagText = tage.map((t) => `${TAGE[index.get(t.tag)]} ${t.datum.slice(0, 6)}`).join(", ");
  // le matériel : seulement si ce chantier a déjà tourné — ce qu'il a porté alors, écrit dans le même Kasten (même écriture, même Rückgängig)
  const m0 = materialGebrauchtAus(stand.weeks, k.baustelle, k.woche.montag), m1 = k.material && k.material.montag < k.woche.montag ? k.material : null, mat = m1 && (!m0 || m1.montag > m0.montag) ? m1 : m0, material = mat ? mat.artikel : [], addr = adresseVon(stand.weeks, k.baustelle, adresse);
  const ruf = { baustelle: k.baustelle, uhrzeit, tage: tage.map((t) => index.get(t.tag)), zeilen: zeilen.map(({ funktion, perDay }) => ({ funktion, perDay })), ...(k.kaesten ? { kaesten: k.kaesten } : {}) }, platz = platzVerteilen(wocheEntpacken(woche), ruf), wohin = platzText(platz, k.baustelle), neuerKasten = platz.rest.tage.length > 0;
  if (!platz.fuellen.length && !neuerKasten) return { ok: false, halt: "Dieser Plan bringt keine Person dazu: seine offenen Posten stehen schon im Wochenplan." };
  return { ok: true,
    args: { weekTag: txt(woche.tag), ...ruf, ...(material.length && neuerKasten ? { material } : {}), ...(addr ? { adresse: addr } : {}), gesehen: wocheBild(woche), plan: plan.buchstabe },
    zeilen: [["Baustelle", k.baustelle], ["Woche", `KW ${k.woche.kw}`], ["Tage", tagText], ["Uhrzeit", `${k.schicht.von}–${k.schicht.bis} Uhr`], ["Plan", `${plan.buchstabe} · ${plan.titel}`],
      ["Team", `${personen.size} ${personen.size === 1 ? "Person" : "Personen"}, ${zeilen.length} ${zeilen.length === 1 ? "Posten" : "Posten"} je Schicht`],
      ["Im Plan", wohin.zeile],
      ...(mat && neuerKasten ? [["Material", `${material.map((m) => `${m.menge}${m.einheit ? " " + m.einheit : " ×"} ${m.name}`).join(", ")} je Tag, wie zuletzt (KW ${mat.kw})${platz.fuellen.length ? ", nur im neuen Eintrag" : ""}`]] : [])],
    offen: [...(extern ? [`${extern} ${extern === 1 ? "Posten bleibt" : "Posten bleiben"} offen: dafür ist externe Verstärkung nötig.`] : []),
      ...(plan.nachweisOffen ? [`${plan.nachweisOffen} ${plan.nachweisOffen === 1 ? "Nachweis ist" : "Nachweise sind"} noch zu bestätigen.`] : []),
      ...(plan.nachweisAbgelaufen ? [`Bei ${plan.nachweisAbgelaufen.personen === 1 ? "einer Person" : `${plan.nachweisAbgelaufen.personen} Personen`} ist ein Nachweis abgelaufen. Das ist eine Erinnerung, kein Sperrgrund: bitte erneuern.`] : []),
      ...(plan.nachweisUngelesen ? ["Nachweise nicht gelesen: ob einer abgelaufen ist, steht hier nicht."] : []),
      ...(wohin.hinweis ? [wohin.hinweis] : []), ...(mat && !neuerKasten ? ["Zum bestehenden Eintrag kommt kein Material dazu."] : []),
      "Die Personen erfahren es erst mit „Plan senden“. Unterkunft, Fahrzeug und Fahrt trägst du danach ein."],
    nachJa: { plan: { stand: "macht", text: wohin.zeile }, material: !mat ? { stand: "offen", text: "In den gelesenen Wochen steht für diese Baustelle kein Material" } : !neuerKasten ? { stand: "nichts", text: "Bleibt, wie es im bestehenden Eintrag steht" } : { stand: "macht", text: `${material.map((m) => `${m.menge}${m.einheit ? " " + m.einheit : " ×"} ${m.name}`).join(", ")} je Tag, wie in KW ${mat.kw}${platz.fuellen.length ? ", nur im neuen Eintrag" : ""}` } },
    text: `${k.baustelle} in KW ${k.woche.kw} mit dem Team von Plan ${plan.buchstabe} in den Wochenplan eintragen` };
}

/** Les deux portes, chargées au premier appel (elles tirent lib/woche.js). */
export function zielPlanTuerenFaul() {
  const echt = async () => (await import("./uebernehmenTuer.js")).zielPlanTueren();
  return { [ZP_TUER.NEHMEN]: async (args) => (await echt())[ZP_TUER.NEHMEN](args), [ZP_TUER.ZURUECK]: async (args) => (await echt())[ZP_TUER.ZURUECK](args) };
}
