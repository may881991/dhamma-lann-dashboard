import type { ClassSession, DhammaClass, LearningMaterial } from "@/types";

function sessions(prefix: string, start: string, titles: string[], stepDays = 7): ClassSession[] {
  const base = new Date(`${start}T00:00:00`);
  return titles.map((title, i) => {
    const d = new Date(base);
    d.setDate(d.getDate() + i * stepDays);
    return { id: `${prefix}-s${i + 1}`, number: i + 1, title, date: d.toISOString().slice(0, 10) };
  });
}

const mats = (prefix: string, items: [string, LearningMaterial["type"], string][]): LearningMaterial[] =>
  items.map(([title, type, size], i) => ({ id: `${prefix}-mat${i + 1}`, title, type, size }));

const ids = (from: number, count: number, step = 3) =>
  Array.from({ length: count }, (_, i) => `m-${String(((from + i * step - 1) % 80) + 1).padStart(3, "0")}`);

export const classes: DhammaClass[] = [
  { id: "cl-01", name: "Foundations of Dhamma", instructor: "Sayar Gyi", description: "An accessible introduction to the Four Noble Truths, the Noble Eightfold Path, and daily practice.", branchId: null, format: "Online", startDate: "2026-12-15", sessions: sessions("cl-01", "2026-12-15", ["The Four Noble Truths", "Dukkha in daily life", "The origin of suffering", "Cessation", "The Eightfold Path", "Sīla — moral conduct", "Samādhi — concentration", "Paññā — wisdom"]), materials: mats("cl-01", [["Course handbook (sample)", "PDF", "2.4 MB"], ["Week 1 Dhamma talk (sample)", "Audio", "38 MB"], ["Chanting guide (sample)", "PDF", "640 KB"]]), enrolledIds: ids(5, 26), capacity: 200, status: "Enrolling" },
  { id: "cl-02", name: "Abhidhamma Study — Part I", instructor: "U Thein Htike", description: "A structured study of Abhidhammattha Saṅgaha chapters 1–3.", branchId: "br-ygn", format: "In-person", startDate: "2026-11-02", sessions: sessions("cl-02", "2026-11-02", ["Citta — consciousness", "Cetasika — mental factors", "Miscellaneous section", "Review & discussion", "Process of cognition", "Final reflection"]), materials: mats("cl-02", [["Abhidhamma chart (sample)", "PDF", "1.1 MB"], ["Lecture recording (sample)", "Video", "220 MB"]]), enrolledIds: ids(1, 18, 1).slice(0, 12), capacity: 40, status: "In Progress" },
  { id: "cl-03", name: "Metta Meditation Practice", instructor: "U Aung Ko Ko", description: "Loving-kindness meditation through guided weekly sessions.", branchId: "br-mdy", format: "In-person", startDate: "2026-11-20", sessions: sessions("cl-03", "2026-11-20", ["Metta for oneself", "Metta for loved ones", "Metta for neutral persons", "Metta for all beings"]), materials: mats("cl-03", [["Metta Sutta text (sample)", "PDF", "320 KB"], ["Guided metta (sample)", "Audio", "24 MB"]]), enrolledIds: ids(13, 10, 1), capacity: 30, status: "In Progress" },
  { id: "cl-04", name: "Beginner's Guide to Vipassanā", instructor: "Daw Hnin Ei Phyu", description: "Learn the foundations of insight meditation in a supportive setting.", branchId: "br-cnx", format: "In-person", startDate: "2027-01-05", sessions: sessions("cl-04", "2027-01-05", ["Posture & breath", "Noting practice", "Walking meditation", "Working with hindrances", "Integration"]), materials: mats("cl-04", [["Practice journal (sample)", "PDF", "900 KB"]]), enrolledIds: ids(35, 8, 1), capacity: 35, status: "Enrolling" },
  { id: "cl-05", name: "Dhamma for Young Adults", instructor: "U Zaw Win Htut", description: "Thoughtful conversations about Dhamma and modern working life.", branchId: "br-bkk", format: "Online", startDate: "2027-01-08", sessions: sessions("cl-05", "2027-01-08", ["Right livelihood", "Mindful relationships", "Handling stress", "Generosity", "Purpose & practice", "Q&A with Sayar"]), materials: mats("cl-05", [["Reading list (sample)", "PDF", "210 KB"], ["Intro video (sample)", "Video", "145 MB"]]), enrolledIds: ids(46, 14, 1), capacity: 60, status: "Enrolling" },
  { id: "cl-06", name: "Paritta Chanting", instructor: "Daw May Kha", description: "Learn the traditional protective chants with meaning and pronunciation.", branchId: "br-sgp", format: "Online", startDate: "2026-09-01", sessions: sessions("cl-06", "2026-09-01", ["Mangala Sutta", "Ratana Sutta", "Metta Sutta", "Khandha Paritta"]), materials: mats("cl-06", [["Paritta book (sample)", "PDF", "3.2 MB"], ["Chanting audio (sample)", "Audio", "52 MB"]]), enrolledIds: ids(60, 11, 1), capacity: 40, status: "Completed" },
  { id: "cl-07", name: "Calm & Clarity — Ānāpānasati", instructor: "Daw Su Mon", description: "A short course on breath meditation for busy professionals in Japan.", branchId: "br-jpn", format: "Online", startDate: "2026-12-12", sessions: sessions("cl-07", "2026-12-12", ["Knowing the breath", "Calming the body", "Joy and ease", "Clarity of mind"]), materials: mats("cl-07", [["Ānāpānasati notes (sample)", "PDF", "480 KB"]]), enrolledIds: ids(72, 7, 1), capacity: 25, status: "Enrolling" },
];
