// ============================================================
//  SIM5 · LE SOLL RECALCULE DEPUIS LA FIXTURE SEULE.
//
//  Ordre de le propriétaire du 21.10.2026 : « recalcul le soll ... mais recalcul
//  bien le soll ». Ce script ne lit JAMAIS les valeurs attendues du contrat
//  pour les calculer : il part des entrees de 03-FIXTURE-5-MA.json (taux,
//  minutes, km, prix, quantites, couts d'origine), applique les regles de
//  jeu ecrites dans la fixture, puis compare son resultat aux 56 oracles du
//  contrat 02-SOLL-144-ETAPES.json. Un ecart est un defaut du REFERENTIEL,
//  a trancher (SOLL_TO_DECIDE), jamais un bug de Josan.
//
//  Usage : node soll-recalcul.mjs [--paket <dossier>] [--out <fichier.json>]
//  Code de sortie : 0 si les 56 concordent, 1 sinon.
// ============================================================
import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ici = dirname(fileURLToPath(import.meta.url));
const arg = (k, d) => { const i = process.argv.indexOf(k); return i < 0 ? d : process.argv[i + 1]; };
const paket = arg("--paket", join(ici, "..", "paket"));
const out = arg("--out", join(ici, "..", "SOLL-RECALCUL.json"));
const lire = (n) => JSON.parse(readFileSync(join(paket, n), "utf8").replace(/^﻿/, ""));
const fx = lire("03-FIXTURE-5-MA.json");
const contrat = lire("02-SOLL-144-ETAPES.json");

const minutes = (debut, fin) => {
  const [h1, m1] = debut.split(":").map(Number), [h2, m2] = fin.split(":").map(Number);
  let d = (h2 * 60 + m2) - (h1 * 60 + m1);
  if (d <= 0) d += 24 * 60; // nuit : la fin tombe le lendemain (hors changement d'heure)
  return d;
};
// Centimes entiers, arrondi commercial au centime seulement en fin de calcul.
const cents = (x) => Math.round(x);
const ma = Object.fromEntries(fx.employees.map((e) => [e.id, e]));

// Taux horaire de mission : Grundlohn + Funktionszusatz de la fonction jouee.
// Regle fixture : global 150 SA +200, 100 SI +100 ; M05 surcharge individuelle 150 SA +300.
const ZUSATZ_GLOBAL = { "150 SA": 200, "100 SI": 100 };
const zusatz = (e, fonction) => (e.function_bonus_mode === "individual" && fonction === e.function)
  ? e.function_bonus_cents : ZUSATZ_GLOBAL[fonction];
const taux = (e, fonction) => e.grundlohn_cents + zusatz(e, fonction);

