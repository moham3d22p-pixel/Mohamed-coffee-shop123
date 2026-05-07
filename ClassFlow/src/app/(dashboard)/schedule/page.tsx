"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { Plus, Download } from "lucide-react";
import FullCalendarView from "@/components/calendar/FullCalendarView";
import LessonForm from "@/components/lessons/LessonForm";
import type { CreateLessonInput, Lesson } from "@/lib/validations";

export default function SchedulePage() {
  const { data: session } = useSession();
  const [showLessonForm, setShowLessonForm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleCreateLesson = async (data: CreateLessonInput) => {
    setIsSubmitting(true);
    try {
      const response = await fetch("/api/lessons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (result.success) {
        setShowLessonForm(false);
        // Refresh would happen automatically
        window.location.reload();
      } else {
        alert(result.error || "Failed to create lesson");
      }
    } catch (error) {
      console.error("Failed to create lesson:", error);
      alert("Failed to create lesson");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleExportPDF = async () => {
    try {
      const response = await fetch("/api/export?format=pdf", {
        method: "POST",
      });
      
      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "classflow-schedule.pdf";
        a.click();
      }
    } catch (error) {
      console.error("Export failed:", error);
    }
  };

  const handleExportICS = async () => {
    try {
      const response = await fetch("/api/export?format=ics", {
        method: "POST",
      });
      
      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "classflow-schedule.ics";
        a.click();
      }
    } catch (error) {
      console.error("Export failed:", error);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Schedule</h1>
          <p className="text-muted-foreground mt-1">
            Manage your weekly lesson schedule
          </p>
        </div>
        <div className="flex gap-3">
          {/* Export Dropdown */}
          <div className="relative group">
            <button className="flex items-center gap-2 px-4 py-2 border rounded-lg hover:bg-gray-50 transition-colors">
              <Download className="w-4 h-4" />
              Export
            </button>
            <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border hidden group-hover:block z-10">
              <button
                onClick={handleExportPDF}
                className="w-full text-left px-4 py-2 hover:bg-gray-50 rounded-t-lg"
              >
                Export as PDF
              </button>
              <button
                onClick={handleExportICS}
                className="w-full text-left px-4 py-2 hover:bg-gray-50 rounded-b-lg"
              >
                Export as .ics
              </button>
            </div>
          </div>
          
          {/* Add Lesson Button */}
          <button
            onClick={() => setShowLessonForm(true)}
            className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add Lesson
          </button>
        </div>
      </div>

      {/* Calendar */}
      <FullCalendarView
        onEventClick={(lesson: Lesson) => {
          console.log("Clicked lesson:", lesson);
        }}
        onDateSelect={(start: Date, end: Date) => {
          console.log("Selected:", start, end);
        }}
        onEventDrop={(lessonId: string, newStart: Date, newEnd: Date) => {
          console.log("Event dropped:", lessonId, newStart, newEnd);
        }}
      />

      {/* Lesson Form Modal */}
      {showLessonForm && (
        <LessonForm
          onSubmit={handleCreateLesson}
          onClose={() => setShowLessonForm(false)}
          isLoading={isSubmitting}
        />
      )}
    </div>
  );
}

