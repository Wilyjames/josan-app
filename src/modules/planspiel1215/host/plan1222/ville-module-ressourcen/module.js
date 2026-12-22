// ============================================================
//  PLANSPIEL 1222 · ville-module-ressourcen/ — LES MODULES de K3 (V1 ch. 6). Chaque règle est celle de l'écran de l'app
//  (zwillingRegler/verhalten/*, avec ses propres entrées : lagerInventar, offeneRueckgaben, planSchichten, flotteTuev1215) : rien n'est
//  recompté ici. Forme d'un module : ville-module/sicht.js. Lecture seule, aucun montant.
// ============================================================
const V = "Ressourcen";
const WOCHEN = ["wochen", "Wochenplan"];

export const RESSOURCEN = Object.freeze([
  { id: "fuhrpark", viertel: V, name: "Fuhrpark", haus: "prof.fuhrpark", orte: ["bed.fahrzeug"], ansicht: "fzliste", rechte: ["fzliste"], personen: true,
    tut: "Vergleicht die Schichten der nächsten 8 Wochen mit TÜV, Führerschein und Schäden und schlägt freie Fahrzeuge vor.",
    quellen: [WOCHEN, ["fuhrpark", "Fahrzeuge"], ["stammdaten", "Mitarbeiter"]],
    rechne: async ({ wochen, fuhrpark, stammdaten }, { heute }) => {
      const [{ fuhrparkLage, fuhrparkBefund }, { flotteTuev1215 }] = await Promise.all([import("../../../../zwillingRegler/verhalten/fuhrparkZwilling.js"), import("../../../../../lib/hotfixChiffresRessourcen1215.js")]);
      return fuhrparkBefund({ lage: fuhrparkLage({ data: { weeks: wochen }, mitarbeiter: stammdaten.mitarbeiter, fp: fuhrpark, heute }), view: "fzliste", flotte: flotteTuev1215(fuhrpark.fahrzeuge, heute) });
    } },
  { id: "fahrgemeinschaft", viertel: V, name: "Fahrgemeinschaft", haus: "prof.fahrgemeinschaft", orte: ["bed.fahrt"], ansicht: "fahrgemeinschaft", rechte: ["fahrgemeinschaft"], personen: true,
    tut: "Rechnet die Gruppen bei jeder Planänderung neu und sucht die wenigsten Kilometer.",
    quellen: [WOCHEN, ["fahrgemeinschaften", "Gruppen"], ["fgVorschlaege", "Vorschläge"]],
    rechne: async ({ wochen, fahrgemeinschaften, fgVorschlaege }, { heute }) => (await import("../../../../zwillingRegler/verhalten/fahrgemeinschaftZwilling.js")).fahrgemeinschaftBefund({ weeks: wochen, fahrgemeinschaften, vorschlaege: fgVorschlaege, heute }) },
  { id: "material", viertel: V, name: "Material", haus: "prof.material", orte: ["bed.material"], ansicht: "material", rechte: ["material"],
    tut: "Leitet den Bedarf aus dem Plan ab, sieht den Mindestbestand voraus und holt Rückgaben am Baustellenende.",
    quellen: [WOCHEN, ["material", "Lager"]],
    rechne: async ({ wochen, material: mat }, { heute, jetzt }) => {
      if (!Array.isArray(mat.inventar)) return null;
      const [{ materialBefund }, { lagerInventar, materialVerlauf, offeneRueckgaben }, { planSchichten }] = await Promise.all([import("../../../../zwillingRegler/verhalten/materialZwilling.js"), import("../../../../material/logic.js"), import("../../../../zwillingRegler/verhalten/UnterkunftZwilling.jsx")]);
      const bewegungen = mat.bewegungen || [], zurueck = mat.rueckgaben || [];
      return materialBefund({ bewegungen, schichten: planSchichten(wochen), heute,
        inventar: lagerInventar(mat.inventar, materialVerlauf(wochen, { inventar: mat.inventar, bewegungen, rueckgaben: zurueck }), { bewegungen, verbrauch: mat.verbrauch || null }),
        rueckgaben: offeneRueckgaben(mat.inventar, bewegungen, wochen, new Date(jetzt), zurueck) });
    } },
  { id: "unterkunft", viertel: V, name: "Unterkunft", haus: "prof.unterkunft", orte: ["bed.unterkunft"], ansicht: "unterkunft", rechte: ["unterkunft"], personen: true,
    tut: "Lässt Buchungen dem Plan folgen und meldet jedes bezahlte leere Bett.",
    quellen: [WOCHEN, ["unterkuenfte", "Unterkünfte"]],
    rechne: async ({ wochen, unterkuenfte }, { heute }) => {
      const [{ unterkunftBefund }, { planSchichten }] = await Promise.all([import("../../../../zwillingRegler/verhalten/unterkunftZwilling.js"), import("../../../../zwillingRegler/verhalten/UnterkunftZwilling.jsx")]);
      const b = unterkunftBefund({ unterkuenfte, schichten: planSchichten(wochen), heute });
      return { ...b, zeilen: (b.zeilen || []).map((z) => ({ ...z, klein: String(z.klein || "").replace("Nachte", "Nächte") })) };   // le mot de l'écran (« 4 Nachte ») dit juste
    } },
]);

export const MODULE_K3 = Object.freeze([...RESSOURCEN]);
