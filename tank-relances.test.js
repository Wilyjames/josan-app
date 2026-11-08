// Sonde C.rel-trig (y75j) : qui émet ks-beleg-mahnung sur le schéma prod d74040e7a0 ?
import { it, expect } from "vitest";
import { baseAufbauen } from "../w4/_ma-schreiben.js";
import { serverFuehrt, WAECHTER_FAMILIEN } from "../../modules/notifications/waechterUhr.js";
it("état d'usine + allumage A.sante : le navigateur garde la famille Tank", async () => {
  const db = await baseAufbauen();
  const r = (await db.query("select aktiv, uebernommen from public.waechter_uhr where id = 1")).rows[0];
  console.log("USINE", JSON.stringify(r));
  const stand0 = (await db.query("select public.waechter_uhr_stand() s")).rows[0].s;
  expect(serverFuehrt(stand0, WAECHTER_FAMILIEN.TANKBELEG)).toBe(false);
  // le geste prévu par A.sante (nh1z) : aktiv = true, rien d'autre
  await db.exec("update public.waechter_uhr set aktiv = true where id = 1");
  const stand1 = (await db.query("select public.waechter_uhr_stand() s")).rows[0].s;
  console.log("ALLUMÉ", JSON.stringify(stand1));
  expect(serverFuehrt(stand1, WAECHTER_FAMILIEN.TANKBELEG)).toBe(false);
  // le TROU LATENT : si quelqu'un ajoute ks-beleg-mahnung à uebernommen, le navigateur se tait…
  await db.exec("update public.waechter_uhr set uebernommen = array['ks-beleg-mahnung'] where id = 1");
  const stand2 = (await db.query("select public.waechter_uhr_stand() s")).rows[0].s;
  expect(serverFuehrt(stand2, WAECHTER_FAMILIEN.TANKBELEG)).toBe(true);
  // … et le serveur n'émet rien : aucun tick ne crée de glocke ks-beleg-mahnung
  const vor = (await db.query("select count(*)::int n from public.notifications")).rows[0].n;
  const t = (await db.query("select public.waechter_uhr_ticken() t")).rows[0].t;
  const src = (await db.query("select prosrc from pg_proc where proname = 'waechter_uhr_ticken'")).rows[0].prosrc;
  console.log("TICK", t, "| ticken cite ks-beleg/tank :", /ks-beleg/.test(src), "| notifications", vor, "→", (await db.query("select count(*)::int n from public.notifications")).rows[0].n);
  expect(/ks-beleg/.test(src)).toBe(false);
  await db.close();
}, 600000);
