import type { DhammaEvent, EventRegistration } from "@/types";

const zoom = (id: string) => ({
  platform: "Zoom" as const,
  meetingId: id,
  passcode: "DEMO123",
  url: `https://zoom.example/j/${id.replace(/\s/g, "")}`,
});

export const events: DhammaEvent[] = [
  { id: "ev-01", title: "Daily Morning Dhamma Talk", description: "The daily 5:30 AM morning talk broadcast from Yangon. Open to all members worldwide.", category: "မနက်ခင်းတရား", start: "2026-12-11T05:30:00", end: "2026-12-11T06:30:00", timezone: "Asia/Yangon", branchId: null, venue: "Online broadcast", format: "Online", meeting: zoom("845 2210 3301"), organizerId: "m-004", registration: "Open", capacity: 500, status: "Upcoming", isPublic: true },
  { id: "ev-02", title: "Sayar Gyi Annual Dhamma Ceremony", description: "The annual grand Dhamma talk by Sayar Gyi with offerings and community lunch.", category: "ဆရာကြီးတရားပွဲ", start: "2026-12-20T09:00:00", end: "2026-12-20T15:00:00", timezone: "Asia/Yangon", branchId: null, venue: "Thuwunna Indoor Stadium, Yangon", format: "Hybrid", meeting: zoom("812 7741 9002"), organizerId: "m-001", registration: "Open", capacity: 1200, status: "Upcoming", isPublic: true },
  { id: "ev-03", title: "Abhidhamma Foundations — Intake Session", description: "Orientation for the new Abhidhamma course cycle.", category: "ဓမ္မသင်တန်းများ", start: "2026-12-14T19:00:00", end: "2026-12-14T20:30:00", timezone: "Asia/Yangon", branchId: "br-ygn", venue: "Yangon Dhamma Hall", format: "Hybrid", meeting: zoom("833 1022 4410"), organizerId: "m-004", registration: "Open", capacity: 80, status: "Upcoming", isPublic: true },
  { id: "ev-04", title: "Mandalay Full Moon Gathering", description: "Full moon day meditation and Dhamma discussion.", category: "Community Events", start: "2026-12-23T16:00:00", end: "2026-12-23T19:00:00", timezone: "Asia/Yangon", branchId: "br-mdy", venue: "Mandalay Branch Hall", format: "In-person", organizerId: "m-014", registration: "Open", capacity: 150, status: "Upcoming", isPublic: true },
  { id: "ev-05", title: "Monywa Weekend Meditation Retreat", description: "Two-day silent retreat for experienced practitioners.", category: "ဓမ္မသင်တန်းများ", start: "2026-12-26T07:00:00", end: "2026-12-27T17:00:00", timezone: "Asia/Yangon", branchId: "br-mny", venue: "Monywa Retreat Center", format: "In-person", organizerId: "m-025", registration: "Full", capacity: 40, status: "Upcoming", isPublic: true },
  { id: "ev-06", title: "Bangkok Sunday Dhamma Talk", description: "Weekly Burmese-language Dhamma talk for the Bangkok community.", category: "မနက်ခင်းတရား", start: "2026-12-13T08:00:00", end: "2026-12-13T09:30:00", timezone: "Asia/Bangkok", branchId: "br-bkk", venue: "Bangkok Community Room, Sukhumvit 39", format: "Hybrid", meeting: zoom("861 4423 5578"), organizerId: "m-047", registration: "Open", capacity: 120, status: "Upcoming", isPublic: true },
  { id: "ev-07", title: "Chiang Mai Merit-Making Day", description: "Community offering to local monasteries followed by a potluck.", category: "Community Events", start: "2026-12-19T07:00:00", end: "2026-12-19T12:00:00", timezone: "Asia/Bangkok", branchId: "br-cnx", venue: "Wat Pa Pao, Chiang Mai", format: "In-person", organizerId: "m-036", registration: "Open", capacity: 90, status: "Upcoming", isPublic: true },
  { id: "ev-08", title: "Singapore Monthly Sangha Gathering", description: "Monthly chanting, short talk, and fellowship.", category: "Community Events", start: "2026-12-27T14:00:00", end: "2026-12-27T17:00:00", timezone: "Asia/Singapore", branchId: "br-sgp", venue: "Peninsula Plaza Level 5", format: "In-person", organizerId: "m-061", registration: "Open", capacity: 70, status: "Upcoming", isPublic: true },
  { id: "ev-09", title: "Japan Community Online Dhamma Circle", description: "Evening study circle for members in Japan.", category: "ဓမ္မသင်တန်းများ", start: "2026-12-17T20:00:00", end: "2026-12-17T21:30:00", timezone: "Asia/Tokyo", branchId: "br-jpn", venue: "Online", format: "Online", meeting: zoom("877 3301 2299"), organizerId: "m-072", registration: "Open", capacity: 50, status: "Upcoming", isPublic: true },
  { id: "ev-10", title: "Sayar Gyi Dhamma Talk — Bangkok Visit", description: "Special visit by Sayar Gyi to the Thailand communities.", category: "ဆရာကြီးတရားပွဲ", start: "2027-01-10T13:00:00", end: "2027-01-10T17:00:00", timezone: "Asia/Bangkok", branchId: "br-bkk", venue: "Bangkok Convention Hall B", format: "Hybrid", meeting: zoom("890 1188 6634"), organizerId: "m-046", registration: "Open", capacity: 600, status: "Upcoming", isPublic: true },
  { id: "ev-11", title: "New Year Metta Chanting", description: "Welcoming 2027 with loving-kindness chanting across all branches.", category: "Community Events", start: "2026-12-31T21:00:00", end: "2027-01-01T00:30:00", timezone: "Asia/Yangon", branchId: null, venue: "Online + all branch halls", format: "Hybrid", meeting: zoom("801 2027 0101"), organizerId: "m-001", registration: "Open", capacity: 2000, status: "Upcoming", isPublic: true },
  { id: "ev-12", title: "Volunteer Coordinators Meeting", description: "Internal planning meeting for event coordinators.", category: "Community Events", start: "2026-12-16T19:30:00", end: "2026-12-16T21:00:00", timezone: "Asia/Yangon", branchId: null, venue: "Online", format: "Online", meeting: zoom("855 6670 1212"), organizerId: "m-004", registration: "Closed", capacity: 30, status: "Upcoming", isPublic: false },
  { id: "ev-13", title: "Kathina Robe Offering", description: "Annual Kathina ceremony hosted by the Yangon branch.", category: "Community Events", start: "2026-11-15T08:00:00", end: "2026-11-15T13:00:00", timezone: "Asia/Yangon", branchId: "br-ygn", venue: "Kaba Aye Monastery", format: "In-person", organizerId: "m-003", registration: "Closed", capacity: 400, status: "Completed", isPublic: true },
  { id: "ev-14", title: "Mandalay Youth Dhamma Quiz", description: "Postponed due to venue renovation.", category: "ဓမ္မသင်တန်းများ", start: "2026-12-07T14:00:00", end: "2026-12-07T17:00:00", timezone: "Asia/Yangon", branchId: "br-mdy", venue: "Mandalay Branch Hall", format: "In-person", organizerId: "m-013", registration: "Closed", capacity: 60, status: "Cancelled", isPublic: true },
];

/** Deterministic registrations linking members to events. */
export const registrations: EventRegistration[] = events.flatMap((ev, ei) => {
  const count = [38, 52, 14, 11, 9, 17, 12, 10, 8, 26, 44, 9, 31, 4][ei];
  return Array.from({ length: count }, (_, i) => {
    const memberNum = ((ei * 13 + i * 7) % 80) + 1;
    return {
      id: `reg-${ev.id}-${i}`,
      eventId: ev.id,
      memberId: `m-${String(memberNum).padStart(3, "0")}`,
      registeredAt: "2026-12-01",
      attended: ev.status === "Completed" ? i % 5 !== 0 : undefined,
    };
  });
}).filter((r, i, all) => all.findIndex((x) => x.eventId === r.eventId && x.memberId === r.memberId) === i);
