const siteConfig = {
  contactEmail: "bushraal7amri@gmail.com",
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
};

const languageToggle = document.querySelector("#language-toggle");
const mobileMenuToggle = document.querySelector("#menu-toggle");
const navigationLinks = document.querySelector("#nav-links");
const contactForm = document.querySelector("#contact-form");
const formFeedback = document.querySelector("#form-feedback");
const demoVideo = document.querySelector("#demo-video");
const videoPlayButton = document.querySelector("#video-play");
const videoShell = demoVideo.closest(".video-shell");
let currentLanguage = "en";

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

// Header shadow once the page is scrolled, and highlight the section in view.
const siteHeader = document.querySelector(".site-header");
const updateHeader = () => siteHeader.classList.toggle("is-scrolled", window.scrollY > 8);
updateHeader();
window.addEventListener("scroll", updateHeader, { passive: true });

if ("IntersectionObserver" in window) {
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
  formFeedback.textContent = "";
  formFeedback.classList.remove("is-error");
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

contactForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!contactForm.reportValidity()) return;

  if (!siteConfig.contactEmail) {
    formFeedback.textContent = currentLanguage === "ar"
      ? "شكراً لك! إرسال الرسائل غير مفعّل بعد في هذه النسخة التجريبية من الموقع."
      : "Thank you! Message delivery isn’t switched on yet in this preview of the site.";
    formFeedback.classList.add("is-error");
    return;
  }

  const formData = new FormData(contactForm);
  const subject = encodeURIComponent(`ShopPad enquiry from ${formData.get("name")}`);
  const body = encodeURIComponent(
    `Name: ${formData.get("name")}\nReply to: ${formData.get("email")}\n\n${formData.get("message")}`,
  );
  window.location.href = `mailto:${siteConfig.contactEmail}?subject=${subject}&body=${body}`;
  formFeedback.textContent = currentLanguage === "ar"
    ? "سيتم فتح تطبيق البريد لإرسال رسالتك."
    : "Your email app will open with your message ready to send.";
  formFeedback.classList.remove("is-error");
});

document.querySelector("#current-year").textContent = new Date().getFullYear();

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
if (siteConfig.team.length) {
  const teamGrid = document.querySelector("#team-grid");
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
  if (siteConfig.universityEn) bilingual(projectLine, siteConfig.universityEn, siteConfig.universityAr);
  document.querySelector("#team").hidden = false;
  document.querySelectorAll(".team-link").forEach((link) => { link.hidden = false; });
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
