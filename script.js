const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

/* -------------------------------------------------------------------------- */
/* Toast Helper                                                               */
/* -------------------------------------------------------------------------- */
const toastEl = document.getElementById("toast");
let toastTimer;

function showToast(message) {
  if (!toastEl) return;
  toastEl.textContent = message;
  toastEl.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.classList.remove("is-visible");
  }, 2600);
}

async function copyText(text, label) {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
    } else {
      const temp = document.createElement("textarea");
      temp.value = text;
      temp.setAttribute("readonly", "");
      temp.style.position = "absolute";
      temp.style.left = "-9999px";
      document.body.appendChild(temp);
      temp.select();
      document.execCommand("copy");
      temp.remove();
    }
    showToast(label || `Copied ${text}`);
  } catch {
    showToast(`Ready to copy: ${text}`);
  }
}

/* -------------------------------------------------------------------------- */
/* Mobile Navigation                                                          */
/* -------------------------------------------------------------------------- */
const menuToggle = document.querySelector(".menu-toggle");
const navigation = document.querySelector(".navigation");

if (menuToggle && navigation) {
  menuToggle.addEventListener("click", () => {
    const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!isExpanded));
    navigation.classList.toggle("is-open", !isExpanded);
  });

  navigation.addEventListener("click", (event) => {
    if (event.target.closest("a, button")) {
      menuToggle.setAttribute("aria-expanded", "false");
      navigation.classList.remove("is-open");
    }
  });
}

/* -------------------------------------------------------------------------- */
/* Scroll Progress, Sticky Header & Active Section Nav                        */
/* -------------------------------------------------------------------------- */
const siteHeader = document.getElementById("site-header");
const progressBar = document.querySelector(".scroll-progress-bar");
const navLinks = Array.from(document.querySelectorAll(".nav-link"));
const trackedSections = navLinks
  .map((link) => document.querySelector(link.getAttribute("href")))
  .filter(Boolean);

let scrollTicking = false;

function updateScrollUI() {
  const scrollY = window.scrollY || window.pageYOffset;
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  const ratio = maxScroll > 0 ? Math.min(1, Math.max(0, scrollY / maxScroll)) : 0;

  if (progressBar) {
    progressBar.style.transform = `scaleX(${ratio})`;
  }

  if (siteHeader) {
    siteHeader.classList.toggle("is-scrolled", scrollY > 36);
  }

  const probe = scrollY + 180;
  let activeId = "";
  for (const section of trackedSections) {
    if (section.offsetTop <= probe) {
      activeId = `#${section.id}`;
    }
  }
  navLinks.forEach((link) => {
    link.classList.toggle("is-active", link.getAttribute("href") === activeId);
  });

  scrollTicking = false;
}

window.addEventListener(
  "scroll",
  () => {
    if (!scrollTicking) {
      requestAnimationFrame(updateScrollUI);
      scrollTicking = true;
    }
  },
  { passive: true }
);
updateScrollUI();

