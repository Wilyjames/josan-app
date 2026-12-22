(async () => { const D = ["wochenplan","mitarbeiter","fuhrpark","fahrgemeinschaft","unterkunft","material","kraftstoff","projekte","berichte","finanzen","verwaltung","qm","antraege","kommunikation","signale","sakra"], P = ["einsatzleiter","chefin","projektmanager","statistiker","master","teamleiter","lnb","verwaltung","qm","fuhrpark","unterkunft","fahrgemeinschaft","material","kraftstoff","mitarbeiter","lohn"], aus = {};
const t = async (k, ref) => { const a = performance.now(); try { const r = await PL_APP.innen.lesen(ref); aus[k] = { art: r && r.art, ms: Math.round(performance.now() - a), m: r && r.modell && r.modell.modell1222 || null, titel: r && r.modell && r.modell.titel, alt: r && r.modell ? Object.keys(r.modell) : null }; } catch (e) { aus[k] = { fehler: String(e).slice(0, 200) }; } };
for (const d of D) await t(d, { domaene: d, ziel: null });
for (const p of P) await t("profil/" + p, { domaene: "profil", ziel: p });
await t("zwilling", { domaene: "zwilling", ziel: null });
return aus; })()
