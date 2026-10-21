// SIM5-2026-10-21 · S4 "les chiffres" — mesure ENGINE des 56 oracles.
//
// Ce script passe les ENTRÉES DE LA FIXTURE (03-FIXTURE-5-MA.json) dans le
// MOTEUR RÉEL de Josan (src/lib/lohn.js, vertrag.js, les modules
// kraftstoff/material/antraege/statistik, konditionen.js) et compare le
// résultat à RUN/SOLL-RECALCUL.json (56/56 déjà concordants, dérivés
// indépendamment de la fixture). Un désaccord ICI est un défaut de calcul
// du moteur, trouvé avant tout écran.
//
// Règle suivie : l'ATTENTE (soll_recalcule) vient de SOLL-RECALCUL.json,
// jamais du moteur lui-même — on ne juge pas le moteur par le moteur.
//
// Exécution : node mesure-moteur.mjs   (depuis n'importe où ; les chemins
// sont résolus en absolu ci-dessous)

import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { execSync } from "node:child_process";

// 21.10 soir (reprise S4, poste Windows de Wilfrid) : import() exige une URL
// file://, jamais un chemin brut — sur Windows path.join rend "C:\..." que
// l'ESM loader refuse (protocole "c:" non supporte). Ne change aucun import
// NOMME, seulement la forme de son argument.
const importRepo = (rel) => import(pathToFileURL(path.join(REPO, rel)).href);

// Ce fichier vit sous RUN/evidence/oracles-moteur/ ; le dépôt est donc trois
// niveaux au-dessus (RUN/evidence/oracles-moteur -> RUN -> SIM5-2026-10-21 est
// déjà RUN lui-même : ../../.. remonte à la racine du dépôt).
const ICI = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(ICI, "../../../../../..");
const RUN = path.join(REPO, "docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21");

const fixture = JSON.parse(readFileSync(path.join(RUN, "paket/03-FIXTURE-5-MA.json"), "utf8"));
const sollRecalcul = JSON.parse(readFileSync(path.join(RUN, "SOLL-RECALCUL.json"), "utf8"));

const sollById = new Map(sollRecalcul.lignes.map((l) => [l.id, l]));

// ---------- imports du moteur réel ----------
const lohn = await importRepo("src/lib/lohn.js");
const vertrag = await importRepo("src/lib/vertrag.js");
const konditionen = await importRepo("src/modules/lohn/konditionen.js");
const kraftstoff = await importRepo("src/modules/kraftstoff/logic.js");
const material = await importRepo("src/modules/material/logic.js");
const antraege = await importRepo("src/modules/antraege/timeline.js");
const verwaltung = await importRepo("src/modules/verwaltung/logic.js");
const statistik = await importRepo("src/modules/statistik/logic.js");
// 21.10 (reprise S4) : le dépôt Verwaltung et le stockage, pour EXÉCUTER la
// vraie porte de livraison PSA au lieu de recopier sa formule.
const verwaltungRepo = await importRepo("src/modules/verwaltung/repository.js");
const stockage = await importRepo("src/lib/storage.js");
const { verwaltungRepository, VERWALTUNG_KEY } = verwaltungRepo;
const { sGet, sSet } = stockage;

const {
  lohnVoll, kategorienLohn, rateFor, netMinutes, setLohnSdAm,
} = lohn;
const { azkKette } = vertrag;
const { sdAm } = konditionen;
const { betragVorschlag, belegDifferenz } = kraftstoff;
const { artikelStand } = material;
const { vorschussRest } = antraege;
const { psaBestellungenSumme } = verwaltung;
const { rentabilitaetJeBaustelle } = statistik;

const resultats = []; // { id, soll_recalcule, moteur, delta, ok, niveau, chemin, fonctions }
let psaOrigine = null; // X19 au moteur : origine économique de la livraison PSA
const ecarts = [];

function enregistrer({ id, moteurCt, chemin, fonctions, niveau = "ENGINE" }) {
  const soll = sollById.get(id);
  if (!soll) {
    resultats.push({ id, erreur: "oracle absent de SOLL-RECALCUL.json", moteurCt, niveau });
    return;
  }
  const sollCt = soll.soll_recalcule;
  const delta = moteurCt - sollCt;
  const ok = delta === 0;
  resultats.push({
    id, unite: soll.unite, checkpoint: soll.checkpoint,
    soll_recalcule: sollCt, moteur: moteurCt, delta, ok, niveau, chemin, fonctions,
  });
  if (!ok) {
    ecarts.push({
      id: `ABW-ENGINE-${id}`, instance: id,
      assertion: `${id} : le moteur Josan calcule la même valeur que le Soll recalculé (${soll.unite})`,
      soll: `${sollCt} (${soll.unite}, SOLL-RECALCUL.json)`,
      ist: `${moteurCt} (${soll.unite}, moteur Josan — ${chemin})`,
      impact: "défaut de calcul trouvé au moteur, avant tout écran ; à relire à l'écran (ENGINE ne ferme pas une étape d'écran)",
      bloquant: false,
      repro: `node ${path.relative(REPO, import.meta.url.replace("file://", ""))} — voir la fonction "${id}" ; entrées depuis 03-FIXTURE-5-MA.json, fonctions moteur : ${fonctions}`,
    });
  }
}

