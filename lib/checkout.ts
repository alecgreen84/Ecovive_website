import type { Method } from "./delivery";

export const provinces = ["Eastern Cape", "Free State", "Gauteng", "KwaZulu-Natal", "Limpopo", "Mpumalanga", "Northern Cape", "North West", "Western Cape"];

export const emptyDetails = {
  name: "", phone: "", email: "",
  street: "", unit: "", suburb: "", city: "", province: "", postcode: "", note: "",
  region: "", school: "", child: "", grade: "",
};
export type Details = typeof emptyDetails;
export type Field = keyof Details;
export type Errors = Partial<Record<Field, string>>;

export const isPhone = (s: string) => /^(\+?27|0)[1-8]\d{8}$/.test(s.replace(/[\s()-]/g, ""));
export const isEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s.trim());

const place: Record<Method, Errors> = {
  school: { region: "Choose the school’s province.", school: "Enter the school’s name.", child: "Enter your child’s first name.", grade: "Enter a grade or class." },
  home: { street: "Enter a street address.", suburb: "Enter a suburb.", city: "Enter a city or town.", province: "Choose a province." },
};

/** What still needs fixing, in the order of the form. */
export function check(d: Details, method: Method): Errors {
  const errors: Errors = {};
  for (const [field, message] of Object.entries(place[method]) as [Field, string][]) if (!d[field].trim()) errors[field] = message;
  if (method === "home" && !/^\d{4}$/.test(d.postcode.trim())) errors.postcode = "Enter the 4-digit postal code.";
  if (!d.name.trim()) errors.name = "Enter your name.";
  if (!isPhone(d.phone)) errors.phone = "Enter a South African number, such as 082 123 4567.";
  if (!isEmail(d.email)) errors.email = "Enter an email address, such as name@example.com.";
  return errors;
}
