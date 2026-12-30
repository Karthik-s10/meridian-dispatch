// Meridian Dispatch — Responsive iPhone/iPad Widget (Scriptable)
// Adapts cleanly to Small, Medium, Large, Extra Large, and Lock Screen widget sizes.
// High-contrast Avenir Next + Menlo typography, #A288FF policy numbers, hero.png backdrop.
// Paste into Scriptable → name "Meridian Dispatch" → set "When Interacting" to "Open URL":
//   https://karthik-s10.github.io/meridian-dispatch/

const SITE_URL = "https://karthik-s10.github.io/meridian-dispatch";
const ISSUES_URL = `${SITE_URL}/data/issues.json`;
const DEFAULT_BG_URL = `${SITE_URL}/hero.png`;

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
    fieldSpotlight: {
      title: "Microelectronics & Semiconductor Engineering",
      overview: "Analog/mixed-signal ICs, VLSI architectures & Europe's ASML/NXP chip corridor.",
      programs: [{ label: "TU Delft (MSc Microelectronics)" }]
    },
    nonDeskSpotlight: {
      title: "Alpine Mountain Rescuer (Bergrettung / SAR)",
      overview: "High-altitude rope rescues, avalanche evacuations & tactical alpine medicine.",
      howToStart: "Probationary year at a local station + 1-week winter & summer courses."
    }
  };
}

async function fetchBackgroundImage(issue) {
  const url = (issue && issue.heroImage) ? issue.heroImage : DEFAULT_BG_URL;
  try {
    const req = new Request(url);
    req.timeoutInterval = 10;
    return await req.loadImage();
  } catch (e) {
    return null;
  }
}

function getTopStories(issue) {
  const list = [];
  for (const p of (issue.policy || [])) {
    if (p && p.headline) list.push({ tag: (p.region || "POLICY").toUpperCase(), color: "#A288FF", text: p.headline });
  }
  for (const s of (issue.scholarships || [])) {
    if (s && s.name) list.push({ tag: "SCHOLARSHIP", color: "#FF6B4A", text: s.name });
  }
  for (const t of (issue.tips || [])) {
    if (t && t.title) list.push({ tag: "TIP", color: "#3CFFCF", text: t.title });
  }
  return list.slice(0, 5);
}

function applyBackground(w, bgImage, compact) {
  w.backgroundColor = new Color("#131313");
  if (bgImage) {
    w.backgroundImage = bgImage;
    const overlay = new LinearGradient();
    overlay.colors = compact
      ? [new Color("#131313", 0.68), new Color("#131313", 0.90)]
      : [new Color("#131313", 0.62), new Color("#131313", 0.80), new Color("#131313", 0.90)];
    overlay.locations = compact ? [0, 1] : [0, 0.5, 1];
    w.backgroundGradient = overlay;
  }
}

function addHeader(w, issue, fam) {
  const isSmall = fam === "small";
  const header = w.addStack();
  header.centerAlignContent();

  const brand = header.addText("MERIDIAN");
  brand.font = new Font("AvenirNext-Heavy", isSmall ? 12 : (fam === "medium" ? 13 : 15));
  brand.textColor = new Color("#FFFFFF");
  header.addSpacer(5);

  const badge = header.addStack();
  badge.backgroundColor = new Color("#5B33FF");
  badge.setPadding(1, 5, 1, 5);
  const badgeTxt = badge.addText(`#${issue.issueNumber || "—"}`);
  badgeTxt.font = new Font("Menlo-Bold", isSmall ? 8.5 : 10);
  badgeTxt.textColor = new Color("#FFFFFF");

  if (!isSmall) {
    header.addSpacer();
    const dateTxt = header.addText(String(issue.displayDate || issue.date || "").toUpperCase());
    dateTxt.font = new Font("Menlo-Bold", fam === "medium" ? 8.5 : 9.5);
    dateTxt.textColor = new Color("#3CFFCF");
  }

  w.addSpacer(isSmall ? 4 : 5);
  const divider = w.addStack();
  divider.backgroundColor = new Color("#7A5CFF");
  divider.size = new Size(0, 2);
}

