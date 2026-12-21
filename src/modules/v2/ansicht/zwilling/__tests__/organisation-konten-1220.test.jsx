// P-INNEN-ORGANISATION · 20.12.2026 (ordre n°102, lot Organisation) — banc de fix:planspiel_innen_organisation_1220
// (organisationKonten1220.js, OrganisationEcht.jsx). DONNÉES INVENTÉES (scènes _profile15Szenen.jsx ; réponses RPC factices, aucun réseau).
//  ① AUS : le HTML des 9 scènes de V2Modi identique à l'octet à la prod d427e8be69 (empreintes fixtures/organisation-1220-aus.json,
//     calculées par CE banc sur d427e8be69, ORG_REFERENZ=1) ; clé illisible / « ein » / true = AUS ;
//  ② le calcul : nombre de comptes par profil ; profil absent de la réponse (lohn) → pas compté (« nicht gelesen », jamais 0) ;
//     réponse illisible / refus → null ; Personen, mehrfach, besetzt restent null ;
//  ③ PIÈGE : une réponse portant noms, e-mails, motifs d'absence, montants, villes → rien de tout cela dans les lignes ni dans le HTML ;
//  ④ la lecture : compte hors bureau (Mitarbeiter, sans profil) → AUCUN appel ; porte vide → null ; seule la RPC de l'écran Büro est appelée.
//  Le rendu AN dans le navigateur (l'effet qui lit) : organisation-konten-1220-browser.test.js.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { zeigen, SZENEN, PROFILE15 } from "./_profile15Szenen.jsx";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { akteurLeserSetzen } from "../../../../../lib/akteurKarte.js";
import { PROFIL_IDS } from "../../../arbeit/profile15.js";
import { organisationBild } from "../../../arbeit/organisation.js";

const SCHALTER = "fix:planspiel_innen_organisation_1220";
const REF = path.join(__dirname, "fixtures", "organisation-1220-aus.json");
const sha = (s) => crypto.createHash("sha256").update(s).digest("hex");
const stellen = (ms) => vi.setSystemTime(new Date(ms));
beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"] }); });
afterEach(() => { vi.useRealTimers(); schalterLeserSetzen(null); akteurLeserSetzen(null); });

const FALLE = ["FALLE-NAME-777", "falle777@example.invalid", "Krankheit-FALLE-777", "Kur-FALLE-777", "9.777,77", "Kassel-FALLE-777"];
const antwort = () => ({
  profile: [
    { profil: "chefin", konten: [{ id: "k-a", name: FALLE[0], email: FALLE[1] }], vertretung: "master", grund: FALLE[2] },
    { profil: "einsatzleiter", konten: [{ id: "k-b", name: FALLE[0] }, { id: "k-c", name: "—", motiv: FALLE[3] }, { id: "k-c" }], betrag: FALLE[4] },
    { profil: "verwaltung", konten: [], ort: FALLE[5] },
    { profil: "kraftstoff", konten: [{ id: "" }, null, { name: FALLE[0] }] },
  ],
  offen: [{ id: "f1", titel: FALLE[2], profile: ["chefin"], inhaber: [] }],
  abwesend: [{ person: "k-a", grund: FALLE[2] }],
});

