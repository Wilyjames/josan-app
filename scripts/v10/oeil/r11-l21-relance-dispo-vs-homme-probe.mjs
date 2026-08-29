// V10 · SONDE l.21 (R11, Wortlaut 163) — la cloche DISPO nomme le motif
// exact « seit über 7 Tagen draußen (Einsatz läuft noch) », et la cloche
// PERSONNELLE d'Alex Nguefack (temoin T12-C, Einsatz encore ouvert) n'en
// dit RIEN. Lecture seule, profil Administrator, aucun geste ecrit.
import { join } from "node:path";
import { ecran, klick, text, bild, stabil, schliessen, fehler } from "../fahrer.mjs";

const R = { am: new Date().toISOString(), fehler: null };

try {
  const p = await ecran({ profil: "Administrator" });

  // ---- 1. Radar : le temoin T12-C est-il toujours arme, meme motif ? ----
  await klick("Material");
  await klick("Bestand & Radar");
  await stabil(p);
  const texteRadar = await text(p);
  R.radar = {
    titreRadarTrouve: /RÜCKGABE-RADAR/i.test(texteRadar),
    ligneT12C: (texteRadar.match(/P-TEST40-Kegel[^\n]*T12-C[^\n]*/) || [null])[0],
    motifAlter: /P-TEST40-Kegel[\s\S]{0,120}letzter Stand älter als 7 Tage/.test(texteRadar),
    contientBeendetSurT12C: /P-TEST40-Kegel[\s\S]{0,200}(beendet|vorbei)/i.test(texteRadar),
  };
  await bild(join(process.cwd(), "scripts", "v10", "tmp", "r11-l21-radar.jpeg"), p);

  // ---- 2. La cloche DISPO (Administrator = master, voit tout) ----
  R.clocheDispoAvant = await p.evaluate(() => {
    const b = document.querySelector("button.nbell");
    return b ? b.innerText.trim() : null;
  });
  const okCloche = await p.evaluate(() => {
    const b = document.querySelector("button.nbell");
    if (!b) return false;
    b.click(); return true;
  });
  await stabil(p, { maxS: 10 });
  R.clocheDispoOuverte = okCloche;
  const panneauDispo = await p.evaluate(() => {
    const pnl = document.querySelector(".nbell-panel");
    return pnl ? pnl.innerText : null;
  });
  R.panneauDispo = panneauDispo;
  R.dispo_motif_present = !!(panneauDispo && /P-TEST40-Kegel[\s\S]{0,200}seit über 7 Tagen draußen \(Einsatz läuft noch\)/.test(panneauDispo));
  await bild(join(process.cwd(), "scripts", "v10", "tmp", "r11-l21-cloche-dispo.jpeg"), p);
  // referme
  await p.evaluate(() => { const ov = document.querySelector(".nbell-ov"); if (ov) ov.click(); });
  await stabil(p, { maxS: 5 });

  // ---- 3. MITARBEITER-ANSICHT -> Alex Nguefack : sa cloche PERSONNELLE ----
  R.clicMitarbeiterAnsicht = await klick("MITARBEITER-ANSICHT");
  await stabil(p);
  R.clicAlex = await klick("Alex Nguefack");
  await stabil(p);
  await bild(join(process.cwd(), "scripts", "v10", "tmp", "r11-l21-alex-vue.jpeg"), p);

  R.clocheAlexAvant = await p.evaluate(() => {
    const b = document.querySelector("button.nbell");
    return b ? b.innerText.trim() : null;
  });
  const okClocheAlex = await p.evaluate(() => {
    const b = document.querySelector("button.nbell");
    if (!b) return false;
    b.click(); return true;
  });
  await stabil(p, { maxS: 10 });
  R.clocheAlexOuverte = okClocheAlex;
  const panneauAlex = await p.evaluate(() => {
    const pnl = document.querySelector(".nbell-panel");
    return pnl ? pnl.innerText : null;
  });
  R.panneauAlex = panneauAlex;
  R.alex_mentionne_T12C = !!(panneauAlex && /(T12-C|P-TEST40-Kegel)/.test(panneauAlex));
  await bild(join(process.cwd(), "scripts", "v10", "tmp", "r11-l21-cloche-alex.jpeg"), p);

  R.erreursConsole = fehler.slice(0, 10);
  R.gruen = !!(R.radar.motifAlter && !R.radar.contientBeendetSurT12C
    && R.clocheDispoOuverte && R.clocheAlexOuverte
    && !R.alex_mentionne_T12C
    && R.erreursConsole.length === 0);
} catch (e) {
  R.fehler = String((e && e.stack) || e);
  R.gruen = false;
} finally {
  await schliessen();
  console.log(JSON.stringify(R, null, 1));
  process.exit(R.gruen ? 0 : 1);
}
