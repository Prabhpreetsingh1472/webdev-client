"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import CourseCard from "./CourseCard";
import {
  emptyCourse,
  useCoursesStore,
  type Course,
} from "../store/coursesStore";
import { useAccountContext } from "../account/AccountContext";
import * as client from "../courses/client";

async function loadCourses(browsing: boolean) {
  const mine: Course[] = await client.findMyCourses();
  return {
    courses: browsing ? await client.fetchAllCourses() : mine,
    enrolledIds: mine.map((item) => item._id),
  };
}

export default function Dashboard() {
  const { currentUser } = useAccountContext();
  if (!currentUser) return <Link href="/account/signin">Sign in to view courses</Link>;
  return <DashboardCourses key={`${currentUser._id}-${currentUser.role}`} faculty={currentUser.role === "FACULTY"} />;
}

function DashboardCourses({ faculty }: { faculty: boolean }) {
  const courses = useCoursesStore((state) => state.courses);
  const setCourses = useCoursesStore((state) => state.setCourses);
  const [course, setCourse] = useState<Course>(emptyCourse);
  const [enrolledIds, setEnrolledIds] = useState<string[]>([]);
  const [browse, setBrowse] = useState(false);
  const [error, setError] = useState("");
  const browsing = !faculty && browse;
  const [loaded, setLoaded] = useState(false);
  const reload = async () => {
    const data = await loadCourses(browsing);
    setCourses(data.courses);
    setEnrolledIds(data.enrolledIds);
    setError("");
  };

  useEffect(() => {
    let active = true;
    loadCourses(browsing).then((data) => {
      if (!active) return;
      setCourses(data.courses);
      setEnrolledIds(data.enrolledIds);
      setLoaded(true);
      setError("");
    }).catch(() => {
      if (active) setError("Could not load courses.");
    });
    return () => { active = false; };
  }, [browsing, setCourses]);

  const onAddCourse = async () => {
    await client.createCourse(course);
    await reload();
  };

  const onUpdateCourse = async () => {
    await client.updateCourse(course);
    await reload();
  };

  const onDeleteCourse = async (courseId: string) => {
    await client.deleteCourse(courseId);
    await reload();
  };

  const visibleCourses = loaded ? courses : [];

  return (
    <div id="wd-dashboard">
      <h1 id="wd-dashboard-title">Dashboard</h1>
      <hr />
      {error && <p role="alert" className="text-red-700">{error}</p>}
      {faculty && (
        <>
          <h5 className="flex flex-wrap items-center gap-2">
            New Course
            <button
              type="button"
              className="rounded bg-blue-600 px-3 py-1.5 text-sm font-medium text-white"
              id="wd-add-new-course-click"
              onClick={onAddCourse}
            >
              Add
            </button>
            <button
              type="button"
              className="rounded bg-yellow-400 px-3 py-1.5 text-sm font-medium"
              id="wd-update-course-click"
              onClick={onUpdateCourse}
            >
              Update
            </button>
          </h5>
          <input
            className="mb-2 mt-2 block w-full max-w-xl rounded border border-neutral-300 px-3 py-1.5"
            value={course.name}
            onChange={(e) => setCourse({ ...course, name: e.target.value })}
            id="wd-course-name"
          />
          <textarea
            className="mb-3 block w-full max-w-xl rounded border border-neutral-300 px-3 py-1.5"
            rows={3}
            value={course.description}
            onChange={(e) =>
              setCourse({ ...course, description: e.target.value })
            }
            id="wd-course-description"
          />
        </>
      )}
      {!faculty && (
        <button type="button" className="my-3 rounded border px-3 py-1"
          onClick={() => { setLoaded(false); setBrowse(!browse); }}>
          {browse ? "Back to My Courses" : "Browse Courses"}
        </button>
      )}
      <hr />
      <h2 id="wd-dashboard-published">{browsing ? "Available Courses" : "My Courses"} ({visibleCourses.length})</h2>
      <hr />
      <div
        id="wd-dashboard-courses"
        className="grid grid-cols-1 gap-8 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4"
      >
        {visibleCourses.map((c) => (
          <CourseCard
            key={c._id}
            course={c}
            canManage={faculty}
            enrolledIds={enrolledIds}
            onChange={reload}
            onEdit={() => setCourse(c)}
            onDelete={() => onDeleteCourse(c._id)}
          />
        ))}
      </div>
    </div>
  );
}
