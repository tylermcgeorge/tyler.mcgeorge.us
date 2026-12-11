# tyler.mcgeorge.us

My personal site: resume, a write-up of my homelab, and project write-ups. Built with [Hugo](https://gohugo.io/); the resume PDF is built with [Typst](https://typst.app/) from the same data.

- `data/resume.yaml`: the resume, the single source for `/resume/` and the PDF.
- `content/`: pages (Markdown).
- `layouts/`, `assets/css/`: templates and styles, no third-party theme.
- `resume/resume.typ`: the PDF layout.
- `.gitea/workflows/site.yml`: CI. Every pull request builds the site, and `main` publishes the built site to the `site` branch.

## Where it runs

My homelab's Kubernetes cluster serves the `site` branch from one shared nginx that serves every static site in the lab. A git-sync sidecar pulls the branch, so publishing is a push and there's no image to build. TLS and the edge proxy sit in front of it.

## Building locally

```sh
typst compile --root . resume/resume.typ static/resume/tyler-mcgeorge-resume.pdf
hugo server
```

Versions are pinned in the workflow (Hugo extended 0.170.1, Typst 0.15.1).
