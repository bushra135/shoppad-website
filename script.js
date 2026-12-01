const siteConfig = {
  contactEmail: "info@shoppad.store",
  linkedinUrl: "https://www.linkedin.com/in/bushra-alamri-aba020298",
  linkedinLabelEn: "Connect with Bushra on LinkedIn",
  linkedinLabelAr: "تواصل مع بشرى على LinkedIn",

  // Project team. The "Team" section stays hidden until at least one member is added.
  // roleEn / roleAr are optional, e.g. { nameEn: "Full Name", nameAr: "الاسم", roleEn: "Developer", roleAr: "مطوّرة" }
  team: [
    { nameEn: "Bushra Saleh", nameAr: "بشرى صالح", email: "bushraal7amri@gmail.com", linkedin: "https://www.linkedin.com/in/bushra-alamri-aba020298" },
    { nameEn: "Ohood Khalid", nameAr: "عهود خالد", email: "ohood.k.ahmed@gmail.com", linkedin: "https://www.linkedin.com/in/ohood-ahemd" },
  ],
  supervisorEn: "Dr. Abdulla Alquaddoumi",
  supervisorAr: "د. عبدالله القدومي",
  universityEn: "",   // e.g. "University name · Senior Project 2026"
  universityAr: "",   // e.g. "اسم الجامعة · مشروع التخرج 2026"

  // Contact form delivery. FormSubmit (free, no account) emails each message to formEmail.
  // The very first message sends an activation link to that inbox; click it once.
  // info@shoppad.store forwards to the team inbox through Cloudflare Email Routing (free).
  formEmail: "info@shoppad.store",
};

const languageToggle = document.querySelector("#language-toggle");
const mobileMenuToggle = document.querySelector("#menu-toggle");
const navigationLinks = document.querySelector("#nav-links");
const contactForm = document.querySelector("#contact-form");
const formFeedback = document.querySelector("#form-feedback");
const demoVideo = document.querySelector("#demo-video");
const videoPlayButton = document.querySelector("#video-play");
let currentLanguage = "en";

function setUpDemoVideo() {
const videoShell = demoVideo.closest(".video-shell");
// The narration is embedded in the MP4 itself, so sound always stays in sync.
// Playback starts from a user click, which browsers allow to play with sound.
function playDemoWithSound() {
  demoVideo.muted = false;
  if (demoVideo.volume === 0) demoVideo.volume = 1;
  demoVideo.controls = true;
  const attempt = demoVideo.play();
  if (attempt) {
    attempt.catch((error) => {
      if (error.name === "AbortError") return;
      console.error("ShopPad demo could not be played:", error);
      // Leave the browser's own controls visible so the visitor can still start it.
      videoShell.classList.add("is-playing");
    });
  }
}

videoPlayButton.addEventListener("click", playDemoWithSound);
demoVideo.addEventListener("play", () => videoShell.classList.add("is-playing"));
demoVideo.addEventListener("ended", () => {
  videoShell.classList.remove("is-playing");
  demoVideo.controls = false;
  demoVideo.currentTime = 0;
});

// Optional subtitles (English transcript / Arabic translation), drawn over the video.
// Rendered in the page rather than with <track>, so they also work when index.html
// is opened directly from disk.
const subtitleCues = window.SHOPPAD_DEMO_SUBTITLES || [];
const subtitleBox = document.querySelector("#video-subtitle");
const subtitleText = subtitleBox.querySelector("span");
const subtitleButtons = document.querySelectorAll("[data-subtitles]");
let subtitleLanguage = "off";
let subtitleFrame = 0;

function renderSubtitle() {
  const time = demoVideo.currentTime;
  const cue = subtitleLanguage === "off" ? null : subtitleCues.find((item) => time >= item.start && time <= item.end);
  const text = cue ? cue[subtitleLanguage] : "";
  if (subtitleText.textContent !== text) subtitleText.textContent = text;
  subtitleBox.hidden = !text;
}
function trackSubtitles() {
  renderSubtitle();
  if (!demoVideo.paused && !demoVideo.ended) subtitleFrame = requestAnimationFrame(trackSubtitles);
}
// In fullscreen the browser shows only the <video> element, so the overlay above is
// not visible. The same cues are therefore also added as native text tracks, which
// are switched on only while the video itself is fullscreen.
const nativeTracks = {};
let syncingTracks = false;
if (demoVideo.addTextTrack && window.VTTCue && subtitleCues.length) {
  [["en", "English"], ["ar", "العربية"]].forEach(([language, label]) => {
    const track = demoVideo.addTextTrack("subtitles", label, language);
    track.mode = "hidden";
    subtitleCues.forEach((item) => track.addCue(new VTTCue(item.start, item.end, item[language])));
    nativeTracks[language] = track;
  });
}
function isVideoFullscreen() {
  return document.fullscreenElement === demoVideo
    || document.webkitFullscreenElement === demoVideo
    || Boolean(demoVideo.webkitDisplayingFullscreen);
}
function syncNativeTracks() {
  syncingTracks = true;
  const fullscreen = isVideoFullscreen();
  Object.entries(nativeTracks).forEach(([language, track]) => {
    track.mode = fullscreen && language === subtitleLanguage ? "showing" : "hidden";
  });
  syncingTracks = false;
}
// If the visitor picks subtitles from the player's own CC menu, follow that choice.
demoVideo.textTracks.addEventListener?.("change", () => {
  if (syncingTracks) return;
  const showing = Object.keys(nativeTracks).find((language) => nativeTracks[language].mode === "showing");
  if (showing) setSubtitleLanguage(showing);
  else if (isVideoFullscreen()) setSubtitleLanguage("off");
});
["fullscreenchange", "webkitfullscreenchange"].forEach((name) => document.addEventListener(name, syncNativeTracks));
["webkitbeginfullscreen", "webkitendfullscreen"].forEach((name) => demoVideo.addEventListener(name, syncNativeTracks));

function setSubtitleLanguage(language) {
  subtitleLanguage = language;
  subtitleBox.lang = language === "off" ? "" : language;
  subtitleBox.dir = language === "ar" ? "rtl" : "ltr";
  subtitleButtons.forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.subtitles === language));
  });
  syncNativeTracks();
  renderSubtitle();
}
subtitleButtons.forEach((button) => {
  button.addEventListener("click", () => setSubtitleLanguage(button.dataset.subtitles));
});
demoVideo.addEventListener("play", () => {
  cancelAnimationFrame(subtitleFrame);
  trackSubtitles();
});
demoVideo.addEventListener("seeked", renderSubtitle);
demoVideo.addEventListener("pause", renderSubtitle);
demoVideo.addEventListener("ended", () => { subtitleBox.hidden = true; });

// Pause the demo when it scrolls fully out of view.
if ("IntersectionObserver" in window) {
  new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting && !demoVideo.paused) demoVideo.pause();
  }, { threshold: 0 }).observe(demoVideo);
}

}



if (demoVideo) setUpDemoVideo();

// Header shadow once the page is scrolled, and highlight the section in view.
const siteHeader = document.querySelector(".site-header");
const updateHeader = () => siteHeader.classList.toggle("is-scrolled", window.scrollY > 8);
updateHeader();
window.addEventListener("scroll", updateHeader, { passive: true });

