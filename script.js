const screens = {
  love: document.querySelector("#love-screen"),
  knew: document.querySelector("#knew-screen"),
  gifts: document.querySelector("#gifts-screen"),
};

const yesButton = document.querySelector("#yes-button");
const noButton = document.querySelector("#no-button");
const teaseLine = document.querySelector("#tease-line");
const giftButtons = document.querySelectorAll(".gift-card");
const giftPanels = document.querySelectorAll(".gift-panel");
const photoGallery = document.querySelector("#photo-gallery");
const lightbox = document.querySelector("#lightbox");
const lightboxImage = document.querySelector("#lightbox-image");
const lightboxClose = document.querySelector("#lightbox-close");

const teasingLines = [
  "Stop kidding. I can see the yes in your soul.",
  "Are you for real? Try again with your heart this time.",
  "That button is getting shy now.",
  "No is shrinking because even it disagrees.",
  "Careful. The yes button has main character energy.",
  "Last chance before no leaves the conversation.",
];

let noClicks = 0;
let knewTimer;
let screenTimer;

function showScreen(name) {
  const nextScreen = screens[name];
  const activeScreen = Object.values(screens).find((screen) => !screen.hidden);

  if (!nextScreen || activeScreen === nextScreen) {
    return;
  }

  window.clearTimeout(screenTimer);

  const revealNextScreen = () => {
    Object.values(screens).forEach((screen) => {
      screen.hidden = true;
      screen.classList.remove("is-active", "is-entering", "is-leaving");
    });

    nextScreen.hidden = false;
    nextScreen.classList.add("is-active", "is-entering");

    window.setTimeout(() => {
      nextScreen.classList.remove("is-entering");
    }, 760);
  };

  if (activeScreen) {
    activeScreen.classList.add("is-leaving");
    screenTimer = window.setTimeout(revealNextScreen, 280);
    return;
  }

  revealNextScreen();
}

function celebrateClick(x, y) {
  const burst = document.createElement("span");
  burst.className = "click-spark";
  burst.style.left = `${x}px`;
  burst.style.top = `${y}px`;
  document.body.appendChild(burst);

  window.setTimeout(() => burst.remove(), 700);
}

function createGiftBurst(source) {
  const rect = source.getBoundingClientRect();
  const originX = rect.left + rect.width / 2;
  const originY = rect.top + rect.height / 2;
  const fragment = document.createDocumentFragment();

  for (let index = 0; index < 16; index += 1) {
    const particle = document.createElement("span");
    const angle = (Math.PI * 2 * index) / 16;
    const distance = 52 + Math.random() * 42;

    particle.className = "gift-burst-particle";
    particle.style.left = `${originX}px`;
    particle.style.top = `${originY}px`;
    particle.style.setProperty("--x", `${Math.cos(angle) * distance}px`);
    particle.style.setProperty("--y", `${Math.sin(angle) * distance}px`);
    particle.style.setProperty("--delay", `${index * 9}ms`);
    fragment.appendChild(particle);
  }

  document.body.appendChild(fragment);
  window.setTimeout(() => {
    document.querySelectorAll(".gift-burst-particle").forEach((particle) => {
      particle.remove();
    });
  }, 980);
}

function handleNoClick() {
  noClicks += 1;

  const yesScale = Math.min(1 + noClicks * 0.2, 2.05);
  const noScale = Math.max(1 - noClicks * 0.14, 0.18);
  const noRotate = noClicks % 2 === 0 ? -5 : 5;
  const noShift = noClicks % 2 === 0 ? -8 : 8;

  yesButton.style.transform = `scale(${yesScale})`;
  yesButton.style.minHeight = `${58 + noClicks * 8}px`;
  yesButton.style.fontSize = `${1.08 + noClicks * 0.12}rem`;

  noButton.style.transform = `translateX(${noShift}px) scale(${noScale}) rotate(${noRotate}deg)`;
  noButton.style.opacity = `${Math.max(1 - noClicks * 0.12, 0.12)}`;

  teaseLine.textContent = teasingLines[Math.min(noClicks - 1, teasingLines.length - 1)];
  teaseLine.classList.remove("is-changing");
  void teaseLine.offsetWidth;
  teaseLine.classList.add("is-changing");

  if (noClicks >= teasingLines.length) {
    noButton.classList.add("is-gone");
    noButton.setAttribute("aria-hidden", "true");
    noButton.tabIndex = -1;
  }
}

function handleYesClick(event) {
  celebrateClick(event.clientX, event.clientY);
  showScreen("knew");

  window.clearTimeout(knewTimer);
  knewTimer = window.setTimeout(() => {
    showScreen("gifts");
  }, 1850);
}

function showGift(giftName) {
  const selectedButton = document.querySelector(`[data-gift="${giftName}"]`);
  const selectedPanel = document.querySelector(`[data-panel="${giftName}"]`);

  giftButtons.forEach((button) => {
    const isSelected = button.dataset.gift === giftName;
    button.classList.toggle("is-selected", isSelected);
    button.setAttribute("aria-expanded", String(isSelected));
  });

  giftPanels.forEach((panel) => {
    const isCurrent = panel.dataset.panel === giftName;
    panel.hidden = !isCurrent;
    panel.classList.toggle("is-open", isCurrent);
  });

  if (!selectedButton || !selectedPanel) {
    return;
  }

  selectedButton.classList.remove("is-opening");
  void selectedButton.offsetWidth;
  selectedButton.classList.add("is-opening");
  selectedPanel.classList.remove("is-open");
  void selectedPanel.offsetWidth;
  selectedPanel.classList.add("is-open");
  createGiftBurst(selectedButton);

  window.setTimeout(() => {
    selectedButton.classList.remove("is-opening");
    selectedPanel.scrollIntoView({ behavior: "smooth", block: "start" });
  }, 260);
}

function openPhoto(src, alt) {
  lightboxImage.src = src;
  lightboxImage.alt = alt;
  lightbox.hidden = false;
  document.body.style.overflow = "hidden";
  lightboxClose.focus();
}

function closePhoto() {
  lightbox.hidden = true;
  lightboxImage.src = "";
  document.body.style.overflow = "";
}

yesButton.addEventListener("click", handleYesClick);
noButton.addEventListener("click", handleNoClick);

giftButtons.forEach((button) => {
  button.addEventListener("click", () => showGift(button.dataset.gift));
});

photoGallery.addEventListener("click", (event) => {
  const tile = event.target.closest(".photo-tile");

  if (!tile) {
    return;
  }

  const image = tile.querySelector("img");
  openPhoto(tile.dataset.photo, image.alt);
});

lightboxClose.addEventListener("click", closePhoto);

lightbox.addEventListener("click", (event) => {
  if (event.target === lightbox) {
    closePhoto();
  }
});

window.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !lightbox.hidden) {
    closePhoto();
  }
});
