// ============================================================
//  10.11.2026 · KOMM-12 · HOTFIX (le propriétaire, captures du matin) :
//   ① « les écritures sont trop grossières » — Inter affinée dans Team (graisses, interlettrage, axe wght), une seule police ;
//   ② « dans un groupe, si on clique sur le nom, on doit être redirigé vers son profil » ;
//   ③ « la photo / le nom ne se sont pas actualisés » (autre appareil) — relus au retour sur l'onglet et toutes les 60 s ;
//   ④ chez les Mitarbeiter : le fil ouvert d'Alle garde l'ancien nom et le mégaphone, et « ça prend toujours l'e-mail » ;
//   ⑤ téléphone hors Vollbild : la rangée des puces rognée ;
//   ⑥ « la taille des icônes est très grande » — la barre d'onglets hors plein écran (§50).
//   ⑦ « quand on ouvre cet écran, on ne peut plus en sortir » — le menu d'une bulle se ferme d'un toucher dehors.
//   ⑧ « le Vollbild dans le tel n'est pas ok » — bord à bord, sans cartes ; et le nom de l'expéditeur (bouton) sans ligne vide.
//   ⑨ « sur le chat on doit voir les prénoms » ; ⑩ « le profil de Team ne prend pas la photo » du profil de l'app.
//   ⑪ « sur le tel, Team doit prendre tout l'écran, même l'entête doit disparaître ».
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { maGruppeAnsicht } from "../../maTeamB2/maGruppeAnsicht.js";
import { nameGuete, besserName, volleMitProfilen } from "../komm/teamNamen.js";
import { fotoGueltig } from "../komm/teamFotos.js";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";
import { Av, PersonAv } from "../komm/kommTeile.jsx";

const lies = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const K = lies("../komm/KommTeam.jsx"), C = lies("../komm/kommRahmen.css");
const A = lies("../../chat/components/AlleMitarbeiterKanal.jsx"), U = lies("../../maTeamB2/MaTeamUnterSchirm.jsx"), G = lies("../../maTeamB2/TeamGruppe.jsx");

