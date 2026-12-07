// ============================================================
//  HOTFIX TANKBELEG · 07.12.2026 — le téléversement des Tankbelege.
//
//  H1 : la préparation des photos (prepFile) prenait du temps et le bouton
//       d'envoi n'était bloqué que par `busy` : envoyer pendant la
//       préparation faisait partir la demande SANS pièce, puis les fichiers
//       préparés tombaient dans le brouillon suivant. MeineAnfragen ajoutait
//       en plus `[...fotos, ...neue]` sur un état périmé.
//  H2 : un seul fichier refusé (HEIC illisible, PDF trop gros) annulait toute
//       la sélection, et le toast montrait `err.message` sans tt().
//  H4 : sur réseau faible (navigator.onLine vrai), saveFile attendait 30 s
//       PAR fichier puis levait une erreur technique ; Fuhrpark (fotoAnhang)
//       bascule déjà dans la file hors ligne après la première coupure.
//  Données inventées ; aucun réseau.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const lade = async (p) => { try { return await import(/* @vite-ignore */ p); } catch { return {}; } };
const quelle = (p) => readFileSync(fileURLToPath(new URL(p, import.meta.url)), "utf8");
const ANFRAGE = quelle("../components/KraftstoffAnfrage.jsx");
const MEINE = quelle("../components/MeineAnfragen.jsx");

const datei = (name) => ({ name, type: name.endsWith(".pdf") ? "application/pdf" : "image/jpeg" });
const UNLESBAR = "Foto konnte nicht gelesen werden — bitte als JPG/PNG (Kamera: „Maximale Kompatibilität“) oder als PDF senden";
const prep = async (f) => {
  if (f.name.endsWith(".heic")) throw new Error(UNLESBAR);
  if (f.name === "gross.pdf") throw new Error("Datei zu groß (max. ~2,5 MB)");
  return { name: f.name, type: f.type, data: "data:x;base64,AA" };
};
const zustand = (s0) => { let s = s0; const set = (f) => { s = typeof f === "function" ? f(s) : f; }; return { set, get: () => s }; };

describe("HOTFIX TANKBELEG 07.12 — H2 : un fichier refusé n'annule plus la sélection", () => {
  it("① les fichiers valides restent, le refusé est nommé avec sa raison", async () => {
    const { dateienVorbereiten } = await lade("../belegAuswahl.js");
    expect(typeof dateienVorbereiten, "dateienVorbereiten fehlt").toBe("function");
    const r = await dateienVorbereiten([datei("a.jpg"), datei("b.heic"), datei("c.pdf"), datei("gross.pdf")], prep);
    expect(r.neue.map((d) => d.name)).toEqual(["a.jpg", "c.pdf"]);
    expect(r.abgelehnt).toEqual([{ name: "b.heic", grund: UNLESBAR }, { name: "gross.pdf", grund: "Datei zu groß (max. ~2,5 MB)" }]);
  });

  it("② le mot du refus passe par tt() et nomme chaque fichier", async () => {
    const { ablehnungText } = await lade("../belegAuswahl.js");
    expect(typeof ablehnungText, "ablehnungText fehlt").toBe("function");
    const uebersetzen = vi.fn((x) => x);
    const t = ablehnungText([{ name: "b.heic", grund: UNLESBAR }], uebersetzen);
    expect(t).toContain("b.heic");
    expect(t).toContain(UNLESBAR);
    expect(uebersetzen).toHaveBeenCalledWith(UNLESBAR);
    expect(ablehnungText([], uebersetzen)).toBe("");
  });
});