function addSpotlightCard(parent, label, titleText, overviewText, subText, accentHex, bgColor, fam) {
  const isLarge = fam === "large" || fam === "extraLarge";
  const card = parent.addStack();
  card.layoutHorizontally();
  card.backgroundColor = bgColor;
  card.setPadding(isLarge ? 7 : 5, 0, isLarge ? 7 : 5, isLarge ? 10 : 7);

  const bar = card.addStack();
  bar.backgroundColor = new Color(accentHex);
  bar.size = new Size(isLarge ? 4 : 3, isLarge ? 56 : 30);
  card.addSpacer(isLarge ? 9 : 6);

  const body = card.addStack();
  body.layoutVertically();
  body.spacing = isLarge ? 2 : 1;

  const lbl = body.addText(label);
  lbl.font = new Font("Menlo-Bold", isLarge ? 9 : 7);
  lbl.textColor = new Color(accentHex);
  lbl.lineLimit = 1;

  const t = body.addText(titleText || "Spotlight");
  t.font = new Font("AvenirNext-Heavy", isLarge ? 14 : 9.5);
  t.textColor = new Color("#FFFFFF");
  t.lineLimit = isLarge ? 1 : 2;

  if (isLarge && overviewText) {
    const ov = body.addText(overviewText);
    ov.font = new Font("AvenirNext-Medium", 11);
    ov.textColor = new Color("#EBEBF2");
    ov.lineLimit = 1;
  }
  if (isLarge && subText) {
    const sub = body.addText(subText);
    sub.font = new Font("Menlo-Bold", 8.5);
    sub.textColor = new Color(accentHex);
    sub.lineLimit = 1;
  }
}

