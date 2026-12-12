// The resume PDF, from the same data as the /resume/ page.
// Build: typst compile --root . resume/resume.typ static/resume/tyler-mcgeorge-resume.pdf
#let r = yaml("/data/resume.yaml")
#let accent = rgb("#0b1f4b")
#let mark = rgb("#c40d52")

#set document(title: r.name + " — Resume", author: r.name)
#set page(paper: "us-letter", margin: (x: 0.7in, y: 0.6in))
#set text(font: "Libertinus Serif", size: 10.5pt)
#set par(leading: 0.55em, spacing: 0.7em)
#set list(indent: 0.6em, body-indent: 0.5em, spacing: 0.45em)
#show link: set text(fill: accent)

// Bullets are plain, but **bold** would still map to Typst's *bold*.
#let md(s) = eval(s.replace("**", "*"), mode: "markup")

#let section(title) = {
  v(0.9em)
  text(size: 12pt, weight: "bold", fill: accent, title)
  v(-0.55em)
  line(length: 100%, stroke: 0.6pt + accent)
  v(-0.15em)
}

#align(center)[
  #text(size: 22pt, weight: "bold", fill: accent, r.name) \
  #v(-0.2em)
  #text(size: 11.5pt, r.headline) \
  #v(0.1em)
  #text(size: 10pt)[
    #r.location · #link("mailto:" + r.email, r.email) ·
    #r.links.map(l => link(l.url, l.label)).join(" · ")
  ]
]

#section("Summary")
#r.summary

#section("Experience")
#for job in r.experience {
  block(breakable: false, below: 0.9em)[
    #grid(
      columns: (1fr, auto),
      [*#job.role* · #job.company],
      align(right, text(fill: mark, job.dates)),
    )
    #v(-0.45em)
    #text(style: "italic", size: 10pt, job.team)
    #list(..job.bullets.map(md))
  ]
}

#section("Project")
#block(breakable: false)[
  #grid(
    columns: (1fr, auto),
    [*#r.project.name*],
    align(right, link(r.project.url, r.project.url.trim("https://", at: start))),
  )
  #list(..r.project.bullets.map(md))
]

#section("Skills")
#grid(
  columns: (auto, 1fr),
  column-gutter: 1em,
  row-gutter: 0.55em,
  ..r.skills.map(s => (text(weight: "bold", s.area), s.items)).flatten(),
)

// The resume is one page. If an edit pushes it onto a second, fail the build
// (CI) rather than ship a page with a stray line on it.
#context if counter(page).final().first() > 1 {
  panic("the resume runs onto a second page: trim data/resume.yaml")
}
