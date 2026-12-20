// Between pages: the link of an area grows into the header of the page it opens (cross-document View Transitions).
// Loaded as a classic script at the end of the body, so its listeners exist before the first frame of the new page.
{
  const AREA = /\/(flyrank|facultad|laboratorio)\/(index\.html)?([?#].*)?$/;
  let clicked = null;
  document.addEventListener(
    "click",
    (e) => {
      const a = e.target.closest && e.target.closest("a[href]");
      if (a) clicked = a;
    },
    true,
  );
  addEventListener("pageswap", (e) => {
    const url = e.activation && e.activation.entry && e.activation.entry.url;
    if (!e.viewTransition || !url || !AREA.test(new URL(url).pathname)) return;
    const head = document.querySelector("[data-area-head]");
    if (head) return;
    if (clicked && clicked.isConnected && new URL(clicked.href).pathname === new URL(url).pathname)
      clicked.style.viewTransitionName = "area";
  });
  addEventListener("pagereveal", (e) => {
    if (!e.viewTransition || document.querySelector("[data-area-head]")) return;
    const nav = window.navigation,
      from = nav && nav.activation && nav.activation.from && nav.activation.from.url;
    const m = from && new URL(from).pathname.match(AREA);
    if (!m) return;
    const a = [...document.querySelectorAll('a[href*="/' + m[1] + '/"]')].find((x) => {
      const r = x.getBoundingClientRect();
      return r.bottom > 0 && r.top < innerHeight && r.width;
    });
    if (!a) return;
    a.style.viewTransitionName = "area";
    e.viewTransition.finished.finally(() => {
      a.style.viewTransitionName = "";
    });
  });
  addEventListener("pageshow", () => {
    document.querySelectorAll("a[style*=view-transition-name]").forEach((a) => {
      a.style.viewTransitionName = "";
    });
  });
}
