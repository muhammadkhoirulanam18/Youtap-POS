import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const initAnimation = () => {
  const mm = gsap.matchMedia();

  mm.add("(min-width: 769px)", () => {
    const section = document.querySelector("#All-Youtap");
    const track = document.querySelector(".device-list");
    const mainPhone = document.querySelector(".main-phone");
    const sidePhones = gsap.utils.toArray(".phone:not(.main-phone)");
    const tablet = document.querySelector(".tablet");

    if (!section || !track || !mainPhone) return;

    // Initial State
    gsap.set(mainPhone, { scale: 0.7, y: 80 });
    gsap.set(sidePhones, { scale: 0.85, y: 80, opacity: 0.5 });
    gsap.set(tablet, { scale: 0.85, y: 80, opacity: 0.5 });

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: section,
        start: "top top",
        end: () => `+=${track.scrollWidth * 1.5}`, // Make it longer for all phases
        scrub: 1,
        pin: true,
        anticipatePin: 1,
        invalidateOnRefresh: true,
      },
    });

    // Phase 1: Center main phone horizontally, scale to 1, y to 0
    const paddingLeft = parseFloat(window.getComputedStyle(track).paddingLeft) || 0;
    const centerOffset = (window.innerWidth / 2) - (mainPhone.offsetWidth / 2) - paddingLeft;

    tl.to(track, {
      x: centerOffset,
      duration: 1,
      ease: "power2.inOut"
    }, 0)
      .to(mainPhone, {
        scale: 1,
        y: 0,
        duration: 1,
        ease: "power2.out"
      }, 0);

    // Phase 2: Side phones appear one by one
    sidePhones.forEach((phone, index) => {
      const phoneTl = gsap.timeline();
      phoneTl.to(phone, {
        scale: 1,
        y: 0,
        opacity: 1,
        duration: 0.4,
        ease: "power1.out"
      }).to(phone, {
        scale: 0.92,
        duration: 0.3,
        ease: "power1.inOut"
      });
      tl.add(phoneTl, ">-0.2");
    });

    // Phase 3: Scroll track horizontally to reveal all phones and tablet
    tl.to(track, {
      x: () => -(track.scrollWidth - window.innerWidth + paddingLeft),
      duration: sidePhones.length * 0.8,
      ease: "none"
    }, "+=0.2")
      .to(tablet, {
        scale: 1,
        y: 0,
        opacity: 1,
        duration: 0.5,
        ease: "power2.out"
      }, "<"); // start at the same time as horizontal scroll but finishes faster

    // Cleanup function
    return () => {
      ScrollTrigger.getAll().forEach((t) => t.kill());
    };
  });
};

// Handle Astro page transitions and normal loads
document.addEventListener("astro:page-load", initAnimation);

if (document.readyState === "complete" || document.readyState === "interactive") {
  setTimeout(initAnimation, 100);
} else {
  window.addEventListener("load", initAnimation);
}