const R = {};
// --- Paie BASE, mission par mission (net = duree - pause) ---
const missions = {};
for (const s of fx.financial_shifts) {
  const net = minutes(s.start, s.end) - s.break_minutes;
  const t = taux(ma[s.employee], s.function);
  missions[s.employee] = { net, t, brut: cents(net / 60 * t) };
  R[`SHIFT-GROSS-${s.employee}`] = missions[s.employee].brut;
}
// --- UP de M03 : Grundlohn seul, sans Zusatz ---
const up = fx.training;
const upNet = minutes(up.start, up.end);
R["UP-M03"] = cents(upNet / 60 * ma[up.employee].grundlohn_cents);
// --- Buero de M05 au Grundlohn (buero_rate_cents) ---
const bu = fx.office;
const buNet = minutes(bu.start, bu.end);
R["BUERO-M05"] = cents(buNet / 60 * ma[bu.employee].buero_rate_cents);
R["PAID-MINUTES"] = Object.values(missions).reduce((a, m) => a + m.net, 0) + upNet + buNet;
R["GROSS-ALL"] = Object.values(missions).reduce((a, m) => a + m.brut, 0) + R["UP-M03"] + R["BUERO-M05"];
for (const id of fx.employee_ids) {
  let v = missions[id].brut;
  if (id === up.employee) v += R["UP-M03"];
  if (id === bu.employee) v += R["BUERO-M05"];
  R[`MONTH-GROSS-${id}`] = v;
}
// --- Chantiers : paie affectee (missions + UP du chantier), autres couts d'origine, recette vendue ---
const site = Object.fromEntries(fx.sites.map((s) => [s.id, s]));
let autres = 0, coutProjets = 0, recetteProjets = 0;
for (const s of fx.sites) {
  const paie = fx.financial_shifts.filter((f) => f.site === s.id).reduce((a, f) => a + missions[f.employee].brut, 0)
    + (up.site === s.id ? R["UP-M03"] : 0);
  const autre = Object.values(s.other_costs_cents).reduce((a, b) => a + b, 0);
  const recette = fx.financial_shifts.filter((f) => f.site === s.id)
    .reduce((a, f) => a + cents(missions[f.employee].net / 60 * s.sales_rates_cents[f.employee]), 0);
  R[`WAGES-${s.id}`] = paie;
  R[`COST-${s.id}`] = paie + autre;
  R[`REVENUE-${s.id}`] = recette;
  R[`RESULT-${s.id}`] = recette - (paie + autre);
  autres += autre; coutProjets += paie + autre; recetteProjets += recette;
}
R["OTHER-COSTS"] = autres;
R["PROJECT-COST"] = coutProjets;
R["PROJECT-REVENUE"] = recetteProjets;
R["PROJECT-RESULT"] = recetteProjets - coutProjets;
R["COMPANY-COST"] = coutProjets + R["BUERO-M05"];          // Buero central hors chantiers
R["COMPANY-RESULT"] = recetteProjets - R["COMPANY-COST"];
// --- Extension C (Nachtrag decide et applique) ---
const x = fx.extension_C;
const xNet = minutes(x.start, x.end);
R["C-EXTRA-REVENUE"] = cents(xNet / 60 * x.sale_rate_cents);
const xLohn = cents(xNet / 60 * taux(ma[x.employee], ma[x.employee].function));
R["C-EXTRA-COST"] = xLohn + x.extra_material_cents + x.extra_fuel_cents;
R["C-FINAL-COST"] = R["COST-C"] + R["C-EXTRA-COST"];
R["C-FINAL-REVENUE"] = R["REVENUE-C"] + R["C-EXTRA-REVENUE"];
R["C-FINAL-RESULT"] = R["C-FINAL-REVENUE"] - R["C-FINAL-COST"];
R["COMPANY-FINAL-COST"] = R["COMPANY-COST"] + R["C-EXTRA-COST"];
R["COMPANY-FINAL-REVENUE"] = recetteProjets + R["C-EXTRA-REVENUE"];
R["COMPANY-FINAL-RESULT"] = R["COMPANY-FINAL-REVENUE"] - R["COMPANY-FINAL-COST"];
R["C-PROFIT-DELTA"] = R["C-EXTRA-REVENUE"] - R["C-EXTRA-COST"];
R["FINAL-MONTH-GROSS-M05"] = R["MONTH-GROSS-M05"] + xLohn;
R["FINAL-GROSS-ALL"] = R["GROSS-ALL"] + xLohn;
R["FINAL-PAID-MINUTES"] = R["PAID-MINUTES"] + xNet;
// --- Variantes isolees (hors ledger BASE) ---
const v = Object.fromEntries(fx.isolated_variants.map((w) => [w.id, w]));
const fu = v["V-FUEL"].input;
R["FUEL-PROPOSAL"] = cents(fu.km / 100 * fu.consumption_l_per_100km * Number(fu.price_eur_per_l) * 100);
R["FUEL-BALANCE"] = fu.receipt_cents - fu.payment_cents;
const av = v["V-ADVANCE"].input;
R["ADVANCE-REMAINDER"] = av.approved_advance_cents - av.first_withholding_cents;
R["ADVANCE-AFTER-STORNO"] = R["ADVANCE-REMAINDER"] + av.first_withholding_cents;
const az = v["V-AZK"].input;
R["AZK-CLOSING"] = az.opening_minutes + az.credit_minutes - az.debit_minutes;
const mat = fx.material;
const sorti = Object.values(mat.issues).reduce((a, b) => a + b, 0);
R["MATERIAL-STOCK-ISSUED"] = mat.opening_stock - sorti;
R["MATERIAL-STOCK-PARTIAL"] = R["MATERIAL-STOCK-ISSUED"] + 2; // retour partiel de 2 par M01 (fixture after_M01_partial_return_2)
R["MATERIAL-STOCK-RETURNED"] = R["MATERIAL-STOCK-ISSUED"] + sorti;
R["PSA-STOCK-DELIVERED"] = fx.psa.opening_stock + fx.psa.ordered_quantity;
R["PSA-COST"] = fx.psa.ordered_quantity * fx.psa.unit_cost_cents;
const ra = v["V-RATE"].input;
R["RATE-AFTER"] = cents(ra.minutes / 60 * (ra.new_base_cents + ra.function_bonus_cents));
const ni = v["V-NIGHT"].input;
R["NIGHT-NET"] = minutes(ni.start, ni.end) - ni.break_minutes;

