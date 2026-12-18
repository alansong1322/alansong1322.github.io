const preview = document.querySelector("dialog");
const content = preview.querySelector(".preview-content");
const videoLink = document.querySelector('[data-preview="video"]');
const clip = videoLink.querySelector("video");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

function playClip() {
  if (!reducedMotion.matches && !preview.open) {
    clip.play().catch(() => {}); // Keep the poster if autoplay is blocked.
  }
}

function stopClip() {
  clip.pause();
  if (clip.readyState) clip.currentTime = 0;
}

videoLink.addEventListener("mouseenter", playClip);
videoLink.addEventListener("mouseleave", stopClip);
videoLink.addEventListener("focus", () => {
  if (videoLink.matches(":focus-visible")) playClip();
});
videoLink.addEventListener("blur", stopClip);
clip.addEventListener("playing", () => videoLink.classList.add("playing"));
clip.addEventListener("pause", () => videoLink.classList.remove("playing"));

for (const link of document.querySelectorAll("[data-preview]")) {
  link.addEventListener("click", (event) => {
    if (!preview.showModal || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (link === videoLink && !clip.canPlayType("video/mp4")) return;
    event.preventDefault();
    stopClip();
    if (link === videoLink) {
      const video = document.createElement("video");
      video.controls = true;
      video.playsInline = true;
      video.autoplay = true;
      video.muted = true;
      video.poster = clip.poster;
      video.src = link.href;
      video.setAttribute("aria-label", "OpenVGL reconstruction and results");
      content.replaceChildren(video);
    } else {
      const full = document.createElement("a");
      full.href = link.href;
      full.title = "Open full-resolution image";
      full.append(link.querySelector("img").cloneNode());
      content.replaceChildren(full);
    }
    preview.showModal();
  });
}
preview.addEventListener("close", () => {
  content.querySelector("video")?.pause();
  content.replaceChildren();
});
preview.addEventListener("click", (event) => {
  if (event.target === preview) preview.close();
});

for (const citation of document.querySelectorAll(".citation")) {
  const code = citation.querySelector("code");
  const button = document.createElement("button");
  button.textContent = "Copy citation";
  button.setAttribute("aria-live", "polite");
  citation.append(button);
  let reset;
  button.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(code.textContent);
      button.textContent = "Copied!";
    } catch {
      // File URLs and some browsers restrict clipboard access.
      window.getSelection().selectAllChildren(code);
      button.textContent = "Citation selected — use Ctrl+C or ⌘C";
    }
    clearTimeout(reset);
    reset = setTimeout(() => { button.textContent = "Copy citation"; }, 2500);
  });
}