describe("KOMM-12 · hotfix du 10.11", () => {
  it("① la police : Inter seulement, plus de 700/800 dans le fil, axe wght fin sur les textes courants", () => {
    const s = C.slice(C.indexOf("/* §49"));
    expect(s).not.toMatch(/font-family/);
    expect(s).not.toMatch(/font-weight:(700|800|900)/);
    expect(s).toContain('font-variation-settings:"wght" 370');
    expect(s).toContain("#app #form .types>button{font-size:12.5px;font-weight:500");
    expect(s).not.toMatch(/!important/);
  });
  it("② le nom (et l'avatar) d'un auteur de groupe mène à son profil", () => {
    expect(K).toContain('data-anker="team.sender.profil"');
    expect(K).toContain('data-anker="team.sender.av"');
    expect(K).toContain('return () => { oeffnen("dm:" + mail); setRechts("info"); };');
    expect(K).toContain("return () => { oeffnen(maZeilenId(ma[0].id)); setMaAkte(ma[0]); };");
    expect(K).toContain("onProfil={profilVon}");
  });
  it("③ nom et photo relus : retour sur l'onglet, focus, 60 s", () => {
    expect(K).toContain('document.addEventListener("visibilitychange", takt); window.addEventListener("focus", takt); const uhr = setInterval(takt, 60000);');
    expect(K).toContain("if (lebt) setAlleProf(p); }, () => {}); return () => { lebt = false; }; }, [profilTakt]);");
    expect(K).toContain("if (profilTakt && meinIch.email) gruppeLaden(meinIch, dispoProfiles)");
  });
  it("④ côté MA : l'en-tête d'Alle et des groupes porte nom et photo ; les auteurs leur nom complet", () => {
    expect(A).toContain('data-anker="alle-kopf-name">{titel}</b>');
    expect(A).toContain('data-anker="alle-kopf-bild"');
    expect(A).toContain('teamNamen.lesen("alle")');
    expect(U).toContain('teamNamen.lesen("gruppe", id)');
    expect(G).toContain('data-anker="team.ma.gruppe.bild"');
    const a = maGruppeAnsicht({ id: "g1", name: "Leitstand", typ: "allgemein", bild: "data:image/png;base64,AAA", mitglieder: [], nachrichten: [] }, { jetzt: "2026-11-10T07:00:00Z" });
    expect(a.bild).toBe("data:image/png;base64,AAA");
    expect(maGruppeAnsicht({ id: "g1", name: "L", typ: "allgemein", bild: "javascript:x", mitglieder: [], nachrichten: [] }, { jetzt: "2026-11-10T07:00:00Z" }).bild).toBe(null);
  });
  it("⑤ téléphone : la rangée des puces a sa hauteur, défile et le dit", () => {
    expect(C).toContain("#app #left .chips{display:flex;flex-wrap:nowrap;flex:none;height:auto;min-height:44px;");
    expect(C).toMatch(/mask-image:linear-gradient\(90deg,#000 calc\(100% - 28px\),transparent\)/);
  });
  it("⑥ « les icônes sont très grandes » : hors plein écran, onglets de 72 px au nom entier, icônes de 20, la molette fait défiler", () => {
    const t = C.slice(C.indexOf("/* §50"));
    expect(t).toContain("html:not([data-komm-voll])");
    expect(t).toMatch(/#rail \.rb:not\(\.sm\)\{flex:0 0 72px;width:72px/);
    expect(t).toMatch(/\.rpill svg\{width:20px;height:20px\}/);
    expect(t).toMatch(/\.rpill svg\{width:22px;height:22px\}/);
    expect(t).not.toMatch(/!important/);
    expect(K).toContain('h.addEventListener("wheel", rad, { passive: false })');
  });
  it("⑦ « on ne peut plus en sortir » : le menu d'une bulle se ferme d'un toucher hors de lui", () => {
    const M = lies("../komm/BlasenMenue.jsx");
    expect(M).toContain('document.addEventListener("pointerdown", dehors, true)');
    expect(M).toContain('document.removeEventListener("pointerdown", dehors, true)');
    expect(M).toMatch(/el\.contains\(t\)\) return/);
  });
  it("⑧ « le Vollbild dans le tel n'est pas ok » : bord à bord au téléphone, et le nom cliquable garde l'air d'un nom", () => {
    const t = C.slice(C.indexOf("/* §51"));
    expect(t).toMatch(/@media \(max-width:760px\)\{/);
    expect(t).toMatch(/html\[data-komm-voll\][^{]*#app #rail\{margin:0;[^}]*border-radius:0/);
    expect(t).toMatch(/html\[data-komm-voll\][^{]*#app>#left\{border-radius:0/);
    expect(t).toMatch(/#app\[data-view="list"\]\{background-color:var\(--km-flach\)\}/);
    expect(C).toMatch(/\.km-sender-link\{display:flex;position:relative;min-height:0;/);
    expect(C).not.toMatch(/\.km-sender-link\{[^}]*font:inherit/);
  });
  it("⑨ « on doit voir les prénoms » : le nom le plus plein gagne (profil de l'app face à l'adresse)", () => {
    expect(nameGuete("Anna Nkem")).toBe(2);
    expect(nameGuete("A Nkem")).toBe(1);
    expect(nameGuete("A. Nkem")).toBe(1);
    expect(nameGuete("")).toBe(0);
    expect(besserName("A Nkem", "Anna Nkem")).toBe("Anna Nkem");
    expect(besserName("Anna Nkem", "A Nkem")).toBe("Anna Nkem");
    expect(besserName("Anna Nkem", "")).toBe("Anna Nkem");
    const g = { mitglieder: [{ id: "p1", email: "a.nkem@x.de" }, { id: "p2", email: "y.f@x.de" }], nachrichten: [{ id: "n1", fromId: "p1" }] };
    const v = volleMitProfilen({ mitglieder: { p1: "A Nkem", p2: "Yves Foko" }, nachrichten: { n1: "A Nkem" } }, g, (e) => (e === "a.nkem@x.de" ? "Anna Nkem" : ""));
    expect(v.mitglieder).toEqual({ p1: "Anna Nkem", p2: "Yves Foko" });
    expect(v.nachrichten.n1).toBe("Anna Nkem");
    expect(volleMitProfilen(null, g, () => "")).toBe(null);
    expect(K).toContain("vornameAnzeige(wer(k))");
  });
  it("⑩ la photo du profil de l'app (foto:d:<email>) dans Team : ronds des personnes, « Du », Kontaktinfo", () => {
    expect(fotoGueltig("data:image/png;base64,AAA")).toBe("data:image/png;base64,AAA");
    expect(fotoGueltig("javascript:alert(1)")).toBe(null);
    expect(fotoGueltig(null)).toBe(null);
    const mit = renderToStaticMarkup(createElement(Av, { z: { id: "dm:a@x.de", art: "dm", farbe: "red", ini: "AN", titel: "Anna", foto: "data:image/png;base64,AAA" } }));
    expect(mit).toContain("km-av-foto");
    expect(mit).toContain("data:image/png;base64,AAA");
    expect(renderToStaticMarkup(createElement(PersonAv, { ab: "red", ini: "AN" }))).toContain(">AN<");
    expect(lies("../komm/teamFotos.js")).toContain('holen(dpAvatarId(e))');
    expect(K).toContain('data-anker="team.rail.me"><PersonAv foto={fotoVonAdresse(ich.email)}');
    expect(lies("../komm/KommRubriken.jsx")).toContain('data-anker="team.me.foto"');
    expect(C).toMatch(/§52[\s\S]*\.av\.km-av-foto\{background-size:cover;background-position:center;background-repeat:no-repeat/);
  });
  it("⑪ téléphone : Team s'ouvre toujours en plein écran, sans en-tête ni barre du bas de l'app", () => {
    const V = lies("../komm/KommVollbild.jsx");
    expect(V).toContain('const lesen = () => true;');   // 11.11 hotfix « Team standard menu caché » : plein écran à chaque ouverture, téléphone compris (englobe ⑪)
    expect(C).toMatch(/§54[\s\S]*@media \(max-width:760px\)\{\s*html\[data-komm-voll\] \.shell \.mobbar\{display:none\}/);
  });
});