describe("HOTFIX TANKBELEG 07.12 — H1 : préparation, envoi et brouillon suivant", () => {
  it("③ deux sélections qui se chevauchent : mises à jour fonctionnelles, rien ne se perd", async () => {
    const { dateienAnhaengen } = await lade("../belegAuswahl.js");
    expect(typeof dateienAnhaengen, "dateienAnhaengen fehlt").toBe("function");
    const st = zustand([{ name: "alt.jpg" }]);
    let zuViele = 0;
    st.set((alt) => { const r = dateienAnhaengen(alt, [{ name: "x.jpg" }], 10); zuViele += r.zuViele; return r.liste; });
    st.set((alt) => { const r = dateienAnhaengen(alt, [{ name: "y.jpg" }], 10); zuViele += r.zuViele; return r.liste; });
    expect(st.get().map((d) => d.name)).toEqual(["alt.jpg", "x.jpg", "y.jpg"]);
    expect(zuViele).toBe(0);
    const voll = dateienAnhaengen(Array.from({ length: 9 }, (_, i) => ({ name: i + ".jpg" })), [{ name: "a" }, { name: "b" }], 10);
    expect(voll.liste).toHaveLength(10);
    expect(voll.zuViele).toBe(1);
  });

  it("④ des fichiers préparés pour un brouillon déjà envoyé sont ignorés", async () => {
    const { auswahlLauf } = await lade("../belegAuswahl.js");
    expect(typeof auswahlLauf, "auswahlLauf fehlt").toBe("function");
    const lauf = auswahlLauf();
    const vorher = lauf.ticket();
    expect(lauf.gueltig(vorher)).toBe(true);
    lauf.neuerEntwurf();   // la demande est partie
    expect(lauf.gueltig(vorher), "le brouillon suivant ne reçoit rien").toBe(false);
    expect(lauf.gueltig(lauf.ticket())).toBe(true);
  });

  it("⑤ l'envoi est bloqué tant qu'un fichier se prépare", async () => {
    const { belegSendenGesperrt, VORBEREITUNG_TEXT } = await lade("../belegAuswahl.js");
    expect(typeof belegSendenGesperrt, "belegSendenGesperrt fehlt").toBe("function");
    const fotos = [{ name: "a.jpg" }];
    expect(belegSendenGesperrt({ busy: false, gesendet: false, fotos, betrag: "12", vorbereitung: 1 })).toBe(true);
    expect(belegSendenGesperrt({ busy: false, gesendet: false, fotos, betrag: "12", vorbereitung: 0 })).toBe(false);
    expect(belegSendenGesperrt({ busy: false, gesendet: false, fotos: [], betrag: "12", vorbereitung: 0 })).toBe(true);
    expect(VORBEREITUNG_TEXT).toBe("Datei wird vorbereitet …");
  });
});

describe("HOTFIX TANKBELEG 07.12 — H4 : réseau faible, le motif de fotoAnhang", () => {
  const netzFehler = () => Object.assign(new Error("Schreiben hat nicht geantwortet: file:x"), { status: 408, frist: true });

  it("⑥ la première coupure bascule dans la file ; les suivants n'attendent plus 30 s chacun", async () => {
    const { dateienAblegen } = await lade("../belegAuswahl.js");
    expect(typeof dateienAblegen, "dateienAblegen fehlt").toBe("function");
    const ablegen = vi.fn(async (id) => { if (id === "f1") return { gespeichert: true }; return { gespeichert: false, ohneNetz: true }; });
    const warten = vi.fn(async () => true);
    const r = await dateienAblegen(["f1", "f2", "f3"], [{ data: "1" }, { data: "2" }, { data: "3" }], { ablegen, warten });
    expect(ablegen).toHaveBeenCalledTimes(2);   // f1 (ok) et f2 (coupure) — f3 va directement dans la file
    expect(warten.mock.calls.map((c) => c[0])).toEqual(["f2", "f3"]);
    expect(r).toEqual({ ids: ["f1", "f2", "f3"], wartend: 2, ohneNetz: false });
  });

  it("⑦ sans file (démo, poste seul) : seuls les fichiers partis gardent leur id, ohneNetz vrai", async () => {
    const { dateienAblegen } = await lade("../belegAuswahl.js");
    const ablegen = vi.fn(async (id) => (id === "f1" ? { gespeichert: true } : { gespeichert: false, ohneNetz: true }));
    const r = await dateienAblegen(["f1", "f2", "f3"], [{}, {}, {}], { ablegen, warten: async () => false });
    expect(r).toEqual({ ids: ["f1"], wartend: 0, ohneNetz: true });
  });

  it("⑧ un refus du serveur (pas une coupure) lève comme avant", async () => {
    const { dateienAblegen } = await lade("../belegAuswahl.js");
    const { anhangOderOhneNetz } = await lade("../../../lib/files.js");
    expect(typeof anhangOderOhneNetz).toBe("function");
    const ablegen = async () => { throw Object.assign(new Error("Keine Berechtigung"), { status: 403 }); };
    await expect(dateienAblegen(["f1"], [{}], { ablegen, warten: async () => true })).rejects.toThrow("Keine Berechtigung");
    expect(netzFehler().frist).toBe(true);
  });
});

