process.env.RETEST354_BELEG ||= "/tmp/claude-0/-home-user-josan-app/3332da89-9883-573b-8694-697ea37f33f9/scratchpad/beleg";
process.env.RETEST354_ZIEL ||= "staging";
const { sitzung, ende, knopf, meldungen, meldungText } = await import("../../retest354/tuer.mjs");
const B = await import("../../retest354/buero.mjs");
const s = await sitzung("master"); const { page } = s;
try {
  await B.bueroOeffnen(page);
  const z0 = await B.zeilen(page);
  console.log("Zeilen:", z0.length, z0.filter((x) => /RETEST/.test(x.name)).map((x) => x.name + (x.geloescht ? " [gelöscht]" : "")).join(" | "));
  for (const z of z0.filter((x) => /RETEST 3\.5\.5/.test(x.name))) console.log("Zeile:", z.name, "gelöscht=" + z.geloescht, "Knöpfe:", JSON.stringify(z.knoepfe));
} catch (e) { console.log("Fehler:", String(e.message).slice(0, 200)); } finally { await s.schliessen(); await ende(); }