/* -------------------------------------------------------------------------- */
/* Ambient Pointer Aura, Cursor Dot & Magnetic Buttons                        */
/* -------------------------------------------------------------------------- */
if (finePointer && !reduceMotion) {
  const cursorAura = document.querySelector(".cursor-aura");
  const cursorDot = document.querySelector(".cursor-dot");
  let mouseX = window.innerWidth / 2;
  let mouseY = window.innerHeight / 2;
  let auraX = mouseX;
  let auraY = mouseY;

  window.addEventListener(
    "mousemove",
    (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      document.body.classList.add("has-pointer");
      if (cursorDot) {
        cursorDot.style.left = `${mouseX}px`;
        cursorDot.style.top = `${mouseY}px`;
      }
      const interactive = e.target.closest("a, button, input, textarea");
      document.body.classList.toggle("cursor-hover", Boolean(interactive));
    },
    { passive: true }
  );

  document.addEventListener("mouseleave", () => {
    document.body.classList.remove("has-pointer", "cursor-hover");
  });

  function animateAura() {
    auraX += (mouseX - auraX) * 0.12;
    auraY += (mouseY - auraY) * 0.12;
    if (cursorAura) {
      cursorAura.style.left = `${auraX}px`;
      cursorAura.style.top = `${auraY}px`;
    }
    requestAnimationFrame(animateAura);
  }
  requestAnimationFrame(animateAura);

  // Magnetic pull on primary/pill controls
  document.querySelectorAll(".magnetic").forEach((el) => {
    el.addEventListener("mousemove", (e) => {
      const rect = el.getBoundingClientRect();
      const dx = (e.clientX - rect.left - rect.width / 2) * 0.22;
      const dy = (e.clientY - rect.top - rect.height / 2) * 0.28;
      el.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
    });
    el.addEventListener("mouseleave", () => {
      el.style.transform = "";
    });
  });

  // 3D tilt & dynamic glare on showcase cards
  document.querySelectorAll(".tilt-card").forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const rect = card.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width;
      const py = (e.clientY - rect.top) / rect.height;
      const rotateY = (px - 0.5) * 7;
      const rotateX = (0.5 - py) * 7;
      card.style.setProperty("--mx", `${(px * 100).toFixed(1)}%`);
      card.style.setProperty("--my", `${(py * 100).toFixed(1)}%`);
      card.style.transform = `perspective(900px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-6px)`;
    });

    card.addEventListener("mouseleave", () => {
      card.style.transform = "";
    });
  });
}

/* -------------------------------------------------------------------------- */
/* Studio Mood / Theme Switcher                                               */
/* -------------------------------------------------------------------------- */
const moodSwitcher = document.getElementById("mood-switcher");
const moodLabel = moodSwitcher?.querySelector(".mood-label");
const themes = [
  { id: "wonder", name: "Wonder" },
  { id: "solstice", name: "Solstice" },
  { id: "aurora", name: "Aurora" },
];
let themeIdx = 0;

if (moodSwitcher) {
  moodSwitcher.addEventListener("click", () => {
    themeIdx = (themeIdx + 1) % themes.length;
    const nextTheme = themes[themeIdx];
    document.documentElement.setAttribute("data-theme", nextTheme.id);
    if (moodLabel) moodLabel.textContent = nextTheme.name;
    showToast(`Studio mood: ${nextTheme.name} ✦`);
  });
}

/* -------------------------------------------------------------------------- */
/* Interactive Hero Sculpture & Team Avatar Stack                             */
/* -------------------------------------------------------------------------- */
const heroSculpture = document.getElementById("hero-sculpture");
const cycleArtBtn = document.getElementById("cycle-art-btn");
const artCounter = document.getElementById("art-counter");
const artCaption = document.getElementById("art-caption");

const sculptureMoods = [
  { count: "01 / 04", caption: "Ideas in motion" },
  { count: "02 / 04", caption: "Color in rhythm" },
  { count: "03 / 04", caption: "Form & feeling" },
  { count: "04 / 04", caption: "Built for wonder" },
];
let sculptureIndex = 0;

function cycleSculpture() {
  sculptureIndex = (sculptureIndex + 1) % sculptureMoods.length;
  const mood = sculptureMoods[sculptureIndex];
  if (heroSculpture) {
    heroSculpture.setAttribute("data-mood", String(sculptureIndex));
    heroSculpture.classList.remove("is-pulsing");
    void heroSculpture.offsetWidth;
    heroSculpture.classList.add("is-pulsing");
  }
  if (artCounter) artCounter.textContent = mood.count;
  if (artCaption) artCaption.textContent = mood.caption;
}

heroSculpture?.addEventListener("click", cycleSculpture);
cycleArtBtn?.addEventListener("click", cycleSculpture);

