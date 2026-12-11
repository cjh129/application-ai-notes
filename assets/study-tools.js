(() => {
  const storageKey = "application-ai-notes-progress-v1";
  const legacyStorageKey = "apply-ai-notes-progress-v1";
  const noteIds = ["gpt-deepseek", "github-pages"];
  let progress = loadProgress();

  function loadProgress() {
    try {
      const saved = JSON.parse(
        localStorage.getItem(storageKey) || localStorage.getItem(legacyStorageKey) || "{}"
      );
      return saved && typeof saved === "object" ? saved : {};
    } catch {
      return {};
    }
  }

  function saveProgress() {
    try {
      localStorage.setItem(storageKey, JSON.stringify(progress));
    } catch {
      // The current page still works when storage is unavailable.
    }
  }

  function completedCount() {
    return noteIds.filter((id) => progress[id] === true).length;
  }

  function setCompleted(noteId, completed) {
    if (completed) {
      progress[noteId] = true;
    } else {
      delete progress[noteId];
    }
    saveProgress();
    renderProgress();
  }

  function renderProgress() {
    const count = completedCount();
    const percent = Math.round((count / noteIds.length) * 100);

    document.querySelectorAll("[data-progress-label]").forEach((element) => {
      element.textContent = `已完成 ${count} / ${noteIds.length}`;
    });

    document.querySelectorAll("[data-progress-bar]").forEach((element) => {
      element.style.width = `${percent}%`;
      element.parentElement?.setAttribute("aria-valuenow", String(percent));
    });

    document.querySelectorAll("[data-progress-hint]").forEach((element) => {
      if (count === 0) {
        element.textContent = "尚未开始，点击目录开始学习";
      } else if (count === noteIds.length) {
        element.textContent = "全部完成，点击目录回顾";
      } else {
        element.textContent = `继续学习，还剩 ${noteIds.length - count} 篇`;
      }
    });

    document.querySelectorAll("[data-note-status]").forEach((element) => {
      const completed = progress[element.dataset.noteStatus] === true;
      element.textContent = completed ? "已完成" : "未开始";
      element.classList.toggle("is-complete", completed);
    });

    document.querySelectorAll("[data-complete-toggle]").forEach((button) => {
      const noteId = button.dataset.noteId || document.body.dataset.noteId;
      const completed = progress[noteId] === true;
      button.setAttribute("aria-pressed", String(completed));
      button.textContent = completed ? "取消完成标记" : "标记为已完成";
      button.classList.toggle("is-complete", completed);
    });
  }

  function announce(message) {
    let toast = document.querySelector(".study-toast");
    if (!toast) {
      toast = document.createElement("p");
      toast.className = "study-toast";
      toast.setAttribute("role", "status");
      toast.setAttribute("aria-live", "polite");
      document.body.append(toast);
    }
    toast.textContent = message;
    toast.classList.add("is-visible");
    window.clearTimeout(announce.timeout);
    announce.timeout = window.setTimeout(() => {
      toast.classList.remove("is-visible");
    }, 2200);
  }

  document.addEventListener("click", (event) => {
    const completeButton = event.target.closest("[data-complete-toggle]");
    if (completeButton) {
      const noteId = completeButton.dataset.noteId || document.body.dataset.noteId;
      const completed = progress[noteId] === true;
      setCompleted(noteId, !completed);
      announce(completed ? "已恢复为未完成" : "学习进度已保存");
      return;
    }

    const filterButton = event.target.closest("[data-filter]");
    if (filterButton) {
      document.querySelectorAll("[data-filter]").forEach((button) => {
        button.setAttribute("aria-pressed", String(button === filterButton));
      });
      applyFilters();
      return;
    }

    const quizButton = event.target.closest("[data-quiz-random]");
    if (quizButton) {
      const questions = [...document.querySelectorAll("[data-quiz-item]")];
      if (!questions.length) return;
      questions.forEach((question) => {
        question.open = false;
      });
      const selected = questions[Math.floor(Math.random() * questions.length)];
      selected.open = true;
      selected.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  });

  const searchInput = document.querySelector("[data-note-search]");
  const resultStatus = document.querySelector("[data-search-status]");
  const emptyState = document.querySelector("[data-search-empty]");

  function applyFilters() {
    const query = searchInput?.value.trim().toLocaleLowerCase("zh-CN") || "";
    const activeFilter =
      document.querySelector("[data-filter][aria-pressed='true']")?.dataset.filter || "all";
    let visibleCount = 0;

    document.querySelectorAll("[data-note-card]").forEach((card) => {
      const cardText = `${card.textContent} ${card.dataset.keywords || ""}`.toLocaleLowerCase("zh-CN");
      const matchesQuery = !query || cardText.includes(query);
      const matchesFilter = activeFilter === "all" || card.dataset.category === activeFilter;
      const visible = matchesQuery && matchesFilter;
      card.hidden = !visible;
      if (visible) visibleCount += 1;
    });

    if (resultStatus) {
      resultStatus.textContent = query
        ? `找到 ${visibleCount} 个匹配分类`
        : `当前显示 ${visibleCount} 个分类`;
    }
    if (emptyState) emptyState.hidden = visibleCount !== 0;
  }

  searchInput?.addEventListener("input", applyFilters);
  searchInput?.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      searchInput.value = "";
      applyFilters();
      searchInput.blur();
    }
  });

  document.addEventListener("keydown", (event) => {
    const isTyping = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || "");
    if (event.key === "/" && !isTyping && searchInput) {
      event.preventDefault();
      searchInput.focus();
    }
  });

  document.addEventListener("notesrendered", () => {
    const content = document.querySelector("#note-content");
    if (!content) return;
    const characterCount = content.textContent.replace(/\s/g, "").length;
    const minutes = Math.max(1, Math.ceil(characterCount / 400));
    document.querySelectorAll("[data-reading-time]").forEach((element) => {
      element.textContent = `预计阅读 ${minutes} 分钟`;
    });
  });

  renderProgress();
  applyFilters();
})();
