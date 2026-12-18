// ============================================================
//  V2 · R-C AJOUT (C2-RESSOURCES, 19.12.2026) · nachweisDokument.js — LE MACHBARKEITSNACHWEIS EN DOCUMENT LISIBLE
//  (concept 7.9). Le justificatif en données existe déjà (szenario/nachweis.js, `machbarkeitsNachweis` et
//  `nachweisVeraltet`, banc szenario.test.js) : ce fichier ne le recalcule pas, il le MET EN FORME pour la Disposition,
//  en allemand : une ligne par engagement (personnes affectables, contrôle, ressources et preuves, réserve, première
//  échéance à risque), le détail d'un conflit (besoins concurrents, ressources distinctes, motifs autorisés,
//  alternative testée), et l'état « neu prüfen » quand un élément utilisé a changé.
//  Aucun motif d'absence (seulement des codes de motif autorisés), aucun montant, aucune ville. Les noms ne paraissent
//  que si l'appelant les fournit (`namen`, profils du bureau) ; sinon l'identifiant interne.
//  Heures Europe/Berlin explicitement (kern), « Std. », jamais « h ». PUR : importe seulement le kern.
// ============================================================
import { berlinTeile, istSegment } from "../kern/index.js";

const liste = (x) => (Array.isArray(x) ? x : []);
const txt = (v) => (v == null ? "" : String(v)).trim();

export const ZUSTAND_WORT = Object.freeze({ bereit: "Machbar", zu_bestaetigen: "Unter Bedingungen", nicht_moeglich: "Nicht machbar" });
export const DOMAENE_WORT = Object.freeze({ fahrzeug: "Fahrzeug", bett: "Unterkunft", material: "Material", personal: "Personal", buero: "Büro" });

/** « 14.12.2026, 22:00 » en heure de Berlin, ou « nicht gelesen ». */
export function zeitText(minute) {
  if (!Number.isInteger(minute)) return "nicht gelesen";
  const t = berlinTeile(minute);
  return `${t.tag.split("-").reverse().join(".")}, ${t.uhr}`;
}

const segText = (s) => (istSegment(s) ? `${zeitText(s.von)} bis ${zeitText(s.bis)}` : "Zeitfenster nicht gelesen");

/**
 * @param nachweis  la sortie de `machbarkeitsNachweis` (szenario/nachweis.js)
 * @param o.pruefung la sortie de `nachweisVeraltet(nachweis, weltJetzt)` (facultatif : sans elle, « nicht geprüft »)
 * @param o.namen    { [ressourceId]: "Anzeigename" } (facultatif, profils du bureau seulement)
 * @param o.worte    (code) => "deutscher Text" | null (facultatif, C2-MAQUETTE) : preuves et motifs en mots lisibles ;
 *                   sans elle (ou code inconnu), le code tel quel — sortie identique à avant
 * @returns { titel, kopf: [text], zeilen: [{ engagementId, titel, punkte: [text], konflikt: [text] | null }], text }
 */
