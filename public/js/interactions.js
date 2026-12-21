const revealTargets = document.querySelectorAll(".card, .glass-panel, .page-intro, .cta");
if ("IntersectionObserver" in window) {
  revealTargets.forEach((target, index) => {
    target.classList.add("reveal-on-scroll");
    target.classList.add(index % 2 === 0 ? "slide-from-left" : "slide-from-right");
  });
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-revealed");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  revealTargets.forEach((target) => observer.observe(target));
} else {
  revealTargets.forEach((target) => target.classList.add("is-revealed"));
}
