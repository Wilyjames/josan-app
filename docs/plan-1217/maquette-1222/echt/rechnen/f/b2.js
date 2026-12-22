return SP.SIGNALE.map((s) => [s.typ, s.name, s.ablauf || "ohne: " + String(s.ohneAblauf || "").slice(0, 40), s.an.join("+"), s.kanal].join(" | "));
