# tyler.mcgeorge.us

**Live at [tyler.mcgeorge.us](https://tyler.mcgeorge.us)** · [Resume](https://tyler.mcgeorge.us/resume/) ([PDF](https://tyler.mcgeorge.us/resume/tyler-mcgeorge-resume.pdf)) · [Homelab](https://tyler.mcgeorge.us/homelab/)

My personal site: resume, a write-up of my homelab, and project write-ups. Built with [Hugo](https://gohugo.io/); the resume PDF is built with [Typst](https://typst.app/) from the same data.

- `data/resume.yaml`: the resume, the single source for `/resume/` and the PDF.
- `content/`: pages (Markdown).
- `layouts/`, `assets/css/`: templates and styles, no third-party theme.
- `resume/resume.typ`: the PDF layout.
- `.gitea/workflows/site.yml`: CI. Every pull request checks the public content (`scripts/check-public.sh`) and builds the site, and `main` publishes the built site to the `site` branch.
- `.gitea/default_merge_message/MERGE_TEMPLATE.md`: the message Gitea suggests for merge commits. It leaves out the review link and reviewer email that Gitea adds by default, because the history is mirrored to GitHub.

## Where it runs

My homelab's Kubernetes cluster serves the `site` branch from one shared nginx that serves every static site in the lab. A git-sync sidecar pulls the branch, so publishing is a push and there's no image to build. TLS and the edge proxy sit in front of it.

## Building locally

```sh
typst compile --root . resume/resume.typ static/resume/tyler-mcgeorge-resume.pdf
hugo server
```

Versions are pinned in the workflow (Hugo extended 0.170.1, Typst 0.15.1).

## License

- **Writing** (`content/`, `data/`, `resume/`): [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
- **Code** (templates, styles, scripts, CI) and **the agent rules** (`static/agent-rules.txt`): MIT, in [`LICENSE`](LICENSE).
- **Not included:** the game designs (`content/designs.md`, `data/designs.yaml`) are all rights reserved, and third-party files keep their own licenses (below).

Everything is provided as is, without warranty. More on the site's [About this site](https://tyler.mcgeorge.us/about-this-site/) page.

## Third-party files

| File | What | License | Source |
|---|---|---|---|
| `static/games/zork1.z3` | Zork I (Infocom), the compiled story file, release 119 | MIT (`static/games/zork1-LICENSE.txt`) | github.com/historicalsource/zork1 at 97b7b3d, `COMPILED/zork1.z3` |
| `assets/js/vendor/jszm.js` | JSZM, a Z-machine interpreter | Public domain | github.com/DLehenbauer/jszm at 1c953fd |

The terminal loads both only when someone types `zork`. The Zork name and
brand stay with their owners; the MIT release covers the code only.