// --- Coherences internes de la fixture, independantes des oracles ---
const coherences = [];
const egal = (nom, a, b) => coherences.push({ nom, recalcule: a, fixture: b, ok: a === b });
for (const s of fx.sites) {
  egal(`fixture.sites.${s.id}.wage_cents`, R[`WAGES-${s.id}`], s.wage_cents);
  egal(`fixture.sites.${s.id}.total_cost_cents`, R[`COST-${s.id}`], s.total_cost_cents);
  egal(`fixture.sites.${s.id}.revenue_cents`, R[`REVENUE-${s.id}`], s.revenue_cents);
  egal(`fixture.sites.${s.id}.result_cents`, R[`RESULT-${s.id}`], s.result_cents);
}
for (const f of fx.financial_shifts) {
  egal(`fixture.${f.id}.expected_rate_cents`, missions[f.employee].t, f.expected_rate_cents);
  egal(`fixture.${f.id}.expected_gross_cents`, missions[f.employee].brut, f.expected_gross_cents);
}
for (const h of fx.housing) egal(`fixture.${h.id}.cost_cents`, h.employees.length * h.nights * h.per_person_night_cents, h.cost_cents);
for (const s of fx.sites) egal(`fixture.sites.${s.id}.accommodation = housing`, s.other_costs_cents.accommodation,
  fx.housing.filter((h) => h.site === s.id).reduce((a, h) => a + h.cost_cents, 0));
