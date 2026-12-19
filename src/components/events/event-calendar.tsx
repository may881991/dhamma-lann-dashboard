"use client";

import { useRouter } from "next/navigation";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import listPlugin from "@fullcalendar/list";
import interactionPlugin from "@fullcalendar/interaction";
import { CATEGORY_COLORS } from "@/lib/event-constants";
import type { DhammaEvent } from "@/types";

function wallClock(iso: string) {
  return iso.replace(/([+-]\d{2}:?\d{2}|Z)$/, "").replace(" ", "T");
}

export default function EventCalendar({ events }: { events: DhammaEvent[] }) {
  const router = useRouter();
  return (
    <FullCalendar
      plugins={[dayGridPlugin, timeGridPlugin, listPlugin, interactionPlugin]}
      initialView="dayGridMonth"
      headerToolbar={{ left: "prev,next today", center: "title", right: "dayGridMonth,timeGridWeek,listMonth" }}
      height="auto"
      firstDay={1}
      dayMaxEvents={3}
      events={events.map((e) => ({
        id: e.id,
        title: e.title,
        start: wallClock(e.start),
        end: wallClock(e.end),
        backgroundColor: e.status === "Cancelled" ? "#b8b2a7" : CATEGORY_COLORS[e.category],
        borderColor: e.status === "Cancelled" ? "#b8b2a7" : CATEGORY_COLORS[e.category],
        classNames: e.status === "Cancelled" ? ["line-through"] : [],
      }))}
      eventClick={(info) => router.push(`/dashboard/events/${info.event.id}`)}
      eventTimeFormat={{ hour: "2-digit", minute: "2-digit", hour12: false }}
    />
  );
}
