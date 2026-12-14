// ============================================================
//  HOTFIX 14.12 — clé `hotfix:abdeckung_1214` (lib/hotfixAbdeckung1214.js ; fiche docs/schalter/hotfix-abdeckung-1214.md).
//  « Abdeckung der nächsten Wochen » sous la clé : chaque nombre porte son unité (Personentage), le déficit SÛR
//  (Bedarf − einsetzbar − unsicher) est séparé de l'incertain, le motif dominant est nommé, et un effectif non lu
//  est « nicht gemessen ». Une source non lue ou incomplète ne compte JAMAIS « 0 einsetzbar ».
//  Appelée par `abdeckungBefund` (appZwilling.js) seulement sous la clé ; AUS : jamais appelée.
// ============================================================
const plural = (n, eins, viele) => `${n} ${n === 1 ? eins : viele}`;
const gedeckt = (n) => (n === 1 ? "Die nächste Woche ist gedeckt" : `Die nächsten ${n} Wochen sind gedeckt`);
const pt = (n) => `${n} ${n === 1 ? "Personentag" : "Personentage"}`;

/** Les motifs d'exclusion (bedarfsprognose AUSNAHME), en mots. */
export const AUSNAHME_WORT_1214 = Object.freeze({
  abwesend: "abwesend", schulung: "in Schulung", nicht_verfuegbar: "nicht verfügbar",
  nachweis: "Nachweis fehlt oder abgelaufen", schein_fehlt: "Schein fehlt", schein_abgelaufen: "Schein abgelaufen",
  anderweitig_eingeplant: "anderweitig eingeplant",
});
/** Les motifs « unsicher » (bedarfsprognose UNSICHER), en mots. */
export const UNSICHER_WORT_1214 = Object.freeze({
  nachweis_offen: "Nachweis noch nicht geprüft", verfuegbarkeit_nicht_erklaert: "Verfügbarkeit nicht erklärt",
  verfuegbarkeit_nicht_gelesen: "Verfügbarkeit nicht gelesen",
});

const nachZahl = (obj, wort) => Object.entries(obj || {}).filter(([, n]) => n > 0)
  .sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).map(([g, n]) => `${wort[g] || g} ${n}`);

