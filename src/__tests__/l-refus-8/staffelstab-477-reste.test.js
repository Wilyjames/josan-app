// ============================================================
//  L-REFUS-8 · 2 (12.11.2026) — deux restes nommés de 477 (docs/AUTOPILOT/
//  NOTIFIKATION-477/AUDIT.md §3.4 et §7 n°3 ; docs/AUDIT-1111/komm.md:162-163).
//   S1  477-3.4.2b : une question de Lohn va d'abord à la Lohnbuchhaltung,
//       pas à la Geschäftsführung ; l'Administrator reste dernier ;
//   S2  le responsable nommé par la file reste premier ;
//   S3  477-7.3 : avec le compte du demandeur, la réponse va à CE compte
//       (`konto:<id>`) — un collègue du même profil ne la reçoit pas ;
//   S4  sans compte (question d'avant) : au profil, comme avant.
// ============================================================
import { describe, it, expect } from "vitest";
import { traegerFuer, relaisVorschlagen, relaisAntworten } from "../../lib/assistent/staffelstab.js";
import { passtZuWho } from "../../modules/notifications/logic.js";

const frage = (opt = {}) => relaisVorschlagen(null, { profil: "einsatzleiter", refus: { code: "kein_recht" }, ansicht: "lohn", frage: "Wie hoch ist der Lohn im Oktober?", ...opt });

describe("S1 · le métier avant la direction", () => {
  it("lohn : Lohnbuchhaltung en tête, Geschäftsführung après, Administrator dernier", () => {
    const an = traegerFuer({ ansicht: "lohn", profil: "einsatzleiter" });
    expect(an[0]).toBe("lohn");
    expect(an.indexOf("lohn")).toBeLessThan(an.indexOf("chefin"));
    expect(an[an.length - 1]).toBe("master");
  });
  it("la question part chez la Lohnbuchhaltung", () => {
    expect(frage().meldung.an).toBe("dispo:lohn");
  });
});

describe("S2 · le responsable nommé reste premier", () => {
  it("besitzer = chefin → chefin, puis le métier", () => {
    const an = traegerFuer({ ansicht: "lohn", besitzer: "chefin", profil: "einsatzleiter" });
    expect(an.slice(0, 2)).toEqual(["chefin", "lohn"]);
  });
});

describe("S3 · la réponse va au compte qui a demandé", () => {
  it("konto:<id>, reçue par ce compte seul", () => {
    const v = frage({ konto: "konto-a" });
    const r = relaisAntworten(v.meldung, "1.234 €", { profil: "lohn" });
    expect(r.an).toBe("konto:konto-a");
    expect(passtZuWho(r, { art: "dispo", drole: "einsatzleiter", kontoId: "konto-a" })).toBe(true);
    expect(passtZuWho(r, { art: "dispo", drole: "einsatzleiter", kontoId: "konto-b" })).toBe(false);
  });
});

describe("S4 · sans compte : au profil, comme avant", () => {
  it("dispo:<profil>", () => {
    const r = relaisAntworten(frage().meldung, "1.234 €", { profil: "lohn" });
    expect(r.an).toBe("dispo:einsatzleiter");
  });
});
