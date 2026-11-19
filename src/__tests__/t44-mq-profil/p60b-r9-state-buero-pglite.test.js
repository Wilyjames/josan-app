// ============================================================
//  T44.9 · PORTAGE MQ_PROFIL — P60 (b) · LA PREUVE R9, AVANT LE CODE.
//
//  L'ordre de M6 (9b4q, 16.11) : « P60 (b) seulement APRÈS la preuve R9 :
//  Stunden avale l'erreur de lecture de state:buero (catch vide). Prouve,
//  sous la carte complète, que le profil MA lit state:buero ; sinon le bruit
//  doit être visible. »
//
//  POURQUOI LA PREUVE PASSE AVANT LE CODE. `Stunden.jsx` lit `state:buero`
//  avec un `catch(() => {})` : si le serveur REFUSE, la liste reste vide et
//  l'écran écrit « Noch keine bestätigten Bürotage. » — une phrase fausse,
//  indiscernable de la vérité. Poser le bloc sans la preuve, ce serait livrer
//  un écran qui ment proprement.
//
//  CE BANC MESURE, il ne suppose pas. Monde PGlite complet : toutes les
//  migrations, les droits de rôle de PRODUCTION (supabase/baseline/
//  rollenrechte-produktion.json), et la carte read_from COMPLÈTE (toutes les
//  clés connues allumées, plus app_state.lesbar_ohne_else = ein).
//
//  RÉSULTAT : le compte Mitarbeiter ne lit state:buero par AUCUNE porte.
//  C'est pourquoi la part affichage de P60 (b) n'est PAS posée telle quelle.
//
//  ET LE REFUS EST MUET À CHAQUE ÉTAGE — c'est le vrai constat.
//  Le refus ne LÈVE pas : la RLS filtre les lignes, le select rend 0 ligne
//  sans erreur. Donc `sGet` rend sa valeur par défaut `[]`, le
//  `catch(() => {})` de Stunden.jsx ne se déclenche JAMAIS, et `leseFehler`
//  n'enregistre rien (« ein 401 geht nie hierher », leseFehler.js). Un refus
//  est donc indiscernable d'une liste vide, côté client, à tous les étages.
//  Rendre le bruit visible N'EST PAS FAISABLE depuis l'écran : il faut que le
//  serveur donne SA part au Mitarbeiter, comme il le fait déjà pour
//  state:verf, state:qualis, state:wa, state:unterkunft (app_state_eigen_spec,
//  partie « ma »). C'est une migration, donc A.mig par M4 — pas moi.
//
//  CE BANC EST UN FIL TENDU. Il affirme que la lecture NE passe pas. Le jour
//  où la part « ma » de state:buero est posée, il vire au ROUGE : ce n'est
//  pas une régression, c'est le signal que la condition de P60 (b) est enfin
//  remplie et que le bloc d'affichage peut être posé. Ne le désarmez pas —
//  remplacez-le par la clause qui mesure la lecture RÉUSSIE.
// ============================================================
import { describe, it, expect, beforeAll } from "vitest";
import { basisAufbauen, als } from "../droits-fuites/_basis.js";

const BUERO = [
  { id: "b1", maId: "anna-a", datum: "2026-11-10", geprueft: true },
  { id: "b2", maId: "anna-a", datum: "2026-11-12", geprueft: false },
  { id: "b3", maId: "bert-b", datum: "2026-11-11", geprueft: true },
];

let db;
beforeAll(async () => {
  db = await basisAufbauen();
  await db.query("insert into public.app_state (key, value, version, updated_at) values ('state:buero', $1, 1, now()) on conflict (key) do update set value = excluded.value",
    [JSON.stringify(BUERO)]);
  //  LA CARTE COMPLÈTE : tout ce que le dépôt connaît, allumé. Si la lecture
  //  ne passe pas ici, elle ne passera nulle part.
  const cles = (await db.query("select coalesce(jsonb_object_agg(m.muster, 'an'), '{}'::jsonb) v from public.app_state_lese_rest m")).rows[0].v;
  await db.query("insert into public.app_config (key, value) values ('read_from', $1) on conflict (key) do update set value = excluded.value",
    [JSON.stringify({ ...cles, "app_state.lesbar_ohne_else": "ein", "ma:buerotage_anzeige": "an" })]);
}, 180000);

describe("P60 (b) · R9 — le profil MA a-t-il le droit de lire state:buero ?", () => {
  it("le monde est bien monté : le service, lui, voit les trois lignes", async () => {
    const r = await db.query("select value from public.app_state where key = 'state:buero'");
    expect(r.rows).toHaveLength(1);
    expect(JSON.parse(r.rows[0].value)).toHaveLength(3);
  });

  it("compte Mitarbeiter : la table ne rend RIEN (RLS)", async () => {
    const n = await als(db, "ma", async () => (await db.query("select value from public.app_state where key = 'state:buero'")).rows.length);
    expect(n).toBe(0);
  });

  it("compte Mitarbeiter : app_state_lesbar dit NON", async () => {
    const v = await als(db, "ma", async () => (await db.query("select public.app_state_lesbar('state:buero') v")).rows[0].v);
    expect(v).toBe(false);
  });

  //  19.11.2026 · A.mig · T45.3 (20261119100000) : LE FIL A TIRÉ. La part « ma » de state:buero est posée ;
  //  la clause « ne rend rien » est REMPLACÉE (pas désarmée) par la clause qui mesure la lecture RÉUSSIE :
  //  la porte « sa propre part » rend SES jours CONFIRMÉS, date seulement (W1I.3) — rien d'un collègue,
  //  aucun jour non confirmé. Une liste vide redevient une vraie liste vide.
  it("compte Mitarbeiter : la porte « sa propre part » rend SES jours confirmés, date seulement", async () => {
    const v = await als(db, "ma", async () => (await db.query("select public.app_state_eigen_lesen('state:buero') v")).rows[0].v);
    expect(v).not.toBeNull();
    expect(JSON.parse(v.value)).toEqual([{ id: "b1", maId: "anna-a", datum: "2026-11-10", geprueft: true }]);
  });

  it("compte Mitarbeiter : la porte des lignes ne rend aucune valeur", async () => {
    const v = await als(db, "ma", async () => String((await db.query("select public.kv_zeilen_lesen(array['state:buero']) v")).rows[0].v));
    expect(v).toContain("state:buero");
    expect(v).not.toContain("anna-a");   //  aucune donnée ne sort
  });

  it("aucune ligne de app_state_lese_rest ne nomme state:buero", async () => {
    const r = await db.query("select count(*)::int n from public.app_state_lese_rest where muster = 'state:buero'");
    expect(r.rows[0].n).toBe(0);
  });

  it("VERDICT R9 (19.11.2026) : la ligne entière reste fermée ; la lecture passe par SA part, et par elle seule", async () => {
    const portes = await als(db, "ma", async () => ({
      tabelle: (await db.query("select value from public.app_state where key = 'state:buero'")).rows.length,
      lesbar: (await db.query("select public.app_state_lesbar('state:buero') v")).rows[0].v,
      eigen: JSON.parse((await db.query("select public.app_state_eigen_lesen('state:buero') v")).rows[0].v.value).map((b) => b.datum),
    }));
    expect(portes).toEqual({ tabelle: 0, lesbar: false, eigen: ["2026-11-10"] });
  });
});
