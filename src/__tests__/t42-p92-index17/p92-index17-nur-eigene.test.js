// ============================================================
//  LAUF 4 · P3 P92 (train 42) — « L'INDEX 17 MONTRE LES ENTRÉES DES
//  COLLÈGUES » (famille E1).
//
//  LA RÉSERVE, MOT POUR MOT :
//    audit-plan-schicht:AUDIT-plan-schicht.md:136 (07.11.2026, relecture du
//    HOTFIX « Plan senden ») — « m2 : l'index 17 montre les entrées des
//    collègues (famille E1). »
//  Relevée « PAS EN PROD · jamais écrit » (ORDRES-LOT-13:265).
//
//  CE QU'EST L'INDEX 17. Depuis le hotfix du 07.11, chaque jour de Kasten
//  porte, en dernière position de sa forme packée (woche.js:465), la carte
//  `gesendet` : `clé-de-nom → ce que CET homme a reçu pour cette Schicht`
//  (lib/planKopieForm.js). Elle sert au juge — client et serveur — à dire ce
//  que chacun doit voir après un changement.
//
//  LE DÉFAUT. Cette carte porte les entrées de TOUS les hommes servis. Le
//  monde que le Mitarbeiter reçoit (`weltFuerMa`, planSenden.js) la recopie
//  telle quelle : `tagAusKopie` fait `{ ...D }`, et les jours inchangés ne
//  sont même pas touchés. Un Mitarbeiter a donc, dans sa charge utile, la
//  copie reçue par ses collègues : leur nom, leur fonction, leur Zweitfunktion,
//  leur voiture, pour chaque jour du Kasten.
//
//  POURQUOI C'EST LA FAMILLE E1 ET PAS UN DÉTAIL. E1, c'est « l'écran montre
//  à quelqu'un ce qui appartient à un autre ». Ici rien ne s'affiche — et
//  c'est précisément ce qui rend la chose durable : personne ne la voit, donc
//  personne ne la corrige. Les données partent quand même sur l'appareil du
//  Mitarbeiter, où n'importe quel outil de développeur les lit. Le hotfix
//  lui-même avait posé la règle en toutes lettres (planKopie.js:13-15) :
//  « Jamais la ligne d'un collègue ». L'index 17 est l'endroit où cette règle
//  n'a pas été tenue.
//
//  CE BANC MESURE. Il est écrit AVANT le correctif et doit être ROUGE.
// ============================================================
import "../_kasten-ohne-paie/alle.js";   // K-WELT-OHNE-PAIE : monde sans module de paie (doit rester le PREMIER import)
import { describe, it, expect, afterEach } from "vitest";
import { packWeek, unpackWeek } from "../../lib/woche.js";
import { kopieStempeln, kopieVon, hatKopieInWoche } from "../../lib/planKopie.js";
import { namensSchluessel } from "../../lib/format.js";
import { weltFuerMa } from "../../modules/einsatzsteuerung/planSenden.js";
import { wKey } from "../../modules/bestaetigung/logic.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { KOPIE_NUR_EIGENE_SCHALTER } from "../../modules/einsatzsteuerung/kopieNurEigene.js";

const MOI = "MA-1 Test";
const COLLEGUE = "Kollege Test";
const TAG = "09.11-15.11.26";
const MONTAG = "2026-11-08T23:00:00.000Z";
const ENVOI = "2026-11-06T16:30:00.000Z";
const HEUTE = "2026-11-09";
const kMoi = namensSchluessel(MOI);
const kColl = namensSchluessel(COLLEGUE);