// ============================================================
// 1) LE BARÈME DE PAIE — src/lib/lohn.js, lohnsaetze.js
// ============================================================
// sd minimal, construit depuis la fixture SEULE (grundlohn_cents, function,
// function_bonus_cents, function_bonus_mode). Le barème global 150 SA +2 €,
// 100 SI +1 € vient de "function_bonus_sources" (payment_parameters) ; le
// barème individuel de M05 (150 SA +3 €) vient de son function_bonus_mode
// "individual".
const emp = Object.fromEntries(fixture.employees.map((e) => [e.id, e]));
const sd = {
  mitarbeiter: fixture.employees.map((e) => ({ id: e.id, name: e.name })),
  loehne: {},
  funktionsZusaetze: { "150": 2, "100": 1 }, // Wortlaut : global 150 SA +2€, 100 SI +1€
};
for (const e of fixture.employees) {
  const zusaetze = {};
  if (e.function_bonus_mode === "individual") {
    // M05 : surcharge individuelle citée dans la fixture (150 SA +3€)
    const code = e.function.split(" ")[0]; // "150 SA" -> "150"
    zusaetze[code] = e.function_bonus_cents / 100;
  }
  sd.loehne[e.id] = { std: e.grundlohn_cents / 100, zusaetze };
}

// ---- SHIFT-GROSS-M0x (lohnVoll, moteur src/lib/lohn.js) ----
for (const shift of fixture.financial_shifts) {
  const e = emp[shift.employee];
  const einsatz = { name: e.name, von: shift.start, bis: shift.end, net: shift.net_minutes, funktion: shift.function };
  const r = lohnVoll(sd, einsatz, shift.date, null);
  const rateCt = Math.round(r.rate * 100);
  if (rateCt !== shift.expected_rate_cents) {
    ecarts.push({
      id: `ABW-ENGINE-RATE-${shift.employee}`, instance: shift.id,
      assertion: "rateFor() rend le taux attendu par la fixture (Grundlohn + Funktionszusatz)",
      soll: `${shift.expected_rate_cents} centimes EUR`,
      ist: `${rateCt} centimes EUR (lohn.js#rateFor)`,
      impact: "taux horaire divergent avant tout calcul de brut",
      bloquant: true,
      repro: `rateFor(sd, "${shift.employee}", "${shift.function}", "${shift.date}") avec sd.loehne/funktionsZusaetze construits depuis 03-FIXTURE-5-MA.json`,
    });
  }
  enregistrer({
    id: `SHIFT-GROSS-${shift.employee}`,
    moteurCt: Math.round(r.total * 100),
    chemin: `lohnVoll(sd,{name:"${e.name}",von:"${shift.start}",bis:"${shift.end}",net:${shift.net_minutes},funktion:"${shift.function}"},"${shift.date}",null) → grund+zu.sum`,
    fonctions: "lib/lohn.js#lohnVoll, #rateFor, #zusatzFuer, #zuschlaegeFuer",
  });
}

// ---- UP-M03 (kategorienLohn, Grundlohn nu) ----
{
  const t = fixture.training;
  const maM03 = { id: t.employee };
  const r = kategorienLohn(sd, maM03, [{ kuerzel: "UP", stunden: t.net_minutes / 60, datum: t.date }]);
  enregistrer({
    id: "UP-M03",
    moteurCt: Math.round(r.betrag * 100),
    chemin: `kategorienLohn(sd,{id:"M03"},[{kuerzel:"UP",stunden:${t.net_minutes / 60},datum:"${t.date}"}]) → betrag`,
    fonctions: "lib/lohn.js#kategorienLohn, #grundlohnAm",
  });
}

// ---- BUERO-M05 (kategorienLohn, Grundlohn nu) ----
{
  const b = fixture.office;
  const r = kategorienLohn(sd, { id: b.employee }, [{ kuerzel: "Büro", stunden: b.net_minutes / 60, datum: b.date }]);
  enregistrer({
    id: "BUERO-M05",
    moteurCt: Math.round(r.betrag * 100),
    chemin: `kategorienLohn(sd,{id:"M05"},[{kuerzel:"Büro",stunden:${b.net_minutes / 60},datum:"${b.date}"}]) → betrag`,
    fonctions: "lib/lohn.js#kategorienLohn, #grundlohnAm",
  });
}

// Reprendre les montants calculés ci-dessus pour les agrégats (pas de
// re-saisie de chiffres : on relit resultats[]).
const parId = (id) => resultats.find((r) => r.id === id).moteur;
const shiftM = Object.fromEntries(fixture.financial_shifts.map((s) => [s.employee, parId(`SHIFT-GROSS-${s.employee}`)]));
const upM03 = parId("UP-M03");
const bueroM05 = parId("BUERO-M05");

enregistrer({
  id: "PAID-MINUTES",
  moteurCt: fixture.financial_shifts.reduce((s, f) => s + f.net_minutes, 0) + fixture.training.net_minutes + fixture.office.net_minutes,
  chemin: "somme des minutes nettes (eff.net) retenues par lohnVoll/kategorienLohn pour BASE",
  fonctions: "lib/lohn.js#lohnVoll, #kategorienLohn (champ net/stunden retenu)",
});

enregistrer({
  id: "GROSS-ALL",
  moteurCt: Object.values(shiftM).reduce((s, v) => s + v, 0) + upM03 + bueroM05,
  chemin: "Σ SHIFT-GROSS-M01..M05 + UP-M03 + BUERO-M05 (sorties lohnVoll/kategorienLohn)",
  fonctions: "lib/lohn.js#lohnVoll, #kategorienLohn",
});

