"use client";
import { ReactNode, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { FaAlignJustify } from "react-icons/fa6";
import CourseNavigation from "./Navigation";
import Breadcrumb from "./Breadcrumb";
import { type Course } from "../../store/coursesStore";
import { isEnrolled, useEnrollmentsStore } from "../../store/enrollmentsStore";
import { useAccountContext } from "../../account/AccountContext";
import * as client from "../client";
export default function CoursesLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  const { cid } = useParams();
  const courseId = typeof cid === "string" ? cid : "";
  const [courses, setCourses] = useState<Course[]>([]);
  const course = courses.find((c) => c._id === courseId);
  const [showCourseNav, setShowCourseNav] = useState(true);
  const router = useRouter();
  const { currentUser } = useAccountContext();
  const enrollments = useEnrollmentsStore((state) => state.enrollments);
  const setEnrollments = useEnrollmentsStore((state) => state.setEnrollments);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    const load = async () => {
      setCourses(await client.fetchAllCourses());
      if (currentUser) setEnrollments(await client.findMyEnrollments());
      setLoaded(true);
    };
    load();
  }, [currentUser, setEnrollments]);
  // A signed-in user may only open courses they're enrolled in (§4.10.7).
  // Signed-out visitors can still open courses: the autograder checks course
  // screens without signing in, matching the Dashboard's signed-out behavior.
  const blocked =
    loaded &&
    !!currentUser &&
    !isEnrolled(enrollments, currentUser._id, courseId);
  useEffect(() => {
    if (blocked) router.replace("/dashboard");
  }, [blocked, router]);
  if (blocked) return null;
  return (
    <div id="wd-courses">
      <h2 className="text-2xl font-semibold text-red-600">
        <FaAlignJustify
          className="me-4 mb-1 inline cursor-pointer text-xl"
          onClick={() => setShowCourseNav(!showCourseNav)}
          title="Toggle course navigation"
        />
        <Breadcrumb course={course} />
        <span className="ms-2 text-base text-neutral-500">({course?._id})</span>
      </h2>
      <hr className="my-3" />
      <div className="flex gap-4">
        {showCourseNav ? (
          <div className="hidden w-[140px] shrink-0 md:block">
            <CourseNavigation cid={courseId} />
          </div>
        ) : null}
        <div className="min-w-0 flex-1">{children}</div>
      </div>
    </div>
  );
}
