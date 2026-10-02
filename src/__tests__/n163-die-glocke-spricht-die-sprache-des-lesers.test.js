// ============================================================
//  15.08 · DÉFAUT n°163 — LES NOTIFICATIONS PARLAIENT ALLEMAND.
//
//  TEST 7, clause 4 : « les notifications sont traduites, pas seulement les
//  écrans ». Cloche ouverte en français, en production : le CADRE l'était
//  (Notifications · Tout marquer comme lu · À TRAITER · Ouvrir · ⏰ Rappel),
//  les TITRES non — « Mindestbestand unterschritten »,
//  « 2× Material-Übergabe abgelehnt », « 2× Neue Kraftstoff-Anfrage ».
//
//  DEUX causes, la seconde plus profonde :
//   ① seize titres sur vingt-deux n'avaient aucune traduction. L'écran
//     appelait pourtant `tt(n.titel)` : le mécanisme était là, le
//     dictionnaire vide (famille iii — rien n'oblige un nouveau titre à
//     apporter ses cinq traductions).
//   ② le titre d'un GROUPE était ASSEMBLÉ — « 2× <titre> — 1 Baustelle(n) » —
//     puis passé à `tt`. Cette clé n'existera jamais : le nombre et le lieu
//     changent à chaque fois. **On composait la phrase, puis on demandait sa
//     traduction.** (famille ii — la valeur traduisible, le NOYAU, n'était
//     lue par personne.)
//
//  Et un troisième fil, découvert en tirant : « la prochaine chose à faire »
//  retrouvait sa notification en comparant les LIBELLÉS. Traduire l'un des
//  deux aurait cassé le clic en silence. On apparie désormais par ID.
//
//  RÉFÉRENCE : les titres réels d'ereignisse.js et le contrat I6 — jamais
//  une liste recopiée.
// ============================================================
import { describe, it, expect, afterAll } from "vitest";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join as joinP } from "node:path";
import { tt, ttFor, setActiveLang } from "../i18n.js";
import { meldungenGruppieren, naechsteAktion } from "../lib/aktionen.js";

const SPRACHEN = ["fr", "en", "tr", "pl", "ro"];
const EREIGNISSE = readFileSync(new URL("../modules/notifications/ereignisse.js", import.meta.url), "utf8")
  .replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
