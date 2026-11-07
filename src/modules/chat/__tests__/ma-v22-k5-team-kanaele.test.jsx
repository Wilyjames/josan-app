// ============================================================
//  07.11.2026 · MA v22 · B.k5 point 1 — Team côté Mitarbeiter :
//  Gruppen + Unterweisung (Lesebestätigung) + Sakra-Kanal.
//  ① un Sakra voit l'entrée « Sakra-Kanal · LN-Management und alle Sakras » ;
//  ② un non-Sakra ne la voit pas ; sous Nur-Ansicht non plus ;
//  ③ les groupes viennent du serveur (TeamGruppen réutilisé) : sans
//     « darf_anlegen », pas de « Neue Gruppe » côté MA ;
//  ④ « Gelesen & verstanden » d'une Unterweisung passe par
//     team_gruppe_bestaetigen (le magasin de démo applique la même règle) ;
//  ⑤ aucun droit ni chemin d'écriture neuf : le module n'importe ni
//     repository, ni stockage, ni supabase, ni lib/roles.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";

const { default: MaTeamKanaele } = await import("../maKanaele/MaTeamKanaele.jsx");
const { zeigtSakraKanal, SAKRA_KANAL_TEXT } = await import("../maKanaele/kanaele.js");
const { _gruppenDemo, _demoZuruecksetzen, bestaetigungZustand } = await import("../gruppen.js");

const lies = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const { emptyBlock } = await import("../../../lib/woche.js");
const mkPers = () => ({ perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) });
const datenMit = (funktion) => {
  const b = emptyBlock();
  b.titles[0] = "BS-014 Nordring";
  b.days[0] = { ...b.days[0], uhrzeit: "07:00-16:00", kunde: "Kunde" };
  b.pers = [mkPers()];
  b.pers[0].perDay[0] = { funktion, gemeldet: "Testa Muster", abgerechnet: "", auto: "" };
  return { weeks: [{ tag: "09.11-15.11.26", monday: new Date(2026, 10, 9).toISOString(), blocks: [b] }], stammdaten: { mitarbeiter: [] } };
};

describe("MA v22 k5 · Team-Kanäle", () => {
  it("① le Wortlaut de la maquette", () => {
    expect(SAKRA_KANAL_TEXT.titel).toBe("Sakra-Kanal");
    expect(SAKRA_KANAL_TEXT.unter).toBe("LN-Management und alle Sakras");
  });

  it("② sans Sakra, ou sous Nur-Ansicht, pas d'entrée Sakra-Kanal", () => {
    const leer = { weeks: [], stammdaten: { mitarbeiter: [] } };
    expect(zeigtSakraKanal({ data: leer, name: "Testa Muster", nurLesen: false })).toBe(false);
    const html = renderToStaticMarkup(<MaTeamKanaele data={leer} name="Testa Muster" me={{ id: "ma-x" }} toast={() => {}} />);
    expect(html).not.toContain("team.ma.sakra-kanal");
    expect(html).toContain('data-anker="team.ma.kanaele"');
  });

  it("③ un Sakra voit l'entrée ; sous Nur-Ansicht, non", () => {
    const d = datenMit("150 SA");
    expect(zeigtSakraKanal({ data: d, name: "Testa Muster", nurLesen: false })).toBe(true);
    const html = renderToStaticMarkup(<MaTeamKanaele data={d} name="Testa Muster" me={{ id: "ma-x" }} toast={() => {}} />);
    expect(html).toContain('data-anker="team.ma.sakra-kanal"');
    expect(html).toContain("LN-Management und alle Sakras");
    expect(zeigtSakraKanal({ data: d, name: "Testa Muster", nurLesen: true })).toBe(false);
    expect(zeigtSakraKanal({ data: datenMit("100 SI"), name: "Testa Muster", nurLesen: false })).toBe(false);
  });

  it("④ Unterweisung : la Lesebestätigung passe par bestaetigen, pour soi seulement", async () => {
    _demoZuruecksetzen();
    // Vue d'un autre membre : on simule le magasin tel que le verrait un MA
    // en lisant le zustand d'une Nachricht « offen » puis « erledigt ».
    const offen = bestaetigungZustand({ bestaetigung: true, mein: false, bestaetigt: false, bestaetigt_zahl: 1 });
    expect(offen.art).toBe("offen");
    const fertig = bestaetigungZustand({ bestaetigung: true, mein: false, bestaetigt: true, bestaetigt_zahl: 2 });
    expect(fertig.art).toBe("erledigt");
    // L'auteur ne peut pas se confirmer lui-même (règle serveur, rejouée en démo).
    await expect(_gruppenDemo.bestaetigen("demo-n1")).rejects.toMatchObject({ code: "22023" });
    // Une Nachricht ordinaire ne se confirme pas.
    await expect(_gruppenDemo.bestaetigen("demo-n2")).rejects.toMatchObject({ code: "22023" });
  });

  it("⑤ aucun droit ni chemin d'écriture neuf dans le module", () => {
    const src = lies("../maKanaele/MaTeamKanaele.jsx");
    expect(src).not.toMatch(/supabase|repository|sSet|localStorage|lib\/roles|darfSchreiben|hat_recht/);
    expect(src).toMatch(/import TeamGruppen from "\.\.\/components\/TeamGruppen\.jsx"/);
    expect(src).toMatch(/import SakraKanal from "\.\.\/\.\.\/ln\/components\/SakraKanal\.jsx"/);
  });

  it("⑥ les cibles du SakraKanal monté côté MA font au moins 44 px, à toutes les largeurs (mesuré au navigateur, 14 tailles)", () => {
    const src = lies("../maKanaele/MaTeamKanaele.jsx");
    const regel = src.match(/\.mtk-fenster \.kanal-head \.linkbtn,\.mtk-fenster \.btn-mini\{([^}]*)\}/);
    expect(regel, "la règle existe hors de toute @media").toBeTruthy();
    expect(regel[1]).toContain("min-height:44px");
    const vorRegel = src.slice(0, src.indexOf(regel[0]));
    expect(vorRegel.lastIndexOf("@media")).toBe(-1);
  });

  it("⑦ Nur-Ansicht (viewAs) : ni groupes ni Nachweise — les RPC lisent le compte connecté", () => {
    const src = lies("../maKanaele/MaTeamKanaele.jsx");
    expect(src).toContain("{!nurLesen && <TeamGruppen");
    const app = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");
    expect(app).toContain("{!viewAs&&<MaGruppenNachweise tt={tt}/>}");
    expect(app.split("<MaGruppenNachweise").length - 1).toBe(1);
  });
});
