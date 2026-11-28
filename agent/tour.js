"use strict";

const tour = (() => {
  const layer = document.getElementById("tourLayer");
  const tip = layer.querySelector(".tourTip");
  const ring = layer.querySelector(".spotlight");
  const title = document.getElementById("tourTitle");
  const copy = document.getElementById("tourCopy");
  const next = document.getElementById("tourNext");
  const back = document.getElementById("tourBack");
  let target, step = 0, frame = 0;

  function steps() {
    const python = design.mode === "code";
    return [
      ["design", "#deckFields", "Stel je kaartspel in", "Kies de grootte van het spel en de overlap. De keuzelijsten tonen alle combinaties die deze generator kan maken."],
      ["design", "#strategies", "Bekijk de zes zoekstrategieën", "Elke strategie bepaalt in welke volgorde de agent symbolen bekijkt. De agent leert straks wanneer hij welke strategie kiest."],
      ["design", python ? ".code-surface" : ".block-toolbar", python ? "Schrijf een beloning in Python" : "Bouw een beloning met blokken", python
        ? "Schrijf hier je als-regels. Met punten += 3 geef je drie punten als de voorwaarde geldt. Gebruik Codehulp voor de beschikbare voorwaarden."
        : "Kies een voorwaarde en voeg een blok toe. Vul daarna in hoeveel punten je agent voor dat gedrag krijgt of verliest."],
      ["train", "#trainBtn", "Start een training", "Kies hoeveel potjes je agent oefent. Met Start training test je de beloningsregels die je zojuist hebt ingesteld."],
      ["train", "#outputPanel", "Lees je resultaten", "Hier zie je de leercurve en het resultaat op nieuwe testpotjes. Vergelijk de winkans en zoekstappen. Bij Alle statistieken zie je de gekozen strategieën."]
    ];
  }

  function place(scroll = false) {
    if (!layer.open || !target) return;
    const width = layer.clientWidth, height = layer.clientHeight;
    const gap = 10, pad = 6;
    let rect = target.getBoundingClientRect();
    const tipWidth = tip.offsetWidth, tipHeight = tip.offsetHeight;
    const right = width - rect.right >= tipWidth + 2 * gap;
    const left = rect.left >= tipWidth + 2 * gap;
    const available = Math.max(20, height - (left || right ? 2 * gap : tipHeight + 3 * gap));
    if (scroll) {
      const ideal = (available - Math.min(available, rect.height)) / 2 + gap;
      window.scrollBy({top:rect.top - ideal,behavior:"instant"});
      rect = target.getBoundingClientRect();
    }
    const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
    const x1 = clamp(rect.left-pad, 1, width-1), x2 = clamp(rect.right+pad, x1+1, width-1);
    const y1 = clamp(rect.top-pad, 1, height-1);
    let y2 = clamp(rect.bottom+pad, y1+1, height-1);
    let x, y;
    if (right || left) {
      x = right ? x2+gap : x1-tipWidth-gap;
      y = clamp((y1+y2-tipHeight)/2, gap, height-tipHeight-gap);
    } else {
      x = clamp((x1+x2-tipWidth)/2, 8, width-tipWidth-8);
      if (height-y2 >= tipHeight+2*gap) y = y2+gap;
      else if (y1 >= tipHeight+2*gap) y = y1-tipHeight-gap;
      else {
        y = height-tipHeight-gap;
        y2 = Math.min(y2, y-gap);
      }
    }
    Object.assign(ring.style, { left:x1+"px", top:y1+"px", width:(x2-x1)+"px", height:Math.max(1,y2-y1)+"px" });
    Object.assign(tip.style, { left:x+"px", top:y+"px" });
  }

  function show() {
    const [page, selector, heading, body] = steps()[step];
    switchPage(page);
    target = document.querySelector(selector);
    title.textContent = heading;
    copy.textContent = body;
    document.getElementById("tourCount").textContent = `Stap ${step+1} van 5`;
    next.textContent = step === 4 ? "Aan de slag" : "Volgende";
    back.disabled = step === 0;
    title.focus({preventScroll:true});
    place(true);
  }
  function end() {
    if (!layer.open) return;
    layer.close();
    cancelAnimationFrame(frame);
    document.body.classList.remove("touring");
    target = null;
    switchPage("design");
    window.scrollTo(0,0);
    document.getElementById("repeatTour").focus({preventScroll:true});
  }
  function start() {
    if (layer.open) return;
    tourSeen = true;
    persist();
    step = 0;
    document.body.classList.add("touring");
    layer.showModal();
    show();
  }
  function queue(scroll) {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => place(scroll));
  }
  document.getElementById("repeatTour").onclick = start;
  document.getElementById("tourSkip").onclick = end;
  next.onclick = () => { if (step === 4) end(); else {step++;show();} };
  back.onclick = () => { if (step) {step--;show();} };
  layer.addEventListener("cancel", event => { event.preventDefault(); end(); });
  window.addEventListener("resize", () => { if (layer.open) queue(true); });
  window.addEventListener("scroll", () => { if (layer.open) queue(false); }, {passive:true});
  return {active: () => layer.open, start, end};
})();
