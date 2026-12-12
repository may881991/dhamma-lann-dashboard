import type { Member, MemberStatus } from "@/types";

/**
 * 80 deterministic, entirely fictional demo members.
 * Contact details use reserved example domains / fake numbers.
 */

const mmNames: [string, "M" | "F"][] = [
  ["U Thein Htike", "M"], ["Daw Khin Myat Noe", "F"], ["U Kyaw Zin Oo", "M"], ["Daw Thandar Aye", "F"],
  ["Ko Min Thant", "M"], ["Ma Hnin Wai Phyo", "F"], ["Ko Aung Myo Min", "M"], ["Ma Su Myat Mon", "F"],
  ["U Win Naing", "M"], ["Daw Ei Ei Khaing", "F"], ["Ko Htet Aung Lin", "M"], ["Ma Yamin Thu", "F"],
  ["U Aung Ko Ko", "M"], ["Daw Nwe Nwe Win", "F"], ["Ko Pyae Sone", "M"], ["Ma Phyu Sin Thant", "F"],
  ["U Tun Tun Oo", "M"], ["Daw May Thu Kyaw", "F"], ["Ko Zaw Lin Htet", "M"], ["Ma Shwe Yi Win", "F"],
  ["U Myint Swe", "M"], ["Daw Aye Aye Mar", "F"], ["Ko Thura Soe", "M"], ["Ma Chit Su Wai", "F"],
  ["U Soe Moe Naing", "M"], ["Daw Hnin Ei Phyu", "F"], ["Ko Nay Lin Aung", "M"], ["Ma Thiri Hlaing", "F"],
  ["U Kyaw Swar", "M"], ["Daw San San Yi", "F"], ["Ko Wai Yan Tun", "M"], ["Ma Moe Pwint", "F"],
  ["U Than Htay", "M"], ["Daw Cho Cho Lwin", "F"],
  // overseas Myanmar community members
  ["Ko Lin Htet Naing", "M"], ["Ma Khaing Zar Chi", "F"], ["Ko Ye Yint Aung", "M"], ["Ma Nandar Hlaing", "F"],
  ["Ko Sithu Kyaw", "M"], ["Ma Wutt Yee", "F"], ["Ko Arkar Min", "M"], ["Ma Ei Shwe Sin", "F"],
  ["Ko Han Htoo", "M"], ["Ma Myat Thiri", "F"], ["Ko Thant Zin", "M"], ["U Zaw Win Htut", "M"],
  ["Daw Su Su Hlaing", "F"], ["Ko Naing Lin", "M"], ["Ma Thinzar Oo", "F"], ["Ko Bo Bo Han", "M"],
  ["Ma May Zin Ko", "F"], ["Ko Kaung Htet", "M"], ["Ma Ingyin Moe", "F"], ["Ko Phone Myint", "M"],
  ["Ma Zin Mar Win", "F"], ["Ko Hein Htet", "M"], ["Ma Pann Ei", "F"], ["Ko Min Khant", "M"],
  ["Ma Yoon Wadi", "F"], ["Daw May Kha", "F"], ["U Hla Myo", "M"], ["Ma Nu Nu Yi", "F"],
  ["Ko Kyaw Thet", "M"], ["Ma Khin Sandar", "F"], ["Ko Myo Thura", "M"], ["Ma Htet Htet Aung", "F"],
  ["Ko Zin Ko", "M"], ["Ma Aye Chan", "F"], ["Ko Toe Wai", "M"], ["Ma Ei Thinzar", "F"],
  ["Ko Hlaing Bwar", "M"], ["Daw Su Mon", "F"], ["Ko Nyi Nyi Aung", "M"], ["Ma Thet Hnin", "F"],
  ["Ko Yan Naing Soe", "M"], ["Ma Khet Khet", "F"], ["Ko Sai Htun", "M"], ["Ma Nang Seng", "F"],
  ["Ko Tin Maung Win", "M"], ["Ma Wai Hnin", "F"],
];

const ranges: { branchId: string; countryId: string; city: string; from: number; to: number; dial: string }[] = [
  { branchId: "br-ygn", countryId: "mm", city: "Yangon", from: 1, to: 12, dial: "+95 9" },
  { branchId: "br-mdy", countryId: "mm", city: "Mandalay", from: 13, to: 24, dial: "+95 9" },
  { branchId: "br-mny", countryId: "mm", city: "Monywa", from: 25, to: 34, dial: "+95 9" },
  { branchId: "br-cnx", countryId: "th", city: "Chiang Mai", from: 35, to: 45, dial: "+66 8" },
  { branchId: "br-bkk", countryId: "th", city: "Bangkok", from: 46, to: 59, dial: "+66 9" },
  { branchId: "br-sgp", countryId: "sg", city: "Singapore", from: 60, to: 71, dial: "+65 8" },
  { branchId: "br-jpn", countryId: "jp", city: "Tokyo", from: 72, to: 80, dial: "+81 90" },
];

const statusCycle: MemberStatus[] = ["Active", "Active", "Active", "Approved", "Active", "Inactive", "Active", "Pending", "Active", "Active"];
const pendingExtra = new Set([11, 23, 33, 44, 58, 70, 79, 80]);

function pad(n: number, w = 3) {
  return String(n).padStart(w, "0");
}

function slug(name: string) {
  return name.toLowerCase().replace(/^(u|daw|ko|ma)\s/, "").replace(/[^a-z]+/g, ".").replace(/\.$/, "");
}

export const members: Member[] = ranges.flatMap((r) =>
  Array.from({ length: r.to - r.from + 1 }, (_, i) => {
    const n = r.from + i;
    const [name, gender] = mmNames[n - 1];
    const month = ((n * 7) % 12) + 1;
    const day = ((n * 11) % 27) + 1;
    const year = n > 70 ? 2026 : 2019 + (n % 8);
    const isLeader = [1, 2, 3, 4, 13, 14, 25, 26, 35, 36, 46, 47, 60, 61, 72].includes(n);
    const status: MemberStatus = isLeader ? "Active" : pendingExtra.has(n) ? "Pending" : statusCycle[n % 10];
    const registeredAt =
      status === "Pending"
        ? `2026-${n % 2 ? "11" : "12"}-${pad(((n * 3) % 9) + 1, 2)}`
        : `${Math.min(year, 2026)}-${pad(month, 2)}-${pad(day, 2)}`;
    return {
      id: `m-${pad(n)}`,
      name,
      gender,
      phone: `${r.dial} ${pad((n * 7919) % 1000)} ${pad((n * 104729) % 10000, 4)}`,
      email: `${slug(name)}${n}@example.com`,
      countryId: r.countryId,
      city: r.city,
      branchId: r.branchId,
      registeredAt,
      status,
      bio: isLeader ? "Long-time volunteer and branch leader." : undefined,
    } satisfies Member;
  }),
);

/** The demo identity used when previewing the "Member" role. */
export const DEMO_MEMBER_ID = "m-007";
/** The branch scoped to the "Branch Admin" role. */
export const DEMO_BRANCH_ID = "br-ygn";
