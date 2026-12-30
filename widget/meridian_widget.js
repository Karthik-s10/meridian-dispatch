// Meridian Dispatch — Verge-Style iPhone Home Screen Widget (Scriptable)
// Shows header, lead headline, summary, numbered TOP STORIES (01–05), and Spotlight pills.
// Paste into Scriptable → name "Meridian Dispatch" → set Widget "When Interacting" to "Open URL":
//   https://karthik-s10.github.io/meridian-dispatch/

const SITE_URL = "https://karthik-s10.github.io/meridian-dispatch";
const ISSUES_URL = `${SITE_URL}/data/issues.json`;

async function fetchLatestIssue() {
  try {
    const req = new Request(`${ISSUES_URL}?t=${Date.now()}`);
    req.timeoutInterval = 10;
    const issues = await req.loadJSON();
    if (Array.isArray(issues) && issues.length > 0) {
      return issues.sort((a, b) => (b.date || "").localeCompare(a.date || ""))[0];
    }
  } catch (e) {
    // Offline fallback preview
  }
  return {
    issueNumber: 22,
    displayDate: "Dec 30, 2026",
    title: "France €877.50/mo Proof, Spain vs Italy & UK GREAT 2027–28",
    summary: "Campus France enforces €877.50/mo proof; Spain vs Italy rules compared; UK GREAT India 2027–28 list live.",
    policy: [
      { region: "France", headline: "France Financial Proof Revised to €877.50/Month (€10,530/Year)" },
      { region: "Spain & Italy", headline: "Spain vs Italy: Work Hours, Funds & Post-Study Rules Compared" },
      { region: "UK", headline: "Final Day Tomorrow for UK 2-Year Graduate Visa Cutoff" }
    ],
    scholarships: [
      { region: "UK", name: "GREAT Scholarships 2027–28 (India)" },
      { region: "France", name: "France Excellence Eiffel Scholarship (2027)" }
    ],
    tips: [],
    fieldSpotlight: { title: "Microelectronics & Semiconductor Engineering" },
    nonDeskSpotlight: { title: "Alpine Mountain Rescuer (Bergrettung / SAR)" }
  };
}

function getTopStories(issue) {
  const list = [];
  for (const p of (issue.policy || [])) {
    if (p && p.headline) list.push({ tag: (p.region || "POLICY").toUpperCase(), color: "#3D00FF", text: p.headline });
  }
  for (const s of (issue.scholarships || [])) {
    if (s && s.name) list.push({ tag: "SCHOLARSHIP", color: "#FA4B2A", text: s.name });
  }
  for (const t of (issue.tips || [])) {
    if (t && t.title) list.push({ tag: "TIP", color: "#3CFFCF", text: t.title });
  }
  return list.slice(0, 5);
}

function buildWidget(issue) {
  const isLarge = config.widgetFamily === "large" || !config.runsInWidget;
  const w = new ListWidget();
  w.url = SITE_URL + "/";
  w.backgroundColor = new Color("#131313");
  w.setPadding(12, 14, 12, 14);

  // Header row
  const header = w.addStack();
  header.centerAlignContent();
  const brand = header.addText("MERIDIAN");
  brand.font = Font.blackSystemFont(13);
  brand.textColor = new Color("#FFFFFF");
  header.addSpacer(6);

  const badge = header.addStack();
  badge.backgroundColor = new Color("#3D00FF");
  badge.setPadding(2, 5, 2, 5);
  const badgeTxt = badge.addText(`#${issue.issueNumber || "—"}`);
  badgeTxt.font = Font.boldMonospacedSystemFont(9);
  badgeTxt.textColor = new Color("#FFFFFF");

  header.addSpacer();
  const dateTxt = header.addText(String(issue.displayDate || issue.date || "").toUpperCase());
  dateTxt.font = Font.boldMonospacedSystemFont(9);
  dateTxt.textColor = new Color("#3CFFCF");

  w.addSpacer(6);

  // Electric divider
  const divider = w.addStack();
  divider.backgroundColor = new Color("#3D00FF");
  divider.size = new Size(0, 2);

  w.addSpacer(7);

  // Lead headline
  const title = w.addText(issue.title || "Daily Briefing Ready");
  title.font = Font.blackSystemFont(isLarge ? 16 : 13);
  title.textColor = new Color("#FFFFFF");
  title.lineLimit = 2;

  w.addSpacer(3);

  const summary = w.addText(issue.summary || "");
  summary.font = Font.systemFont(isLarge ? 11 : 10);
  summary.textColor = new Color("#C4C4CC");
  summary.lineLimit = isLarge ? 2 : 1;

  w.addSpacer(isLarge ? 9 : 6);

  // TOP STORIES section header
  const tsHeader = w.addStack();
  tsHeader.centerAlignContent();
  const tsLabel = tsHeader.addText("TOP STORIES");
  tsLabel.font = Font.blackMonospacedSystemFont(9);
  tsLabel.textColor = new Color("#3CFFCF");
  tsHeader.addSpacer(6);
  const tsLine = tsHeader.addStack();
  tsLine.backgroundColor = new Color("#2A2A35");
  tsLine.size = new Size(0, 1);

  w.addSpacer(5);

  // Top Stories list (01–05 on Large, 01–02 on Medium)
  const stories = getTopStories(issue);
  const limit = isLarge ? 5 : 2;
  stories.slice(0, limit).forEach((st, idx) => {
    const row = w.addStack();
    row.layoutHorizontally();
    row.topAlignContent();
    row.spacing = 7;

    const num = row.addText(String(idx + 1).padStart(2, "0"));
    num.font = Font.blackMonospacedSystemFont(isLarge ? 11 : 10);
    num.textColor = new Color(st.color);
    num.size = new Size(20, 0);

    const col = row.addStack();
    col.layoutVertically();
    const headlineTxt = col.addText(st.text);
    headlineTxt.font = Font.boldSystemFont(isLarge ? 11 : 10);
    headlineTxt.textColor = new Color("#FFFFFF");
    headlineTxt.lineLimit = isLarge ? 2 : 1;

    if (isLarge) {
      const tagTxt = col.addText(st.tag);
      tagTxt.font = Font.boldMonospacedSystemFont(8);
      tagTxt.textColor = new Color("#8E8E98");
    }

    if (idx < Math.min(stories.length, limit) - 1) {
      w.addSpacer(isLarge ? 6 : 3);
    }
  });

  w.addSpacer();

  // Bottom Spotlight Row
  const footer = w.addStack();
  footer.layoutHorizontally();
  footer.spacing = 6;

  const fieldPill = footer.addStack();
  fieldPill.backgroundColor = new Color("#1E1E26");
  fieldPill.setPadding(3, 6, 3, 6);
  const fTxt = fieldPill.addText(`FIELD: ${issue.fieldSpotlight?.title || "Spotlight"}`);
  fTxt.font = Font.boldMonospacedSystemFont(8);
  fTxt.textColor = new Color("#3CFFCF");
  fTxt.lineLimit = 1;

  const ndPill = footer.addStack();
  ndPill.backgroundColor = new Color("#2A1A14");
  ndPill.setPadding(3, 6, 3, 6);
  const nTxt = ndPill.addText(`ND: ${issue.nonDeskSpotlight?.title || "Career"}`);
  nTxt.font = Font.boldMonospacedSystemFont(8);
  nTxt.textColor = new Color("#FA4B2A");
  nTxt.lineLimit = 1;

  return w;
}

const latest = await fetchLatestIssue();
const widget = buildWidget(latest);

if (config.runsInWidget) {
  Script.setWidget(widget);
} else {
  await widget.presentLarge();
}
Script.complete();
