// ============================================================
//  HOTFIX 14.12 — clé `hotfix:abdeckung_1214` (lib/hotfixAbdeckung1214.js ; fiche docs/schalter/hotfix-abdeckung-1214.md).
//  « Abdeckung der nächsten Wochen » sous la clé, dans les mots de la propriétaire (14.12) :
//   · titre « KW 51: 192 Schichttage noch nicht besetzt » ; sous-titre « Was der Plan braucht, verglichen mit den
//     Personen, die in der Woche arbeiten können. » ;
//   · tuiles CLIQUABLES : « Schichttage ohne Person » et « Wochen mit Lücken » ouvrent la semaine dans le plan ;
//     « Personen ohne Rückmeldung zur Verfügbarkeit » déplie la liste des personnes (à 0 : refus « Alle haben sich gemeldet ») ;
//   · ligne « Gebraucht: 192 Schichttage · Verfügbar: 0 Personen-Tage », puis « Es fehlen: 121 × Sicherungsposten (SI), … »
//     — le nom de la fonction d'abord (catalogue lib/funktionen.js), le sigle entre parenthèses ; chaque fonction est un
//     bouton qui ouvre la semaine (le plan n'a pas de filtre par fonction que l'on puisse ouvrir d'ici).
//  Le calcul : le manque SÛR (Bedarf − verfügbar − unsicher) ; une source non lue ou incomplète ne compte JAMAIS « 0 » :
//  elle est « nicht gemessen » ou « noch nicht geprüft ».
//  Appelée par `abdeckungBefund` (appZwilling.js) seulement sous la clé ; AUS : jamais appelée.
// ============================================================
import { funktionsName } from "../../../lib/funktionen.js"; import { paarAn } from "../../../lib/zwilling/paar1215.js"; import { nichtLesbar } from "../../../lib/nichtLesbar1223.js";

const plural = (n, eins, viele) => `${n} ${n === 1 ? eins : viele}`;
const schichttage = (n) => plural(n, "Schichttag", "Schichttage");
const personenTage = (n) => plural(n, "Personen-Tag", "Personen-Tage");
const gedeckt = (n) => (n === 1 ? "Die nächste Woche ist besetzbar" : `Die nächsten ${n} Wochen sind besetzbar`);
const kwText = (w) => `KW ${String(w.kw).padStart(2, "0")}`;

/** « Sicherungsposten (SI) » ; une fonction hors catalogue garde son sigle seul. */
export function funktionKlar(f) {
  const name = f && f.code ? funktionsName(String(f.code).split(" ")[0]) : "";
  const kurz = (f && f.funktion) || "";
  return name && name !== kurz ? `${name} (${kurz})` : kurz;
}

/** Les motifs d'exclusion (bedarfsprognose AUSNAHME), en mots. */
export const AUSNAHME_WORT_1214 = Object.freeze({
  abwesend: "abwesend", schulung: "in Schulung", nicht_verfuegbar: "nicht verfügbar",
  nachweis: "Nachweis fehlt oder abgelaufen", schein_fehlt: "Schein fehlt", schein_abgelaufen: "Schein abgelaufen",
  anderweitig_eingeplant: "anderswo eingeplant",
});
/** Les motifs « unsicher » (bedarfsprognose UNSICHER), en mots. */
export const UNSICHER_WORT_1214 = Object.freeze({
  nachweis_offen: "Nachweis noch nicht geprüft", schein_offen: "kein Schein eingetragen", verfuegbarkeit_nicht_erklaert: "keine Rückmeldung zur Verfügbarkeit",
  verfuegbarkeit_nicht_gelesen: "Verfügbarkeit nicht gelesen",
});

const nachZahl = (obj, wort) => Object.entries(obj || {}).filter(([, n]) => n > 0)
  .sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).map(([g, n]) => `${wort[g] || g} ${n}`);

/** Même entrée et même forme que `abdeckungBefund` ; `QUELLE_WORT` et `ORDNUNG` viennent de appZwilling.js.
 *  Les tuiles portent `los` (un geste) ou `liste` (ce qu'elles déplient) et `title` (où elles mènent, ou pourquoi non). */
