// ============================================================
//  VT2609 · LE GAP À L'ÉCRAN — la Dokumentation face au concept du 12.09.2026.
//  (lecture seule ; aucune écriture au monde, aucun téléchargement)
//
//  ORDRE DE LE PROPRIÉTAIRE (12.09.2026, vers 1 h) : « tu devais pas vérifier le gap
//  à l'écran ? ». Le concept validé (docs/KONZEPT-DOKUMENTATION-2026-09-12.md,
//  quinze décisions suivies sur recommandation, Wortlaut 195 et 197) décrit le
//  livre de bord de chaque Abteilung. Cette recette LIT ce que l'écran
//  Dokumentation rend aujourd'hui sur le staging, sous le compte du profil,
//  pour ses Abteilungen et pour chaque période, et note critère par critère
//  ce qui est là et ce qui manque. Elle se rejoue telle quelle après chaque
//  déploiement : la même liste, le gap qui se referme.
//
//  CE QU'ELLE MESURE (les critères viennent du concept, chapitre par chapitre) :
//   K01 la Woche est offerte comme période (décision 7)
//   K02 les Kennzahlen sont celles du métier, pas des comptes de journal (§3.2)
//   K03 le Datenstand est dit : vorläufig ou endgültig (règle 2)
//   K04 une partie « Auffälligkeiten » existe (§3.3)
//   K05 la chronique va objet par objet : des titres d'objets (chantier,
//       véhicule, article, homme) structurent la feuille (§3.4, §4)
//   K06 le Soll et l'Ist se rencontrent dans une même ligne (§4.1 à 4.4)
//   K07 une partie « Offene Posten » existe (§3.5)
//   K08 une partie « Korrekturen und Rücknahmen » existe (§3.6)
//   K10 le Verlauf n'est plus le corps : aucune table « Verlauf — … » sans
//       l'avoir demandé, et l'option « Vorgangsprotokoll » existe (décision 9)
//   K11 la colonne « Weitere Angaben » a disparu (§7)
//   K12 un Fokus (un seul objet) est offert (§5)
//   K13 la variante pour l'Auftraggeber existe, Einsatzleitung seulement (décision 4)
//   K14 Bestätigungen et Durchführung rendent la chronique de l'Einsatzleitung,
//       plus la table plate d'avant (décision 1)
//   K09 (information, jamais un gap) : une partie « Anlagen » a été vue
//
//  LE VERDICT : PASS quand aucun critère applicable ne manque ; FAIL sinon, le
//  motif nommant les critères manqués. La liste complète de ce qui a été LU
//  (titres, Kennzahlen, en-têtes de tables, phrases) part au rapport, pour que
//  le gap se relise sans rejouer.
//
//  Se joue sous UN profil à la fois (la tuile du profil est celle de son compte) :
//    JOSAN_V10_DOK_ROLLE=Einsatzleitung node scripts/v10/schirm/schirm.mjs
//      --url <staging> --profil C:\Users\wilfr\JosanV10\profil-vt2609-einsatzleiter
//      --profilname dok-luecke-einsatzleiter --filtre rz-dok-luecke
//    …puis Kraftstoff, Materialwirtschaft, Fuhrpark, Administrator.
// ============================================================
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { gestenLesen, gesteErgebnis } from "./_vt2609-kampagne.mjs";
import {
  anfangRolle, zumDokumentation, schirmLesen, abteilungWaehlen, zeitraumWaehlen, datumSetzen,
  inhaltAnzeigen, warten, MA_NAMEN, DATENSATZ, enthaelt,
} from "./_rz-dok-gemeinsam.mjs";

const ICI = dirname(fileURLToPath(import.meta.url));
const WURZEL = resolve(ICI, "..", "..", "..", "..");

const ROLLE = process.env.JOSAN_V10_DOK_ROLLE || "Einsatzleitung";
/** Le jour et le mois de la campagne (24.09 → 07.10.2026) : un lundi plein. */
const TAG = process.env.JOSAN_V10_DOK_TAG || "2026-10-05";
const MONAT_TAG = TAG;
const JAHR_TAG = TAG;

/** Les Abteilungen d'un profil, telles que l'écran les nomme (sans l'icône). */
const ABTEILUNGEN_JE_ROLLE = {
  Einsatzleitung: ["Einsatzleitung", "Bestätigungen", "Durchführung"],
  Kraftstoff: ["Kraftstoff"],
  Materialwirtschaft: ["Materialwirtschaft"],
  Fuhrpark: ["Fuhrpark"],
  Administrator: ["Einsatzleitung", "Bestätigungen", "Durchführung", "Kraftstoff", "Materialwirtschaft", "Fuhrpark"],
  Geschäftsführung: ["Einsatzleitung", "Kraftstoff", "Materialwirtschaft", "Fuhrpark"],
};

