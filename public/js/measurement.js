const CONTAINER_ID = "GTM-M86R2CGK";
const PRODUCTION_HOST = "aconchegodaserrabananeiras.com.br";
const CHOICE_KEY = "medicao";

let active = false;

function gtag() {
  window.dataLayer.push(arguments);
}

/** Carrega o Tag Manager. Só roda depois do aceite: antes disso nada vai para o Google. */
function start() {
  if (active || location.hostname !== PRODUCTION_HOST) return;
  active = true;
  window.dataLayer = window.dataLayer || [];
  gtag("consent", "default", {
    analytics_storage: "granted",
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
  });
  window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtm.js?id=${CONTAINER_ID}`;
  document.head.append(script);
}

function clearCookies() {
  for (const cookie of document.cookie.split("; ")) {
    const [name] = cookie.split("=");
    if (name.startsWith("_ga")) document.cookie = `${name}=; Max-Age=0; path=/; domain=.${PRODUCTION_HOST}`;
  }
}

/** @param {"clique_whatsapp" | "pedido_reserva"} event Nunca envie aqui o que o hóspede digitou. */
export function track(event) {
  if (active) window.dataLayer.push({ event });
}

export function setupMeasurement() {
  const banner = document.querySelector("#consentimento");
  const choice = localStorage.getItem(CHOICE_KEY);
  if (choice === "aceita") start();
  banner.hidden = choice !== null;

  banner.addEventListener("click", (event) => {
    const button = event.target.closest("[data-choice]");
    if (!button) return;
    localStorage.setItem(CHOICE_KEY, button.dataset.choice);
    banner.hidden = true;
    if (button.dataset.choice === "aceita") start();
    else if (active) {
      clearCookies();
      location.reload();
    }
  });

  document.querySelector("#rever-cookies").addEventListener("click", () => {
    banner.hidden = false;
    banner.querySelector("button").focus();
  });

  document.addEventListener("click", (event) => {
    const link = event.target.closest('a[href^="https://wa.me/"]');
    if (link && !link.closest("#status-reserva")) track("clique_whatsapp");
  });
}
