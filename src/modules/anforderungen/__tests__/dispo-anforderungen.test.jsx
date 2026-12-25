// 08.11.2026 · KOMM-2 (a) tête 1 — « Anforderungen » dans Team (côté Dispo).
// Banc : la vue lit la réponse de team_anforderungen_lesen sans rien recalculer ;
// « Erinnern », « Alle Überfälligen erinnern », « Zurückziehen » (auteur seul) et
// « Neue Anforderung » passent par anforderungenRepository (RPC team_anforderung_*) ;
// Frist et destinataire sont exigés avant l'envoi ; le rail de Team montre le panneau
// sans App.jsx ; Anträge n'est pas dans le rail.
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { anforderungenAnsicht, anforderungZeile, anforderungenPastille, anforderungEntwurf, empfaengerWahl, fristIso } from "../dispoAnsicht.js";
import DispoAnforderungen from "../components/DispoAnforderungen.jsx";
import { TEAM_RAIL } from "../../dispoteam/teamRail.js";

const A = (id, o = {}) => ({ id, typ: "ln_anfordern", details: {}, gesamt: 3, erledigt: 1, ueberfaellig: 0, erinnert: 0, meine: true, von_name: "Lea",
  faelligkeit: { gruppe: "spaeter", etikett: "12.11.", ueberfaellig: false }, empfaenger: [], ...o });
const LESUNG = { jetzt: "2026-11-08T10:00:00Z", anforderungen: [
  A("a1", { ueberfaellig: 2, faelligkeit: { gruppe: "dringend", etikett: "Überfällig", ueberfaellig: true } }),
  A("a2", { typ: "tankbeleg_anfordern", faelligkeit: { gruppe: "heute_morgen", etikett: "morgen" }, meine: false }),
  A("a3", { erledigt: 3 }),
  A("a4", { zurueckgezogen_am: "2026-11-07T10:00:00Z" }),
  A("a5"),
] };

describe("KOMM-2 · Anforderungen — la vue lit le serveur", () => {
  it("une ligne : titre Dispo, « X von Y », étiquette du serveur, droits d'action", () => {
    const z = anforderungZeile(LESUNG.anforderungen[0]);
    expect(z).toMatchObject({ titel: "Leistungsnachweis anfordern", stand: "1 von 3", status: "ueberfaellig", etikett: "Überfällig", darfErinnern: true, darfZurueckziehen: true });
    expect(anforderungZeile(LESUNG.anforderungen[1]).darfZurueckziehen).toBe(false);    // pas l'auteur
    expect(anforderungZeile(LESUNG.anforderungen[2])).toMatchObject({ status: "erledigt", darfErinnern: false, etikett: "Erledigt" });
    expect(anforderungZeile(LESUNG.anforderungen[3])).toMatchObject({ status: "zurueckgezogen", darfErinnern: false, darfZurueckziehen: false });
  });
  it("ordre du serveur gardé ; offen d'abord, erledigt/zurückgezogen à part ; filtres et compteurs", () => {
    const v = anforderungenAnsicht(LESUNG);
    expect(v.offen.map((z) => z.id)).toEqual(["a1", "a2", "a5"]);
    expect(v.erledigt.map((z) => z.id)).toEqual(["a3", "a4"]);
    expect(v.zaehler).toEqual({ alle: 3, ueberfaellig: 1, bald: 2 });
    expect(v.ueberfaelligIds).toEqual(["a1"]);
    expect(anforderungenAnsicht(LESUNG, "ueberfaellig").offen.map((z) => z.id)).toEqual(["a1"]);
    expect(anforderungenAnsicht(LESUNG, "bald").offen.map((z) => z.id)).toEqual(["a1", "a2"]);
    expect(anforderungenAnsicht(LESUNG, "bald").erledigt).toEqual([]);
    expect(anforderungenPastille(LESUNG)).toBe(1);
    expect(anforderungenAnsicht(null).offen).toEqual([]);
  });
});

