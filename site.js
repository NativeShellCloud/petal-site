// Enhances download detection, OS card highlighting, command copy feedback, and screenshot lightbox.
(() => {
  const isZh = (document.documentElement.lang || "").toLowerCase().startsWith("zh");

  // 1. OS detection: point the main download button at the reader's system & highlight matching card.
  const platform = navigator.userAgentData?.platform ?? navigator.platform ?? "";
  if (!(/Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || (/Mac/.test(platform) && navigator.maxTouchPoints > 1))) {
    const os = /Win/i.test(platform) ? "windows" : /Mac/i.test(platform) ? "macos" : /Linux/i.test(platform) ? "linux" : "";
    const link = os && document.querySelector(`[data-os="${os}"]`);
    const button = document.querySelector("[data-download]");
    if (link && button) {
      button.href = link.href;
      button.textContent = button.dataset.download.replace("{os}", { windows: "Windows", macos: "macOS", linux: "Linux" }[os]);
      const note = document.querySelector("[data-download-note]");
      if (note && link.dataset.note) note.textContent = link.dataset.note;
    }
    const card = os && document.querySelector(`[data-os-card="${os}"]`);
    if (card) {
      card.classList.add("is-current");
      const title = card.querySelector("dt");
      if (title && !title.querySelector(".os-badge")) {
        const badge = document.createElement("span");
        badge.className = "os-badge";
        badge.dataset.osBadge = os;
        badge.textContent = isZh ? "当前系统" : "Your system";
        title.appendChild(badge);
      }
    }
  }

  // 2. Copy button for command snippets.
  for (const btn of document.querySelectorAll("[data-copy]")) {
    const code = btn.closest(".cmd")?.querySelector("code");
    if (!code) continue;
    let timer;
    const idle = btn.textContent;
    btn.addEventListener("click", async () => {
      const text = code.textContent ?? "";
      let ok = false;
      try {
        if (navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(text);
          ok = true;
        }
      } catch {
        // Fallback below.
      }
      if (!ok) {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        ok = document.execCommand("copy");
        ta.remove();
      }
      if (!ok) return;
      clearTimeout(timer);
      btn.textContent = btn.dataset.copied || idle;
      btn.classList.add("is-copied");
      timer = setTimeout(() => {
        btn.textContent = idle;
        btn.classList.remove("is-copied");
      }, 2000);
    });
  }

  // 3. Interactive native <dialog> lightbox for all app screenshots.
  const shotImgs = [...document.querySelectorAll('figure > img[src*="assets/shots/"]')];
  if (shotImgs.length > 0 && typeof HTMLDialogElement !== "undefined") {
    const labels = isZh
      ? {
          zoom: "查看大图",
          openPrefix: "查看大图：",
          close: "关闭",
          dialogLabel: "应用截图预览",
        }
      : {
          zoom: "Zoom",
          openPrefix: "View full-size screenshot: ",
          close: "Close",
          dialogLabel: "Screenshot preview",
        };

    let dialog = null;
    let dlgMedia = null;
    let dlgCaption = null;
    let closeBtn = null;
    let lastTrigger = null;

    const ensureDialog = () => {
      if (dialog) return;
      dialog = document.createElement("dialog");
      dialog.className = "lightbox";
      dialog.setAttribute("aria-label", labels.dialogLabel);
      dialog.innerHTML =
        `<div class="lightbox-inner">` +
          `<div class="lightbox-bar">` +
            `<p class="lightbox-caption"></p>` +
            `<button type="button" class="lightbox-close" aria-label="${labels.close}">` +
              `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8"/></svg>` +
              `<span>${labels.close}</span>` +
            `</button>` +
          `</div>` +
          `<div class="lightbox-media"></div>` +
        `</div>`;
      document.body.appendChild(dialog);

      dlgMedia = dialog.querySelector(".lightbox-media");
      dlgCaption = dialog.querySelector(".lightbox-caption");
      closeBtn = dialog.querySelector(".lightbox-close");

      const closeDialog = () => {
        if (dialog.open) dialog.close();
      };

      closeBtn.addEventListener("click", closeDialog);
      dialog.addEventListener("click", (e) => {
        if (e.target === dialog) closeDialog();
      });
      dialog.addEventListener("close", () => {
        dlgMedia.textContent = "";
        if (lastTrigger && document.contains(lastTrigger)) {
          lastTrigger.focus();
        }
        lastTrigger = null;
      });
    };

    for (const img of shotImgs) {
      const fig = img.parentElement;
      if (!fig) continue;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "shot";
      btn.setAttribute("aria-label", `${labels.openPrefix}${img.alt || ""}`.trim());
      btn.setAttribute("aria-haspopup", "dialog");

      const hint = document.createElement("span");
      hint.className = "shot-hint";
      hint.setAttribute("aria-hidden", "true");
      hint.innerHTML =
        `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">` +
          `<circle cx="7" cy="7" r="4.5"/><path d="M10.5 10.5 14 14M7 5v4M5 7h4"/>` +
        `</svg>` +
        `<span>${labels.zoom}</span>`;

      fig.insertBefore(btn, img);
      btn.appendChild(img);
      btn.appendChild(hint);

      btn.addEventListener("click", () => {
        ensureDialog();
        lastTrigger = btn;
        const fullImg = document.createElement("img");
        fullImg.src = img.currentSrc || img.src;
        fullImg.alt = img.alt || "";
        dlgMedia.textContent = "";
        dlgMedia.appendChild(fullImg);
        dlgCaption.textContent = img.alt || "";
        dialog.showModal();
        closeBtn.focus();
      });
    }
  }
})();
