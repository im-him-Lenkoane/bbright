const Router = (() => {
  const routes = {};

  function register(path, handler) { routes[path] = handler; }

  function go(path) {
    window.history.pushState({}, '', path);
    render(path);
    window.scrollTo(0, 0);
  }

  function render(path) {
    const url = new URL(path, window.location.origin);
    const clean = url.pathname;
    const params = url.searchParams;

    // Match static routes first, then dynamic
    let handler = routes[clean];
    let routeParams = {};

    if (!handler) {
      for (const [pattern, h] of Object.entries(routes)) {
        if (pattern.includes(':')) {
          const regex = new RegExp('^' + pattern.replace(/:([^/]+)/g, '([^/]+)') + '$');
          const match = clean.match(regex);
          if (match) {
            handler = h;
            const keys = [...pattern.matchAll(/:([^/]+)/g)].map(m => m[1]);
            keys.forEach((k,i) => routeParams[k] = match[i+1]);
            break;
          }
        }
      }
    }

    const app = document.getElementById('app');
    if (!app) return;

    if (handler) {
      handler({ params: routeParams, query: params, path: clean });
    } else {
      app.innerHTML = `<div style="text-align:center;padding:80px 24px"><h1 style="font-size:80px">🤔</h1><h2>Page not found</h2><a href="/" class="btn btn-coral" data-link style="margin-top:20px">Go Home</a></div>`;
    }

    // Bind all data-link anchors
    setTimeout(() => {
      document.querySelectorAll('[data-link]').forEach(el => {
        el.addEventListener('click', e => {
          e.preventDefault();
          const href = el.getAttribute('href') || el.dataset.href;
          if (href) go(href);
        });
      });
      // Scroll animations
      const observer = new IntersectionObserver(entries => {
        entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
      }, { threshold: 0.1 });
      document.querySelectorAll('.fade-up').forEach(el => observer.observe(el));
    }, 50);
  }

  function init() {
    window.addEventListener('popstate', () => render(window.location.href));
    render(window.location.href);
  }

  return { register, go, init };
})();
window.Router = Router;