describe("KOMM-2 · Neue Anforderung — ce qui manque est dit avant l'envoi", () => {
  it("Frist et destinataire obligatoires ; type connu", () => {
    expect(anforderungEntwurf({ typ: "ln_anfordern", fristLokal: "", maIds: [] }, "x").fehler).toEqual(["Frist ist Pflicht", "Mindestens einen Mitarbeiter wählen"]);
    expect(anforderungEntwurf({ typ: "quatsch", fristLokal: "2026-11-10T12:00", maIds: ["m1"] }, "x").fehler).toEqual(["Typ wählen"]);
  });
  it("la demande : ids « ma:<id> » sans doublon, Frist ISO, Hinweis seulement s'il est écrit", () => {
    const { fehler, anfrage } = anforderungEntwurf({ typ: "ln_anfordern", fristLokal: "2026-11-10T12:00", maIds: ["m1", "m2", "m1"], text: "  BS-014  " }, "anf-1");
    expect(fehler).toEqual([]);
    expect(anfrage).toEqual({ id: "anf-1", typ: "ln_anfordern", frist: fristIso("2026-11-10T12:00"), an: ["ma:m1", "ma:m2"], details: { text: "BS-014" } });
    expect(anforderungEntwurf({ typ: "ln_anfordern", fristLokal: "2026-11-10T12:00", maIds: ["m1"] }, "a").anfrage.details).toEqual({});
  });
  it("Checkliste : au moins un point, un par ligne", () => {
    expect(anforderungEntwurf({ typ: "checkliste", fristLokal: "2026-11-10T12:00", maIds: ["m1"], punkte: " \n " }, "a").fehler).toEqual(["Checkliste: mindestens ein Punkt"]);
    expect(anforderungEntwurf({ typ: "checkliste", fristLokal: "2026-11-10T12:00", maIds: ["m1"], punkte: "Warnweste\n\n Absperrung " }, "a").anfrage.details.punkte).toEqual(["Warnweste", "Absperrung"]);
  });
  it("destinataires : Mitarbeiter actifs, triés, recherche", () => {
    const ma = [{ id: "2", name: "Zora" }, { id: "1", name: "Ali" }, { id: "3", name: "Ben", aktiv: false }, { id: "4", name: "Ömer", ausgetreten: true }, { name: "ohne Id" }];
    expect(empfaengerWahl(ma).map((m) => m.name)).toEqual(["Ali", "Zora"]);
    expect(empfaengerWahl(ma, "zo").map((m) => m.id)).toEqual(["2"]);
    expect(empfaengerWahl(null)).toEqual([]);
    expect(fristIso("nimmer")).toBe("");
  });
});

describe("KOMM-2 · le panneau et le rail", () => {
  it("le panneau se peint sans lecture (attente), sans bouton en lecture seule", () => {
    const repo = { lesen: () => new Promise(() => {}) };
    expect(renderToStaticMarkup(<DispoAnforderungen repo={repo} />)).toContain("team.anforderung.neu.auf");
    expect(renderToStaticMarkup(<DispoAnforderungen repo={repo} nurLesen />)).not.toContain("team.anforderung.neu.auf");
  });
  it("la porte : chaque geste passe par anforderungenRepository (RPC team_anforderung_*)", () => {
    const src = readFileSync("src/modules/anforderungen/components/DispoAnforderungen.jsx", "utf8");
    for (const g of ["repo.lesen(", "repo.erinnern(", "repo.zurueckziehen(", "repo.stellen("]) expect(src, g).toContain(g);
    expect(src).not.toMatch(/supabase/);
  });
  it("le rail de Team : Chats puis Anforderungen, jamais Anträge ; aucune ligne d'App.jsx", () => {
    expect(TEAM_RAIL.map((r) => r.k)).toEqual(["chats", "aufgaben", "anforderungen"]);
    expect(TEAM_RAIL.some((r) => /antr/i.test(r.k))).toBe(false);
    const app = readFileSync("src/legacy/App.jsx", "utf8");
    expect(app).not.toContain("DispoAnforderungen");
    // K1 → KOMM-DESIGN (maquette de Proprietaire, 08.11) : le rail est celui de la maquette (nav.rail de team-app.html),
    // le panneau « Anforderung » prend la place de la liste (colonne .left), jamais au-dessus du chat.
    const chat = readFileSync("src/modules/dispoteam/komm/KommTeam.jsx", "utf8");
    expect(chat).toContain('<nav className="rail" id="rail"');
    expect(chat).toContain('{rb("outbox", "Anforderungen", null, "Anforderung")}');
    expect(chat).toMatch(/panel === "outbox"\) links = [\s\S]*<DispoAnforderungen /);
    // A 08.11 : depuis le plein écran de Team (KOMM-11 a979ba37bb, décision de Proprietaire), la colonne porte d'abord la
    // barre « Zurück » + pastilles, puis la même liste.
    expect(chat).toContain('<aside className="left" id="left" aria-label={tt("Chats")}>{fadenVonAussen ? null : <VollbildLeiste />}{links}</aside>');   // 25.12 (zwilling:team_1225, AUS) : à côté de la ville, « Zurück » appartient à la colonne
  });
});
