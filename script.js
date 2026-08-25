(() => {
  "use strict";

  const body = document.body;
  const loader = document.querySelector(".loader");
  const header = document.querySelector(".site-header");
  const navToggle = document.querySelector(".nav-toggle");
  const navLinks = [...document.querySelectorAll(".nav a")];
  const progress = document.querySelector(".scroll-progress span");
  const karakStage = document.getElementById("karakStage");
  const hero = document.querySelector(".hero");
  const parallaxBg = document.querySelector("[data-parallax-bg]");

  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  body.classList.add("loading");

  /* =====================================================
     LOADER
  ===================================================== */

  function finishLoading() {
    loader?.classList.add("is-hidden");

    body.classList.remove("loading");
    body.classList.add("is-ready");

    window.setTimeout(() => {
      loader?.remove();
    }, 1100);
  }

  window.addEventListener("load", () => {
    window.setTimeout(finishLoading, 900);
  });

  // Fallback if an external image/font takes too long
  window.setTimeout(() => {
    if (body.classList.contains("loading")) {
      finishLoading();
    }
  }, 3200);

  /* =====================================================
     MOBILE NAVIGATION
  ===================================================== */

  function closeNav() {
    body.classList.remove("nav-open");

    navToggle?.setAttribute(
      "aria-expanded",
      "false"
    );
  }

  navToggle?.addEventListener("click", () => {
    const isOpen =
      body.classList.toggle("nav-open");

    navToggle.setAttribute(
      "aria-expanded",
      String(isOpen)
    );
  });

  navLinks.forEach((link) => {
    link.addEventListener("click", closeNav);
  });

  window.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeNav();
    }
  });

  /* =====================================================
     HEADER + SCROLL PROGRESS
  ===================================================== */

  let latestScroll = window.scrollY;
  let ticking = false;

  function updateScrollEffects() {
    const y = latestScroll;

    const documentHeight =
      document.documentElement.scrollHeight;

    const maxScroll = Math.max(
      1,
      documentHeight - window.innerHeight
    );

    const ratio = Math.min(
      1,
      Math.max(0, y / maxScroll)
    );

    /* Sticky header */

    if (header) {
      header.classList.toggle(
        "is-sticky",
        y > 110
      );
    }

    /* Progress bar */

    if (progress) {
      progress.style.transform =
        `scaleX(${ratio})`;
    }

    /* Image parallax */

    if (
      !prefersReducedMotion &&
      parallaxBg
    ) {
      const parent =
        parallaxBg.parentElement;

      if (parent) {
        const rect =
          parent.getBoundingClientRect();

        if (
          rect.bottom > 0 &&
          rect.top < window.innerHeight
        ) {
          const viewportCenter =
            window.innerHeight / 2;

          const sectionCenter =
            rect.top + rect.height / 2;

          const offset =
            (
              viewportCenter -
              sectionCenter
            ) * 0.085;

          parallaxBg.style.transform =
            `scale(1.08) translate3d(
              0,
              ${offset}px,
              0
            )`;
        }
      }
    }

    /* Elements with data-depth */

    if (!prefersReducedMotion) {
      document
        .querySelectorAll("[data-depth]")
        .forEach((element) => {
          const depth =
            Number(
              element.dataset.depth || 0
            );

          element.style.transform =
            `translate3d(
              0,
              ${y * depth}px,
              0
            )`;
        });
    }

    ticking = false;
  }

  window.addEventListener(
    "scroll",
    () => {
      latestScroll = window.scrollY;

      if (!ticking) {
        requestAnimationFrame(
          updateScrollEffects
        );

        ticking = true;
      }
    },
    {
      passive: true
    }
  );

  updateScrollEffects();

  /* =====================================================
     SCROLL REVEAL
  ===================================================== */

  const revealItems =
    document.querySelectorAll(
      ".reveal, .reveal-media"
    );

  if (
    "IntersectionObserver" in window &&
    !prefersReducedMotion
  ) {
    const revealObserver =
      new IntersectionObserver(
        (entries, observer) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) {
              return;
            }

            const element =
              entry.target;

            const parent =
              element.parentElement;

            let delay = 0;

            if (parent) {
              const siblings =
                [
                  ...parent.children
                ].filter((child) =>
                  child.classList.contains(
                    "reveal"
                  )
                );

              const index =
                siblings.indexOf(
                  element
                );

              if (index >= 0) {
                delay =
                  Math.min(
                    index * 70,
                    280
                  );
              }
            }

            element.style.transitionDelay =
              `${delay}ms`;

            element.classList.add(
              "is-visible"
            );

            observer.unobserve(
              element
            );
          });
        },
        {
          threshold: 0.12,
          rootMargin:
            "0px 0px -6% 0px"
        }
      );

    revealItems.forEach((element) => {
      revealObserver.observe(element);
    });
  } else {
    revealItems.forEach((element) => {
      element.classList.add(
        "is-visible"
      );
    });
  }

  /* =====================================================
     HERO KARAK 3D MOVEMENT
  ===================================================== */

  if (
    hero &&
    karakStage &&
    !prefersReducedMotion
  ) {
    hero.addEventListener(
      "pointermove",
      (event) => {
        if (
          event.pointerType === "touch"
        ) {
          return;
        }

        const rect =
          hero.getBoundingClientRect();

        const x =
          (
            event.clientX -
            rect.left
          ) /
            rect.width -
          0.5;

        const y =
          (
            event.clientY -
            rect.top
          ) /
            rect.height -
          0.5;

        const rotateY =
          x * 10;

        const rotateX =
          y * -7;

        const moveX =
          x * 10;

        const moveY =
          y * 8;

        karakStage.style.transform = `
          translate3d(
            ${moveX}px,
            ${moveY}px,
            0
          )
          rotateX(${rotateX}deg)
          rotateY(${rotateY}deg)
        `;
      }
    );

    hero.addEventListener(
      "pointerleave",
      () => {
        karakStage.style.transform =
          `
          translate3d(0, 0, 0)
          rotateX(0deg)
          rotateY(0deg)
          `;
      }
    );
  }

  /* =====================================================
     HERO ARCH LIGHT
  ===================================================== */

  const arch =
    document.querySelector(
      ".hero__arch"
    );

  if (
    hero &&
    arch &&
    !prefersReducedMotion
  ) {
    hero.addEventListener(
      "pointermove",
      (event) => {
        if (
          event.pointerType === "touch"
        ) {
          return;
        }

        const rect =
          hero.getBoundingClientRect();

        const x =
          (
            (
              event.clientX -
              rect.left
            ) /
            rect.width
          ) * 100;

        const y =
          (
            (
              event.clientY -
              rect.top
            ) /
            rect.height
          ) * 100;

        arch.style.background = `
          radial-gradient(
            circle at ${x}% ${y}%,
            rgba(228,207,170,.18),
            transparent 28%
          ),

          linear-gradient(
            180deg,
            rgba(228,207,170,.11),
            rgba(228,207,170,.035)
          ),

          rgba(0,0,0,.05)
        `;
      }
    );
  }

  /* =====================================================
     SUBTLE CARD TILT
  ===================================================== */

  const tiltCards =
    document.querySelectorAll(
      ".tilt-card"
    );

  if (!prefersReducedMotion) {
    tiltCards.forEach((card) => {
      card.addEventListener(
        "pointermove",
        (event) => {
          if (
            event.pointerType ===
            "touch"
          ) {
            return;
          }

          const rect =
            card.getBoundingClientRect();

          const x =
            (
              event.clientX -
              rect.left
            ) /
              rect.width -
            0.5;

          const y =
            (
              event.clientY -
              rect.top
            ) /
              rect.height -
            0.5;

          const isMenu =
            card.classList.contains(
              "menu-card"
            );

          const strengthX =
            isMenu ? -1.8 : -3;

          const strengthY =
            isMenu ? 2.3 : 4;

          card.style.transform = `
            perspective(900px)
            rotateX(
              ${y * strengthX}deg
            )
            rotateY(
              ${x * strengthY}deg
            )
          `;
        }
      );

      card.addEventListener(
        "pointerleave",
        () => {
          card.style.transform = "";
        }
      );
    });
  }

  /* =====================================================
     MAGNETIC BUTTONS
  ===================================================== */

  const magneticItems =
    document.querySelectorAll(
      ".magnetic"
    );

  if (!prefersReducedMotion) {
    magneticItems.forEach((item) => {
      item.addEventListener(
        "pointermove",
        (event) => {
          if (
            event.pointerType ===
            "touch"
          ) {
            return;
          }

          const rect =
            item.getBoundingClientRect();

          const centerX =
            rect.left +
            rect.width / 2;

          const centerY =
            rect.top +
            rect.height / 2;

          const distanceX =
            event.clientX -
            centerX;

          const distanceY =
            event.clientY -
            centerY;

          item.style.transform = `
            translate3d(
              ${distanceX * 0.1}px,
              ${distanceY * 0.1}px,
              0
            )
          `;
        }
      );

      item.addEventListener(
        "pointerleave",
        () => {
          item.style.transform = "";
        }
      );
    });
  }

  /* =====================================================
     SMOOTH INTERNAL LINKS
  ===================================================== */

  document
    .querySelectorAll(
      'a[href^="#"]'
    )
    .forEach((anchor) => {
      anchor.addEventListener(
        "click",
        (event) => {
          const targetId =
            anchor.getAttribute(
              "href"
            );

          if (
            !targetId ||
            targetId === "#"
          ) {
            return;
          }

          const target =
            document.querySelector(
              targetId
            );

          if (!target) {
            return;
          }

          event.preventDefault();

          const headerHeight =
            header
              ? header.offsetHeight
              : 0;

          const targetPosition =
            target
              .getBoundingClientRect()
              .top +
            window.scrollY -
            headerHeight -
            10;

          window.scrollTo({
            top: targetPosition,

            behavior:
              prefersReducedMotion
                ? "auto"
                : "smooth"
          });
        }
      );
    });

  /* =====================================================
     DEBUG CONFIRMATION
  ===================================================== */

  console.log(
    "GULF MCR JavaScript loaded successfully."
  );
})();

const karakStage = document.getElementById("karakStage");