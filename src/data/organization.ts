import type { CountryGroup, Organization } from "@/types";

export const organization: Organization = {
  id: "org-dhammalann",
  name: "Dhamma Lann",
  nameMy: "ဓမ္မလမ်း",
  tagline: "Walking the path of Dhamma together",
  founded: 2009,
  headquarters: "Yangon, Myanmar",
  email: "info@dhammalann.example",
  description:
    "Dhamma Lann is a lay Buddhist community dedicated to sharing the teachings of the Buddha through daily morning talks, Dhamma courses, and community service across Myanmar and around the world.",
};

export const countries: CountryGroup[] = [
  { id: "mm", name: "Myanmar", flag: "🇲🇲", region: "Home country" },
  { id: "th", name: "Thailand", flag: "🇹🇭", region: "Regional group" },
  { id: "sg", name: "Singapore", flag: "🇸🇬", region: "International" },
  { id: "jp", name: "Japan", flag: "🇯🇵", region: "International" },
];
