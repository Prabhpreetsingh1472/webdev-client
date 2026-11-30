"use client";
import { create } from "zustand";
import enrollmentsJson from "../database/enrollments.json";

export type Enrollment = { _id: string; user: string; course: string };

type EnrollmentsStore = {
  enrollments: Enrollment[];
  enroll: (userId: string, courseId: string) => void;
  unenroll: (userId: string, courseId: string) => void;
  setEnrollments: (enrollments: Enrollment[]) => void;
};

export const useEnrollmentsStore = create<EnrollmentsStore>((set) => ({
  enrollments: enrollmentsJson,
  enroll: (userId, courseId) =>
    set((state) => ({
      enrollments: [
        ...state.enrollments,
        { _id: crypto.randomUUID(), user: userId, course: courseId },
      ],
    })),
  unenroll: (userId, courseId) =>
    set((state) => ({
      enrollments: state.enrollments.filter(
        (e) => !(e.user === userId && e.course === courseId),
      ),
    })),
  setEnrollments: (enrollments) => set({ enrollments }),
}));

// Small helper so every screen checks enrollment the same way.
export function isEnrolled(
  enrollments: Enrollment[],
  userId: string,
  courseId: string,
) {
  return enrollments.some((e) => e.user === userId && e.course === courseId);
}