/** Les titres que le module fabrique vraiment. */
const TITEL = [...new Set([...EREIGNISSE.matchAll(/titel:\s*(?:[^"'`\n]*?\?\s*)?"([^"]+)"(?:\s*:\s*"([^"]+)")?/g)]
  .flatMap((m) => [m[1], m[2]]).filter(Boolean))];
const wieAmSchirm = (lang, s) => { setActiveLang(lang); const v = tt(s); setActiveLang("de"); return v; };
afterAll(() => setActiveLang("de"));

// ------------------------------------------------------------
//  ÉTAGE 1 — UNIT : l'assemblage, seul, avec un traducteur de laboratoire.
// ------------------------------------------------------------
const meldung = (i, over = {}) => ({ id: "m" + i, typ: "material_uebergabe_abgelehnt",
  titel: "Material-Übergabe abgelehnt", baustelle: "Speyer Bf", ...over });

describe("n°163 · UNIT — on traduit AVANT de coller, jamais après", () => {
  it("① sans traducteur, rien ne change — aucun appelant existant ne casse", () => {
    const [g] = meldungenGruppieren([meldung(1), meldung(2)]);
    expect(g.titel).toBe("2× Material-Übergabe abgelehnt — 1 Baustelle(n)");
  });

  it("② avec traducteur, CHAQUE morceau y passe : le noyau ET le mot compté", () => {
    const gesehen = [];
    const t = (s) => { gesehen.push(s); return "«" + s + "»"; };
    const [g] = meldungenGruppieren([meldung(1), meldung(2)], { t });
    expect(gesehen, "le noyau n'a pas été traduit").toContain("Material-Übergabe abgelehnt");
    expect(gesehen, "le mot compté n'a pas été traduit").toContain("Baustelle(n)");
    expect(g.titel).toBe("2× «Material-Übergabe abgelehnt» — 1 «Baustelle(n)»");
  });

  it("③ une seule notification : le titre passe aussi par le traducteur", () => {
    const [g] = meldungenGruppieren([meldung(1)], { t: (s) => "«" + s + "»" });
    expect(g.titel).toBe("«Material-Übergabe abgelehnt»");
  });

  it("④ « la prochaine chose à faire » porte un ID — on n'apparie plus par libellé", () => {
    // `blockiert` donne des points : sans cela la « prochaine action » est
    // nulle par construction, et le banc mesurerait le vide.
    const n = naechsteAktion([meldung(7, { blockiert: true }), meldung(8, { blockiert: true })],
      [], { t: (s) => "«" + s + "»" });
    expect(n, "aucune prochaine action").toBeTruthy();
    expect(n.id, "sans id, le clic retombe sur la première venue").toBe("m7");
    expect(n.titel, "…et son libellé est bien traduit").toContain("«");
  });

  it("⑤ les 22 titres du module ont leurs cinq traductions — la règle, pas seize cas", () => {
    const fehlt = [];
    for (const titel of TITEL)
      for (const lang of SPRACHEN)
        if (wieAmSchirm(lang, titel) === titel) fehlt.push(`${lang} · ${titel}`);
    expect(fehlt, fehlt.join(" · ")).toEqual([]);
  });

  it("⑥ garde-fou : on a bien lu les vrais titres du module", () => {
    expect(TITEL.length).toBeGreaterThanOrEqual(20);
    expect(TITEL).toContain("Mindestbestand unterschritten");
  });
});

// ------------------------------------------------------------
//  ÉTAGE 2 — KETTE : la cloche réelle, avec le vrai `tt`.
// ------------------------------------------------------------
const CENTER = readFileSync(new URL("../modules/notifications/components/NotificationCenter.jsx", import.meta.url), "utf8")
  .replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");

describe("n°163 · KETTE — de la cloche au dictionnaire", () => {
  it("⑦ écran → module : la cloche DESCEND son traducteur dans l'assemblage", () => {
    expect(CENTER).toMatch(/meldungenGruppieren\([\s\S]{0,120}\{\s*t:\s*tt\s*\}\)/);
    expect(CENTER).toMatch(/naechsteAktion\([\s\S]{0,80}t:\s*tt\s*\}\)/);
  });

  it("⑧ …et ne re-traduit plus une phrase déjà assemblée", () => {
    expect(CENTER, "tt() sur un titre de groupe déjà traduit").not.toMatch(/tt\(g\.titel\)/);
    expect(CENTER).not.toMatch(/tt\(naechste\.titel\)/);
    // la ligne d'une notification SEULE, elle, passe toujours par tt
    expect(CENTER).toMatch(/tt\(n\.titel\)/);
  });

  it("⑨ le clic retrouve sa notification par IDENTITÉ, plus par libellé", () => {
    expect(CENTER).toMatch(/n\.id === naechste\.id/);
    expect(CENTER, "l'appariement par libellé survit").not.toMatch(/n\.titel === naechste\.titel/);
  });

  it("⑩ module → écran, avec le VRAI tt : un groupe français ne contient plus d'allemand", () => {
    setActiveLang("fr");
    const [g] = meldungenGruppieren([meldung(1), meldung(2)], { t: tt });
    setActiveLang("de");
    expect(g.titel).toMatch(/^2× /);
    expect(g.titel, `« ${g.titel} » garde de l'allemand`).not.toMatch(/Material-Übergabe abgelehnt|Baustelle\(n\)/);
    expect(g.titel).toContain("chantier(s)");
  });

  it("⑫ la DETTE est nommée — et aucun titre muet NOUVEAU ne peut s'ajouter", () => {
    // Le motif dépasse ereignisse.js : 67 titres littéraux dans toute l'app
    // n'avaient aucune traduction, et 46 autres sont ASSEMBLÉS (`Nachtrag
    // ${n.nr} genehmigt`) — ceux-là, aucun dictionnaire ne les rattrapera :
    // il faudra les découper comme on vient de le faire pour le groupe.
    // Ce qui reste est ÉCRIT ici (I12 : la liste EST le travail restant) ;
    // un titre muet qui n'y figure pas fait tomber ce banc.
    const RESTE = new Set(["2 Tankbelege fehlen — Mitarbeiter erinnern",
      "3 Baustellen ohne LN zuordnen", "3 Zuweisungen unbestätigt",
      "Abzug vom Lohn vorgeschlagen", "Alle Kraftstoff-Anfragen des Tages beantwortet",
      "Alle Schicht-Bestätigungen bis 12 Uhr", "Antwort der Einsatzleitung — ",
      "Antwort zum Tankbeleg", "Aus Schicht entfernt", "Belegung ohne Mitarbeiter-Konto",
      "Betriebsversammlung am Freitag", "DATEV-Export Vormonat vorbereiten",
      "Defizitäre Baustelle Kaiserslautern analysieren", "Deine Fahrgemeinschaft hat ein Problem",
      "Dokument abgelaufen — Mitarbeiter nicht planbar", "Einsatzplan importiert",
      "Fahrgemeinschaft-Problem", "Fahrzeug nicht mehr zugeordnet",
      "Fahrzeug wieder einsatzbereit", "Fahrzeug wieder verfügbar", "Fahrzeug zugeordnet",
      "Fahrzeug-Anfrage", "Fahrzeug-Anfrage beantwortet",
      "Jede Baustelle hat LN + Rechnung zugeordnet", "Klärung zur Schicht ",
      "Kraftstoff zurückzahlen", "Kraftstoff-Anfrage abgelehnt", "Kritische Schicht unbesetzt",
      "LN zum 2. Mal abgelehnt", "LN-Management Wochenlage",
      "Lagerbestand Sicherungsmaterial prüfen", "Leistungsnachweise: neue Frist",
      "Lohn-Klärung: ", "Lohnabzug abgelehnt", "Lohnabzug bestätigt",
      "Nachricht zu deinem Tankbeleg", "Nachtrag eingereicht: ", "Neu: ",
      "Neue Krankmeldung", "Neue Mitteilung", "Panne gemeldet", "Personal & Dokumente",
      "Rechnung bezahlt", "Reparatur veranlasst", "Reparatur-Rechnung zur Freigabe",
      "Rückfrage zu deinem Antrag", "Schicht als NICHT durchgeführt erfasst",
      "Schichttausch eingetragen — dein Plan hat sich geändert",
      "Schichttausch genehmigt — jetzt im Plan eintragen",
      "Schichttausch — beide sind einverstanden", "Schichttausch — deine Zusage fehlt",
      "Sprinter aus der Werkstatt zurückholen", "Statusbericht Fuhrpark",
      "Stellungnahme abgeschlossen", "Stellungnahme erbeten",
      "Tankbeleg eingereicht — bitte prüfen", "Tankbeleg fehlt — bitte einreichen",
      "Tankbeleg korrigiert", "TÜV-Rückstände aufgeholt", "Unterkunft zugewiesen",
      "Unterkunft-Vertrag beendet", "Vorschuss genehmigt — vom Lohn abziehen",
      "Vorschuss vom Lohn abgezogen", "WhatsApp-Rückmeldung erfasst",
      "Wochenbericht Kraftstoff"]);
    const alle = new Set();
    const lauf = (d) => { for (const e of readdirSync(d)) {
      const p = joinP(d, e);
      if (statSync(p).isDirectory()) { if (e !== "__tests__") lauf(p); }
      // 02.10.2026 · Wortlaut 345 : un semis `<module>.demodata.js` ecrit des
      // ENREGISTREMENTS de demonstration (le titre d un ecart, d une lecon) ;
      // ce sont des saisies, comme celles d un utilisateur, pas des titres de cloche.
      else if (/\.jsx?$/.test(e) && !/\.demodata\.js$/.test(e)) {
        const src = readFileSync(p, "utf8").replace(/^\s*\/\/.*$/gm, "");
        for (const m of src.matchAll(/titel:\s*"([^"]+)"/g)) alle.add(m[1]);
      } } };
    lauf(new URL("..", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1"));
    // 29.09.2026, phase C (F4) : les documents qui sortent de la maison portent
    // des titres de GABARIT — le code du modèle, les sections A.2/A.4/B.2/B.4 de
    // la Baustellen-Checkliste (D2/D3), l'en-tête du LNW. Ils s'impriment tels
    // quels, en allemand, parce que le PDF doit être fidèle au gabarit ; ce ne
    // sont pas des titres de cloche et ils ne sont pas une dette de traduction.
    // Ils sont NOMMÉS ici, un par un : un titre de gabarit neuf y entre à la
    // main, jamais par une règle qui absoudrait toute une famille.
    const GABARIT = new Set(["JOS-QM-CL-BAU-001",
      "A.2 PERSONAL", "A.4 MATERIAL", "B.2 PERSONAL", "B.4 MATERIAL",
      "Arbeitszeit und Personal",
      // 30.09.2026 · P5 — la section du matériel commandé, dans le MÊME
      // formulaire que « Arbeitszeit und Personal » (src/lib/lnwVordruck.js) :
      // un titre de gabarit qui s'imprime tel quel, jamais une cloche.
      "Material der Baustelle",
      "Vorbereitung zur Unterschrift — kein angenommener Leistungsnachweis"]);
    const neuStumm = [...alle].filter((t) =>
      SPRACHEN.some((l) => wieAmSchirm(l, t) === t) && !RESTE.has(t) && !GABARIT.has(t));
    expect(neuStumm, `titre muet non déclaré : ${neuStumm.join(" · ")}`).toEqual([]);
  });

  it("⑪ le titre traduit reste le MÊME objet métier dans les cinq langues", () => {
    for (const lang of SPRACHEN) {
      const v = ttFor(lang, "Mindestbestand unterschritten");
      expect(v, `${lang} sans traduction`).not.toBe("Mindestbestand unterschritten");
      expect(v.length).toBeGreaterThan(4);
    }
  });
});