/** Les noms de chantiers du monde (pour reconnaître un titre d'objet). */
const BAUSTELLEN = Object.values((DATENSATZ && DATENSATZ.baustellen) ? DATENSATZ.baustellen : {})
  .map((b) => (b && (b.name || b.title || b.titel)) || "").filter(Boolean);

/** Ce que la feuille rend — lu dans le DOM, sans rien supposer de sa forme :
 *  titres (h3, h4, h5) dans l'ordre, tables (en-têtes et nombre de lignes),
 *  Kennzahlen, remarques, texte entier ; plus les commandes de l'écran. */
const blattLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sek = [...document.querySelectorAll("section.sec")]
    .find((x) => n((x.querySelector(".sec-n") || {}).innerText) === "📘");
  if (!sek) return null;
  const blatt = sek.querySelector(".dok-blatt") || sek.querySelector("[data-testid=dok-ansicht]");
  const kommandos = {
    labels: [...sek.querySelectorAll("label")].map((l) => n(l.innerText).slice(0, 80)),
    checkboxen: [...sek.querySelectorAll("input[type=checkbox]")].map((c) => n((c.closest("label") || {}).innerText)),
    knoepfe: [...sek.querySelectorAll("button")].map((b) => ({ text: n(b.innerText).slice(0, 60), aus: !!b.disabled })),
    inputs: [...sek.querySelectorAll("input")].map((i) => ({ typ: i.type, placeholder: n(i.placeholder), label: n((i.closest("label") || {}).innerText).slice(0, 60) })),
  };
  if (!blatt) return { blatt: null, kommandos, text: n(sek.innerText).slice(0, 4000) };
  const reihenfolge = [];
  const alle = blatt.querySelectorAll("h3, h4, h5, table, .dok-kpi, .dok-hinweis, .dok-text, .dok-absatz, p");
  for (const el of alle) {
    const tag = el.tagName.toLowerCase();
    if (tag === "table") {
      reihenfolge.push({ typ: "tabelle", kopf: [...el.querySelectorAll("thead th")].map((th) => n(th.innerText)),
        zeilen: el.querySelectorAll("tbody tr").length,
        leer: !!el.querySelector("tbody td.leer") });
    } else if (/^h[345]$/.test(tag)) {
      reihenfolge.push({ typ: tag, titel: n(el.innerText).slice(0, 120) });
    } else if (el.classList.contains("dok-kpi")) {
      reihenfolge.push({ typ: "kpi", label: n((el.querySelector("span") || {}).innerText), wert: n((el.querySelector("b") || {}).innerText) });
    } else {
      const t = n(el.innerText);
      if (t) reihenfolge.push({ typ: "text", text: t.slice(0, 220) });
    }
  }
  return {
    blatt: {
      titel: n((blatt.querySelector("h3") || {}).innerText),
      untertitel: n((blatt.querySelector(".unter") || {}).innerText),
      meta: [...blatt.querySelectorAll(".dok-blatt-meta div")].map((d) => n(d.innerText)),
      reihenfolge,
      text: n(blatt.innerText).slice(0, 30000),
    },
    kommandos,
    text: n(sek.innerText).slice(0, 4000),
  };
});