const memberData = {
  aria: "<strong>Aria Chen</strong> · Creative Director &amp; founder",
  mateo: "<strong>Mateo Silva</strong> · Principal Brand &amp; Type Lead",
  juno: "<strong>Juno Park</strong> · Creative Technologist &amp; Motion",
  friends: "<strong>+ 14 Collaborators</strong> · Sound, 3D, copy &amp; print friends",
};
const memberBioEl = document.getElementById("member-bio");
const avatarButtons = document.querySelectorAll(".avatar-btn");

avatarButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    avatarButtons.forEach((b) => b.classList.remove("is-active"));
    btn.classList.add("is-active");
    const key = btn.getAttribute("data-member");
    if (memberBioEl && memberData[key]) {
      memberBioEl.style.opacity = "0";
      setTimeout(() => {
        memberBioEl.innerHTML = memberData[key];
        memberBioEl.style.opacity = "1";
      }, 120);
    }
  });
});

/* -------------------------------------------------------------------------- */
/* Scroll Reveal & Animated Counters                                          */
/* -------------------------------------------------------------------------- */
const revealElements = document.querySelectorAll(".reveal");

if ("IntersectionObserver" in window && !reduceMotion) {
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  revealElements.forEach((el) => revealObserver.observe(el));
} else {
  revealElements.forEach((el) => el.classList.add("is-visible"));
}

const counters = document.querySelectorAll(".count-up");
function runCounter(el) {
  const target = Number(el.getAttribute("data-target") || 0);
  const pad = Number(el.getAttribute("data-pad") || 0);
  const duration = 1200;
  const start = performance.now();

  function tick(now) {
    const progress = Math.min(1, (now - start) / duration);
    const eased = 1 - Math.pow(1 - progress, 3);
    const current = Math.round(target * eased);
    el.textContent = String(current).padStart(pad, "0");
    if (progress < 1) {
      requestAnimationFrame(tick);
    }
  }
  requestAnimationFrame(tick);
}

if ("IntersectionObserver" in window && !reduceMotion) {
  const counterObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          runCounter(entry.target);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.5 }
  );
  counters.forEach((c) => counterObserver.observe(c));
}

/* -------------------------------------------------------------------------- */
/* Work Filter Pills                                                          */
/* -------------------------------------------------------------------------- */
const filterButtons = document.querySelectorAll(".filter-pill");
const projectCards = document.querySelectorAll(".project-card");

filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    const filter = btn.getAttribute("data-filter");
    filterButtons.forEach((b) => {
      const active = b === btn;
      b.classList.toggle("is-active", active);
      b.setAttribute("aria-selected", String(active));
    });

    projectCards.forEach((card, idx) => {
      const tags = (card.getAttribute("data-tags") || "").split(" ");
      const matches = filter === "all" || tags.includes(filter);
      card.classList.remove("is-filtering-in");
      if (matches) {
        card.classList.remove("is-hidden");
        card.style.animationDelay = `${idx * 55}ms`;
        void card.offsetWidth;
        card.classList.add("is-filtering-in");
      } else {
        card.classList.add("is-hidden");
      }
    });
  });
});

/* -------------------------------------------------------------------------- */
/* Studio Disc Remix & Philosophy Tabs                                        */
/* -------------------------------------------------------------------------- */
const studioDisc = document.getElementById("studio-disc");
const remixDiscBtn = document.getElementById("remix-disc-btn");
let discVariant = 0;

remixDiscBtn?.addEventListener("click", () => {
  if (!studioDisc) return;
  discVariant = (discVariant + 1) % 3;
  studioDisc.classList.remove("alt-1", "alt-2");
  if (discVariant === 1) studioDisc.classList.add("alt-1");
  if (discVariant === 2) studioDisc.classList.add("alt-2");
  showToast("Studio aura remixed ✳");
});

const principles = {
  curiosity:
    "We ask the weird, obvious, and brave questions early—before opening a single artboard—so the final direction feels inevitable.",
  craft:
    "Every curve, wordmark, and spring curve matters. We sweat the invisible details because that’s what people remember.",
  momentum:
    "Small senior teams move faster and care deeper. No endless handoffs—just direct collaboration from first spark to launch.",
};
const studioTabs = document.querySelectorAll(".studio-tab");
const principlePanel = document.getElementById("principle-panel");

studioTabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    const key = tab.getAttribute("data-principle");
    studioTabs.forEach((t) => {
      const active = t === tab;
      t.classList.toggle("is-active", active);
      t.setAttribute("aria-selected", String(active));
    });
    if (principlePanel && principles[key]) {
      principlePanel.style.opacity = "0";
      principlePanel.style.transform = "translateY(4px)";
      setTimeout(() => {
        principlePanel.textContent = principles[key];
        principlePanel.style.opacity = "1";
        principlePanel.style.transform = "translateY(0)";
      }, 150);
    }
  });
});

/* -------------------------------------------------------------------------- */
/* Services Accordion                                                         */
/* -------------------------------------------------------------------------- */
const serviceItems = document.querySelectorAll(".service-item");

serviceItems.forEach((item) => {
  const trigger = item.querySelector(".service-trigger");
  trigger?.addEventListener("click", () => {
    const isExpanded = item.classList.contains("is-expanded");
    serviceItems.forEach((other) => {
      other.classList.remove("is-expanded");
      other.querySelector(".service-trigger")?.setAttribute("aria-expanded", "false");
    });
    if (!isExpanded) {
      item.classList.add("is-expanded");
      trigger.setAttribute("aria-expanded", "true");
    }
  });
});

/* -------------------------------------------------------------------------- */
/* Process Steps & Client Notes Carousel                                      */
/* -------------------------------------------------------------------------- */
const processData = [
  {
    title: "Deep listening & sharp framing",
    desc: "We start with founder conversations, cultural research, and honest audits to uncover the emotional truth only your brand can own.",
    output: "Output: Creative brief · Brand territory map",
  },
  {
    title: "Divergent visual worlds",
    desc: "We explore two or three bold aesthetic territories—pairing typography, color, motion, and tone—so you can feel the future clearly.",
    output: "Output: Visual directions · Motion moodboards",
  },
  {
    title: "Obsessive craft & build",
    desc: "Once the world clicks, we build out every touchpoint—custom web choreography, responsive systems, packaging, and tactile details.",
    output: "Output: Design system · Production website",
  },
  {
    title: "Thoughtful launch & handoff",
    desc: "We polish every millisecond, test across devices, equip your team with crystal-clear guides, and celebrate a fearless launch.",
    output: "Output: Launch toolkit · Ongoing advisory",
  },
];

const processSteps = document.querySelectorAll(".process-step");
const processFill = document.getElementById("process-progress-fill");
const processCard = document.getElementById("process-card");
const processTitle = document.getElementById("process-title");
const processDesc = document.getElementById("process-desc");
const processOutput = document.getElementById("process-output");

processSteps.forEach((stepBtn) => {
  stepBtn.addEventListener("click", () => {
    const idx = Number(stepBtn.getAttribute("data-step") || 0);
    processSteps.forEach((b) => {
      const active = b === stepBtn;
      b.classList.toggle("is-active", active);
      b.setAttribute("aria-selected", String(active));
    });
    if (processFill) {
      processFill.style.width = `${(idx + 1) * 25}%`;
    }
    const data = processData[idx];
    if (data && processCard) {
      processCard.style.opacity = "0";
      processCard.style.transform = "translateY(6px)";
      setTimeout(() => {
        if (processTitle) processTitle.textContent = data.title;
        if (processDesc) processDesc.textContent = data.desc;
        if (processOutput) processOutput.textContent = data.output;
        processCard.style.opacity = "1";
        processCard.style.transform = "translateY(0)";
      }, 160);
    }
  });
});

const clientNotes = [
  {
    quote:
      "“Aether turned a fuzzy napkin sketch into a world our guests fall in love with before they even step through the door.”",
    author: "Clara Vance",
    role: "Founder, Solace House",
  },
  {
    quote:
      "“Every detail felt considered and surprisingly alive. Our conversion rate doubled within three weeks of launching the new site.”",
    author: "Julian Mercer",
    role: "Co-founder, Vesper Audio",
  },
  {
    quote:
      "“They bring rare warmth to sharp strategy. Working with Aether felt like gaining three deeply invested creative partners.”",
    author: "Nadia Okafor",
    role: "Brand Lead, Goodwell",
  },
];

