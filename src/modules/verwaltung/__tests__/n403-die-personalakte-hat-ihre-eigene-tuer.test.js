// ------------------------------------------------------------
//  DÉFAUT n°403 (K-0166, 29.08) — LA PORTE ÉCRAN N'EST PAS LA PORTE RÉSEAU.
//
//  MESURÉ EN PRODUCTION (r07-a1-medizin-rechte-probe.mjs, deux rôles, deux
//  navigateurs) : kraftstoff, connecté avec son PROPRE jeton, LIT (GET → 200)
//  et ÉCRIT (POST → 201) state:verwaltung par REST — la clé porte maDokumente
//  ET medizinischZugriffe (Art. 9 DSGVO) — alors que le menu ne lui propose ni
//  « Dokumente & Scheine » ni « Medizin. Unterlagen ».
//
//  DÉCISION DE LE PROPRIÉTAIRE (02.09) : scinder. La part sensible d'un document (le
//  fichier, son nom, la note, le motif de contrôle) et le journal des accès
//  médicaux vivent dans state:personalakte, fermée par RLS ; state:verwaltung
//  garde ce qui sert à planifier. Les cinq écrans qui lisent maDokumente pour
//  nichtPlanbar / laeuftAbListe continuent de lire ce qu'il leur faut.
//
//  DEUX ÉTAGES. UNIT/KETTE sur le repository (KV en mémoire, DEMO) ; KETTE sur
//  la migration SQL, le hook et l'écran.
// ------------------------------------------------------------
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo, sSet } from "../../../lib/storage.js";
import { verwaltungRepository, VERWALTUNG_KEY, PERSONALAKTE_KEY } from "../repository.js";
import { nichtPlanbar, laeuftAbListe } from "../logic.js";

