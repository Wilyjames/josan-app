// ============================================================
//  V2 · VERSPRECHEN · versprechen.js (C2-AUDIT-00-01, 19.12.2026) — LES ÉCARTS DU CHAPITRE 01 « LA PROMESSE DU JUMEAU V2 ».
//  Rapport : docs/plan-1217/audit/AUDIT-00-01.md. Clé : concept:v2_versprechen_1219 (AUS, ./schalter.js). Aucun appelant.
//   · fuenfFragen       (concept 1.1) : les cinq questions du premier écran, DANS L'ORDRE, chacune avec sa réponse lue ou
//                          « nicht gelesen » ; rien n'est calculé ici, chaque réponse vient d'un moteur V2 existant.
//   · dienstStand       (concept 1.2 « Tenir le service ») : quatre états — bereit, fragil, verhindert, zu prüfen — et
//                          le chemin de résolution. « fragil » = prêt MAIS dépendant d'un point unique (resilienz/einzelpunkte) ;
//                          « zu prüfen » = une confirmation ou une source manque (kern : zu_bestaetigen). Le kern n'en a que trois.
//   · belegteEntlastung (concept 1.4, critère directeur) : quelles vacations changent d'état, à quel moment, sous quelles
//                          conditions et avec quelle preuve ; sinon « Prüfhinweis » (piste à vérifier), jamais un gain affirmé.
//   · verbessertOderVerlagert (concept 1.3) : le mois suivant, les interventions ont-elles amélioré le service ou seulement
//                          déplacé les problèmes vers d'autres objets ? Périodes de même longueur, sinon « nicht vergleichbar ».
//  Textes allemands, « Std. », « nicht gelesen » / « nicht gemessen ». Aucun nom, aucun motif d'absence, aucune paie.
//  PUR : importe seulement ../kern et ../ziel/varianten.js ; aucune horloge, aucune écriture.
// ============================================================
import { stundenText, berlinTeile } from "../kern/index.js";
import { zielSuche } from "../ziel/varianten.js"; import { anzeigeDatum } from "../zeit/anzeigeDatum.js"; import { schalterAn } from "../../../lib/schalterKarte.js";   // I163e : fix:datum_anzeige_1219

/** « 14.12. 22:00 » (Europe/Berlin explicitement, via kern). */
export const berlinZeitText = (m) => { const t = berlinTeile(m); return schalterAn("fix:datum_anzeige_1219") === true ? `${anzeigeDatum(t.tag)} ${t.uhr}` : `${t.tag.slice(8, 10)}.${t.tag.slice(5, 7)}. ${t.uhr}`; };   // I163e : AN → « 18.12.2026 21:05 »
const txt = (v) => (v == null ? "" : String(v)).trim();
const liste = (l) => (Array.isArray(l) ? l.filter(Boolean) : []);

// ---------- 1.1 · les cinq questions, dans l'ordre du concept ----------
export const FRAGEN = Object.freeze([
  { nr: 1, key: "zusichern", frage: "Was müssen wir sicherstellen?", quelle: "modell/auftrag.js (feste Bestellung, Vertragsrahmen, angefragt, Hypothese)" },
  { nr: 2, key: "zusammen", frage: "Was können wir zusammen halten?", quelle: "kern/vertrag.js zuteilungKonflikte, szenario/gesamt.js" },
  { nr: 3, key: "hindernis", frage: "Was kann den Plan noch scheitern lassen?", quelle: "resilienz/ruptur.js, resilienz/letzterMoment.js" },
  { nr: 4, key: "optionen", frage: "Was ändert jede Option?", quelle: "ziel/varianten.js, ziel/gewinn.js, szenario/nachweis.js" },
  { nr: 5, key: "ergebnis", frage: "Was ist wirklich passiert?", quelle: "ausfuehrung/wirkung.js" },
]);

/**
 * @param antworten { zusichern?, zusammen?, hindernis?, optionen?, ergebnis? } — chaque valeur : { text, quelle? } déjà calculée
 *                  par le moteur cité ; absente, vide ou sans texte → « nicht gelesen ».
 * @returns liste ORDONNÉE (1 → 5) de { nr, key, frage, antwort, zustand: "gelesen"|"nicht gelesen", quelle }
 */
export function fuenfFragen(antworten = {}) {
  const a = antworten && typeof antworten === "object" ? antworten : {};
  return FRAGEN.map((f) => {
    const x = a[f.key];
    const t = x && typeof x === "object" ? txt(x.text) : "";
    return Object.freeze({ nr: f.nr, key: f.key, frage: f.frage, antwort: t || "nicht gelesen", zustand: t ? "gelesen" : "nicht gelesen",
      quelle: t && x.quelle ? txt(x.quelle) : f.quelle });
  });
}