let activeNote = 0;
const noteQuote = document.getElementById("note-quote");
const noteAuthor = document.getElementById("note-author");
const noteRole = document.getElementById("note-role");
const noteDots = document.querySelectorAll(".note-dot");

function setNote(index) {
  activeNote = (index + clientNotes.length) % clientNotes.length;
  const item = clientNotes[activeNote];
  noteDots.forEach((dot, i) => dot.classList.toggle("is-active", i === activeNote));
  if (noteQuote) {
    noteQuote.style.opacity = "0";
    noteQuote.style.transform = "translateY(6px)";
    setTimeout(() => {
      noteQuote.textContent = item.quote;
      if (noteAuthor) noteAuthor.textContent = item.author;
      if (noteRole) noteRole.textContent = item.role;
      noteQuote.style.opacity = "1";
      noteQuote.style.transform = "translateY(0)";
    }, 180);
  }
}

document.getElementById("prev-note")?.addEventListener("click", () => setNote(activeNote - 1));
document.getElementById("next-note")?.addEventListener("click", () => setNote(activeNote + 1));
noteDots.forEach((dot) => {
  dot.addEventListener("click", () => setNote(Number(dot.getAttribute("data-note") || 0)));
});

/* -------------------------------------------------------------------------- */
/* Modals System (Project Case Study, Inquiry, Studio Reel)                   */
/* -------------------------------------------------------------------------- */
const projectDetails = {
  solace: {
    title: "Solace House",
    category: "Brand · Digital",
    year: "2025",
    bannerBg: "linear-gradient(135deg, #d7bca9, #bb7673 55%, #604e68)",
    summary:
      "We crafted an unhurried hospitality identity and atmospheric booking website for a 14-room desert sanctuary—balancing sunlit terracotta warmth with serene digital choreography.",
    stats: [
      { value: "+142%", label: "Direct room bookings" },
      { value: "4m 18s", label: "Avg. time on site" },
      { value: "6 wks", label: "Concept to launch" },
    ],
    deliverables: ["Brand Strategy", "Visual Identity", "Booking Experience", "Art Direction", "Print Collateral"],
    palette: ["#D7BCA9", "#E99370", "#93677C", "#604E68"],
    serviceType: "Brand worlds",
  },
  objects: {
    title: "Objects for Objects",
    category: "Identity",
    year: "2024",
    bannerBg: "linear-gradient(135deg, #d5d3c4, #efb58a 52%, #785275)",
    summary:
      "A playful, sculptural identity system for an independent homeware atelier celebrating wonderfully imperfect ceramics, brass tools, and everyday curiosities.",
    stats: [
      { value: "3.4x", label: "Launch sell-through" },
      { value: "18", label: "Custom packaging pieces" },
      { value: "5 wks", label: "Identity sprint" },
    ],
    deliverables: ["Naming & Voice", "Sculptural Logo System", "Tactile Packaging", "Lookbook Direction"],
    palette: ["#D5D3C4", "#EFB58A", "#BD6674", "#6E8072"],
    serviceType: "Good things",
  },
  goodwell: {
    title: "Goodwell",
    category: "Strategy · Brand",
    year: "2024",
    bannerBg: "linear-gradient(135deg, #ef9c80, #f4d296 60%, #4a2d37)",
    summary:
      "Reimagining daily wellness without clinical coldness. We built a sunny, optimistic brand world, bespoke typography, and ritual packaging built to live proudly on your counter.",
    stats: [
      { value: "+88%", label: "Repeat subscribers" },
      { value: "12", label: "Retail partners" },
      { value: "7 wks", label: "Full brand rollout" },
    ],
    deliverables: ["Brand Positioning", "Verbal Identity", "Packaging System", "Launch Campaign"],
    palette: ["#EF9C80", "#F4D296", "#4A2D37", "#FFF3E4"],
    serviceType: "Brand worlds",
  },
  vesper: {
    title: "Vesper Audio",
    category: "Digital · Identity",
    year: "2025",
    bannerBg: "linear-gradient(135deg, #3a2d64, #1c1a27 60%, #ff806d)",
    summary:
      "An interactive digital flagship and sonic identity for Vesper’s studio-grade listening instruments, featuring responsive sound-wave motion and spatial product storytelling.",
    stats: [
      { value: "2.1x", label: "Pre-order conversion" },
      { value: "60fps", label: "Interactive motion" },
      { value: "8 wks", label: "Design & engineering" },
    ],
    deliverables: ["Digital Flagship", "Motion Language", "3D Art Direction", "Design System"],
    palette: ["#3A2D64", "#C7B5FF", "#FF9982", "#121118"],
    serviceType: "Digital places",
  },
};

