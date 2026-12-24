// C2-EINSTELLEN (23.12.2026) — les lectures et les portes réelles de l'import, chargées seulement quand quelqu'un choisit un fichier.
export async function portale({ drole = null, heute = "" } = {}) {
  const [v, f, s, u, m, st, r, ls] = await Promise.all([import("../../verwaltung/repository.js"), import("../../fuhrpark/repository.js"), import("../../standardwerte/repository.js"), import("../../unterkunft/repository.js"), import("../../material/repository.js"), import("../../statistik/repository.js"), import("../../planspiel1215/host/plan1222/regler/index.js"), import("../../../lib/lohnsaetze.js")]);
  const katalog = async () => { const quellen = await r.reglerLesen({ profil: drole, heute }); return { quellen, k: r.reglerKatalog({ quellen, profil: drole }) }; };
  return {
    stammdatenLesen: () => ls.stammdatenLesen(),   // après le Ja : ce que le serveur a vraiment gardé (il peut retirer un champ sans refuser)
    verwaltung: v.verwaltungRepository, fuhrpark: f.fuhrparkRepository, unterkunft: u.unterkunftEntscheidungRegelnRepository, material: m.materialRepository, statistik: st.statistikRepository,
    standardLaden: async (o) => (await s.standardLaden(o)) || (await import("../../standardwerte/katalog.js")).standardSatz(null), standardSpeichern: s.standardSpeichern,
    regler: {
      async laden() { const { k } = await katalog(); return { nach: (id) => r.reglerNach(k, id), pruefen: (x, w) => r.wertPruefen(x, w) }; },
      async setzen(t) { const { quellen, k } = await katalog(), x = r.reglerNach(k, t.id); if (!x) return null; if (Number(x.heute.wert) !== Number(t.alt)) return null; return r.reglerUebernehmen(x, t.neu, { quellen, profil: drole, heute, grund: "Liste „Fehlende Daten“ eingelesen" }); },
      zurueck: (beleg) => r.reglerZurueck(beleg, { profil: drole, heute }),
    },
    /** Les Baustellen avec leur numéro : la liste les désigne par lui, l'app range tout sous le nom. */
    async baustellen() {
      const { supabase } = await import("../../../supabase.js"), aus = [];
      for (let ab = 0; ; ab += 1000) { const { data, error } = await supabase.from("baustellen").select("id,name").is("deleted_at", null).order("id").range(ab, ab + 999); if (error) throw error; aus.push(...(data || [])); if (!data || data.length < 1000) return aus; }
    },
  };
}
