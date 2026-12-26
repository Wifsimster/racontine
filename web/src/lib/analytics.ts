const HOSTED = "racontine.battistella.ovh";
const PRIVATE_PATHS = ["/invite/", "/reset-password"];

export function startAnalytics(): void {
  if (location.hostname !== HOSTED) return;
  if (PRIVATE_PATHS.some((path) => location.pathname.startsWith(path))) return;
  const script = document.createElement("script");
  script.defer = true;
  script.src = "https://umami.battistella.ovh/stats.js";
  script.dataset.websiteId = "5904ab0e-3399-4fbe-8a59-2363edd2a94f";
  script.dataset.domains = HOSTED;
  script.dataset.excludeSearch = "true";
  script.dataset.excludeHash = "true";
  document.head.append(script);
}