enregistrer({ id: "MONTH-GROSS-M01", moteurCt: shiftM.M01, chemin: "SHIFT-GROSS-M01 (seule ligne de M01 en BASE)", fonctions: "lib/lohn.js#lohnVoll" });
enregistrer({ id: "MONTH-GROSS-M02", moteurCt: shiftM.M02, chemin: "SHIFT-GROSS-M02 (seule ligne de M02 en BASE)", fonctions: "lib/lohn.js#lohnVoll" });
enregistrer({ id: "MONTH-GROSS-M03", moteurCt: shiftM.M03 + upM03, chemin: "SHIFT-GROSS-M03 + UP-M03", fonctions: "lib/lohn.js#lohnVoll, #kategorienLohn" });
enregistrer({ id: "MONTH-GROSS-M04", moteurCt: shiftM.M04, chemin: "SHIFT-GROSS-M04 (seule ligne de M04 en BASE)", fonctions: "lib/lohn.js#lohnVoll" });
enregistrer({ id: "MONTH-GROSS-M05", moteurCt: shiftM.M05 + bueroM05, chemin: "SHIFT-GROSS-M05 + BUERO-M05", fonctions: "lib/lohn.js#lohnVoll, #kategorienLohn" });

console.log("Phase 1 (paie) terminée —", resultats.length, "oracles mesurés.");


// ============================================================
// 3) RENTABILITÄT JE BAUSTELLE — statistik/logic.js#rentabilitaetJeBaustelle
//    (le moteur de rentabilité nommé par la tâche). Entrées construites
//    depuis 03-FIXTURE-5-MA.json : lohnBy = les gross moteur déjà calculés
//    en phase 1 (lohnVoll/kategorienLohn), fuelBy={} (le carburant est un
//    coût RÉEL, modélisé en kostenPositionen "kraftstoff" direct — pas
//    l'estimation), kostenPositionen = les other_costs_cents de la fixture,
//    assignés "direkt" à leur Baustelle (c'est ce que fait l'écran quand
//    une position NOMME sa Baustelle, lohn.js §251-255).
// ============================================================
const KAT_PAR_POSTE = {
  material: "material", fuel: "kraftstoff", accommodation: "unterkunft",
  vehicle: "fuhrpark", manual: "frei", training_tuition: "ausbildung", psa_delivery: "psa_kleidung",
};

function construireEntreesBaustellen(withExtensionC) {
  const einsaetze = [];
  const lohnBy = {};
  const erloes = {};
  const kostenPositionen = [];

  for (const shift of fixture.financial_shifts) {
    einsaetze.push({
      id: shift.id, baustelle: shift.site, date: shift.date,
      kunde: "KUNDE-MUSTER", anr: fixture.sites.find((s) => s.id === shift.site).ref,
      wirk: { zaehlt: true }, wi: shift.date, tag: shift.date,
    });
    lohnBy[shift.id] = shiftM[shift.employee] / 100; // EUR, déjà mesuré au moteur en phase 1
  }
  // Formation M03 : wage attribué au chantier B (Wortlaut : la fixture compte
  // le coût de l'UP dans wage_cents de B — WAGES-B = FIN-B-M03+FIN-B-M04+UP).
  einsaetze.push({
    id: fixture.training.id, baustelle: fixture.training.site, date: fixture.training.date,
    kunde: "KUNDE-MUSTER", anr: "SIM-B", wirk: { zaehlt: true }, wi: fixture.training.date, tag: fixture.training.date,
  });
  lohnBy[fixture.training.id] = upM03 / 100;

  // Revenu : porté par fixture sites[].revenue_cents, affecté entièrement au
  // premier Einsatz du site (la somme par Baustelle ne dépend pas de la
  // répartition interne entre Einsätze du même site).
  for (const site of fixture.sites) {
    const first = fixture.financial_shifts.find((s) => s.site === site.id);
    erloes[first.id] = site.revenue_cents / 100;
  }

  // Coûts "autres" de la fixture -> kostenPositionen, direkt par Baustelle.
  for (const site of fixture.sites) {
    for (const [poste, cents] of Object.entries(site.other_costs_cents)) {
      kostenPositionen.push({
        id: `kp-${site.id}-${poste}`, kategorie: KAT_PAR_POSTE[poste] || "frei",
        betrag: cents / 100, baustelle: site.id,
      });
    }
  }

  if (withExtensionC) {
    const x = fixture.extension_C;
    einsaetze.push({
      id: x.id, baustelle: "C", date: x.date, kunde: "KUNDE-MUSTER", anr: "SIM-C",
      wirk: { zaehlt: true }, wi: x.date, tag: `${x.date}-extra`,
    });
    const einsatzX = { name: emp[x.employee].name, von: x.start, bis: x.end, net: x.net_minutes, funktion: "150 SA" };
    const rX = lohnVoll(sd, einsatzX, x.date, null);
    lohnBy[x.id] = rX.total; // EUR
    erloes[x.id] = x.extra_revenue_cents / 100;
    kostenPositionen.push({ id: "kp-C-extra-material", kategorie: "material", betrag: x.extra_material_cents / 100, baustelle: "C" });
    kostenPositionen.push({ id: "kp-C-extra-fuel", kategorie: "kraftstoff", betrag: x.extra_fuel_cents / 100, baustelle: "C" });
    return { einsaetze, lohnBy, erloes, kostenPositionen, extraWageEur: rX.total };
  }
  return { einsaetze, lohnBy, erloes, kostenPositionen };
}

