const find = selector => document.querySelector(selector);
const menu = find("#menu");
const toggle = find("#toggle");
function setMenu(open) {
  toggle.setAttribute("aria-expanded", String(open));
}
toggle.onclick = () => setMenu(toggle.getAttribute("aria-expanded") !== "true");
document.addEventListener("click", event => {
  if (!toggle.contains(event.target)) setMenu(false);
});
document.addEventListener("focusin", event => {
  if (!menu.contains(event.target) && event.target !== toggle) setMenu(false);
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
    setMenu(false);
    toggle.focus();
  }
});
const sections = [...document.querySelectorAll("main > section")];
const links = document.querySelectorAll("header a:not(.brand)");
const caseStudy = find("#voice-agent");
const portfolioTitle = document.title;
const viewingCase = () => location.hash === "#voice-agent";
let highlighted;
function highlight() {
  let current = sections[0];
  for (const section of sections) {
    if (section.getBoundingClientRect().top <= innerHeight * .35) current = section;
  }
  if (innerHeight + scrollY >= document.documentElement.scrollHeight - 2) current = find("#contact");
  if (viewingCase()) current = find("#projects");
  if (highlighted === current) return;
  highlighted = current;
  for (const link of links) {
    if (link.hash === "#" + current.id) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  }
}
// Flowing highlights are reserved for the skills and project sections.
const svgNS = "http://www.w3.org/2000/svg";
const motion = matchMedia("(prefers-reduced-motion: no-preference)");
const progress = find(".progress");
const ribbons = [];
for (const section of document.querySelectorAll(".tint")) {
  const ribbon = document.createElementNS(svgNS, "svg");
  ribbon.setAttribute("class", "flow");
  ribbon.setAttribute("viewBox", "0 0 800 180");
  ribbon.setAttribute("preserveAspectRatio", "none");
  ribbon.setAttribute("aria-hidden", "true");
  for (let n = 0; n < 12; n++) {
    const path = document.createElementNS(svgNS, "path");
    path.setAttribute("d", `M0 ${130-n*6} C270 ${10+n*4} 415 ${240-n*14} 820 ${n*9-26}`);
    path.setAttribute("opacity", ".42");
    ribbon.append(path);
  }
  section.prepend(ribbon);
  ribbons.push(ribbon);
}
// Normalized path lengths keep the highlights in sync at every viewport size.
const tracks = ribbons.map(svg => {
  const strokes = [3, 9].map(index => {
    const stroke = svg.children[index].cloneNode();
    stroke.setAttribute("class", "pulse");
    stroke.setAttribute("pathLength", "100");
    stroke.removeAttribute("opacity");
    svg.append(stroke);
    return stroke;
  });
  return {svg, strokes};
});
function paintScroll() {
  highlight();
  find("header").classList.toggle("pinned", scrollY > 24);
  if (!motion.matches) return;
  const distance = document.documentElement.scrollHeight - innerHeight;
  const fraction = Math.max(0, Math.min(1, scrollY / Math.max(distance, 1)));
  const bounds = tracks.map(track => track.svg.getBoundingClientRect());
  progress.style.transform = `translateX(${100 * (fraction - 1)}%)`;
  progress.style.setProperty("--lit", fraction > 0 ? 1 : 0);
  tracks.forEach(({strokes}, i) => {
    const {top, bottom, height} = bounds[i];
    if (bottom < 0 || top > innerHeight) return;
    const position = (innerHeight - top) / (innerHeight + height);
    strokes[0].style.strokeDashoffset = -position * 145;
    strokes[1].style.strokeDashoffset = 25 - position * 113;
  });
}
let frame = 0;
function schedulePaint() {
  if (frame) return;
  frame = requestAnimationFrame(() => {
    frame = 0;
    paintScroll();
  });
}
addEventListener("scroll", schedulePaint, {passive:true});
addEventListener("resize", schedulePaint);
motion.addEventListener("change", schedulePaint);
function updateView(event) {
  const inCase = viewingCase();
  document.title = inCase ? "AI Voice Appointment Agent | Mani S" : portfolioTitle;
  for (const link of document.querySelectorAll(".skip, .back-top")) {
    link.setAttribute("href",inCase ? "#voice-agent" : "#hero");
  }
  if (inCase) {
    // Prevent returning sections from replaying their entrance under the sticky header.
    sections.forEach(section => section.classList.remove("reveal"));
    caseStudy.focus({preventScroll:true});
    scrollTo({top:0,behavior:"instant"});
  } else if (event && new URL(event.oldURL).hash === "#voice-agent") {
    const section = sections.find(item => "#" + item.id === location.hash);
    if (section) {
      const top = section.offsetTop - find("header").offsetHeight;
      scrollTo({top:Math.max(0,top),behavior:"instant"});
    }
  }
  schedulePaint();
}
addEventListener("hashchange",updateView);
updateView();
if ("IntersectionObserver" in window && motion.matches) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add("reveal");
        observer.unobserve(entry.target);
      }
    }
  });
  sections.slice(1).forEach(section => observer.observe(section));
}

