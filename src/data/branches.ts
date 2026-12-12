import type { Admin, Branch } from "@/types";

export const branches: Branch[] = [
  { id: "br-ygn", name: "Yangon Branch", countryId: "mm", city: "Yangon", address: "No. 12, Kaba Aye Pagoda Rd, Mayangone", timezone: "Asia/Yangon", established: 2009, status: "Active", description: "The founding branch and home of central administration. Hosts the daily morning Dhamma talk broadcast.", adminIds: ["ad-01", "ad-02", "ad-03"], coords: { x: 30, y: 52 } },
  { id: "br-mdy", name: "Mandalay Branch", countryId: "mm", city: "Mandalay", address: "78th St, between 32nd & 33rd, Chan Aye Thar Zan", timezone: "Asia/Yangon", established: 2012, status: "Active", description: "Serving Upper Myanmar with weekly in-person Dhamma gatherings and youth courses.", adminIds: ["ad-04", "ad-05"], coords: { x: 33, y: 33 } },
  { id: "br-mny", name: "Monywa Branch", countryId: "mm", city: "Monywa", address: "Bogyoke Rd, Ward 5", timezone: "Asia/Yangon", established: 2016, status: "Active", description: "A close-knit community in Sagaing Region focused on meditation retreats.", adminIds: ["ad-06", "ad-07"], coords: { x: 26, y: 30 } },
  { id: "br-cnx", name: "Chiang Mai Branch", countryId: "th", city: "Chiang Mai", address: "Soi 7, Nimmanhaemin Rd", timezone: "Asia/Bangkok", established: 2017, status: "Active", description: "Supporting Myanmar communities in Northern Thailand with Sunday Dhamma sessions.", adminIds: ["ad-08", "ad-09"], coords: { x: 46, y: 46 } },
  { id: "br-bkk", name: "Bangkok Branch", countryId: "th", city: "Bangkok", address: "Sukhumvit Soi 39, Khlong Tan Nuea", timezone: "Asia/Bangkok", established: 2015, status: "Active", description: "The largest overseas community, offering hybrid Dhamma talks for migrant workers.", adminIds: ["ad-10", "ad-11"], coords: { x: 50, y: 62 } },
  { id: "br-sgp", name: "Singapore Community", countryId: "sg", city: "Singapore", address: "Peninsula Plaza, 111 North Bridge Rd", timezone: "Asia/Singapore", established: 2014, status: "Active", description: "An international community gathering monthly with online weekday practice.", adminIds: ["ad-12", "ad-13"], coords: { x: 56, y: 88 } },
  { id: "br-jpn", name: "Japan Community", countryId: "jp", city: "Tokyo", address: "Takadanobaba, Shinjuku-ku", timezone: "Asia/Tokyo", established: 2019, status: "Forming", description: "A growing community of Myanmar students and professionals in Japan.", adminIds: ["ad-14"], coords: { x: 90, y: 22 } },
];

/** Admins reference members (see members.ts) — memberIds are stable. */
export const admins: Admin[] = [
  { id: "ad-00", memberId: "m-001", branchId: null, title: "Central Admin" },
  { id: "ad-01", memberId: "m-002", branchId: "br-ygn", title: "Branch Admin" },
  { id: "ad-02", memberId: "m-003", branchId: "br-ygn", title: "Assistant Admin" },
  { id: "ad-03", memberId: "m-004", branchId: "br-ygn", title: "Event Coordinator" },
  { id: "ad-04", memberId: "m-013", branchId: "br-mdy", title: "Branch Admin" },
  { id: "ad-05", memberId: "m-014", branchId: "br-mdy", title: "Event Coordinator" },
  { id: "ad-06", memberId: "m-025", branchId: "br-mny", title: "Branch Admin" },
  { id: "ad-07", memberId: "m-026", branchId: "br-mny", title: "Assistant Admin" },
  { id: "ad-08", memberId: "m-035", branchId: "br-cnx", title: "Branch Admin" },
  { id: "ad-09", memberId: "m-036", branchId: "br-cnx", title: "Event Coordinator" },
  { id: "ad-10", memberId: "m-046", branchId: "br-bkk", title: "Branch Admin" },
  { id: "ad-11", memberId: "m-047", branchId: "br-bkk", title: "Assistant Admin" },
  { id: "ad-12", memberId: "m-060", branchId: "br-sgp", title: "Branch Admin" },
  { id: "ad-13", memberId: "m-061", branchId: "br-sgp", title: "Event Coordinator" },
  { id: "ad-14", memberId: "m-072", branchId: "br-jpn", title: "Branch Admin" },
];