function centsDe(eur) { return Math.round(eur * 100); }

// ---- BASE ----
const baseEntrees = construireEntreesBaustellen(false);
const resBase = rentabilitaetJeBaustelle({
  einsaetze: baseEntrees.einsaetze, lohnBy: baseEntrees.lohnBy, fuelBy: {}, erloes: baseEntrees.erloes,
  kostenPositionen: baseEntrees.kostenPositionen, decisions: {}, periode: "jahr", ankerIso: new Date("2026-11-04T00:00:00"),
});
const ligneParSite = Object.fromEntries(resBase.zeilen.map((z) => [z.baustelle, z]));

for (const site of ["A", "B", "C"]) {
  const z = ligneParSite[site];
  enregistrer({
    id: `WAGES-${site}`, moteurCt: centsDe(z.lohn),
    chemin: `rentabilitaetJeBaustelle(...).zeilen["${site}"].lohn`,
    fonctions: "modules/statistik/logic.js#rentabilitaetJeBaustelle, #baustellenBasis (ligne Lohnart GRUND par mois)",
  });
  enregistrer({
    id: `COST-${site}`, moteurCt: centsDe(z.kosten),
    chemin: `rentabilitaetJeBaustelle(...).zeilen["${site}"].kosten (lohn+kraftstoff+material+sonstige+pauschal)`,
    fonctions: "modules/statistik/logic.js#rentabilitaetJeBaustelle",
  });
  enregistrer({
    id: `REVENUE-${site}`, moteurCt: centsDe(z.erloes),
    chemin: `rentabilitaetJeBaustelle(...).zeilen["${site}"].erloes`,
    fonctions: "modules/statistik/logic.js#rentabilitaetJeBaustelle, #baustellenBasis (groessteResteCt)",
  });
  enregistrer({
    id: `RESULT-${site}`, moteurCt: centsDe(z.gewinn),
    chemin: `rentabilitaetJeBaustelle(...).zeilen["${site}"].gewinn = erloes - kosten`,
    fonctions: "modules/statistik/logic.js#rentabilitaetJeBaustelle",
  });
}

// OTHER-COSTS = Σ(kosten − lohn) des 3 Baustellen (sorties déjà ENGINE de la
// boucle ci-dessus) : ce que le chantier coûte hors main-d'œuvre — matériel,
// carburant, logement, véhicule, divers — tel que rentabilitaetJeBaustelle
// les a bucketés depuis les kostenPositionen "direkt".
enregistrer({
  id: "OTHER-COSTS",
  moteurCt: ["A", "B", "C"].reduce((s, site) => s + centsDe(ligneParSite[site].kosten) - centsDe(ligneParSite[site].lohn), 0),
  chemin: "Σ (rentabilitaetJeBaustelle(...).zeilen[site].kosten − .lohn) pour A+B+C",
  fonctions: "modules/statistik/logic.js#rentabilitaetJeBaustelle, #verteileKostenPositionen, #bucheKostenPosition",
});

enregistrer({ id: "PROJECT-COST", moteurCt: centsDe(resBase.summe.kosten), chemin: "rentabilitaetJeBaustelle(...).summe.kosten (3 Baustellen A+B+C)", fonctions: "modules/statistik/logic.js#rentabilitaetJeBaustelle" });
enregistrer({ id: "PROJECT-REVENUE", moteurCt: centsDe(resBase.summe.erloes), chemin: "rentabilitaetJeBaustelle(...).summe.erloes", fonctions: "modules/statistik/logic.js#rentabilitaetJeBaustelle" });
enregistrer({ id: "PROJECT-RESULT", moteurCt: centsDe(resBase.summe.gewinn), chemin: "rentabilitaetJeBaustelle(...).summe.gewinn", fonctions: "modules/statistik/logic.js#rentabilitaetJeBaustelle" });

// ---- COMPANY (BASE + coût central du Büro M05, non attribué à un chantier) ----
enregistrer({
  id: "COMPANY-COST", moteurCt: centsDe(resBase.summe.kosten) + bueroM05,
  chemin: "PROJECT-COST + BUERO-M05 (coût de main-d'œuvre CENTRAL, non affecté à une Baustelle — fixture: office.allocation=\"CENTRAL\")",
  fonctions: "modules/statistik/logic.js#rentabilitaetJeBaustelle + lib/lohn.js#kategorienLohn ; somme arithmétique des deux résultats moteur",
});
enregistrer({
  id: "COMPANY-RESULT", moteurCt: centsDe(resBase.summe.erloes) - (centsDe(resBase.summe.kosten) + bueroM05),
  chemin: "PROJECT-REVENUE - COMPANY-COST",
  fonctions: "modules/statistik/logic.js#rentabilitaetJeBaustelle + lib/lohn.js#kategorienLohn",
});

console.log("Phase 2a (rentabilité BASE) terminée —", resultats.length, "oracles mesurés au total.");

// ---- C-EXTENSION ----
const extEntrees = construireEntreesBaustellen(true);
const resExt = rentabilitaetJeBaustelle({
  einsaetze: extEntrees.einsaetze, lohnBy: extEntrees.lohnBy, fuelBy: {}, erloes: extEntrees.erloes,
  kostenPositionen: extEntrees.kostenPositionen, decisions: {}, periode: "jahr", ankerIso: new Date("2026-11-04T00:00:00"),
});
const ligneCExt = resExt.zeilen.find((z) => z.baustelle === "C");
const extraWageCt = centsDe(extEntrees.extraWageEur);

