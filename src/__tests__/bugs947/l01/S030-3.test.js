// ============================================================
//  BUGS-947 · L01 · S030-3 — la Bilanz rendait la section carburant sans les Fahrtanfragen
//
//  `<FuelSec week={week} sd={sd}/>` : ni `anfragen`, ni rien. Or FuelSec le
//  lit pour `wocheDynamisch({autos,anfragen,weekTag})` et pour
//  `besondereFahrten(anfragen,week.monday)`. Les deux recevaient `undefined`,
//  donc les Fahrtanfragen approuvees et les Besondere Fahrten manquaient a la
//  section et a son total — alors que l'ecran Kraftstoff, lui, les passe
//  correctement.
// ============================================================
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

const APP = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");

describe("S030-3 · la Bilanz rendait la section carburant sans les Fahrtanfragen", () => {
  it("la Bilanz recoit les Fahrtanfragen", () => {
    expect(APP).not.toContain("    {showSec(\"04\")&&<FuelSec week={week} sd={sd}/>}");
    // B-07 C15 E23 (31.10.2026, Nachzug) : derselbe Aufruf, jetzt im Zweig ohne den Hinweis
    // « Keine Berechtigung » (Schalter read_from["c15:e23"], Standard AUS) — anfragen bleibt dabei.
    expect(APP).toContain("    {showSec(\"04\")&&(bilanz04OhneBerechtigung(drole)?<Sec n=\"04\" t=\"AUTO · KRAFTSTOFF\"><Empty>{tt(BILANZ04_HINWEIS)}</Empty></Sec>:<FuelSec week={week} sd={sd} anfragen={anfragen}/>)}");
    // R3.4 S5 : la Bilanz reçoit aussi `lnState` (LN accepté = LN).
    // AUD-D07-G2-005 (04.11.2026, lot G2) : la Bilanz reçoit EN PLUS les
    // `antraege` (absence accordée) — `anfragen` et `lnState` restent.
    expect(APP).toContain("function Bilanz({week,sd,drole,anfragen,lnState,antraege,goto}){");
  });

  it("elles arrivent par la MEME clef de requete que l ecran Kraftstoff", () => {
    // 22.10.2026 · ABW-TANK-BILANZ — CETTE CLAUSE CITAIT LA LIGNE MOT POUR
    // MOT. Depuis que VOIR est separe d AGIR, la Bilanz ne charge plus sur une
    // liste recopiee : elle LIT la matrice (roles.js DISPO_ALLOW), parce que la
    // matrice donne « bilanz » aux quinze profils et « fuel » a six — un QM qui
    // ouvrait la Bilanz recevait une file VIDE. Le FAIT de cette clause (meme
    // clef de requete que l ecran Kraftstoff, donc aucune requete de plus) est
    // intact ; c etait sa MESURE qui datait d avant le droit de regard.
    // 30.10.2026 · QCM LOS-R1 C6 (Inhaber a) : la garde vit dans src/lib/bilanzKraftstoff.js — « fuel » OU le bloc 04.
    expect(APP).toContain('const bilanzLt=useLeitstand({enabled:bilanzBrauchtKraftstoff(drole)});');
    expect(APP).toContain("anfragen={bilanzLt.anfragen}");
    // la clef est unique, donc React Query ne refait aucune requete
    const H=readFileSync(new URL("../../../modules/kraftstoff/hooks.js",import.meta.url),"utf8");
    expect(H).toContain('queryKey: ["kraftstoff", "leitstand"]');
  });

  it("et sous la MEME garde de role", () => {
    const i=APP.indexOf("const bilanzLt=useLeitstand(");
    const l=APP.slice(i,APP.indexOf("\n",i));
    // EXACTEMENT la garde de KraftstoffFuelView — c est le fait, et il tient
    // toujours : les deux chargent la file sur la MEME lecture de la matrice
    // (l. 15024, `useLeitstand({enabled:siehtLeitstand})` avec
    // `siehtLeitstand=ansichtenVon(drole||"").includes("fuel")`). Ce qui a
    // change, c est que la garde partagee est celle du droit de VOIR — ce
    // qu un chargement est — et non plus celle du droit d AGIR.
    expect(l).toContain("bilanzBrauchtKraftstoff(drole)");   // QCM C6 : la même lecture de la matrice (« fuel »), plus le bloc 04 de la Bilanz
    expect(readFileSync(new URL("../../../lib/bilanzKraftstoff.js",import.meta.url),"utf8")).toContain('ansichtenVon(d).includes("fuel")');
    expect(APP).toContain('const siehtLeitstand=ansichtenVon(drole||"").includes("fuel")');
    // et le droit d AGIR, lui, n a pas bouge d un profil.
    // 29.10.2026 · Koordinator #36 6493013719 (Rechte-Regel ③ des Inhabers geht vor) : `kann` fragt schreiben.tankbeleg_zuordnung UND schreiben.dateien über darfSchreiben (Rückfall = Schreibmatrix = Katalog, Bank w4-rechte-listen-gleich-katalog) ; Standard daher master, chefin, kraftstoff UND lnb — wie Prod 85caef48e.
    // 10.12 — bd391de374 (constat n°8, app:fix_tranche3_1208, AUS = null comme hier) : sous AN, `kann` lit AUSSI la surcharge de la maison (stammdaten.schreibrechte), comme le Leitstand. Les deux droits et le STANDARD (null → Schreibmatrix) ne bougent pas : la réserve vaut pour le standard.
    expect(APP).toContain('const kann=darfSchreiben("tankbeleg_zuordnung",drole||"",ft3()?((props.data.stammdaten||{}).schreibrechte||null):null)&&darfSchreiben("dateien",drole||"",ft3()?((props.data.stammdaten||{}).schreibrechte||null):null);');
  });

  it("FuelSec lit bien anfragen pour ses deux calculs", () => {
    expect(APP).toContain("const zeilen=useMemo(()=>wocheDynamisch({autos,anfragen,weekTag:week.tag}),[autos,anfragen,week.tag]);");
    expect(APP).toContain("const besondere=useMemo(()=>besondereFahrten(anfragen,week.monday),[anfragen,week.monday]);");
  });
});
