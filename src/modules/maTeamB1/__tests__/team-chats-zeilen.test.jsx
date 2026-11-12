// 08.11.2026 · LAUF 4 · B1 — Team MA · « Chats » branché (CH-03/D1, CH-04, MT-06, D8/G7) :
// la liste vient des magasins de prod, dans la forme de leurs hooks (maBaustellen, useSchichtUnread,
// team_alle_lesen, team_gruppen meine, meineAbteilungsFaeden, msgs), et se rend dans la vue convertie.
import { ABTEILUNG_IKONEN } from "../../../lib/abteilungIkonen.js";
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { chatsZeilen, chatsZahlen, zeitWort } from "../chatsZeilen.js";
import TeamChats from "../TeamChats.jsx";

const JETZT = new Date("2026-11-09T09:00:00");
const EIN = {
  baustellen: [{ id: "k-bs014", baustelle: "BS-014 Nordring", archiviert: false }, { id: "k-bs021", baustelle: "BS-021 Hafenblock", archiviert: false },
    { id: "k-bs009", baustelle: "BS-009 Alt", archiviert: true }],
  unread: { "k-bs014": 1 },
  letzte: { "k-bs014": { von: "MA-17", text: "Signalhorn für Posten 2 fehlt noch.", ts: "2026-11-09T06:58:00" },
    "k-bs021": { von: "MA-7", text: "Ab Mo. seid ihr hier eingeplant.", ts: "2026-11-08T08:00:00" } },
  alle: { nachrichten: [{ id: "n1", text: "Verstanden, gebe ich an meine Kolonne weiter.", am: "2026-11-09T06:24:00", gelesen: false }] },
  gruppen: [{ id: "g1", name: "Unterweisung Gleisbereich", typ: "unterweisung", letzte: { text: "Unterweisung: Arbeiten im Gleisbereich", am: "2026-11-08T10:00:00" }, offen: 2 }],
  abtFaeden: [{ konvId: "abt-ln", abteilungId: "ln", abteilung: { id: "ln", label: "LN-Management" }, ungelesen: 1, letzteTs: "2026-11-08T12:00:00", letzterText: "Leistungsnachweis abgelehnt", letzterVon: "LN", vomBuero: true },
    { konvId: "abt-einsatz", abteilungId: "einsatzleitung", abteilung: { id: "einsatzleitung", label: "Einsatzleitung" }, ungelesen: 0, letzteTs: null, letzterText: "", letzterVon: "", vomBuero: false }],
  dispo: { maId: "ma13", msgs: [{ maId: "ma13", from: "dispo", text: "Verfügbarkeit für KW 47 melden", ts: "2026-11-09T07:10:00", rm: false }, { maId: "ma16", from: "dispo", text: "x", ts: "2026-11-09T08:00:00" }] },
  jetzt: JETZT,
};

describe("Team MA · Chats branché", () => {
  const z = chatsZeilen(EIN);
  // FIX-TEAM 09.11 · ORDRE DE LE PROPRIÉTAIRE (A 00:12Z), remplace l ordre de la maquette : d abord les fils Baustelle (plus recent en tete),
  // puis toutes les autres conversations par dernier message (sans message en dernier) ; l annuaire Abteilungen est a part.
  it("d'abord le chantier (Baustellen, plus récent en tête), puis les autres conversations par dernier message", () => {
    expect(z.map((x) => x.titel)).toEqual(["BS-014 Nordring", "BS-021 Hafenblock", "BS-009 Alt", "Disposition", "Alle Mitarbeiter", "LN-Management", "Unterweisung Gleisbereich", "Einsatzleitung"]);
  });
  it("aperçu, heure et non-lus viennent des magasins", () => {
    const by = Object.fromEntries(z.map((x) => [x.id, x]));
    expect(by["bau:k-bs014"]).toMatchObject({ vorschau: "MA-17: Signalhorn für Posten 2 fehlt noch.", zeit: "06:58", ungelesen: 1 });
    expect(by.alle).toMatchObject({ ungelesen: 1, dringend: true, zeit: "06:24" });
    expect(by["gruppe:g1"]).toMatchObject({ art: "unterweisung", ungelesen: 2, zeit: "Gestern" });   // G7 : les confirmations dues
    // FIX-TEAM 09.11 (ordre de le propriétaire) : la couleur et le pictogramme de LA table partagee, plus la teinte pale des initiales
    expect(by["abt:ln"]).toMatchObject({ vorschau: "Leistungsnachweis abgelehnt", farbe: ABTEILUNG_IKONEN.ln.farbe, ikone: ABTEILUNG_IKONEN.ln.pfad, motiv: "Dokument" });
    expect(by.dispo).toMatchObject({ ungelesen: 1, vorschau: "Verfügbarkeit für KW 47 melden" });   // msgs d'un autre MA : ignoré
    expect(chatsZahlen(z)).toEqual({ chats: 5, archiviert: 1 });
  });
  it("zeitWort : heure, Gestern, jour, date", () => {
    expect(zeitWort("2026-11-09T06:58:00", JETZT)).toBe("06:58");
    expect(zeitWort("2026-11-08T06:58:00", JETZT)).toBe("Gestern");
    expect(zeitWort("2026-11-03T06:58:00", JETZT)).toBe("Dienstag");
    expect(zeitWort("2026-11-02T10:00:00", JETZT)).toBe("02.11.");   // TRANCHÉ rev-mateam D2 : 7 jours → la date (avant B1-r5 « Montag », qui se lisait comme aujourd'hui)
    expect(zeitWort("2026-11-03T10:00:00", JETZT)).toBe("Dienstag");   // 6 jours : encore le nom du jour
    expect(zeitWort("2026-11-01T10:00:00", JETZT)).toBe("01.11.");
    expect(zeitWort("2026-10-20T06:58:00", JETZT)).toBe("20.10.");
    expect(zeitWort(null, JETZT)).toBe("");
  });
  it("la vue convertie rend les lignes, le héros et les compteurs ; rien de la démo", () => {
    const held = { konvId: "k-bs014", zeit: "07:00–16:00", titel: "BS-014 Nordring", ort: "Sakra · Gleis 3", offen: 13, ueberfaellig: 4, da: false, busy: false };
    const h = renderToStaticMarkup(<TeamChats zeilen={z} zahlen={{ ...chatsZahlen(z), fuerDich: 14, mitteilungen: 20 }} held={held} />);
    // FIX-TEAM 09.11 (décision A/le propriétaire : « ne montrer que les fils qui ont des messages ») : Einsatzleitung, sans message ni non-lu, n'est plus une ligne
    expect((h.match(/class="mx-trow( mx-team-unread)?"/g) || []).length).toBe(6);   // l'archivée n'est pas dans la liste
    expect(h).not.toMatch(/class="mx-trow[^"]*" data-a="w-open" data-v="abt:einsatzleitung"/);   // pas une ligne de conversation…
    expect(h).toMatch(/data-v="abt:einsatzleitung" data-verz="1"/);   // …mais dans l annuaire « Abteilungen » (ordre de le propriétaire)
    expect(h).toContain("Heute · 07:00–16:00");
    expect(h).toContain("4 überfällig");
    expect(h).toMatch(/Chats<i>5<\/i>/);
    expect(h).not.toContain("Demo:");
    expect(h).not.toContain("Qualitätsstelle");   // pas de ligne inventée
  });
  it("contre-preuve : sans données, aucune ligne et pas de héros", () => {
    const h = renderToStaticMarkup(<TeamChats />);
    expect(h).not.toMatch(/class="mx-trow[ "]/);
    expect(h).not.toContain("mx-hero");
  });
});