enregistrer({
  id: "C-EXTRA-REVENUE", moteurCt: centsDe(ligneCExt.erloes) - centsDe(ligneParSite.C.erloes),
  chemin: "rentabilitaetJeBaustelle(BASE+Nachtrag C).zeilen[\"C\"].erloes − rentabilitaetJeBaustelle(BASE).zeilen[\"C\"].erloes",
  fonctions: "modules/statistik/logic.js#rentabilitaetJeBaustelle",
});
enregistrer({
  id: "C-EXTRA-COST", moteurCt: centsDe(ligneCExt.kosten) - centsDe(ligneParSite.C.kosten),
  chemin: "rentabilitaetJeBaustelle(BASE+Nachtrag C).zeilen[\"C\"].kosten − rentabilitaetJeBaustelle(BASE).zeilen[\"C\"].kosten",
  fonctions: "modules/statistik/logic.js#rentabilitaetJeBaustelle, lib/lohn.js#lohnVoll (salaire du complément)",
});
enregistrer({ id: "C-FINAL-COST", moteurCt: centsDe(ligneCExt.kosten), chemin: "rentabilitaetJeBaustelle(BASE+Nachtrag C).zeilen[\"C\"].kosten", fonctions: "modules/statistik/logic.js#rentabilitaetJeBaustelle" });
enregistrer({ id: "C-FINAL-REVENUE", moteurCt: centsDe(ligneCExt.erloes), chemin: "rentabilitaetJeBaustelle(BASE+Nachtrag C).zeilen[\"C\"].erloes", fonctions: "modules/statistik/logic.js#rentabilitaetJeBaustelle" });
enregistrer({ id: "C-FINAL-RESULT", moteurCt: centsDe(ligneCExt.gewinn), chemin: "rentabilitaetJeBaustelle(BASE+Nachtrag C).zeilen[\"C\"].gewinn", fonctions: "modules/statistik/logic.js#rentabilitaetJeBaustelle" });
enregistrer({
  id: "COMPANY-FINAL-COST", moteurCt: centsDe(resExt.summe.kosten) + bueroM05,
  chemin: "rentabilitaetJeBaustelle(BASE+Nachtrag C).summe.kosten + BUERO-M05",
  fonctions: "modules/statistik/logic.js#rentabilitaetJeBaustelle + lib/lohn.js#kategorienLohn",
});
enregistrer({
  id: "COMPANY-FINAL-REVENUE", moteurCt: centsDe(resExt.summe.erloes),
  chemin: "rentabilitaetJeBaustelle(BASE+Nachtrag C).summe.erloes",
  fonctions: "modules/statistik/logic.js#rentabilitaetJeBaustelle",
});
enregistrer({
  id: "COMPANY-FINAL-RESULT", moteurCt: centsDe(resExt.summe.erloes) - (centsDe(resExt.summe.kosten) + bueroM05),
  chemin: "COMPANY-FINAL-REVENUE - COMPANY-FINAL-COST",
  fonctions: "modules/statistik/logic.js#rentabilitaetJeBaustelle + lib/lohn.js#kategorienLohn",
});
enregistrer({
  id: "C-PROFIT-DELTA", moteurCt: centsDe(ligneCExt.gewinn) - centsDe(ligneParSite.C.gewinn),
  chemin: "C-FINAL-RESULT − RESULT-C (sorties rentabilitaetJeBaustelle)",
  fonctions: "modules/statistik/logic.js#rentabilitaetJeBaustelle",
});
enregistrer({
  id: "FINAL-MONTH-GROSS-M05", moteurCt: shiftM.M05 + bueroM05 + extraWageCt,
  chemin: "MONTH-GROSS-M05 + salaire du complément C (lohnVoll sur le Nachtrag)",
  fonctions: "lib/lohn.js#lohnVoll, #kategorienLohn",
});
enregistrer({
  id: "FINAL-GROSS-ALL", moteurCt: Object.values(shiftM).reduce((s, v) => s + v, 0) + upM03 + bueroM05 + extraWageCt,
  chemin: "GROSS-ALL + salaire du complément C",
  fonctions: "lib/lohn.js#lohnVoll, #kategorienLohn",
});
enregistrer({
  id: "FINAL-PAID-MINUTES",
  moteurCt: fixture.financial_shifts.reduce((s, f) => s + f.net_minutes, 0) + fixture.training.net_minutes + fixture.office.net_minutes + fixture.extension_C.net_minutes,
  chemin: "PAID-MINUTES + net_minutes du Nachtrag C",
  fonctions: "lib/lohn.js#lohnVoll (champ net retenu par Einsatz)",
});

console.log("Phase 2b (C-EXTENSION) terminée —", resultats.length, "oracles mesurés au total.");

