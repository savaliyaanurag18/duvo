const preview = document.querySelector(".layout-stage");
const layoutControls = [...document.querySelectorAll("[data-layout]")];
const swap = document.querySelector(".swap");
const caption = document.querySelector("#layout-caption");

function renderLayout(layout, isSwapped) {
  preview.dataset.active = layout;
  preview.dataset.swapped = String(isSwapped);
  swap.setAttribute("aria-pressed", String(isSwapped));

  for (const control of layoutControls) {
    control.setAttribute("aria-pressed", String(control.dataset.layout === layout));
  }

  const label = layoutControls.find((control) => control.dataset.layout === layout)
    .querySelector("strong").textContent;
  caption.textContent = `${label} · ${isSwapped ? "Front" : "Rear"} view leads`;
}

for (const control of layoutControls) {
  control.addEventListener("click", () => {
    renderLayout(control.dataset.layout, preview.dataset.swapped === "true");
  });
}

swap.addEventListener("click", () => {
  renderLayout(preview.dataset.active, preview.dataset.swapped === "false");
});

// Keep all content visible before JavaScript and for visitors who prefer reduced motion.
if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.animate(
        [{ opacity: 0.72, transform: "translateY(9px)" }, { opacity: 1, transform: "translateY(0)" }],
        { duration: 380, easing: "cubic-bezier(.2,.7,.2,1)" },
      );
      observer.unobserve(entry.target);
    }
  }, { threshold: 0.12 });
  document.querySelectorAll(".feature").forEach((feature) => observer.observe(feature));
}
