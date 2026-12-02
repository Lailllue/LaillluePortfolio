/* Shared script of the portfolio: footer year, lightbox (with galleries), stage switcher, before/after slider. */
(function () {
    var year = document.getElementById("year");
    if (year) year.textContent = new Date().getFullYear();

    /* ---------------------------------------------------------------- lightbox
       Any image in .case-hero-media, .process-media, .media-card, .gallery-grid, .stages-view or .project-hero opens it.
       Images inside the same [data-gallery] element form a gallery (arrows, keys); data-full gives a larger file. */
    var lightbox = document.getElementById("lightbox");
    if (lightbox) {
        var lbImg = lightbox.querySelector("img");
        var caption = lightbox.querySelector(".lightbox-caption");
        var list = [], index = 0;

        function show(i) {
            index = (i + list.length) % list.length;
            var img = list[index];
            lbImg.src = img.getAttribute("data-full") || img.currentSrc || img.src;
            lbImg.alt = img.alt || "Preview";
            if (caption) caption.textContent = img.getAttribute("data-caption") || img.alt || "";
        }
        function open(img) {
            var group = img.closest("[data-gallery]");
            list = group ? Array.prototype.slice.call(group.querySelectorAll("img")) : [img];
            lightbox.classList.toggle("single", list.length < 2);
            show(list.indexOf(img));
            lightbox.classList.add("is-open");
            document.body.style.overflow = "hidden";
        }
        function close() {
            lightbox.classList.remove("is-open");
            lbImg.src = "";
            document.body.style.overflow = "";
        }
        var selector = ".case-hero-media img, .process-media img, .media-card > img, .gallery-grid img, .stages-view img, .project-hero > img";
        document.querySelectorAll(selector).forEach(function (img) {
            img.addEventListener("click", function () { open(img); });
        });
        lightbox.querySelector(".lightbox-close").addEventListener("click", close);
        lightbox.querySelectorAll(".lightbox-nav").forEach(function (b) {
            b.addEventListener("click", function (e) {
                e.stopPropagation();
                show(index + (b.classList.contains("next") ? 1 : -1));
            });
        });
        lightbox.addEventListener("click", function (e) { if (e.target === lightbox) close(); });
        document.addEventListener("keydown", function (e) {
            if (!lightbox.classList.contains("is-open")) return;
            if (e.key === "Escape") close();
            else if (e.key === "ArrowRight" && list.length > 1) show(index + 1);
            else if (e.key === "ArrowLeft" && list.length > 1) show(index - 1);
        });
    }

    /* ---------------------------------------------------------------- stage switcher
       <div class="stages" data-stages data-interval="4000">: .stages-view img (one per stage) + .stages-tab buttons.
       It steps by itself while on screen, until the visitor picks a stage. */
    document.querySelectorAll("[data-stages]").forEach(function (box) {
        var imgs = box.querySelectorAll(".stages-view img");
        var tabs = box.querySelectorAll(".stages-tab");
        var interval = parseInt(box.getAttribute("data-interval") || "4000", 10);
        var current = 0, timer = null, visible = false, stopped = false;
        box.style.setProperty("--stage-time", interval + "ms");

        function go(i) {
            current = (i + imgs.length) % imgs.length;
            imgs.forEach(function (im, k) { im.classList.toggle("is-active", k === current); });
            tabs.forEach(function (t, k) {
                t.classList.toggle("is-active", k === current);
                t.setAttribute("aria-selected", k === current ? "true" : "false");
            });
        }
        function tick() { go(current + 1); }
        function run() {
            clearInterval(timer);
            if (visible && !stopped) { box.classList.remove("is-paused"); timer = setInterval(tick, interval); }
            else box.classList.add("is-paused");
        }
        tabs.forEach(function (t, k) {
            t.addEventListener("click", function () { stopped = true; go(k); run(); });
        });
        if ("IntersectionObserver" in window) {
            new IntersectionObserver(function (entries) {
                visible = entries[0].isIntersecting; run();
            }, { threshold: 0.35 }).observe(box);
        } else { visible = true; run(); }
        go(0);
    });

    /* ---------------------------------------------------------------- before / after */
    document.querySelectorAll(".compare").forEach(function (box) {
        var range = box.querySelector(".compare-range");
        if (!range) return;
        function set() { box.style.setProperty("--pos", range.value + "%"); }
        range.addEventListener("input", set);
        set();
    });
})();
