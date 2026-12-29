(() => {
  "use strict";

  const ACCOUNTS = [
    {
      id: "juniper",
      name: "Juniper Home Retail Group",
      tier: "ENTERPRISE WHOLESALE",
      location: "Portland, OR · Customer since 2023",
      arr: 48000,
      plan: "Annual · Net 30",
      score: 94,
      status: "Thriving",
      renewalDays: 142,
      renewalDate: "Renews Nov 18",
      stakeholder: "Maya Chen",
      role: "VP Merchandising",
      lastContact: "2 days ago",
      timeline: [
        { date: "2 days ago", type: "QBR CALL", text: "Reviewed Q2 sell-through metrics; Maya requested 4 additional warehouse seats." },
        { date: "3 weeks ago", type: "ENABLEMENT", text: "Completed automated low-stock webhook rollout across 3 regional shops." }
      ]
    },
    {
      id: "morrow",
      name: "Morrow Industrial Supply",
      tier: "STRATEGIC TRADE",
      location: "Columbus, OH · Customer since 2022",
      arr: 64000,
      plan: "Multi-Year · Net 45",
      score: 58,
      status: "Renewal Due",
      renewalDays: 19,
      renewalDate: "Renews Jul 18",
      stakeholder: "Noah Williams",
      role: "Procurement Director",
      lastContact: "14 days ago",
      timeline: [
        { date: "14 days ago", type: "RENEWAL PREP", text: "Shared draft 24-month volume pricing tier with procurement committee." },
        { date: "1 month ago", type: "SUPPORT", text: "Resolved EDI invoice export mapping question within 2 hours." }
      ]
    },
    {
      id: "fieldfold",
      name: "Field & Fold Studio",
      tier: "GROWTH RETAIL",
      location: "Austin, TX · Customer since 2024",
      arr: 26500,
      plan: "Annual · Auto-Pay",
      score: 69,
      status: "Watch",
      renewalDays: 44,
      renewalDate: "Renews Aug 12",
      stakeholder: "Eli Brooks",
      role: "Head of Operations",
      lastContact: "9 days ago",
      timeline: [
        { date: "9 days ago", type: "CHECK-IN", text: "New store manager onboarding delayed by two weeks; offered live walkthrough." },
        { date: "1 month ago", type: "BILLING", text: "Consolidated three storefront locations under a single quarterly invoice." }
      ]
    },
    {
      id: "harborcraft",
      name: "Harbor Craft Collective",
      tier: "ENTERPRISE MARKETPLACE",
      location: "Boston, MA · Customer since 2023",
      arr: 54000,
      plan: "Annual · Net 30",
      score: 91,
      status: "Thriving",
      renewalDays: 188,
      renewalDate: "Renews Jan 03",
      stakeholder: "Clara Jensen",
      role: "Director of Partner Ops",
      lastContact: "4 days ago",
      timeline: [
        { date: "4 days ago", type: "ADVOCACY", text: "Agreed to participate in upcoming B2B customer retention case study." },
        { date: "3 weeks ago", type: "EXPANSION", text: "Upgraded to Priority SLA tier ahead of peak holiday season." }
      ]
    },
    {
      id: "northworkshop",
      name: "North Workshop Co.",
      tier: "MID-MARKET B2B",
      location: "Minneapolis, MN · Customer since 2024",
      arr: 39000,
      plan: "Annual · Net 30",
      score: 88,
      status: "Thriving",
      renewalDays: 112,
      renewalDate: "Renews Oct 19",
      stakeholder: "David Okafor",
      role: "Supply Chain Manager",
      lastContact: "5 days ago",
      timeline: [
        { date: "5 days ago", type: "PRODUCT REVIEW", text: "Adopted weekly executive digest reports; 100% weekly active stakeholders." },
        { date: "1 month ago", type: "QBR CALL", text: "Zero open support escalations over the past two quarters." }
      ]
    },
    {
      id: "veromodern",
      name: "Vero Modern Goods",
      tier: "MID-MARKET B2B",
      location: "Denver, CO · Customer since 2023",
      arr: 48000,
      plan: "Annual · Net 30",
      score: 71,
      status: "Watch",
      renewalDays: 61,
      renewalDate: "Renews Aug 29",
      stakeholder: "Sonia Alvarez",
      role: "VP Finance",
      lastContact: "11 days ago",
      timeline: [
        { date: "11 days ago", type: "RISK FLAG", text: "Weekly login frequency dipped 18% after ERP migration; scheduled sync." },
        { date: "5 weeks ago", type: "INTEGRATION", text: "Connected new ERP webhook endpoint with assistance from solutions team." }
      ]
    }
  ];

  const state = {
    health: "All",
    query: "",
    selectedId: "juniper"
  };

  const toastEl = document.getElementById("crm-toast");
  let toastTimer = null;
  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("is-visible"), 2800);
  }

  // Mobile nav
  const menuBtn = document.querySelector(".crm-menu-btn");
  const navEl = document.getElementById("crm-nav");
  if (menuBtn && navEl) {
    menuBtn.addEventListener("click", () => {
      const open = navEl.classList.toggle("is-open");
      menuBtn.setAttribute("aria-expanded", String(open));
    });
  }

  const listEl = document.getElementById("account-list");
  if (!listEl) return;

  const searchInput = document.getElementById("acct-search");
  const healthPills = document.querySelectorAll(".hpill");
  const tplChips = document.querySelectorAll(".tpl-chip");
  const noteForm = document.getElementById("note-form");
  const noteInput = document.getElementById("note-input");

  function statusClass(status) {
    if (status === "Thriving") return "thriving";
    if (status === "Watch") return "watch";
    return "renewal";
  }

  function updateHeroRing() {
    const avg = Math.round(ACCOUNTS.reduce((sum, a) => sum + a.score, 0) / ACCOUNTS.length);
    const totalArr = ACCOUNTS.reduce((sum, a) => sum + a.arr, 0);
    const thriving = ACCOUNTS.filter((a) => a.status === "Thriving").length;
    const watch = ACCOUNTS.filter((a) => a.status === "Watch").length;
    const renewal = ACCOUNTS.filter((a) => a.status === "Renewal Due").length;

    const set = (id, text) => {
      const el = document.getElementById(id);
      if (el) el.textContent = text;
    };
    set("hero-avg-score", String(avg));
    set("hero-total-arr", "$" + totalArr.toLocaleString("en-US"));
    set("hero-cnt-thriving", String(thriving));
    set("hero-cnt-watch", String(watch));
    set("hero-cnt-renewal", String(renewal));

    const arc = document.getElementById("hero-ring-arc");
    if (arc) {
      const circumference = 352;
      arc.setAttribute("stroke-dashoffset", String(Math.round(circumference * (1 - avg / 100))));
    }
  }

  function renderDetail(acct) {
    if (!acct) return;
    const set = (id, text) => {
      const el = document.getElementById(id);
      if (el) el.textContent = text;
    };

    set("det-tier", acct.tier);
    set("det-name", acct.name);
    set("det-location", acct.location);
    set("det-arr", "$" + acct.arr.toLocaleString("en-US"));
    set("det-plan", acct.plan);
    set("det-score", String(acct.score));
    set("det-last-contact", acct.lastContact);
    set("det-renewal", acct.renewalDays + " days");
    set("det-renewal-date", acct.renewalDate);
    set("det-contact", acct.stakeholder);
    set("det-contact-role", acct.role);

    const badge = document.getElementById("det-badge");
    if (badge) {
      badge.textContent = acct.status;
      badge.className = "health-badge health-badge--" + statusClass(acct.status);
    }

    const gauge = document.getElementById("det-gauge-arc");
    if (gauge) {
      const c = 163;
      gauge.setAttribute("stroke-dashoffset", String(Math.round(c * (1 - acct.score / 100))));
    }

    const tlEl = document.getElementById("det-timeline");
    if (tlEl) {
      tlEl.innerHTML = acct.timeline
        .map((entry) => {
          return (
            '<li class="activity-item">' +
            '<div class="activity-item__head"><span>' +
            entry.type +
            "</span><span>" +
            entry.date +
            "</span></div>" +
            "<p>" +
            entry.text +
            "</p>" +
            "</li>"
          );
        })
        .join("");
    }
  }

  function renderMasterList() {
    const needle = state.query.toLowerCase();
    const filtered = ACCOUNTS.filter((acct) => {
      if (state.health !== "All" && acct.status !== state.health) return false;
      if (!needle) return true;
      return (acct.name + " " + acct.stakeholder + " " + acct.tier + " " + acct.location).toLowerCase().includes(needle);
    });

    if (filtered.length === 0) {
      listEl.innerHTML =
        '<div style="padding:1.5rem;text-align:center;color:#586a62;font-size:0.9rem;">No accounts match those filters.</div>';
      return;
    }

    if (!filtered.some((a) => a.id === state.selectedId)) {
      state.selectedId = filtered[0].id;
    }

    listEl.innerHTML = filtered
      .map((acct) => {
        const selectedCls = acct.id === state.selectedId ? " is-selected" : "";
        return (
          '<button type="button" class="acct-row' +
          selectedCls +
          '" role="option" aria-selected="' +
          (acct.id === state.selectedId ? "true" : "false") +
          '" data-id="' +
          acct.id +
          '">' +
          '<div class="acct-row__top">' +
          '<span class="acct-row__name">' +
          acct.name +
          "</span>" +
          '<span class="health-badge health-badge--' +
          statusClass(acct.status) +
          '">' +
          acct.status +
          "</span>" +
          "</div>" +
          '<div class="acct-row__sub">' +
          acct.stakeholder +
          " · " +
          acct.role +
          "</div>" +
          '<div class="acct-row__foot"><strong>$' +
          (acct.arr / 1000).toFixed(1).replace(/\.0$/, "") +
          "k ARR</strong><span>Health " +
          acct.score +
          " · " +
          acct.lastContact +
          "</span></div>" +
          "</button>"
        );
      })
      .join("");

    const active = ACCOUNTS.find((a) => a.id === state.selectedId) || filtered[0];
    renderDetail(active);
    updateHeroRing();
  }

  listEl.addEventListener("click", (event) => {
    const row = event.target.closest(".acct-row");
    if (!row) return;
    state.selectedId = row.dataset.id;
    renderMasterList();
  });

  if (searchInput) {
    searchInput.addEventListener("input", () => {
      state.query = searchInput.value.trim();
      renderMasterList();
    });
  }

  healthPills.forEach((pill) => {
    pill.addEventListener("click", () => {
      state.health = pill.dataset.health || "All";
      healthPills.forEach((el) => el.classList.toggle("is-active", el === pill));
      renderMasterList();
    });
  });

  tplChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      if (noteInput) {
        noteInput.value = chip.dataset.tpl || "";
        noteInput.focus();
      }
    });
  });

  if (noteForm && noteInput) {
    noteForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const text = noteInput.value.trim();
      if (!text) return;
      const acct = ACCOUNTS.find((a) => a.id === state.selectedId);
      if (!acct) return;
      acct.timeline.unshift({
        date: "Just now",
        type: "FOLLOW-UP NOTE",
        text: text
      });
      acct.lastContact = "Just now";
      acct.score = Math.min(99, acct.score + 2);
      if (acct.score >= 80 && acct.status === "Watch") {
        acct.status = "Thriving";
      }
      noteInput.value = "";
      renderMasterList();
      showToast("Logged touchpoint for " + acct.name + " (health updated to " + acct.score + ").");
    });
  }

  renderMasterList();
})();
