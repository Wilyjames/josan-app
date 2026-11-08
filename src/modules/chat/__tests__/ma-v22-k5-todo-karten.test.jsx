// ============================================================
//  07.11.2026 · MA v22 · B.k5 point 3 — les cartes « à faire » du chat MA.
//  ① chaque type de la maquette a ses boutons (Wortlaut team.html#ma) ;
//  ② la Checkliste dit ce qui part (« Senden (n von m erledigt) » / « abschließen ») ;
//  ③ Bestätigen / Ablehnen répondent par { ja } à la porte existante ;
//  ④ une carte va dans le fil qu'elle nomme, sinon dans son Abteilung ;
//  ⑤ le rendu : la carte, ses boutons ; sous Nur-Ansicht (viewAs), AUCUNE carte
//     (les RPC lisent le compte connecté, pas le Mitarbeiter regardé) ;
//  ⑥ aucune porte neuve : ni supabase, ni storage, ni roles ;
//  ⑦ « Bitte abholen » (décision B, option a) : le texte va dans le CHAMP du
//     fil, et part par le même envoi que tout message — désarmé sous Nur-Ansicht
//     et dans un fil archivé ; rien ne part sans le geste de la MA.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";

const K = await import("../maKanaele/todoKarten.js");
const { default: MaTodoKarten } = await import("../maKanaele/MaTodoKarten.jsx");
const lies = (p) => readFileSync(new URL(p, import.meta.url), "utf8");

const roh = (typ, extra = {}) => ({ id: "anf-" + typ, typ, von_name: "Eva Einsatz", details: { text: "Bitte bis Freitag" }, faelligkeit: { gruppe: "heute_morgen", etikett: "Heute" }, ...extra });
const labels = (k) => k.knoepfe.map((b) => b.label);