// Mark the current page in the menu.
const currentPage = (location.pathname.split("/").pop() || "index.html").replace(/\.html$/, "") || "index";
document.querySelectorAll(".nav-links a, .footer-col a").forEach((link) => {
  const href = link.getAttribute("href") || "";
  const target = href.split("#")[0].replace(/\.html$/, "");
  if (href.includes("#")) return;
  if (target === currentPage || (target === "index" && currentPage === "")) {
    link.classList.add("is-active");
    if (link.closest(".nav-links")) link.setAttribute("aria-current", "page");
  }
});

function applyLanguage(language) {
  currentLanguage = language;
  const isArabic = language === "ar";
  document.documentElement.lang = language;
  document.documentElement.dir = isArabic ? "rtl" : "ltr";
  document.querySelectorAll("[data-en][data-ar]").forEach((element) => {
    element.textContent = element.dataset[language];
  });
  document.querySelectorAll("[data-placeholder-en][data-placeholder-ar]").forEach((element) => {
    element.placeholder = element.dataset[language === "en" ? "placeholderEn" : "placeholderAr"];
  });
  document.querySelectorAll("[data-aria-en][data-aria-ar]").forEach((element) => {
    element.setAttribute("aria-label", element.dataset[language === "en" ? "ariaEn" : "ariaAr"]);
  });
  languageToggle.textContent = isArabic ? "English" : "العربية";
  languageToggle.setAttribute("aria-label", isArabic ? "Switch to English" : "التبديل إلى العربية");
  languageToggle.setAttribute("lang", isArabic ? "en" : "ar");
  if (formFeedback) {
    formFeedback.textContent = "";
    formFeedback.classList.remove("is-error");
  }
  try { localStorage.setItem("shoppad-language", language); } catch {}
}

languageToggle.addEventListener("click", () => {
  applyLanguage(currentLanguage === "en" ? "ar" : "en");
});

mobileMenuToggle.addEventListener("click", () => {
  const isOpen = mobileMenuToggle.getAttribute("aria-expanded") === "true";
  mobileMenuToggle.setAttribute("aria-expanded", String(!isOpen));
  mobileMenuToggle.setAttribute("aria-label", isOpen ? "Open menu" : "Close menu");
  navigationLinks.classList.toggle("is-open", !isOpen);
});

navigationLinks.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    navigationLinks.classList.remove("is-open");
    mobileMenuToggle.setAttribute("aria-expanded", "false");
    mobileMenuToggle.setAttribute("aria-label", "Open menu");
  });
});

const mailIcon = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.5 7 8.5 6 8.5-6"/></svg>';
const contactTeam = document.querySelector("#contact-team");
const footerLinkedin = document.querySelector("#footer-linkedin");
siteConfig.team.filter((m) => m.email || m.linkedin).forEach((member) => {
  const row = document.createElement("div");
  row.className = "contact-person";
  const avatar = document.createElement("span");
  avatar.className = "contact-person-avatar";
  avatar.setAttribute("aria-hidden", "true");
  avatar.textContent = initialsOf(member.nameEn || member.nameAr || "?");
  const body = document.createElement("div");
  const name = bilingual(document.createElement("strong"), member.nameEn, member.nameAr);
  body.append(name);
  if (member.email) {
    const mail = document.createElement("a");
    mail.className = "contact-detail";
    mail.href = `mailto:${member.email}`;
    mail.innerHTML = mailIcon;
    mail.append(document.createTextNode(member.email));
    body.append(mail);
  }
  if (member.linkedin) {
    const link = document.createElement("a");
    link.className = "contact-detail";
    link.href = member.linkedin;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.innerHTML = '<span class="contact-in" aria-hidden="true">in</span>';
    link.append(bilingual(document.createElement("span"), "LinkedIn profile", "حساب LinkedIn"));
    body.append(link);
    if (footerLinkedin) {
      const f = bilingual(document.createElement("a"), `${member.nameEn.split(" ")[0]} on LinkedIn`, `${member.nameAr.split(" ")[0]} على LinkedIn`);
      f.href = member.linkedin;
      f.target = "_blank";
      f.rel = "noopener noreferrer";
      footerLinkedin.append(f);
    }
  }
  row.append(avatar, body);
  contactTeam?.append(row);
});

const footerEmail = document.querySelector("#footer-email");
if (siteConfig.contactEmail && footerEmail) {
  footerEmail.textContent = siteConfig.contactEmail;
  footerEmail.href = `mailto:${siteConfig.contactEmail}`;
  footerEmail.hidden = false;
}