/** Les critères, jugés sur ce qui a été lu. Rend [{ k, titel, ok, gelesen }]. */
function beurteilen({ abteilung, art, schirm, lu }) {
  const b = (lu && lu.blatt) || null;
  const ganz = (b && b.text) || "";
  const kom = (lu && lu.kommandos) || { labels: [], checkboxen: [], knoepfe: [], inputs: [] };
  const rf = (b && b.reihenfolge) || [];
  const titel = rf.filter((x) => /^h[345]$/.test(x.typ)).map((x) => x.titel);
  const tabellen = rf.filter((x) => x.typ === "tabelle");
  const kpis = rf.filter((x) => x.typ === "kpi");
  const alleKoepfe = tabellen.flatMap((t) => t.kopf);
  const istEL = /Einsatzleitung|Bestätigungen|Durchführung/.test(abteilung);
  const fest = /^(Auffälligkeiten|Offene Posten|Korrekturen|Anlagen|Anhang|Fachdaten|Tabelle|Eröffnung)/i;
  const objektTitel = titel.filter((t) => !fest.test(t) && !/^Dokumentation|^Bautagebuch/.test(t));
  const kennt = (t) => BAUSTELLEN.some((x) => x && enthaelt(t, x)) || MA_NAMEN.some((x) => x && enthaelt(t, x))
    || /VT2609-B\d|[A-ZÄÖÜ]{1,3}-[A-Z]{1,2} ?\d{1,4}/.test(t);
  const K = [];
  const push = (k, titelK, ok, gelesen) => K.push({ k, titel: titelK, ok: !!ok, gelesen });

  push("K01", "Woche als Zeitraum angeboten", (schirm.zeitraeume || []).some((z) => /Woche|KW/i.test(z.text)),
    (schirm.zeitraeume || []).map((z) => z.text).join(" · "));
  const journalKpi = kpis.some((k) => /Vorgänge im Verlauf|Erfasste Datensätze|Beteiligte Personen/i.test(k.label));
  const metier = { el: /Schicht|Stunden|Mitarbeiter|Baustelle|LN/i, ks: /beantragt|freigegeben|Beleg|Vorg|ausgezahlt|Differenz/i,
    mat: /Ausgab|Rückgab|Bestand|draußen|Artikel|Verlust/i, fp: /km|Kosten|Fahrzeug|Ereignis|Protokoll|TÜV/i };
  const re = istEL ? metier.el : /Kraftstoff/.test(abteilung) ? metier.ks : /Material/.test(abteilung) ? metier.mat : metier.fp;
  push("K02", "Kennzahlen des Metiers (keine Verlaufszählung)", kpis.length > 0 && !journalKpi && kpis.some((k) => re.test(k.label)),
    kpis.map((k) => `${k.label}=${k.wert}`).join(" · "));
  push("K03", "Datenstand vorläufig / endgültig genannt", /vorläufig|endgültig/i.test(ganz), (ganz.match(/[^.]*(vorläufig|endgültig)[^.]*/i) || [""])[0].slice(0, 160));
  push("K04", "Teil « Auffälligkeiten » vorhanden", /Auffälligkeit/i.test(ganz), titel.filter((t) => /Auffälligkeit/i.test(t)).join(" · "));
  const leeresBuch = kpis.some((k) => /Baustellen|Schichten geplant|Artikel|Fahrzeuge|Vorgänge/i.test(k.label))
    && kpis.filter((k) => /Baustellen|Schichten geplant|Artikel|Fahrzeuge|Vorgänge/i.test(k.label)).every((k) => /^0([.,]0+)?$/.test(String(k.wert).trim()));
  if (leeresBuch)
    push("K05", "Chronik Objekt für Objekt (Objekt-Titel)", true,
      `OHNE GEGENSTAND : das Buch ist leer in diesem Zeitraum (${kpis.slice(0, 3).map((k) => `${k.label}=${k.wert}`).join(" · ")})`);
  else push("K05", "Chronik Objekt für Objekt (Objekt-Titel)", objektTitel.length > 0 && objektTitel.some(kennt),
    objektTitel.slice(0, 12).join(" · "));
  let sollIst = false;
  if (istEL) sollIst = tabellen.some((t) => t.kopf.some((h) => /Uhrzeit|Funktion|Geplant/i.test(h)) && t.kopf.some((h) => /Durchführung|Durchgeführt/i.test(h)) && t.kopf.some((h) => /Zusage|Bestätig/i.test(h)))
    // la vue condensée du mois et de l'année : le Soll et l'Ist en heures, sur la même ligne
    || tabellen.some((t) => t.kopf.some((h) => /Std\.? ?geplant|Stunden geplant/i.test(h)) && t.kopf.some((h) => /Std\.? ?Ist|Stunden Ist/i.test(h)));
  else if (/Kraftstoff/.test(abteilung)) sollIst = tabellen.some((t) => t.kopf.some((h) => /Beantragt|Freigegeben/i.test(h)) && t.kopf.some((h) => /Beleg/i.test(h)));
  else if (/Material/.test(abteilung)) sollIst = tabellen.some((t) => t.kopf.some((h) => /Anfang|Bestand/i.test(h)) && t.kopf.some((h) => /Ende|Ausgab|draußen/i.test(h))) || /Am Anfang.*Am Ende/s.test(ganz);
  else sollIst = tabellen.some((t) => t.kopf.some((h) => /km/i.test(h)) && t.kopf.some((h) => /Protokoll|Übergabe|Abgabe|Art/i.test(h)));
  push("K06", "Soll und Ist in einer Zeile", sollIst || leeresBuch,
    (leeresBuch ? "OHNE GEGENSTAND (leeres Buch) ‖ " : "") + tabellen.slice(0, 6).map((t) => t.kopf.join("|")).join(" ‖ ").slice(0, 400));
  // Le titre lu au DOM fait foi ; le texte, tronqué, ne sert que de secours.
  const teilDa = (re) => titel.some((t) => re.test(t)) || re.test(ganz);
  push("K07", "Teil « Offene Posten » vorhanden", teilDa(/Offene Posten/i), titel.filter((t) => /Offene Posten/i.test(t)).join(" · "));
  push("K08", "Teil « Korrekturen und Rücknahmen » vorhanden", teilDa(/Korrektur/i), titel.filter((t) => /Korrektur/i.test(t)).join(" · "));
  push("K09", "Teil « Anlagen » gesehen (Information)", teilDa(/Anlagen/i), titel.filter((t) => /Anlagen/i.test(t)).join(" · "));
  const verlaufImKorpus = tabellen.some((t) => t.kopf.includes("Aktion") && t.kopf.includes("Wer") && t.kopf.includes("Vorher"))
    || titel.some((t) => /^Verlauf —/.test(t));
  const protokollOption = kom.checkboxen.some((c) => /Vorgangsprotokoll|Verlauf/i.test(c)) || kom.labels.some((l) => /Vorgangsprotokoll/i.test(l));
  push("K10", "Verlauf nicht im Korpus, Vorgangsprotokoll nur auf Wunsch", !verlaufImKorpus && protokollOption,
    `Verlauf im Korpus: ${verlaufImKorpus ? "ja" : "nein"} · Option: ${protokollOption ? "ja" : "nein"}`);
  push("K11", "Keine Spalte « Weitere Angaben »", !alleKoepfe.some((h) => /Weitere Angaben/i.test(h)), alleKoepfe.filter((h) => /Weitere/i.test(h)).join(" · "));
  push("K12", "Fokus (ein Objekt) angeboten", kom.labels.some((l) => /Fokus/i.test(l)) || kom.inputs.some((i) => /Fokus/i.test(i.label) || /Fokus/i.test(i.placeholder)),
    kom.labels.filter((l) => /Fokus/i.test(l)).join(" · "));
  if (/^Einsatzleitung$/.test(abteilung))
    push("K13", "Variante « für den Auftraggeber » (Einsatzleitung)", kom.knoepfe.some((k) => /Auftraggeber/i.test(k.text)),
      kom.knoepfe.map((k) => k.text).filter((t) => /Auftraggeber|PDF/i.test(t)).join(" · "));
  if (/Bestätigungen|Durchführung/.test(abteilung))
    push("K14", "Bestätigung/Durchführung = Sicht der Einsatzleitungs-Chronik", !titel.some((t) => /^Bestätigungen je Schicht|^Durchführung je Schicht/.test(t)) && objektTitel.some(kennt),
      titel.slice(0, 8).join(" · "));
  return K;
}

