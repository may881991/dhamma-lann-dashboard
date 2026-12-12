import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function initials(name: string) {
  const parts = name.replace(/^(U|Daw|Ko|Ma)\s/, "").split(" ");
  return parts.slice(0, 2).map((p) => p[0]).join("").toUpperCase();
}

export function formatDate(iso: string, opts: Intl.DateTimeFormatOptions = { month: "short", day: "numeric", year: "numeric" }) {
  const d = iso.length <= 10 ? new Date(`${iso}T12:00:00`) : new Date(iso);
  return d.toLocaleDateString("en-GB", opts);
}

export function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
}

/** Masks contact details for non-privileged viewers. */
export function maskEmail(email: string) {
  const [u, d] = email.split("@");
  return `${u.slice(0, 2)}•••@${d}`;
}
export function maskPhone(phone: string) {
  return phone.replace(/\d(?=[\d\s]{4})/g, "•");
}

const avatarColors = ["bg-emerald-700", "bg-amber-600", "bg-teal-700", "bg-stone-600", "bg-lime-700", "bg-orange-700", "bg-green-800", "bg-yellow-700"];
export function avatarColor(seed: string) {
  let h = 0;
  for (const c of seed) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return avatarColors[h % avatarColors.length];
}

export function uid(prefix: string) {
  return `${prefix}-${Math.random().toString(36).slice(2, 8)}`;
}

export const TODAY = "2026-12-10";