function showFormMessage(en, ar, isError) {
  formFeedback.dataset.en = en;
  formFeedback.dataset.ar = ar;
  formFeedback.textContent = currentLanguage === "ar" ? ar : en;
  formFeedback.classList.toggle("is-error", Boolean(isError));
}
contactForm?.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!contactForm.reportValidity()) return;
  const formData = new FormData(contactForm);
  if (formData.get("_honey")) return; // spam bot filled the hidden field
  const to = siteConfig.formEmail || siteConfig.contactEmail;
  const submit = contactForm.querySelector('[type="submit"]');
  submit.disabled = true;
  showFormMessage("Sending…", "جارٍ الإرسال…");
  try {
    const response = await fetch(`https://formsubmit.co/ajax/${to}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        name: formData.get("name"),
        email: formData.get("email"),
        message: formData.get("message"),
        _subject: `ShopPad website enquiry from ${formData.get("name")}`,
        _replyto: formData.get("email"),
        _template: "table",
        _captcha: "false",
      }),
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok || String(result.success) === "false") throw new Error(result.message || response.status);
    contactForm.reset();
    showFormMessage("Thank you. Your message has been sent and we will reply by email.", "شكراً لك. تم إرسال رسالتك وسنرد عليك بالبريد الإلكتروني.");
  } catch (error) {
    console.warn("Contact form delivery failed, falling back to email app:", error);
    const subject = encodeURIComponent(`ShopPad enquiry from ${formData.get("name")}`);
    const body = encodeURIComponent(`Name: ${formData.get("name")}
Reply to: ${formData.get("email")}

${formData.get("message")}`);
    window.location.href = `mailto:${siteConfig.contactEmail}?subject=${subject}&body=${body}`;
    showFormMessage("We couldn't send it from the page, so your email app has opened with the message ready.", "تعذّر الإرسال من الصفحة، لذلك فُتح تطبيق البريد والرسالة جاهزة.", true);
  } finally {
    submit.disabled = false;
  }
});

const yearElement = document.querySelector("#current-year");
if (yearElement) yearElement.textContent = new Date().getFullYear();

// Team section, built from siteConfig so names live in one place.
function initialsOf(name) {
  return name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase();
}
function bilingual(element, en, ar) {
  element.dataset.en = en;
  element.dataset.ar = ar || en;
  element.textContent = element.dataset[currentLanguage];
  return element;
}
const teamGrid = document.querySelector("#team-grid");
if (siteConfig.team.length) document.querySelectorAll(".team-link").forEach((link) => { link.hidden = false; });
if (siteConfig.team.length && teamGrid) {
  siteConfig.team.forEach((member) => {
    const card = document.createElement("article");
    card.className = "team-card reveal";
    const avatar = document.createElement("span");
    avatar.className = "team-avatar";
    avatar.setAttribute("aria-hidden", "true");
    avatar.textContent = initialsOf(member.nameEn || member.nameAr || "?");
    const name = bilingual(document.createElement("h3"), member.nameEn, member.nameAr);
    card.append(avatar, name);
    if (member.roleEn) card.append(bilingual(document.createElement("p"), member.roleEn, member.roleAr));
    if (member.email || member.linkedin) {
      const links = document.createElement("div");
      links.className = "team-links";
      if (member.email) {
        const mail = bilingual(document.createElement("a"), "Email", "البريد");
        mail.className = "team-linkedin";
        mail.href = `mailto:${member.email}`;
        mail.title = member.email;
        links.append(mail);
      }
      if (member.linkedin) {
        const link = bilingual(document.createElement("a"), "LinkedIn", "LinkedIn");
        link.className = "team-linkedin";
        link.href = member.linkedin;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        links.append(link);
      }
      card.append(links);
    }
    teamGrid.append(card);
  });
  if (siteConfig.supervisorEn) {
    const card = document.createElement("article");
    card.className = "team-card team-card-supervisor reveal";
    const avatar = document.createElement("span");
    avatar.className = "team-avatar";
    avatar.setAttribute("aria-hidden", "true");
    avatar.textContent = "✦";
    const name = bilingual(document.createElement("h3"), siteConfig.supervisorEn, siteConfig.supervisorAr);
    const role = bilingual(document.createElement("p"), "Project supervisor", "مشرف المشروع");
    card.append(avatar, name, role);
    teamGrid.append(card);
  }
  const projectLine = document.querySelector("#team-project-line");
  if (siteConfig.universityEn && projectLine) bilingual(projectLine, siteConfig.universityEn, siteConfig.universityAr);
  const teamSection = document.querySelector("#team");
  if (teamSection) teamSection.hidden = false;
}

const revealElements = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const observer = new IntersectionObserver((entries, activeObserver) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        activeObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  revealElements.forEach((element) => observer.observe(element));
} else {
  revealElements.forEach((element) => element.classList.add("is-visible"));
}

// Keep the visitor's language when they move between pages (or ?lang=ar in a link).
const requestedLanguage = new URLSearchParams(location.search).get("lang");
let savedLanguage = null;
try { savedLanguage = localStorage.getItem("shoppad-language"); } catch {}
const startLanguage = requestedLanguage === "ar" || requestedLanguage === "en" ? requestedLanguage : savedLanguage;
if (startLanguage === "ar") applyLanguage("ar");

// Single page: highlight the menu link of the section in view.
if ("IntersectionObserver" in window && navigationLinks) {
  const navMap = new Map();
  navigationLinks.querySelectorAll('a[href^="#"]').forEach((link) => {
    const section = document.querySelector(link.getAttribute("href"));
    if (section) navMap.set(section, link);
  });
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      navMap.forEach((link) => link.classList.remove("is-active"));
      navMap.get(entry.target)?.classList.add("is-active");
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  navMap.forEach((_, section) => sectionObserver.observe(section));
}

// Inside the app: as the visitor scrolls, one phone turns and walks through the app screens.
const story = document.getElementById("story");
if (story) {
  const texts = [...story.querySelectorAll(".story-text")];
  const screens = [...story.querySelectorAll(".story-shot")];
  const stepButtons = [...story.querySelectorAll(".story-step")];
  const bar = story.querySelector(".story-bar i");
  const phone = story.querySelector(".story-phone");
  const sticky = story.querySelector(".story-sticky");
  const steps = texts.length;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let shown = -1;

  const show = (step) => {
    if (step === shown) return;
    shown = step;
    texts.forEach((text, index) => {
      text.classList.toggle("is-active", index === step);
      text.classList.toggle("is-past", index < step);
    });
    stepButtons.forEach((button, index) => button.classList.toggle("is-active", index === step));
    screens.forEach((screen) => {
      const at = +screen.dataset.step;
      screen.classList.toggle("is-active", at === step);
      screen.classList.toggle("is-behind", at < step);
    });
  };

  const update = () => {
    const box = story.getBoundingClientRect();
    const range = Math.max(1, box.height - sticky.offsetHeight);
    const progress = Math.min(1, Math.max(0, -box.top / range));
    show(Math.min(steps - 1, Math.floor(progress * steps)));
    if (bar) bar.style.width = (progress * 100).toFixed(1) + "%";
    if (!reduceMotion && phone) {
      const swing = Math.sin(progress * Math.PI * steps);
      const side = document.documentElement.dir === "rtl" ? 1 : -1;
      phone.style.setProperty("--ry", (side * (10 + swing * 12)).toFixed(2) + "deg");
      phone.style.setProperty("--rx", (4 + Math.cos(progress * Math.PI * 2) * 3).toFixed(2) + "deg");
      phone.style.setProperty("--rz", (swing * -2.5).toFixed(2) + "deg");
    }
  };

  const setTop = () => {
    const header = document.querySelector(".site-header");
    if (header) story.style.setProperty("--story-top", header.offsetHeight + "px");
  };
  stepButtons.forEach((button, index) => button.addEventListener("click", () => {
    const box = story.getBoundingClientRect();
    const range = box.height - sticky.offsetHeight;
    window.scrollTo({ top: scrollY + box.top + range * (index + 0.3) / steps, behavior: reduceMotion ? "auto" : "smooth" });
  }));
  let ticking = false;
  window.addEventListener("scroll", () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { ticking = false; update(); });
  }, { passive: true });
  window.addEventListener("resize", () => { setTop(); update(); });
  setTop();
  update();
}

// Reading progress under the header.
if (siteHeader) {
  const progress = document.createElement("div");
  progress.className = "scroll-progress";
  progress.setAttribute("aria-hidden", "true");
  progress.innerHTML = "<i></i>";
  siteHeader.appendChild(progress);
  const fill = progress.firstChild;
  let pending = false;
  const paint = () => {
    pending = false;
    const max = document.documentElement.scrollHeight - innerHeight;
    fill.style.transform = "scaleX(" + (max > 0 ? Math.min(1, scrollY / max) : 0).toFixed(4) + ")";
  };
  window.addEventListener("scroll", () => { if (!pending) { pending = true; requestAnimationFrame(paint); } }, { passive: true });
  window.addEventListener("resize", paint);
  paint();
}

// Section dots on the side, one per section on this page (desktop only, shown when a page has 3+ sections).
(() => {
  const sections = [...document.querySelectorAll("main > section[id]")].filter((section) => !section.hidden);
  if (sections.length < 3) return;
  const names = {
    home: ["Home", "الرئيسية"], about: ["About", "من نحن"], team: ["Team", "الفريق"], solutions: ["Solutions", "الحلول"],
    features: ["Features", "المزايا"], screens: ["Inside the app", "داخل التطبيق"], "why-shoppad": ["Why ShopPad", "لماذا ShopPad"], try: ["Try it", "جرّبه"],
    demo: ["Demo", "العرض"], contact: ["Contact", "تواصل معنا"],
  };
  const nav = document.createElement("nav");
  nav.className = "side-dots";
  nav.setAttribute("aria-label", "Sections");
  const dots = sections.map((section) => {
    const link = document.createElement("a");
    link.href = "#" + section.id;
    const label = document.createElement("span");
    const [en, ar] = names[section.id] || [section.id, section.id];
    label.dataset.en = en;
    label.dataset.ar = ar;
    label.textContent = currentLanguage === "ar" ? ar : en;
    link.appendChild(label);
    nav.appendChild(link);
    return link;
  });
  document.body.appendChild(nav);
  const mark = () => {
    const middle = innerHeight * 0.45;
    let active = 0;
    sections.forEach((section, index) => { if (section.getBoundingClientRect().top <= middle) active = index; });
    dots.forEach((dot, index) => dot.classList.toggle("is-on", index === active));
  };
  window.addEventListener("scroll", () => requestAnimationFrame(mark), { passive: true });
  mark();
})();

// Cards lean toward the mouse with a soft light (desktop pointers only).
if (window.matchMedia("(hover: hover) and (pointer: fine)").matches
    && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const attachTilt = (card, strength) => {
    if (card.dataset.tilt) return;
    card.dataset.tilt = "1";
    card.classList.add("tilt-card");
    card.addEventListener("mousemove", (event) => {
      const box = card.getBoundingClientRect();
      const x = (event.clientX - box.left) / box.width;
      const y = (event.clientY - box.top) / box.height;
      card.style.setProperty("--sx", (x * 100).toFixed(1) + "%");
      card.style.setProperty("--sy", (y * 100).toFixed(1) + "%");
      if (strength) {
        card.classList.add("is-tilting");
        card.style.transform = `perspective(900px) rotateX(${((0.5 - y) * strength).toFixed(2)}deg) rotateY(${((x - 0.5) * strength).toFixed(2)}deg) translateY(-4px)`;
      }
    });
    card.addEventListener("mouseleave", () => {
      card.classList.remove("is-tilting");
      card.style.transform = "";
    });
  };
  document.querySelectorAll(".solution-card, .mvo-card, .edge-card, .tech-block, .team-card").forEach((card) => attachTilt(card, 6));
  document.querySelectorAll(".feature-card").forEach((card) => attachTilt(card, 0));
}

// Demo tour: the phone plays the four app screens by itself, in step with the cards
// around it. It only runs while the section is on screen.
const tour = document.getElementById("tour");
if (tour) {
  const cards = [...tour.querySelectorAll(".tour-card")];
  const screens = [...tour.querySelectorAll(".story-shot")];
  const phone = tour.querySelector(".tour-phone");
  const stage = tour.querySelector(".tour-stage");
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let step = 0;
  let timer = 0;
  let visible = false;

  const show = (index) => {
    step = (index + screens.length) % screens.length;
    screens.forEach((screen, i) => {
      screen.classList.toggle("is-active", i === step);
      screen.classList.toggle("is-behind", i === (step - 1 + screens.length) % screens.length);
    });
    cards.forEach((card, i) => {
      card.classList.toggle("is-active", i === step);
      card.setAttribute("aria-pressed", String(i === step));
      card.style.setProperty("--dwell", card.dataset.dwell + "ms");
    });
    tour.dataset.step = String(step);
  };
  const schedule = () => {
    clearTimeout(timer);
    if (!visible || reduce) return;
    timer = setTimeout(() => { show(step + 1); schedule(); }, Number(cards[step].dataset.dwell) || 8000);
  };
  cards.forEach((card, i) => card.addEventListener("click", () => { show(i); schedule(); }));
  show(0);
  tour.classList.toggle("is-static", reduce);

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      tour.classList.toggle("is-running", visible && !reduce);
      if (visible) { show(step); schedule(); } else clearTimeout(timer);
    }, { threshold: 0.35 }).observe(stage);
  } else { visible = true; schedule(); }

  // A gentle 3D lean toward the pointer on desktop.
  if (!reduce && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    stage.addEventListener("mousemove", (event) => {
      const box = stage.getBoundingClientRect();
      const x = (event.clientX - box.left) / box.width - 0.5;
      const y = (event.clientY - box.top) / box.height - 0.5;
      phone.style.setProperty("--ry", (x * 14).toFixed(2) + "deg");
      phone.style.setProperty("--rx", (-y * 10).toFixed(2) + "deg");
    });
    stage.addEventListener("mouseleave", () => { phone.style.setProperty("--ry", "0deg"); phone.style.setProperty("--rx", "0deg"); });
  }
}

// The narrated video opens in a window over the page and starts with sound.
const demoDialog = document.getElementById("demo-dialog");
const tourWatch = document.getElementById("tour-watch");
if (demoDialog && tourWatch && typeof demoDialog.showModal === "function") {
  tourWatch.addEventListener("click", () => {
    demoDialog.showModal();
    document.documentElement.classList.add("has-dialog");
    if (videoPlayButton) videoPlayButton.click();
  });
  document.getElementById("tour-close").addEventListener("click", () => demoDialog.close());
  demoDialog.addEventListener("click", (event) => { if (event.target === demoDialog) demoDialog.close(); });
  demoDialog.addEventListener("close", () => {
    document.documentElement.classList.remove("has-dialog");
    if (demoVideo && !demoVideo.paused) demoVideo.pause();
  });
} else if (demoDialog && tourWatch) {
  // Very old browsers: show the video in the page instead.
  demoDialog.setAttribute("open", "");
  demoDialog.classList.add("is-inline");
  tourWatch.hidden = true;
}
// Every page holds the whole site. Menu links glide to their section instead of
// reloading, and while scrolling the address bar and menu follow the section in view.
(() => {
  const PAGE_OF = { home: "index", about: "about", team: "about", solutions: "solutions", features: "features",
    screens: "features", "why-shoppad": "features", demo: "demo", try: "demo", contact: "contact" };
  const FIRST = { index: "home", about: "about", solutions: "solutions", features: "features", demo: "demo", contact: "contact" };
  // Same titles as PAGES in tools/make_pages.py.
  const TITLES = { index: "ShopPad | Mobile point of sale for small shops in Bahrain",
    about: "About ShopPad | Team, mission and vision", solutions: "ShopPad solutions | Point of sale for small retailers",
    features: "ShopPad features | Real tools for small shops", demo: "ShopPad demo | Watch the video and try the app",
    contact: "Contact ShopPad" };
  const setPage = (page, push) => {
    shownPage = page;
    history[push ? "pushState" : "replaceState"]({ page }, "", pageUrl(page));
    document.title = TITLES[page];
  };
  const sections = Object.keys(PAGE_OF).map((id) => document.getElementById(id)).filter(Boolean);
  if (sections.length < Object.keys(PAGE_OF).length) return; // not the full site
  const prettyUrls = location.protocol !== "file:" && !/\.html$/.test(location.pathname);
  const pageUrl = (page) => (prettyUrls ? (page === "index" ? "/" : "/" + page) : page + ".html") + location.search;
  const pageOfLink = (href) => {
    const match = /^(?:\.?\/)?([\w-]*?)(?:\.html)?(?:#([\w-]+))?$/.exec(href || "");
    if (!match) return null;
    if (match[2]) return PAGE_OF[match[2]] ? { page: PAGE_OF[match[2]], id: match[2] } : null;
    const page = match[1] || "index";
    return FIRST[page] ? { page, id: FIRST[page] } : null;
  };
  let shownPage = (location.pathname.split("/").pop() || "index").replace(/\.html$/, "") || "index";
  if (!FIRST[shownPage]) shownPage = "index";

  // Open at this page's own section.
  const start = document.body.dataset.start;
  if (start && !location.hash && window.scrollY < 5) {
    const root = document.documentElement;
    const previous = root.style.scrollBehavior;
    root.style.scrollBehavior = "auto";
    document.getElementById(start)?.scrollIntoView({ block: "start" });
    requestAnimationFrame(() => { root.style.scrollBehavior = previous; });
  }

  const menuLinks = [...document.querySelectorAll(".nav-links a")];
  const markMenu = (id) => {
    const page = PAGE_OF[id];
    const exact = menuLinks.find((link) => !link.hidden && pageOfLink(link.getAttribute("href"))?.id === id && link.getAttribute("href").includes("#"));
    menuLinks.forEach((link) => {
      const target = pageOfLink(link.getAttribute("href"));
      const on = exact ? link === exact : Boolean(target && target.page === page && !link.getAttribute("href").includes("#"));
      link.classList.toggle("is-active", on);
      if (on) link.setAttribute("aria-current", "page"); else link.removeAttribute("aria-current");
    });
  };

  let gliding = false;
  let glideTimer = 0;
  document.addEventListener("click", (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest("a[href]");
    if (!link || link.target === "_blank") return;
    const target = pageOfLink(link.getAttribute("href"));
    const section = target && document.getElementById(target.id);
    if (!section) return;
    event.preventDefault();
    gliding = true;
    clearTimeout(glideTimer);
    glideTimer = setTimeout(() => { gliding = false; }, 1600);
    window.addEventListener("scrollend", () => { clearTimeout(glideTimer); gliding = false; }, { once: true });
    section.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
    markMenu(target.id);
    if (target.page !== shownPage) setPage(target.page, true);
  });

  window.addEventListener("popstate", () => {
    const page = (location.pathname.split("/").pop() || "index").replace(/\.html$/, "") || "index";
    if (!FIRST[page]) return;
    shownPage = page;
    document.title = TITLES[page];
    document.getElementById(location.hash.slice(1) || FIRST[page])?.scrollIntoView({ block: "start" });
  });

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting || gliding) return;
        const id = entry.target.id;
        markMenu(id);
        const page = PAGE_OF[id];
        if (page !== shownPage) setPage(page, false);
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    sections.forEach((section) => observer.observe(section));
  }
})();
// About: each piece of hardware flies into the phone. The distance is measured so it
// lands on the phone at any screen size and in both reading directions.
const hwBand = document.querySelector(".hw-band");
if (hwBand && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const phone = hwBand.querySelector(".hw-phone");
  const icons = [...hwBand.querySelectorAll(".hw-icon")];
  const measure = () => {
    hwBand.classList.remove("is-flying");
    const target = phone.getBoundingClientRect();
    const tx = target.left + target.width / 2;
    const ty = target.top + target.height / 2;
    icons.forEach((icon) => {
      const box = icon.getBoundingClientRect();
      icon.style.setProperty("--fx", (tx - (box.left + box.width / 2)).toFixed(1) + "px");
      icon.style.setProperty("--fy", (ty - (box.top + box.height / 2)).toFixed(1) + "px");
    });
    void hwBand.offsetWidth;
    hwBand.classList.add("is-flying");
  };
  let resizeTimer = 0;
  window.addEventListener("resize", () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(measure, 200); });
  new MutationObserver(measure).observe(document.documentElement, { attributes: true, attributeFilter: ["dir"] });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure); else measure();
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => {
      hwBand.style.setProperty("--play", entry.isIntersecting ? "running" : "paused");
      if (entry.isIntersecting) measure();
    }).observe(hwBand);
  }
}
// Mouse effects. A dot sits on the pointer and a ring trails it. Over a button or link
// the ring wraps it like a frame and the button leans toward the pointer. A soft light
// follows the mouse, and a pressed button gets a soft ripple.
if (window.matchMedia("(hover: hover) and (pointer: fine)").matches
    && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const make = (name) => {
    const element = document.createElement("div");
    element.className = name;
    element.setAttribute("aria-hidden", "true");
    document.body.append(element);
    return element;
  };
  const glow = make("cursor-glow");
  const ring = make("cursor-ring");
  const dot = make("cursor-dot");
  const SNAP = ".button, .nav-cta, .language-toggle, .nav-links a, .footer-col a, .team-linkedin, .subtitle-switch button, .story-step, .inline-link, .brand, .tour-close";
  const MAGNET = ".button, .nav-cta, .language-toggle, .tour-close";
  const GROW = ".tour-card, .feature-card, .solution-card, .mvo-card, .team-card, .edge-card, .tech-block, a, button, label, select";
  const TEXT = "input, textarea";
  const DARK = ".section-demo, .site-footer, .hero";
  let mx = -200, my = -200, rx = -200, ry = -200, gx = -200, gy = -200;
  let rw = 30, rh = 30, rr = 15, press = 1, visible = false;
  let snap = null, grow = false, text = false, magnet = null;
  const radiusOf = new WeakMap();

  const release = () => {
    if (magnet) { magnet.style.translate = ""; magnet = null; }
  };
  document.addEventListener("pointermove", (event) => {
    mx = event.clientX; my = event.clientY;
    if (!visible) { rx = gx = mx; ry = gy = my; visible = true; document.documentElement.classList.add("has-cursor"); }
    const target = event.target instanceof Element ? event.target : null;
    text = Boolean(target?.closest(TEXT));
    const nextSnap = text ? null : target?.closest(SNAP) || null;
    if (nextSnap !== snap) {
      release();
      snap = nextSnap;
      if (snap && snap.matches(MAGNET)) { magnet = snap; magnet.classList.add("is-magnetic"); }
    }
    grow = !snap && !text && Boolean(target?.closest(GROW));
    const dark = Boolean(target?.closest(DARK)) && !target?.closest(".footer-cta .button");
    [ring, dot, glow].forEach((element) => element.classList.toggle("is-dark", dark));
  }, { passive: true });
  document.documentElement.addEventListener("pointerleave", () => {
    visible = false; release(); snap = null;
    document.documentElement.classList.remove("has-cursor");
  });
  document.addEventListener("pointerdown", () => { press = .9; });
  document.addEventListener("pointerup", () => { press = 1; });
  window.addEventListener("scroll", () => { if (snap && !snap.matches(":hover")) { release(); snap = null; } }, { passive: true });

  let vx = 0, vy = 0, lastX = -200, lastY = -200;
  const frame = () => {
    let cx = mx, cy = my, tw = 28, th = 28, tr = 14;
    if (snap && snap.isConnected) {
      const box = snap.getBoundingClientRect();
      const bx = box.left + box.width / 2, by = box.top + box.height / 2;
      cx = bx + (mx - bx) * .08; cy = by + (my - by) * .08;
      tw = box.width + 12; th = box.height + 10;
      if (!radiusOf.has(snap)) radiusOf.set(snap, parseFloat(getComputedStyle(snap).borderTopLeftRadius) || 8);
      tr = Math.min(radiusOf.get(snap) + 5, th / 2);
      if (magnet) magnet.style.translate = `${((mx - bx) * .1).toFixed(1)}px ${((my - by) * .14).toFixed(1)}px`;
    } else if (text) { tw = 2; th = 26; tr = 1; }
    else if (grow) { tw = th = 52; tr = 26; }
    rx += (cx - rx) * .16; ry += (cy - ry) * .16;
    rw += (tw - rw) * .18; rh += (th - rh) * .18; rr += (tr - rr) * .18;
    gx += (mx - gx) * .06; gy += (my - gy) * .06;
    // A light stretch along the direction of travel while the ring is free.
    vx += ((mx - lastX) - vx) * .25; vy += ((my - lastY) - vy) * .25;
    lastX = mx; lastY = my;
    const speed = snap || text ? 0 : Math.min(Math.hypot(vx, vy) / 60, .22);
    const angle = Math.atan2(vy, vx) * 180 / Math.PI;
    ring.style.width = rw.toFixed(1) + "px";
    ring.style.height = rh.toFixed(1) + "px";
    ring.style.borderRadius = rr.toFixed(1) + "px";
    ring.style.transform = `translate3d(${(rx - rw / 2).toFixed(1)}px, ${(ry - rh / 2).toFixed(1)}px, 0) rotate(${angle.toFixed(1)}deg) scale(${((1 + speed) * press).toFixed(3)}, ${((1 - speed * .6) * press).toFixed(3)}) rotate(${(-angle).toFixed(1)}deg)`;
    ring.classList.toggle("is-snap", Boolean(snap));
    ring.classList.toggle("is-grow", grow);
    ring.classList.toggle("is-text", text);
    dot.style.transform = `translate3d(${mx - 3}px, ${my - 3}px, 0) scale(${snap || text ? 0 : 1})`;
    glow.style.transform = `translate3d(${(gx - 280).toFixed(1)}px, ${(gy - 280).toFixed(1)}px, 0)`;
    requestAnimationFrame(frame);
  };  requestAnimationFrame(frame);

  document.addEventListener("pointerdown", (event) => {
    const button = event.target instanceof Element && event.target.closest(".button, .nav-cta, .tour-card, .story-step, .language-toggle");
    if (!button) return;
    const box = button.getBoundingClientRect();
    const size = Math.max(box.width, box.height) * 2.2;
    const wave = document.createElement("span");
    wave.className = "btn-ripple";
    if (button.matches(".button-white, .language-toggle, .footer-cta .button-primary")) wave.classList.add("is-blue");
    wave.style.width = wave.style.height = size + "px";
    wave.style.left = event.clientX - box.left - size / 2 + "px";
    wave.style.top = event.clientY - box.top - size / 2 + "px";
    if (getComputedStyle(button).position === "static") button.style.position = "relative";
    button.style.overflow = "hidden";
    button.append(wave);
    wave.addEventListener("animationend", () => wave.remove());
  });
}
// Try it: a small working point of sale. Products are scanned by a phone, stock goes down
// with every sale, payment works in cash (with change) or BenefitPay, then a receipt prints.
const tryPos = document.getElementById("try-pos");
if (tryPos) {
  const $ = (id) => document.getElementById(id);
  const round3 = (value) => Math.round(value * 1000) / 1000;
  const money = (value) => "BD " + value.toFixed(3);
  const lang = () => (document.documentElement.lang === "ar" ? "ar" : "en");
  const words = {
    en: { cash: "Cash", benefit: "BenefitPay", subtotal: "Subtotal", vat: "VAT 10%", total: "Total", paid: "Paid", less: "Remove one", more: "Add one", receipt: "Receipt",
      left: (n) => `${n} left`, low: (n) => `Low · ${n}`, out: "Out of stock", restock: "Tap to restock", restocked: "Restocked +10",
      today: (n, v) => (n ? `Today · ${n} ${n === 1 ? "sale" : "sales"} · ${money(v)}` : "Today · no sales yet"),
      exact: "Exact", received: "Cash received", change: "Change", waiting: "Waiting for the customer to pay…", scanPay: "Scan with BenefitPay", approved: "Payment approved", noStock: "No more in stock" },
    ar: { cash: "نقداً", benefit: "BenefitPay", subtotal: "المجموع الفرعي", vat: "الضريبة 10%", total: "الإجمالي", paid: "الدفع", less: "إزالة واحد", more: "إضافة واحد", receipt: "إيصال",
      left: (n) => `متبقي ${n}`, low: (n) => `منخفض · ${n}`, out: "نفد المخزون", restock: "اضغط لإعادة التعبئة", restocked: "تمت التعبئة +10",
      today: (n, v) => (n ? `اليوم · ${n} ${n === 1 ? "عملية" : n === 2 ? "عمليتان" : "عمليات"} · ${money(v)}` : "اليوم · لا مبيعات بعد"),
      exact: "المبلغ بالضبط", received: "المبلغ المستلم", change: "الباقي", waiting: "بانتظار دفع العميل…", scanPay: "امسح عبر BenefitPay", approved: "تمت الموافقة على الدفع", noStock: "لا يوجد مخزون إضافي" },
  };
  const stock = { water: 24, milk1l: 8, bread: 30, cola: 18, chips: 15, choco: 12, juice: 6, croissant: 4, labneh: 3, tuna: 10, eggs: 5, tea: 9 };
  const cart = new Map();
  const pending = {};
  const today = { sales: 0, revenue: 0 };
  let pay = "cash";
  let receiptNo = 1;
  let lastSale = null;
  let cashGiven = 0;
  let payTimer = 0;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const tiles = [...tryPos.querySelectorAll(".try-item")];
  const tileOf = (id) => tryPos.querySelector(`.try-item[data-id="${id}"]`);
  const available = (id) => stock[id] - (cart.get(id)?.qty || 0) - (pending[id] || 0);

  // Sound: a short scanner beep and a two-note chime, made with Web Audio (no files).
  let audio = null;
  let soundOn = true;
  const tone = (freq, start, length, volume = 0.05, type = "square") => {
    if (!soundOn) return;
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      const osc = audio.createOscillator(), gain = audio.createGain(), t = audio.currentTime + start;
      osc.type = type; osc.frequency.value = freq;
      gain.gain.setValueAtTime(volume, t); gain.gain.exponentialRampToValueAtTime(0.0001, t + length);
      osc.connect(gain).connect(audio.destination); osc.start(t); osc.stop(t + length + 0.02);
    } catch (error) { /* sound is optional */ }
  };
  const beep = () => tone(1760, 0, 0.09, 0.035);
  const chime = () => { tone(880, 0, 0.18, 0.06, "sine"); tone(1318.5, 0.12, 0.3, 0.06, "sine"); };
  const buzz = () => tone(160, 0, 0.18, 0.05, "sawtooth");
  $("try-sound").addEventListener("click", () => {
    soundOn = !soundOn;
    $("try-sound").classList.toggle("is-on", soundOn);
    $("try-sound").setAttribute("aria-pressed", String(soundOn));
  });

  const shake = (element) => element?.animate([{ transform: "translateX(0)" }, { transform: "translateX(-5px)" }, { transform: "translateX(5px)" }, { transform: "translateX(-3px)" }, { transform: "translateX(0)" }], { duration: 320 });

  const totals = () => {
    let subtotal = 0, count = 0;
    cart.forEach((item) => { subtotal += item.price * item.qty; count += item.qty; });
    subtotal = round3(subtotal);
    const vat = $("try-vat").checked ? round3(subtotal * 0.1) : 0;
    return { subtotal, vat, total: round3(subtotal + vat), count };
  };

  const renderStock = () => {
    const w = words[lang()];
    tiles.forEach((tile) => {
      const id = tile.dataset.id;
      const left = available(id);
      let badge = tile.querySelector(".try-item-stock");
      if (!badge) { badge = document.createElement("span"); badge.className = "try-item-stock"; tile.append(badge); }
      badge.textContent = left <= 0 ? w.out : left <= 3 ? w.low(left) : w.left(left);
      tile.classList.toggle("is-low", left > 0 && left <= 3);
      tile.classList.toggle("is-out", left <= 0);
      let restock = tile.querySelector(".try-item-restock");
      if (left <= 0 && !restock) { restock = document.createElement("span"); restock.className = "try-item-restock"; tile.append(restock); }
      if (restock) { if (left > 0) restock.remove(); else restock.textContent = w.restock; }
    });
    $("try-today").textContent = w.today(today.sales, today.revenue);
  };

  const render = (bumpId) => {
    const w = words[lang()];
    const lines = $("try-lines");
    lines.querySelectorAll(".try-line").forEach((line) => line.remove());
    cart.forEach((item, id) => {
      const line = document.createElement("div");
      line.className = "try-line" + (id === bumpId ? " is-bump" : "");
      line.dataset.id = id;
      line.innerHTML = `<img src="assets/products/${id}.webp" width="512" height="512" alt="">`
        + `<span class="try-line-name"><b></b><small>${money(item.price)}</small></span>`
        + `<span class="try-qty"><button type="button" data-act="dec" aria-label="${w.less}">−</button><b>${item.qty}</b><button type="button" data-act="inc" aria-label="${w.more}">+</button></span>`
        + `<b class="try-line-total">${money(round3(item.price * item.qty))}</b>`;
      line.querySelector(".try-line-name b").textContent = item[lang()];
      lines.append(line);
    });
    const sum = totals();
    $("try-empty").hidden = cart.size > 0;
    $("try-count").textContent = String(sum.count);
    $("try-subtotal").textContent = money(sum.subtotal);
    $("try-vat-amount").textContent = money(sum.vat);
    $("try-total").textContent = money(sum.total);
    $("try-complete").disabled = cart.size === 0;
    if (bumpId) lines.querySelector(`[data-id="${bumpId}"]`)?.scrollIntoView({ block: "nearest" });
    renderStock();
  };

  // Scan: the product flies in front of the phone camera, the laser reads it,
  // the frame turns green and only then the item joins the sale.
  let scanTimer = 0;
  const scan = (tile, item, done, fromDrop) => {
    const scanner = $("try-scan");
    const box = scanner.getBoundingClientRect();
    const visible = box.top > 0 && box.bottom < window.innerHeight;
    const finish = () => {
      $("try-scan-tag").textContent = `✓ ${item[lang()]} · ${money(item.price)}`;
      scanner.classList.remove("is-busy", "is-ok"); void scanner.offsetWidth;
      scanner.classList.add("is-ok");
      beep();
      clearTimeout(scanTimer);
      scanTimer = setTimeout(() => scanner.classList.remove("is-ok"), 1600);
      done();
    };
    if (reduce) { finish(); return; }
    scanner.classList.remove("is-ok"); scanner.classList.add("is-busy");
    if (!visible || fromDrop) { setTimeout(finish, 480); return; }
    const image = tile.querySelector("img");
    const from = image.getBoundingClientRect();
    const size = 70;
    const ghost = image.cloneNode();
    ghost.className = "try-ghost is-scanning";
    Object.assign(ghost.style, { left: from.left + "px", top: from.top + "px", width: from.width + "px", height: from.height + "px" });
    document.body.append(ghost);
    const scale = size / from.width;
    const dx = box.left + box.width / 2 - (from.left + from.width / 2);
    const dy = box.top + box.height / 2 - 8 - (from.top + from.height / 2);
    ghost.animate([
      { transform: "translate(0, 0) scale(1) rotate(0deg)" },
      { transform: `translate(${dx * .5}px, ${dy * .5 - 70}px) scale(${(1 + scale) / 2}) rotate(-8deg)`, offset: .5 },
      { transform: `translate(${dx}px, ${dy}px) scale(${scale}) rotate(0deg)` },
    ], { duration: 520, easing: "cubic-bezier(.45,0,.3,1)", fill: "forwards" }).onfinish = () => {
      setTimeout(() => {
        finish();
        const lines = $("try-lines").getBoundingClientRect();
        const ty = lines.top + 20 - (from.top + from.height / 2);
        ghost.animate([
          { transform: `translate(${dx}px, ${dy}px) scale(${scale})`, opacity: 1 },
          { transform: `translate(${dx}px, ${ty}px) scale(${scale * .4})`, opacity: 0 },
        ], { duration: 380, easing: "ease-in", fill: "forwards" }).onfinish = () => ghost.remove();
      }, 480);
    };
  };

  const busy = () => !$("try-receipt").hidden || !$("try-payview").hidden;
  const addProduct = (tile, fromDrop) => {
    if (busy()) return;
    const id = tile.dataset.id;
    if (available(id) <= 0) {
      if (cart.has(id) || pending[id]) { shake(tile); buzz(); return; }
      stock[id] += 10;
      $("try-scan-tag").textContent = `↻ ${words[lang()].restocked}`;
      $("try-scan").classList.remove("is-busy"); $("try-scan").classList.add("is-ok");
      clearTimeout(scanTimer); scanTimer = setTimeout(() => $("try-scan").classList.remove("is-ok"), 1600);
      chime(); renderStock(); return;
    }
    const info = { price: Number(tile.dataset.price), en: tile.dataset.nameEn, ar: tile.dataset.nameAr };
    pending[id] = (pending[id] || 0) + 1;
    renderStock();
    tile.classList.remove("is-added"); void tile.offsetWidth; tile.classList.add("is-added");
    scan(tile, info, () => {
      pending[id] -= 1;
      if (busy()) { renderStock(); return; }
      const item = cart.get(id) || { qty: 0, ...info };
      item.qty += 1;
      cart.set(id, item);
      render(id);
      $("try-count").animate([{ transform: "scale(1)" }, { transform: "scale(1.35)" }, { transform: "scale(1)" }], { duration: 300 });
    }, fromDrop);
  };

  tiles.forEach((tile) => {
    tile.addEventListener("click", () => addProduct(tile));
    tile.draggable = true;
    tile.addEventListener("dragstart", (event) => { event.dataTransfer.setData("text/plain", tile.dataset.id); event.dataTransfer.effectAllowed = "copy"; tile.classList.add("is-dragging"); });
    tile.addEventListener("dragend", () => tile.classList.remove("is-dragging"));
  });
  const phone = tryPos.querySelector(".try-cart");
  phone.addEventListener("dragover", (event) => { if (busy()) return; event.preventDefault(); event.dataTransfer.dropEffect = "copy"; phone.classList.add("is-drop"); });
  phone.addEventListener("dragleave", (event) => { if (!phone.contains(event.relatedTarget)) phone.classList.remove("is-drop"); });
  phone.addEventListener("drop", (event) => {
    event.preventDefault();
    phone.classList.remove("is-drop");
    const tile = tileOf(event.dataTransfer.getData("text/plain"));
    if (tile) addProduct(tile, true);
  });

  $("try-lines").addEventListener("click", (event) => {
    const button = event.target.closest("button[data-act]");
    if (!button) return;
    const line = button.closest(".try-line");
    const id = line.dataset.id;
    const item = cart.get(id);
    if (button.dataset.act === "inc" && available(id) <= 0) { shake(line); buzz(); return; }
    item.qty += button.dataset.act === "inc" ? 1 : -1;
    if (item.qty <= 0) cart.delete(id);
    render(button.dataset.act === "inc" ? id : null);
  });
  $("try-vat").addEventListener("change", () => render());
  tryPos.querySelectorAll("[data-pay]").forEach((button) => {
    button.addEventListener("click", () => {
      pay = button.dataset.pay;
      tryPos.querySelectorAll("[data-pay]").forEach((other) => {
        other.classList.toggle("is-on", other === button);
        other.setAttribute("aria-pressed", String(other === button));
      });
    });
  });

  // Payment step
  const qr = () => {
    let seed = receiptNo * 7919;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const n = 21, cells = [];
    const finder = (x, y) => [[x, y, 7, "#0d203b"], [x + 1, y + 1, 5, "#fff"], [x + 2, y + 2, 3, "#0d203b"]];
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const inFinder = (x < 8 && y < 8) || (x > 12 && y < 8) || (x < 8 && y > 12);
      if (!inFinder && rnd() > 0.5) cells.push(`<rect x="${x}" y="${y}" width="1" height="1"/>`);
    }
    const f = [...finder(0, 0), ...finder(14, 0), ...finder(0, 14)].map(([x, y, s, c]) => `<rect x="${x}" y="${y}" width="${s}" height="${s}" fill="${c}"/>`).join("");
    return `<svg viewBox="-1 -1 23 23" width="150" height="150" aria-hidden="true"><rect x="-1" y="-1" width="23" height="23" fill="#fff"/><g fill="#0d203b">${cells.join("")}</g>${f}<rect x="8.5" y="8.5" width="4" height="4" rx="1" fill="#fff"/><rect x="9.25" y="9.25" width="2.5" height="2.5" rx=".6" fill="#e3263a"/></svg>`;
  };
  const renderNotes = () => {
    const due = totals().total;
    const options = [due, ...[1, 2, 5, 10, 20].filter((v) => v > due + 0.0005)].slice(0, 4);
    const notes = $("try-notes");
    notes.innerHTML = "";
    options.forEach((value, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.dataset.value = String(value);
      button.textContent = index === 0 ? words[lang()].exact : money(value);
      button.classList.toggle("is-on", Math.abs(value - cashGiven) < 0.0005);
      notes.append(button);
    });
    $("try-change").textContent = money(cashGiven ? round3(cashGiven - due) : 0);
    $("try-confirm").disabled = !cashGiven;
  };
  $("try-notes").addEventListener("click", (event) => {
    const button = event.target.closest("button[data-value]");
    if (!button) return;
    cashGiven = Number(button.dataset.value);
    renderNotes();
    $("try-change").animate([{ transform: "scale(1.15)" }, { transform: "scale(1)" }], { duration: 250 });
  });
  const openPay = () => {
    const view = $("try-payview");
    $("try-due").textContent = money(totals().total);
    view.classList.toggle("is-cash", pay === "cash");
    view.classList.toggle("is-benefit", pay === "benefit");
    view.classList.remove("is-approved");
    view.hidden = false;
    cashGiven = 0;
    if (pay === "cash") { renderNotes(); return; }
    $("try-qr").innerHTML = qr();
    $("try-wait").textContent = words[lang()].waiting;
    clearTimeout(payTimer);
    payTimer = setTimeout(() => {
      view.classList.add("is-approved");
      $("try-wait").textContent = words[lang()].approved;
      chime();
      payTimer = setTimeout(completeSale, 900);
    }, 2000);
  };
  const closePay = () => { clearTimeout(payTimer); $("try-payview").hidden = true; };
  $("try-back").addEventListener("click", closePay);

  const renderReceipt = () => {
    if (!lastSale) return;
    const w = words[lang()];
    $("try-receipt-no").textContent = `${w.receipt} #${String(lastSale.no).padStart(4, "0")}`;
    $("try-receipt-date").textContent = lastSale.date.toLocaleString(lang() === "ar" ? "ar-BH-u-nu-latn" : "en-GB", { dateStyle: "medium", timeStyle: "short" });
    $("try-receipt-pay").textContent = `${w.paid}: ${w[lastSale.pay]}`;
    $("try-receipt-lines").innerHTML = "";
    lastSale.items.forEach((item) => {
      const row = document.createElement("div");
      row.innerHTML = "<span></span><b></b>";
      row.querySelector("span").textContent = `${item.qty} × ${item[lang()]}`;
      row.querySelector("b").textContent = money(round3(item.price * item.qty));
      $("try-receipt-lines").append(row);
    });
    const s = lastSale.sums;
    const rows = [[w.subtotal, s.subtotal], ...(s.vat ? [[w.vat, s.vat]] : []), [w.total, s.total, "is-total"]];
    if (lastSale.cash) rows.push([w.received, lastSale.cash, "is-cash"], [w.change, round3(lastSale.cash - s.total), "is-change"]);
    $("try-receipt-sums").innerHTML = "";
    rows.forEach(([label, value, cls]) => {
      const row = document.createElement("div");
      if (cls) row.className = cls;
      row.innerHTML = "<span></span><b></b>";
      row.querySelector("span").textContent = label;
      row.querySelector("b").textContent = money(value);
      $("try-receipt-sums").append(row);
    });
  };
  const completeSale = () => {
    if (!cart.size) return;
    closePay();
    const sums = totals();
    lastSale = { no: receiptNo, date: new Date(), pay, cash: pay === "cash" ? cashGiven : 0, items: [...cart.values()].map((item) => ({ ...item })), sums };
    cart.forEach((item, id) => { stock[id] -= item.qty; });
    cart.clear();
    today.sales += 1;
    today.revenue = round3(today.revenue + sums.total);
    renderReceipt();
    renderStock();
    $("try-today").animate([{ transform: "scale(1)", background: "#d1fae5" }, { transform: "scale(1.06)" }, { transform: "scale(1)" }], { duration: 600 });
    $("try-receipt").hidden = false;
    tryPos.classList.add("is-paid");
    if (pay === "cash") chime();
  };
  $("try-complete").addEventListener("click", () => { if (cart.size) openPay(); });
  $("try-confirm").addEventListener("click", completeSale);
  $("try-new").addEventListener("click", () => {
    receiptNo += 1;
    lastSale = null;
    $("try-receipt").hidden = true;
    tryPos.classList.remove("is-paid");
    render();
  });
  new MutationObserver(() => {
    render(); renderReceipt();
    if (!$("try-payview").hidden) {
      if (pay === "cash") renderNotes();
      else $("try-wait").textContent = words[lang()][$("try-payview").classList.contains("is-approved") ? "approved" : "waiting"];
    }
  }).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  render();
}

