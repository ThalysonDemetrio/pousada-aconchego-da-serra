import { countNights, pluralize, validateBooking, whatsappUrl } from "./booking.js";
import { setupChurch } from "./church.js";
import { setupMeasurement, track } from "./measurement.js";

const $ = (selector) => document.querySelector(selector);

function setupNav() {
  const nav = $(".nav");
  const toggle = $(".nav__toggle");
  const setOpen = (open) => {
    nav.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.textContent = open ? "Fechar" : "Menu";
  };

  const updateScrolled = () => nav.classList.toggle("is-scrolled", window.scrollY > 60);
  window.addEventListener("scroll", updateScrolled, { passive: true });
  updateScrolled();

  toggle.addEventListener("click", () => setOpen(!nav.classList.contains("is-open")));
  nav.addEventListener("click", (event) => {
    if (event.target.closest("a")) setOpen(false);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && nav.classList.contains("is-open")) {
      setOpen(false);
      toggle.focus();
    }
  });
}

function setupFloatingWhatsapp() {
  const button = $(".whats");
  const visible = new Set();
  const observer = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) visible[isIntersecting ? "add" : "delete"](target);
    button.classList.toggle("is-hidden", visible.size > 0);
  });
  for (const area of [$(".hero .actions"), $("#form-reserva")]) observer.observe(area);
}

function localToday() {
  const now = new Date();
  const pad = (value) => String(value).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

function setupBooking() {
  const form = $("#form-reserva");
  const { checkin, checkout, room, notes } = form.elements;
  const nights = $("#noites");
  const status = $("#status-reserva");
  checkin.min = checkout.min = localToday();

  const showError = (name, message = "") => {
    form.elements[name].setAttribute("aria-invalid", String(Boolean(message)));
    $(`#erro-${name}`).textContent = message;
  };

  form.addEventListener("input", (event) => {
    const { name } = event.target;
    if ($(`#erro-${name}`)) showError(name);
    if (name === "checkin") {
      checkout.min = checkin.value || localToday();
      showError("checkout");
    }
    const total = countNights(checkin.value, checkout.value);
    nights.textContent = total ? pluralize(total, "noite", "noites") : "";
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const booking = Object.fromEntries(new FormData(form));
    const errors = validateBooking(booking, localToday());
    for (const name of ["checkin", "checkout", "name"]) showError(name, errors[name]);

    const [firstInvalid] = Object.keys(errors);
    if (firstInvalid) {
      form.elements[firstInvalid].focus();
      return;
    }

    const url = whatsappUrl(booking);
    window.open(url, "_blank", "noopener");
    track("pedido_reserva");
    // Botão, não link: o Analytics registra o endereço dos links clicados, e este leva o nome do hóspede
    const retry = Object.assign(document.createElement("button"), { type: "button", textContent: "Abrir a conversa" });
    retry.addEventListener("click", () => window.open(url, "_blank", "noopener"));
    status.replaceChildren("Sua mensagem está pronta no WhatsApp. Se ele não abriu: ", retry);
  });

  for (const button of document.querySelectorAll("[data-room], [data-note]")) {
    button.addEventListener("click", () => {
      const { room: chosenRoom, note } = button.dataset;
      if (chosenRoom) room.value = chosenRoom;
      if (note && !notes.value.includes(note)) notes.value = [note, notes.value].filter(Boolean).join("\n");
      $("#reserva").scrollIntoView();
      checkin.focus({ preventScroll: true });
    });
  }
}

function setupLightbox() {
  const dialog = $("#lightbox");
  const image = dialog.querySelector("img");
  const caption = dialog.querySelector("figcaption");
  const photos = [...document.querySelectorAll(".photo")];
  let current = 0;

  const show = (index) => {
    current = (index + photos.length) % photos.length;
    const source = photos[current].querySelector("img");
    image.src = source.src;
    image.alt = source.alt;
    caption.textContent = photos[current].querySelector(".photo__caption").textContent;
  };

  const open = async (index) => {
    show(index);
    await image.decode().catch(() => {});
    dialog.showModal();
  };

  const openFromThumb = (index) => {
    const thumb = photos[index].querySelector("img");
    thumb.style.viewTransitionName = "foto";
    const transition = document.startViewTransition(async () => {
      thumb.style.viewTransitionName = "";
      image.style.viewTransitionName = "foto";
      await open(index);
    });
    transition.finished.finally(() => { image.style.viewTransitionName = ""; });
  };

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  photos.forEach((photo, index) => photo.addEventListener("click", () => {
    if (document.startViewTransition && !reducedMotion.matches) openFromThumb(index);
    else open(index);
  }));
  dialog.addEventListener("click", (event) => {
    const step = event.target.closest("[data-step]");
    if (step) show(current + Number(step.dataset.step));
    else if (event.target === dialog || event.target.closest("[data-close]")) dialog.close();
  });
  dialog.addEventListener("keydown", (event) => {
    if (event.key === "ArrowRight") show(current + 1);
    if (event.key === "ArrowLeft") show(current - 1);
  });
}

setupNav();
setupFloatingWhatsapp();
setupBooking();
setupLightbox();
setupChurch();
setupMeasurement();