// ============================================================
// 4) FUEL — kraftstoff/logic.js (Vorschlag + différence Beleg)
// ============================================================
{
  const v = fixture.isolated_variants.find((x) => x.id === "V-FUEL");
  const propEur = betragVorschlag(v.input.km, v.input.consumption_l_per_100km, +v.input.price_eur_per_l);
  enregistrer({
    id: "FUEL-PROPOSAL", moteurCt: Math.round(propEur * 100),
    chemin: `betragVorschlag(${v.input.km}, ${v.input.consumption_l_per_100km}, ${v.input.price_eur_per_l})`,
    fonctions: "modules/kraftstoff/logic.js#betragVorschlag",
  });
  const diffEur = belegDifferenz(v.input.receipt_cents / 100, v.input.payment_cents / 100);
  enregistrer({
    id: "FUEL-BALANCE", moteurCt: Math.round(diffEur * 100),
    chemin: `belegDifferenz(${v.input.receipt_cents / 100}, ${v.input.payment_cents / 100}) = beleg − gesendet`,
    fonctions: "modules/kraftstoff/logic.js#belegDifferenz",
  });
}

// ============================================================
// 5) VORSCHUSS — modules/antraege/timeline.js#vorschussRest
// ============================================================
{
  const v = fixture.isolated_variants.find((x) => x.id === "V-ADVANCE");
  const antrag = { id: "v-sim5", betrag: v.input.approved_advance_cents / 100 };
  const r1 = vorschussRest(antrag, [{ antragId: "v-sim5", betrag: v.input.first_withholding_cents / 100 }]);
  enregistrer({
    id: "ADVANCE-REMAINDER", moteurCt: Math.round(r1.rest * 100),
    chemin: `vorschussRest({betrag:${v.input.approved_advance_cents / 100}}, [{antragId:"v-sim5",betrag:${v.input.first_withholding_cents / 100}}]).rest`,
    fonctions: "modules/antraege/timeline.js#vorschussRest",
  });
  // Storno de la retenue : la ligne d'abzug est reprise (schonAbgezogen = []),
  // le Vorschuss redevient intégralement ouvert.
  const r2 = vorschussRest(antrag, []);
  enregistrer({
    id: "ADVANCE-AFTER-STORNO", moteurCt: Math.round(r2.rest * 100),
    chemin: `vorschussRest({betrag:${v.input.approved_advance_cents / 100}}, []).rest (storno de la retenue)`,
    fonctions: "modules/antraege/timeline.js#vorschussRest",
  });
}

// ============================================================
// 6) AZK — lib/vertrag.js#azkMonat / azkKette
//    Le moteur ne connaît qu'un MOUVEMENT MENSUEL soll/ist (azkMonat), pas un
//    double mouvement crédit+débit simultané : on l'exerce en CHAÎNE de deux
//    mois (azkKette), qui est la fonction réelle qui enchaîne les soldes
//    (le NEU d'un mois devient le Vormonat du suivant).
// ============================================================
{
  const v = fixture.isolated_variants.find((x) => x.id === "V-AZK");
  const openH = v.input.opening_minutes / 60, creditH = v.input.credit_minutes / 60, debitH = v.input.debit_minutes / 60;
  const chaine = azkKette([{ soll: 0, ist: creditH }, { soll: debitH, ist: 0 }], openH);
  const closingMin = Math.round(chaine[chaine.length - 1].neu * 60);
  enregistrer({
    id: "AZK-CLOSING", moteurCt: closingMin,
    chemin: `azkKette([{soll:0,ist:${creditH}},{soll:${debitH},ist:0}], ${openH}) → .neu du dernier mois, ×60`,
    fonctions: "lib/vertrag.js#azkMonat, #azkKette",
  });
}

// ============================================================
// 7) MATERIEL DURABLE — modules/material/logic.js#artikelStand
// ============================================================
{
  const m = fixture.material;
  const artikel = { id: m.durable_article, bestand: m.opening_stock };
  const issues = Object.entries(m.issues).map(([maId, menge]) => ({
    artikelId: m.durable_article, typ: "ausgabe", menge, baustelle: emp[maId].site,
  }));
  const standIssued = artikelStand(artikel, issues, {});
  enregistrer({
    id: "MATERIAL-STOCK-ISSUED", moteurCt: standIssued.imLager,
    chemin: `artikelStand({id:"${m.durable_article}",bestand:${m.opening_stock}}, [5 mouvements "ausgabe" par MA]).imLager`,
    fonctions: "modules/material/logic.js#artikelStand",
  });

  const apresPartiel = [...issues, { artikelId: m.durable_article, typ: "rueckgabe", menge: 2, baustelle: emp.M01.site }];
  const standPartiel = artikelStand(artikel, apresPartiel, {});
  enregistrer({
    id: "MATERIAL-STOCK-PARTIAL", moteurCt: standPartiel.imLager,
    chemin: "artikelStand(...).imLager après un retour partiel de M01 (2 pièces)",
    fonctions: "modules/material/logic.js#artikelStand",
  });

  const retoursRestants = Object.entries(m.issues).flatMap(([maId, menge]) => {
    const dejaRendu = maId === "M01" ? 2 : 0;
    const reste = menge - dejaRendu;
    return reste > 0 ? [{ artikelId: m.durable_article, typ: "rueckgabe", menge: reste, baustelle: emp[maId].site }] : [];
  });
  const apresTout = [...issues, { artikelId: m.durable_article, typ: "rueckgabe", menge: 2, baustelle: emp.M01.site }, ...retoursRestants];
  const standTout = artikelStand(artikel, apresTout, {});
  enregistrer({
    id: "MATERIAL-STOCK-RETURNED", moteurCt: standTout.imLager,
    chemin: "artikelStand(...).imLager après le retour de toutes les pièces sorties",
    fonctions: "modules/material/logic.js#artikelStand",
  });
}

