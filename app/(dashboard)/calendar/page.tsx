"use client";

import { useState, useCallback } from "react";
import { useDemo } from "@/lib/demo-data";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { Post, PostStatus, Platform } from "@/lib/types";
import {
  ChevronLeft,
  ChevronRight,
  Calendar,
  LayoutGrid,
  List,
} from "lucide-react";
import {
  DndContext,
  DragOverlay,
  useSensor,
  useSensors,
  PointerSensor,
  useDroppable,
  useDraggable,
} from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const HOURS = Array.from({ length: 24 }, (_, i) => i);

const STATUS_DOT: Record<PostStatus, string> = {
  draft: "bg-gray-400",
  review: "bg-amber-500",
  approved: "bg-blue-500",
  published: "bg-green-500",
  failed: "bg-red-500",
};

const STATUS_BORDER: Record<PostStatus, string> = {
  draft: "border-l-gray-400",
  review: "border-l-amber-500",
  approved: "border-l-blue-500",
  published: "border-l-green-500",
  failed: "border-l-red-500",
};

const PLATFORM_ICON: Record<Platform, string> = {
  instagram: "IG",
  x: "X",
  linkedin: "LI",
  facebook: "FB",
};

function getDaysInMonth(year: number, month: number) {
  return new Date(year, month + 1, 0).getDate();
}

function getFirstDayOfWeek(year: number, month: number) {
  return new Date(year, month, 1).getDay();
}

function isSameDay(dateStr: string, year: number, month: number, day: number) {
  const d = new Date(dateStr);
  return (
    d.getFullYear() === year &&
    d.getMonth() === month &&
    d.getDate() === day
  );
}

function dateString(year: number, month: number, day: number) {
  return new Date(year, month, day, 12, 0, 0).toISOString();
}

// ─── Droppable day cell ────────────────────────────────────────────────────