// Read large workflow screenshots in place, including on narrow phones.
const viewer = find("#image-viewer");
const viewport = viewer.querySelector(".image-window");
const enlarged = viewer.querySelector("img");
let zoom = 1;
function fitScale() {
  return Math.min(viewport.clientWidth / enlarged.naturalWidth,
    viewport.clientHeight / enlarged.naturalHeight, 1);
}
function setZoom(scale, resetPosition = false) {
  const fit = fitScale();
  const next = Math.min(3, Math.max(fit,scale));
  const centerX = (viewport.scrollLeft + viewport.clientWidth / 2) / zoom;
  const centerY = (viewport.scrollTop + viewport.clientHeight / 2) / zoom;
  zoom = next;
  enlarged.style.width = Math.floor(enlarged.naturalWidth * zoom) + "px";
  viewport.scrollLeft = resetPosition ? 0 : centerX * zoom - viewport.clientWidth / 2;
  viewport.scrollTop = resetPosition ? 0 : centerY * zoom - viewport.clientHeight / 2;
  find("#zoom-out").disabled = zoom <= fit;
  find("#zoom-in").disabled = zoom >= 3;
}
for (const trigger of caseStudy.querySelectorAll(".case-image")) {
  trigger.onclick = () => {
    const source = trigger.querySelector("img");
    find("#image-title").textContent = trigger.closest("section").querySelector("h2").textContent;
    enlarged.alt = source.alt;
    enlarged.onload = () => {
      if (!viewer.open) return;
      const fit = fitScale();
      setZoom(fit < .6 ? 1 : fit, true);
    };
    enlarged.style.width = "1px";
    enlarged.src = source.src;
    viewer.showModal();
  };
}
find("#zoom-out").onclick = () => setZoom(zoom / 1.5);
find("#zoom-in").onclick = () => setZoom(zoom * 1.5);
find("#zoom-fit").onclick = () => setZoom(fitScale(),true);
find("#close-image").onclick = () => viewer.close();
viewer.onclick = event => {
  if (event.target === viewer || event.target === viewport) viewer.close();
};
addEventListener("resize", () => {
  if (viewer.open && enlarged.naturalWidth) setZoom(fitScale(),true);
});
addEventListener("hashchange", () => viewer.close());

// Keep native mail links available when the browser lacks modal support.
const mailPicker = find("#mail-picker");
if (typeof mailPicker.showModal === "function") {
  for (const link of document.querySelectorAll('#contact a[href^="mailto:"], footer a[href^="mailto:"]')) {
    link.setAttribute("aria-haspopup", "dialog");
    link.addEventListener("click", event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const address = link.pathname;
      const recipient = encodeURIComponent(address);
      find("#mail-recipient").textContent = "To " + address;
      find("#gmail").href = "https://mail.google.com/mail/?view=cm&fs=1&to=" + recipient;
      find("#outlook").href = "https://outlook.live.com/mail/0/deeplink/compose?to=" + recipient;
      find("#default-mail").href = link.href;
      mailPicker.showModal();
    });
  }
  mailPicker.addEventListener("click", event => {
    if (event.target === mailPicker || event.target.closest("button, a")) mailPicker.close();
  });
  addEventListener("hashchange", () => mailPicker.close());
}
