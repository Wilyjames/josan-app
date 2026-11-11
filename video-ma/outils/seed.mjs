// Messages de démo semés dans les fils (noms MA-n uniquement).
export async function seedTeam(p) {
  await p.evaluate(async () => {
    const st = await import("/src/lib/storage.js");
    const m = (konv, n, von, vonId, text, hhmm, tag = "2026-11-09") => ({ id: "v-" + konv + "-" + n, sendeSchluessel: "v_" + konv + "_" + n, text, vonName: von, vonId, vonRolle: null,
      ts: new Date(tag + "T" + hhmm + ":00+01:00").toISOString(), dateiName: null, dateiId: null, gepinnt: false, gelesenVon: [] });
    await st.sSet("chat:konv:bs014", { messages: [
      m("bs014", 1, "MA-14", "ma-14", "Guten Morgen! Ich fahre um 06:15 am Depot los.", "05:48"),
      m("bs014", 2, "MA-13", "ma-13", "Alles klar, ich bin um 06:15 am Tor.", "05:52"),
      m("bs014", 3, "MA-14", "ma-14", "Sperrpause Gleis 3 beginnt um 07:00.", "06:41"),
      m("bs014", 4, "MA-17", "ma-17", "Signalhorn für Posten 2 fehlt noch.", "06:58"),
    ] });
    const idx = (await st.sGet("state:chatindex", [])) || [];
    if (!idx.includes("bs014")) await st.sSet("state:chatindex", [...idx, "bs014"]);
  });
}
