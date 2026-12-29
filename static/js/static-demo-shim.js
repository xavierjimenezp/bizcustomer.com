(() => {
  const SITE_DEMO = {"demo_label": "Account health CRM", "demo_preset_only": false, "demo_types": [{"id": "customers", "label": "Customers"}, {"id": "service", "label": "Service history"}, {"id": "follow-up", "label": "Follow-up"}], "demo_items": [{"name": "Juniper Home Retail Group", "provider": "Maya Chen · VP Merchandising", "detail": "Health 94/100 · $48,000 ARR · Renewal in 142 days", "price": "$48k ARR", "meta": "Thriving · Contacted 2d ago", "badge": "Thriving", "types": ["customers"]}, {"name": "Field & Fold Studio", "provider": "Eli Brooks · Operations Lead", "detail": "Health 68/100 · $26,500 ARR · Renewal in 44 days", "price": "$26.5k ARR", "meta": "Watch · Contacted 9d ago", "badge": "Watch", "types": ["customers"]}, {"name": "Morrow Industrial Supply", "provider": "Noah Williams · Procurement Director", "detail": "Health 58/100 · $64,000 ARR · Renewal in 19 days", "price": "$64k ARR", "meta": "Renewal Due · Contacted 14d ago", "badge": "Renewal Due", "types": ["customers"]}, {"name": "Juniper Home · Q2 QBR Summary", "provider": "Service Timeline · Maya Chen", "detail": "Expanded warehouse seats by 25% after seamless onboarding", "price": "Completed", "meta": "Logged 2 days ago", "badge": "QBR", "types": ["service"]}, {"name": "Field & Fold · Billing Cadence Inquiry", "provider": "Service Timeline · Eli Brooks", "detail": "Requested consolidated quarterly invoice for three retail locations", "price": "Resolved", "meta": "Logged 9 days ago", "badge": "Billing", "types": ["service"]}, {"name": "Morrow Industrial · Executive Sponsor Check-In", "provider": "Service Timeline · Noah Williams", "detail": "Drafting multi-year pricing proposal ahead of contract renewal", "price": "In Review", "meta": "Logged 14 days ago", "badge": "Renewal", "types": ["service"]}, {"name": "Send Multi-Year Proposal to Morrow Supply", "provider": "Next Touchpoint · Priority", "detail": "Share 10% two-year lock option before the 19-day renewal window closes", "price": "Due Today", "meta": "Renewal playbook", "badge": "High Priority", "types": ["follow-up"]}, {"name": "Schedule Adoption Workshop for Field & Fold", "provider": "Next Touchpoint · Enablement", "detail": "Walk new store managers through automated replenishment alerts", "price": "This Week", "meta": "Health recovery", "badge": "Watch List", "types": ["follow-up"]}, {"name": "Share Case Study Draft with Juniper Home", "provider": "Next Touchpoint · Advocacy", "detail": "Invite Maya Chen to review Q2 retention metrics quote", "price": "Next Week", "meta": "Advocacy", "badge": "Thriving", "types": ["follow-up"]}]};
  const origFetch = window.fetch ? window.fetch.bind(window) : null;
  if (!origFetch) return;

  function buildDemoPayload(urlString) {
    const parsed = new URL(urlString, window.location.origin);
    const validTypes = new Set(SITE_DEMO.demo_types.map((t) => t.id));
    const kind = (parsed.searchParams.get("type") || SITE_DEMO.demo_types[0].id).toLowerCase();
    if (!validTypes.has(kind)) {
      return { status: 400, body: { error: "Choose one of the available demo categories." } };
    }
    const rawQuery = SITE_DEMO.demo_preset_only
      ? ""
      : (parsed.searchParams.get("query") || "").trim().slice(0, 120);
    let items = SITE_DEMO.demo_items.filter((item) => item.types.includes(kind));
    if (rawQuery && !SITE_DEMO.demo_preset_only) {
      const needle = rawQuery.toLowerCase();
      items = [...items].sort((a, b) => {
        const aHit = Object.values(a).join(" ").toLowerCase().includes(needle) ? 0 : 1;
        const bHit = Object.values(b).join(" ").toLowerCase().includes(needle) ? 0 : 1;
        return aHit - bHit;
      });
      items = items.map((item) => ({ ...item, name: `${rawQuery} · ${item.name}` }));
    }
    return {
      status: 200,
      body: {
        demo: true,
        type: kind,
        query: rawQuery,
        label: SITE_DEMO.demo_label,
        results: items.slice(0, 3),
      },
    };
  }

  window.fetch = function staticDemoFetch(input, init) {
    const urlStr = typeof input === "string" ? input : (input && input.url) || "";
    if (/(^|\/)(api\/demo|api\/search)(\?|$)/.test(urlStr)) {
      const res = buildDemoPayload(urlStr);
      return Promise.resolve(
        new Response(JSON.stringify(res.body), {
          status: res.status,
          headers: { "Content-Type": "application/json" },
        })
      );
    }
    return origFetch(input, init);
  };
})();
