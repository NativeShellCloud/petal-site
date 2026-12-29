// Points the main download button at the package for the reader's system. Without a match it goes to the list.
(() => {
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
  }

  // Copy button for command snippets.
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
      timer = setTimeout(() => { btn.textContent = idle; }, 2000);
    });
  }
})();
