// ============================================================
//  09.11.2026 · APRÈS-A — LE CIRCUIT ANTRAG MA → DISPO → MA, PAR LE CODE (recette finale, ordre de A).
//
//  En local, MA et Dispo sont deux pages qui ne partagent rien (démo en mémoire par page) : le bout-en-bout ne se
//  joue pas au navigateur. Il se joue ici, sur UN magasin en mémoire, par les VRAIES portes de chaque maillon :
//   ① MA dépose (Team › Anträge & Belege → submit d'App.jsx) : abwesenheitTor.erfassen, clé state:antraege ;
//   ② Dispo le voit dans KOMM Team › Anträge (KommTeam lit props.antraege = state:antraege) : AntraegePanel,
//      filtre « Zu entscheiden », et le bon service (antragEntscheider / antraegeFuer) ;
//   ③ Dispo décide (écran Anträge, App.jsx:13409) : abwesenheitTor.entscheiden ;
//   ④ MA voit la réponse dans Für dich › Gesendet (TeamGesendet ← gesendetGruppen) : étape et motif du refus.
//  Mutant : un dépôt qui écrit sous une autre clé (un chemin parallèle) → la Dispo ne le voit pas → ROUGE.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { MEM, setDemo, sGet, sSet } from "../../lib/storage.js";
import { abwesenheitTor } from "../../modules/abwesenheit/repository.js";
import { AntraegePanel } from "../../modules/dispoteam/komm/KommRubriken.jsx";
import { antragPasst } from "../../modules/dispoteam/komm/kommRubriken.js";
import { antragEntscheider, antraegeFuer } from "../../modules/antraege/logic.js";
import { gesendetGruppen } from "../../modules/maTeamB1/gesendetGruppen.js";

const MA = { id: "P-REC", name: "Recette Mitarbeiter" };
const KEY = "state:antraege";
const schreibe = async (l) => { await sSet(KEY, l); return true; };
const eigen = (a) => a.name === MA.name;
beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); });

const TYPEN = [
  { typ: "urlaub", von: "2026-12-01", bis: "2026-12-03", entscheid: "genehmigt" },
  { typ: "krank", von: "2026-11-10", bis: "2026-11-11", entscheid: "genehmigt" },
  { typ: "sonstige", von: "2026-11-20", bis: "2026-11-20", entscheid: "abgelehnt", grund: "Bitte mit der Einsatzleitung klären" },
  { typ: "gespraech", von: "2026-11-25", bis: "2026-11-25", entscheid: "abgelehnt", grund: "Termin nächste Woche" },
];

async function einreichen(t, i, key = KEY) {
  const neu = { id: "REC-" + i, typ: t.typ, name: MA.name, maId: MA.id, status: "eingereicht", erstellt: `2026-11-09T0${i}:00:00.000Z`, von: t.von, bis: t.bis, detail: "Recette " + t.typ };
  const r = await abwesenheitTor.erfassen({ neu, schreibe: async (l) => { await sSet(key, l); return true; } });
  return { r, id: neu.id };
}

