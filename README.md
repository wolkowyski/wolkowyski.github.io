# wolkowyski.github.io

My portfolio page: **[wolkowyski.github.io](https://wolkowyski.github.io/)**, in English and Spanish.

The projects are laid out like the NUMA nodes that [Monitor NUMA](https://github.com/wolkowyski/numa-monitor) draws: one node per kind of work, one block per project. Pick a block to see what it does.

## How it is built

Plain HTML, CSS and JavaScript, with no framework and no build step.

| File | What it has |
|---|---|
| `index.html` | Page structure |
| `data.js` | All the content, in English and Spanish |
| `app.js` | Renders the content, the project selector and the language switch |
| `styles.css` | Styles: palette, type and layout |

To change a project or add one, edit `data.js`. To run it locally:

```bash
python -m http.server 8000
```

and open <http://localhost:8000>.

## License

The code is [MIT](LICENSE). The text describes my own projects.
