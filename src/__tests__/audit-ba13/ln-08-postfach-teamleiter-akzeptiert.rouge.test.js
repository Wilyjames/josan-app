// ============================================================
//  AUDIT MÉTIER ba-13 · FAUTE-ln-08 — LE MAUVAIS PROFIL ACCEPTE PAR LA PORTE
//  DU POSTFACH. Le Teamleiter (et, à la porte, Kraftstoff, Lohn, Fuhrpark…)
//  est REFUSÉ sur `akzeptieren` (domaine « ln ») ; le dépôt du
//  Baustellen-Postfach (BaustellenPostfach.jsx:366-375 : lnHochladen puis
//  boxManuellZuordnen, domaine « dateien ») rend pourtant la box du chantier
//  « akzeptiert » (LN ok, facturable) alors que le Nachweis reste
//  « hochgeladen », jugé par personne. Doctrine S67 : « le dépôt n'est pas
//  la Prüfung » ; décision du jour : seul le dépôt du LN-MANAGER vaut
//  acceptation. Banc ROUGE. DONNÉES INVENTÉES : « Mainz ».
// ============================================================
import { it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { lnRepository } from "../../modules/ln/repository.js";
import { lnManagementRepository } from "../../modules/ln/managementRepository.js";
import { lnBaustellenboxen } from "../../modules/ln/management.js";
import { emptyBlock } from "../../lib/woche.js";

const TAG = "19.10-25.10.26", K0 = `${TAG}|0|0`;
function woche() {
  const b = emptyBlock();
  for (let d = 0; d < 5; d++) { b.titles[d] = "Mainz"; b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:00", anr: "A-1", status: "Erfolgreich", ln: "" }; }
  b.pers = [{ perDay: Array.from({ length: 7 }, (_, d) => ({ funktion: "150 SA", gemeldet: d < 5 ? "Sakra A" : "", abgerechnet: "", auto: "" })) }];
  return { tag: TAG, monday: "2026-10-19", blocks: [b] };
}
beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); });

for (const drole of ["teamleiter", "kraftstoff", "lohn"]) {
  it(`ln-08 · ${drole} : le dépôt du Postfach ne rend pas le chantier « LN akzeptiert »`, async () => {
    setVerlaufAkteur({ name: "Profil", rolle: drole, drole });
    let refus = null;
    try { await lnManagementRepository.akzeptieren({ key: K0, rec: null, akteur: "Profil" }); } catch (e) { refus = e.message; }
    expect(refus, "témoin : ce profil ne juge pas un LN").toMatch(/Keine Berechtigung/);
    // Le geste du Postfach, tel quel (BaustellenPostfach.jsx:366-375)
    await lnManagementRepository.lnHochladen({ key: K0, fileId: "f1", fname: "LN.pdf", akteur: "Profil", baustelle: "Mainz", von: "2026-10-19", bis: "2026-10-23", tage: [0, 1, 2, 3, 4] });
    await lnManagementRepository.boxManuellZuordnen({ tag: TAG, bi: 0, von: "2026-10-19", bis: "2026-10-23", vonD: 0, bisD: 4, tage: [0, 1, 2, 3, 4], baustelle: "Mainz", akteur: "Profil" });
    const ln = await lnRepository.list();
    const box = lnBaustellenboxen(woche(), ln)[0];
    expect(`rec.st=${ln[K0].st}, box=${box.lnStatus}, needsLn=${box.needsLn}`, "un Nachweis non jugé ne rend pas la box acceptée")
      .not.toMatch(/rec\.st=hochgeladen, box=akzeptiert/);
  });
}