export const probe = {
  nom: "rz-dok-luecke",
  braucht: "sitzung",
  origine: "Wortlaut 195/197 · le gap entre le concept du livre de bord et l'écran Dokumentation, lu sur le staging",
  joue: async (page, o) => {
    const gesten = gestenLesen();
    const g = gesten[0] || { id: `dok|luecke|${ROLLE}`, text: `gap Dokumentation sous ${ROLLE}` };
    const t0 = Date.now();
    const an = await anfangRolle(page, o, ROLLE);
    o.ok(an.ok, `session sous ${ROLLE}${an.ok ? "" : " — " + an.grund}`);
    if (!an.ok) return gesteErgebnis(o, g, "BLOCKED", null, an.grund);
    const nav = await zumDokumentation(page, o);
    o.ok(nav.ok, `PROTOKOLL › Dokumentation${nav.ok ? "" : " — " + nav.grund}`);
    if (!nav.ok) return gesteErgebnis(o, g, "BLOCKED", null, nav.grund);
    const schirm = await schirmLesen(page);
    o.mesure("schirm", schirm);
    const abteilungen = ABTEILUNGEN_JE_ROLLE[ROLLE] || [];
    const angeboten = (schirm && schirm.abteilungen ? schirm.abteilungen : []).map((a) => a.text);
    const perioden = [["Tag", TAG], ["Woche", TAG], ["Monat", MONAT_TAG], ["Jahr", JAHR_TAG]];
    const ergebnisse = [];
    for (const ab of abteilungen) {
      if (!angeboten.some((t) => enthaelt(t, ab))) {
        ergebnisse.push({ abteilung: ab, angeboten: false });
        o.ok(false, `Abteilung « ${ab} » n'est pas offerte à ${ROLLE} (lu : ${angeboten.join(" · ")})`);
        continue;
      }
      for (const [art, datum] of perioden) {
        const s0 = await schirmLesen(page);
        if (!(s0.zeitraeume || []).some((z) => enthaelt(z.text, art))) {
          ergebnisse.push({ abteilung: ab, art, angeboten: false, grund: `période « ${art} » non offerte` });
          continue;
        }
        const okA = await abteilungWaehlen(page, ab);
        const okZ = await zeitraumWaehlen(page, art);
        const okD = await datumSetzen(page, datum);
        if (!okA || !okZ || !okD) {
          ergebnisse.push({ abteilung: ab, art, angeboten: true, gewaehlt: false, grund: `choix impossible (Abteilung ${okA}, Zeitraum ${okZ}, Datum ${okD})` });
          continue;
        }
        const s1 = await schirmLesen(page);
        const t1 = Date.now();
        const r = await inhaltAnzeigen(page, { sekunden: 120 });
        await warten(1500);
        const lu = await blattLesen(page);
        const kriterien = beurteilen({ abteilung: ab, art, schirm: s1, lu });
        const luecken = kriterien.filter((k) => !k.ok && k.k !== "K09").map((k) => k.k);
        ergebnisse.push({ abteilung: ab, art, datum, angeboten: true, gewaehlt: true, aperçu: r.ok, dauer_s: Math.round((Date.now() - t1) / 100) / 10,
          dateiname: s1.dateiname, kriterien, luecken,
          gelesen: lu && lu.blatt ? { titel: lu.blatt.titel, untertitel: lu.blatt.untertitel, meta: lu.blatt.meta,
            titelfolge: lu.blatt.reihenfolge.filter((x) => /^h[345]$/.test(x.typ)).map((x) => x.titel).slice(0, 40),
            tabellen: lu.blatt.reihenfolge.filter((x) => x.typ === "tabelle").slice(0, 30),
            kpis: lu.blatt.reihenfolge.filter((x) => x.typ === "kpi"),
            hinweise: lu.blatt.reihenfolge.filter((x) => x.typ === "text").slice(0, 12).map((x) => x.text) } : { grund: r.grund || "aucune feuille" },
          kommandos: lu ? lu.kommandos : null });
        o.ok(r.ok, `${ab} · ${art} ${datum} : aperçu ${r.ok ? "rendu" : "absent (" + r.grund + ")"} · gaps ${luecken.length ? luecken.join(",") : "aucun"}`);
      }
    }
    const alleLuecken = new Map();
    for (const e of ergebnisse) for (const k of e.kriterien || []) if (!k.ok && k.k !== "K09") alleLuecken.set(k.k, k.titel);
    const bericht = { rolle: ROLLE, gemessenAm: new Date().toISOString(), dauer_s: Math.round((Date.now() - t0) / 100) / 10,
      abteilungen, perioden: perioden.map((p) => p[0]), luecken: [...alleLuecken].map(([k, t]) => ({ k, titel: t })), ergebnisse };
    try {
      const ordner = join(WURZEL, "docs", "AUTOPILOT", "V10", "DOK-LUECKE");
      mkdirSync(ordner, { recursive: true });
      writeFileSync(join(ordner, `${ROLLE.replace(/[^\w]+/g, "-")}.json`), JSON.stringify(bericht, null, 2), "utf8");
    } catch (e) { o.ok(false, `rapport non écrit : ${String((e && e.message) || e).slice(0, 120)}`); }
    o.mesure("luecke", { luecken: bericht.luecken, anzahl: ergebnisse.length });
    const gemessen = ergebnisse.filter((e) => e.gewaehlt);
    const statut = !gemessen.length ? "BLOCKED" : alleLuecken.size ? "FAIL" : "PASS";
    gesteErgebnis(o, g, statut, { luecken: bericht.luecken, gemessen: gemessen.length },
      statut === "PASS" ? "" : statut === "BLOCKED" ? "rien n'a pu être mesuré" : `gap : ${[...alleLuecken.keys()].join(", ")}`);
  },
};
