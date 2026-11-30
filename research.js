window.WorkshopResearch = (() => {
  "use strict";
  const P = DobbleProtocol,
    h = (v) =>
      String(v ?? "").replace(
        /[&<>"']/g,
        (c) =>
          ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;",
          })[c],
      ),
    clone = structuredClone;
  const pct = (v) =>
    Number.isFinite(v)
      ? (100 * v).toLocaleString("nl-NL", { maximumFractionDigits: 1 }) + "%"
      : "Onbekend";
  const num = (v) =>
    Number.isFinite(v)
      ? v.toLocaleString("nl-NL", { maximumFractionDigits: 2 })
      : "Onbekend";
  const reflections = [
    "Welke beloningsvoorwaarden hadden effect? Onderbouw met jullie vergelijkingen.",
    "Wat veranderde door de hoogte van een beloning? Gebruik de gemeten resultaten.",
    "Wat veranderde bij meer symbolen per kaart? Vergelijk ook het aandeel bekeken symbolen.",
    "Wat heeft de agent geleerd en wat hebben de ontwerpers vooraf vastgelegd?",
  ];
  const hintTexts = [
    "Controleer welke instelling je mag veranderen. Houd alle andere instellingen gelijk.",
    "Vergelijk de agent met de vaste baseline bij dezelfde spelvariant.",
    "Bekijk naast de winkans ook hoeveel symbolen de agent gemiddeld bekijkt. Een groter getal kan bij meer symbolen toch een kleiner aandeel zijn.",
  ];
  function create({
    getSession,
    team,
    store,
    frame,
    slide,
    save,
    notify,
    render,
  }) {
    let mounted = "",
      busy = false;
    const s = () => getSession(),
      api = () => frame.contentWindow?.agentWorkshop;
    function init() {
      const a = s();
      a.research ||= { version: 2, drafts: {}, trainingAttempts: [] };
      a.research.drafts ||= {};
      a.research.trainingAttempts ||= [];
      return a.research;
    }
    const flow = () => team.group?.flow;
    const ownTasks = () =>
      flow()?.tasks.filter(
        (t) => t.experiment === flow().experiment && t.ownerId === s().id,
      ) || [];
    function task() {
      const r = init(),
        tasks = ownTasks();
      return (
        tasks.find((t) => t.id === r.activeTask) ||
        tasks.find((t) => !flow().selected[t.id] && !flow().waivers[t.id]) ||
        tasks[0]
      );
    }
    function mode() {
      return s().mode || (s().python ? "code" : "blocks");
    }
    function intro() {
      return '<h2 tabindex="-1">Hoe leert een Dobble-agent?</h2><p>Je verandert zijn beloningen en onderzoekt het effect op zijn zoekgedrag.</p><ol class="learning-cycle"><li><img src="./cards.svg" alt="">De agent krijgt twee kaarten.</li><li>Hij kiest uit zes vaste zoekstrategieën.</li><li>Hij zoekt naar het gedeelde symbool.</li><li>Jouw regels geven punten voor wat er gebeurt.</li><li>Zijn voorkeur voor een strategie wordt bijgewerkt.</li></ol><p>Toepasselijke beloningen tellen bij elkaar op: +3 voor winnen en +2 voor snel vinden geven samen +5. Negatieve punten ontmoedigen gedrag. Meer voorwaarden of meer punten garanderen geen betere prestaties.</p><p>Hij bedenkt geen nieuwe strategie en herkent geen afbeeldingen zoals een mens. Elke training begint met lege voorkeuren. De evaluatie gebruikt aparte testpotjes.</p><details><summary>Wat bedoelen we met een zoekstrategie?</summary><p>Bijvoorbeeld grote afbeeldingen eerst of van links naar rechts. Alle zes strategieën blijven beschikbaar onder ‘Meer weten’ in de werkruimte.</p></details>';
    }
    function hints(id) {
      return (
        "<details data-research-hints><summary>Hulp bij het onderzoek</summary>" +
        hintTexts
          .map(
            (text, i) =>
              '<details data-hint-id="' +
              h(id) +
              '" data-hint-text="' +
              h(text) +
              '"><summary>Hint ' +
              (i + 1) +
              "</summary><p>" +
              h(text) +
              "</p></details>",
          )
          .join("") +
        "<p>Wat verwacht je dat er verandert? Waardoor zou dat kunnen komen?</p></details>"
      );
    }
    function roster() {
      const f = flow();
      return (
        '<ul class="research-roster">' +
        f.tasks
          .filter((t) => t.experiment === f.experiment)
          .map(
            (t) =>
              "<li><strong>" +
              h(P.variants[t.variant]) +
              "</strong><span>" +
              h(
                team.group.members.find((m) => m.id === t.ownerId)?.name ||
                  "Niet toegewezen",
              ) +
              "</span><span>" +
              (f.selected[t.id]
                ? "Resultaat bevestigd"
                : f.waivers[t.id]
                  ? "Vrijgegeven door docent"
                  : "Nog geen resultaat gekozen") +
              "</span></li>",
          )
          .join("") +
        "</ul>"
      );
    }
    function individual() {
      const f = flow(),
        t = task(),
        r = init();
      if (!t) {
        hideFrame();
        slide.innerHTML =
          "<h2>Overleg met je groepje</h2>" +
          roster() +
          "<p>Er is nog geen variant aan jouw profiel toegewezen. De docent kan de taakverdeling aanpassen.</p>";
        return;
      }
      const cfg = P.configuration(t, {}, f.condition),
        draft = (r.drafts[t.id] ||= {}),
        rs = s().runs.filter((x) => x.taskId === t.id),
        chosen = f.selected[t.id];
      slide.classList.add("research-compact");
      frame.hidden = store.readOnly;
      slide.hidden = false;
      slide.innerHTML =
        '<div class="research-heading"><div><span class="eyebrow">Experiment ' +
        f.experiment +
        ' · Zelfstandig</span><h2 tabindex="-1">' +
        h(P.titles[f.experiment]) +
        "</h2></div><label>Jouw variant<select data-research-task>" +
        ownTasks()
          .map(
            (x) =>
              '<option value="' +
              x.id +
              '" ' +
              (x.id === t.id ? "selected" : "") +
              ">" +
              h(P.variants[x.variant]) +
              "</option>",
          )
          .join("") +
        "</select></label></div><p>" +
        h(P.questions[f.experiment]) +
        " <strong>" +
        h(P.variants[t.variant]) +
        '.</strong></p><p class="task-instruction">' +
        h(instruction(t, f.condition)) +
        '</p><div class="research-tools"><button data-research-view="design" aria-pressed="' +
        (r.view !== "train") +
        '">Ontwerpen</button><button data-research-view="train" aria-pressed="' +
        (r.view === "train") +
        '">Trainen</button><details><summary>Afspraken en taakverdeling</summary><p>' +
        h(instruction(t, f.condition)) +
        "</p><p>Referentie: gewonnen +3, verloren −3, binnen twee zoekstappen +2. 13 kaarten, overlap 1, 1.500 oefenpotjes. Trainingseed 42; onafhankelijke evaluatie met 350 potjes en vaste seed. Elke training begint opnieuw.</p>" +
        roster() +
        hints(t.id) +
        "</details>" +
        (rs.length
          ? "<label>Resultaat<select data-selected-run>" +
            rs
              .map(
                (x, i) =>
                  '<option value="' +
                  h(x.id) +
                  '" ' +
                  ((draft.runId || chosen?.runId || rs.at(-1).id) === x.id
                    ? "selected"
                    : "") +
                  ">Training " +
                  (i + 1) +
                  " · " +
                  pct(x.evaluation.rate) +
                  "</option>",
              )
              .join("") +
            "</select></label><button data-research-select " +
            (busy || store.readOnly ? "disabled" : "") +
            ">" +
            (chosen ? "Gekozen resultaat vervangen" : "Gebruik dit resultaat") +
            "</button>"
          : "") +
        "</div>" +
        (chosen
          ? '<p class="research-confirmed">Dit resultaat is bevestigd. Wacht op de andere varianten of onderzoek verder.</p>'
          : "");
      WorkshopEvents.open(t.id, "individual", !store.readOnly);
      if (!frame.hasAttribute("src")) frame.src = "./agent/index.html";
      if (api() && mounted !== s().id + ":" + t.id) {
        api().stop();
        if (draft.snapshot) api().restore(draft.snapshot);
        api().configureExperiment({
          task: t,
          config: cfg,
          condition: f.condition,
          restored: Boolean(draft.snapshot),
          reset: !draft.snapshot,
        });
        api().open(
          r.view === "train" ? "train" : "design",
          draft.snapshot?.design?.mode || mode(),
        );
        mounted = s().id + ":" + t.id;
      } else if (api()) api().open(r.view === "train" ? "train" : "design");
    }
    function instruction(t, condition) {
      if (t.experiment === 1) {
        if (t.variant === "remove")
          return "Laat precies één positieve referentievoorwaarde weg: gewonnen of binnen twee zoekstappen. Verander verder niets.";
        if (t.variant === "add")
          return "Voeg één nieuwe positieve voorwaarde toe: een winreeks, winnen met grote afbeeldingen of het hele potje winnen. Geef die +2 punten. Verander verder niets.";
        return "Gebruik de referentieregels zonder wijziging.";
      }
      if (t.experiment === 2)
        return (
          "Verander alleen de positieve puntenwaarde van ‘" +
          P.names[condition] +
          "’. Lager blijft boven nul, hoger wordt groter dan de referentiewaarde. De referentie blijft gelijk."
        );
      return (
        "Gebruik " +
        P.configuration(t, {}, condition).k +
        " symbolen per kaart met dezelfde beloningsregels, 13 kaarten en overlap 1. De kaarten zijn niet identiek bij verschillende aantallen symbolen."
      );
    }
    function hideFrame() {
      frame.hidden = true;
      slide.hidden = false;
      slide.classList.remove("research-compact");
      if (api()) api().open("inactive");
    }
    function comparison(e) {
      const f = flow(),
        ts = f.tasks.filter((t) => t.experiment === e),
        rows = ts.map((t) => ({ t, run: f.selected[t.id]?.run }));
      return (
        '<div class="research-results">' +
        rows
          .map(
            ({ t, run }) =>
              "<article><h3>" +
              h(P.variants[t.variant]) +
              "</h3><p>" +
              h(team.group.members.find((m) => m.id === t.ownerId)?.name) +
              "</p>" +
              (run
                ? '<div class="result-metric"><strong>' +
                  pct(run.evaluation.rate) +
                  '</strong><span>gewonnen evaluatiepotjes</span><progress max="1" value="' +
                  run.evaluation.rate +
                  '"></progress></div><div class="result-metric"><strong>' +
                  num(run.evaluation.avgSteps) +
                  '</strong><span>gemiddelde zoekstappen</span><progress max="8" value="' +
                  run.evaluation.avgSteps +
                  '"></progress></div><div class="result-metric"><strong>' +
                  pct(run.evaluation.avgSteps / run.params.k) +
                  '</strong><span>aandeel symbolen bekeken</span><progress max="1" value="' +
                  run.evaluation.avgSteps / run.params.k +
                  '"></progress></div><p>Baseline: ' +
                  pct(run.baseline.rate) +
                  ". " +
                  run.params.k +
                  " symbolen, " +
                  run.params.cards +
                  " kaarten.</p><details><summary>Regels en leercurve</summary><ul>" +
                  run.params.rules
                    .filter((x) => x.enabled !== false)
                    .map(
                      (x) =>
                        "<li>" +
                        h(x.label || P.names[x.id]) +
                        ": " +
                        num(x.points) +
                        "</li>",
                    )
                    .join("") +
                  "</ul>" +
                  curve(run.series) +
                  "</details>"
                : "<p>Geen resultaat beschikbaar. " +
                  h(f.waivers[t.id]?.reason || "Nog niet gekozen.") +
                  "</p>") +
              "</article>",
          )
          .join("") +
        "</div>"
      );
    }
    function curve(series) {
      const ps = (series || [])
        .map(
          (p) => 10 + (280 * p.games) / P.base.games + "," + (95 - 80 * p.rate),
        )
        .join(" ");
      return (
        '<svg viewBox="0 0 300 115" role="img" aria-label="Winkans tijdens training, van 0 tot 100 procent, 0 tot 1500 potjes"><path d="M10 15V95H290" fill="none" stroke="#a3b4c5"/><polyline points="' +
        ps +
        '" fill="none" stroke="#145f9e" stroke-width="2"/><text x="10" y="110" font-size="9">0</text><text x="260" y="110" font-size="9">1500</text></svg>'
      );
    }
    function shared() {
      hideFrame();
      const f = flow(),
        r = init(),
        answers = r.comparisonDrafts?.[f.experiment] || ["", "", ""];
      slide.innerHTML =
        '<span class="eyebrow">Experiment ' +
        f.experiment +
        ' · Samen</span><h2 tabindex="-1">Vergelijk jullie resultaten</h2><p>' +
        h(P.questions[f.experiment]) +
        " Gebruik de metingen om jullie verwachting te controleren. Een verschil in beloning garandeert geen verbetering.</p>" +
        comparison(f.experiment) +
        (team.isLeader
          ? [
              "Wat hebben jullie veranderd en gelijk gehouden?",
              "Welk effect zie je in de metingen?",
              "Hoe verklaren jullie dit? Wat kun je uit deze meting niet concluderen?",
            ]
              .map(
                (q, i) =>
                  '<label class="field">' +
                  q +
                  '<textarea data-conclusion="' +
                  i +
                  '" maxlength="6000">' +
                  h(answers[i]) +
                  "</textarea></label>",
              )
              .join("") +
            (f.experiment === 1
              ? '<label>Welke positieve voorwaarde onderzoeken jullie bij experiment 2?<select data-weight-condition><option value="quick" ' +
                (r.condition !== "win" ? "selected" : "") +
                '>Match binnen twee zoekstappen (+2)</option><option value="win" ' +
                (r.condition === "win" ? "selected" : "") +
                ">Ronde gewonnen (+3)</option></select></label>"
              : "") +
            "<button data-research-conclusion " +
            (busy ? "disabled" : "") +
            ">Conclusie bewaren en verder</button>"
          : '<p class="goal">Bespreek de resultaten samen. ' +
            h(team.group.leaderName) +
            " bewaart jullie conclusie.</p>") +
        hints("comparison-" + f.experiment);
      WorkshopEvents.open(
        "comparison-" + f.experiment,
        "shared",
        team.isLeader && !store.readOnly,
      );
    }
    function reflection() {
      hideFrame();
      const r = init();
      slide.innerHTML =
        '<h2 tabindex="-1">Wat hebben jullie ontdekt?</h2>' +
        [1, 2, 3]
          .map(
            (e) =>
              "<details><summary>Vergelijking " +
              e +
              ": " +
              h(P.titles[e]) +
              "</summary>" +
              comparison(e) +
              "<ol>" +
              flow()
                .conclusions[e].answers.map((a) => "<li>" + h(a) + "</li>")
                .join("") +
              "</ol></details>",
          )
          .join("") +
        (team.isLeader
          ? reflections
              .map(
                (q, i) =>
                  '<label class="field">' +
                  q +
                  '<textarea data-final-reflection="' +
                  i +
                  '" maxlength="6000">' +
                  h(r.reflectionDraft?.[i]) +
                  "</textarea></label>",
              )
              .join("") +
            "<button data-research-reflection>Reflectie bewaren en naar spelen</button>"
          : "<p>Bespreek de reflectie op het scherm van " +
            h(team.group.leaderName) +
            ".</p>");
      WorkshopEvents.open(
        "final-reflection",
        "shared",
        team.isLeader && !store.readOnly,
      );
    }
    function play() {
      const r = init();
      slide.hidden = false;
      slide.classList.add("research-compact");
      frame.hidden = store.readOnly;
      slide.innerHTML =
        '<h2 tabindex="-1">Speel tegen een getrainde agent</h2><p>Kies hieronder een opgeslagen training. Je ziet de kaartenstapels en hoe de agent zoekt.</p><button data-research-free>Vrij verder onderzoeken</button>' +
        (team.isLeader
          ? "<button data-research-submit>Workshop inleveren</button>"
          : "<p>" +
            h(team.group.leaderName) +
            " kan jullie workshop inleveren.</p>");
      if (!frame.hasAttribute("src")) frame.src = "./agent/index.html";
      if (api()) {
        api().freeExperiment();
        api().setRuns([
          ...new Map(
            [
              ...(team.group.availableRuns || []),
              ...s().runs.map((x) => ({ ...x, studentName: s().names[0] })),
            ].map((x) => [x.id, x]),
          ).values(),
        ]);
        api().open("play");
      }
      WorkshopEvents.open("play", "individual", !store.readOnly);
    }
    function renderResearch() {
      init();
      if (init().free) {
        slide.hidden = false;
        slide.classList.add("research-compact");
        frame.hidden = store.readOnly;
        slide.innerHTML =
          "<h2>Vrij experimenteren</h2><p>Alle oorspronkelijke instellingen en vergelijkingen zijn hier beschikbaar. Deze runs tellen niet automatisch als een verplichte variant.</p><button data-research-return>Terug naar de workshop</button>";
        if (!frame.hasAttribute("src")) frame.src = "./agent/index.html";
        if (api() && mounted !== "free:" + s().id) {
          api().stop();
          if (s().agent) api().restore(s().agent);
          api().freeExperiment();
          api().open("design", mode());
          mounted = "free:" + s().id;
        }
        return;
      }
      const f = flow();
      if (!f) return;
      mounted = mounted.startsWith(s().id + ":") ? mounted : "";
      if (f.phase === "experiment-individual") individual();
      else if (f.phase === "experiment-shared") shared();
      else if (f.phase === "reflection") reflection();
      else if (f.phase === "play") play();
    }
    function changed(detail) {
      const r = init(),
        originalTaskId =
          detail.training?.taskId ||
          r.trainingAttempts.find((a) => a.id === detail.run?.attemptId)
            ?.taskId,
        t = !r.free
          ? flow()?.tasks.find((t) => t.id === originalTaskId) ||
            (flow()?.phase === "experiment-individual" ? task() : null)
          : null;
      if (t) {
        r.drafts[t.id] ||= {};
        r.drafts[t.id].snapshot = detail.snapshot;
      } else s().agent = detail.snapshot;
      s().mode = detail.snapshot.design.mode;
      if (detail.training) {
        const event = clone(detail.training);
        delete event.tick;
        let existing = r.trainingAttempts.find((x) => x.id === event.id);
        if (existing && existing.status !== "running") return;
        const idx = r.trainingAttempts.findIndex((x) => x.id === event.id);
        event.taskId = t?.id || event.taskId || "free";
        event.attempt =
          idx < 0
            ? r.trainingAttempts.filter((x) => x.taskId === event.taskId)
                .length + 1
            : r.trainingAttempts[idx].attempt;
        event.hintsBefore =
          P.hintRows(s())
            ?.filter((x) => x.taskId === event.taskId)
            .map((x) => x.hintId) || [];
        event.reference = clone(P.base);
        event.differences = Object.keys(P.base).filter(
          (k) => JSON.stringify(event.config[k]) !== JSON.stringify(P.base[k]),
        );
        if (idx < 0) r.trainingAttempts.push(event);
        else r.trainingAttempts[idx] = event;
        WorkshopEvents.record("training", event.taskId, {
          trainingId: event.id,
          status: event.status,
        });
      }
      if (detail.run && !s().runs.some((x) => x.id === detail.run.id)) {
        const run = clone(detail.run);
        if (t) {
          run.taskId = t.id;
          run.experimentId = t.experiment;
          run.variant = t.variant;
        }
        s().runs.push(run);
      }
      if (detail.game && !s().games.some((x) => x.id === detail.game.id))
        s().games.push(clone(detail.game));
      save(Boolean(detail.run || detail.training));
      if (detail.run) render(false);
    }
    async function action(fn) {
      if (busy || store.readOnly) return;
      busy = true;
      try {
        await fn();
        render(false);
      } catch (e) {
        notify(e.message);
      } finally {
        busy = false;
      }
    }
    slide.addEventListener("change", (e) => {
      const r = init(),
        el = e.target;
      if (el.matches("[data-research-task]")) {
        api()?.stop();
        r.activeTask = el.value;
        mounted = "";
        save();
        render(false);
      }
      if (el.matches("[data-selected-run]")) {
        const t = task();
        r.drafts[t.id] ||= {};
        r.drafts[t.id].runId = el.value;
        save();
      }
      if (el.matches("[data-weight-condition]")) {
        r.condition = el.value;
        save();
      }
    });
    slide.addEventListener("input", (e) => {
      const r = init(),
        el = e.target;
      if (el.dataset.conclusion !== undefined) {
        r.comparisonDrafts ||= {};
        r.comparisonDrafts[flow().experiment] ||= ["", "", ""];
        r.comparisonDrafts[flow().experiment][Number(el.dataset.conclusion)] =
          el.value;
        save();
      }
      if (el.dataset.finalReflection !== undefined) {
        r.reflectionDraft ||= ["", "", "", ""];
        r.reflectionDraft[Number(el.dataset.finalReflection)] = el.value;
        save();
      }
    });
    slide.addEventListener(
      "toggle",
      (e) => {
        const el = e.target;
        if (el.open && el.dataset.hintId)
          WorkshopEvents.hint(el.dataset.hintId, el.dataset.hintText);
      },
      true,
    );
    slide.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b || !s()?.flow) return;
      const r = init();
      if (b.dataset.researchView) {
        r.view = b.dataset.researchView;
        save();
        render(false);
      }
      if (b.hasAttribute("data-research-select"))
        action(async () => {
          const t = task(),
            id = slide.querySelector("[data-selected-run]").value;
          save(true);
          await store.flush();
          await team.act("select", { taskId: t.id, runId: id });
        });
      if (b.hasAttribute("data-research-conclusion"))
        action(async () => {
          const answers = r.comparisonDrafts?.[flow().experiment] || [];
          if (answers.length !== 3 || answers.some((x) => !x.trim()))
            throw Error("Beantwoord alle drie de vergelijkingsvragen.");
          WorkshopEvents.record("attempt", "comparison-" + flow().experiment, {
            scope: "shared",
            answers,
            correct: null,
            feedback: "Gezamenlijke conclusie ingediend",
          });
          await team.act("conclusion", {
            answers,
            condition: r.condition || "quick",
          });
          mounted = "";
        });
      if (b.hasAttribute("data-research-reflection"))
        action(async () => {
          const answers = r.reflectionDraft || [];
          if (answers.length !== 4 || answers.some((x) => !x.trim()))
            throw Error("Beantwoord de vier reflectievragen.");
          WorkshopEvents.record("attempt", "final-reflection", {
            scope: "shared",
            answers,
            correct: null,
            feedback: "Gezamenlijke reflectie ingediend",
          });
          await team.act("reflection", { answers });
        });
      if (b.hasAttribute("data-research-free")) {
        r.free = true;
        mounted = "";
        save();
        render(false);
      }
      if (b.hasAttribute("data-research-return")) {
        api()?.stop();
        r.free = false;
        mounted = "";
        save();
        render(false);
      }
      if (b.hasAttribute("data-research-submit"))
        document.getElementById("submit-dialog").showModal();
    });
    return {
      render: renderResearch,
      intro,
      changed,
      reset() {
        mounted = "";
      },
      interrupt() {
        const r = init();
        let changed = false;
        for (const a of r.trainingAttempts)
          if (a.status === "running") {
            a.status = "interrupted";
            a.endedAt = new Date().toISOString();
            a.interruption =
              "Sessie opnieuw geopend zonder actief trainingsproces";
            WorkshopEvents.record("training", a.taskId, {
              trainingId: a.id,
              status: "interrupted",
            });
            changed = true;
          }
        if (changed) save(true);
      },
      submit() {
        return action(async () => {
          await team.act("submit");
          await store.load();
        });
      },
    };
  }
  return { create };
})();