// ---------- 1.2 · tenir le service : quatre états ----------
export const DIENST = Object.freeze(["bereit", "fragil", "verhindert", "zu_pruefen"]);
export const DIENST_TEXT = Object.freeze({ bereit: "bereit", fragil: "fragil", verhindert: "verhindert", zu_pruefen: "zu prüfen" });

/**
 * @param v            Verdikt du kern { id, zustand, gruende, fehlend }
 * @param o.einzelpunkte ids de ressources dont le retrait seul rend ce service non tenable (resilienz/fragilitaet einzelpunkte)
 * @returns { id, stand, text, weg: [texte] } — `weg` = le chemin de résolution, jamais vide.
 */
export function dienstStand(v, { einzelpunkte = [] } = {}) {
  if (!v || typeof v !== "object") return Object.freeze({ id: null, stand: "zu_pruefen", text: DIENST_TEXT.zu_pruefen, weg: ["Einsatz nicht gelesen: Daten prüfen"] });
  const ep = [...new Set(liste(einzelpunkte).map(txt).filter(Boolean))].sort();
  const gr = liste(v.gruende), fe = liste(v.fehlend);
  let stand, weg;
  if (v.zustand === "nicht_moeglich") {
    stand = "verhindert";
    weg = fe.length ? fe.map((f) => `Fehlt: ${txt(f.funktion || f.text || f.art) || "Posten"}${Number.isInteger(f.anzahl) ? ` × ${f.anzahl}` : ""} – Ersatz suchen oder Zusage neu verhandeln`)
      : ["Nicht möglich: Ersatz suchen oder Zusage neu verhandeln"];
  } else if (v.zustand === "zu_bestaetigen") {
    stand = "zu_pruefen";
    weg = gr.length ? gr.map((g) => txt(g.text)).filter(Boolean) : ["Bestätigung fehlt: einholen"];
    if (!weg.length) weg = ["Bestätigung fehlt: einholen"];
  } else if (v.zustand === "bereit" && ep.length) {
    stand = "fragil";
    weg = ep.map((id) => `Hängt allein an ${id}: Reserve oder Ersatz vorsehen`);
  } else if (v.zustand === "bereit") {
    stand = "bereit";
    weg = ["Nichts zu tun"];
  } else {
    stand = "zu_pruefen";
    weg = ["Zustand nicht gelesen: Daten prüfen"];
  }
  return Object.freeze({ id: v.id || null, stand, text: DIENST_TEXT[stand], weg });
}

/** Les compteurs des quatre états, toujours les quatre clés. */
export function dienstZaehlen(staende = []) {
  const z = Object.fromEntries(DIENST.map((k) => [k, 0]));
  for (const s of liste(staende)) if (s.stand in z) z[s.stand] += 1;
  return z;
}

// ---------- 1.4 · critère directeur : la preuve des heures libérées ----------
const abgedeckt = (mandat, zustand, suche = zielSuche) => {
  const r = suche({ ...mandat, robustheit: [] }, zustand, { analyse: false });
  const v = r.sparsam || r.referenz;
  return new Set(v ? v.abgedeckt : []);
};

/**
 * @param o.mandat   mandat (8.1) ; o.zustand état de référence { engagements, ressourcen, quellen }
 * @param o.aktionen [{ id, label, ressourcen: [Ressource] }] — la recommandation (ressources ajoutées sur la copie)
 * @returns { belegt, schichten: [{ engagementId, baustelle, ab, bis, vorher, nachher, minuten }], bedingungen, belege,
 *            minuten, text, kopie: true }
 *   belegt = true seulement si au moins une vacation change d'état, chaque source est « gelesen » et aucune condition
 *   ne reste ouverte ; sinon le texte commence par « Prüfhinweis ».
 */
