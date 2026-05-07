"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { Calendar, Clock, BookOpen, Users, Bell, ArrowRight } from "lucide-react";
import Link from "next/link";
import { formatTime, getShortDayName } from "@/lib/utils";
import type { Lesson } from "@/types";

export default function DashboardPage() {
  const { data: session, status } = useSession();
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (status === "authenticated") {
      fetchLessons();
    }
  }, [status]);

  const fetchLessons = async () => {
    try {
      const response = await fetch("/api/lessons?limit=10");
      const data = await response.json();
      if (data.success) {
        setLessons(data.data);
      }
    } catch (error) {
      console.error("Failed to fetch lessons:", error);
    } finally {
      setIsLoading(false);
    }
  };

  // Get today's day
  const days = ["SUNDAY", "MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY"];
  const today = days[new Date().getDay()];
  const todayLessons = lessons.filter((l) => l.dayOfWeek === today);

  if (status === "loading" || isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (status === "unauthenticated") {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Please sign in to view your dashboard.</p>
        <Link href="/login" className="text-primary hover:underline mt-2 inline-block">
          Sign In
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Welcome Header */}
      <div>
        <h1 className="text-3xl font-bold">
          Welcome back, {session?.user?.name?.split(" ")[0] || "User"}!
        </h1>
        <p className="text-muted-foreground mt-1">
          Here&apos;s what&apos;s happening with your schedule today.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Today's Lessons */}
        <div className="bg-white rounded-xl p-6 shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Today&apos;s Lessons</p>
              <p className="text-3xl font-bold mt-1">{todayLessons.length}</p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <Calendar className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>

        {/* Total Lessons */}
        <div className="bg-white rounded-xl p-6 shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Total Lessons</p>
              <p className="text-3xl font-bold mt-1">{lessons.length}</p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <BookOpen className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>

        {/* This Week */}
        <div className="bg-white rounded-xl p-6 shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">This Week</p>
              <p className="text-3xl font-bold mt-1">
                {lessons.filter((l) => 
                  days.indexOf(l.dayOfWeek) >= new Date().getDay()
                ).length}
              </p>
            </div>
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <Clock className="w-6 h-6 text-purple-600" />
            </div>
          </div>
        </div>

        {/* Upcoming */}
        <div className="bg-white rounded-xl p-6 shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Teachers</p>
              <p className="text-3xl font-bold mt-1">
                {new Set(lessons.map((l) => l.teacherId)).size}
              </p>
            </div>
            <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
              <Users className="w-6 h-6 text-orange-600" />
            </div>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Today's Schedule */}
        <div className="bg-white rounded-xl shadow-sm border">
          <div className="p-6 border-b flex items-center justify-between">
            <h2 className="text-lg font-semibold">Today&apos;s Schedule</h2>
            <Link
              href="/schedule"
              className="text-sm text-primary hover:underline flex items-center gap-1"
            >
              View All <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="p-6">
            {todayLessons.length === 0 ? (
              <div className="text-center py-8">
                <Calendar className="w-12 h-12 text-muted-foreground/50 mx-auto mb-3" />
                <p className="text-muted-foreground">No classes scheduled for today</p>
                <Link
                  href="/schedule"
                  className="text-primary hover:underline text-sm mt-2 inline-block"
                >
                  View full schedule
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {todayLessons
                  .sort((a, b) => a.startTime.localeCompare(b.startTime))
                  .map((lesson) => (
                    <div
                      key={lesson.id}
                      className="flex items-start gap-4 p-3 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      <div
                        className="w-1 h-full rounded-full"
                        style={{ backgroundColor: lesson.color }}
                      />
                      <div className="flex-1">
                        <h3 className="font-medium">{lesson.title}</h3>
                        <p className="text-sm text-muted-foreground">
                          {lesson.subject}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium">
                          {formatTime(lesson.startTime)} - {formatTime(lesson.endTime)}
                        </p>
                        {lesson.room && (
                          <p className="text-xs text-muted-foreground">
                            Room {lesson.room}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </div>
        </div>

        {/* Upcoming Lessons */}
        <div className="bg-white rounded-xl shadow-sm border">
          <div className="p-6 border-b flex items-center justify-between">
            <h2 className="text-lg font-semibold">Upcoming Lessons</h2>
            <Link
              href="/schedule"
              className="text-sm text-primary hover:underline flex items-center gap-1"
            >
              View Calendar <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="p-6">
            {lessons.length === 0 ? (
              <div className="text-center py-8">
                <Bell className="w-12 h-12 text-muted-foreground/50 mx-auto mb-3" />
                <p className="text-muted-foreground">No upcoming lessons</p>
                <Link
                  href="/schedule"
                  className="text-primary hover:underline text-sm mt-2 inline-block"
                >
                  Create your first lesson
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {lessons.slice(0, 5).map((lesson) => (
                  <div
                    key={lesson.id}
                    className="flex items-center gap-4 p-3 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <div
                      className="w-10 h-10 rounded-lg flex items-center justify-center text-white font-medium"
                      style={{ backgroundColor: lesson.color }}
                    >
                      {getShortDayName(lesson.dayOfWeek).slice(0, 2)}
                    </div>
                    <div className="flex-1">
                      <h3 className="font-medium">{lesson.title}</h3>
                      <p className="text-sm text-muted-foreground">
                        {lesson.subject} • {lesson.room || "No room"}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium">
                        {formatTime(lesson.startTime)}
                      </p>
                      <p className="text-xs text-muted-foreground capitalize">
                        {lesson.dayOfWeek.toLowerCase()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-gradient-to-r from-primary to-primary/80 rounded-xl p-6 text-white">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold">Manage Your Schedule</h2>
            <p className="text-primary-foreground/90">
              Add new lessons, export your schedule, or customize your calendar.
            </p>
          </div>
          <div className="flex gap-3">
            <Link
              href="/schedule"
              className="px-4 py-2 bg-white text-primary rounded-lg font-medium hover:bg-gray-100 transition-colors"
            >
              View Calendar
            </Link>
            <Link
              href="/lessons"
              className="px-4 py-2 border border-white/30 rounded-lg font-medium hover:bg-white/10 transition-colors"
            >
              Manage Lessons
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