export function nachweisDokument(nachweis, { pruefung = null, namen = {}, worte = null } = {}) {
  const wort = (c) => { const w = typeof worte === "function" ? txt(worte(c)) : ""; return w || c; };
  if (!nachweis || nachweis.art !== "machbarkeitsnachweis") {
    const leer = { titel: "Machbarkeitsnachweis", kopf: ["Kein Nachweis gelesen."], zeilen: [], text: "Machbarkeitsnachweis\nKein Nachweis gelesen." };
    return leer;
  }
  const wer = (id) => (namen && txt(namen[id]) ? `${txt(namen[id])} (${id})` : id);
  const stand = nachweis.stand || {};
  const kopf = [
    `Stand: ${zeitText(stand.gelesenAm)}`,
    pruefung ? (pruefung.veraltet ? `Neu prüfen: ${pruefung.text}` : "Gültig: nichts Verwendetes hat sich geändert.") : "Aktualität nicht geprüft",
    "Nur eine Kopie: nichts wurde gebucht, gesendet oder reserviert.",
  ];
  if (txt(nachweis.zusammenfassung)) kopf.push(txt(nachweis.zusammenfassung));
  const zeilen = liste(nachweis.zeilen).map((z) => {
    const punkte = [];
    punkte.push(`Einsatz: ${segText(z.segment)}${z.baustelle ? ` · Baustelle ${z.baustelle}` : ""}${z.geschuetzt ? " · geschützt" : ""}`);
    punkte.push(`Ergebnis: ${ZUSTAND_WORT[z.zustand] || "nicht gelesen"}. ${txt(z.gewissheit)}`.trim());
    const pers = liste(z.mitWem);
    punkte.push(pers.length ? `Einsetzbar: ${pers.map((p) => `${p.rolle || "Funktion"} ${wer(p.ressourceId)}${p.sicher === false ? " (zu bestätigen)" : ""}`).join(" · ")}` : "Einsetzbar: niemand gefunden");
    const res = liste(z.ressourcen);
    for (const r of res) {
      const ids = liste(r.ressourceIds);
      punkte.push(`${DOMAENE_WORT[r.domaene] || r.domaene}: ${ZUSTAND_WORT[r.zustand] || "nicht gelesen"}${ids.length ? ` · ${ids.join(", ")}` : ""}${liste(r.belege).length ? ` · Belege ${r.belege.map(wort).join(", ")}` : ""}`);
    }
    const reserve = Object.entries(z.reserve || {});
    punkte.push(reserve.length ? `Reserve nach Einteilung: ${reserve.map(([f, n]) => `${f} ${Number.isInteger(n) ? n : "nicht gemessen"}`).join(" · ")}` : "Reserve nach Einteilung: nicht gemessen");
    if (z.stunden) punkte.push(`Stunden: gefordert ${z.stunden.gefordert}, gesichert ${z.stunden.bereit}, unter Bedingungen ${z.stunden.bedingt}`);
    punkte.push(z.ersteRisikoFrist == null ? "Erste Frist mit Risiko: keine" : `Erste Frist mit Risiko: ${zeitText(z.ersteRisikoFrist)}`);
    for (const b of liste(z.bedingungen)) punkte.push(`Offen (${DOMAENE_WORT[b.domaene] || b.domaene}): ${b.text}`);
    let konflikt = null;
    if (z.konflikt) {
      const k = z.konflikt;
      const motive = Object.entries(k.motive || {});
      konflikt = [
        `Konkurrierende Einsätze: ${liste(k.konkurrenten).length ? k.konkurrenten.join(", ") : "keine"}`,
        `Verschiedene passende Ressourcen: ${Number.isInteger(k.verschiedeneRessourcen) ? k.verschiedeneRessourcen : "nicht gemessen"}`,
        `Zulässige Ausschlussgründe: ${motive.length ? motive.map(([c, n]) => `${wort(c)} (${n})`).join(", ") : "keine"}`,
        k.alternative ? `Geprüfte Alternative: ${k.alternative.art === "verstaerkung" ? "Verstärkung" : k.alternative.art} ${k.alternative.funktion || ""} am ${txt(k.alternative.tag).split("-").reverse().join(".")} – ${k.alternative.loest ? "löst den Engpass" : "löst den Engpass nicht"}` : "Geprüfte Alternative: keine",
      ];
    }
    return { engagementId: z.engagementId, titel: `Einsatz ${z.engagementId} – ${ZUSTAND_WORT[z.zustand] || "nicht gelesen"}`, punkte, konflikt };
  });
  const text = ["Machbarkeitsnachweis", ...kopf, "",
    ...zeilen.flatMap((z) => [z.titel, ...z.punkte.map((p) => `  · ${p}`), ...(z.konflikt ? ["  Konflikt:", ...z.konflikt.map((p) => `    · ${p}`)] : []), ""])].join("\n").trimEnd();
  return { titel: "Machbarkeitsnachweis", kopf, zeilen, text };
}
