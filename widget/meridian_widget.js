// Meridian Dispatch — Verge-Style iPhone Home Screen Widget (Scriptable)
// 1. Install the free "Scriptable" app from the iOS App Store.
// 2. Tap "+" → paste this entire script → name it "Meridian Dispatch".
// 3. Replace SITE_URL below with your hosted GitHub Pages or Netlify URL.
// 4. Add a Medium or Large Scriptable widget to your iPhone Home Screen,
//    long-press → Edit Widget → Script: "Meridian Dispatch".

const SITE_URL = "https://YOUR-USERNAME.github.io/meridian-dispatch";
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
    summary: "Set SITE_URL in Scriptable to pull your live daily edition.",
    fieldSpotlight: { title: "Microelectronics & Semiconductor Engineering" },
    nonDeskSpotlight: { title: "Alpine Mountain Rescuer (Bergrettung / SAR Specialist)" }
  };
}

function buildWidget(issue) {
  const w = new ListWidget();
  w.url = SITE_URL;
  w.backgroundColor = new Color("#131313");
  w.setPadding(12, 14, 12, 14);

  // Top accent bar row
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

  w.addSpacer(8);

  // Thin electric divider line
  const divider = w.addStack();
  divider.backgroundColor = new Color("#3D00FF");
  divider.size = new Size(0, 2);

  w.addSpacer(8);

  // Main headline
  const title = w.addText(issue.title || "Daily Briefing Ready");
  title.font = Font.blackSystemFont(15);
  title.textColor = new Color("#FFFFFF");
  title.lineLimit = 2;

  w.addSpacer(4);

  const summary = w.addText(issue.summary || "");
  summary.font = Font.systemFont(11);
  summary.textColor = new Color("#D4D4D8");
  summary.lineLimit = 2;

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
  await widget.presentMedium();
}
Script.complete();