const projectModal = document.getElementById("project-modal");
const inquiryModal = document.getElementById("inquiry-modal");
const reelModal = document.getElementById("reel-modal");
let activeModal = null;
let currentProjectService = "Brand worlds";

function openModal(modal) {
  if (!modal) return;
  if (activeModal && activeModal !== modal) {
    closeModal(activeModal);
  }
  modal.classList.add("is-open");
  modal.setAttribute("aria-hidden", "false");
  document.body.classList.add("modal-open");
  activeModal = modal;
}

function closeModal(modal = activeModal) {
  if (!modal) return;
  modal.classList.remove("is-open");
  modal.setAttribute("aria-hidden", "true");
  document.body.classList.remove("modal-open");
  if (modal === reelModal) {
    stopReelTimer();
  }
  activeModal = null;
}

document.querySelectorAll("[data-close-modal]").forEach((btn) => {
  btn.addEventListener("click", () => closeModal());
});

[projectModal, inquiryModal, reelModal].forEach((backdrop) => {
  backdrop?.addEventListener("click", (e) => {
    if (e.target === backdrop) closeModal(backdrop);
  });
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && activeModal) {
    closeModal();
  }
});

// Open Case Study Modal
projectCards.forEach((card) => {
  card.addEventListener("click", () => {
    const key = card.getAttribute("data-project");
    const data = projectDetails[key];
    if (!data) return;
    currentProjectService = data.serviceType;

    const banner = document.getElementById("modal-project-banner");
    const category = document.getElementById("modal-project-category");
    const year = document.getElementById("modal-project-year");
    const title = document.getElementById("modal-project-title");
    const summary = document.getElementById("modal-project-summary");
    const statsEl = document.getElementById("modal-project-stats");
    const delivEl = document.getElementById("modal-project-deliverables");
    const paletteEl = document.getElementById("modal-project-palette");

    if (banner) banner.style.background = data.bannerBg;
    if (category) category.textContent = data.category;
    if (year) year.textContent = data.year;
    if (title) title.textContent = data.title;
    if (summary) summary.textContent = data.summary;

    if (statsEl) {
      statsEl.innerHTML = data.stats
        .map((s) => `<div class="modal-stat-card"><strong>${s.value}</strong><span>${s.label}</span></div>`)
        .join("");
    }

    if (delivEl) {
      delivEl.innerHTML = data.deliverables.map((d) => `<span>${d}</span>`).join("");
    }

    if (paletteEl) {
      paletteEl.innerHTML = data.palette
        .map(
          (hex) =>
            `<button class="swatch-btn" type="button" data-hex="${hex}">
              <span class="swatch-dot" style="background:${hex}"></span>
              <span>${hex}</span>
            </button>`
        )
        .join("");

      paletteEl.querySelectorAll(".swatch-btn").forEach((swatch) => {
        swatch.addEventListener("click", () => {
          const hex = swatch.getAttribute("data-hex");
          copyText(hex, `Copied palette color ${hex}`);
        });
      });
    }

    openModal(projectModal);
  });
});

