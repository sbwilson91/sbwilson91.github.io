---
title: "Figure Feed: scrolling the journals one figure at a time"
date: 2026-12-07
excerpt: "An app that turns each day's new papers from 'major' journals into figure-first cards you can swipe through at any spare moment."
---

There is more new research every week than anyone can read, and the journal tables of contents are an outdated way to keep up. Usually the quickest way to judge a paper is its figures. So I built [Figure Feed](https://sbwilson91.github.io/figure-feed/), a phone app that shows each new paper as a card: the figures, the title and one sentence about what was found. If the card catches your eye, one tap takes you to the paper.

<video src="/images/figure-feed/demo.webm" poster="/images/figure-feed/demo-poster.webp" autoplay loop muted playsinline style="display:block;margin-inline:auto;max-width:320px;width:100%;border-radius:10px"></video>

*Scroll the week, swipe through a paper's figures, tap one to open it full screen.*

## Getting it

Open [sbwilson91.github.io/figure-feed](https://sbwilson91.github.io/figure-feed/) on your phone and add it to your home screen (Share → *Add to Home Screen* on iPhone, ⋮ → *Install app* on Android). It then opens full screen like any other app and updates itself. Saved papers stay on your phone, and you can back them up to a file from the Saved tab.

I planned out the concept and a basic execution idea; fine-tuning and most of the code was written with the help Claude. It was a bit beyond my R expertise, but a fun process to see how an app like this could be built!

## What it does

Each card is one paper. Swipe sideways to see every figure in it, and tap a figure to open it full screen, where you can pinch or double-tap to zoom. Under each card are three buttons: **Ignore** removes the paper from your feed, **Store** keeps it in your Saved tab for later, and **Open** goes to the paper on the journal's site.

![Three phone screens: a figure-first card, the same card swiped to Figure 2, and that figure open full screen](/images/figure-feed/card-swipe-zoom.webp)

*Left to right: a card in This week, swiping to the paper's second figure, and that figure open full screen.*

It covers Nature, Science, Cell, Cell Stem Cell, Stem Cell Reports, Nature Biotechnology, Nature Methods, Nature Materials, Bioinformatics, NEJM and The Lancet. That is about a hundred research papers a week, after news, reviews and corrections are dropped. You can filter by journal, show only papers with figures, or keyword search: every word you type has to match, and the matches are highlighted.

![Searching for "spatial" filters the week and highlights the matches](/images/figure-feed/search.webp)

*Search keeps only papers whose title or summary matches, and highlights the words.*

The **Earlier** tab keeps the previous six weeks, and **New figures** shows papers from earlier weeks whose figures have only just become available (more on that below). The app remembers where you stopped scrolling, and a **Journals** view in the menu shows when each journal last had a paper added, longest gap first, so it is easy to spot one that has gone quiet.

![The Earlier tab, listing the last five weeks with paper counts](/images/figure-feed/earlier.webp)

*Earlier: one tap per week. It keeps the previous six weeks; when this was taken there were five so far.*

It comes in three colour schemes: Technical, Dark and Light.

![The same feed in the Technical, Dark and Light colour schemes](/images/figure-feed/looks.webp)

## How it works

There is no server and no account. A GitHub Action runs twice a day: it reads the journals' feeds, keeps the research articles, takes one sentence from the PubMed abstract (the conclusions if the abstract has them, otherwise the "Here we show…" sentence), and looks for figures. The result is a JSON file that GitHub Pages serves to the app.

![Diagram: journal feeds, Crossref and PubMed feed a daily GitHub Action, which writes feed.json for GitHub Pages and the phone](/images/figure-feed/pipeline.svg)

*The daily build. Everything after the Action is plain static files.*

Figures are where it gets tricky. The app only shows full figures when the paper's licence allows it (Creative Commons), and it links to the images where the publisher or PubMed Central hosts them rather than copying them. Open-access Nature-family papers usually have figures on the day they come out. Others appear when PubMed Central picks them up, often two to five weeks later, so the build checks every paper again each day for six weeks. When figures turn up for an older paper, it shows up in the **New figures** tab. Papers behind a paywall stay as text-only cards, **which is a shame... maybe our generation can push past this archaic trap**.

## Reporting

If something looks wrong, **Report an issue** in the menu takes a title and a description and sends it, with no sign-in needed. The next run files it as an issue on GitHub, so reports are public: do not include personal info. If you have a GitHub account, *Or open on GitHub* files it straight away.

The code is on [GitHub](https://github.com/sbwilson91/figure-feed). The journal list and the rules for what counts as research are in one file, `journals.yaml`, so it is easy to fork and point at the journals you read.