function DayCell({
  year,
  month,
  day,
  isToday,
  children,
  isDragOver,
}: {
  year: number;
  month: number;
  day: number;
  isToday: boolean;
  children: React.ReactNode;
  isDragOver?: boolean;
}) {
  const { setNodeRef } = useDroppable({
    id: `day-${year}-${month}-${day}`,
    data: { year, month, day },
  });

  return (
    <div
      ref={setNodeRef}
      className={`min-h-[100px] border-b border-r p-1.5 bg-background transition-colors ${
        isDragOver ? "bg-muted/60 ring-2 ring-primary/30" : ""
      }`}
    >
      <span
        className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-xs ${
          isToday
            ? "bg-changemaker text-changemaker-foreground font-bold"
            : "text-muted-foreground"
        }`}
      >
        {day}
      </span>
      <div className="mt-1 space-y-1">{children}</div>
    </div>
  );
}

// ─── Draggable post card ─────────────────────────────────────────────────

function DraggablePostCard({ post }: { post: Post }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } =
    useDraggable({
      id: post.id,
      data: { post },
    });

  const style = transform
    ? {
        transform: CSS.Translate.toString(transform),
        opacity: isDragging ? 0.4 : 1,
        zIndex: isDragging ? 999 : undefined,
      }
    : undefined;

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      className={`rounded border-l-2 bg-background p-1.5 text-xs shadow-sm hover:shadow-md transition-shadow cursor-grab active:cursor-grabbing ${
        STATUS_BORDER[post.status]
      } ${isDragging ? "shadow-lg ring-2 ring-primary/40" : ""}`}
    >
      <p className="font-medium truncate select-none">{post.title}</p>
      <div className="flex items-center gap-1 mt-0.5">
        <span
          className={`inline-block h-1.5 w-1.5 rounded-full ${STATUS_DOT[post.status]}`}
        />
        <span className="text-muted-foreground">
          {post.platforms.map((p) => PLATFORM_ICON[p]).join(" · ")}
        </span>
        {post.alignmentScore > 0 && (
          <span
            className={`ml-auto text-[10px] font-semibold ${
              post.alignmentScore >= 75
                ? "text-green-600"
                : post.alignmentScore >= 50
                  ? "text-amber-600"
                  : "text-red-600"
            }`}
          >
            {post.alignmentScore}%
          </span>
        )}
      </div>
    </div>
  );
}

// ─── Month view ───────────────────────────────────────────────────────────

function MonthView({
  year,
  month,
  posts,
  onMovePost,
}: {
  year: number;
  month: number;
  posts: Post[];
  onMovePost: (postId: string, newDate: string) => void;
}) {
  const now = new Date();
  const daysInMonth = getDaysInMonth(year, month);
  const firstDay = getFirstDayOfWeek(year, month);
  const todayDate = now.getDate();
  const isCurrentMonth =
    now.getFullYear() === year && now.getMonth() === month;

  const [activePost, setActivePost] = useState<Post | null>(null);
  const [dragOverDay, setDragOverDay] = useState<number | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
  );

  function postsForDay(day: number): Post[] {
    return posts.filter(
      (p) => p.scheduledAt && isSameDay(p.scheduledAt, year, month, day),
    );
  }

  // Build grid cells
  const cells: (number | null)[] = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);
  while (cells.length % 7 !== 0) cells.push(null);

  return (
    <DndContext
      sensors={sensors}
      onDragStart={({ active }) => {
        const post = posts.find((p) => p.id === active.id);
        if (post) setActivePost(post);
      }}
      onDragOver={({ over }) => {
        if (!over) {
          setDragOverDay(null);
          return;
        }
        const data = over.data.current as
          | { year: number; month: number; day: number }
          | undefined;
        if (data && "day" in data) {
          setDragOverDay(data.day);
        }
      }}
      onDragEnd={({ active, over }) => {
        setActivePost(null);
        setDragOverDay(null);
        if (!over) return;
        const overData = over.data.current as
          | { year: number; month: number; day: number }
          | undefined;
        if (!overData || !("day" in overData)) return;
        const { year: y, month: m, day: d } = overData;
        const newDate = dateString(y, m, d);
        onMovePost(active.id as string, newDate);
      }}
    >
      <Card>
        <CardContent className="p-0">
          {/* weekday header */}
          <div className="grid grid-cols-7 border-b">
            {WEEKDAYS.map((d) => (
              <div
                key={d}
                className="py-2 text-center text-xs font-medium text-muted-foreground"
              >
                {d}
              </div>
            ))}
          </div>

          {/* day cells */}
          <div className="grid grid-cols-7">
            {cells.map((day, i) => {
              const dayPosts = day ? postsForDay(day) : [];
              const isToday = isCurrentMonth && day === todayDate;
              const isDragOver = isCurrentMonth && day === dragOverDay;

              return (
                <div
                  key={i}
                  className={`border-b border-r ${
                    i % 7 === 0 ? "border-l" : ""
                  } ${day ? "bg-background" : "bg-muted/30"} ${
                    isDragOver ? "ring-2 ring-primary/30 bg-muted/40" : ""
                  }`}
                >
                  {day && (
                    <DayCell
                      year={year}
                      month={month}
                      day={day}
                      isToday={isToday}
                      isDragOver={isDragOver}
                    >
                      {dayPosts.map((post) => (
                        <DraggablePostCard key={post.id} post={post} />
                      ))}
                    </DayCell>
                  )}
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <DragOverlay>
        {activePost ? (
          <div
            className={`rounded border-l-2 bg-background p-1.5 text-xs shadow-lg ring-2 ring-primary/40 cursor-grabbing ${
              STATUS_BORDER[activePost.status]
            }`}
          >
            <p className="font-medium truncate max-w-[160px]">
              {activePost.title}
            </p>
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}

// ─── Week view ─────────────────────────────────────────────────────────────

function WeekView({
  year,
  month,
  dayOffset,
  posts,
  onMovePost,
}: {
  year: number;
  month: number;
  dayOffset: number;
  posts: Post[];
  onMovePost: (postId: string, newDate: string) => void;
}) {
  const base = new Date(year, month, dayOffset);
  const now = new Date();
  const [activePost, setActivePost] = useState<Post | null>(null);
  const [dragOverDay, setDragOverDay] = useState<number | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
  );

  // Build the 7 days of the week
  const weekDays = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(base);
    d.setDate(d.getDate() + i - base.getDay());
    return d;
  });

  function postsForDay(d: Date): Post[] {
    return posts.filter((p) => p.scheduledAt && isSameDay(p.scheduledAt, d.getFullYear(), d.getMonth(), d.getDate()));
  }

  const isToday = (d: Date) =>
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate();

  return (
    <DndContext
      sensors={sensors}
      onDragStart={({ active }) => {
        const post = posts.find((p) => p.id === active.id);
        if (post) setActivePost(post);
      }}
      onDragOver={({ over }) => {
        if (!over) { setDragOverDay(null); return; }
        const data = over.data.current as { day: number } | undefined;
        if (data && "day" in data) setDragOverDay(data.day);
      }}
      onDragEnd={({ active, over }) => {
        setActivePost(null);
        setDragOverDay(null);
        if (!over) return;
        const overData = over.data.current as { year: number; month: number; day: number } | undefined;
        if (!overData || !("day" in overData)) return;
        const { year: y, month: m, day: d } = overData;
        onMovePost(active.id as string, dateString(y, m, d));
      }}
    >
      <Card>
        <CardContent className="p-0 overflow-x-auto">
          <div className="min-w-[640px]">
            {/* day headers */}
            <div className="grid grid-cols-8 border-b">
              <div className="w-12 border-r p-2 text-xs text-muted-foreground" />
              {weekDays.map((d, i) => (
                <div
                  key={i}
                  className={`flex-1 py-2 text-center text-xs font-medium border-r ${
                    isToday(d)
                      ? "bg-changemaker/10 text-changemaker font-bold"
                      : "text-muted-foreground"
                  }`}
                >
                  <div>{WEEKDAYS[d.getDay()]}</div>
                  <div className="text-sm mt-0.5">{d.getDate()}</div>
                </div>
              ))}
            </div>

            {/* hour grid — simplified: each day column shows post cards stacked */}
            <div className="grid grid-cols-8">
              {/* time labels column */}
              <div className="border-r">
                {["9am", "12pm", "3pm", "6pm"].map((label) => (
                  <div
                    key={label}
                    className="h-16 flex items-center justify-end pr-2 text-[10px] text-muted-foreground border-b"
                  >
                    {label}
                  </div>
                ))}
              </div>

              {/* day columns */}
              {weekDays.map((d, dayIdx) => {
                const dayPosts = postsForDay(d);
                const isDragOver =
                  isToday(d) && dragOverDay === d.getDate();
                return (
                  <div
                    key={dayIdx}
                    className={`border-r last:border-r-0 ${
                      isDragOver ? "bg-muted/40" : ""
                    }`}
                  >
                    {/* hour rows */}
                    {[9, 12, 15, 18].map((hour) => {
                      const { setNodeRef } = useDroppable({
                        id: `week-day-${d.getDate()}-${hour}`,
                        data: { year: d.getFullYear(), month: d.getMonth(), day: d.getDate() },
                      });
                      return (
                        <div
                          key={hour}
                          ref={setNodeRef}
                          className="h-16 border-b p-1 space-y-0.5 overflow-hidden"
                        >
                          {dayPosts
                            .filter((_, pi) => pi % 4 === [9, 12, 15, 18].indexOf(hour))
                            .map((post) => (
                              <DraggablePostCard key={post.id} post={post} />
                            ))}
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </div>
        </CardContent>
      </Card>

      <DragOverlay>
        {activePost ? (
          <div
            className={`rounded border-l-2 bg-background p-1.5 text-xs shadow-lg ring-2 ring-primary/40 cursor-grabbing ${
              STATUS_BORDER[activePost.status]
            }`}
          >
            <p className="font-medium truncate max-w-[120px]">
              {activePost.title}
            </p>
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}

// ─── Main calendar page ─────────────────────────────────────────────────────

export default function CalendarPage() {
  const { posts, updatePost } = useDemo();
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth());
  const [view, setView] = useState<"month" | "week">("month");
  const [weekOffset, setWeekOffset] = useState(0); // 0 = current week

  function prevMonth() {
    if (month === 0) {
      setMonth(11);
      setYear((y) => y - 1);
    } else {
      setMonth((m) => m - 1);
    }
  }

  function nextMonth() {
    if (month === 11) {
      setMonth(0);
      setYear((y) => y + 1);
    } else {
      setMonth((m) => m + 1);
    }
  }

  function prevWeek() {
    setWeekOffset((o) => o - 7);
  }

  function nextWeek() {
    setWeekOffset((o) => o + 7);
  }

  async function handleMovePost(postId: string, newDate: string) {
    // Update locally first
    updatePost(postId, { scheduledAt: newDate });

    // Persist via API
    try {
      await fetch(`/api/posts/${postId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ scheduledAt: newDate }),
      });
    } catch (err) {
      console.error("Failed to persist reschedule:", err);
    }
  }

  const monthLabel = new Date(year, month).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  const weekBase = new Date(year, month, 1 + weekOffset);
  const weekLabel = weekBase.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  const hasPosts = posts.length > 0;

  return (
    <div className="space-y-4">
      {/* header row */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight">Content Calendar</h1>

        <div className="flex items-center gap-2">
          {/* view toggle */}
          <div className="flex items-center border rounded-md overflow-hidden">
            <Button
              variant={view === "month" ? "default" : "ghost"}
              size="sm"
              onClick={() => setView("month")}
              className="rounded-none h-8 px-3 text-xs"
            >
              <LayoutGrid className="h-3 w-3 mr-1" />
              Month
            </Button>
            <Button
              variant={view === "week" ? "default" : "ghost"}
              size="sm"
              onClick={() => setView("week")}
              className="rounded-none h-8 px-3 text-xs"
            >
              <List className="h-3 w-3 mr-1" />
              Week
            </Button>
          </div>

          {/* nav arrows */}
          <Button variant="outline" size="icon-sm" onClick={view === "month" ? prevMonth : prevWeek}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <span className="text-sm font-medium w-44 text-center">
            {view === "month" ? monthLabel : weekLabel}
          </span>
          <Button variant="outline" size="icon-sm" onClick={view === "month" ? nextMonth : nextWeek}>
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* legend */}
      <div className="flex items-center gap-4 text-xs">
        {(["draft", "review", "approved", "published"] as PostStatus[]).map(
          (s) => (
            <div key={s} className="flex items-center gap-1.5">
              <span
                className={`inline-block h-2 w-2 rounded-full ${STATUS_DOT[s]}`}
              />
              <span className="capitalize">{s}</span>
            </div>
          ),
        )}
        <span className="ml-2 text-muted-foreground">· Drag cards to reschedule</span>
      </div>

      {/* calendar views */}
      {!hasPosts ? (
        <Card className="p-12 text-center">
          <Calendar className="h-10 w-10 mx-auto text-muted-foreground mb-3" />
          <p className="text-muted-foreground font-medium">No posts scheduled</p>
          <p className="text-xs text-muted-foreground mt-1">
            Create a post in the Composer to see it here.
          </p>
        </Card>
      ) : view === "month" ? (
        <MonthView
          year={year}
          month={month}
          posts={posts}
          onMovePost={handleMovePost}
        />
      ) : (
        <WeekView
          year={year}
          month={month}
          dayOffset={weekOffset}
          posts={posts}
          onMovePost={handleMovePost}
        />
      )}
    </div>
  );
}