function buildWidget(issue, bgImage) {
  const fam = config.runsInWidget ? config.widgetFamily : "large";
  const stories = getTopStories(issue);
  const w = new ListWidget();
  w.url = SITE_URL + "/";

  // Lock Screen: Inline
  if (fam === "accessoryInline") {
    const t = w.addText(`MD #${issue.issueNumber || "—"}: ${stories[0]?.text || "Daily Briefing"}`);
    t.font = Font.mediumSystemFont(12);
    return w;
  }

  // Lock Screen: Circular
  if (fam === "accessoryCircular") {
    const lbl = w.addText("MD");
    lbl.font = new Font("AvenirNext-Heavy", 12);
    lbl.centerAlignText();
    const num = w.addText(`#${issue.issueNumber || "—"}`);
    num.font = new Font("Menlo-Bold", 10);
    num.centerAlignText();
    return w;
  }

  // Lock Screen: Rectangular
  if (fam === "accessoryRectangular") {
    const h = w.addText(`MERIDIAN #${issue.issueNumber || "—"}`);
    h.font = new Font("Menlo-Bold", 9);
    w.addSpacer(2);
    const s1 = w.addText(`01 ${stories[0]?.text || "Daily Briefing"}`);
    s1.font = new Font("AvenirNext-DemiBold", 11);
    s1.lineLimit = 1;
    const f1 = w.addText(`Field: ${issue.fieldSpotlight?.title || "Spotlight"}`);
    f1.font = new Font("AvenirNext-Medium", 10);
    f1.lineLimit = 1;
    return w;
  }

  // Home Screen: Small
  if (fam === "small") {
    applyBackground(w, bgImage, true);
    w.setPadding(10, 11, 10, 11);
    addHeader(w, issue, fam);
    w.addSpacer(6);

    const ts = w.addText("TOP STORY");
    ts.font = new Font("Menlo-Bold", 7.5);
    ts.textColor = new Color("#3CFFCF");
    w.addSpacer(2);

    const s1 = w.addText(stories[0]?.text || "Daily Briefing Ready");
    s1.font = new Font("AvenirNext-DemiBold", 11);
    s1.textColor = new Color("#FFFFFF");
    s1.lineLimit = 3;

    w.addSpacer();

    const fTxt = w.addText(`F: ${issue.fieldSpotlight?.title || "—"}`);
    fTxt.font = new Font("Menlo-Bold", 7.5);
    fTxt.textColor = new Color("#3CFFCF");
    fTxt.lineLimit = 1;

    const nTxt = w.addText(`N: ${issue.nonDeskSpotlight?.title || "—"}`);
    nTxt.font = new Font("Menlo-Bold", 7.5);
    nTxt.textColor = new Color("#FF6B4A");
    nTxt.lineLimit = 1;
    return w;
  }

  // Home Screen: Medium (2 top stories + side-by-side spotlight cards)
  if (fam === "medium") {
    applyBackground(w, bgImage, true);
    w.setPadding(10, 12, 10, 12);
    addHeader(w, issue, fam);
    w.addSpacer(6);

    stories.slice(0, 2).forEach((st, idx) => {
      const row = w.addStack();
      row.layoutHorizontally();
      row.centerAlignContent();
      row.spacing = 6;

      const num = row.addText(String(idx + 1).padStart(2, "0"));
      num.font = new Font("Menlo-Bold", 10.5);
      num.textColor = new Color(st.color);
      num.size = new Size(20, 0);

      const hTxt = row.addText(st.text);
      hTxt.font = new Font("AvenirNext-DemiBold", 11);
      hTxt.textColor = new Color("#FFFFFF");
      hTxt.lineLimit = 1;

      if (idx === 0) w.addSpacer(3);
    });

    w.addSpacer();

    const row = w.addStack();
    row.layoutHorizontally();
    row.spacing = 6;

    const leftCol = row.addStack();
    leftCol.layoutVertically();
    addSpotlightCard(leftCol, "FIELD", issue.fieldSpotlight?.title, "", "", "#3CFFCF", new Color("#14191F", 0.82), fam);

    const rightCol = row.addStack();
    rightCol.layoutVertically();
    addSpotlightCard(rightCol, "NON-DESK", issue.nonDeskSpotlight?.title, "", "", "#FF6B4A", new Color("#231612", 0.84), fam);
    return w;
  }

  // Home Screen: Large / Extra Large (All 5 Top Stories + Expanded Spotlights)
  applyBackground(w, bgImage, false);
  w.setPadding(12, 14, 12, 14);
  addHeader(w, issue, fam);
  w.addSpacer(7);

  const tsHeader = w.addStack();
  tsHeader.centerAlignContent();
  const tsLabel = tsHeader.addText("TOP STORIES");
  tsLabel.font = new Font("Menlo-Bold", 9);
  tsLabel.textColor = new Color("#3CFFCF");
  tsHeader.addSpacer(6);
  const tsLine = tsHeader.addStack();
  tsLine.backgroundColor = new Color("#FFFFFF", 0.25);
  tsLine.size = new Size(0, 1);

  w.addSpacer(6);

  stories.slice(0, 5).forEach((st, idx) => {
    const row = w.addStack();
    row.layoutHorizontally();
    row.centerAlignContent();
    row.spacing = 7;

    const num = row.addText(String(idx + 1).padStart(2, "0"));
    num.font = new Font("Menlo-Bold", 12);
    num.textColor = new Color(st.color);
    num.size = new Size(22, 0);

    const headlineTxt = row.addText(st.text);
    headlineTxt.font = new Font("AvenirNext-DemiBold", 12);
    headlineTxt.textColor = new Color("#FFFFFF");
    headlineTxt.lineLimit = 1;

    if (idx < Math.min(stories.length, 5) - 1) w.addSpacer(5);
  });

  w.addSpacer(10);

  const spHeader = w.addStack();
  spHeader.centerAlignContent();
  const spLabel = spHeader.addText("DAILY SPOTLIGHTS");
  spLabel.font = new Font("Menlo-Bold", 9);
  spLabel.textColor = new Color("#FF6B4A");
  spHeader.addSpacer(6);
  const spLine = spHeader.addStack();
  spLine.backgroundColor = new Color("#FFFFFF", 0.25);
  spLine.size = new Size(0, 1);

  w.addSpacer(6);

  const firstProg = issue.fieldSpotlight?.programs?.[0]?.label;
  const fieldSub = firstProg ? `TOP PICK: ${firstProg}` : "";
  const ndSub = issue.nonDeskSpotlight?.howToStart || "";

  addSpotlightCard(
    w,
    "FIELD SPOTLIGHT",
    issue.fieldSpotlight?.title,
    issue.fieldSpotlight?.overview,
    fieldSub,
    "#3CFFCF",
    new Color("#14191F", 0.80),
    fam
  );
  w.addSpacer(7);
  addSpotlightCard(
    w,
    "NON-DESK CAREER",
    issue.nonDeskSpotlight?.title,
    issue.nonDeskSpotlight?.overview,
    ndSub,
    "#FF6B4A",
    new Color("#231612", 0.82),
    fam
  );

  return w;
}

const latest = await fetchLatestIssue();
const bgImage = await fetchBackgroundImage(latest);
const widget = buildWidget(latest, bgImage);

if (config.runsInWidget) {
  Script.setWidget(widget);
} else {
  await widget.presentLarge();
}
Script.complete();