//  Lun–jeu : moi ET le collègue sur le même Kasten. « Plan senden » tamponne
//  la copie pour les deux — c'est le cas normal d'un envoi de semaine.
function woche() {
  const zelle = (name, tage) => ({ perDay: Array(7).fill(null).map((_, d) => (tage.includes(d)
    ? { funktion: "SAS", gemeldet: name, abgerechnet: "", auto: "", zweitfunktion: name === COLLEGUE ? "175 SAKRA" : "" }
    : { funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) });
  const w0 = unpackWeek(packWeek({ tag: TAG, monday: MONTAG, blocks: [{
    addr: "Musterweg 1", rechnr: "R-1", titles: Array(7).fill("Baustelle Muster"),
    days: Array(7).fill(null).map((_, d) => ({ sid: `s${d}`, uhrzeit: d < 5 ? "07:00-15:00" : "" })),
    pers: [zelle(COLLEGUE, [0, 1, 2, 3]), zelle(MOI, [0, 1, 2, 3])], mat: [] }] }));
  return unpackWeek(packWeek(kopieStempeln(w0, [MOI, COLLEGUE], ENVOI)));
}

const WA = { [wKey(TAG, MOI)]: ENVOI };
const mondeDeMoi = () => weltFuerMa({ weeks: [woche()] }, MOI, WA, HEUTE).weeks[0];
const EIN = () => _readFromFuerBank({ [KOPIE_NUR_EIGENE_SCHALTER]: "an" });
afterEach(() => _readFromFuerBank(null));

const cles17 = (w) => (w.blocks || []).flatMap((b) => (b.days || [])
  .map((D, d) => Object.keys((D && D.gesendet) || {}).filter((c) => c !== kMoi).map((c) => `jour ${d} → ${c}`))).flat();

describe("P92 · index 17 — ce que le Mitarbeiter emporte ne doit porter que LUI", () => {
  it("SAIN · le monde de départ porte bien les deux copies (sinon ce banc ne mesure rien)", () => {
    const w = woche();
    const D = w.blocks[0].days[0];
    expect(kopieVon(D, kMoi), "ma copie est là").toBeTruthy();
    expect(kopieVon(D, kColl), "et celle du collègue aussi, AVANT le filtre").toBeTruthy();
  });

  it("AUS · rien ne bouge : la charge utile d'avant, mot pour mot", () => {
    //  Le défaut est celui-ci, et il reste tel quel tant que l'interrupteur
    //  n'est pas mis. C'est ce que ce banc mesurait en ROUGE avant le correctif.
    expect(cles17(mondeDeMoi()).length, "les copies des collègues sont encore là")
      .toBeGreaterThan(0);
  });

  it("① EIN · le monde servi au Mitarbeiter ne porte AUCUNE copie d'un collègue", () => {
    EIN();
    expect(cles17(mondeDeMoi()), "index 17 : seules MES entrées").toEqual([]);
  });

  it("② EIN · et le nom du collègue n'apparaît nulle part dans la charge utile de l'index 17", () => {
    EIN();
    const w = mondeDeMoi();
    const index17 = (w.blocks || []).flatMap((b) => (b.days || []).map((D) => (D && D.gesendet) || null));
    expect(JSON.stringify(index17), "ni son nom, ni sa Zweitfunktion")
      .not.toContain(COLLEGUE);
  });

  it("③ EIN · MA copie, elle, reste intacte — le juge continue de me juger", () => {
    EIN();
    const w = mondeDeMoi();
    const D = w.blocks[0].days[0];
    const mienne = kopieVon(D, kMoi);
    expect(mienne, "ma copie survit au filtre").toBeTruthy();
    expect(JSON.stringify(mienne), "et elle porte bien mon nom").toContain(MOI);
  });

  it("④ EIN · les deux juges qui lisent la copie jugent toujours pareil", () => {
    //  Ce qui doit NE PAS changer : le filtre retire ce qui appartient aux
    //  autres, jamais ce qui me juge, moi.
    const avant = mondeDeMoi();
    EIN();
    const apres = mondeDeMoi();
    for (const [d] of (avant.blocks[0].days || []).entries()) {
      expect(hatKopieInWoche(apres, kMoi), `jour ${d} : j'ai toujours reçu`).toBe(hatKopieInWoche(avant, kMoi));
      expect(JSON.stringify(kopieVon(apres.blocks[0].days[d], kMoi)), `jour ${d} : ma copie, à l'identique`)
        .toBe(JSON.stringify(kopieVon(avant.blocks[0].days[d], kMoi)));
    }
  });
});