export function belegteEntlastung({ mandat = {}, zustand = {}, aktionen = [], suche = zielSuche } = {}) {
  const a = liste(aktionen);
  const vor = abgedeckt(mandat, zustand, suche);
  const mit = { ...zustand, ressourcen: [...liste(zustand.ressourcen), ...a.flatMap((x) => liste(x.ressourcen))] };
  const nach = abgedeckt(mandat, mit, suche);
  const eng = new Map(liste(zustand.engagements).map((e) => [txt(e.engagementId), e]));
  const schichten = [...nach].filter((id) => !vor.has(id) && eng.has(id)).sort().map((id) => {
    const e = eng.get(id), s = e.segment || {};
    const minuten = Number.isFinite(s.von) && Number.isFinite(s.bis) ? s.bis - s.von : 0;
    return Object.freeze({ engagementId: id, baustelle: txt(e.baustelle) || id, ab: Number.isFinite(s.von) ? berlinZeitText(s.von) : "nicht gelesen",
      bis: Number.isFinite(s.bis) ? berlinZeitText(s.bis) : "nicht gelesen", vorher: "nicht bereit", nachher: "bereit", minuten });
  });
  const verloren = [...vor].filter((id) => !nach.has(id)).sort();
  const bedingungen = a.flatMap((x) => liste(x.ressourcen).filter((r) => !(r.eigenschaften && r.eigenschaften.bestaetigt === true))
    .map((r) => `${txt(r.id)} noch nicht bestätigt (${txt(x.label) || txt(x.id)})`));
  const q = zustand.quellen && typeof zustand.quellen === "object" ? zustand.quellen : {};
  const ungelesen = Object.keys(q).filter((k) => q[k] !== "gelesen").sort();
  const belege = Object.keys(q).sort().map((k) => `${k}: ${q[k] === "gelesen" ? "gelesen" : "nicht gelesen"}`);
  const minuten = schichten.reduce((s, x) => s + x.minuten, 0);
  const luecken = [
    ...(schichten.length ? [] : ["keine Schicht wechselt nachweisbar auf bereit"]),
    ...(verloren.length ? [`verliert ${verloren.join(", ")}`] : []),
    ...ungelesen.map((k) => `Quelle nicht gelesen: ${k}`),
    ...bedingungen,
  ];
  const belegt = luecken.length === 0;
  const text = belegt
    ? `${stundenText(minuten)} belegt: ${schichten.map((x) => `${x.baustelle} ab ${x.ab}`).join(" · ")}`
    : `Prüfhinweis: ${schichten.length ? `${stundenText(minuten)} möglich, ` : ""}erst prüfen – ${luecken.join("; ")}`;
  return Object.freeze({ belegt, schichten, verloren, bedingungen, belege, minuten, text, kopie: true });
}

// ---------- 1.3 · le mois suivant : amélioré ou seulement déplacé ? ----------
/**
 * @param o.vorher, o.nachher  événements-problèmes { objekt, zeit? } de deux périodes ; o.wochenVorher/wochenNachher leur longueur
 * @param o.behandelt          objets visés par les interventions répétées
 * @returns { urteil: "verbessert"|"nur_verlagert"|"nicht_verbessert"|"nicht_vergleichbar"|"nicht_gemessen", text, zahlen }
 *   Règle (concept 1.3 et 6.4 « mêmes semaines » ) : la baisse sur les objets traités est comparée à la hausse sur les autres.
 *   Hausse ailleurs ≥ baisse → « nur verlagert » ; total en baisse → « verbessert » ; sinon « nicht verbessert ».
 */
export function verbessertOderVerlagert({ vorher = null, nachher = null, behandelt = [], wochenVorher = null, wochenNachher = null } = {}) {
  if (!Array.isArray(vorher) || !Array.isArray(nachher)) return Object.freeze({ urteil: "nicht_gemessen", text: "nicht gemessen", zahlen: null });
  if (!Number.isInteger(wochenVorher) || wochenVorher < 1 || wochenVorher !== wochenNachher)
    return Object.freeze({ urteil: "nicht_vergleichbar", text: "nicht vergleichbar: Zeiträume ungleich lang oder nicht gelesen", zahlen: null });
  const b = new Set(liste(behandelt).map(txt));
  const zaehl = (l, drin) => l.filter((e) => e && b.has(txt(e.objekt)) === drin).length;
  const z = { behandeltVorher: zaehl(vorher, true), behandeltNachher: zaehl(nachher, true), andereVorher: zaehl(vorher, false), andereNachher: zaehl(nachher, false) };
  const senkung = z.behandeltVorher - z.behandeltNachher, anstieg = z.andereNachher - z.andereVorher;
  const gesamt = (z.behandeltNachher + z.andereNachher) - (z.behandeltVorher + z.andereVorher);
  let urteil;
  if (senkung > 0 && anstieg >= senkung) urteil = "nur_verlagert";
  else if (gesamt < 0) urteil = "verbessert";
  else urteil = "nicht_verbessert";
  const text = {
    nur_verlagert: `Nur verlagert: ${senkung} weniger an den behandelten Stellen, ${anstieg} mehr an anderen`,
    verbessert: `Verbessert: ${-gesamt} Probleme weniger insgesamt (${wochenVorher} Wochen gegen ${wochenNachher} Wochen)`,
    nicht_verbessert: `Nicht verbessert: insgesamt ${gesamt >= 0 ? "+" : ""}${gesamt} Probleme`,
  }[urteil];
  return Object.freeze({ urteil, text, zahlen: Object.freeze({ ...z, senkung, anstieg, gesamt }) });
}
