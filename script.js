const siteConfig = {
  contactEmail: "",
  linkedinUrl: "",

  // Project team. The "Team" section stays hidden until at least one member is added.
  // Example member: { nameEn: "Full Name", nameAr: "الاسم الكامل", roleEn: "Mobile developer", roleAr: "مطوّر التطبيق" }
  team: [],
  supervisorEn: "",   // e.g. "Dr. Full Name"
  supervisorAr: "",   // e.g. "د. الاسم الكامل"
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
      console.error("ShopPad demo could not be played:", error);
      videoShell.classList.remove("is-playing");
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

const contactEmail = document.querySelector("#contact-email");
if (siteConfig.contactEmail) {
  contactEmail.textContent = siteConfig.contactEmail;
  contactEmail.dataset.en = siteConfig.contactEmail;
  contactEmail.dataset.ar = siteConfig.contactEmail;
  contactEmail.href = `mailto:${siteConfig.contactEmail}`;
  contactEmail.classList.remove("placeholder-link");
} else {
  // Hide the placeholder until a real address is configured above.
  contactEmail.closest(".contact-method").hidden = true;
}

const linkedinLink = document.querySelector("#linkedin-link");
if (siteConfig.linkedinUrl) {
  linkedinLink.href = siteConfig.linkedinUrl;
  linkedinLink.dataset.en = "Visit our company page";
  linkedinLink.dataset.ar = "زر صفحة شركتنا";
  linkedinLink.textContent = linkedinLink.dataset[currentLanguage];
  linkedinLink.classList.remove("placeholder-link");
} else {
  linkedinLink.closest(".contact-method").hidden = true;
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

// Team section — built from siteConfig so names live in one place.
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
    const role = bilingual(document.createElement("p"), member.roleEn || "", member.roleAr || member.roleEn || "");
    card.append(avatar, name, role);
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
  else projectLine.hidden = true;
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
