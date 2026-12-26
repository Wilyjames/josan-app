// 08.11.2026 · LAUF 4 · B2 — le groupe BRANCHÉ (TeamGruppe.jsx, généré depuis le brut) : ce que l'écran dit.
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import TeamGruppe, { SCHREIBEN_GRUND } from "../TeamGruppe.jsx";
import { maGruppeAnsicht, tagPille, kuerzelVon, verlassenVerfuegbar, VERLASSEN_FEHLT, VERLASSEN_UNTERWEISUNG } from "../maGruppeAnsicht.js";
import { verlassenGeste } from "../useMaGruppe.js";
import { SEED_GRUPPE_LESEN } from "../seedPalette.maTeamB2.js";

const JETZT = "2026-11-08T06:42:00Z"; // 07:42 à Berlin, l'heure des vues de référence
const html = (g, props = {}) => renderToStaticMarkup(<TeamGruppe ansicht={maGruppeAnsicht(g, { jetzt: JETZT })} {...props} />);

describe("TeamGruppe branché", () => {
  it("en-tête, pastille du jour, heure de Berlin, carte Unterweisung et son bouton", () => {
    const h = html(SEED_GRUPPE_LESEN);
    expect(h).toContain("Unterweisung Gleisbereich");
    expect(h).toContain("Gruppe · 6 Mitglieder");
    expect(h).toContain(">Gestern<");
    expect(h).toContain(">16:05<");
    expect(h).toContain("Unterweisung: Arbeiten im Gleisbereich");
    expect(h).toContain("Neue Regeln für Sperrpausen und Posten ab 09.11.");
    expect(h).toContain('data-a="w-todo"');
  });

  it("ne prête pas au MA la création du groupe : il y a été ajouté", () => {
    const h = html(SEED_GRUPPE_LESEN);
    expect(h).not.toContain("Du hast die Gruppe");
    expect(h).toContain("Du wurdest zur Gruppe „Unterweisung Gleisbereich“ hinzugefügt · Unterweisung");
  });

  it("G7 : la saisie est inactive en Unterweisung et dit pourquoi", () => {
    const h = html(SEED_GRUPPE_LESEN);
    expect(h).toContain('class="mx-ro"');
    expect(h).not.toContain("<input"); expect(h).not.toContain("<textarea"); // pas de champ de saisie du tout
    expect(h).toContain("Nur lesen · Unterweisung");
    expect(h).toContain(SCHREIBEN_GRUND);
  });

  it("une carte confirmée n'a plus de bouton, elle porte « bestätigt »", () => {
    const g = { ...SEED_GRUPPE_LESEN, nachrichten: [{ ...SEED_GRUPPE_LESEN.nachrichten[0], bestaetigt: true }] };
    const h = html(g);
    expect(h).not.toContain('data-a="w-todo"');
    expect(h).toContain("Gelesen &amp; verstanden · bestätigt");
  });

  it("le motif d'un geste refusé (viewAs) s'affiche ; la fiche Info n'existe que si elle est ouverte", () => {
    expect(html(SEED_GRUPPE_LESEN, { hinweis: "Nur lesen: Diese Ansicht bestätigt nichts." })).toContain("Diese Ansicht bestätigt nichts.");
    expect(html(SEED_GRUPPE_LESEN)).not.toContain('data-a="sheet"');
    const i = html(SEED_GRUPPE_LESEN, { infoOffen: true });
    expect(i).toContain('data-a="sheet"');
    expect(i).toContain("6 Mitglieder");
    const sheet = i.slice(i.indexOf(`data-a="sheet"`));
    expect(sheet.indexOf(">Du<")).toBeGreaterThan(0);
    expect(sheet.indexOf(">Du<")).toBeLessThan(sheet.indexOf(">Disposition<"));
    expect(i).toContain(">Verwalter<");
    expect(i).not.toMatch(/Geschäftsführung|Einsatzleitung|Sicherungsposten/); // aucun rôle inventé
  });

  it("« Gruppe verlassen » : inactif en Unterweisung (G7) ; ailleurs inactif tant que la RPC manque, actif quand elle est là", () => {
    const i = html(SEED_GRUPPE_LESEN, { infoOffen: true });
    expect(i).toMatch(/data-a="w-gleave"[^>]*aria-disabled="true"/);
    expect(i).toContain(`title="${VERLASSEN_UNTERWEISUNG}"`);
    const projekt = { ...SEED_GRUPPE_LESEN, typ: "projekt" };
    expect(maGruppeAnsicht(projekt).verlassen).toEqual({ aktiv: false, grund: VERLASSEN_FEHLT });
    expect(maGruppeAnsicht(projekt, { verlassenDa: true }).verlassen).toEqual({ aktiv: true, grund: null });
    expect(html(SEED_GRUPPE_LESEN, { infoOffen: true, verlassenHinweis: VERLASSEN_FEHLT })).toContain(`>${VERLASSEN_FEHLT}<`);
  });

  it("le geste « verlassen » : rien ne part en viewAs, en Unterweisung, ni sans la RPC ; sinon il part une fois", async () => {
    const rufe = [];
    const mit = { verlassen: async (id) => { rufe.push(id); } };
    const projekt = { ...SEED_GRUPPE_LESEN, typ: "projekt" };
    expect(await verlassenGeste({ server: mit, gruppe: projekt, nurLesen: true })).toMatchObject({ ok: false });
    expect(await verlassenGeste({ server: mit, gruppe: SEED_GRUPPE_LESEN })).toEqual({ ok: false, grund: VERLASSEN_UNTERWEISUNG });
    expect(await verlassenGeste({ server: {}, gruppe: projekt })).toEqual({ ok: false, grund: VERLASSEN_FEHLT });
    expect(rufe).toEqual([]);
    expect(verlassenVerfuegbar(mit)).toBe(true);
    expect(await verlassenGeste({ server: mit, gruppe: projekt })).toEqual({ ok: true });
    expect(rufe).toEqual(["g-unt"]);
  });

  it("un message retiré ne montre pas son texte", () => {
    const g = { ...SEED_GRUPPE_LESEN, nachrichten: [{ ...SEED_GRUPPE_LESEN.nachrichten[0], zurueckgezogen: true }] };
    const h = html(g);
    expect(h).toContain("Nachricht zurückgezogen");
    expect(h).not.toContain("Sperrpausen");
  });
});

describe("aides du modèle", () => {
  it("pastille du jour à Berlin, y compris autour de minuit", () => {
    expect(tagPille("2026-11-08T05:00:00Z", JETZT)).toBe("Heute");
    expect(tagPille("2026-11-07T23:30:00Z", JETZT)).toBe("Heute"); // 00:30 à Berlin le 08
    expect(tagPille("2026-11-07T22:30:00Z", JETZT)).toBe("Gestern"); // 23:30 à Berlin le 07
    expect(tagPille("2026-11-02T10:00:00Z", JETZT)).toBe("Montag");
    expect(tagPille("2026-10-01T10:00:00Z", JETZT)).toBe("01.10.2026");
    expect(tagPille("kaputt", JETZT)).toBe("");
  });
  it("sigles des avatars", () => {
    expect(kuerzelVon("MA-13")).toBe("13");
    expect(kuerzelVon("MA-4")).toBe("M4");
    expect(kuerzelVon("Disposition")).toBe("DI");
    expect(kuerzelVon("")).toBe("?");
  });
});
