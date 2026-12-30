import { describe, expect, test } from "bun:test";
import { countNights, validateBooking, whatsappUrl } from "../public/js/booking.js";

const TODAY = "2027-01-10";
const valid = {
  checkin: "2027-01-15",
  checkout: "2027-01-18",
  guests: "2",
  room: "Casal",
  name: "Ana Souza",
  notes: "",
};

describe("countNights", () => {
  test("conta noites entre as datas", () => {
    expect(countNights("2027-01-15", "2027-01-18")).toBe(3);
  });
  test("atravessa a virada de mês e de ano", () => {
    expect(countNights("2026-12-30", "2027-01-02")).toBe(3);
  });
  test("retorna 0 quando falta data ou a saída não é posterior", () => {
    expect(countNights("", "2027-01-18")).toBe(0);
    expect(countNights("2027-01-18", "2027-01-18")).toBe(0);
    expect(countNights("2027-01-18", "2027-01-15")).toBe(0);
  });
});

describe("validateBooking", () => {
  test("aceita um pedido completo", () => {
    expect(validateBooking(valid, TODAY)).toEqual({});
  });
  test("aceita chegada hoje", () => {
    expect(validateBooking({ ...valid, checkin: TODAY }, TODAY)).toEqual({});
  });
  test("exige datas e nome", () => {
    const errors = validateBooking({ ...valid, checkin: "", checkout: "", name: "  " }, TODAY);
    expect(Object.keys(errors).sort()).toEqual(["checkin", "checkout", "name"]);
  });
  test("recusa chegada no passado", () => {
    expect(validateBooking({ ...valid, checkin: "2027-01-09" }, TODAY).checkin).toBeDefined();
  });
  test("recusa saída igual ou anterior à chegada", () => {
    expect(validateBooking({ ...valid, checkout: valid.checkin }, TODAY).checkout).toBeDefined();
    expect(validateBooking({ ...valid, checkout: "2027-01-14" }, TODAY).checkout).toBeDefined();
  });
});

describe("whatsappUrl", () => {
  const messageOf = (booking) => new URL(whatsappUrl(booking)).searchParams.get("text");

  test("abre o número de reservas da pousada", () => {
    expect(whatsappUrl(valid)).toStartWith("https://wa.me/5583993656275?text=");
  });
  test("leva todos os dados do pedido", () => {
    const text = messageOf({ ...valid, notes: "Chegamos à noite & com bebê" });
    for (const part of ["Pousada Aconchego da Serra", "Check-in: 15/01/2027", "Check-out: 18/01/2027", "3 noites", "Nº de pessoas: 2", "Tipo de acomodação: Casal", "Ana Souza", "Chegamos à noite & com bebê"]) {
      expect(text).toContain(part);
    }
  });
  test("aceita grupo maior que 6", () => {
    expect(messageOf({ ...valid, guests: "mais de 6" })).toContain("Nº de pessoas: mais de 6\n");
  });
  test("usa singular e omite observações vazias", () => {
    const text = messageOf({ ...valid, checkout: "2027-01-16" });
    expect(text).toContain("1 noite\n");
    expect(text).not.toContain("Observações");
  });
});
