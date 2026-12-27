const WHATSAPP_NUMBER = "5583993656275";
const DAY_MS = 86_400_000;

/**
 * @typedef {{ checkin: string, checkout: string, guests: string, room: string, name: string, notes: string }} Booking
 * Datas no formato AAAA-MM-DD, como o <input type="date"> entrega.
 */

/** @param {string} checkin @param {string} checkout @returns {number} */
export function countNights(checkin, checkout) {
  if (!checkin || !checkout) return 0;
  return Math.max(0, Math.round((Date.parse(checkout) - Date.parse(checkin)) / DAY_MS));
}

/** @param {number} count @param {string} singular @param {string} plural */
export function pluralize(count, singular, plural) {
  return `${count} ${count === 1 ? singular : plural}`;
}

/**
 * @param {Booking} booking
 * @param {string} today
 * @returns {Partial<Record<keyof Booking, string>>} Erros por campo; vazio quando o pedido é válido.
 */
export function validateBooking(booking, today) {
  /** @type {Partial<Record<keyof Booking, string>>} */
  const errors = {};
  if (!booking.checkin) errors.checkin = "Escolha o dia da chegada.";
  else if (booking.checkin < today) errors.checkin = "Essa data já passou. Escolha hoje ou um dia à frente.";

  if (!booking.checkout) errors.checkout = "Escolha o dia da saída.";
  else if (booking.checkin && countNights(booking.checkin, booking.checkout) === 0)
    errors.checkout = "A saída precisa ser depois da chegada.";

  if (!booking.name.trim()) errors.name = "Diga seu nome para a gente saber quem vem.";
  return errors;
}

/** @param {string} isoDate */
const toBrazilianDate = (isoDate) => isoDate.split("-").reverse().join("/");

/** @param {Booking} booking */
export function whatsappUrl(booking) {
  const lines = [
    "Olá! Gostaria de consultar uma reserva na Pousada Aconchego da Serra – Bananeiras/PB.",
    "",
    `Nome: ${booking.name.trim()}`,
    `Chegada: ${toBrazilianDate(booking.checkin)}`,
    `Saída: ${toBrazilianDate(booking.checkout)}`,
    `Estadia: ${pluralize(countNights(booking.checkin, booking.checkout), "noite", "noites")}`,
    `Hóspedes: ${pluralize(Number(booking.guests), "pessoa", "pessoas")}`,
    `Acomodação: ${booking.room}`,
  ];
  if (booking.notes.trim()) lines.push(`Observações: ${booking.notes.trim()}`);
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join("\n"))}`;
}
