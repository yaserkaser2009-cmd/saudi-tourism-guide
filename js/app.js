/**
 * منطق التطبيق التفاعلي — دليل السياحة في المملكة
 * يحاكي بنية الشاشات المترابطة، منتقي القائمة (ListPicker)، المتغير العام، والجمل الشرطية (If-then).
 */
(function () {
  const DATA = window.SAUDI_TOURISM_DATA;
  const STORAGE_KEY = "saudi_tourism_trip_plan_v1";

  // المتغير العام لحفظ المعلم المختار (Global Variable)
  let selectedLandmarkId = null;
  let activeFilter = "all";
  let savedTripIds = loadSavedTrips();

  // عناصر الواجهة
  const screens = {
    home: document.getElementById("screen-home"),
    detail: document.getElementById("screen-detail"),
    tips: document.getElementById("screen-tips")
  };

  const screensViewport = document.getElementById("screensViewport");
  const activeScreenBadge = document.getElementById("activeScreenBadge");
  const landmarksGrid = document.getElementById("landmarksGrid");
  const landmarksCountLabel = document.getElementById("landmarksCountLabel");
  const categoryFilters = document.getElementById("categoryFilters");
  const pickerSelectedLabel = document.getElementById("pickerSelectedLabel");
  const tripCountBadge = document.getElementById("tripCountBadge");
  const subtabPlanCount = document.getElementById("subtabPlanCount");

  // عناصر شاشة المعلم المستقلة
  const detailImage = document.getElementById("detailImage");
  const detailRegionBadge = document.getElementById("detailRegionBadge");
  const detailCategoryBadge = document.getElementById("detailCategoryBadge");
  const detailTitle = document.getElementById("detailTitle");
  const detailCity = document.getElementById("detailCity");
  const detailBestTime = document.getElementById("detailBestTime");
  const detailDuration = document.getElementById("detailDuration");
  const detailDescription = document.getElementById("detailDescription");
  const detailHighlights = document.getElementById("detailHighlights");
  const detailTip = document.getElementById("detailTip");
  const detailFavoriteBtn = document.getElementById("detailFavoriteBtn");
  const detailFavIcon = document.getElementById("detailFavIcon");
  const detailFavText = document.getElementById("detailFavText");

  // عناصر نافذة ListPicker
  const listPickerModal = document.getElementById("listPickerModal");
  const pickerSearchInput = document.getElementById("pickerSearchInput");
  const pickerOptionsList = document.getElementById("pickerOptionsList");

  // عناصر نافذة الهيكلة
  const architectureModal = document.getElementById("architectureModal");
  const archCurrentVar = document.getElementById("archCurrentVar");

  // عناصر شاشة النصائح
  const tipsAccordionList = document.getElementById("tipsAccordionList");
  const essentialsGrid = document.getElementById("essentialsGrid");
  const savedPlanContainer = document.getElementById("savedPlanContainer");

  function loadSavedTrips() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function persistSavedTrips() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(savedTripIds));
    } catch {
      // تجاهل أخطاء التخزين في الوضع الخاص
    }
    updateTripCounters();
  }

  function updateTripCounters() {
    const count = savedTripIds.length;
    tripCountBadge.textContent = String(count);
    subtabPlanCount.textContent = String(count);
  }

  /**
   * الدالة الشرطية (If-then Routing) لفتح شاشة المعلم المستقلة بناءً على المتغير العام
   */
  function selectLandmarkAndOpen(landmarkId) {
    selectedLandmarkId = landmarkId;
    archCurrentVar.textContent = landmarkId || "none";

    // الجملة الشرطية: التحقق من المعلم المختار وتحديث الشاشة المستقلة
    let matched = null;
    if (selectedLandmarkId === "alula") {
      matched = DATA.landmarks.find((item) => item.id === "alula");
    } else if (selectedLandmarkId === "diriyah") {
      matched = DATA.landmarks.find((item) => item.id === "diriyah");
    } else if (selectedLandmarkId === "jeddah") {
      matched = DATA.landmarks.find((item) => item.id === "jeddah");
    } else if (selectedLandmarkId === "abha") {
      matched = DATA.landmarks.find((item) => item.id === "abha");
    } else if (selectedLandmarkId === "ithra") {
      matched = DATA.landmarks.find((item) => item.id === "ithra");
    } else if (selectedLandmarkId === "farasan") {
      matched = DATA.landmarks.find((item) => item.id === "farasan");
    }

    if (!matched) return;

    pickerSelectedLabel.textContent = matched.shortName;
    populateDetailScreen(matched);
    showScreen("detail", `معلم: ${matched.city}`);
    window.location.hash = `landmark=${matched.id}`;
  }

  function populateDetailScreen(landmark) {
    detailImage.src = landmark.image;
    detailImage.alt = landmark.name;
    detailRegionBadge.textContent = landmark.region;
    detailCategoryBadge.textContent = landmark.category;
    detailTitle.textContent = landmark.name;
    detailCity.textContent = landmark.city;
    detailBestTime.textContent = landmark.bestTime;
    detailDuration.textContent = landmark.duration;
    detailDescription.textContent = landmark.description;
    detailTip.textContent = landmark.tip;

    detailHighlights.innerHTML = landmark.highlights
      .map((item) => `<li>${item}</li>`)
      .join("");

    syncDetailFavoriteState(landmark.id);
  }

  function syncDetailFavoriteState(landmarkId) {
    const isSaved = savedTripIds.includes(landmarkId);
    detailFavoriteBtn.classList.toggle("is-saved", isSaved);
    detailFavoriteBtn.setAttribute("aria-pressed", String(isSaved));
    detailFavIcon.textContent = isSaved ? "★" : "☆";
    detailFavText.textContent = isSaved ? "في خطتي" : "أضف لخطتي";
  }

  function showScreen(screenKey, subtitleText) {
    Object.entries(screens).forEach(([key, el]) => {
      const active = key === screenKey;
      el.hidden = !active;
      el.classList.toggle("is-active", active);
    });

    if (subtitleText) {
      activeScreenBadge.textContent = subtitleText;
    } else if (screenKey === "home") {
      activeScreenBadge.textContent = "الشاشة الرئيسة (Screen1)";
    } else if (screenKey === "tips") {
      activeScreenBadge.textContent = "شاشة المعلومات والنصائح";
    }

    document.querySelectorAll(".nav-item").forEach((btn) => {
      const target = btn.dataset.nav;
      const isActive =
        (screenKey === "home" && target === "home") ||
        (screenKey === "tips" && target === "tips");
      btn.classList.toggle("is-active", isActive);
    });

    screensViewport.scrollTop = 0;
  }

  function renderLandmarksGrid() {
    const items =
      activeFilter === "all"
        ? DATA.landmarks
        : DATA.landmarks.filter((l) => l.categoryKey === activeFilter);

    landmarksCountLabel.textContent = `${items.length} وجهات`;

    landmarksGrid.innerHTML = items
      .map(
        (item) => `
      <button type="button" class="landmark-card" data-landmark-id="${item.id}">
        <div class="landmark-thumb-wrap">
          <img src="${item.image}" alt="${item.name}" loading="lazy" />
          <span class="card-badge-overlay">${item.category}</span>
        </div>
        <div class="landmark-card-body">
          <div class="landmark-card-city">📍 ${item.region}</div>
          <h4 class="landmark-card-title">${item.name}</h4>
          <p class="landmark-card-summary">${item.summary}</p>
          <div class="landmark-card-footer">
            <span>🕒 ${item.bestTime}</span>
            <span>عرض التفاصيل ←</span>
          </div>
        </div>
      </button>
    `
      )
      .join("");
  }

  function renderPickerOptions(query = "") {
    const normalized = query.trim().toLowerCase();
    const filtered = DATA.landmarks.filter(
      (item) =>
        !normalized ||
        item.name.toLowerCase().includes(normalized) ||
        item.city.toLowerCase().includes(normalized) ||
        item.region.toLowerCase().includes(normalized) ||
        item.category.toLowerCase().includes(normalized)
    );

    if (filtered.length === 0) {
      pickerOptionsList.innerHTML = `<li class="empty-plan"><p>لم يتم العثور على معلم مطابق لبحثك.</p></li>`;
      return;
    }

    pickerOptionsList.innerHTML = filtered
      .map(
        (item) => `
      <li>
        <button type="button" class="picker-option-btn" data-pick-id="${item.id}">
          <span class="picker-option-main">
            <img src="${item.image}" alt="${item.name}" />
            <span>
              <strong>${item.name}</strong>
              <small>${item.region} • ${item.category}</small>
            </span>
          </span>
          <span>←</span>
        </button>
      </li>
    `
      )
      .join("");
  }

  function renderTipsAndEssentials() {
    tipsAccordionList.innerHTML = DATA.tips
      .map(
        (tip) => `
      <article class="tip-card">
        <div class="tip-card-top">
          <div class="tip-emoji">${tip.icon}</div>
          <div>
            <h3>${tip.title}</h3>
            <span class="tip-card-tag">${tip.tag}</span>
          </div>
        </div>
        <p class="tip-card-summary">${tip.summary}</p>
        <ul class="tip-details-list">
          ${tip.details.map((d) => `<li>${d}</li>`).join("")}
        </ul>
      </article>
    `
      )
      .join("");

    essentialsGrid.innerHTML = DATA.essentials
      .map(
        (item) => `
      <div class="essential-card">
        <div>
          <strong>${item.label}</strong>
          <small>${item.note}</small>
        </div>
        <span class="essential-value">${item.value}</span>
      </div>
    `
      )
      .join("");
  }

  function renderSavedPlan() {
    if (savedTripIds.length === 0) {
      savedPlanContainer.innerHTML = `
        <div class="empty-plan">
          <p>لم تضف أي معالم إلى خطتك السياحية بعد. استكشف المعالم واضغط على «أضف لخطتي».</p>
          <button type="button" class="btn-secondary" id="emptyExploreBtn">استعراض المعالم</button>
        </div>
      `;
      const btn = document.getElementById("emptyExploreBtn");
      if (btn) {
        btn.addEventListener("click", () => {
          showScreen("home");
          window.location.hash = "screen1";
        });
      }
      return;
    }

    const savedLandmarks = savedTripIds
      .map((id) => DATA.landmarks.find((l) => l.id === id))
      .filter(Boolean);

    savedPlanContainer.innerHTML = savedLandmarks
      .map(
        (item) => `
      <div class="saved-item">
        <img src="${item.image}" alt="${item.name}" />
        <div class="saved-item-info">
          <strong>${item.shortName}</strong>
          <span>${item.region}</span>
        </div>
        <div class="saved-item-actions">
          <button type="button" class="mini-btn mini-btn--open" data-open-saved="${item.id}">فتح</button>
          <button type="button" class="mini-btn" data-remove-saved="${item.id}">حذف</button>
        </div>
      </div>
    `
      )
      .join("");
  }

  function activateSubtab(subtabKey) {
    document.querySelectorAll(".subtab").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.subtab === subtabKey);
    });
    document.querySelectorAll(".subtab-panel").forEach((panel) => {
      const match = panel.id === `subtab-${subtabKey}`;
      panel.hidden = !match;
      panel.classList.toggle("is-active", match);
    });
    if (subtabKey === "myplan") {
      renderSavedPlan();
    }
  }

  function openListPicker() {
    pickerSearchInput.value = "";
    renderPickerOptions("");
    listPickerModal.hidden = false;
    setTimeout(() => pickerSearchInput.focus(), 50);
  }

  function closeListPicker() {
    listPickerModal.hidden = true;
  }

  function handleHashRoute() {
    const hash = window.location.hash.replace(/^#/, "");
    if (hash.startsWith("landmark=")) {
      const id = hash.split("=")[1];
      if (DATA.landmarks.some((l) => l.id === id)) {
        selectLandmarkAndOpen(id);
        return;
      }
    }
    if (hash === "tips") {
      showScreen("tips");
      return;
    }
    showScreen("home");
  }

  // ربط الأحداث
  document.getElementById("openListPickerBtn").addEventListener("click", openListPicker);
  document.getElementById("detailChangePickerBtn").addEventListener("click", openListPicker);
  document.getElementById("closeListPickerBtn").addEventListener("click", closeListPicker);
  listPickerModal.addEventListener("click", (e) => {
    if (e.target === listPickerModal) closeListPicker();
  });

  pickerSearchInput.addEventListener("input", (e) => {
    renderPickerOptions(e.target.value);
  });

  pickerOptionsList.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-pick-id]");
    if (!btn) return;
    closeListPicker();
    selectLandmarkAndOpen(btn.dataset.pickId);
  });

  landmarksGrid.addEventListener("click", (e) => {
    const card = e.target.closest("[data-landmark-id]");
    if (!card) return;
    selectLandmarkAndOpen(card.dataset.landmarkId);
  });

  categoryFilters.addEventListener("click", (e) => {
    const chip = e.target.closest("[data-filter]");
    if (!chip) return;
    activeFilter = chip.dataset.filter;
    categoryFilters.querySelectorAll(".filter-chip").forEach((c) => {
      c.classList.toggle("is-active", c === chip);
    });
    renderLandmarksGrid();
  });

  document.getElementById("goToTipsBtn").addEventListener("click", () => {
    showScreen("tips");
    activateSubtab("guides");
    window.location.hash = "tips";
  });

  document.getElementById("detailGoTipsBtn").addEventListener("click", () => {
    showScreen("tips");
    activateSubtab("guides");
    window.location.hash = "tips";
  });

  document.getElementById("headerTripBtn").addEventListener("click", () => {
    showScreen("tips");
    activateSubtab("myplan");
    window.location.hash = "tips";
  });

  document.getElementById("backToHomeBtn").addEventListener("click", () => {
    showScreen("home");
    window.location.hash = "screen1";
  });

  document.getElementById("tipsBackHomeBtn").addEventListener("click", () => {
    showScreen("home");
    window.location.hash = "screen1";
  });

  detailFavoriteBtn.addEventListener("click", () => {
    if (!selectedLandmarkId) return;
    if (savedTripIds.includes(selectedLandmarkId)) {
      savedTripIds = savedTripIds.filter((id) => id !== selectedLandmarkId);
    } else {
      savedTripIds = [...savedTripIds, selectedLandmarkId];
    }
    persistSavedTrips();
    syncDetailFavoriteState(selectedLandmarkId);
  });

  document.querySelector(".subtabs").addEventListener("click", (e) => {
    const tab = e.target.closest("[data-subtab]");
    if (!tab) return;
    activateSubtab(tab.dataset.subtab);
  });

  savedPlanContainer.addEventListener("click", (e) => {
    const openBtn = e.target.closest("[data-open-saved]");
    if (openBtn) {
      selectLandmarkAndOpen(openBtn.dataset.openSaved);
      return;
    }
    const removeBtn = e.target.closest("[data-remove-saved]");
    if (removeBtn) {
      const targetId = removeBtn.dataset.removeSaved;
      savedTripIds = savedTripIds.filter((id) => id !== targetId);
      persistSavedTrips();
      renderSavedPlan();
      if (selectedLandmarkId === targetId) {
        syncDetailFavoriteState(targetId);
      }
    }
  });

  document.querySelector(".bottom-nav").addEventListener("click", (e) => {
    const navBtn = e.target.closest("[data-nav]");
    if (!navBtn) return;
    const target = navBtn.dataset.nav;
    if (target === "home") {
      showScreen("home");
      window.location.hash = "screen1";
    } else if (target === "picker") {
      openListPicker();
    } else if (target === "tips") {
      showScreen("tips");
      activateSubtab("guides");
      window.location.hash = "tips";
    }
  });

  // تبديل وضع العرض على سطح المكتب (إطار الهاتف / ملء الشاشة)
  const toggleViewModeBtn = document.getElementById("toggleViewModeBtn");
  const viewModeIcon = document.getElementById("viewModeIcon");
  const viewModeLabel = document.getElementById("viewModeLabel");

  toggleViewModeBtn.addEventListener("click", () => {
    const isFull = document.body.classList.toggle("mode-full");
    document.body.classList.toggle("mode-phone", !isFull);
    viewModeIcon.textContent = isFull ? "📱" : "🖥️";
    viewModeLabel.textContent = isFull ? "عرض الجوال" : "عرض ملء الشاشة";
  });

  // نافذة هيكلة التطبيق
  document.getElementById("openArchitectureBtn").addEventListener("click", () => {
    architectureModal.hidden = false;
  });
  document.getElementById("closeArchModalBtn").addEventListener("click", () => {
    architectureModal.hidden = true;
  });
  architectureModal.addEventListener("click", (e) => {
    if (e.target === architectureModal) architectureModal.hidden = true;
  });

  window.addEventListener("hashchange", handleHashRoute);

  // التهيئة الأولية
  updateTripCounters();
  renderLandmarksGrid();
  renderTipsAndEssentials();
  renderSavedPlan();
  handleHashRoute();
})();
