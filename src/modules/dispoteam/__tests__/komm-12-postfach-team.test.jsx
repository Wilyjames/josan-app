// ============================================================
//  09.11.2026 · KOMM-12 — le Postfach et le Baustellen-Chat au dessin de Team (le propriétaire : « même le Postfach doit être mieux
//  intégré … dans Team tout l'ancien système doit disparaître »).
//   ① l'en-tête d'un fil est celui de Team (TeamFadenKopf : retour, avatar, nom, gestes) ; celui de DispoFaden se retire ;
//   ② l'en-tête du fil Postfach porte les gestes de la personne : Anrufen, Nachricht (son fil dans Team), Aktionen ;
//   ③ Nur-Ansicht : ni Nachricht ni Aktionen (absents, jamais grisés) ;
//   ④ le pavé d'explication du Postfach se replie derrière « Wer liest mit? » ;
//   ⑥ capture de le propriétaire (Kraftstoff, 2 non lus qui restent) : on COMPTE avec l'id qui MARQUE lu — Postfach et Baustelle.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { TeamFadenKopf } from "../komm/kommTeile.jsx";
import { chatBilanz } from "../../chat/logic.js";

const KT = readFileSync("src/modules/dispoteam/komm/KommTeam.jsx", "utf8");
const KR = readFileSync("src/modules/dispoteam/komm/KommRubriken.jsx", "utf8");
const CSS = readFileSync("src/modules/dispoteam/komm/kommRahmen.css", "utf8");

describe("KOMM-12 · Postfach et Baustelle dans Team", () => {
  it("① TeamFadenKopf : .chead de Team, retour, nom, sous-titre, pastille archiviert, gestes enfants", () => {
    const h = renderToStaticMarkup(<TeamFadenKopf anker="x.kopf" av={<span className="av sm" />} titel="Fahrgemeinschaft" unter="Dorian Hellmann" archiviert onZurueck={() => {}}><button className="ib">g</button></TeamFadenKopf>);
    expect(h).toMatch(/^<header class="chead km-fk" data-anker="x.kopf"><button class="ib back" type="button" aria-label="Zurück">/);
    expect(h).toContain("<b>Fahrgemeinschaft</b><small>Dorian Hellmann</small>");
    expect(h).toContain('<span class="km-fk-chip">archiviert</span>');
    expect(h).toMatch(/<button class="ib">g<\/button><\/header>$/);
    expect(renderToStaticMarkup(<TeamFadenKopf anker="y" av={null} titel="T" onZurueck={() => {}} />)).not.toContain("km-fk-chip");
    expect(CSS).toContain("#komm-maquette.teamapp .km-postfach-voll:has(>.km-fk) .dispo-chat>:is(.sec-h,.sec-sub){display:none}");
    expect(CSS).toContain("#komm-maquette.teamapp .km-postfach-voll .dispo-chat .bubbles{max-height:none}");
  });
  it("① les deux fils (Postfach, Baustelle) posent l'en-tête de Team ; plus de FadenKopfAv dans Team", () => {
    expect(KT).toContain('<TeamFadenKopf anker="team.postfach.kopf"');
    expect(KT).toContain('<TeamFadenKopf anker="team.baustelle.kopf"');
    expect(KT).not.toContain("<FadenKopfAv");
  });
  it("② ③ les gestes de la personne dans l'en-tête du fil Postfach, absents en Nur-Ansicht", () => {
    expect(KT).toMatch(/\{postMa && postMa\.tel && <a className="ib" href=\{anrufHref\(postMa\.tel\)\}[^>]*data-anker="team\.postfach\.anrufen"/);
    expect(KT).toMatch(/\{postMa && Array\.isArray\(msgs\) && !nurLesen && <button type="button" className="ib" aria-label=\{tt\("Nachricht an"\)[^\n]*oeffnen\(maZeilenId\(postMa\.id\)\); \}\} data-anker="team\.postfach\.schreiben"/);
    expect(KT).toMatch(/\{postMa && !nurLesen && <button type="button" className="ib" aria-label=\{tt\("Aktionen"\)\}[^\n]*data-anker="team\.postfach\.aktionen"/);
    expect(KT).toMatch(/\{postAkte === postFaden\.konvId && postMa \? <PostfachAktionen maId=\{postMa\.id\}/);
  });
  it("④ le pavé d'explication se replie (« Wer liest mit? »), le texte reste entier une fois ouvert", () => {
    expect(KR).toMatch(/data-anker="team\.post\.erklaerung">\{tt\(erklAuf \? "Weniger" : "Wer liest mit\?"\)\}/);
    expect(KR).toMatch(/\{erklAuf && <span className="rq-hint km-block">\{tt\(lead\)\} \{tt\("Den Posteingang der Mitarbeiter lesen alle Büro-Profile, jede Nachricht mit Thema\."\)\}/);
  });
  it("⑤ capture de prod de le propriétaire (téléphone) : en vue liste, .app est un bloc — la carte suit toute la liste, plus de chats sous la carte", () => {
    expect(CSS).toContain('@media (max-width:720px),(max-height:520px) and (max-width:1000px){\n  #komm-maquette.teamapp:not([data-fluid]) .app[data-view="list"]{display:block}\n}');
  });
  it("⑥ ouvrir un fil fait tomber ses non-lus : le compte et la quittance portent le même id (dispoIch), en KV comme en tables", () => {
    expect(KT).toContain("const lesId = (postIch && postIch.id) || ich.kontoId || null;");
    expect(KT).toContain("useAbteilungPosteingang(ich.drole, lesId)");
    expect(KT).toContain("bsFaeden.map((f) => f.id), [bsFaeden]), lesId)");
    expect(KT).not.toContain("useAbteilungPosteingang(ich.drole, ich.kontoId");
    // DispoFaden (Postfach ET Baustelle) marque lu avec me.id = lesId
    expect(KT.split("me={{ id: (postIch && postIch.id) || ich.kontoId || null").length - 1).toBe(2);
    // le mécanisme : la quittance sous l'id A ne solde rien compté sous l'id B (le mutant d'avant)
    const messages = [{ id: "1", vonId: "ma-1", gelesenVon: ["dp-proprietaire"] }, { id: "2", vonId: "ma-1", gelesenVon: ["dp-proprietaire"] }];
    expect(chatBilanz({ messages }, "dp-proprietaire").ungelesen).toBe(0);
    expect(chatBilanz({ messages }, "uuid-konto").ungelesen).toBe(2);
    // mode tables : le Postfach lit le miroir KV — la quittance s'y pose aussi
    const R = readFileSync("src/modules/chat/repository.js", "utf8");
    expect(R).toMatch(/if \(error\) throw new Error\("alsGelesen: " \+ error\.message\);\n[^\n]*\n {4}await kv\.alsGelesen\(konvId, michId\)\.catch/);
  });
  it("⑦ capture de le propriétaire (Josan Gmbh Buro) : la miniature de l'en-tête garde le cadrage de la photo (cover), malgré le dégradé raccourci", () => {
    expect(CSS).toContain("#komm-maquette.teamapp #chead .who>.av{background:linear-gradient(");
    const i = CSS.indexOf("#komm-maquette.teamapp #chead .who>.av.km-av-foto,");
    expect(i).toBeGreaterThan(CSS.indexOf("#komm-maquette.teamapp #chead .who>.av{background:linear-gradient("));
    expect(CSS.slice(i, CSS.indexOf("}", i))).toContain("background-size:cover;background-position:center");
  });
});