/** Même entrée et même forme que `abdeckungBefund` ; `QUELLE_WORT` et `ORDNUNG` viennent de appZwilling.js. */
export function abdeckungBefund1214({ abdeckung = null, oeffnen = null } = {}, { QUELLE_WORT = {}, ORDNUNG = {} } = {}) {
  const fehlendRoh = abdeckung && Array.isArray(abdeckung.fehlend) ? abdeckung.fehlend : [];
  const fehlend = fehlendRoh.map((q) => QUELLE_WORT[q] || q);
  if (!abdeckung || abdeckung.stand === "nicht_gemessen" || !Array.isArray(abdeckung.wochen) || fehlendRoh.includes("stammdaten")) {
    const sub = fehlendRoh.includes("stammdaten") && abdeckung && abdeckung.stand !== "nicht_gemessen"
      ? "Die Stammdaten (Personen) sind nicht gelesen — einsetzbar wird nicht als 0 gezählt."
      : "Der Plan der kommenden Wochen ist nicht gelesen — nichts wird angenommen.";
    return { titel: "Abdeckung der nächsten Wochen: nicht gemessen", ruhig: true, ruhigText: "Abdeckung der nächsten Wochen: nicht gemessen", ruhigSub: sub, zahlen: [], zeilen: [] };
  }
  const wochen = abdeckung.wochen;
  if (!wochen.length) {
    return { titel: "Kein Bedarf in den nächsten Wochen geplant", ruhig: true, ruhigText: "Kein Bedarf in den nächsten Wochen geplant", ruhigSub: "Sobald Schichten geplant sind, steht hier ihre Abdeckung.", zahlen: [], zeilen: [] };
  }
  const sicher = (w) => (Number.isFinite(w.defizitSicher) ? w.defizitSicher : Math.max(0, (w.defizit || 0) - (w.unsicher || 0)));
  const offen = wochen.filter((w) => sicher(w) > 0);
  const fehlt = offen.reduce((s, w) => s + sicher(w), 0);
  const unsicher = wochen.reduce((s, w) => s + (w.unsicher || 0), 0);
  const ungedecktUnsicher = wochen.filter((w) => sicher(w) === 0 && (w.defizit || 0) > 0);
  const zeilen = wochen.map((w) => {
    const s = sicher(w);
    const fn = (w.funktionenSicher || []).slice(0, 3).map((f) => `${f.funktion} ${f.defizit}`).join(", ");
    const uWarum = nachZahl(w.unsicherGrund, UNSICHER_WORT_1214);
    const uText = uWarum.length ? ` (${uWarum.join(", ")})` : "";
    const ton = s > 0 ? "rot" : w.unsicher > 0 ? "orange" : "ok";
    const aus = nachZahl(w.nachGrund, AUSNAHME_WORT_1214);
    return {
      key: `${w.isoJahr || ""}-${w.kw}`, tag: `KW ${String(w.kw).padStart(2, "0")}`, klein: w.isoJahr ? String(w.isoJahr) : "",
      wer: `Bedarf ${pt(w.bedarf)}`, was: `einsetzbar ${pt(w.kapazitaet)}${w.unsicher ? ` · ${w.unsicher} unsicher` : ""}`,
      grund: s > 0 ? `${pt(s)} fehlen${fn ? `: ${fn}` : ""}${w.unsicher ? ` — dazu ${w.unsicher} unsicher${uText}` : ""}`
        : (w.defizit || 0) > 0 ? `nicht sicher gedeckt: ${pt(w.unsicher)} unsicher${uText}`
          : w.unsicher > 0 ? `gedeckt, ${pt(w.unsicher)} unsicher${uText}` : "gedeckt",
      warum: [
        "Bedarf: die Schichten des Plans je Funktion, in Personentagen.",
        "Einsetzbar: wer an dem Tag weder abwesend noch in Schulung ist, gültige Nachweise hat und verfügbar ist.",
        ...(aus.length ? [`Nicht einsetzbar (Personentage): ${aus.join(", ")}.`] : []),
        ...(w.unsicher ? [`Unsicher — weder einsetzbar noch fehlend gezählt (Personentage): ${uWarum.join(", ") || w.unsicher}.`] : []),
        ...(fehlend.length ? [`Nicht gelesen: ${fehlend.join(", ")}.`] : []),
      ],
      ton, _w: w,
    };
  });
  const erste = zeilen.find((z) => z.ton === "rot") || zeilen.find((z) => z.ton === "orange");
  const titel = offen.length ? `${plural(offen.length, "Woche", "Wochen")} nicht gedeckt — ${pt(fehlt)} fehlen`
    : ungedecktUnsicher.length ? `Abdeckung nicht sicher — ${pt(unsicher)} unsicher`
      : gedeckt(wochen.length);
  return {
    titel,
    sub: `Bedarf aus dem Plan gegen die einsetzbaren Personen, Woche für Woche, in Personentagen.${unsicher ? " Unsicher zählt weder als einsetzbar noch als fehlend." : ""}${fehlend.length ? ` Nicht gelesen: ${fehlend.join(", ")} — die Abdeckung ist teilweise gemessen.` : ""}`,
    zahlen: [
      { n: fehlt, text: "Pers.-Tage fehlen", ton: fehlt ? "rot" : "ok" },
      { n: `${offen.length}/${wochen.length}`, text: "Wochen offen", ton: offen.length ? "orange" : "ok" },
      { n: unsicher, text: "Pers.-Tage unsicher", ton: unsicher ? "orange" : "ok" },
    ],
    zeilen: zeilen.sort((a, b) => ORDNUNG[a.ton] - ORDNUNG[b.ton]).map((z) => Object.fromEntries(Object.entries(z).filter(([k]) => k !== "_w"))),
    listeLabel: "Wochen nach Abdeckung",
    ruhig: !offen.length && !unsicher,
    ruhigText: gedeckt(wochen.length),
    ruhigSub: `Bedarf aus dem Plan gegen die einsetzbaren Personen, in Personentagen.${fehlend.length ? ` Nicht gelesen: ${fehlend.join(", ")}.` : ""}`,
    aktion: erste && typeof oeffnen === "function" ? { text: `${erste.tag} im Plan öffnen`, anker: "zwilling.plan-abdeckung-oeffnen", los: () => oeffnen(erste._w) } : null,
  };
}
