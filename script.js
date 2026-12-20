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
function highlight() {
  let current = sections[0];
  for (const section of sections) {
    if (section.getBoundingClientRect().top <= innerHeight * .35) current = section;
  }
  if (innerHeight + scrollY >= document.documentElement.scrollHeight - 2) current = find("#contact");
  if (viewingCase()) current = find("#projects");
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
paintScroll();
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

const form = find("#message-form");
const submit = form.querySelector('[type="submit"]');
const statusLine = find("#message-status");
const caption = submit.querySelector("span");
const destination = new URL(form.action);
const recipient = destination.pathname.slice(1);
const endpoint = new URL("/ajax/" + recipient, destination.origin);
const fields = [...form.querySelectorAll("[required]")];
const drafts = find("#draft-options");
const stopWaiting = find("#stop-waiting");
const hosted = ["https:", "http:"].includes(location.protocol);
const defaultNote = hosted ? statusLine.textContent :
  "This local copy prepares a draft for you to send in Gmail or your email app.";

function report(message, type = "") {
  statusLine.className = type;
  statusLine.textContent = message;
}
report(defaultNote);

// Give visitors a way to keep their message if direct delivery is unavailable.
// Only open the chosen mail service when the visitor clicks its link.
function offerDraft(data, note, type = "") {
  const body = data.get("message") + "\r\n\r\n" + data.get("name") + "\r\n" + data.get("email");
  const subject = encodeURIComponent(data.get("subject"));
  const text = encodeURIComponent(body);
  const long = text.length + subject.length > 1750;
  const suffix = long ? "" : "&body=" + text;
  find("#mail-draft").href = "mailto:" + recipient + "?subject=" + subject + suffix;
  find("#gmail-draft").href = "https://mail.google.com/mail/?view=cm&fs=1&to=" +
    encodeURIComponent(recipient) + "&su=" + subject + suffix;
  find("#long-draft").hidden = !long;
  find("#long-draft textarea").value = long ? body : "";
  const guidance = long ? "Copy the long message below and paste it into your email." :
    type ? "You can also send it directly using an email app." :
    "Choose an email app and press Send there.";
  report(note + " " + guidance, type);
  drafts.hidden = false;
}
find("#long-draft textarea").onfocus = event => event.target.select();
function clearDraft() {
  drafts.hidden = true;
  find("#mail-draft").removeAttribute("href");
  find("#gmail-draft").removeAttribute("href");
  find("#long-draft textarea").value = "";
}
form.oninput = event => {
  event.target.setCustomValidity("");
  clearDraft();
  report(defaultNote);
};
form.onsubmit = async event => {
  event.preventDefault();
  if (submit.disabled || form.elements._honey.value) return;
  const data = new FormData(form);
  for (const field of fields) {
    if (!field.value.trim()) {
      field.setCustomValidity("Please enter more than spaces.");
      field.reportValidity();
      return;
    }
    data.set(field.name, field.value.trim());
  }
  if (!hosted) {
    offerDraft(data, "Your draft is ready.");
    return;
  }
  clearDraft();
  data.set("_subject", "Portfolio — " + data.get("subject"));
  data.set("_replyto", data.get("email"));
  data.set("_url", location.origin + location.pathname);
  submit.disabled = true;
  fields.forEach(field => field.readOnly = true);
  caption.textContent = "Sending…";
  form.setAttribute("aria-busy", "true");
  report("Waiting for confirmation…");
  const controller = new AbortController();
  const slowResponse = setTimeout(() => {
    report("Still waiting for confirmation. Your message may already have been received.");
    stopWaiting.hidden = false;
  }, 10000);
  stopWaiting.onclick = () => controller.abort();
  const timeout = setTimeout(() => controller.abort(), 75000);
  try {
    const response = await fetch(endpoint, {
      method: "POST", body: data, headers: {Accept:"application/json"}, signal:controller.signal
    });
    const result = await response.json();
    if (/activat|confirm your email|verify your email/i.test(result.message || "")) {
      offerDraft(data, "The form is awaiting activation.", "error");
      return;
    }
    if (!response.ok || result.error || ![true, "true"].includes(result.success)) {
      throw new Error("Submission unconfirmed");
    }
    form.reset();
    report("Thanks! FormSubmit accepted your message.", "success");
  } catch {
    offerDraft(data, "Submission couldn’t be confirmed. Your message may still arrive.", "error");
  } finally {
    clearTimeout(slowResponse);
    clearTimeout(timeout);
    stopWaiting.hidden = true;
    stopWaiting.onclick = null;
    form.removeAttribute("aria-busy");
    fields.forEach(field => field.readOnly = false);
    submit.disabled = false;
    caption.textContent = "Send Message";
  }
};