// Hero: the glow and the floating cards follow the pointer a little (phone and card stay put).
const heroVisual = document.querySelector(".hero-visual");
if (heroVisual && window.matchMedia("(hover: hover) and (pointer: fine)").matches && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const hero = heroVisual.closest(".hero");
  let frame = 0;
  hero.addEventListener("pointermove", (event) => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      const box = hero.getBoundingClientRect();
      heroVisual.style.setProperty("--px", ((event.clientX - box.left) / box.width - 0.5).toFixed(3));
      heroVisual.style.setProperty("--py", ((event.clientY - box.top) / box.height - 0.5).toFixed(3));
    });
  });
  hero.addEventListener("pointerleave", () => { heroVisual.style.setProperty("--px", 0); heroVisual.style.setProperty("--py", 0); });
}

// Back to top: appears after the first screen; the ring fills as the page is read.
(() => {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "to-top";
  button.innerHTML = '<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="21" class="to-top-track"/><circle cx="24" cy="24" r="21" class="to-top-ring" pathLength="100"/></svg><span aria-hidden="true">↑</span>';
  const label = () => (document.documentElement.lang === "ar" ? "العودة للأعلى" : "Back to top");
  button.setAttribute("aria-label", label());
  document.body.append(button);
  const ring = button.querySelector(".to-top-ring");
  let frame = 0;
  const update = () => {
    frame = 0;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = max > 0 ? Math.min(1, window.scrollY / max) : 0;
    ring.style.strokeDashoffset = String(100 - ratio * 100);
    button.classList.toggle("is-shown", window.scrollY > window.innerHeight * 0.8);
  };
  window.addEventListener("scroll", () => { if (!frame) frame = requestAnimationFrame(update); }, { passive: true });
  window.addEventListener("resize", update);
  button.addEventListener("click", () => {
    const home = document.getElementById("home");
    if (home) home.scrollIntoView({ behavior: "smooth" }); else window.scrollTo({ top: 0, behavior: "smooth" });
  });
  new MutationObserver(() => button.setAttribute("aria-label", label())).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  update();
})();
