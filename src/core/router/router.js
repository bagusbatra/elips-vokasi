export function getCurrentPath() {
  const raw = window.location.hash.replace(/^#\/?/, "").trim();
  return raw || "dashboard";
}

export function navigate(path) {
  const next = `#/${String(path).replace(/^#?\/?/, "")}`;
  if (window.location.hash === next) {
    window.dispatchEvent(new HashChangeEvent("hashchange"));
    return;
  }
  window.location.hash = next;
}

export function onRouteChange(handler) {
  window.addEventListener("hashchange", handler);
  return () => window.removeEventListener("hashchange", handler);
}
