(function () {
  const tabs = ["home", "projects", "experience", "skills", "facts"];
  const views = document.querySelectorAll("[data-page]");
  const tabLinks = document.querySelectorAll("[data-tab]");

  function tabFromHash() {
    const hash = location.hash.replace("#", "");
    if (hash === "haven" || hash === "rebates") return "projects";
    return tabs.includes(hash) ? hash : "home";
  }

  function showTab(name) {
    views.forEach((view) => {
      view.hidden = view.getAttribute("data-page") !== name;
    });
    tabLinks.forEach((link) => {
      if (link.getAttribute("data-tab") === name) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
  }

  function applyHash() {
    const hash = location.hash.replace("#", "");
    showTab(tabFromHash());
    if (hash === "haven" || hash === "rebates") {
      document.getElementById(hash)?.scrollIntoView();
    } else {
      window.scrollTo(0, 0);
    }
    requestAnimationFrame(markVisible);
  }

  window.addEventListener("hashchange", applyHash);
  applyHash();

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const revealNodes = document.querySelectorAll(
    "#home .eyebrow, #home h1, #home .lede, #home .portrait, #home .contact-row li, .project, .roles li, .skill-groups > div, .fact-list li"
  );

  function markVisible() {
    let n = 0;
    revealNodes.forEach((el) => {
      if (el.classList.contains("is-in") || el.closest("[hidden]")) return;
      const box = el.getBoundingClientRect();
      if (box.top < window.innerHeight * 0.92 && box.bottom > 24) {
        el.style.setProperty("--d", reduceMotion ? "0ms" : `${n * 70}ms`);
        el.classList.add("is-in");
        n += 1;
      }
    });
  }

  if (!reduceMotion) {
    document.documentElement.classList.add("js");
    const wave = document.querySelector(".wave");
    wave?.addEventListener("animationend", (event) => {
      if (event.animationName === "wave-hello") wave.classList.add("settled");
    });
    revealNodes.forEach((el) => el.classList.add("reveal"));
    markVisible();
    window.addEventListener("scroll", markVisible, { passive: true });
    window.addEventListener("resize", markVisible);
  }

  document.querySelectorAll("[data-optional-image]").forEach((img) => {
    const base = img.getAttribute("src").replace(/\.(jpe?g|png|webp)$/i, "");
    const exts = [".jpg", ".jpeg", ".png", ".webp"];
    let attempt = 0;
    const reveal = () => {
      const frame = img.closest("figure");
      if (!frame) return;
      frame.classList.add("is-ready");
      frame.closest(".home-top, li")?.classList.add("has-photo");
      requestAnimationFrame(markVisible);
    };
    img.addEventListener("load", reveal);
    img.addEventListener("error", () => {
      attempt += 1;
      if (attempt < exts.length) img.src = base + exts[attempt];
      else img.closest("figure")?.remove();
    });
    if (img.complete && img.naturalWidth > 0) reveal();
  });

  const phone = document.querySelector("[data-phone]");
  if (phone) {
    const panels = phone.querySelectorAll("[data-panel]");
    const tabs = phone.querySelectorAll("[data-view]");
    let kcal = 240;
    const target = 320;
    const kcalEl = phone.querySelector("[data-kcal]");
    const barEl = phone.querySelector("[data-bar]");
    const feedBtn = phone.querySelector("[data-feed]");
    const feedNote = phone.querySelector("[data-feed-note]");

    function show(view) {
      panels.forEach((panel) => {
        panel.hidden = panel.getAttribute("data-panel") !== view;
      });
      tabs.forEach((tab) => {
        const on = tab.getAttribute("data-view") === view;
        tab.setAttribute("aria-selected", on ? "true" : "false");
      });
    }

    tabs.forEach((tab) => {
      tab.addEventListener("click", () => show(tab.getAttribute("data-view")));
    });

    feedBtn.addEventListener("click", () => {
      if (kcal >= target) return;
      kcal = target;
      kcalEl.textContent = String(kcal);
      barEl.style.width = "100%";
      feedBtn.disabled = true;
      feedBtn.textContent = "At today's target";
      feedNote.textContent = "Treats past this point stay on their own line.";
    });
  }

  const form = document.querySelector("[data-checker]");
  if (!form) return;

  const result = form.querySelector("[data-result]");
  const zipInput = form.querySelector("#zip");
  const categoryInput = form.querySelector("#category");

  function render(html) {
    result.hidden = false;
    result.innerHTML = html;
  }

  function askEnrollment() {
    render(
      '<p class="status warn">Needs input</p>' +
        "<h3>One fact is still missing.</h3>" +
        "<p>The sample program is a CleanPowerSF bill credit. Enrollment isn’t on file, so the result stays open.</p>" +
        '<div class="choices">' +
        '<button type="button" class="choice" data-answer="yes">Yes, the account is enrolled</button>' +
        '<button type="button" class="choice" data-answer="no">No</button>' +
        '<button type="button" class="choice" data-answer="unknown">I don’t know</button>' +
        "</div>"
    );

    result.querySelectorAll("[data-answer]").forEach((button) => {
      button.addEventListener("click", () => {
        const answer = button.getAttribute("data-answer");
        if (answer === "yes") {
          render(
            '<p class="status ok">Possible match</p>' +
              "<h3>This one is a bill credit.</h3>" +
              "<p>The sample stops before a dollar figure. The real checker shows an amount only when that program row has an https source and a verification date within 90 days.</p>"
          );
        } else if (answer === "no") {
          render(
            '<p class="status bad">Not eligible</p>' +
              "<h3>This sample program doesn’t apply.</h3>" +
              "<p>Enrollment was a required condition. Another program would be another row.</p>"
          );
        } else {
          render(
            '<p class="status warn">Needs input</p>' +
              "<h3>Left open.</h3>" +
              "<p>An unknown fact stays unknown, and the household stays in needs-input.</p>"
          );
        }
      });
    });
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const zip = zipInput.value.replace(/\D/g, "");
    const category = categoryInput.value;
    zipInput.value = zip;

    if (zip.length !== 5) {
      render(
        '<p class="status bad">Can’t check</p>' +
          "<h3>ZIP codes are five digits.</h3>" +
          "<p>The checker waits for a full code.</p>"
      );
      return;
    }

    if (zip.startsWith("941") && category === "hpwh") {
      askEnrollment();
      return;
    }

    render(
      '<p class="status bad">No program</p>' +
        "<h3>Nothing in the sample set covers this.</h3>" +
        "<p>Try 94102 and a heat pump water heater. When the real database has no row, the result is empty.</p>"
    );
  });
})();
