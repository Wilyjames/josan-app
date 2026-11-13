// ============================================================
//  FIX FAUTE-ARBEITSUNFALL-01 (12.11.2026, M1.ba-04) — la photo d'une blessure ne se lit que par
//  lesen.verbandbuch et par son auteur, sous read_from["arbeitsunfall:foto_nur_verbandbuch"].
//  Banc rouge d'origine : m1/audit-ba04-1112, faute-arbeitsunfall-01-foto.rouge.test.js.
//  AUS = aujourd'hui, profil par profil (témoin). Droits de production, 15 profils + MA. Données inventées.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, als, DROLES, KONTEN } from "../../../__tests__/droits-fuites/_basis.js";

let db;
const q = async (s, p) => (await db.query(s, p)).rows;
const ID = "unfall-11111111-2222-4333-8444-555555555555";
const ANDERE = "lq9andere";
const LESEN_VERBANDBUCH = ["chefin", "lohn", "master", "verwaltung"];
const schalter = (an) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = (coalesce(public.app_config.value, '{}'::jsonb) - 'arbeitsunfall:foto_nur_verbandbuch') || excluded.value`,
  [JSON.stringify(an ? { "arbeitsunfall:foto_nur_verbandbuch": "an" } : {})]);
const leser = async (key) => {
  const out = [];
  for (const r of [...DROLES, "ma"]) if ((await als(db, r, () => q("select 1 from public.app_state where key = $1", [key]))).length) out.push(r);
  return out.sort();
};

beforeAll(async () => {
  db = await basisAufbauen({});
  // basisAufbauen remet role_permissions aux droits de prod d'avant t01 : on y ajoute le semis de 432240 ② (inchangé)
  await q(`insert into public.role_permissions (rolle, permission) values ('administrator','lesen.verbandbuch'), ('geschaeftsfuehrung','lesen.verbandbuch'),
           ('verwaltung','lesen.verbandbuch'), ('lohn','lesen.verbandbuch') on conflict do nothing`);
  // le geste de t01 : le MA dépose la photo (saveFile) puis déclare (la ligne porte foto_datei)
  await als(db, "ma", () => q("insert into public.app_state (key, value, version) values ($1, $2, 1)",
    ["file:" + ID, JSON.stringify({ name: "verletzung.jpg", type: "image/jpeg", data: "data:image/jpeg;base64,RVJGVU5ERU4=" })]));
  await q(`insert into public.arbeitsunfaelle (id, profil, ma_id, ma_name, unfall_am, baustelle, hergang, koerperteil, erste_hilfe, arbeitsunfaehig, foto_datei)
           values ('11111111-2222-4333-8444-555555555555', $1, 'anna-a', 'Anna Arndt', now() - interval '1 hour', 'BS erfunden', 'ausgerutscht', 'Knie', true, false, $2)`,
    [KONTEN.ma.sub, ID]);
  await q("insert into public.app_state (key, value, version) values ($1, $2, 1)", ["file:" + ANDERE, JSON.stringify({ name: "plan.pdf", data: "data:application/pdf;base64,QQ==" })]);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("FIX-AU-01 · la photo d'une blessure", () => {
  it("AUS (défaut) · TÉMOIN : comme aujourd'hui, les 15 profils Dispo et l'auteur la lisent", async () => {
    await schalter(false);
    expect(await leser("file:" + ID)).toEqual([...DROLES, "ma"].sort());
  });
  it("AN · seuls lesen.verbandbuch (Verwaltung, Lohn, Geschäftsführung, Administrator) et l'auteur la lisent", async () => {
    await schalter(true);
    expect(await leser("file:" + ID)).toEqual([...LESEN_VERBANDBUCH, "ma"].sort());
    await schalter(false);
  });
  it("AN · un autre fichier ne change pas (même lecteurs que sous AUS)", async () => {
    await schalter(false); const vorher = await leser("file:" + ANDERE);
    await schalter(true); const nachher = await leser("file:" + ANDERE);
    await schalter(false);
    expect(nachher).toEqual(vorher);
  });
});