document.getElementById("modal-start-similar")?.addEventListener("click", () => {
  closeModal(projectModal);
  openInquiryWithService(currentProjectService);
});

/* -------------------------------------------------------------------------- */
/* Inquiry Modal & Interactive Chips                                          */
/* -------------------------------------------------------------------------- */
const inquiryFormView = document.getElementById("inquiry-form-view");
const inquirySuccess = document.getElementById("inquiry-success");
const inquiryForm = document.getElementById("inquiry-form");
const serviceChips = document.querySelectorAll("#inquiry-services .choice-chip");
const budgetChips = document.querySelectorAll("#inquiry-budget .choice-chip");

function openInquiryWithService(serviceName) {
  if (inquiryFormView) inquiryFormView.hidden = false;
  if (inquirySuccess) inquirySuccess.hidden = true;

  if (serviceName) {
    serviceChips.forEach((chip) => {
      chip.classList.toggle("is-selected", chip.getAttribute("data-value") === serviceName);
    });
  }
  openModal(inquiryModal);
}

document.querySelectorAll("[data-open-inquiry]").forEach((btn) => {
  btn.addEventListener("click", () => openInquiryWithService());
});

document.querySelectorAll("[data-inquire-service]").forEach((btn) => {
  btn.addEventListener("click", () => {
    openInquiryWithService(btn.getAttribute("data-inquire-service"));
  });
});

document.getElementById("availability-btn")?.addEventListener("click", () => {
  openInquiryWithService("15-min discovery call");
});

serviceChips.forEach((chip) => {
  chip.addEventListener("click", () => {
    chip.classList.toggle("is-selected");
  });
});

budgetChips.forEach((chip) => {
  chip.addEventListener("click", () => {
    budgetChips.forEach((c) => c.classList.remove("is-selected"));
    chip.classList.add("is-selected");
  });
});

inquiryForm?.addEventListener("submit", (e) => {
  e.preventDefault();
  const nameInput = document.getElementById("client-name");
  const emailInput = document.getElementById("client-email");
  const name = nameInput?.value.trim();
  const email = emailInput?.value.trim();

  if (!name || !email || !email.includes("@")) {
    showToast("Please add your name and a valid email address.");
    (!name ? nameInput : emailInput)?.focus();
    return;
  }

  const chosenServices = Array.from(serviceChips)
    .filter((c) => c.classList.contains("is-selected"))
    .map((c) => c.getAttribute("data-value"));
  const chosenBudget =
    Array.from(budgetChips)
      .find((c) => c.classList.contains("is-selected"))
      ?.getAttribute("data-value") || "Custom";

  const summaryEl = document.getElementById("success-summary");
  if (summaryEl) {
    const scopeText = chosenServices.length ? chosenServices.join(", ") : "a custom collaboration";
    summaryEl.textContent = `Thanks, ${name}! We’ve logged your note about ${scopeText} (${chosenBudget}) and will reply to ${email} within 24 hours.`;
  }

  if (inquiryFormView) inquiryFormView.hidden = true;
  if (inquirySuccess) inquirySuccess.hidden = false;
  inquiryForm.reset();
});

document.getElementById("copy-email-btn")?.addEventListener("click", () => {
  copyText("hello@aether.studio", "Copied hello@aether.studio to clipboard ✓");
});

document.getElementById("modal-copy-email")?.addEventListener("click", () => {
  copyText("hello@aether.studio", "Copied hello@aether.studio to clipboard ✓");
});

