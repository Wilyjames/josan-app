// Sans la clé des dessins : ni rue ni escalier, les cinq niveaux restent expliqués.
// PLANSPIEL 1222 · K7 — AU-6.9 DANS L'APP MONTÉE : un ordre dont l'Einspruch a fini il y a huit jours ; le bâtiment et le bloc du moteur disent
// le même état ; puis une Frist qui finit pendant qu'on regarde.   node scripts/planspiel-ville-autopilot-1222/frist.mjs --karte <CLES….tsv> [--aus <captures>]
import { bank, KEY, AUS, q, soll, hinein, uuid, rot, rotPlus } from "./saat.mjs";
try {
  await bank.kartePosen([KEY, "planspiel:plan_konzept_1222", "planspiel:innen_modell_1222"], ["planspiel:fassung_1223"]); await q("update public.netz_motor_aktionen set faellig_ab = now() - interval '8 days', erstellt_am = now() - interval '9 days' where zustand = 'wartet'");
  const lies = (p) => p.evaluate(() => ({ knopf: document.querySelector('[data-geste="motor-reiter-einspruch"]')?.textContent, satz: (document.body.textContent.match(/\d+ in der Einspruchsfrist/) || [null])[0], netz: [...document.querySelectorAll('.va .gb-schild[data-oid^="einspruch|netz"]')].map((x) => x.textContent), gerade: document.querySelector(".va-gerade")?.textContent }));
  for (const breite of [390, 1440]) {
    const s = await bank.sitzung({ drole: "chefin", breite, skala: breite === 390 ? 2 : 1 }), p = s.page; await hinein(s, "org.haende"); await p.waitForSelector(".va-gerade", { timeout: 30000 }); await s.ruhig(8000);
    await p.waitForSelector('[data-geste="motor-reiter-einspruch"]', { timeout: 15000 }).catch(() => {}); let r = await lies(p); const n = (x) => Number((String(x.knopf).match(/(\d+)\s*$/) || [])[1]);
    const app = (await q("select count(*)::int n from public.zwilling_auftraege where status = 'einspruch_frist' and einspruch_bis > now()"))[0].n;   // l'app en prépare elle-même
    soll(`${breite} : passée depuis huit jours : « Frist vorbei » au bâtiment`, r.netz.length === 1 && /Frist vorbei/.test(r.netz[0]) && /Frist vorbei, noch nicht ausgeführt/.test(r.gerade), r.netz); soll(`${breite} : le bloc du moteur ne compte que celles qui courent`, n(r) === app && (app ? r.satz === `${app} in der Einspruchsfrist` : r.satz == null), { knopf: r.knopf, satz: r.satz, serveur: app });
    soll(`${breite} : sans la clé des dessins : ni rue ni escalier, cinq niveaux`, await p.evaluate(() => !document.querySelector(".va-strasse,.vt-stufen") && document.querySelectorAll(".va-treppe [data-stufe]").length === 5)); if (AUS) { await p.click('.va-treppe [data-stufe="4"]'); await p.evaluate(() => document.querySelector(".va-treppe").scrollIntoView({ block: "start" })); await s.bild(`${AUS}/app-stufen-flach-${breite}.png`); }
    if (AUS) { await p.evaluate(() => document.querySelector(".va-gerade").scrollIntoView({ block: "center" })); await s.bild(`${AUS}/app-frist-vorbei-${breite}.png`); }
    if (breite === 1440) { // une Frist de quelques secondes : elle finit sous les yeux, sans relecture
      await q("insert into public.netz_motor_aktionen (id, schluessel, aktion, ablauf_id, nr, anlass, stufe, gewollt, zustand, faellig_ab, erstellt_am) select $1, 'probe:kurz', 'schliessen', ablauf_id, 1, 'probe:k7', 2, 3, 'wartet', now() + interval '25 seconds', now() from public.netz_motor_aktionen where zustand = 'wartet' limit 1", [uuid(400)]);
      const vor = n(r); await p.click('[data-geste="autopilot-neu"]'); await p.waitForFunction((x) => Number(document.querySelector('[data-geste="motor-reiter-einspruch"]').textContent.match(/(\d+)\s*$/)[1]) === x, vor + 1, { timeout: 15000 }); const rufe = s.rufe ? s.rufe.length : null;
      const ok = await p.waitForFunction((x) => Number(document.querySelector('[data-geste="motor-reiter-einspruch"]').textContent.match(/(\d+)\s*$/)[1]) === x, vor, { timeout: 40000 }).then(() => true, () => false); r = await lies(p); soll("1440 : la Frist finit sous les yeux : décomptée à cet instant", ok, r.knopf);
    }
    soll(`${breite} : console sans erreur du morceau`, !s.konsole.some((x) => /ville-autopilot|pageerror/.test(x)), s.konsole.filter((x) => !/Failed to load/.test(x)).slice(0, 3)); await s.zu();
  }
} catch (e) { rotPlus(); console.log("ROT", e); }
console.log(rot ? `${rot} rouge(s)` : "tout vert"); await bank.zu(); process.exit(rot ? 1 : 0);
