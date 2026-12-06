// Reglas del formulario de contacto, compartidas entre el cliente y /api/contact.

export const ROLE_LABELS = {
  directivo: "Directivo/a",
  docente: "Docente",
  familia: "Familia",
  otro: "Otro",
} as const;

export type Role = keyof typeof ROLE_LABELS;

export const LIMITS = { name: 100, email: 254, phone: 21, message: 5000 } as const;

export type ContactData = {
  name: string;
  email: string;
  phone: string;
  role: Role | "";
  message: string;
};

type Result = { ok: true; data: ContactData } | { ok: false; error: string };

const EMAIL_RE = /^[A-Za-z0-9._%+'-]+@(?:[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?\.)+[A-Za-z]{2,63}$/;
const PHONE_RE = /^\+[0-9\s-]{7,20}$/;

/** Una sola línea: sin saltos ni caracteres de control (el nombre va en el asunto del correo). */
function singleLine(value: string): string {
  return value.replace(/[\p{Cc}\p{Zl}\p{Zp}]+/gu, " ").trim();
}

export function parseContact(body: unknown): Result {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return { ok: false, error: "Solicitud inválida." };
  }

  const raw = body as Record<string, unknown>;
  const fields = { name: "", email: "", phone: "", role: "", message: "" };
  for (const key of Object.keys(fields) as (keyof typeof fields)[]) {
    const value = raw[key] ?? "";
    if (typeof value !== "string") return { ok: false, error: "Solicitud inválida." };
    fields[key] = key === "message" ? value.trim() : singleLine(value);
  }

  const { name, email, phone, role, message } = fields;

  if (!name || !email || !message) {
    return { ok: false, error: "Completá tu nombre, email y mensaje." };
  }
  if (name.length > LIMITS.name) {
    return { ok: false, error: `El nombre no puede superar los ${LIMITS.name} caracteres.` };
  }
  if (email.length > LIMITS.email || !EMAIL_RE.test(email)) {
    return { ok: false, error: "Revisá el email: el formato no es válido." };
  }
  if (phone && !PHONE_RE.test(phone)) {
    return { ok: false, error: "Revisá el teléfono: usá el formato internacional, empezando con +." };
  }
  if (role && !Object.hasOwn(ROLE_LABELS, role)) {
    return { ok: false, error: "Solicitud inválida." };
  }
  if (message.length > LIMITS.message) {
    return { ok: false, error: `El mensaje no puede superar los ${LIMITS.message} caracteres.` };
  }

  return { ok: true, data: { name, email, phone, role: role as Role | "", message } };
}