/* -------------------------------------------------------------------------- */
/* Studio Reel / Manifesto Modal                                              */
/* -------------------------------------------------------------------------- */
const reelScenes = [
  {
    kicker: "Scene 01 / 04 · Aether Manifesto",
    title: 'Design should make people <span class="serif-word">feel something.</span>',
    copy: "Behind every pixel and tactile edge is a quiet conviction: utility without soul is forgettable.",
  },
  {
    kicker: "Scene 02 / 04 · Small by Design",
    title: 'Senior hands on <span class="serif-word">every detail.</span>',
    copy: "No layers of account managers. You collaborate directly with the designers and engineers crafting your world.",
  },
  {
    kicker: "Scene 03 / 04 · Living Systems",
    title: 'Brands built to <span class="serif-word">move &amp; breathe.</span>',
    copy: "We pair timeless typography with modern web choreography so your digital home feels unmistakably yours.",
  },
  {
    kicker: "Scene 04 / 04 · Let’s Begin",
    title: 'Ready when your <span class="serif-word">next chapter is.</span>',
    copy: "Currently booking select brand worlds and interactive digital places for Q1 &amp; Q2.",
  },
];

const reelStage = document.getElementById("reel-stage");
const reelKicker = document.getElementById("reel-kicker");
const reelTitle = document.getElementById("reel-title");
const reelCopy = document.getElementById("reel-copy");
const reelBars = document.querySelectorAll(".reel-bar");
const reelPlayToggle = document.getElementById("reel-play-toggle");
const reelNextBtn = document.getElementById("reel-next-btn");

let currentScene = 0;
let reelPlaying = true;
let reelInterval;

function renderReelScene(index) {
  currentScene = (index + reelScenes.length) % reelScenes.length;
  const scene = reelScenes[currentScene];
  if (reelKicker) reelKicker.textContent = scene.kicker;
  if (reelTitle) reelTitle.innerHTML = scene.title;
  if (reelCopy) reelCopy.innerHTML = scene.copy;

  reelBars.forEach((bar, i) => {
    bar.classList.remove("is-active", "is-done");
    void bar.offsetWidth;
    if (i < currentScene) bar.classList.add("is-done");
    if (i === currentScene) bar.classList.add("is-active");
  });
}

function startReelTimer() {
  stopReelTimer();
  if (!reelPlaying) return;
  reelInterval = setInterval(() => {
    renderReelScene(currentScene + 1);
  }, 4500);
}

function stopReelTimer() {
  clearInterval(reelInterval);
}

function openStudioReel() {
  reelPlaying = true;
  reelStage?.classList.remove("is-paused");
  if (reelPlayToggle) reelPlayToggle.textContent = "Pause ❚❚";
  renderReelScene(0);
  openModal(reelModal);
  startReelTimer();
}

document.getElementById("open-reel-btn")?.addEventListener("click", openStudioReel);
document.querySelectorAll("[data-open-reel]").forEach((btn) => {
  btn.addEventListener("click", openStudioReel);
});

reelPlayToggle?.addEventListener("click", () => {
  reelPlaying = !reelPlaying;
  reelStage?.classList.toggle("is-paused", !reelPlaying);
  reelPlayToggle.textContent = reelPlaying ? "Pause ❚❚" : "Play ▶";
  if (reelPlaying) {
    startReelTimer();
  } else {
    stopReelTimer();
  }
});

reelNextBtn?.addEventListener("click", () => {
  renderReelScene(currentScene + 1);
  if (reelPlaying) startReelTimer();
});

reelBars.forEach((bar) => {
  bar.addEventListener("click", () => {
    renderReelScene(Number(bar.getAttribute("data-scene") || 0));
    if (reelPlaying) startReelTimer();
  });
});

/* -------------------------------------------------------------------------- */
/* Studio Clock & Back to Top                                                 */
/* -------------------------------------------------------------------------- */
const studioClock = document.getElementById("studio-clock");
function updateStudioClock() {
  if (!studioClock) return;
  try {
    const nyTime = new Intl.DateTimeFormat("en-US", {
      timeZone: "America/New_York",
      hour: "numeric",
      minute: "2-digit",
    }).format(new Date());
    studioClock.textContent = `Brooklyn ${nyTime} · Everywhere`;
  } catch {
    studioClock.textContent = "Brooklyn · Everywhere";
  }
}
updateStudioClock();
setInterval(updateStudioClock, 30000);

document.getElementById("back-to-top")?.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
});
