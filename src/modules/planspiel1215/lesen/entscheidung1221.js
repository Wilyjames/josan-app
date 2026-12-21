// ============================================================
//  PLANSPIEL · KONZEPT-ENTSCHEIDUNG P2 (clé planspiel:konzept_entscheidung_1221, AUS par défaut) — concept V2 ch. 14.
//  Ordre du Chef : depuis le Planspiel on DÉCIDE et on EXÉCUTE, en passant par les gestes et écrans EXISTANTS de l'app.
//   · 14.1 / 14.2 : le dossier de décision et son cycle de vie (Entwurf → Vorprüfung → Entschieden → kurz vor dem Ausführen
//     geprüft → ausgeführt / teilweise → Ergebnis gemessen) ; le dossier lui-même est l'écran V2 existant (niveau « Dossier »).
//   · 14.3 / 14.4 : la validation juste avant application et la reprise d'une opération partielle sont dites à chaque levier.
//   · 14.5 / 14.6 : pour chaque levier, ce que le geste a le droit de faire MAINTENANT (règle des gestes, injectée) et le
//     niveau d'autonomie observé du domaine.
//   · 14.7 : action ≠ résultat — un levier fait n'est un résultat que quand l'Einsatzzusage redevient « bereit ».
//  MODULE PUR : aucun import, aucune écriture ; `tor` (host/entscheidung1221.js#planspielTor) et les lectures sont injectés.
// ============================================================

export const ENTSCHEIDUNG_SCHALTER = "planspiel:konzept_entscheidung_1221";
/** L'id que la ville ouvre pour le niveau « Dossier » existant (host/innenMotor.jsx#was). */
export const ENTSCHEIDUNG_DOSSIER_ID = "konzept.entscheidung";

const istObj = (x) => !!x && typeof x === "object" && !Array.isArray(x);
const liste = (x) => (Array.isArray(x) ? x.filter(istObj) : []);
const txt = (v) => (v == null ? "" : String(v).trim());

export const LEBENSZYKLUS = Object.freeze([
  { id: "entwurf", wort: "Entwurf", satz: "Das Dossier hält den Fall, die Möglichkeiten und ihre Annahmen fest." },
  { id: "vorpruefung", wort: "Vorprüfung", satz: "Die App prüft jede Möglichkeit mit den echten Daten." },
  { id: "entschieden", wort: "Entschieden", satz: "Eine Person mit Recht wählt eine Möglichkeit und schreibt den Grund dazu." },
  { id: "pruefung_vorher", wort: "Kurz vor dem Ausführen geprüft", satz: "Direkt vor jedem Schritt prüft die App Rechte und echte Verfügbarkeit noch einmal. Hat sich etwas geändert, wird neu entschieden." },
  { id: "ausgefuehrt", wort: "Ausgeführt", satz: "Jeder Schritt geht durch die bestehende Tür der App. Ging nur ein Teil durch, wird der Rest ausdrücklich wieder aufgenommen oder korrigiert." },
  { id: "ergebnis", wort: "Ergebnis gemessen", satz: "Eine Handlung ist noch kein Ergebnis. Erst wenn die Einsatzzusage wieder „bereit“ ist, zählt sie als gelöst." },
]);

/** Les leviers d'une condition ouverte : l'écran EXISTANT de l'app (vue de la coque) et le geste de la V2 qui le porte. */
const HEBEL = Object.freeze({
  Funktionen: [
    { id: "besetzen", was: "Freie Funktion im Wochenplan besetzen", ansicht: "plan", ansichtWort: "Wochenplan", geste: "aufgabe", domaene: "plan", wer: "Einsatzleitung" },
    { id: "tausch", was: "Tausch mit einer anderen Schicht vorschlagen", ansicht: "plan", ansichtWort: "Wochenplan", geste: "tausch_umsetzen", domaene: "plan", wer: "Einsatzleitung" },
  ],
  "Bestätigungen": [{ id: "nachfassen", was: "Fehlende Bestätigungen nachfassen", ansicht: "unbest", ansichtWort: "Nicht bestätigt", geste: "aufgabe", domaene: "plan", wer: "Einsatzleitung" }],
  "Fahrer und Fahrzeug": [{ id: "fahrzeug", was: "Fahrzeug und Plätze prüfen", ansicht: "fuhrpark", ansichtWort: "Fuhrpark", geste: "res-fz-bedarf-glocke", domaene: "res", wer: "Fuhrpark" }],
  Material: [{ id: "material", was: "Material für den Dienst prüfen", ansicht: "material", ansichtWort: "Material", geste: "aufgabe", domaene: "res", wer: "Material" }],
  Unterkunft: [{ id: "unterkunft", was: "Unterkunft für die Nacht prüfen", ansicht: "unterkunft", ansichtWort: "Unterkunft", geste: "res-uk-familien", domaene: "res", wer: "Unterkunft" }],
  "Durchführung": [{ id: "durchfuehrung", was: "Durchführung feststellen", ansicht: "durchfuehrung", ansichtWort: "Durchführung", geste: "aufgabe", domaene: "plan", wer: "Einsatzleitung" }],
  "Nachweis (LN)": [{ id: "ln", was: "Leistungsnachweis einholen", ansicht: "ln", ansichtWort: "Leistungsnachweise", geste: "aufgabe", domaene: "ln", wer: "LN-Büro" }],
});
export const MODUS_WORT = Object.freeze({
  aus: "ausgeschaltet", verboten: "nicht erlaubt", mensch: "nur ein Mensch", netz: "führt der Netz-Motor", server: "führt der Server",
  vorschlag: "nur Vorschlag", nach_ja: "nach deinem Ja", ankuendigen: "erst ankündigen", warten_einspruch: "Einspruchsfrist läuft", allein: "macht Josan allein",
});

