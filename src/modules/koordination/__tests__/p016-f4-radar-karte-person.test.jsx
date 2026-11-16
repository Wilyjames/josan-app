// P016-F4 (repris de a/parcours-016-1111 @1850e9c9b7, verdi le 11.11.2026 par mod-koordination) — était ROUGE VOULU : la carte « 📅 Nachweis läuft vor einer geplanten Schicht ab » du radar nomme la pièce et le chantier, jamais la PERSONNE — à verdir par la correction dans src/modules/koordination/components/EntscheidungsSicht.jsx (l.137-147)
// ============================================================
//  PARCOURS 016 (11.11.2026) · Teamleiter · Dokumente, Pflichten, Sperre — F4.
//
//  JOUÉ (banc de rendu, données de la Vorschau réelle) : la carte dit
//  « Sehtest (Bank) · Baustelle Karlsruhe Gbf · Schicht 03.11.26 · Frist
//  02.11.26 · Verantwortlich Verwaltung » — mais pas QUI. Le Cockpit, lui,
//  dit « Nachweis läuft in 2 Tagen ab: Sehtest G25 — <Name> ». Le
//  Teamleiter doit ouvrir un autre écran pour savoir qui remplacer.
//
//  CAUSE. Le fait porte la personne (`person`, entscheidungen.js l.1184,
//  posée par `vorschauQuelle`, vorschauAblauf.js l.713) ; EntscheidungsZeile
//  ne l'affiche nulle part (l.137 objets = nom de la pièce ; l.146-154 :
//  Baustelle, Schicht, Frist, Verantwortlich).
//
//  CORRECTION PROPOSÉE (EntscheidungsSicht.jsx, après l.147) :
//    {e.person ? <Paar dt="Person"><Wert wert={e.person} /></Paar> : null}
//  (et en mode `kompakt`, l.137 : `[...(e.objekte || []), e.person].filter(Boolean)`).
// ============================================================
import { describe, it, expect } from "vitest";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { EntscheidungsZeile } from "../components/EntscheidungsSicht.jsx";
import { entscheidungenFuer } from "../../../lib/entscheidungen.js";
import { ablaufVorschau, vorschauQuelle } from "../../../lib/vorschauAblauf.js";
import { demoData } from "../../../lib/demoData.js";
import { vi as viHorloge, afterAll as apresTout } from "vitest";
//  HORLOGE TENUE (bancs datés, A.q-waechter, 11.11.2026) : les données de ce banc sont datées de 2026 ;
//  sans horloge tenue il rougit dès le 01.01.2027 (rejeu daté). Même assertions, à date fixe.
//  Tenue DÈS le chargement : le monde démo et la vue du radar se calculent à la collecte (plus bas).
viHorloge.useFakeTimers({ now: new Date("2026-11-11T11:00:00.000Z"), toFake: ["Date"] });
apresTout(() => { viHorloge.useRealTimers(); });

const JETZT = new Date("2026-11-02T06:00:00.000Z");   // monde inventé (semaine démo)
const D = demoData();
const MA = D.stammdaten.mitarbeiter;
const TYP = { id: "typ-bank", name: "Sehtest (Bank)", kategorie: "qualifikation", warnungTage: [30, 7], pflicht: true, voraussetzungFuerFunktionen: [] };
const DOKS = MA.map((m, i) => ({ id: "d" + i, mitarbeiterId: m.id, typId: TYP.id, ausgestelltAm: "2024-01-01",
  ablaufAm: i === 0 ? "2026-11-02" : "2028-01-01", deletedAt: null, pruefung: { status: "geprueft", am: "2026-01-02T08:00:00Z", wer: "bank" } }));

describe("Parcours 016 · F4 — la carte du radar dit QUI", () => {
  const quelle = vorschauQuelle(ablaufVorschau({ weeks: D.weeks, sd: D.stammdaten, maDokumente: DOKS, dokumentTypen: [TYP], qualis: [], jetzt: JETZT }));
  for (const profil of ["teamleiter", "chefin"]) {
    it(`${profil} : la carte « Nachweis läuft … ab » nomme la personne`, () => {
      const e = entscheidungenFuer(profil, { jetzt: JETZT.toISOString(), nachweisLaeuftAb: quelle }).find((x) => x.regel === "nachweis_laeuft_ab" && !x.nichtGemessen);
      expect(e && e.person, "garde : le fait porte bien la personne").toBe(MA[0].name);
      const t = renderToStaticMarkup(React.createElement(EntscheidungsZeile, { e, profil, istErreichbar: () => true, onOeffnen: () => {}, kompakt: false, ankerBasis: "p016" }))
        .replace(/<[^>]+>/g, " ");
      expect(t, "la carte ne dit pas qui").toContain(MA[0].name);
    });
  }
});