const iso = (t) => {
  const d = new Date(Date.now() + t * 86400000);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
const SQL = readFileSync(new URL("../../../../supabase/migrations/20260902140000_n403_personalakte.sql", import.meta.url), "utf8");
const HOOK = readFileSync(new URL("../hooks.js", import.meta.url), "utf8");
const JSX = readFileSync(new URL("../components/VerwaltungBereich.jsx", import.meta.url), "utf8");
const BACKUP = readFileSync(new URL("../../../lib/backup.js", import.meta.url), "utf8");

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

describe("n°403 — la Personalakte a sa propre porte", () => {
  it("① un document se range en deux clés : le planifiable ici, le sensible dans la Personalakte", async () => {
    const t = await verwaltungRepository.dokumentTypSpeichern({ name: "P-N403-SCHEIN", kategorie: "schein" });
    const d = await verwaltungRepository.dokumentSpeichern({ mitarbeiterId: "ma-403", typId: t.id, ausgestelltAm: iso(-10), ablaufAm: iso(40),
      dateiId: "datei-1", fname: "schein.pdf", notiz: "vertraulich" });
    expect(d.fname, "l'appelant reçoit le document entier").toBe("schein.pdf");
    const oeffentlich = MEM[VERWALTUNG_KEY].maDokumente.find((x) => x.id === d.id);
    expect(oeffentlich.typId).toBe(t.id);
    expect(oeffentlich.ablaufAm).toBe(iso(40));
    expect(oeffentlich.dateiId, "K-0166 : le fichier n'est plus dans la clé ouverte").toBeUndefined();
    expect(oeffentlich.fname).toBeUndefined();
    expect(oeffentlich.notiz).toBeUndefined();
    expect(MEM[PERSONALAKTE_KEY].dokumente[d.id]).toEqual({ dateiId: "datei-1", fname: "schein.pdf", notiz: "vertraulich" });
    const u = await verwaltungRepository.uebersicht();
    expect(u.maDokumente.find((x) => x.id === d.id).fname, "la lecture habilitée réunit les deux").toBe("schein.pdf");
  });

  it("② sans la Personalakte (RLS : la ligne n'est pas rendue), la planification lit encore ce qu'il lui faut", async () => {
    const t = await verwaltungRepository.dokumentTypSpeichern({ name: "P-N403-PFLICHT", kategorie: "schein", pflicht: true });
    const d = await verwaltungRepository.dokumentSpeichern({ mitarbeiterId: "ma-403", typId: t.id, ausgestelltAm: iso(-10), ablaufAm: iso(20), dateiId: "datei-2", fname: "x.pdf" });
    const ma = [{ id: "ma-403", name: "MA" }];
    const mit = await verwaltungRepository.uebersicht();   // la lecture habilitée
    delete MEM[PERSONALAKTE_KEY];                          // ce que voit un rôle non habilité
    const u = await verwaltungRepository.uebersicht();
    const gelesen = u.maDokumente.find((x) => x.id === d.id);
    expect(gelesen.fname, "rien de sensible ne fuit").toBeUndefined();
    expect(gelesen.dateiId).toBeUndefined();
    expect(u.medizinischZugriffe).toEqual([]);
    // L'INVARIANT : la planification lit EXACTEMENT la même chose avec ou sans
    // la Personalakte — alarme d'échéance et verrou (ici : document Pflicht
    // pas encore contrôlé → non planifiable, Bloc 9), à l'identique.
    const alarme = (v) => laeuftAbListe(v.maDokumente, v.dokumentTypen, ma).map((x) => ({ typId: x.typId, ablaufAm: x.ablaufAm, mitarbeiterId: x.mitarbeiterId }));
    expect(alarme(u), "l'alarme d'échéance tient").toHaveLength(1);
    expect(alarme(u), "et dit la même chose").toEqual(alarme(mit));
    const verrou = (v) => nichtPlanbar(ma, v.maDokumente, v.dokumentTypen, {}).map((x) => ({ id: x.id, planbar: x.planbar, gruende: x.gruende.length }));
    expect(verrou(u), "le verrou de planification est le même").toEqual(verrou(mit));
    expect(verrou(u), "ici : document Pflicht pas encore contrôlé → non planifiable (Bloc 9)").toEqual([{ id: "ma-403", planbar: false, gruende: 1 }]);
  });

  it("③ le motif d'un contrôle est une note : il suit le fichier", async () => {
    const t = await verwaltungRepository.dokumentTypSpeichern({ name: "P-N403-C", kategorie: "schein" });
    const d = await verwaltungRepository.dokumentSpeichern({ mitarbeiterId: "ma-403", typId: t.id, ausgestelltAm: iso(-10), ablaufAm: iso(40) });
    await verwaltungRepository.dokumentPruefen({ id: d.id, status: "unklar", akteur: "Verwaltung", notiz: "Stempel fehlt" });
    const oeffentlich = MEM[VERWALTUNG_KEY].maDokumente.find((x) => x.id === d.id);
    expect(oeffentlich.pruefung.status).toBe("unklar");
    expect(oeffentlich.pruefung.notiz, "le motif n'est pas dans la clé ouverte").toBeUndefined();
    expect(MEM[PERSONALAKTE_KEY].dokumente[d.id].pruefungNotiz).toBe("Stempel fehlt");
    const u = await verwaltungRepository.uebersicht();
    expect(u.maDokumente.find((x) => x.id === d.id).pruefung.notiz, "réuni à la lecture habilitée").toBe("Stempel fehlt");
  });

  it("④ le journal des accès médicaux s'écrit dans la Personalakte, jamais dans la clé ouverte", async () => {
    const t = await verwaltungRepository.dokumentTypSpeichern({ name: "P-N403-MED", kategorie: "medizinisch" });
    const d = await verwaltungRepository.dokumentSpeichern({ mitarbeiterId: "ma-403", typId: t.id, ausgestelltAm: iso(-10), ablaufAm: iso(40), dateiId: "datei-med", fname: "arzt.pdf" });
    const r = await verwaltungRepository.medizinischOeffnen({ dokumentId: d.id, akteur: "Verwaltung" });
    expect(r.dateiId).toBe("datei-med");
    expect(MEM[VERWALTUNG_KEY].medizinischZugriffe, "K-0166 : Art. 9 hors de la clé ouverte").toEqual([]);
    expect(MEM[PERSONALAKTE_KEY].medizinischZugriffe).toHaveLength(1);
    expect(MEM[PERSONALAKTE_KEY].medizinischZugriffe[0].dokumentId).toBe(d.id);
    const u = await verwaltungRepository.uebersicht();
    expect(u.medizinischZugriffe).toHaveLength(1);
  });

  it("⑤ le déménagement : ce qui dormait dans state:verwaltung passe à part, une fois, sans rien perdre", async () => {
    await sSet(VERWALTUNG_KEY, {
      dokumentTypen: [{ id: "t1", name: "Alt", kategorie: "schein", pflicht: false, voraussetzungFuerFunktionen: [], warnungTage: [30, 7] }],
      maDokumente: [
        { id: "d1", mitarbeiterId: "m1", typId: "t1", ausgestelltAm: iso(-30), ablaufAm: iso(30), dateiId: "f1", fname: "alt.pdf", notiz: "geheim", pruefung: { status: "unklar", wer: "V", am: "2026-08-01T00:00:00Z", notiz: "warum" }, deletedAt: null },
        { id: "d2", mitarbeiterId: "m2", typId: "t1", ausgestelltAm: iso(-30), ablaufAm: iso(30), deletedAt: null },
      ],
      medizinischZugriffe: [{ id: "z1", dokumentId: "d1", mitarbeiterId: "m1", akteur: "V", ts: "2026-08-02T00:00:00Z" }],
      schulungen: [], kostenPositionen: [], urlaubKonto: {}, maFunktionen: {}, psaArtikel: [], psaBestellungen: [],
    });
    const r = await verwaltungRepository.personalakteTrennen();
    expect(r.verschoben).toBe(2);
    const V = MEM[VERWALTUNG_KEY], P = MEM[PERSONALAKTE_KEY];
    expect(V.medizinischZugriffe).toEqual([]);
    expect(V.maDokumente.find((d) => d.id === "d1")).toEqual({ id: "d1", mitarbeiterId: "m1", typId: "t1", ausgestelltAm: iso(-30), ablaufAm: iso(30), pruefung: { status: "unklar", wer: "V", am: "2026-08-01T00:00:00Z" }, deletedAt: null });
    expect(P.dokumente.d1).toEqual({ dateiId: "f1", fname: "alt.pdf", notiz: "geheim", pruefungNotiz: "warum" });
    expect(P.dokumente.d2, "un document sans part sensible n'a rien à déménager").toBeUndefined();
    expect(P.medizinischZugriffe.map((z) => z.id)).toEqual(["z1"]);
    expect(await verwaltungRepository.personalakteTrennen(), "idempotent").toEqual({ verschoben: 0 });
    const u = await verwaltungRepository.uebersicht();
    expect(u.maDokumente.find((d) => d.id === "d1").notiz, "rien n'est perdu à la lecture habilitée").toBe("geheim");
  });

  it("⑥ KETTE — la migration ferme la Personalakte aux trois rôles décidés, et déménage ; le hook, l'écran et la sauvegarde la connaissent", () => {
    expect(SQL).toContain("('verwaltung',         'personal.select')");
    expect(SQL).toContain("('geschaeftsfuehrung', 'personal.select')");
    expect(SQL).toContain("('administrator',      'personal.select')");
    expect(SQL).toContain("select p_key = 'state:personalakte'");
    expect(SQL).toContain("when public.app_state_ist_personal(p_key) then public.authorize('personal.select')");
    expect(SQL, "state:verwaltung reste lisible : la migration ne la ferme pas").not.toContain("p_key = 'state:verwaltung'");
    expect(SQL).toContain("insert into public.app_state (key, value)");
    expect(SQL, "le déménagement retire le sensible de la clé ouverte").toContain("(d - 'dateiId' - 'fname' - 'notiz')");
    expect(HOOK).toContain("personalakteTrennen: aktion(() => verwaltungRepository.personalakteTrennen())");
    // H3 (06.11.2026) : le déclencheur du montage reste, sans attendre ni lever ; son résultat est lu (un abandon pour lecture pas sûre se dit, montageMeldung.js).
    expect(JSX).toContain("vw.personalakteTrennen && vw.personalakteTrennen().then(montageMelden(toast, tt), () => {});");
    expect(BACKUP).toContain('"state:personalakte": { dokumente: {}, medizinischZugriffe: [] }');
  });
});
