(function () {
  const lang = document.documentElement.lang === "pl" ? "pl" : "en";
  let unit = lang === "en" ? "lbs" : "kg";

  const btnLbs = document.getElementById("unit-lbs");
  const btnKg = document.getElementById("unit-kg");
  const weightInput = document.getElementById("calc-weight");
  const weightLabel = document.getElementById("weight-unit-label");
  const stageSelect = document.getElementById("calc-stage");
  const densitySelect = document.getElementById("calc-density");

  const resKcal = document.getElementById("res-kcal");
  const resPortion = document.getElementById("res-portion");
  const resPortionSub = document.getElementById("res-portion-sub");
  const resWater = document.getElementById("res-water");
  const resWaterSub = document.getElementById("res-water-sub");
  const resMeals = document.getElementById("res-meals");

  const stageConfig = {
    puppy_young: { factor: 2.0, mealsEn: "4 meals / day", mealsPl: "4 posiłki dziennie" },
    puppy_mid: { factor: 1.6, mealsEn: "3 meals / day", mealsPl: "3 posiłki dziennie" },
    adult_neutered: { factor: 1.6, mealsEn: "2 meals / day", mealsPl: "2 posiłki dziennie" },
    adult_active: { factor: 1.8, mealsEn: "2 meals / day", mealsPl: "2 posiłki dziennie" },
    weight_loss: { factor: 1.0, mealsEn: "2–3 measured meals", mealsPl: "2–3 odmierzone posiłki" },
    senior: { factor: 1.4, mealsEn: "2 gentle meals", mealsPl: "2 lekkostrawne posiłki" },
    nursing: { factor: 3.0, mealsEn: "3–4 rich meals", mealsPl: "3–4 bogate posiłki" }
  };

  function recalc() {
    if (!weightInput || !stageSelect || !densitySelect) return;
    let rawW = parseFloat(weightInput.value);
    if (!rawW || rawW <= 0) rawW = unit === "lbs" ? 22 : 10;

    const kg = unit === "lbs" ? rawW * 0.45359237 : rawW;
    const clampedKg = Math.max(0.5, Math.min(95, kg));
    const cfg = stageConfig[stageSelect.value] || stageConfig.adult_neutered;
    const kcalPer100g = parseFloat(densitySelect.value) || 370;

    // FEDIAF / WSAVA Resting Energy Requirement: 70 * (kg ^ 0.75)
    const rer = 70 * Math.pow(clampedKg, 0.75);
    const der = Math.round(rer * cfg.factor);
    const grams = Math.round((der / kcalPer100g) * 100);
    const oz = (grams / 28.3495).toFixed(1);
    const cups = (grams / 105).toFixed(2); // ~105g per standard 8oz measuring cup of dry kibble
    const waterMl = Math.round(clampedKg * 55);
    const waterOz = Math.round(waterMl / 29.5735);

    resKcal.textContent = der + " kcal";
    if (lang === "en") {
      resPortion.textContent = grams + " g / day";
      resPortionSub.textContent =
        kcalPer100g >= 300
          ? "≈ " + oz + " oz (approx. " + cups + " US cups)"
          : "≈ " + oz + " oz total wet/fresh food";
      resWater.textContent = waterOz + " fl oz";
      resWaterSub.textContent = "≈ " + waterMl + " ml fresh water daily";
      resMeals.textContent = cfg.mealsEn;
    } else {
      resPortion.textContent = grams + " g / dzień";
      resPortionSub.textContent = "Podziel na zalecaną liczbę posiłków";
      resWater.textContent = waterMl + " ml";
      resWaterSub.textContent = "Świeża woda w misce przez cały dzień";
      resMeals.textContent = cfg.mealsPl;
    }
  }

  function setUnit(nextUnit) {
    if (nextUnit === unit) return;
    const cur = parseFloat(weightInput.value) || (unit === "lbs" ? 22 : 10);
    unit = nextUnit;
    if (unit === "lbs") {
      weightInput.value = (cur * 2.20462).toFixed(1);
      if (weightLabel) weightLabel.textContent = lang === "en" ? "Dog’s Weight (lbs):" : "Waga psa (lbs):";
    } else {
      weightInput.value = (cur * 0.45359237).toFixed(1);
      if (weightLabel) weightLabel.textContent = lang === "en" ? "Dog’s Weight (kg):" : "Waga psa (kg):";
    }
    if (btnLbs) btnLbs.classList.toggle("active", unit === "lbs");
    if (btnKg) btnKg.classList.toggle("active", unit === "kg");
    recalc();
  }

  if (btnLbs) btnLbs.addEventListener("click", () => setUnit("lbs"));
  if (btnKg) btnKg.addEventListener("click", () => setUnit("kg"));
  if (weightInput) weightInput.addEventListener("input", recalc);
  if (stageSelect) stageSelect.addEventListener("change", recalc);
  if (densitySelect) densitySelect.addEventListener("change", recalc);
  recalc();

  // Directory live filtering (Foods & Health)
  function wireFilter(sectionId) {
    const root = document.getElementById(sectionId);
    if (!root) return;
    const search = root.querySelector("[data-search]");
    const chips = root.querySelectorAll("[data-filter]");
    const cards = root.querySelectorAll("[data-item]");
    const counter = root.querySelector("[data-count]");
    let activeFilter = "all";

    function apply() {
      const q = (search ? search.value : "").trim().toLowerCase();
      let shown = 0;
      cards.forEach((c) => {
        const st = c.getAttribute("data-status") || "";
        const text = (c.textContent || "").toLowerCase();
        const matchFilter = activeFilter === "all" || st === activeFilter;
        const matchQ = !q || text.includes(q);
        const visible = matchFilter && matchQ;
        c.style.display = visible ? "" : "none";
        if (visible) shown++;
      });
      if (counter) {
        counter.textContent =
          lang === "en"
            ? "Showing " + shown + " of " + cards.length
            : "Wyświetlono " + shown + " z " + cards.length;
      }
    }

    chips.forEach((ch) => {
      ch.addEventListener("click", () => {
        chips.forEach((x) => x.classList.remove("active"));
        ch.classList.add("active");
        activeFilter = ch.getAttribute("data-filter") || "all";
        apply();
      });
    });
    if (search) search.addEventListener("input", apply);
    apply();
  }

  wireFilter("foods-section");
  wireFilter("health-section");
  wireFilter("breeds-section");
})();