export function abdeckungBefund1214({ abdeckung = null, oeffnen = null } = {}, { QUELLE_WORT = {}, ORDNUNG = {} } = {}) {
  const fehlendRoh = abdeckung && Array.isArray(abdeckung.fehlend) ? abdeckung.fehlend : [];
  const fehlend = fehlendRoh.map((q) => QUELLE_WORT[q] || q);
  const ohneZahl = nichtLesbar(abdeckung); if (ohneZahl) { const t = `Abdeckung der nächsten Wochen: ${ohneZahl.kurz}`; return { titel: t, ruhig: true, ruhigText: t, ruhigSub: ohneZahl.satz, zahlen: [], zeilen: [] }; }   // R8/R13 (23.12.2026)
  if (!abdeckung || abdeckung.stand === "nicht_gemessen" || !Array.isArray(abdeckung.wochen) || fehlendRoh.includes("stammdaten")) {
    const sub = fehlendRoh.includes("stammdaten") && abdeckung && abdeckung.stand !== "nicht_gemessen"
      ? "Die Stammdaten (Personen) sind nicht gelesen — verfügbar wird nicht als 0 gezählt."
      : "Der Plan der kommenden Wochen ist nicht gelesen — nichts wird angenommen.";
    return { titel: "Abdeckung der nächsten Wochen: nicht gemessen", ruhig: true, ruhigText: "Abdeckung der nächsten Wochen: nicht gemessen", ruhigSub: sub, zahlen: [], zeilen: [] };
  }
  const wochen = abdeckung.wochen;
  if (!wochen.length) {
    return { titel: "Kein Bedarf in den nächsten Wochen geplant", ruhig: true, ruhigText: "Kein Bedarf in den nächsten Wochen geplant", ruhigSub: "Sobald Schichten geplant sind, steht hier ihre Abdeckung.", zahlen: [], zeilen: [] };
  }
  const kannOeffnen = typeof oeffnen === "function";
  const oeffne = (w) => (kannOeffnen ? () => oeffnen(w) : null);
  const sicher = (w) => (Number.isFinite(w.defizitSicher) ? w.defizitSicher : Math.max(0, (w.defizit || 0) - (w.unsicher || 0)));
  const offen = wochen.filter((w) => sicher(w) > 0);
  const fehlt = offen.reduce((s, w) => s + sicher(w), 0);
  const unsicher = wochen.reduce((s, w) => s + (w.unsicher || 0), 0);
  const nurUnsicher = wochen.filter((w) => sicher(w) === 0 && (w.defizit || 0) > 0);
  // Personnes sans réponse : une fois chacune sur l'horizon, les jours cumulés.
  const ohne = new Map();
  for (const w of wochen) for (const p of w.ohneRueckmeldung || []) {
    const x = ohne.get(p.k); if (x) x.tage = [...new Set([...x.tage, ...p.tage])].sort(); else ohne.set(p.k, { ...p, tage: [...p.tage] });
  }
  const ohneListe = [...ohne.values()].sort((a, b) => String(a.name).localeCompare(String(b.name), "de"));
  const verfNichtGelesen = fehlendRoh.includes("verf");

  const zeilen = wochen.map((w) => {
    const s = sicher(w);
    const fns = (w.funktionenSicher || []).slice(0, 4);
    const uWarum = nachZahl(w.unsicherGrund, UNSICHER_WORT_1214);
    const uText = uWarum.length ? ` (${uWarum.join(", ")})` : "";
    const ton = s > 0 ? "rot" : w.unsicher > 0 ? "orange" : "ok";
    const aus = nachZahl(w.nachGrund, AUSNAHME_WORT_1214);
    const titel = kannOeffnen ? `Öffnet ${kwText(w)} im Plan` : "Auf diesem Schirm nicht verfügbar.";
    return {
      key: `${w.isoJahr || ""}-${w.kw}`, tag: kwText(w), klein: w.isoJahr ? String(w.isoJahr) : "",
      wer: `Gebraucht: ${schichttage(w.bedarf)}`, was: `Verfügbar: ${personenTage(w.kapazitaet)}`,
      grund: s > 0 ? "" : (w.defizit || 0) > 0 ? `nicht sicher besetzt: ${personenTage(w.unsicher)} noch offen${uText}`
        : w.unsicher > 0 ? `besetzbar, ${personenTage(w.unsicher)} noch offen${uText}` : "besetzbar",
      ...(s > 0 ? { knoepfe: {
        vor: "Es fehlen:",
        liste: fns.map((f) => ({ text: `${f.defizit} × ${funktionKlar(f)}`, title: titel, los: oeffne(w), anker: "zwilling.plan-abdeckung-funktion" })),
        nach: w.unsicher ? `— dazu ${personenTage(w.unsicher)} noch offen${uText}` : "",
      } } : {}),
      warum: [
        "Gebraucht: die Schichten des Plans je Funktion, in Schichttagen.",
        "Verfügbar: wer an dem Tag weder abwesend noch in Schulung ist, gültige Nachweise hat und arbeiten kann — je Person und Tag.",
        ...(aus.length ? [`Nicht verfügbar (Personen-Tage): ${aus.join(", ")}.`] : []),
        ...(w.unsicher ? [`Noch offen — weder verfügbar noch fehlend gezählt (Personen-Tage): ${uWarum.join(", ") || w.unsicher}.`] : []),
        ...(w.geteilt ? [`Eine Person zählt je Tag nur einmal, auch wenn sie mehrere Funktionen kann (${personenTage(w.geteilt)} betroffen).`] : []),
        ...(fehlend.length ? [`Nicht gelesen: ${fehlend.join(", ")}.`] : []),
      ],
      ton, _w: w,
    };
  });
  const erste = zeilen.find((z) => z.ton === "rot") || zeilen.find((z) => z.ton === "orange");
  const ersteOffen = offen[0] || null;
  const titel = offen.length === 1 ? `${kwText(offen[0])}: ${schichttage(fehlt)} noch nicht besetzt`
    : offen.length > 1 ? `${offen.map(kwText).join(", ")}: ${schichttage(fehlt)} noch nicht besetzt`
      : nurUnsicher.length ? `${nurUnsicher.map(kwText).join(", ")}: noch nicht sicher besetzt — ${personenTage(unsicher)} offen`
        : gedeckt(wochen.length);
  const zuPlan = ersteOffen ? (kannOeffnen ? { los: () => oeffnen(ersteOffen), title: `Öffnet ${kwText(ersteOffen)} im Plan` } : { title: "Auf diesem Schirm nicht verfügbar." })
    : { title: "Keine Lücke in den nächsten Wochen." };
  return {
    titel,
    sub: `Was der Plan braucht, verglichen mit den Personen, die in der Woche arbeiten können.${fehlend.length ? ` Nicht gelesen: ${fehlend.join(", ")} — die Abdeckung ist teilweise gemessen.` : ""}`,
    zahlen: [
      { n: fehlt, text: paarAn() && fehlt === 1 ? "Schichttag ohne Person" : "Schichttage ohne Person", ton: fehlt ? "rot" : "ok", anker: "zwilling.plan-abdeckung-luecken", ...zuPlan },
      { n: `${offen.length} von ${wochen.length}`, text: "Wochen mit Lücken", ton: offen.length ? "orange" : "ok", anker: "zwilling.plan-abdeckung-wochen", ...zuPlan },
      verfNichtGelesen
        ? { n: "–", text: "Personen ohne Rückmeldung zur Verfügbarkeit", ton: "info", anker: "zwilling.plan-abdeckung-rueckmeldung", title: "Verfügbarkeit nicht gelesen.", liste: [] }
        : { n: ohneListe.length, text: paarAn() && ohneListe.length === 1 ? "Person ohne Rückmeldung zur Verfügbarkeit" : "Personen ohne Rückmeldung zur Verfügbarkeit", ton: ohneListe.length ? "orange" : "ok", anker: "zwilling.plan-abdeckung-rueckmeldung",
          title: ohneListe.length ? "Zeigt die Personen ohne Rückmeldung" : "Alle haben sich gemeldet",
          liste: ohneListe.map((p) => ({ key: p.k, text: p.name, klein: plural(p.tage.length, "Tag", "Tage") + " ohne Rückmeldung" })), listeLabel: "Personen ohne Rückmeldung zur Verfügbarkeit" },
    ],
    zeilen: zeilen.sort((a, b) => ORDNUNG[a.ton] - ORDNUNG[b.ton]).map((z) => Object.fromEntries(Object.entries(z).filter(([k]) => k !== "_w"))),
    listeLabel: "Wochen nach Abdeckung",
    ruhig: !offen.length && !unsicher,
    ruhigText: gedeckt(wochen.length),
    ruhigSub: `Was der Plan braucht, verglichen mit den Personen, die in der Woche arbeiten können.${fehlend.length ? ` Nicht gelesen: ${fehlend.join(", ")}.` : ""}`,
    aktion: erste && kannOeffnen ? { text: `${erste.tag} im Plan öffnen`, anker: "zwilling.plan-abdeckung-oeffnen", los: () => oeffnen(erste._w) } : null,
  };
}