describe("MA v22 k5 · cartes à faire", () => {
  it("① les boutons de la maquette, par type", () => {
    expect(labels(K.anforderungKarte(roh("schicht_bestaetigen")))).toEqual(["Bestätigen", "Ablehnen"]);
    expect(labels(K.anforderungKarte(roh("tankbeleg_anfordern")))).toEqual(["Beleg jetzt senden"]);
    expect(labels(K.erklaerungKarte({ erklaerungId: "e1", titel: "Abweichung BS-014", frage: "Wie kam es dazu?" }))).toEqual(["Erklärung senden"]);
    expect(labels(K.rueckgabeKarte({ id: "p1", name: "Funkgerät", rueckgabeBis: "2026-11-12" }))).toEqual(["Jetzt zurückbringen", "Bitte abholen"]);
    expect(labels(K.nachweisKarte({ id: "n1", titel: "G25 erneuern" }))).toEqual(["Nachweise hochladen"]);
    expect(K.anforderungKarte(roh("tankbeleg_anfordern")).knoepfe[0].ziel).toBe("tank");
    expect(K.erklaerungKarte({ erklaerungId: "e1", antwortAm: "2026-11-01" }), "déjà répondu : plus de carte").toBeNull();
    expect(K.anforderungKarte({ id: "x", typ: "inconnu" })).toBeNull();
  });

  it("② la Checkliste dit ce qui part", () => {
    const k = K.anforderungKarte(roh("checkliste", { details: { punkte: ["Absperrung", "Schilder", "Foto"] }, antwort: { punkte: [0] } }));
    expect(k.punkte).toHaveLength(3);
    expect(k.erledigtePunkte).toEqual([0]);
    expect(K.checklisteKnopf(k, [0]).label).toBe("Senden (1 von 3 erledigt)");
    expect(K.checklisteKnopf(k, [0, 1, 2]).label).toBe("Checkliste abschließen");
    expect(K.checklisteKnopf(k, [0, 0, 9]).label, "doublons et hors liste ne comptent pas").toBe("Senden (1 von 3 erledigt)");
  });

  it("③ Bestätigen / Ablehnen répondent par { ja }", () => {
    const [ja, nein] = K.anforderungKarte(roh("schicht_bestaetigen")).knoepfe;
    expect(ja.antwort).toEqual({ ja: true });
    expect(nein.antwort).toEqual({ ja: false });
  });

  it("④ le fil nommé d'abord, sinon l'Abteilung", () => {
    const a = K.anforderungKarte(roh("checkliste", { details: { konv: "s_bs014", punkte: ["x"] } }));
    const b = K.anforderungKarte(roh("tankbeleg_anfordern"));
    expect(K.kartenFuerFaden([a, b], { konvId: "s_bs014" }).map((x) => x.id)).toEqual([a.id]);
    expect(K.kartenFuerFaden([a, b], { konvId: "a_kraftstoff_x", abteilung: "kraftstoff" }).map((x) => x.id)).toEqual([b.id]);
    expect(K.kartenFuerFaden([a, b], { konvId: "a_lohn_x", abteilung: "lohn" })).toEqual([]);
  });

  it("⑤ le rendu, et rien à répondre sous Nur-Ansicht", () => {
    const karten = [K.anforderungKarte(roh("schicht_bestaetigen"))];
    const html = renderToStaticMarkup(<MaTodoKarten anfang={karten} abteilung="einsatzleitung" />);
    expect(html).toContain('data-anker="team.ma.todo-karte"');
    expect(html).toContain("Schicht bestätigen");
    expect(html).toContain("Bestätigen");
    expect(html).toContain("Ablehnen");
    // Nur-Ansicht (= viewAs) : les lectures sont celles du compte CONNECTÉ (auth.uid()),
    // pas du Mitarbeiter regardé — aucune carte n'est montrée (garde de B.dispo, hbq8).
    expect(renderToStaticMarkup(<MaTodoKarten anfang={karten} abteilung="einsatzleitung" nurLesen />)).toBe("");
    expect(renderToStaticMarkup(<MaTodoKarten anfang={karten} abteilung="lohn" />)).toBe("");
  });

  it("⑥ aucune porte neuve ; « Bitte abholen » sans bouton", () => {
    for (const f of ["../maKanaele/todoKarten.js", "../maKanaele/MaTodoKarten.jsx"]) {
      expect(lies(f)).not.toMatch(/from "[^"]*(supabase|storage|roles)[^"]*"/);
      expect(lies(f)).not.toMatch(/\.rpc\(|sSet\(/);
    }
    expect(lies("../maKanaele/MaTodoKarten.jsx")).toMatch(/repo\.antworten\(k\.id, a\)/);
  });

  it("⑦ « Bitte abholen » : un début de message dans le champ, le même envoi, les mêmes gardes", () => {
    const b = K.rueckgabeKarte({ id: "p1", name: "Funkgerät DP4400", rueckgabeBis: "2026-11-12" }).knoepfe[1];
    expect(b.vorlage).toBe("Bitte abholen: Funkgerät DP4400");
    expect(b.antwort, "aucune réponse serveur directe").toBeUndefined();
    expect(b.ziel).toBeUndefined();
    const fil = lies("../components/MaChatSchichten.jsx");
    // le texte va dans le champ du fil (setTxt) — désarmé sous Nur-Ansicht et en archive
    expect(fil).toContain("onVorlage={nurLesen || archiviert ? null : (v) => setTxt(v)}");
    // l'envoi reste LE MÊME : un seul `senden`, qui garde nurLesen et archiviert comme avant
    expect(fil.match(/const senden = async/g) || []).toHaveLength(1);
    expect(fil).toContain("if (nurLesen || (!t && !anhang) || archiviert || busy) return;");
    const karte = lies("../maKanaele/MaTodoKarten.jsx");
    expect(karte).toMatch(/b\.vorlage \? onVorlage && onVorlage\(b\.vorlage\)/);
    // sous Nur-Ansicht, aucun bouton n'est monté du tout
    const k = { ...K.rueckgabeKarte({ id: "p1", name: "x", rueckgabeBis: "2026-11-12" }), abteilung: "material" };
    expect(renderToStaticMarkup(<MaTodoKarten anfang={[k]} abteilung="material" nurLesen />)).not.toContain("Bitte abholen</button>");
    expect(renderToStaticMarkup(<MaTodoKarten anfang={[k]} abteilung="material" />)).toContain("Bitte abholen</button>");
  });
});
