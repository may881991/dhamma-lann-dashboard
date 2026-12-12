"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft, BookOpen, CalendarDays, CheckCircle2, Download, FileAudio, FileText, Globe2, MapPin, Pencil, UserRound, Users, Video,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ClassFormDialog } from "@/components/classes/class-form";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { DemoNotice, EmptyState, MemberAvatar, SectionGuard, StatusBadge } from "@/components/shared";
import { useLookups } from "@/hooks/use-data";
import { useRole } from "@/lib/roles";
import { useStore } from "@/lib/store";
import { formatDate } from "@/lib/utils";
import type { LearningMaterial } from "@/types";

const materialIcon: Record<LearningMaterial["type"], typeof FileText> = {
  PDF: FileText,
  Audio: FileAudio,
  Video: Video,
};

function ClassDetail() {
  const { id } = useParams<{ id: string }>();
  const { data, upsert } = useStore();
  const { can, currentMemberId } = useRole();
  const { branchName, memberById } = useLookups();
  const c = data.classes.find((x) => x.id === id);

  if (!c) {
    return <EmptyState icon={BookOpen} title="Class not found" action={<Button asChild><Link href="/dashboard/classes">Back to Dhamma classes</Link></Button>} />;
  }

  const enrolledMembers = c.enrolledIds.map((mid) => memberById.get(mid)).filter(Boolean);
  const isEnrolled = c.enrolledIds.includes(currentMemberId);
  const isFull = c.enrolledIds.length >= c.capacity;
  const canEnroll = can("event:register") && c.status !== "Completed" && !isFull;

  const enrollMe = () => {
    upsert("classes", { ...c, enrolledIds: [...c.enrolledIds, currentMemberId] });
    toast.success("Enrolled in class", { description: c.name });
  };

  const leaveMe = () => {
    upsert("classes", { ...c, enrolledIds: c.enrolledIds.filter((x) => x !== currentMemberId) });
    toast("Unenrolled from class", { description: c.name });
  };

  const removeMember = (memberId: string) => {
    upsert("classes", { ...c, enrolledIds: c.enrolledIds.filter((x) => x !== memberId) });
    toast("Member removed from class");
  };

  return (
    <>
      <Link href="/dashboard/classes" className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-primary">
        <ArrowLeft className="h-4 w-4" /> All Dhamma classes
      </Link>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardContent className="p-6">
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge status={c.status} />
                <StatusBadge status={c.format} />
                <span className="rounded-full bg-secondary px-2.5 py-0.5 text-xs">{c.sessions.length} sessions</span>
              </div>
              <h1 className="mt-3 font-serif text-3xl font-semibold">{c.name}</h1>
              <p className="mt-2 text-muted-foreground">{c.description}</p>
              <div className="mt-5 grid gap-3 text-sm sm:grid-cols-2">
                <p className="flex items-center gap-2"><UserRound className="h-4 w-4 text-primary" /> Instructor: <span className="font-medium">{c.instructor}</span></p>
                <p className="flex items-center gap-2">{c.format === "Online" ? <Globe2 className="h-4 w-4 text-primary" /> : <MapPin className="h-4 w-4 text-primary" />} {branchName(c.branchId)}</p>
                <p className="flex items-center gap-2"><CalendarDays className="h-4 w-4 text-primary" /> Starts {formatDate(c.startDate)}</p>
                <p className="flex items-center gap-2"><Users className="h-4 w-4 text-primary" /> {c.enrolledIds.length} / {c.capacity} enrolled</p>
              </div>
              {can("class:manage") && (
                <div className="mt-5 border-t pt-4">
                  <ClassFormDialog dhammaClass={c} trigger={<Button variant="outline" size="sm"><Pencil className="mr-1.5 h-4 w-4" /> Edit class</Button>} />
                </div>
              )}
            </CardContent>
          </Card>

          <Tabs defaultValue="sessions">
            <TabsList className="mb-4 flex h-auto flex-wrap justify-start">
              <TabsTrigger value="sessions">Sessions ({c.sessions.length})</TabsTrigger>
              <TabsTrigger value="materials">Learning materials ({c.materials.length})</TabsTrigger>
              <TabsTrigger value="members">Enrolled members ({enrolledMembers.length})</TabsTrigger>
            </TabsList>

            <TabsContent value="sessions">
              <Card>
                <CardHeader className="pb-2"><CardTitle className="text-base">Class schedule</CardTitle></CardHeader>
                <CardContent>
                  <ol className="divide-y">
                    {c.sessions.map((s) => (
                      <li key={s.id} className="flex items-center gap-4 py-3">
                        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                          {s.number}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium">{s.title}</p>
                          <p className="text-xs text-muted-foreground">{formatDate(s.date, { weekday: "short", day: "numeric", month: "short", year: "numeric" })}</p>
                        </div>
                      </li>
                    ))}
                  </ol>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="materials">
              <Card>
                <CardHeader className="pb-2"><CardTitle className="text-base">Learning materials (sample)</CardTitle></CardHeader>
                <CardContent className="space-y-3">
                  <DemoNotice>Learning materials are sample metadata only — no real files are hosted or downloaded.</DemoNotice>
                  {c.materials.length === 0 ? (
                    <EmptyState title="No materials uploaded yet" />
                  ) : (
                    <ul className="divide-y">
                      {c.materials.map((mat) => {
                        const Icon = materialIcon[mat.type];
                        return (
                          <li key={mat.id} className="flex items-center gap-3 py-3">
                            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-secondary text-primary">
                              <Icon className="h-4 w-4" />
                            </span>
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-sm font-medium">{mat.title}</p>
                              <p className="text-xs text-muted-foreground">{mat.type} · {mat.size}</p>
                            </div>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => toast("Sample material", { description: `"${mat.title}" is placeholder data in this prototype.` })}
                            >
                              <Download className="mr-1.5 h-3.5 w-3.5" /> Preview
                            </Button>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="members">
              <Card>
                <CardHeader className="pb-2"><CardTitle className="text-base">Enrolled members ({enrolledMembers.length})</CardTitle></CardHeader>
                <CardContent>
                  {enrolledMembers.length === 0 ? (
                    <EmptyState title="No enrolled members yet" />
                  ) : (
                    <ul className="divide-y">
                      {enrolledMembers.map((m) => (
                        <li key={m!.id} className="flex items-center gap-3 py-2.5">
                          <MemberAvatar name={m!.name} className="h-8 w-8" />
                          <div className="min-w-0 flex-1">
                            <Link href={`/dashboard/members/${m!.id}`} className="text-sm font-medium hover:text-primary">{m!.name}</Link>
                            <p className="text-xs text-muted-foreground">{branchName(m!.branchId)}</p>
                          </div>
                          {can("class:manage") && (
                            <ConfirmDialog
                              trigger={<Button variant="ghost" size="sm" className="text-muted-foreground">Remove</Button>}
                              title={`Remove ${m!.name} from this class?`}
                              confirmLabel="Remove"
                              destructive
                              onConfirm={() => removeMember(m!.id)}
                            />
                          )}
                        </li>
                      ))}
                    </ul>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>

        <div>
          <Card className="lg:sticky lg:top-24">
            <CardContent className="p-6">
              <p className="text-sm text-muted-foreground">Enrollment</p>
              <p className="font-serif text-3xl font-semibold">
                {c.enrolledIds.length}
                <span className="text-base font-normal text-muted-foreground"> / {c.capacity}</span>
              </p>
              <Progress value={Math.min(100, (c.enrolledIds.length / c.capacity) * 100)} className="mt-3" />
              <div className="mt-5">
                {isEnrolled ? (
                  <div className="space-y-2">
                    <p className="flex items-center gap-2 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">
                      <CheckCircle2 className="h-4 w-4" /> You are enrolled
                    </p>
                    <ConfirmDialog
                      trigger={<Button variant="outline" className="w-full">Leave class</Button>}
                      title="Leave this Dhamma class?"
                      confirmLabel="Leave class"
                      onConfirm={leaveMe}
                    />
                  </div>
                ) : canEnroll ? (
                  <Button id="enroll-class" className="w-full" onClick={enrollMe}>Enroll in this class</Button>
                ) : (
                  <Button className="w-full" disabled>
                    {c.status === "Completed" ? "Class completed" : isFull ? "Class is full" : "Enrollment unavailable"}
                  </Button>
                )}
                <p className="mt-2 text-center text-[11px] text-muted-foreground">Mock enrollment — saved in your browser.</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}

export default function ClassDetailPage() {
  return <SectionGuard section="classes"><ClassDetail /></SectionGuard>;
}