describe("HOTFIX TANKBELEG 07.12 — câblage des deux écrans", () => {
  it("⑨ KraftstoffAnfrage : préparation par fichier, état vorbereitung, envoi bloqué, file réseau, aide", () => {
    expect(ANFRAGE).toMatch(/from "\.\.\/belegAuswahl\.js"/);
    expect(ANFRAGE).toMatch(/dateienVorbereiten\(/);
    expect(ANFRAGE, "le bouton d'envoi attend la préparation").toMatch(/disabled=\{busy \|\| !!tuevSperre \|\| vorbereitung > 0\}/);
    expect(ANFRAGE, "senden() refuse aussi pendant la préparation").toMatch(/if \(vorbereitung > 0\) \{ toast && toast\(tt\(VORBEREITUNG_TEXT\)/);
    expect(ANFRAGE).toMatch(/VORBEREITUNG_TEXT/);
    expect(ANFRAGE).toMatch(/dateienAblegen\(/);
    expect(ANFRAGE, "plus de saveFile direct dans senden").not.toMatch(/await saveFile\(/);
    expect(ANFRAGE, "plus de err.message brut").not.toMatch(/toast\(err\.message/);
    expect(ANFRAGE).toMatch(/lauf\.current\.neuerEntwurf\(\)/);
    expect(ANFRAGE).toMatch(/tt\(ANFRAGE_BELEG_HINWEIS\)/);
  });

  it("⑩ MeineAnfragen : plus d'état périmé, refus par fichier, file réseau", () => {
    expect(MEINE).toMatch(/from "\.\.\/belegAuswahl\.js"/);
    expect(MEINE, "état périmé").not.toMatch(/\[\.\.\.fotos, \.\.\.neue\]/);
    expect(MEINE, "plus de err.message brut").not.toMatch(/toast\(err\.message/);
    expect(MEINE, "Beleg senden attend la préparation").toMatch(/disabled=\{sendeKnopfGesperrt\(\{ busy, gesendet, fotos, betrag \}\) \|\| vorbereitung > 0\}/);
    expect(MEINE, "Nachreichen aussi").toMatch(/belegSendenGesperrt\(\{[^}]*vorbereitung/);
    expect(MEINE, "ajout fonctionnel").toMatch(/setFotos\(\(alt\) => \[\.\.\.alt, \.\.\.neue\]\)/);
    expect(MEINE).toMatch(/dateienAblegen\(/);
    expect(MEINE, "plus de saveFile direct").not.toMatch(/await saveFile\(/);
  });

  it("⑪ la phrase d'aide dit où va le Tankbeleg", async () => {
    const { ANFRAGE_BELEG_HINWEIS } = await lade("../belegAuswahl.js");
    expect(ANFRAGE_BELEG_HINWEIS).toMatch(/Tankbeleg/);
    expect(ANFRAGE_BELEG_HINWEIS).toMatch(/Meine Anfragen/);
  });
});
