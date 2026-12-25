// Z0 · 25.12.2026 : « gesagt » n'est pas « gesägt » ; « hat sich … geschnitten » sans point d'interrogation est un blessé, pas une question.
import { it, expect } from "vitest"; import { notfallStufe } from "../../modules/assistent/notfall1225.js";
it.each(["Mir wurde gesagt, Herr Beispiel sei wieder gesund, stimmt das denn auch", "Der Chef hat mir gesagt, dass ich frei habe", "mir hat keiner was gesagt", "Hat sich Bruno schon gemeldet?"])("0 : %s", (q) => expect(notfallStufe(q)).toBe(0));
it.each(["hat sich in den finger gesägt", "hab mir in den Finger gesagt", "hab mich gesägt", "hat sich in den finger geschnitten", "hat gesagt er liegt am boden und blutet"])("112 : %s", (q) => expect(notfallStufe(q)).toBe(2));