describe("fix:planspiel_innen_organisation_1220", () => {
  it("① AUS (et clé illisible) : HTML des 9 scènes identique à l'octet à d427e8be69", async () => {
    const ist = {};
    for (const n of Object.keys(SZENEN)) ist[n] = sha(zeigen(n, { [PROFILE15]: "an" }, { stellen }));
    if (process.env.ORG_REFERENZ === "1") { fs.mkdirSync(path.dirname(REF), { recursive: true }); fs.writeFileSync(REF, JSON.stringify({ basis: "d427e8be69", ...ist }, null, 1) + "\n"); return; }
    const ref = JSON.parse(fs.readFileSync(REF, "utf8"));
    expect(ref.basis).toBe("d427e8be69");
    for (const n of Object.keys(SZENEN)) expect(ist[n], n).toBe(ref[n]);
    // la clé posée sous une autre forme que "an" : AUS
    for (const v of ["ein", "AN", true, 1]) for (const n of Object.keys(SZENEN)) expect(sha(zeigen(n, { [PROFILE15]: "an", [SCHALTER]: v }, { stellen })), `${n} ${v}`).toBe(ref[n]);
    const { organisation1220An } = await import("../organisationKonten1220.js");
    expect(organisation1220An(() => { throw new Error("x"); })).toBe(false);
    expect(organisation1220An((k) => k === SCHALTER)).toBe(true);
  });

  it("② le calcul : comptes par profil ; profil absent → pas compté ; réponse illisible → null", async () => {
    const { kontenAusBuero, zeilenMitKonten } = await import("../organisationKonten1220.js");
    const kj = kontenAusBuero(antwort(), PROFIL_IDS);
    expect(kj.chefin).toEqual({ stand: "gelesen", konten: 1, personen: null, mehrfach: null, besetzt: null });
    expect(kj.einsatzleiter.konten).toBe(2);   // k-c une seule fois
    expect(kj.verwaltung.konten).toBe(0);      // profil LISTÉ sans compte : 0 réel
    expect(kj.kraftstoff.konten).toBe(0);      // entrées sans id : rien
    expect(kj.lohn).toBeUndefined();           // la RPC exclut lohn : jamais 0 inventé
    expect(kj.master).toBeUndefined();
    for (const x of [null, {}, { fehler: true, profile: [] }, { profile: "x" }, []]) expect(kontenAusBuero(x, PROFIL_IDS)).toBeNull();
    const b = organisationBild({});
    expect(zeilenMitKonten(b.zeilen, null)).toBe(b.zeilen);
    const z = zeilenMitKonten(b.zeilen, kj);
    expect(z.find((x) => x.profil === "lohn").konten.stand).toBe("nicht gelesen");
    expect(z.find((x) => x.profil === "chefin").konten.konten).toBe(1);
  });

  it("③ PIÈGE : ni nom, ni e-mail, ni motif, ni montant, ni ville dans les lignes ni dans le HTML", async () => {
    const { kontenAusBuero, zeilenMitKonten } = await import("../organisationKonten1220.js");
    const { OrganisationEcht } = await import("../OrganisationEcht.jsx");
    const z = zeilenMitKonten(organisationBild({}).zeilen, kontenAusBuero(antwort(), PROFIL_IDS));
    const json = JSON.stringify(z);
    for (const f of [...FALLE, "k-a", "k-b", "k-c"]) expect(json).not.toContain(f);
    // le HTML de l'écran, avec la clé AN et un profil du bureau (l'effet ne tourne pas côté serveur : le HTML est celui d'avant)
    akteurLeserSetzen(() => ({ drole: "chefin" })); schalterLeserSetzen(() => ({ [SCHALTER]: "an" }));
    const html = renderToStaticMarkup(h(OrganisationEcht));
    for (const f of [...FALLE, "k-a"]) expect(html).not.toContain(f);
    expect(html).not.toMatch(/Krankheit|Urlaub|Kur\b/);   // « Privater Grund ausgeblendet. » est un texte de l'écran d'avant, pas un motif
  });

  it("④ la lecture : hors bureau AUCUN appel ; porte vide → null ; seule zwilling_buero_offen_lesen", async () => {
    const { bueroAntwortLesen } = await import("../organisationKonten1220.js");
    const rufe = [];
    const client = { rpc: async (name, args) => { rufe.push([name, args]); return { data: antwort(), error: null }; } };
    for (const a of [{ drole: "mitarbeiter" }, { drole: "" }, null]) { akteurLeserSetzen(() => a); expect(await bueroAntwortLesen({ client })).toBeNull(); }
    expect(rufe).toEqual([]);
    akteurLeserSetzen(() => ({ drole: "chefin" }));
    expect(await bueroAntwortLesen({ client: null })).toBeNull();
    expect(await bueroAntwortLesen({ client: { rpc: async () => ({ data: null, error: { code: "42501" } }) } })).toBeNull();
    expect(await bueroAntwortLesen({ client: { rpc: async () => { throw new Error("netz"); } } })).toBeNull();
    const r = await bueroAntwortLesen({ client });
    expect(r.profile.length).toBe(4);
    expect(rufe).toEqual([["zwilling_buero_offen_lesen", {}]]);
  });
});
