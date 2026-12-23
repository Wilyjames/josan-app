const K = JSON.parse(FS.readFileSync(S + '/final/echt/bau/zusatz-kern.json', 'utf8'));
const P0 = "/src/modules/planspiel1215/host/plan1222/"; const EI = await L(P0 + "simkern/eingang.js"), SZ = await L(P0 + "simkern/szenarien.js");
const KG = await L("/src/modules/planspiel1215/lesen/ablaeufeKatalog1217.gen.json"); const KATALOG = KG.default || KG;
const E0 = EI.eingangAusApp({ katalog: KATALOG });
globalThis.EINK = { ...E0, heute: K.heute, jetzt: K.jetzt }; globalThis.SZN = SZ; globalThis.SZNEU = {};
const B = SZ.beispieleWaehlen(EINK);
return { heute: [E0.heute, K.heute], jetzt: [E0.jetzt, K.jetzt, E0.jetzt - K.jetzt], wochen: (E0.stand.weeks || []).length, schluessel: Object.keys(E0).map((k) => k + ':' + (E0[k] == null ? 'null' : Array.isArray(E0[k]) ? 'arr' + E0[k].length : typeof E0[k])), bsp: B ? { schichten: B.schichten.length, besetzt: B.besetzt.length, erste: B.schicht ? [new Date(B.schicht.segment.von * 60000).toISOString().slice(0, 16), new Date(B.schicht.segment.bis * 60000).toISOString().slice(0, 16), B.schicht.team.length] : null, personen: B.personen.length, wagen: !!B.fahrzeugId, haus: !!B.hausId } : null };
