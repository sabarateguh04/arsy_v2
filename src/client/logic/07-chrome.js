    let sidebarOpen = false;

    function renderSidebar() {
      const aside = document.getElementById("sidebar");
      const backdrop = document.getElementById("sidebarBackdrop");
      const canSidebar = typeof canUseSidebar === "function"
        ? canUseSidebar()
        : (typeof isAdminUser === "function" ? isAdminUser() : !!(session && session.role === "Admin"));
      if (!canSidebar) {
        sidebarOpen = false;
        if (aside) aside.style.display = "none";
        if (backdrop) backdrop.classList.add("hidden");
        const toggle = document.getElementById("toggleSidebar");
        if (toggle) toggle.setAttribute("aria-expanded", "false");
        return;
      }
      if (aside) aside.style.display = "";
      const desktop = window.innerWidth >= 768;
      aside.classList.toggle("-translate-x-full", !desktop && !sidebarOpen);
      aside.classList.toggle("md:-ml-80", desktop && !sidebarOpen);
      aside.classList.toggle("md:ml-0", !desktop || sidebarOpen);
      backdrop.classList.toggle("hidden", desktop || !sidebarOpen);
      const toggle = document.getElementById("toggleSidebar");
      if (toggle) toggle.setAttribute("aria-expanded", sidebarOpen ? "true" : "false");
      clearTimeout(renderSidebar.timer);
      renderSidebar.timer = setTimeout(() => {
        if (map) {
          if (typeof map.resize === "function") map.resize();
          else if (window.google && google.maps) google.maps.event.trigger(map, "resize");
        }
      }, 220);
    }

    function openSidebar() {
      const canSidebar = typeof canUseSidebar === "function" ? canUseSidebar() : (typeof isAdminUser === "function" && isAdminUser());
      if (!canSidebar) return;
      sidebarOpen = true;
      renderSidebar();
    }

    function closeSidebar() {
      sidebarOpen = false;
      renderSidebar();
    }

    function toggleSidebar() {
      const canSidebar = typeof canUseSidebar === "function" ? canUseSidebar() : (typeof isAdminUser === "function" && isAdminUser());
      if (!canSidebar) return;
      sidebarOpen = !sidebarOpen;
      renderSidebar();
    }

    function tickClock() {
      const clock = document.getElementById("opsClock");
      const date = document.getElementById("opsDate");
      if (!clock) return;
      const now = new Date();
      const pad = (value) => String(value).padStart(2, "0");
      clock.textContent = `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
      if (date) {
        const locale = (typeof window.arsyIsEn === "function" && window.arsyIsEn()) ? "en-GB" : "id-ID";
        date.textContent = now.toLocaleDateString(locale, { day: "2-digit", month: "short" }).replace(".", "");
      }
    }

    Chart.defaults.font.family = "Poppins";
    Chart.defaults.color = "#64748b";
    Chart.defaults.plugins.tooltip.backgroundColor = "#0f172a";
    Chart.defaults.plugins.tooltip.padding = 10;
    Chart.defaults.plugins.tooltip.cornerRadius = 10;

    document.getElementById("publicMenuBtn").addEventListener("click", () => {
      document.getElementById("publicMobileMenu").classList.toggle("hidden-section");
    });

    const publicSections = ["profile", "berita", "program", "contact"].map((id) => document.getElementById(id));
    function markPublicNav() {
      if (document.getElementById("publicPortal").classList.contains("hidden-section")) return;
      const line = window.scrollY + 140;
      let current = "";
      publicSections.forEach((section) => {
        if (section.offsetTop <= line) current = section.id;
      });
      document.querySelectorAll("[data-nav]").forEach((link) => {
        link.classList.toggle("is-active", link.dataset.nav === current);
      });
    }
    window.addEventListener("scroll", markPublicNav, { passive: true });
    markPublicNav();
    document.querySelectorAll("[data-close-public-menu]").forEach((link) => {
      link.addEventListener("click", () => {
        document.getElementById("publicMobileMenu").classList.add("hidden-section");
      });
    });

    document.getElementById("togglePassword").addEventListener("click", () => {
      const input = document.getElementById("passwordInput");
      const icon = document.querySelector("#togglePassword i");
      const reveal = input.type === "password";
      input.type = reveal ? "text" : "password";
      icon.className = reveal ? "fa-solid fa-eye-slash" : "fa-solid fa-eye";
    });

    document.getElementById("contactForm").addEventListener("submit", (event) => {
      event.preventDefault();
      document.getElementById("contactSuccess").classList.remove("hidden-section");
      event.currentTarget.reset();
    });

    document.querySelectorAll("[data-close-news]").forEach((el) => {
      el.addEventListener("click", () => document.getElementById("newsModal").classList.add("hidden-section"));
    });