describe("Circuit Antrag MA → Dispo → MA (par les vraies portes, un magasin)", () => {
  it("chaque type : déposé → visible au bon service dans KOMM › Anträge (Zu entscheiden) → décidé → réponse dans Gesendet", async () => {
    for (const [i, t] of TYPEN.entries()) {
      // ① dépôt
      const { r, id } = await einreichen(t, i + 1);
      expect(r.ok, `${t.typ} : erfassen`).toBe(true);
      let liste = await sGet(KEY, []);
      expect(liste.some((a) => a.id === id), `${t.typ} : dans state:antraege`).toBe(true);
      // ② la Dispo : au moins un service décide ce type, et ce service le voit ; la ligne est dans « Zu entscheiden »
      const entscheider = antragEntscheider(t.typ);
      expect(entscheider.length, `${t.typ} : un service décide`).toBeGreaterThan(0);
      const d = entscheider[0];
      expect(antraegeFuer(liste, d).some((a) => a.id === id), `${t.typ} : visible pour ${d}`).toBe(true);
      const a = liste.find((x) => x.id === id);
      expect(antragPasst(a, "todo"), `${t.typ} : Zu entscheiden`).toBe(true);
      const h = renderToStaticMarkup(<AntraegePanel antraege={liste} drole={d} jetzt={Date.parse("2026-11-09T12:00:00Z")} onOeffnen={() => {}} />);
      expect(h, `${t.typ} : la ligne dans le panneau KOMM`).toContain(`data-anker="team.antr.${id}"`);
      // ③ décision
      const e = await abwesenheitTor.entscheiden({ id, status: t.entscheid, grund: t.grund || null, schreibe });
      expect(e.ok, `${t.typ} : entscheiden`).toBe(true);
      liste = await sGet(KEY, []);
      expect(antragPasst(liste.find((x) => x.id === id), "todo"), `${t.typ} : sort de Zu entscheiden`).toBe(false);
      // ④ le MA : Gesendet porte la réponse (et le motif d'un refus)
      const karte = gesendetGruppen(liste, eigen).flatMap((g) => g.eintraege).find((k) => k.id === id);
      expect(karte, `${t.typ} : dans Gesendet`).toBeTruthy();
      expect(karte.abgelehnt, `${t.typ} : étape finale`).toBe(t.entscheid === "abgelehnt");
      expect(karte.st, `${t.typ} : la frise avance`).toBeGreaterThan(0);
    }
  });

  // DÉFAUT CONSTATÉ (09.11, signalé à FIX-TEAM et A) : le motif d'un refus passe par abwesenheitTor.entscheiden dans `grund`
  // (abwesenheit/repository.js:179) ; Gesendet ne lit que bearbeitungNotiz / kollegeGrund (chat/gesendetAnsicht.js:39) : le MA
  // ne voit pas POURQUOI. Et pour Sonstige, `grund` porte au dépôt le texte du MA (MaC2Antrag) : le motif l'écrase.
  // it.fails : ce banc passe tant que le défaut existe ; le jour où il est corrigé, il devient ROUGE et se retire.
  it("CORRIGÉ (FIX-TEAM be358da06a) : Urlaub refusé avec motif → le motif dans Gesendet", async () => {
    const { id } = await einreichen({ typ: "urlaub", von: "2026-12-01", bis: "2026-12-02" }, 7);
    await abwesenheitTor.entscheiden({ id, status: "abgelehnt", grund: "Urlaubssperre im Dezember", schreibe });
    const karte = gesendetGruppen(await sGet(KEY, []), eigen).flatMap((g) => g.eintraege).find((k) => k.id === id);
    expect(karte.grund).toBe("Urlaubssperre im Dezember");
  });
  it("CORRIGÉ (FIX-TEAM be358da06a) : Sonstige refusé avec motif → le texte du MA reste (antragGrund)", async () => {
    const neu = { id: "REC-S", typ: "sonstige", name: MA.name, maId: MA.id, status: "eingereicht", erstellt: "2026-11-09T08:00:00.000Z", von: "2026-11-20", bis: "2026-11-20", grund: "Ich brauche einen Spind" };
    await abwesenheitTor.erfassen({ neu, schreibe });
    await abwesenheitTor.entscheiden({ id: "REC-S", status: "abgelehnt", grund: "Keine Spinde frei", schreibe });
    // FIX-TEAM be358da06a : le texte d'origine est gardé dans antragGrund quand le motif écrase grund
    const a = (await sGet(KEY, [])).find((x) => x.id === "REC-S");
    expect(a.antragGrund || a.grund).toBe("Ich brauche einen Spind");
  });

  it("MUTANT : un dépôt sous une autre clé (chemin parallèle) → la Dispo ne voit rien → ROUGE", async () => {
    const { r, id } = await einreichen(TYPEN[0], 9, "state:antraege_team");
    expect(r.ok).toBe(true);
    const liste = await sGet(KEY, []);
    expect(liste.some((a) => a.id === id)).toBe(false);
    const h = renderToStaticMarkup(<AntraegePanel antraege={liste} drole={antragEntscheider("urlaub")[0]} jetzt={Date.now()} onOeffnen={() => {}} />);
    expect(h).not.toContain(`team.antr.${id}`);
  });
});