for (const fb of fx.fuel_baseline) {
  egal(`fixture.${fb.id}.proposal_cents`, cents(fb.km_roundtrip / 100 * fb.consumption_l_100km * Number(fb.price_eur_per_l) * 100), fb.proposal_cents);
  egal(`fixture.${fb.id}.receipt = released (BASE)`, fb.receipt_cents, fb.released_cents);
  egal(`fixture.sites.${fb.site}.fuel = released`, site[fb.site].other_costs_cents.fuel, fb.released_cents);
}
egal("fixture.training.expected_wage_cents", R["UP-M03"], up.expected_wage_cents);
egal("fixture.office.gross_cents", R["BUERO-M05"], bu.gross_cents);
egal("fixture.extension_C.extra_wage_cents", xLohn, x.extra_wage_cents);
egal("fixture.extension_C.extra_cost_cents", R["C-EXTRA-COST"], x.extra_cost_cents);
egal("fixture.extension_C.extra_revenue_cents", R["C-EXTRA-REVENUE"], x.extra_revenue_cents);
egal("fixture.material.after_all_issues.stock", R["MATERIAL-STOCK-ISSUED"], mat.after_all_issues.stock);
egal("fixture.material.after_M01_partial_return_2.stock", R["MATERIAL-STOCK-PARTIAL"], mat.after_M01_partial_return_2.stock);
egal("fixture.psa.stock_after_delivery", R["PSA-STOCK-DELIVERED"], fx.psa.stock_after_delivery);
egal("fixture.psa.delivery_cost = sites.B.psa_delivery", R["PSA-COST"], site.B.other_costs_cents.psa_delivery);
egal("fixture.V-FUEL.expected.proposal_cents", R["FUEL-PROPOSAL"], v["V-FUEL"].expected.proposal_cents);
egal("fixture.V-RATE.expected.after_cents", R["RATE-AFTER"], v["V-RATE"].expected.after_cents);
egal("fixture.V-RATE.expected.before_cents", cents(ra.minutes / 60 * (ra.old_base_cents + ra.function_bonus_cents)), v["V-RATE"].expected.before_cents);
egal("fixture.V-NIGHT.expected.net_minutes", R["NIGHT-NET"], v["V-NIGHT"].expected.net_minutes);
egal("fixture.V-AZK.expected.closing_minutes", R["AZK-CLOSING"], v["V-AZK"].expected.closing_minutes);
// Le calendrier : les dates de la fixture tombent-elles sur les jours de semaine annonces ?
const jour = (iso) => ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"][new Date(`${iso}T12:00:00Z`).getUTCDay()];
egal("calendar.financial_week_monday est un lundi", jour(fx.calendar.financial_week_monday), "Mo");
egal("calendar.financial_week_friday est un vendredi", jour(fx.calendar.financial_week_friday), "Fr");
egal("calendar.absence_week_monday est un lundi", jour(fx.calendar.absence_week_monday), "Mo");

// --- Comparaison aux 56 oracles du contrat ---
const lignes = contrat.numeric_oracles.map((o) => {
  const r = R[o.id];
  return { id: o.id, unite: o.unit, checkpoint: o.checkpoint, soll_contrat: o.expected,
    soll_recalcule: r ?? null, delta: r == null ? null : r - o.expected, ok: r === o.expected };
});
const sansRecalcul = contrat.numeric_oracles.filter((o) => !(o.id in R)).map((o) => o.id);
const ecarts = lignes.filter((l) => !l.ok);
const fautesFixture = coherences.filter((c) => !c.ok);
const rapport = {
  schema: "sim5-soll-recalcul-v1",
  source: { fixture: "03-FIXTURE-5-MA.json", contrat: "02-SOLL-144-ETAPES.json", contrat_version: contrat.version },
  methode: "valeurs derivees des entrees de la fixture uniquement ; le contrat n'est lu que pour la comparaison finale",
  oracles: lignes.length, concordants: lignes.length - ecarts.length, ecarts, sans_recalcul: sansRecalcul,
  coherences_fixture: coherences.length, fautes_fixture: fautesFixture,
  repères: { brut_BASE_eur: R["GROSS-ALL"] / 100, heures_BASE: R["PAID-MINUTES"] / 60,
    resultat_entreprise_BASE_eur: R["COMPANY-RESULT"] / 100, brut_final_eur: R["FINAL-GROSS-ALL"] / 100,
    heures_finales: R["FINAL-PAID-MINUTES"] / 60, resultat_entreprise_final_eur: R["COMPANY-FINAL-RESULT"] / 100 },
  lignes,
};
writeFileSync(out, JSON.stringify(rapport, null, 2) + "\n", "utf8");
console.log(JSON.stringify({ oracles: rapport.oracles, concordants: rapport.concordants, ecarts: ecarts.length,
  sans_recalcul: sansRecalcul.length, coherences: coherences.length, fautes_fixture: fautesFixture.length, reperes: rapport.repères }));
process.exitCode = ecarts.length || sansRecalcul.length || fautesFixture.length ? 1 : 0;