/** Les niveaux lus (autopilot_stufen_lesen) → { domaine: n } ; formes tolérées : objet, ou liste [{ domaene|bereich, stufe }]. */
export function stufenNormal(s) {
  const out = {};
  const src = istObj(s) && Array.isArray(s.stufen) ? s.stufen : istObj(s) && istObj(s.stufen) ? s.stufen : s;
  if (Array.isArray(src)) for (const z of liste(src)) { const d = txt(z.domaene || z.bereich || z.domain); const n = Number(z.stufe); if (d && Number.isInteger(n)) out[d] = n; }
  else if (istObj(src)) for (const [d, n] of Object.entries(src)) if (Number.isInteger(Number(n)) && typeof n !== "object") out[d] = Number(n);
  return Object.keys(out).length ? out : null;
}

/** Les leviers d'une Einsatzzusage (P1) : une ligne par condition offen / unbekannt, chacune avec ce qui est permis. */
export function hebelAus(eng, { tor = null, lage = {}, recht } = {}) {
  if (!istObj(eng)) return [];
  const out = [];
  for (const k of liste(eng.warum)) {
    if (k.zustand === "geprüft") continue;
    for (const h of HEBEL[k.knoten] || []) {
      let t = null; try { t = typeof tor === "function" ? tor({ geste: h.geste, modul: h.domaene }, lage, { recht }) : null; } catch { t = null; }
      const modus = t && txt(t.modus) ? t.modus : null;
      out.push({ ...h, bedingung: k.knoten, zustand: k.zustand, text: k.text, modus, modusWort: modus ? MODUS_WORT[modus] || modus : "nicht geprüft", grund: t && txt(t.grund) ? t.grund : "Regel nicht gelesen.", stufe: t && Number.isInteger(t.stufe) ? t.stufe : null });
    }
  }
  return out;
}

/** 14.5 : ce que le niveau d'un domaine veut dire ici, observé (jamais inventé). */
export function stufeSatz(domaene, stufen) {
  const n = stufen && Number.isInteger(stufen[domaene]) ? stufen[domaene] : null;
  if (n == null) return { stufe: null, satz: `Stufe für „${domaene}“: nicht gelesen (nur die Leitung liest sie).` };
  const S = { 1: "Josan informiert.", 2: "Josan schlägt vor.", 3: "Josan macht es nach deinem Ja.", 4: "Josan macht es selbst, du kannst widersprechen. Kunde oder nicht umkehrbar: erst ankündigen, 24 Std. Einspruch.", 5: "Josan passt auch seine Schwellen an." };
  return { stufe: n, satz: `Stufe ${n} für „${domaene}“: ${S[n] || ""}`.trim() };
}

/**
 * quellen : { engagement (lesenEngagement1221), stufen (lecture brute), karte, recht (true/false/undefined), tor }
 * → { lebenszyklus, faelle: [{ id, baustelle, datum, plage, team, hebel }], stufen: { plan, res, ln }, aus } ; null sans quellen.
 */
export function lesenEntscheidung1221(quellen, { profil = "", heute = "" } = {}) {
  if (!istObj(quellen)) return null;
  void profil; void heute;
  const E = istObj(quellen.engagement) ? quellen.engagement : null;
  const stufen = stufenNormal(quellen.stufen);
  const lage = { karte: istObj(quellen.karte) ? quellen.karte : {}, stufen };
  const faelle = E ? liste(E.engagements).filter((e) => e.team && e.team.art !== "bereit").map((e) => ({
    id: e.id, baustelle: e.baustelle, datum: e.datum, plage: e.plage, team: e.team, satz: e.satz, vorbei: !!e.vorbei,
    hebel: hebelAus(e, { tor: quellen.tor, lage, recht: quellen.recht }),
  })) : [];
  return {
    lebenszyklus: LEBENSZYKLUS.map((x) => ({ ...x })),
    faelle,
    stufen: { plan: stufeSatz("plan", stufen), res: stufeSatz("res", stufen), ln: stufeSatz("ln", stufen) },
    einsatzzusagen: E ? "gelesen" : "aus",
    ergebnisSatz: "Handlung ≠ Ergebnis: ein erledigter Schritt zählt erst, wenn die Einsatzzusage wieder „bereit“ ist.",
  };
}
