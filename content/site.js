/* Everything about you lives in this folder (content/).
   Leave a list empty ([]) to hide that section: its page, its menu entry and its overview tile disappear.

   Other files you edit:
     content/publications.csv   peer-reviewed papers, one row each
     content/preprints.csv      preprints, one row each
     content/posts/*.md         blog posts in Markdown
     content/images/            your Profile image and any post figures
*/
export default {
  /* The address the site is served at. Used for search engines, link previews and the sitemap. */
  url: "https://sbwilson91.github.io",

  identity: {
    name: "Sean B. Wilson",
    initials: "SW",
    /* How your name appears in author lists, so it can be shown in bold. Add every form you publish under. */
    authorAs: ["Sean B. Wilson", "Wilson SB", "Wilson SB*", "Wilson S"],
    role: "EIPOD-LinC Postdoctoral Fellow",
    org: "EMBL Barcelona",
    location: "Spain",
    statement: "My work utilises stem cell (iPSC) technologies, developmental biology, bioinformatics and engineering to advance organoid models, primarily focussed on making a better kidney organoid.",
    bio: "I've found my passion in problem solving questions around the advancement of organoid technologies. My research spans multiple areas in an effort to advance kidney organoid models. Currently my work is expanding further into more advanced engineering processes for advanced control of tissue development, and gaining knowledge from computational modelling of both in vitro and in vivo tissues.",
    facts: [
      ["Now", "EIPOD-LinC Fellow, EMBL Barcelona"],
      ["Based in", "Barcelona, Spain"],
      ["Works with", "James Sharpe & Vikas Trivedi Labs (2026 - )"],
      ["Trained in", "Melissa Little Lab (2015 to 2026)"]
    ],
    /* The picture on the Profile page: a science image, not a portrait. Put the file in content/images/.
       src: e.g. "/images/profile.jpg" (leave empty for a placeholder box). alt: what it shows, for screen readers. */
    image: { src: "/images/assembloid.png", alt: "Kidney assembloid: nephron lineage labelled green, ureteric lineage labelled red", caption: "Kidney Assembloid generated from two labelled cell lines for the nephron and ureteric lineages." },
    /* The round badge at the top of the menu uses the same image, cropped to a circle; with no image it shows your initials.
       focus: which part to keep, "x% y%". zoom: 1 shows the whole square, 2 shows half of it. Or set src to a pre-cropped file. */
    badge: { src: "", focus: "50% 50%", zoom: 2 },
    /* The square image on the left of the home page's top section. Leave src empty to reuse the Profile image above;
       with neither, a placeholder box shows. */
    homeImage: { src: "", alt: "" }
  },

  /* Used by the weekly job to fetch citations and h-index from OpenAlex. */
  scholar: {
    orcid: "0000-0002-8994-0781",      /* e.g. "0000-0000-0000-0000" */
    openalex: "A5055685610"    /* optional, e.g. "A5000000000": only if OpenAlex can't find you by ORCID */
  },

  /* Published patent applications. Typed by hand. Leave "" to hide the line. */
  patents: "3",

  /* Your GitHub username: used for the activity heatmap, the "All repos" link and the "Source" link. */
  github: { username: "sbwilson91" },

  /* href "" shows the handle as plain text with no link (used for email, to keep it away from scrapers).
     Delete a line to remove it. */
  links: [
    { label: "Email (work)", handle: "sean.wilson [at] embl.es", href: "" },
    { label: "GitHub", handle: "sbwilson91", href: "https://github.com/sbwilson91" },
    { label: "ORCID", handle: "0000-0002-8994-0781", href: "https://orcid.org/0000-0002-8994-0781" },
    { label: "Google Scholar", handle: "Profile", href: "https://scholar.google.com/citations?user=wl0no0oAAAAJ&hl=en&oi=sra" },
    { label: "OpenAlex", handle: "Profile", href: "https://openalex.org/authors/A5055685610" }
  ],

  /* Picked by hand: the Code page shows only these, then links to your full list on GitHub.
     featured: true puts one project in the big slot. live is optional. */
  projects: [
    { name: "DevKidCC", featured: true, text: "DevKidCC: The Automatic Developing Kidney and Kidney Organoid Cell Classifier for single cell RNA-Seq.", lang: "R and Python", state: "Maintained", repo: "https://github.com/KidneyRegeneration/DevKidCC" },
    { name: "Plasticity of the distal nephron", text: "Interactive site showing the analysis for our 2020/2021 paper on the distal nephron and ureteric epithelium in human fetal kidney and kidney organoids.", state: "Live", repo: "https://github.com/KidneyRegeneration/HowdenWilson2020", live: "https://kidneyregeneration.github.io/HowdenWilson2020/" },
    { name: "Figure-Feed", text: "App that displays figures and text from recent papers published in the 'top tier' journals", state: "Maintained", repo: "https://github.com/sbwilson91/figure-feed", live: "https://sbwilson91.github.io/figure-feed/" },
    { name: "ResearchAssistants_SBW", text: "Automated bots that monitor scientific data repositories, citation networks, and journal feeds — sending weekly email digests and publishing a GitHub Pages digest site.", state: "Maintained", repo: "https://github.com/sbwilson91/ResearchAssistants_SBW", live: "https://sbwilson91.github.io/ResearchAssistants_SBW/" }
  ],

  /* Newest first. kind: "Education" adds a tag; leave it out for jobs. */
  career: [
    { from: "2026", to: "now", title: "EIPOD-LinC Postdoctoral Fellow", org: "EMBL", place: "Barcelona"},
    { from: "2022", to: "2026", title: "Postdoc", org: "Novo Nordisk Centre for Stem Cell Research (reNEW)", place: "Copenhagen"},
    { from: "2019", to: "2022", title: "PhD", org: "Murdoch Children's Research Institute", place: "Melbourne" },
    { from: "2015", to: "2019", title: "Research Assistant", org: "Murdoch Children's Research Institute", place: "Melbourne"}
  ],

  /* Work that isn't a paper, shown on the Career page under the timeline. Newest first. href is optional.
     kind: Talk, Panel, Award, Nomination, Scholarship, Fellowship, Grant, Dataset, Teaching, Software, or your own word. text is a short note under the title. */
  highlights: [
    /* DRAFT: check the wording before publishing. */
    { kind: "Fellowship", year: "2026", title: "EIPOD-LinC Postdoctoral Fellowship", text: "Competitive interdisciplinary postdoctoral fellowship at EMBL Barcelona, co-hosted by the James Sharpe and Vikas Trivedi labs" },
    { kind: "Talk", year: "2025", title: "BaCell3D", text: "Selected abstract, oral presentation" },
    { kind: "Talk", year: "2025", title: "International Society for Stem Cell Research (ISSCR)", text: "Selected abstract, oral presentation" },
    { kind: "Talk", year: "2023", title: "Stem Cell Niche", text: "Selected abstract, oral presentation" },
    { kind: "Nomination", year: "2023", title: "International Birnstiel Award", text: "Nominated" },
    { kind: "Talk", year: "2021", title: "Human Cell Atlas Asia", text: "Invited oral presentation" },
    { kind: "Panel", year: "2021", title: "Human Cell Atlas general meeting", text: "Contributed to round-table discussions" },
    { kind: "Talk", year: "2021", title: "Australian Society for Stem Cell Research (ASSCR)", text: "Oral presentation" },
    { kind: "Award", year: "2021", title: "MCRI Rising Star Award for Student Excellence" },
    { kind: "Talk", year: "2020", title: "Faculty of Medicine, Dentistry and Health Sciences Postgraduate Symposium, virtual", text: "Oral presentation" },
    { kind: "Award", year: "2019", title: "Australian Functional Genomics Conference", text: "Student travel award" },
    { kind: "Scholarship", year: "2012", title: "Bill Foley Scholarship", text: "For academic and sporting excellence while studying a Bachelor of Science and playing 1st and 2nd XI Premier Cricket" }
  ]
};
