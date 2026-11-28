(() => {
  "use strict";

  const icons = [
    [
      "ster",
      "#e6a51a",
      '<path d="M24 3 30 17 45 18 34 29 38 44 24 36 10 44 14 29 3 18 18 17Z"/>',
    ],
    [
      "hart",
      "#db5267",
      '<path d="M24 43 7 26C-4 12 12 1 24 14 36 1 52 12 41 26Z"/>',
    ],
    [
      "maan",
      "#8269cf",
      '<path d="M34 4A21 21 0 1 0 44 34 20 20 0 0 1 34 4Z"/>',
    ],
    ["bliksem", "#e99b26", '<path d="M26 2 6 28H20L16 46 42 17H27Z"/>'],
    [
      "bloem",
      "#d86cb2",
      '<g><circle cx="24" cy="10" r="9"/><circle cx="37" cy="18" r="9"/><circle cx="32" cy="34" r="9"/><circle cx="16" cy="34" r="9"/><circle cx="11" cy="18" r="9"/><circle cx="24" cy="23" r="7" fill="#ffda61"/></g>',
    ],
    [
      "oog",
      "#3589af",
      '<path d="M2 24Q24 -2 46 24 24 50 2 24Z"/><circle cx="24" cy="24" r="12" fill="#fff"/><circle cx="24" cy="24" r="7" fill="#163e63"/>',
    ],
    [
      "klaver",
      "#479b69",
      '<g><circle cx="16" cy="15" r="11"/><circle cx="32" cy="15" r="11"/><circle cx="16" cy="29" r="11"/><circle cx="32" cy="29" r="11"/><path d="M24 29 18 46" stroke="currentColor" stroke-width="5" fill="none"/></g>',
    ],
    [
      "druppel",
      "#3b9cdb",
      '<path d="M24 2C19 13 5 26 5 32a19 16 0 0 0 38 0C43 26 29 13 24 2Z"/>',
    ],
    [
      "zon",
      "#e3a32f",
      '<circle cx="24" cy="24" r="12"/><g stroke="currentColor" stroke-width="4" stroke-linecap="round"><path d="M24 2v6m0 32v6M2 24h6m32 0h6M8 8l5 5m22 22 5 5M8 40l5-5m22-22 5-5"/></g>',
    ],
    [
      "sneeuwvlok",
      "#5098cb",
      '<g stroke="currentColor" stroke-width="3.5" stroke-linecap="round" fill="none"><path d="M24 3v42M6 13l36 22M6 35l36-22M17 7l7 7 7-7M17 41l7-7 7 7M7 22l10-3-3-10m27 17-10 3 3 10M7 26l10 3-3 10m27-17-10-3 3-10"/></g>',
    ],
    [
      "diamant",
      "#278e93",
      '<path d="M5 8h38l5 12-24 26L0 20Z"/><path d="M0 20h48M15 8l9 38 9-38" stroke="#d7f6f7" stroke-width="2" fill="none"/>',
    ],
    [
      "anker",
      "#536eae",
      '<g fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"><circle cx="24" cy="8" r="5"/><path d="M24 13v28M13 18h22M4 27Q4 44 24 44T44 27M4 27l8 3m32-3-8 3"/></g>',
    ],
    [
      "spiraal",
      "#a368bc",
      '<path d="M24 24c-7-8 10-13 13-1 5 18-21 25-30 9C-8 5 32-10 44 13" stroke="currentColor" stroke-width="5" fill="none" stroke-linecap="round"/>',
    ],
    [
      "blad",
      "#68a34e",
      '<path d="M43 3C45 32 30 46 10 35 0 14 21 6 43 3Z"/><path d="M4 45 34 13" stroke="#357b49" stroke-width="4" stroke-linecap="round"/>',
    ],
    [
      "vlag",
      "#e06c48",
      '<path d="M8 3h4v43H8zM13 5q12-8 20 0t12 0v24q-12 8-20 0t-12 0Z"/>',
    ],
    [
      "paddenstoel",
      "#bd5d48",
      '<path d="M3 25C3-5 45-5 45 25Z"/><path d="M19 24h10l4 19H15Z" fill="#d5b68b"/><circle cx="15" cy="12" r="4" fill="#fff"/><circle cx="32" cy="13" r="5" fill="#fff"/>',
    ],
  ];

  const proofFrames = [
    {
      title: "Kunnen er drie kaarten in de groep?",
      desc: "We onderzoeken of deze drie kaarten tegelijk kunnen bestaan. Op elke kaart staat het groepssymbool. De twee andere plekken zijn nog open.",
      g: [null, null, null],
      show: 0,
    },
    {
      title: "Voeg de startkaart toe",
      desc: "Vergelijk de groepskaarten met de startkaart. Het groepssymbool ligt op elke kaart al vast; de vraagtekens staan voor nog onbekende symbolen.",
      g: [null, null, null],
      show: 1,
      compare: ["start", 1],
      tone: "good",
      mark: [0],
    },
    {
      title: "Kies een buitenstaander",
      desc: "Een kaart uit een andere groep noemen we de buitenstaander. Zij deelt een ander symbool met de startkaart.",
      g: [null, null, null],
      show: 2,
      compare: ["start", "out"],
      tone: "good",
      mark: [1],
    },
    {
      title: "Ook deze kaart moet overlappen",
      desc: "De buitenstaander moet volgens de spelregel ook met groepskaart B precies één symbool delen. Welk symbool kunnen we kiezen?",
      g: [null, null, null],
      show: 2,
      compare: ["out", 1],
      tone: "blue",
    },
    {
      title: "Probeer het eerste symbool",
      desc: "We plaatsen het symbool dat de buitenstaander met de startkaart deelt op kaart B. Controleer eerst de overlap met de buitenstaander.",
      g: [null, 1, null],
      show: 2,
      compare: ["out", 1],
      tone: "good",
      mark: [1],
    },
    {
      title: "Controleer óók de startkaart",
      desc: "Kaart B deelt nu twee symbolen met de startkaart. Dat mag niet. We moeten de zojuist geplaatste keuze terugnemen.",
      g: [null, 1, null],
      show: 2,
      compare: ["start", 1],
      tone: "bad",
      mark: [0, 1],
    },
    {
      title: "Neem de ongeldige keuze terug",
      desc: "Het symbool op B is weer onbekend. Kies nu een ander symbool van de buitenstaander.",
      g: [null, null, null],
      show: 2,
      compare: ["out", 1],
      tone: "blue",
    },
    {
      title: "Probeer een ander symbool",
      desc: "Dit symbool staat niet op de startkaart. We plaatsen het op kaart B en controleren de overlap met de buitenstaander.",
      g: [null, 3, null],
      show: 2,
      compare: ["out", 1],
      tone: "good",
      mark: [3],
    },
    {
      title: "Deze plaatsing is voorlopig geldig",
      desc: "Kaart B heeft nog altijd precies één bekend gemeenschappelijk symbool met de startkaart. Het andere symbool laten we nog onbekend.",
      g: [null, 3, null],
      show: 2,
      compare: ["start", 1],
      tone: "good",
      mark: [0],
    },
    {
      title: "Nu is groepskaart C aan de beurt",
      desc: "Ook kaart C moet precies één symbool met de buitenstaander delen. Probeer hetzelfde symbool als bij B.",
      g: [null, 3, null],
      show: 2,
      compare: ["out", 2],
      tone: "blue",
    },
    {
      title: "Dezelfde keuze op C",
      desc: "C heeft nu één bekend gemeenschappelijk symbool met de buitenstaander. Maar controleer ook het paar B en C.",
      g: [null, 3, 3],
      show: 2,
      compare: ["out", 2],
      tone: "good",
      mark: [3],
    },
    {
      title: "Controleer B en C",
      desc: "B en C delen al het groepssymbool. Door de nieuwe keuze hebben ze een tweede gemeenschappelijk symbool. Deze keuze moet dus weg.",
      g: [null, 3, 3],
      show: 2,
      compare: [1, 2],
      tone: "bad",
      mark: [0, 3],
    },
    {
      title: "Probeer een nieuwe keuze op C",
      desc: "We halen de vorige keuze weg. Zoek een ander symbool van de buitenstaander dat nog niet bij B staat en ook niet op de startkaart staat.",
      g: [null, 3, null],
      show: 2,
      compare: ["out", 2],
      tone: "blue",
    },
    {
      title: "Vergelijk C met de buitenstaander",
      desc: "We plaatsen het andere symbool. C deelt daarmee precies één bekend symbool met de buitenstaander.",
      g: [null, 3, 5],
      show: 2,
      compare: ["out", 2],
      tone: "good",
      mark: [5],
    },
    {
      title: "Controleer de twee groepskaarten",
      desc: "B en C delen nu alleen hun groepssymbool voor zover de symbolen ingevuld zijn. De nog onbekende plekken laten we open. Wat betekent dit voor kaart A? Dat ga jij onderzoeken.",
      g: [null, 3, 5],
      show: 2,
      compare: [1, 2],
      tone: "good",
      mark: [0],
    },
  ];
  const groupCards = [
    [0, 3, 4],
    [0, 5, 6],
    [1, 3, 5],
    [2, 4, 5],
  ];
  const names = {
    start: "Startkaart",
    outside: "Buitenstaander",
    out: "Buitenstaander",
    0: "Kaart A",
    1: "Kaart B",
    2: "Kaart C",
  };
  const letters = ["A", "B", "C", "D"];
  const assessed = [2, 5, 6, 8];
  const questions = {
    sort: "Welke groep hoort bij elke kaart?",
    whyGroup: "Waarom hoort elke kaart in precies één groep?",
    limit:
      "Hoeveel kaarten kunnen er maximaal in deze groep, als je de startkaart en buitenstaander niet meetelt?",
    whyLimit:
      "Waarom kan er geen derde kaart in deze groep? Leg uit wat er gebeurt bij hergebruik én bij nieuwe symbolen.",
    miniTotal:
      "Wat is de bovengrens voor het aantal kaarten in mini-Dobble met drie symbolen per kaart?",
    groups: "Hoeveel groepen kun je maken bij S symbolen per kaart?",
    perGroup: "Hoeveel kaarten passen er maximaal in één groep? Gebruik S.",
    formula:
      "Wat is de bovengrens voor het totale aantal kaarten N? Gebruik S.",
    proof:
      "Waarom geldt jullie formule voor elke toegestane waarde van S? Schrijf het bewijs in eigen woorden.",
  };
  const hints = [
    [
      "Vergelijk elke losse kaart met de startkaart. Welk symbool zie je op beide?",
      "Zoek de groep met hetzelfde symbool als de overeenkomst die je hebt gevonden.",
      "Stel dat een kaart in twee groepen past. Hoeveel symbolen zou ze dan met de startkaart delen?",
    ],
    [
      "Welk symbool delen de startkaart en de buitenstaander? Probeer het op kaart A.",
      "Vergelijk A met B of C wanneer je een symbool hergebruikt. Bekijk daarna ook de keuze met twee nieuwe symbolen.",
      "Loop alle symbolen van de buitenstaander langs. Met welke kaart ontstaat telkens een probleem?",
    ],
    [
      "Tel eerst hoeveel groepen je kunt maken met deze startkaart.",
      "Gebruik je antwoord over de maximale grootte van een groep.",
      "De startkaart ligt apart. Heb je die precies één keer meegeteld?",
    ],
    [
      "Kies een startkaart. Iedere andere kaart hoort bij precies één van haar symbolen.",
      "Waarom heeft elke niet-lege groep een buitenstaander? Welk symbool van die buitenstaander valt meteen af?",
      "Hoeveel symbolen blijven beschikbaar? Kunnen twee groepskaarten hetzelfde symbool van de buitenstaander gebruiken? Tel daarna ook de startkaart mee.",
    ],
  ];

  function shuffled(values) {
    const result = [...values];
    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }

  function create() {
    const palette = shuffled(icons.map((_, index) => index)).slice(0, 10);
    const example = 4 + Math.floor(Math.random() * 5);
    return {
      palette,
      example,
      symbolNames: palette.map((i) => icons[i][0]),
      cards: {
        start: [0, 1, 2],
        group: groupCards.map((card) => [...card]),
        outside: [1, 3, 5],
      },
      questions: {
        ...questions,
        example: `Wat is de bovengrens bij S = ${example}?`,
      },
      order: shuffled([0, 1, 2, 3]),
      sort: {},
      selected: null,
      hintTexts: hints.map(group => [...group]),
      hints: [0, 0, 0, 0],
      attempts: [0, 0, 0, 0],
      passed: [false, false, false, false],
      checks: {},
      history: [],
      answers: {},
      demo: 0,
      demoSeen: false,
      trial: null,
      tried: [],
    };
  }

  let host, s, pageIndex, notify, listeners;
  const text = (value) =>
    String(value ?? "").replace(
      /[&<>"']/g,
      (c) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[c],
    );
  const symbol = (i) => icons[s.palette[i]];
  const name = (i) => symbol(i)[0];
  const title = (heading, lead) =>
    `<h2 tabindex="-1">${heading}</h2><p>${lead}</p>`;
  const note = (content) => `<div class="note">${content}</div>`;
  const visual = (content, caption = "") =>
    `<div class="visual">${content}${caption ? `<div class="captionline"><p>${caption}</p></div>` : ""}</div>`;
  const label = (x, y, value, cls = "") =>
    `<text class="${cls}" x="${x}" y="${y}" text-anchor="middle">${value}</text>`;
  const arrow = (d, tone = "") =>
    `<path class="arrow ${tone}" d="${d}" marker-end="url(#math-${tone || "blue"})"/>`;

  function diagram(content, viewBox, description, cls = "") {
    const markers = Object.entries({
      blue: "#478bc8",
      good: "#167c60",
      bad: "#be3546",
    })
      .map(
        ([id, color]) =>
          `<marker id="math-${id}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="4.6" markerHeight="4.6" orient="auto"><path d="M0 0 10 5 0 10Z" fill="${color}"/></marker>`,
      )
      .join("");
    return `<svg role="img" aria-label="${text(description)}" class="diagram ${cls}" viewBox="${viewBox}"><defs>${markers}</defs>${content}</svg>`;
  }

  function glyph(id, x, y, size) {
    if (id == null) {
      return `<text x="${x + size / 2}" y="${y + size * 0.76}" text-anchor="middle" style="font-size:${size * 0.74}px;fill:#8199b3;font-weight:750">?</text>`;
    }
    const [, color, path] = symbol(id);
    return `<g transform="translate(${x} ${y}) scale(${size / 48})" fill="${color}" color="${color}">${path}</g>`;
  }
  const icon = (i) =>
    `<svg aria-hidden="true" viewBox="0 0 48 48">${glyph(i, 0, 0, 48)}</svg>`;
  const chip = (i) => `<span class="chip">${icon(i)} ${name(i)}</span>`;

  function drawCard(cards, x, y, r, options = {}) {
    const active = options.active;
    const tone = options.tone || "good";
    const ring =
      tone === "bad" ? "#b43d50" : tone === "good" ? "#14775f" : "#397bb7";
    const fill = tone === "bad" ? "#ffeaeb" : "#dcf2e8";
    const positions = [
      [0, -0.43],
      [-0.44, 0.34],
      [0.44, 0.34],
    ];
    const size = r * 0.62;
    const pieces = cards
      .map((id, j) => {
        const px = positions[j][0] * r,
          py = positions[j][1] * r;
        const marked = options.marks?.includes(id);
        return (
          (marked
            ? `<circle cx="${px}" cy="${py}" r="${size * 0.67}" fill="${fill}" stroke="${ring}" stroke-width="2.2"/>`
            : "") + glyph(id, px - size / 2, py - size / 2, size)
        );
      })
      .join("");
    return `<g transform="translate(${x} ${y})" class="${options.quiet ? "math-context" : ""}">
    <circle r="${r}" fill="white" stroke="${active ? ring : "#a8c3dc"}" stroke-width="${active ? 3.4 : 1.7}"/>
    <circle r="${r - 5}" fill="none" stroke="#e7f0f8"/>${pieces}</g>`;
  }
  const card = (arr) =>
    `<svg role="img" aria-label="Kaart met ${arr.map(name).join(", ")}" viewBox="0 0 110 110">${drawCard(arr, 55, 55, 50)}</svg>`;

  function field(key, placeholder, area = false) {
    const value = text(s.answers[key]);
    const common = `id="math-${key}" data-answer="${key}" placeholder="${text(placeholder)}"`;
    return (
      `<div class="field"><label for="math-${key}">${text(s.questions[key])}</label>` +
      (area
        ? `<textarea ${common} maxlength="6000">${value}</textarea>`
        : `<input ${common} maxlength="100" type="text" autocomplete="off" value="${value}">`) +
      "</div>"
    );
  }

  function hintBlock(q) {
    const current = s.hints[q];
    const rows = hints[q]
      .slice(0, current)
      .map(
        (hint, index) =>
          `<div class="hinttext"><strong>Hint ${index + 1}.</strong> ${hint}</div>`,
      )
      .join("");
    return `<div class="hints"><button type="button" class="quiet" data-ma="hint" ${current >= hints[q].length ? "disabled" : ""}>${current ? "Volgende hint" : "Geef een hint"} (${current}/${hints[q].length})</button>${rows}</div>`;
  }
  const feedback = () =>
    '<div class="feedback" role="status" data-math-feedback hidden></div>';

  function introduction() {
    const opts = { active: true, marks: [0] };
    const cards =
      drawCard([0, 1, 2], 160, 100, 75, opts) +
      drawCard([0, 3, 4], 460, 100, 75, opts) +
      arrow("M247 100 L372 100", "good") +
      label(160, 206, "Kaart A") +
      label(460, 206, "Kaart B") +
      label(310, 83, "1 overlap");
    return (
      title(
        "Wat maakt Dobble bijzonder?",
        "Pak twee Dobble-kaarten. Er staat precies één symbool op allebei. Zou je met deze spelregel eindeloos veel verschillende kaarten kunnen maken?",
      ) +
      visual(
        diagram(cards, "0 0 620 224", `Kaart A en kaart B delen ${name(0)}.`),
        `In ons mini-Dobble-spel staan drie verschillende symbolen op elke kaart. In de cirkels zie je het gedeelde symbool, ${chip(0)}.`,
      ) +
      note(
        '<strong>De drie spelvoorwaarden</strong><ol class="math-rules"><li>Iedere kaart bevat precies S verschillende symbolen.</li><li>Elk paar verschillende kaarten deelt precies één symbool.</li><li>Geen enkel symbool komt op alle kaarten voor.</li></ol>',
      )
    );
  }

  function startCard() {
    let drawing =
      drawCard([0, 1, 2], 430, 64, 54) +
      label(430, 137, "Startkaart") +
      arrow("M380 114 Q300 140 151 172") +
      arrow("M430 146 L430 172") +
      arrow("M480 114 Q560 140 709 172");
    [0, 1, 2].forEach((i) => {
      drawing +=
        `<rect x="${50 + i * 280}" y="178" width="200" height="85" rx="13" fill="#fff" stroke="#b6cde3" stroke-dasharray="5 5"/>` +
        glyph(i, 128 + i * 280, 185, 42) +
        label(150 + i * 280, 250, `Groep ${i + 1}`);
    });
    return (
      title(
        "Kies een startkaart",
        "Leg één kaart apart. Voor elk symbool op die startkaart kun je een groep maken. Sorteer de andere kaarten op het symbool dat ze met de startkaart delen.",
      ) +
      visual(
        diagram(
          drawing,
          "0 0 860 278",
          `Startkaart met drie mogelijke groepen voor ${[0, 1, 2].map(name).join(", ")}.`,
        ),
        "De startkaart blijft apart liggen. Een groep kan ook leeg blijven.",
      ) +
      note("Kan één kaart in twee verschillende groepen passen?")
    );
  }

  function pickCard(j) {
    return `<button type="button" class="pickcard ${s.selected === j ? "selected" : ""}" data-ma="pick" data-i="${j}" aria-pressed="${s.selected === j}" aria-label="Kies kaart ${letters[j]} met ${groupCards[j].map(name).join(", ")}">${card(groupCards[j])}<span class="id">${letters[j]}</span></button>`;
  }

  function sortCards() {
    const pool = s.order.filter((j) => !(j in s.sort));
    const groups = [0, 1, 2]
      .map(
        (i) =>
          `<div class="bucket math-bucket"><button type="button" data-ma="bucket" data-i="${i}" ${s.selected == null ? "disabled" : ""} aria-label="Plaats de gekozen kaart in de groep ${name(i)}">${icon(i)}<strong>${name(i)}</strong></button><div class="cards">${s.order
            .filter((j) => s.sort[j] === i)
            .map(pickCard)
            .join("")}</div></div>`,
      )
      .join("");
    return (
      title(
        "Orden de kaarten",
        "Kies een kaart en klik op het symbool van de groep waar deze bij hoort. Je kunt een kaart opnieuw kiezen en verplaatsen.",
      ) +
      `<div class="split"><div class="visual math-sort"><div class="math-start">${card([0, 1, 2])}<span>Startkaart</span></div>
    <div class="pool">${pool.length ? pool.map(pickCard).join("") : '<span class="small">Alle kaarten liggen in een groep.</span>'}</div>
    <div class="sort-grid">${groups}</div></div><div>${field("whyGroup", "Gebruik de overlapregel in je uitleg.", true)}${hintBlock(0)}${feedback()}</div></div>`
    );
  }

  const coords = {
    start: [155, 78],
    out: [455, 78],
    0: [103, 264],
    1: [305, 264],
    2: [507, 264],
  };

  function proofBoard(frame) {
    const pair = frame.compare || [];
    let drawing =
      `<rect x="8" y="180" width="594" height="181" rx="17" fill="#e2edf9" stroke="#a8bfd8" stroke-width="1.5" stroke-dasharray="6 5"/>` +
      label(305, 201, `Groep met ${name(0)}`);
    if (pair.length) {
      const [[ax, ay], [bx, by]] = pair.map((key) => coords[key]);
      const dx = bx - ax,
        dy = by - ay,
        len = Math.hypot(dx, dy);
      let path = `M${ax + (69 * dx) / len} ${ay + (69 * dy) / len} L${bx - (71 * dx) / len} ${by - (71 * dy) / len}`;
      if (ay === by && ay > 150 && Math.abs(dx) > 250) {
        const dir = Math.sign(dx);
        path = `M${ax + dir * 45} ${ay + 49} Q${ax + dir * 73} 379 ${ax + dir * 88} 379 L${bx - dir * 88} 379 Q${bx - dir * 73} 379 ${bx - dir * 45} ${by + 49}`;
      }
      drawing += arrow(path, frame.tone === "blue" ? "" : frame.tone);
    }
    for (const id of ["start", "out", 0, 1, 2]) {
      if (
        (id === "start" && frame.show < 1) ||
        (id === "out" && frame.show < 2)
      )
        continue;
      const [x, y] = coords[id];
      const symbols =
        id === "start"
          ? [0, 1, 2]
          : id === "out"
            ? [1, 3, 5]
            : [0, frame.g[id], id === 0 ? frame.lastA : null];
      const active = pair.includes(id);
      drawing += drawCard(symbols, x, y, 61, {
        active,
        quiet: pair.length && !active,
        marks: active ? frame.mark : [],
        tone: frame.tone,
      });
      drawing += label(
        x,
        y < 100 ? 158 : 346,
        names[id],
        active ? "math-active-label" : "",
      );
    }
    const description = pair.length
      ? `${names[pair[0]]} en ${names[pair[1]]}. ${describePair(frame)}`
      : "Drie kaarten van dezelfde groep met elk twee onbekende symbolen.";
    return diagram(drawing, "0 0 610 391", description, "proof-diagram");
  }

  function describePair(frame) {
    if (frame.zero) return "Geen enkel gedeeld symbool";
    if (frame.tone === "bad") return "Twee gedeelde symbolen";
    if (frame.tone === "good") return "Eén bekend gedeeld symbool";
    return "Zoek het gedeelde symbool";
  }

  function pairCaption(frame) {
    if (!frame.compare) return "";
    const [a, b] = frame.compare;
    return `<div class="pair-label ${frame.tone}"><strong>${names[a]} ↔ ${names[b]}</strong><span>${describePair(frame)}</span>
    <span class="pair-symbols">${(frame.mark || []).map(chip).join("")}</span></div>`;
  }

  function outsider() {
    const frame = proofFrames[2];
    return (
      title(
        "Wat is een buitenstaander?",
        "Kijk naar de groep onder de stippellijn. Een kaart uit een andere groep noemen we een buitenstaander. Ook die kaart moet met elke groepskaart precies één symbool delen.",
      ) +
      visual(
        proofBoard(frame) + pairCaption(frame),
        `De kaarten A, B en C hebben alle drie ${chip(0)}. De buitenstaander deelt ${chip(1)} met de startkaart. Elk vraagteken is een nog onbekend symbool.`,
      ) +
      note(
        `Waarom is er een buitenstaander? Volgens de derde voorwaarde komt ${name(0)} niet op alle kaarten voor. Er is dus een kaart zonder dit groepssymbool.`,
      )
    );
  }

  function proofWalkthrough() {
    const step = s.demo;
    const frame = proofFrames[step];
    const controls = `<div class="step-navigation"><button type="button" data-ma="demoPrev" ${step === 0 ? "disabled" : ""}>Vorige denkstap</button>
    <div class="step-track" aria-hidden="true">${proofFrames.map((_, i) => `<span class="${i <= step ? "done" : ""} ${i === step ? "active" : ""}"></span>`).join("")}</div>
    <button type="button" class="primary" data-ma="demoNext" ${step === proofFrames.length - 1 ? "disabled" : ""}>Volgende denkstap</button></div>`;
    const reached = s.demoSeen ? proofFrames.length-1 : Math.max(s.demoMax || 0,step);
    const list = proofFrames.map((item,i)=>`<li><button type="button" data-ma="demoJump" data-i="${i}" ${i===step?'aria-current="step"':''} ${i>reached?'disabled':''}><span>${i+1}</span>${item.title}</button></li>`).join("");
    return `<section class="proof-workspace"><header><h2 tabindex="-1">Waarom is de groepsgrootte begrensd?</h2></header>
      <div class="proof-workspace-body"><nav class="math-step-list" aria-label="Denkstappen van het bewijs"><ol>${list}</ol></nav>
      <div class="proof-stage"><div class="proof-explanation"><div class="math-step-count">Denkstap ${step+1} van ${proofFrames.length}</div><h3>${frame.title}</h3><p>${frame.desc}</p></div>
      <div class="proof-visual">${proofBoard(frame)}<div class="proof-pair">${pairCaption(frame) || '<p>Vergelijk de drie kaarten in de groep.</p>'}</div></div>
      ${controls}</div></div></section>`;
  }

  function cardA() {
    const chosen = s.trial,
      fresh = chosen === "new";
    const opponent = fresh
      ? "out"
      : chosen === 1
        ? "start"
        : chosen === 3
          ? 1
          : 2;
    const frame = {
      g: [fresh ? 7 : chosen, 3, 5],
      lastA: fresh ? 8 : null,
      show: 2,
      compare: chosen == null ? null : [opponent, 0],
      mark: chosen == null || fresh ? [] : [0, chosen],
      tone: "bad",
      zero: fresh,
    };
    const choices = [1, 3, 5, "new"]
      .map(
        (id) =>
          `<button type="button" data-ma="trial" data-i="${id}" aria-pressed="${chosen === id}" class="${chosen === id ? "chosen" : ""}">${id === "new" ? `${icon(7)}${icon(8)} <span>Twee nieuwe symbolen</span>` : `${icon(id)}<span>${name(id)}</span>`}${s.tried.includes(id) ? '<span class="tried">bekeken</span>' : ""}</button>`,
      )
      .join("");
    return (
      title(
        "Kan kaart A ook bestaan?",
        `Op kaart A staat het groepssymbool ${chip(0)} al vast. Kun je de andere twee plekken zo invullen dat A met elke kaart precies één symbool deelt?`,
      ) +
      visual(
        proofBoard(frame) + pairCaption(frame),
        "Kies hieronder een symbool van de buitenstaander. Probeer daarna twee symbolen die op geen van de getoonde kaarten staan.",
      ) +
      `<div class="trialbar"><strong>Leg op kaart A</strong><div class="trialchoices">${choices}<button type="button" class="quiet" data-ma="resetTrial" ${chosen == null ? "disabled" : ""}>Wis keuze</button></div></div>` +
      (chosen == null
        ? ""
        : `<div class="trial-result">${fresh ? `A heeft nu drie verschillende symbolen. De buitenstaander heeft ${[1, 3, 5].map(name).join(", ")}. Welk symbool zouden ze nog kunnen delen?` : `Bekijk de omcirkelde symbolen op ${names[opponent].toLowerCase()} en kaart A. Welke spelregel loopt hier mis?`}</div>`) +
      `<div class="checkpoint-proof"><div>${field("limit", "Aantal kaarten")}${hintBlock(1)}</div><div>${field("whyLimit", "Beschrijf ook wat er gebeurt als alle vrije plekken nieuwe symbolen krijgen.", true)}${feedback()}</div></div>`
    );
  }

  function miniTotal() {
    let drawing =
      drawCard([0, 1, 2], 100, 126, 69) + label(100, 216, "Startkaart");
    for (let i = 0; i < 3; i++) {
      const x = 212 + i * 222;
      drawing +=
        `<rect x="${x}" y="34" width="205" height="178" rx="12" fill="#e3eff9" stroke="#b6cee4" stroke-dasharray="5 5"/>` +
        glyph(i, x + 80, 45, 43) +
        label(x + 102, 111, `Groep ${i + 1}`) +
        label(x + 102, 159, "? kaarten");
    }
    return (
      title(
        "Hoeveel kaarten kan het mini-Dobble-spel maximaal bevatten?",
        "Gebruik je resultaat voor één groep. Tel de groepen en neem ook de startkaart mee.",
      ) +
      visual(
        diagram(
          drawing,
          "0 0 900 238",
          "Eén startkaart en drie groepen met een onbekend aantal kaarten.",
        ),
      ) +
      note(
        "Je zoekt een bovengrens. Een groep mag ook kleiner zijn. Of je de grens bereikt, hangt af van de kaarten die je kunt maken.",
      ) +
      field("miniTotal", "Een aantal of berekening") +
      hintBlock(2) +
      feedback()
    );
  }

  function generalise() {
    let drawing =
      `<rect x="45" y="38" width="280" height="162" rx="17" fill="#fff" stroke="#a8c3dc" stroke-width="2"/>` +
      label(185, 65, "Startkaart") +
      glyph(0, 72, 93, 42) +
      glyph(1, 135, 93, 42) +
      label(213, 121, "…") +
      label(282, 119, "S") +
      label(185, 179, "S symbolen", "sub") +
      arrow("M335 120 L415 120") +
      `<rect x="435" y="34" width="375" height="176" rx="14" fill="#e3eff9" stroke="#b6cee4" stroke-dasharray="6 5"/>` +
      label(622, 61, "Groepen bij de startkaart");
    [0, 1].forEach((i) => {
      drawing +=
        `<rect x="${459 + i * 112}" y="87" width="96" height="87" rx="10" fill="white" stroke="#b6cee4"/>` +
        glyph(i, 487 + i * 112, 97, 40) +
        label(507 + i * 112, 158, `Groep ${i + 1}`, "sub");
    });
    return (
      title(
        "Van drie symbolen naar S",
        "Stel dat iedere kaart S verschillende symbolen bevat. De andere twee spelvoorwaarden blijven gelden. Werkt jullie redenering dan nog?",
      ) +
      visual(
        diagram(
          drawing +
            label(706, 134, "…") +
            label(622, 193, "Hoeveel groepen zijn mogelijk?", "sub"),
          "0 0 860 240",
          "Een startkaart met S symbolen en een groep voor elk mogelijk gedeeld symbool.",
        ),
      ) +
      note(
        "Hoeveel symbolen van de buitenstaander kun je in een groep gebruiken als S verandert?",
      )
    );
  }

  function proofTask() {
    return (
      title(
        "Bewijs de algemene stelling",
        "Noem het aantal kaarten N. Leid een bovengrens af voor N bij S symbolen per kaart. Denk terug aan de drie spelvoorwaarden.",
      ) +
      `<div class="split"><div>${field("groups", "Uitdrukking met S")}${field("perGroup", "Uitdrukking met S")}${field("formula", "Typ je formule, eventueel met N ≤ ervoor.")}${field("example", "Aantal kaarten")}</div>
    <div>${field("proof", "Leg uit hoe je de kaarten indeelt, waarom er een buitenstaander bestaat en hoe je de kaarten telt.", true)}${hintBlock(3)}${feedback()}</div></div>`
    );
  }
  // Coefficients in order of increasing powers of S. Comparison works for the
  // whole polynomial, including equivalent factored and expanded answers.
  function polynomial(source) {
    const input = String(source)
      .toLowerCase()
      .replace(/\s+/g, "")
      .replace(/²/g, "^2")
      .replace(/[×·]/g, "*")
      .replace(/−/g, "-")
      .replace(/,/g, ".");
    if (!input || input.length > 100) throw Error();
    const tokens = input.match(/\d+(?:\.\d+)?|s|[+*/^()-]/g) || [];
    if (tokens.join("") !== input) throw Error();
    let i = 0;
    function bounded(result) {
      while (result.length > 1 && result.at(-1) === 0) result.pop();
      if (
        result.length > 13 ||
        result.some((n) => !Number.isFinite(n) || Math.abs(n) > 1e12)
      )
        throw Error();
      return result;
    }
    function multiply(a, b) {
      const result = Array(a.length + b.length - 1).fill(0);
      a.forEach((x, j) =>
        b.forEach((y, k) => {
          result[j + k] += x * y;
        }),
      );
      return bounded(result);
    }
    function atom() {
      const token = tokens[i++];
      if (token === "s") return [0, 1];
      if (token === "(") {
        const inside = sum();
        if (tokens[i++] !== ")") throw Error();
        return inside;
      }
      if (!/^\d/.test(token || "")) throw Error();
      return bounded([Number(token)]);
    }
    function power() {
      const base = atom();
      if (tokens[i] !== "^") return base;
      i++;
      const exponent = unary();
      if (
        exponent.length !== 1 ||
        !Number.isInteger(exponent[0]) ||
        exponent[0] < 0 ||
        exponent[0] > 12
      )
        throw Error();
      let result = [1];
      for (let power = 0; power < exponent[0]; power++)
        result = multiply(result, base);
      return result;
    }
    function unary() {
      const sign = tokens[i];
      if (sign !== "-" && sign !== "+") return power();
      i++;
      return unary().map((x) => (sign === "-" ? -x : x));
    }
    function product() {
      let value = unary();
      while (i < tokens.length) {
        const operator = tokens[i];
        if (operator === "*" || operator === "/") i++;
        else if (operator !== "s" && operator !== "(") break;
        const other = unary();
        if (operator === "/") {
          if (other.length !== 1 || other[0] === 0) throw Error();
          value = bounded(value.map((x) => x / other[0]));
        } else {
          value = multiply(value, other);
        }
      }
      return value;
    }
    function sum() {
      let value = product();
      while (tokens[i] === "+" || tokens[i] === "-") {
        const sign = tokens[i++] === "+" ? 1 : -1;
        const other = product();
        value = bounded(
          Array.from(
            { length: Math.max(value.length, other.length) },
            (_, j) => (value[j] || 0) + sign * (other[j] || 0),
          ),
        );
      }
      return value;
    }
    const result = sum();
    if (i !== tokens.length) throw Error();
    return result;
  }

  function equals(source, coefficients) {
    try {
      const result = polynomial(source);
      return (
        result.length === coefficients.length &&
        coefficients.every((v, i) => Math.abs(v - result[i]) < 1e-10)
      );
    } catch {
      return false;
    }
  }

  const exerciseKeys = [
    ["sort", "whyGroup"],
    ["limit", "whyLimit"],
    ["miniTotal"],
    ["groups", "perGroup", "formula", "example", "proof"],
  ];
  const openKeys = new Set(["whyGroup", "whyLimit", "proof"]);
  function checkExercise(q) {
    const a = s.answers;
    const numeric = (input, value) => {
      const sides = String(input || "")
        .trim()
        .replace(/[x×]/g, "*")
        .split("=");
      return (
        sides.length <= 2 &&
        sides.every((side) => !/s/i.test(side) && equals(side, [value]))
      );
    };
    const result = {};
    if (q === 0)
      result.sort = groupCards.every(
        (cards, index) =>
          cards.includes(s.sort[index]) && [0, 1, 2].includes(s.sort[index]),
      );
    if (q === 1) result.limit = numeric(a.limit, 2);
    if (q === 2) result.miniTotal = numeric(a.miniTotal, 7);
    if (q === 3) {
      result.groups = equals(a.groups, [0, 1]);
      result.perGroup = equals(a.perGroup, [-1, 1]);
      result.formula = equals(
        String(a.formula || "").replace(/^\s*n\s*(?:<=|≤)\s*/i, ""),
        [1, -1, 1],
      );
      result.example = numeric(a.example, s.example * (s.example - 1) + 1);
    }
    Object.assign(s.checks, result);
    const written = exerciseKeys[q].find((key) => openKeys.has(key));
    let error = "";
    const incorrect = Object.keys(result).filter((key) => !result[key]);
    if (incorrect.length) {
      if (q === 0)
        error =
          Object.keys(s.sort).length < 4
            ? "Plaats eerst alle vier de kaarten in een groep."
            : "Een kaart ligt in de verkeerde groep. Vergelijk elke kaart met de startkaart.";
      if (q === 1)
        error =
          "Controleer je aantal. Wat gebeurt er met de overlap als je toch een derde kaart toevoegt?";
      if (q === 2)
        error =
          "Kijk opnieuw naar het aantal groepen, het maximum per groep en de startkaart.";
      if (q === 3)
        error =
          "Controleer de gemarkeerde velden. Gebruik S in je formules en vul bij het rekenvoorbeeld een aantal in.";
    } else if (
      written &&
      String(a[written] || "")
        .trim()
        .split(/\s+/).length < 8
    ) {
      error =
        "Werk je redenering uit in een volledige zin. Je docent leest jullie uitleg.";
      incorrect.push(written);
    }
    s.attempts[q]++;
    s.passed[q] = !error;
    const answers = Object.fromEntries(
      exerciseKeys[q].map((key) => [
        key,
        key === "sort" ? { ...s.sort } : a[key] || "",
      ]),
    );
    s.history.push({
      exercise: q,
      at: new Date().toISOString(),
      answers,
      checks: { ...result },
      completed: !error,
    });
    notify();
    host
      .querySelectorAll("[aria-invalid]")
      .forEach((el) => el.removeAttribute("aria-invalid"));
    incorrect.forEach((key) =>
      host
        .querySelector(`[data-answer="${key}"]`)
        ?.setAttribute("aria-invalid", "true"),
    );
    message(
      error ||
        (written
          ? "De controleerbare antwoorden kloppen. Je docent leest jullie bewijs. Je kunt verder."
          : "Jullie berekening klopt. Je kunt verder."),
      !error,
    );
  }

  function message(value, success) {
    const box = host.querySelector("[data-math-feedback]");
    if (!box) return;
    box.hidden = false;
    box.className = `feedback ${success ? "ok" : "error"}`;
    box.textContent = value;
    box.scrollIntoView({ block: "nearest" });
  }

  const slides = [
    introduction,
    startCard,
    sortCards,
    outsider,
    proofWalkthrough,
    cardA,
    miniTotal,
    generalise,
    proofTask,
  ];

  function paint(returnFocus = false) {
    const focus = document.activeElement;
    const action = focus?.dataset.ma;
    const id = focus?.dataset.i;
    const previousStepList = host.querySelector(".math-step-list");
    const stepListScroll = previousStepList?.scrollTop || 0;
    const stepListLeft = previousStepList?.scrollLeft || 0;
    host.querySelector("[data-math-slide]").innerHTML = slides[pageIndex]();
    const stepList = host.querySelector(".math-step-list");
    if (stepList) {
      stepList.scrollTop = stepListScroll;
      stepList.scrollLeft = stepListLeft;
      const current = stepList.querySelector('[aria-current="step"]');
      if (current && getComputedStyle(stepList).overflowY === "auto") {
        const top=current.offsetTop-stepList.offsetTop;
        if(top<stepList.scrollTop)stepList.scrollTop=top;
        else if(top+current.offsetHeight>stepList.scrollTop+stepList.clientHeight)stepList.scrollTop=top+current.offsetHeight-stepList.clientHeight;
      }
      if (current && getComputedStyle(stepList).overflowX === "auto") {
        const left=current.offsetLeft-stepList.offsetLeft;
        if(left<stepList.scrollLeft)stepList.scrollLeft=left;
        else if(left+current.offsetWidth>stepList.scrollLeft+stepList.clientWidth)stepList.scrollLeft=left+current.offsetWidth-stepList.clientWidth;
      }
    }
    if (returnFocus && action) {
      const target = [...host.querySelectorAll("[data-ma]")].find(
        (button) => button.dataset.ma === action && button.dataset.i === id,
      );
      if (target && !target.disabled) target.focus({ preventScroll: true });
      else if (action === "bucket")
        host
          .querySelector(".pool button, .cards button")
          ?.focus({ preventScroll: true });
      else host.querySelector("h2")?.focus({ preventScroll: true });
    }
  }

  function announce(value) {
    host.querySelector("[data-math-announcement]").textContent = value;
  }

  function handleClick(event) {
    const button = event.target.closest("[data-ma]");
    if (!button || !host.contains(button) || button.disabled) return;
    const action = button.dataset.ma;
    const id = button.dataset.i === "new" ? "new" : Number(button.dataset.i);
    const q = assessed.indexOf(pageIndex);
    let announcement = "";
    if (action === "hint") {
      s.hints[q] = Math.min(hints[q].length, s.hints[q] + 1);
      announcement = hints[q][s.hints[q] - 1];
    } else if (action === "pick") {
      s.selected = s.selected === id ? null : id;
      announcement =
        s.selected === null
          ? "Keuze gewist."
          : `Kaart ${letters[id]} gekozen. Kies een groep.`;
    } else if (action === "bucket" && s.selected != null) {
      announcement = `Kaart ${letters[s.selected]} ligt in de groep ${name(id)}.`;
      s.sort[s.selected] = id;
      s.selected = null;
      s.passed[0] = false;
      delete s.checks.sort;
    } else if (action === "demoPrev" || action === "demoNext" || action === "demoJump") {
      if (action === "demoJump" && (id<0 || id>Math.max(s.demoMax || 0,s.demoSeen ? proofFrames.length-1 : s.demo))) return;
      s.demo = Math.min(
        proofFrames.length - 1,
        Math.max(0, action === "demoJump" ? id : s.demo + (action === "demoPrev" ? -1 : 1)),
      );
      s.demoMax = Math.max(s.demoMax || 0,s.demo);
      if (s.demo === proofFrames.length - 1) s.demoSeen = true;
      announcement = `Denkstap ${s.demo + 1}. ${proofFrames[s.demo].title}. ${proofFrames[s.demo].desc}`;
    } else if (action === "trial") {
      s.trial = id;
      if (!s.tried.includes(id)) s.tried.push(id);
    } else if (action === "resetTrial") {
      s.trial = null;
    } else {
      return;
    }
    paint(true);
    if (action === "trial")
      announcement = host.querySelector(".pair-label").textContent;
    announce(announcement);
    notify();
  }

  function handleInput(event) {
    const key = event.target.dataset.answer;
    if (!key || !Object.hasOwn(s.questions, key)) return;
    s.answers[key] = event.target.value;
    s.passed[assessed.indexOf(pageIndex)] = false;
    delete s.checks[key];
    event.target.removeAttribute("aria-invalid");
    const box = host.querySelector("[data-math-feedback]");
    if (box) box.hidden = true;
    notify();
  }

  function render(container, index, state, onChange) {
    listeners?.abort();
    listeners = new AbortController();
    host = container;
    pageIndex = index;
    s = state;
    notify = onChange || (() => {});
    host.innerHTML =
      '<div data-math-slide></div><div class="math-sr-only" role="status" data-math-announcement></div>';
    paint();
    host.addEventListener("click", handleClick, { signal: listeners.signal });
    host.addEventListener("input", handleInput, { signal: listeners.signal });
  }

  function next(index, state) {
    if (index === 4 && !state.demoSeen) {
      state.demo = Math.min(proofFrames.length - 1, state.demo + 1);
      state.demoMax = Math.max(state.demoMax || 0,state.demo);
      state.demoSeen = state.demo === proofFrames.length - 1;
      paint();
      announce(
        `Denkstap ${state.demo + 1}. ${proofFrames[state.demo].title}. ${proofFrames[state.demo].desc}`,
      );
      notify();
      return false;
    }
    const q = assessed.indexOf(index);
    if (q < 0 || state.passed[q]) return true;
    checkExercise(q);
    return false;
  }
  function nextLabel(index, state) {
    if (index === 4 && !state.demoSeen) return "Volgende denkstap";
    const q = assessed.indexOf(index);
    if (q >= 0 && !state.passed[q]) return "Controleer antwoord";
    return index === 8 ? "Naar de Dobble-agent" : "Volgende";
  }

  window.WorkshopMath = { create, render, next, nextLabel };
})();
