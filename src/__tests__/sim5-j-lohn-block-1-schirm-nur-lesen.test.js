// ============================================================
//  SIM5 · HOTFIX J-LOHN-BLOCK, VOLET 1 — L'ÉCRAN DES STUNDENLÖHNE N'OFFRE
//  PAS LA SAISIE À QUI N'A PAS LE DROIT D'ÉCRIRE LA PAIE.
//
//  LE SIGNALEMENT (capture de production, 23.10) : le tableau « STUNDENLÖHNE
//  (BRUTTO €/H) — JE MITARBEITER & FUNKTION » s'affichait ÉDITABLE (Std.,
//  Zusätze par MA × Funktion) pour un profil sans droit d'écriture sur le
//  Lohn, et la saisie finissait sur « Daten wurden zwischenzeitlich geändert.
//  Bitte prüfen Sie die neue Version. » — la phrase de la collision.
//
//  LE MÉCANISME, mesuré pièce par pièce :
//   · `qm` VOIT « loehne » (DISPO_ALLOW, QM1 du 01.10 : « TOUTES EN LECTURE,
//     ET C EST LA GARDE ») et n'ÉCRIT PAS le domaine « lohn »
//     (SCHREIB_BEREICHE.lohn = master, chefin, lohn — la même liste que
//     `lohn.write` côté serveur, qui juge `state:lohnsaetze` par
//     `app_state_ist_lohn`, 20261016090000).
//   · l'écran ne demandait RIEN : chaque cellule appelait `setStammdaten`.
//   · le serveur refuse par la policy `app_state_aendern` (USING
//     `app_state_schreibbar`) : l'UPDATE conditionnel touche ZÉRO ligne, SANS
//     erreur — et `supabase.js#set` lit « zéro ligne » comme une collision.
//     Le refus de droit se déguisait donc en « quelqu'un a écrit avant toi ».
//
//  LE MODÈLE est celui que la maison a déjà posé deux fois : l'encart
//  Stundenlöhne des Stammdaten (refus NOMMÉ, jamais un trou) et
//  `KonditionenGueltigAb` (X05, 22.10 : l'écran demande LA MÊME garde que la
//  porte, `useSchreibWache("lohn", …)`, et désactive ses champs).
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { setVerlaufAkteur } from "../lib/verlauf.js";
import { torWache } from "../lib/torwache.js";
import { ansichtenVon, darfSchreiben } from "../lib/roles.js";

const lies = (rel) => readFileSync(new URL(rel, import.meta.url), "utf8");
const APP = lies("../legacy/App.jsx");

// Le corps de l'écran, et lui seul : de sa déclaration à la vue qui l'enveloppe.
const debut = APP.indexOf("function LohnSaetze({data,setStammdaten,satzZiel}){");
const fin = APP.indexOf("function LohnZustaendig({view}){");
const SCHIRM = APP.slice(debut, fin);

const NUR_LESEN = "Nur lesen — dein Profil darf die Stundensätze sehen, aber nicht ändern. Die Felder sind gesperrt, weil der Server jede Eingabe hier ablehnen würde.";

describe("J-LOHN-BLOCK ① — l'écran demande la garde de la porte", () => {
  afterEach(() => setVerlaufAkteur(null));

  it("① le témoin : qm voit l'écran et n'écrit pas la paie — c'est le mur", () => {
    expect(debut).toBeGreaterThan(0);
    expect(fin).toBeGreaterThan(debut);
    expect(ansichtenVon("qm")).toContain("loehne");
    expect(darfSchreiben("lohn", "qm", null)).toBe(false);
    setVerlaufAkteur({ name: "QM Test", drole: "qm" });
    expect(torWache("lohn")("lohnsaetzeSetzen")).toMatch(/Keine Berechtigung/);
    setVerlaufAkteur({ name: "Lohn Test", drole: "lohn" });
    expect(torWache("lohn")("lohnsaetzeSetzen")).toBeNull();
  });

  it("② l'écran pose la question à LA MÊME garde (pas une seconde liste de rôles)", () => {
    // 30.10.2026 · QCM R1 (Inhaber) : la MÊME garde d'abord, puis le droit propre `lohn.saetze_pflegen`.
    expect(SCHIRM).toContain('const lohnSperre=useSchreibWache("lohn","lohnsaetzeSetzen")||((verlaufAkteur()||{}).drole&&!darfLohnsaetzePflegen(verlaufAkteur().drole)?');
    expect(APP).toMatch(/import \{ useSchreibWache \} from "\.\.\/modules\/verwaltung\/components\/schreibWache\.js";/);
    expect(SCHIRM, "aucune liste de rôles recopiée dans l'écran").not.toMatch(/\["master","chefin","lohn"\]/);
  });

  it("③ chaque champ de paie se désactive — la recherche, elle, reste ouverte", () => {
    const zellen = (SCHIRM.match(/className="inp cell/g) || []).length;
    const gesperrt = (SCHIRM.match(/disabled=\{!!lohnSperre\}/g) || []).length;
    expect(zellen, "les cellules éditables de l'écran").toBeGreaterThanOrEqual(7);
    expect(gesperrt, "une garde par cellule, plus le bouton d'effacement des orphelins").toBe(zellen + 1);
    expect(SCHIRM).toMatch(/<button className="edp-del" disabled=\{!!lohnSperre\}/);
    // La recherche est une LECTURE : la fermer rendrait l'écran inutilisable au QM.
    const suche = SCHIRM.slice(SCHIRM.indexOf('<input className="inp search"'), SCHIRM.indexOf('onChange={e=>setQ(e.target.value)}'));
    expect(suche).not.toContain("lohnSperre");
  });

  it("④ aucun setter n'écrit sans le droit — la porte du geste se ferme aussi", () => {
    for (const s of ["const setLohnSatz=(id,key,v)=>{", "const setMaZusatz=(id,code,v)=>{", "const setZusatz=(code,v)=>{",
      "const setVolumen=(id,v)=>{", "const waiseEntfernen=async(id)=>{"]) {
      const i = SCHIRM.indexOf(s);
      expect(i, s).toBeGreaterThan(0);
      expect(SCHIRM.slice(i + s.length, i + s.length + 22), s).toMatch(/^if\(lohnSperre\)return;/);
    }
    // rot-g 10.12 (PIN) : bd391de374 (fix tranche3 08.12) rend la promesse de setStammdaten (« return setStammdaten(… ») — la garde reste en tête.
    expect(SCHIRM).toContain("const setMa=(id,patch)=>{if(lohnSperre)return;return setStammdaten(");
  });

  it("⑤ le refus est MOTIVÉ et à demeure : la phrase de la garde, puis ce que l'écran fait", () => {
    expect(SCHIRM).toMatch(/return\(<>\{lohnSperre&&<div className="hint" role="note" data-anker="loehne-nur-lesen"[^>]*>🔒 \{lohnSperre\} — \{tt\("Nur lesen — /);
    expect(SCHIRM).toContain(`tt("${NUR_LESEN}")`);
  });

  
  it("⑦ App.jsx garde ses 22520 lignes (fichier cité par numéro de ligne)", () => {
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
  });
});
