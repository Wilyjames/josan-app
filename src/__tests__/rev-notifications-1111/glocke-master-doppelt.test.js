// (repris du parcours 097, vert depuis rev-notifications) ROUGE AVANT : la cloche de l'Administrator compte le même fait deux ou trois fois (une copie par service destinataire) — à verdir par la correction dans src/modules/notifications/repository.js:2303-2309 (faecherBasis) et aux émetteurs src/modules/fahrgemeinschaft/repository.js:647 et src/modules/unterkunft/repository.js:1253
// ============================================================
//  PARCOURS 097 (11.11.2026) · Administrator (master) · cloche.
//  Mesuré à l'écran (?dev=dispo, local) : pastille 72 ; dans la liste NON LUE du Master,
//  « Fahrgemeinschaft bestätigt » ×2 (dispo:fahrgemeinschaft + dispo:einsatzleiter, même
//  texte), « Unterkunft zugeordnet » ×2 (dispo:unterkunft + dispo:einsatzleiter), « Leerstand:
//  Haus ohne Belegung » ×2 (dispo:unterkunft + dispo:verwaltung). La maison a DÉJÀ la règle
//  (Wortlaut 477 / BUGS-947 S181-7) : « chez l'Administrator seul, un fait éventaillé se lit
//  une fois » — `faecherZusammenfassen`. Mais elle ne reconnaît la copie que si son id finit
//  par `:<profil>` (`faecherBasis`, l.2303-2309). Or :
//   · Leerstand : id `uk-leerstand:<profil>:<maison>` (profil AU MILIEU, unterkunft/glocken.js:48) ;
//   · Fahrgemeinschaft bestätigt / Unterkunft zugeordnet : AUCUN id → `sende` en tire un au
//     hasard (`nx-<ms>-<aléa>`), les copies ne se reconnaissent jamais.
//  Banc de COMPORTEMENT : les vraies fonctions (leerstandGlocken, notificationsRepository en
//  démo), lues comme la cloche du Master les lit (list → zaehleUngelesen).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../lib/storage.js";
import { notificationsRepository, faecherZusammenfassen, _resetDemo } from "../../modules/notifications/repository.js";
import { zaehleUngelesen } from "../../modules/notifications/logic.js";
import { leerstandGlocken } from "../../modules/unterkunft/glocken.js";

const MASTER = { art: "dispo", drole: "master", kontoId: "k-admin-test" };
beforeEach(() => { setDemo(true); setGlobalDemo(false); for (const k of Object.keys(MEM)) delete MEM[k]; _resetDemo(); });
const nurTyp = async (typ) => (await notificationsRepository.list(MASTER)).filter((n) => n.typ === typ);

describe("parcours 097 · la cloche du Master dit un fait une fois", () => {
  it("Leerstand d'une maison (deux services prévenus) : UNE ligne chez le Master", () => {
    const { lot } = leerstandGlocken({ unterkuenfte: [{ id: "uk-t1", name: "Haus Test", plaetze: 6, kostenMonat: 900, baustelle: "Bf Test", belegungen: [] }],
      zuordnungen: [], vertraege: [], heute: "2026-11-11" });
    expect(lot.length, "la règle prévient bien deux services").toBe(2);
    const gefaltet = faecherZusammenfassen(lot.map((n) => ({ ...n, created_at: "2026-11-11T08:00:00Z" })));
    expect(gefaltet).toHaveLength(1);
  });

  it("« Fahrgemeinschaft bestätigt » envoyée comme fahrgemeinschaft/repository.js:646-649 (une copie par service, sans id) : UNE non-lue chez le Master", async () => {
    const titel = "Fahrgemeinschaft bestätigt";
    const text = "Bf Test am 2026-11-12 · Beginn 07:00 · Fahrer Test + 1 Mitfahrer";
    for (const drole of ["fahrgemeinschaft", "einsatzleiter"])   // FG_BESTAETIGUNG_EMPFAENGER au jour du parcours
      await notificationsRepository.sende({ an: "dispo:" + drole, typ: "fahrgemeinschaft_bestaetigt", prioritaet: "info", titel, text, ziel: { view: "fahrgemeinschaft" } });
    const l = await nurTyp("fahrgemeinschaft_bestaetigt");
    expect(zaehleUngelesen(l)).toBe(1);
  });

  it("« Unterkunft zugeordnet » envoyée comme unterkunft/repository.js:1252-1256 : UNE non-lue chez le Master", async () => {
    for (const drole of ["unterkunft", "einsatzleiter"])
      await notificationsRepository.sende({ an: "dispo:" + drole, typ: "unterkunft_zuordnung_geaendert", prioritaet: "info",
        titel: "Unterkunft zugeordnet: Bf Test", text: "2 Mitarbeiter geplant, 2026-11-02 → 2026-11-22.", ziel: { view: "unterkunft" } });
    expect(zaehleUngelesen(await nurTyp("unterkunft_zuordnung_geaendert"))).toBe(1);
  });

  it("garde : chaque service garde SA copie (rien ne disparaît chez l'Einsatzleitung)", async () => {
    for (const drole of ["unterkunft", "einsatzleiter"])
      await notificationsRepository.sende({ an: "dispo:" + drole, typ: "unterkunft_zuordnung_geaendert", prioritaet: "info",
        titel: "Unterkunft zugeordnet: Bf Test", text: "2 Mitarbeiter geplant.", ziel: { view: "unterkunft" } });
    const el = (await notificationsRepository.list({ art: "dispo", drole: "einsatzleiter" })).filter((n) => n.typ === "unterkunft_zuordnung_geaendert");
    expect(el).toHaveLength(1);
  });
});
