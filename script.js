// ۱. راه‌اندازی اسکرول نرم (Lenis)
const lenis = new Lenis({
    duration: 1.2,
    smoothWheel: true
});

function raf(time) {
    lenis.raf(time);
    requestAnimationFrame(raf);
}
requestAnimationFrame(raf);

// اتصال Lenis به ScrollTrigger
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add((time) => {
    lenis.raf(time * 1000);
});
gsap.ticker.lagSmoothing(0);

// ۲. ثبت پلاگین ScrollTrigger
gsap.registerPlugin(ScrollTrigger);

// ۳. ساخت تایم‌لاین سینمایی
const tl = gsap.timeline({
    scrollTrigger: {
        trigger: ".cinematic-intro",
        start: "top top",
        end: "bottom bottom",
        scrub: 1.5, // عدد بالاتر = نرمی و اینرسی بیشتر
    }
});

// زوم آرام تصویر پس‌زمینه در کل طول اسکرول
tl.to(".bg-media img", {
    scale: 1.35,
    ease: "none",
    duration: 10
}, 0);

// صحنه ۱: ورود و خروج متن اول
tl.to(".step-1", { opacity: 1, y: 0, duration: 1.5 })
  .to(".step-1", { opacity: 0, y: -40, duration: 1.5 }, "+=1");

// صحنه ۲: ورود و خروج متن دوم
tl.to(".step-2", { opacity: 1, y: 0, duration: 1.5 })
  .to(".step-2", { opacity: 0, y: -40, duration: 1.5 }, "+=1");

// صحنه ۳: ورود متن پایانی و ماندن در صفحه
tl.to(".step-3", { opacity: 1, y: 0, duration: 1.5 });