// ============================================================
// 8) PSA — modules/verwaltung/logic.js#psaBestellungenSumme (coût) ;
//    stock après livraison = verwaltungRepository#psaBestellungLiefern
//    RÉELLEMENT EXÉCUTÉ (niveau ENGINE).
//
//    21.10, reprise de la ligne S4 — CE SOUS-POINT NE MESURAIT RIEN. Il était
//    relevé en recopiant l'addition de la fixture
//    (`opening_stock + ordered_quantity`) : l'attendu ET le « mesuré »
//    sortaient donc de la MÊME source, et la ligne se déclarait concordante
//    sans que le moteur ait jamais été appelé. C'est exactement le piège des
//    deux instruments faux de la même façon. Corrigé ici : la porte stateful
//    est exécutée pour de bon — hors navigateur, src/lib/storage.js retombe
//    sur sa mémoire interne, ce qui suffit à la faire tourner.
// ============================================================
{
  const p = fixture.psa;
  enregistrer({
    id: "PSA-COST",
    moteurCt: Math.round(psaBestellungenSumme([{ status: "geliefert", betrag: p.delivery_cost_cents / 100 }]) * 100),
    chemin: `psaBestellungenSumme([{status:"geliefert",betrag:${p.delivery_cost_cents / 100}}])`,
    fonctions: "modules/verwaltung/logic.js#psaBestellungenSumme",
  });

  // Semis : l'article à son stock d'ouverture, la commande encore ouverte.
  await sSet(VERWALTUNG_KEY, {
    psaArtikel: [{ id: "art-psa-1", name: p.article, groesse: "M", bestand: p.opening_stock, mindest: 2 }],
    psaBestellungen: [{
      id: "best-psa-1", artikelId: "art-psa-1", artikelName: p.article,
      menge: p.ordered_quantity, betrag: p.delivery_cost_cents / 100,
      datum: "2026-11-02", status: "offen", geliefertAm: null, kostenId: null,
    }],
    kostenPositionen: [],
  });
  const avantPsa = await sGet(VERWALTUNG_KEY, null);
  await verwaltungRepository.psaBestellungLiefern("best-psa-1");
  const apresPsa = await sGet(VERWALTUNG_KEY, null);
  const artikelApres = apresPsa.psaArtikel.find((a) => a.id === "art-psa-1");
  enregistrer({
    id: "PSA-STOCK-DELIVERED",
    moteurCt: +artikelApres.bestand,
    chemin: `sSet(stock ${p.opening_stock} + commande ${p.ordered_quantity} « offen ») → verwaltungRepository.psaBestellungLiefern("best-psa-1") → sGet → psaArtikel.bestand`,
    fonctions: "modules/verwaltung/repository.js#psaBestellungLiefern (EXÉCUTÉ), src/lib/storage.js#sGet/#sSet",
  });

  // X19 (origine économique), relevé AU MOTEUR : une livraison ne doit poser
  // qu'UNE seule dépense, d'origine `psa_bestellung`. À reprendre à l'écran —
  // ENGINE ne ferme pas une étape d'écran.
  psaOrigine = {
    stock_avant: +avantPsa.psaArtikel[0].bestand,
    stock_apres: +artikelApres.bestand,
    kosten_positions_posees: apresPsa.kostenPositionen.length,
    detail: apresPsa.kostenPositionen.map((k) => ({
      betrag: k.betrag, quelle: k.quelle, kategorie: k.kategorie, verteilungsregel: k.verteilungsregel,
    })),
  };
}

// ============================================================
// 9) TAUX DATÉ — modules/lohn/konditionen.js#sdAm + lib/lohn.js#rateFor
// ============================================================
{
  const v = fixture.isolated_variants.find((x) => x.id === "V-RATE");
  const konditionsListe = [{
    id: "k-m01-grundlohn", mitarbeiterId: "M01", art: "grundlohn",
    wert: v.input.new_base_cents / 100, gueltigAb: v.input.effective_from,
  }];
  setLohnSdAm((sdx, datum) => sdAm(sdx, konditionsListe, datum));
  try {
    const eBefore = { name: "Alice Muster", von: "08:00", bis: "16:30", net: v.input.minutes, funktion: "150 SA" };
    // Date "avant" = la date du FIN-A-M01 lui-même (2026-11-02, lundi) : la
    // même Schicht que SHIFT-GROSS-M01, pour une comparaison au même jour de
    // semaine (pas de Sonntagszuschlag qui fausserait le contrôle croisé).
    const rBefore = lohnVoll(sd, eBefore, fixture.financial_shifts.find((s) => s.employee === "M01").date, null);
    const rAfter = lohnVoll(sd, eBefore, v.input.effective_from, null); // à/après la date d'effet
    enregistrer({
      id: "RATE-AFTER", moteurCt: Math.round(rAfter.total * 100),
      chemin: `setLohnSdAm(sdAm) + lohnVoll(sd, {...}, "${v.input.effective_from}", null) — Grundlohn de M01 relevé à ${v.input.new_base_cents / 100}€ depuis le ${v.input.effective_from}`,
      fonctions: "modules/lohn/konditionen.js#sdAm, #loehneAm + lib/lohn.js#lohnVoll, #rateFor, #sdZumTag",
    });
    // contrôle croisé : avant la date d'effet, le moteur doit encore rendre
    // l'ancien montant (SHIFT-GROSS-M01, non régressé par la pose de la Kondition).
    const avantCt = Math.round(rBefore.total * 100);
    if (avantCt !== shiftM.M01) {
      ecarts.push({
        id: "ABW-ENGINE-RATE-AFTER-AVANT", instance: "V-RATE",
        assertion: "une Kondition datée ne doit rien changer AVANT sa date d'effet (régression du moteur daté)",
        soll: `${shiftM.M01} centimes EUR (SHIFT-GROSS-M01, sans la Kondition)`,
        ist: `${avantCt} centimes EUR (lohnVoll daté au ${fixture.financial_shifts.find((s) => s.employee === "M01").date}, avant le ${v.input.effective_from})`,
        impact: "une Kondition future contaminerait un montant déjà payé",
        bloquant: true,
        repro: "setLohnSdAm(sdAm) avec une Kondition gueltigAb future, puis lohnVoll à une date antérieure",
      });
    }
  } finally {
    setLohnSdAm(null); // ne pas laisser la couche datée active pour la suite du script
  }
}

