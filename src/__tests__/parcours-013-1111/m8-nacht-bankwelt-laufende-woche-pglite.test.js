/* global process */
// M8 · nuit 1121 — LE MONDE DES BANCS NAVIGATEUR PORTE TOUJOURS LA SEMAINE COURANTE.
// Mesuré (welt.mjs l. 98–108) : 25 semaines en dur, du 13.07.2026 à la semaine 28.12.26–03.01.27. À partir du
// lundi 04.01.2027 le monde n'a plus de semaine courante ; mesure au 05.01.2027 (Node et Chromium décalés) :
// l'app ouvre quand même, mais ÉCRIT elle-même la semaine manquante au chargement
// (rpc plan_woche_schreiben_zeile + plan_index_setzen, absents à l'horloge réelle) : tout banc qui compte les
// écritures ou attend les Schichten semées dans la semaine du jour serait faussé.
// Ce banc est vert aujourd'hui et ROUGE dès le 04.01.2027 sans la fenêtre glissante
// (commande : DECALE_VERS=2027-01-05T09:00:00Z npx vitest run --config vitest.decale.config.js <ce fichier>).
import { describe, it, expect } from "vitest";
import { weekTagFor } from "../../lib/dates.js";

process.env.TZ = "Europe/Berlin";

describe("M8 nuit · le monde de banc contient la semaine du jour et la suivante", () => {
  it("plan:index porte la semaine courante et la suivante, semées comme les autres ; les 25 premières ne bougent pas", async () => {
    const { weltBauen } = await import("../../../scripts/r33/boot-bank/welt.mjs");
    const { db, tags } = await weltBauen();
    const h = new Date(); const montag = new Date(h.getFullYear(), h.getMonth(), h.getDate() - ((h.getDay() + 6) % 7));
    const naechster = new Date(montag.getFullYear(), montag.getMonth(), montag.getDate() + 7);
    const index = JSON.parse((await db.query("select value from public.app_state where key = 'plan:index'")).rows[0].value);
    const zeilen = async (tag) => (await db.query("select value from public.app_state where key = $1", ["plan:week:" + tag])).rows.length;
    const lauf = weekTagFor(montag), folge = weekTagFor(naechster);
    const da = { lauf: tags.includes(lauf), folge: tags.includes(folge), index: index.includes(lauf) && index.includes(folge), kv: (await zeilen(lauf)) + (await zeilen(folge)) };
    await db.close();
    expect(tags.slice(0, 25)[0]).toBe("13.07-19.07.26");
    expect(tags.slice(0, 25)[24]).toBe("28.12-03.01.27");
    expect(new Set(tags).size).toBe(tags.length);
    expect(da, `semaine courante ${lauf}, suivante ${folge}`).toEqual({ lauf: true, folge: true, index: true, kv: 2 });
  }, 180000);
});
