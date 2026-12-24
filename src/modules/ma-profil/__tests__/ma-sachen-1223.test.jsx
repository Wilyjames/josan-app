// MA-3 · MEINE SACHEN · 23.12.2026 — ce que le Mitarbeiter a vu de faux dans l'app montée (360 px, monde inventé), rouge sur 630a1ddafe2.
import { describe, it, expect, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { NICHTS_GEAENDERT_TEXT, meldungTag, pushGrundText } from "../profilTexte1223.js";
import { antragWorum, sonstigeKurz } from "../../antraege/sonstigeKurz.js";
import { bereichTreffer, karteZeigen, SUCH_BEREICHE } from "../../ma-suche/bereiche.js";
import { maAuOffen } from "../../abwesenheit/maAu.js";
import { unlesbarText } from "../../maB3/tankBeleg.js";
import { SEITEN } from "../../../lib/tutorial/seiten.js";

let antwort = async () => ({ data: null, error: null });
vi.mock("../../../supabase.js", () => ({ supabase: { rpc: () => antwort() } }));
vi.mock("../../../lib/storage.js", async (o) => ({ ...(await o()), DEMO: false, istGlobalDemo: () => false, istTeamModus: () => true }));
let laden = { antraege: [], laedt: false };
vi.mock("../../antraege/hooks.js", async (o) => ({ ...(await o()), useSonstigeAntraege: () => laden }));

const SRC = join(import.meta.dirname, "../../..");
const lies = (p) => readFileSync(join(SRC, p), "utf8");
const PROFIL = lies("modules/ma-profil/ProfilMaquette.jsx");
const LEUTE = [{ id: "a", name: "Kira Vorlage" }, { id: "b", name: "Elif Übungsberg" }];
const V = { id: "v1", typ: "vorschuss", mitarbeiterId: "a", betrag: 1250.5, status: "beantragt", createdAt: "2026-12-22T23:30:00.000Z" };
const T = { id: "t1", typ: "tausch", mitarbeiterId: "a", name: "Kira Vorlage", zielMitarbeiterId: "b", status: "kollege", schichtRef: { label: "Mi 23.12.2026 · Beispielhausen Bf · 07:00" }, createdAt: "2026-12-23T09:00:00.000Z" };

describe("Profil : chaque bouton répond, chaque ligne se comprend", () => {
  it("« Meine Meldungen » : la date d'une Panne, rangée en texte, s'affiche", () => {
    expect(meldungTag("2026-12-23")).toBe("23.12.2026"); expect(meldungTag("")).toBe("—");
    expect(PROFIL).toContain("meldungTag(");
  });
  it("« Speichern » sans changement répond, pour les quatre cartes", () => {
    for (const f of ["saveStart", "saveTel", "saveGeb", "saveNotfall"]) expect(PROFIL.split(`const ${f} = `)[1].split("\n  };")[0].slice(0, 900), f).toContain("return nichtsGeaendert()");
    expect(NICHTS_GEAENDERT_TEXT).toMatch(/Nichts geändert/);
  });
  it("Push : chaque refus dit pourquoi, et rien de technique", () => {
    const t = ["verweigert", "unsupported", "kein_schluessel", "irgendwas"].map(pushGrundText);
    expect(new Set(t).size).toBe(4);
    for (const x of t) { expect(x.length).toBeGreaterThan(30); expect(x).not.toMatch(/VAPID|Service.?Worker|kein_|fehlgeschlagen/i); }
    expect(PROFIL).toContain("pushGrundText(");
  });
  it("Unterkunft : des mots devant les valeurs, plus d'emoji ; le bouton d'aide dit ce qu'il fait", () => {
    const uk = PROFIL.slice(PROFIL.indexOf('id="pf-unterk"'));
    for (const w of ["Zeitraum", "Adresse", "Kontakt", "Baustelle"]) expect(uk, w).toContain(w);
    expect(PROFIL).toContain('data-anker="ma-profil-tutorial" onClick={onTutorial}>{tt("Ersteinrichtung ansehen (erste Anmeldung)")}');   // 24.12 : le Chef veut les écrans du 22.12, le nom d'avant est revenu
  });
});

it("Fahrgemeinschaft : « Absagen bitte MIT Grund » seulement là où il y a un bouton pour absagen", () => {
  expect(PROFIL).toMatch(/fgMeine\.length \|\| nurLesen \? "Mit wem du fährst[^"]*Absagen bitte MIT Grund[^"]*" : "[^"]*Schreib der Disposition im Team\."/);
});

describe("Meine Dokumente : une lecture tombée se dit", () => {
  it("erreur du serveur → « unlesbar » ; porte pas posée → pas de section ; sans l'option, comme avant", async () => {
    const { meineDokumente, DOK_UNLESBAR } = await import("../meineDokumente.js");
    antwort = async () => ({ data: null, error: { code: "57014" } });
    expect(await meineDokumente({ fehlerZeigen: true })).toBe(DOK_UNLESBAR); expect(await meineDokumente()).toBe(null);
    antwort = async () => ({ data: null, error: { code: "42883" } }); expect(await meineDokumente({ fehlerZeigen: true })).toBe(null);
    antwort = async () => ({ data: [], error: null }); expect(await meineDokumente({ fehlerZeigen: true })).toEqual([]);
    antwort = async () => { throw new Error("Netz"); }; expect(await meineDokumente({ fehlerZeigen: true })).toBe(DOK_UNLESBAR);
    expect(PROFIL).toMatch(/import \{ meineDokumente, DOK_UNLESBAR \}/); expect(PROFIL).toContain("meineDok === DOK_UNLESBAR");
  });
});

describe("Anträge : Vorschuss et Tausch se voient", () => {
  const zeige = async (meId) => { const { default: K } = await import("../../antraege/components/MaSonstigeKurz.jsx"); return renderToStaticMarkup(createElement(K, { me: { id: meId }, mitarbeiter: LEUTE, onOeffnen: () => {}, leer: createElement("p", null, "Noch keine Anträge.") })); };
  it("un Vorschuss envoyé remplace « Noch keine Anträge. » ; le jour est celui de Berlin", async () => {
    laden = { antraege: [V], laedt: false }; const h = await zeige("a");
    expect(h).not.toContain("Noch keine Anträge."); expect(h).toContain("Vorschuss"); expect(h.replace(/\u00a0/g, " ")).toContain("1.250,50 €"); expect(h).toContain("von dir gestellt am 23.12.2026");
  });
  it("rien → la phrase vide ; pendant la lecture → jamais un faux « keine »", async () => {
    laden = { antraege: [], laedt: false }; expect(await zeige("a")).toContain("Noch keine Anträge.");
    laden = { antraege: [], laedt: true }; expect(await zeige("a")).not.toContain("Noch keine Anträge.");
  });
  it("un Tausch dit la Schicht et le collègue ; le collègue voit la demande qui l'attend ; un tiers ne voit rien", () => {
    expect(antragWorum(T, LEUTE)).toBe("Mi 23.12.2026 · Beispielhausen Bf · 07:00 · mit Elif Übungsberg · von dir gestellt am 23.12.2026");
    expect(sonstigeKurz([T], "b", LEUTE)[0]).toMatchObject({ titel: "Tausch-Anfrage an dich", knopf: "Antworten" });
    expect(sonstigeKurz([T, V], "c", LEUTE)).toEqual([]);
  });
  it("une Krankmeldung retirée ne demande plus d'AU", () => {
    const k = { typ: "krank", von: "2027-01-04", bis: "2027-01-05", status: "eingereicht" };
    expect(maAuOffen(k)).toBe(true); expect(maAuOffen({ ...k, status: "storniert" })).toBe(false); expect(maAuOffen({ ...k, status: "genehmigt" })).toBe(true);
  });
  it("le message rouge part quand le champ est corrigé (Urlaub, Krank) ; pas de champ de fichier natif", () => {
    expect(lies("legacy/App.jsx")).toContain('useEffect(()=>{setFehler("");},[von,bis,detail,betrag]);');
    expect(lies("modules/ma-einreichen/MaC2Antrag.jsx")).toContain('setFeld([]); setFehler("");');
    expect(lies("modules/antraege/components/MaSonstigeAntraege.jsx")).toContain('"Foto / PDF auswählen"');
  });
});

describe("Aucun mot technique à l'écran du Mitarbeiter", () => {
  it("Push au Plan : la cause en mots simples, jamais le code entre parenthèses", () => {
    const plan = lies("modules/ma/MaPlan.jsx"); expect(plan).toContain("tt(pushGrundText(r.grund))"); expect(plan).not.toMatch(/"\s*\("\s*\+\s*r\.grund/);
  });
  it("Kamera : les deux scans du Mitarbeiter ne montrent pas « (NotFoundError) » ; le bureau garde le code", () => {
    for (const f of ["modules/maB3/MaterialMa.jsx", "modules/material/components/MaterialMaBereich.jsx"]) expect(lies(f), f).toContain("<MaterialScan einfach");
    expect(lies("modules/material/components/MaterialScan.jsx")).toContain("kameraFehler.code && !einfach"); expect(lies("modules/material/components/MaterialVerfolgung.jsx")).not.toContain("<MaterialScan einfach");
  });
  it("Material nicht erhalten : plus d'« Eigentum der Maßnahme nicht gelesen » ni de « Zelle »", () => {
    expect(lies("lib/entscheidungen.js")).not.toMatch(/Eigentum der Maßnahme nicht gelesen|Zusatz der Zelle wurde nicht gelesen/);
  });
});

describe("Tankbeleg : un montant illisible se dit simplement, et la phrase part une fois le montant saisi", () => {
  it("un Beleg, plusieurs Belege, rien", () => {
    expect(unlesbarText(1, 1, true)).toBe("Der Betrag auf dem Beleg ist nicht lesbar. Bitte trag ihn selbst ein."); expect(unlesbarText(1, 1, false)).toBe("");
    expect(unlesbarText(1, 3, false)).toContain("prüfe die Summe"); expect(unlesbarText(0, 2, true)).toBe("");
    const b = lies("modules/maB3/TankBlattBeleg.jsx"); expect(b).not.toContain("Datei(en)"); expect(b).toContain("ocrNichtGelesen: ungelesen");
  });
});
describe("Vorschuss ohne Netz", () => {
  it("la ligne dit « wartet auf Netz » comme les autres demandes", () => { expect(lies("modules/antraege/components/MaSonstigeKurz.jsx")).toContain('<WartetAufNetz schluessel="state:sonstige_antraege" id={z.id} liste="antraege">'); });
});

describe("Suche : les écrans du Mitarbeiter se trouvent", () => {
  it.each([["Urlaub", "Urlaub beantragen"], ["tank", "Kraftstoff"], ["Lohn", "Meine Lohnabrechnungen"], ["passw", "Passwort ändern"], ["Krank", "Krankmeldung"], ["unterkunft", "Meine Unterkunft"]])("« %s » trouve %s", (q, titel) => {
    expect(bereichTreffer(q).map((x) => x.titel)).toContain(titel);
  });
  it("une lettre ou un mot inconnu ne rend rien ; chaque carte citée existe au Profil", () => {
    expect(bereichTreffer("u")).toEqual([]); expect(bereichTreffer("xyzqq")).toEqual([]);
    for (const b of SUCH_BEREICHE) if (b.ziel && b.ziel.karte) expect(PROFIL, b.ziel.karte).toContain(`"${b.ziel.karte}"`);
  });
  it("la carte arrive en retard : on l'attend, puis on s'arrête", () => {
    const el = { scrollIntoView: vi.fn() }; let n = 0; karteZeigen("x", { doc: { getElementById: () => (++n > 2 ? el : null) }, planer: (f) => f() }); expect(el.scrollIntoView).toHaveBeenCalledTimes(1);
    let m = 0; karteZeigen("x", { doc: { getElementById: () => (m++, null) }, planer: (f) => f(), versuche: 3 }); expect(m).toBe(4);
  });
});

describe("Tutorial : chaque écran du Mitarbeiter a son texte", () => {
  it.each(["stunden", "chat", "tank", "material", "antr", "profil"])("ma:%s", (k) => {
    const t = SEITEN["ma:" + k]; expect(t.schritte.length).toBeGreaterThan(3); expect(JSON.stringify(t)).not.toContain("Ein Bereich dieser Seite");
  });
});