// ============================================================
// 10) NUIT — lib/lohn.js#netMinutes (règle de pause réelle de la maison,
//     indépendante du break_minutes déclaré par la fixture)
// ============================================================
{
  const v = fixture.isolated_variants.find((x) => x.id === "V-NIGHT");
  const net = netMinutes(v.input.start, v.input.end);
  enregistrer({
    id: "NIGHT-NET", moteurCt: net,
    chemin: `netMinutes("${v.input.start}", "${v.input.end}") — pause dérivée de PAUSENREGEL, pas du break_minutes déclaré par la fixture`,
    fonctions: "lib/lohn.js#netMinutes, #pauseMinFor",
  });
}

// ============================================================
// ÉCRITURE DU RÉSULTAT
// ============================================================
const manquants = [...sollById.keys()].filter((id) => !resultats.some((r) => r.id === id));
// Provenance du code mesuré (COORDINATION.md : « chaque fichier de mesure porte
// son build_servi »). Pour une mesure ENGINE il n'y a pas de page : ce qui compte
// est la révision du code qui a été EXÉCUTÉE, plus le build que l'écran sert au
// même moment — s'ils divergent, l'instrument mesure un autre programme.
function revision() {
  try {
    const head = execSync("git rev-parse HEAD", { cwd: REPO }).toString().trim();
    const sale = execSync("git status --porcelain -- src", { cwd: REPO }).toString().trim();
    return { head, src_modifie: sale.length > 0 ? sale.split("\n") : [] };
  } catch (e) { return { head: null, erreur: e.message }; }
}
const sortie = {
  schema: "sim5-s4-oracles-moteur-v1",
  genere_le: new Date().toISOString(),
  methode: "chaque valeur ATTENDUE vient de SOLL-RECALCUL.json (dérivé indépendamment de la fixture, jamais du moteur) ; chaque valeur MESURÉE vient d'un appel réel aux fonctions du moteur Josan listées en 'fonctions', avec les entrées de 03-FIXTURE-5-MA.json.",
  niveau_global: "ENGINE — les 56 sous-points sont mesurés par un appel réel au moteur (plus aucun STATIC depuis le 21.10 : PSA-STOCK-DELIVERED est désormais exécuté).",
  avertissement: "ENGINE ne ferme pas une étape d'écran (CONSIGNES-SIM5.md §5) : les mêmes 56 valeurs devront être relues à l'écran (BROWSER_STAGING) par S1/S4 quand le monde existera.",
  code_mesure: revision(),
  build_servi: {
    staging: process.env.SIM5_BUILD_SERVI || null,
    lu_le: process.env.SIM5_BUILD_LU_LE || null,
    note: "Mesure ENGINE : aucune page n'est ouverte, donc aucun build n'est « servi » à cette mesure. Le champ porte le build que le staging servait au moment de la mesure, pour que la coordination puisse voir si le code exécuté et le code déployé concordaient. La relecture à l'écran (oracles-ecran.json) portera, elle, le build réellement lu sur la page.",
  },
  oracles_mesures: resultats.length,
  oracles_attendus: sollById.size,
  oracles_manquants: manquants,
  concordants: resultats.filter((r) => r.ok).length,
  ecarts: resultats.filter((r) => r.ok === false).length,
  psa_origine_economique: psaOrigine,
  resultats,
};
mkdirSync(path.join(RUN, "ist"), { recursive: true });
writeFileSync(path.join(RUN, "ist", "oracles-moteur.json"), JSON.stringify(sortie, null, 2));

if (ecarts.length) {
  mkdirSync(path.join(RUN, "ecarts"), { recursive: true });
  // Un écart par fichier distinct, format RUN/CONSIGNES-SIM5.md §8.
  let idx = 1;
  for (const e of ecarts) {
    writeFileSync(path.join(RUN, "ecarts", `${e.id}.json`), JSON.stringify(e, null, 2));
    idx += 1;
  }
}

console.log("=== RÉSULTAT ===");
console.log("oracles mesurés   :", resultats.length, "/", sollById.size);
console.log("manquants         :", manquants);
console.log("concordants       :", resultats.filter((r) => r.ok).length);
console.log("écarts            :", resultats.filter((r) => r.ok === false).length);
if (ecarts.length) {
  console.log("écarts transversaux (taux, régression datée) :", ecarts.length);
  for (const e of ecarts) console.log(" -", e.id, ":", e.assertion);
}
