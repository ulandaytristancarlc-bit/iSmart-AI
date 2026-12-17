"use client";

import { useMemo, useState } from "react";
import {
  Activity,
  Archive,
  ArrowDownRight,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Bell,
  BookOpen,
  Brain,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ClipboardCheck,
  Clock3,
  Download,
  FileText,
  LayoutDashboard,
  Lightbulb,
  LockKeyhole,
  LogIn,
  LogOut,
  Moon,
  Sun,
  Menu,
  MessageCircle,
  MoreHorizontal,
  Plus,
  RotateCcw,
  Search,
  Send,
  Settings2,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingUp,
  Users,
  X,
} from "lucide-react";
import {
  FacultySendToSubjectView,
  FacultySubjectsView,
  FacultySubmissionView,
  StudentCourseworkView,
  StudentDashboard,
  StudentSubjectsView,
  gradingPeriods,
  initialCourseItems,
  ismartSubjects,
  type AcademicSubject,
  type CourseItem,
  type GradingPeriod,
  type StudentSubmission,
} from "@/components/ismart-academic-workspaces";
import { CampusStage } from "@/components/landing/campus-stage";
import { LandingReveal } from "@/components/landing/landing-reveal";
import { StudentAIChat } from "@/components/student-ai-chat";
import { FacultyMaterialStudio } from "@/components/ismart-coursework-flows";
import { CourseGuideView } from "@/components/course-guide-view";
import {
  StudentTimetable,
  timetableSeed,
  type TimetableEntry,
} from "@/components/student-timetable";

type Role = "student" | "faculty" | "admin";
type TaskState = "Active" | "In Progress" | "Done";

const roleNav: Record<Role, string[]> = {
  student: [
    "Home",
    "Subjects",
    "Assignments & Tasks",
    "iSmart AI Chat",
    "Study Analytics",
    "Schedule",
    "Messages",
    "Settings",
  ],
  faculty: [
    "Overview",
    "Subjects",
    "Student Study Analytics",
    "AI Classwork Studio",
    "Submissions & Grading",
    "Messages",
    "Settings",
  ],
  admin: [
    "Admin Overview",
    "Subject Codes & Course Directory",
    "User & Role Directory",
    "Admin Settings",
  ],
};

const taskSeed: {
  title: string;
  subject: string;
  due: string;
  state: TaskState;
  opensAt?: string;
  closesAt?: string;
}[] = [
  {
    title: "Database normalization worksheet",
    subject: "CS302 · Database Systems",
    due: "Today, 4:00 PM",
    state: "In Progress",
    opensAt: "2026-12-11T08:00",
    closesAt: "2026-12-14T16:00",
  },
  {
    title: "Review: Network security basics",
    subject: "SEC4A · Cybersecurity",
    due: "Today, 6:00 PM",
    state: "Active",
    opensAt: "2026-12-14T08:00",
    closesAt: "2026-12-14T18:00",
  },
  {
    title: "Submit UI prototype reflection",
    subject: "IT401 · Systems Analysis",
    due: "Tomorrow",
    state: "Active",
    opensAt: "2026-12-15T08:00",
    closesAt: "2026-12-15T23:59",
  },
];

type AdminSubjectRecord = {
  code: string;
  name: string;
  faculty: string;
  enrolled: number;
  status: "Active" | "Inactive";
};
type AdminUserRecord = {
  id: string;
  name: string;
  email?: string;
  role: string;
  details: string;
  status: "Active" | "Pending";
};
const adminSubjectSeed: AdminSubjectRecord[] = [
  {
    code: "CS302",
    name: "Database Systems",
    faculty: "Jamie Dela Cruz",
    enrolled: 32,
    status: "Active",
  },
  {
    code: "IT401",
    name: "Systems Analysis & Design",
    faculty: "Mika Santos",
    enrolled: 28,
    status: "Active",
  },
  {
    code: "SEC4A",
    name: "Cybersecurity Fundamentals",
    faculty: "R. Villanueva",
    enrolled: 25,
    status: "Active",
  },
  {
    code: "MATH204",
    name: "Discrete Mathematics",
    faculty: "A. Fernandez",
    enrolled: 0,
    status: "Inactive",
  },
];
const adminUserSeed: AdminUserRecord[] = [
  {
    id: "u-alex",
    name: "Alex Morgan",
    role: "Student",
    details: "BS Information Technology",
    status: "Active",
  },
  {
    id: "u-jamie",
    name: "Jamie Dela Cruz",
    role: "Faculty",
    details: "College of Information & Computing Studies",
    status: "Active",
  },
  {
    id: "u-mika",
    name: "Mika Santos",
    role: "Student",
    details: "BS Computer Science",
    status: "Active",
  },
  {
    id: "u-admin",
    name: "Campus Admin",
    role: "Administrator",
    details: "Institutional administration",
    status: "Active",
  },
];

const IconMark = ({ small = false }: { small?: boolean }) => (
  <div className={`brand-mark ${small ? "brand-mark-sm" : ""}`}>
    <BookOpen size={small ? 16 : 19} strokeWidth={2.3} />
  </div>
);

function ThemeToggle({
  darkMode,
  onToggle,
}: {
  darkMode: boolean;
  onToggle: () => void;
}) {
  const Icon = darkMode ? Sun : Moon;
  return (
    <button
      type="button"
      className="theme-toggle"
      aria-label={darkMode ? "Switch to light mode" : "Switch to dim mode"}
      aria-pressed={darkMode}
      onClick={onToggle}
    >
      <span className="theme-toggle-icon">
        <Icon size={16} />
      </span>
      <span>{darkMode ? "Light mode" : "Dim mode"}</span>
    </button>
  );
}

export default function Page() {
  const [role, setRole] = useState<Role>("student");
  const [section, setSection] = useState("Home");
  const [view, setView] = useState<"landing" | "app">("landing");
  const [darkMode, setDarkMode] = useState(false);
  const [tasks, setTasks] = useState(taskSeed);
  const [filter, setFilter] = useState("All");
  const [period, setPeriod] = useState<GradingPeriod>("Prelim");
  const [subjectTab, setSubjectTab] = useState("Lecture documents");
  const [subjectCode, setSubjectCode] = useState("");
  const [joined, setJoined] = useState<string[]>(["CS302", "IT401", "SEC4A"]);
  const [focus, setFocus] = useState(false);
  const [focusTime, setFocusTime] = useState(30);
  const [studyTool, setStudyTool] = useState("AI summary");
  const [pdfName, setPdfName] = useState("");
  const [schedule, setSchedule] = useState<TimetableEntry[]>(timetableSeed);
  const [subjectFocus, setSubjectFocus] = useState<string | null>(null);
  const [openCourseworkId, setOpenCourseworkId] = useState<string | null>(null);
  const [remindersEnabled, setRemindersEnabled] = useState(true);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [notice, setNotice] = useState("");
  const [checkedIn, setCheckedIn] = useState(false);
  const [message, setMessage] = useState("");
  const [sentMessages, setSentMessages] = useState<Record<string, string[]>>({});
  const [faq, setFaq] = useState<number | null>(0);
  const [studioMode, setStudioMode] = useState("Build a learning module");
  const [generated, setGenerated] = useState(false);
  const [riskFilter, setRiskFilter] = useState("All");
  const [selectedChannel, setSelectedChannel] = useState("#general");
  const [settingsSaved, setSettingsSaved] = useState(false);
  const [courseItems, setCourseItems] =
    useState<CourseItem[]>(initialCourseItems);
  const [pendingCourseDraft, setPendingCourseDraft] = useState<
    Omit<CourseItem, "id" | "status"> | null
  >(null);
  const [studentSubmissions, setStudentSubmissions] = useState<
    StudentSubmission[]
  >([]);
  const [adminSubjects, setAdminSubjects] =
    useState<AdminSubjectRecord[]>(adminSubjectSeed);
  const [adminUsers, setAdminUsers] =
    useState<AdminUserRecord[]>(adminUserSeed);
  const [activeSubjectCode, setActiveSubjectCode] = useState("CS302");
  const [archivedSubjectCodes, setArchivedSubjectCodes] = useState<string[]>([]);
  const studentArchivedCodes = archivedSubjectCodes;
  const availableSubjects: AcademicSubject[] = [
    ...ismartSubjects,
    ...adminSubjects
      .filter((subject) => !ismartSubjects.some((known) => known.code === subject.code))
      .map((subject, index) => ({
        code: subject.code,
        name: subject.name,
        instructor: subject.faculty,
        section: "Course directory",
        progress: 0,
        tint: (["sky", "mint", "sand", "lavender"] as const)[index % 4],
      })),
  ];
  const [studioSubjectCode, setStudioSubjectCode] = useState("CS302");
  const [studioPeriod, setStudioPeriod] = useState<GradingPeriod>("Prelim");

  const showNotice = (text: string) => {
    setNotice(text);
    window.setTimeout(() => setNotice(""), 2800);
  };
  const enterApp = (nextRole: Role) => {
    setRole(nextRole);
    setSection(roleNav[nextRole][0]);
    setView("app");
    setMobileMenu(false);
  };
  const changeRole = (nextRole: Role) => {
    setRole(nextRole);
    setSection(roleNav[nextRole][0]);
  };
  const visibleTasks = useMemo(
    () => tasks.filter((task) => filter === "All" || task.state === filter),
    [filter, tasks],
  );
  const taskCount = (state: string) =>
    tasks.filter((task) => state === "All" || task.state === state).length;

  const toggleTask = (selected: { title: string; due: string }) =>
    setTasks((current) =>
      current.map((task) =>
        task.title === selected.title && task.due === selected.due
          ? { ...task, state: task.state === "Done" ? "Active" : "Done" }
          : task,
      ),
    );
  const joinSubject = () => {
    const code = subjectCode.trim().toUpperCase();
    if (!code) return;
    const subject = availableSubjects.find((item) => item.code === code);
    if (!subject) {
      showNotice("We couldn't find that active subject code. Check the code and try again.");
      return;
    }
    if (studentArchivedCodes.includes(code)) {
      showNotice("This subject is archived and can't be joined right now.");
      return;
    }
    if (adminSubjects.some((entry) => entry.code === code && entry.status === "Inactive")) {
      showNotice("This subject is inactive and can't be joined right now.");
      return;
    }
    if (joined.includes(code)) {
      showNotice(`${code} is already in your subjects.`);
      return;
    }
    setJoined((current) => [...current, code]);
    setActiveSubjectCode(code);
    setSubjectCode("");
    showNotice(`${subject.name} (${code}) added to your subjects.`);
  };
  const sendMessage = () => {
    if (message.trim()) {
      setSentMessages((current) => ({
        ...current,
        [selectedChannel]: [...(current[selectedChannel] ?? []), message.trim()],
      }));
      setMessage("");
    }
  };
  const saveSchedule = (next: TimetableEntry[]) => {
    setSchedule(next);
    showNotice("Timetable saved for this preview session.");
  };
  const saveCourseDraft = (draft: Omit<CourseItem, "id" | "status">) => {
    setCourseItems((current) => [
      { ...draft, id: crypto.randomUUID(), status: "Draft" },
      ...current,
    ]);
    showNotice("Draft saved under its subject and grading period.");
  };
  const publishCourseItem = (draft: Omit<CourseItem, "id" | "status">) => {
    setCourseItems((current) => [
      { ...draft, id: crypto.randomUUID(), status: "Published" },
      ...current,
    ]);
    showNotice("Published to the matching student subject and period.");
  };
  const publishExistingDraft = (itemId: string) => {
    setCourseItems((current) =>
      current.map((item) =>
        item.id === itemId ? { ...item, status: "Published" } : item,
      ),
    );
    showNotice("Draft published to the student portal.");
  };
  const updateCourseItem = (itemId: string, updates: Partial<CourseItem>) => {
    setCourseItems((current) => current.map((item) => item.id === itemId ? { ...item, ...updates } : item));
    showNotice("Module changes saved for this preview session.");
  };
  const submitCoursework = (
    item: CourseItem,
    score: number | undefined,
    response: string,
  ) => {
    const submission: StudentSubmission = {
      id: crypto.randomUUID(),
      itemId: item.id,
      title: item.title,
      subjectCode: item.subjectCode,
      period: item.period,
      kind: item.kind === "AI Quiz" ? "AI Quiz" : "Assignment",
      submittedAt: "Just now",
      score,
      status: "Needs review",
      response,
    };
    setStudentSubmissions((current) => [submission, ...current]);
    if (item.legacyTaskTitle)
      setTasks((current) =>
        current.map((task) =>
          task.title === item.legacyTaskTitle
            ? { ...task, state: "Done" }
            : task,
        ),
      );
    showNotice("Submitted to Faculty Submissions & Grading in this preview.");
  };
  const reviewStudentSubmission = (
    submissionId: string,
    score: number,
    feedback: string,
  ) => {
    setStudentSubmissions((current) =>
      current.map((item) =>
        item.id === submissionId
          ? { ...item, score, feedback, status: "Reviewed" }
          : item,
      ),
    );
    showNotice("Grade and feedback returned to the student preview.");
  };
  const toggleSubjectArchive = (code: string) => {
    const currentlyArchived = archivedSubjectCodes.includes(code);
    setArchivedSubjectCodes((current) => currentlyArchived
      ? current.filter((item) => item !== code)
      : [...current, code]);
    showNotice(`${code} ${currentlyArchived ? "restored to" : "moved to"} archived subjects.`);
  };
  const addAdminSubject = (
    subject: Omit<AdminSubjectRecord, "enrolled" | "status">,
  ) => {
    const code = subject.code.trim().toUpperCase();
    if (!subject.name.trim() || !code) return;
    if (adminSubjects.some((item) => item.code === code)) {
      showNotice("That subject code is already in use.");
      return;
    }
    setAdminSubjects((current) => [
      { ...subject, code, enrolled: 0, status: "Active" },
      ...current,
    ]);
    showNotice(`${code} subject created for this preview.`);
  };
  const inviteAdminUser = (user: Omit<AdminUserRecord, "id" | "status">) => {
    setAdminUsers((current) => [
      { ...user, id: crypto.randomUUID(), status: "Pending" },
      ...current,
    ]);
    showNotice(`${user.name} added as a preview invitation.`);
  };
  const removeAdminUser = (userId: string) => {
    setAdminUsers((current) => current.filter((user) => user.id !== userId));
    showNotice("User removed from this preview directory.");
  };

  if (view === "landing")
    return (
      <main className={`landing-shell ${darkMode ? "theme-dark" : ""}`}>
        <LandingReveal />
        <header className="marketing-nav">
          <a className="brand" href="#top" aria-label="iSmart home">
            <IconMark />
            <span>
              <b>iSmart</b>
            </span>
          </a>
          <nav className="marketing-links" aria-label="Main navigation">
            <a href="#platform">Platform</a>
            <a href="#approach">Our approach</a>
            <a href="#responsible">Responsible AI</a>
          </nav>
          <div className="nav-actions">
            <ThemeToggle
              darkMode={darkMode}
              onToggle={() => setDarkMode((value) => !value)}
            />
            <button
              className="button button-primary button-sm"
              onClick={() => enterApp("student")}
            >
              Open iSmart <ArrowRight size={15} />
            </button>
          </div>
        </header>
        <section className="hero" id="top">
          <div className="hero-copy">
            <div className="eyebrow">
              <span className="eyebrow-dot" /> A CALMER WAY TO LEARN
            </div>
            <h1>
              Make room for
              <br />
              <span>better learning.</span>
            </h1>
            <p className="hero-lede">
              Classes, coursework, and study tools—together in one clear campus
              home.
            </p>
            <div className="hero-buttons">
              <a className="button button-outline" href="#platform">
                Explore the platform <ArrowRight size={16} />
              </a>
            </div>
            <div className="hero-note">
              <ShieldCheck size={15} />
              <span>Study a little easier, every day</span>
            </div>
          </div>
          <div
            className="preview-wrap"
            aria-label="Interactive campus dashboard preview"
          >
            <div className="preview-topline">
              <div className="window-dots">
                <i />
                <i />
                <i />
              </div>
              <span>ismart.academy</span>
              <button
                onClick={() => enterApp(role)}
                aria-label="Open interactive dashboard"
              >
                <ArrowUpRight size={15} />
              </button>
            </div>
            <div className="preview-app">
              <aside className="preview-side">
                <IconMark small />
                <div className="preview-side-active">
                  <LayoutDashboard size={15} />
                </div>
                <BookOpen size={15} />
                <CalendarDays size={15} />
                <MessageCircle size={15} />
              </aside>
              <div className="preview-content">
                <div className="preview-heading">
                  <div>
                    <span className="mini-label">MONDAY, DECEMBER 14</span>
                    <h3>Good morning, Alex</h3>
                  </div>
                  <div className="preview-avatar">A</div>
                </div>
                <div className="preview-focus">
                  <div className="focus-orbit">
                    <Brain size={23} />
                  </div>
                  <div>
                    <span>YOUR STUDY PATH</span>
                    <b>Ready for a focused session?</b>
                    <small>
                      One quick review could make all the difference.
                    </small>
                  </div>
                  <ChevronRight size={17} />
                </div>
                <div className="preview-metrics">
                  <div>
                    <span>ACTIVE TASKS</span>
                    <b>4</b>
                    <small>2 due today</small>
                  </div>
                  <div>
                    <span>STUDY STREAK</span>
                    <b>
                      6 <small>days</small>
                    </b>
                    <small>Keep your rhythm</small>
                  </div>
                  <div>
                    <span>AVG. SCORE</span>
                    <b>
                      86<span>%</span>
                    </b>
                    <small>Across 3 subjects</small>
                  </div>
                </div>
                <div className="preview-bottom">
                  <div className="preview-streak">
                    <span>WEEKLY FOCUS</span>
                    <div className="bars">
                      <i />
                      <i />
                      <i />
                      <i />
                      <i />
                      <i />
                      <i />
                    </div>
                    <small>You're building a good habit.</small>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="hero-foot">
            <span>MADE FOR EVERYDAY LEARNING</span>
            <span>
              STUDY TOOLS <i /> CLASS MATERIALS <i /> MORE TIME TO LEARN
            </span>
          </div>
        </section>
        <CampusStage />
        <section className="platform-section" id="platform">
          <div className="section-intro" data-reveal="up">
            <span className="eyebrow">A MORE CONNECTED CAMPUS</span>
            <h2>Everything in its right place.</h2>
            <p>
              Classwork, study help, and your next step—all together.
            </p>
          </div>
          <div className="feature-grid">
            <article className="feature-card feature-wide" data-reveal="left">
              <div className="feature-icon">
                <Target size={20} />
              </div>
              <span className="mini-label">FOR STUDENTS</span>
              <h3>A study plan that meets you where you are.</h3>
              <p>
                See your next steps, revisit tricky concepts, and build a study
                rhythm that feels sustainable.
              </p>
              <div className="path-visual">
                <div>
                  <span>YOUR LEARNING PATH</span>
                  <div className="path-track">
                    <i />
                    <i />
                    <i />
                    <i />
                  </div>
                  <small>
                    Foundations <b>In progress</b> Next up: practice
                  </small>
                </div>
              </div>
            </article>
            <article
              className="feature-card"
              data-reveal="up"
              data-reveal-delay="1"
            >
              <div className="feature-icon">
                <Sparkles size={20} />
              </div>
              <span className="mini-label">FOR FACULTY</span>
              <h3>Less prep. More time to teach.</h3>
              <p>
                Build study materials, spot learning gaps, and return feedback
                in one focused workspace.
              </p>
            </article>
            <article
              className="feature-card"
              data-reveal="right"
              data-reveal-delay="2"
            >
              <div className="feature-icon">
                <Activity size={20} />
              </div>
              <span className="mini-label">FOR ADMIN</span>
              <h3>See the campus, not just the numbers.</h3>
              <p>
                Manage course access and understand engagement with thoughtful,
                privacy-aware insights.
              </p>
            </article>
          </div>
        </section>
        <section className="approach-section" id="approach">
          <div data-reveal="left">
            <span className="eyebrow">A LITTLE HELP, WHEN YOU NEED IT</span>
            <h2>
              Study at your pace,
              <br />
              with support along the way.
            </h2>
            <p>
              Ask about a tricky idea, make a plan for the week, or find your next class task without the extra digging.
            </p>
            <div className="approach-tags">
              <span>Understand a lesson</span>
              <span>Plan a study session</span>
              <span>Practice with confidence</span>
            </div>
          </div>
          <div className="ipo-flow" data-reveal="right" data-reveal-delay="1">
            <div className="ipo-card">
              <span>INPUT</span>
              <strong>What learners need</strong>
              <p>
                Student requirements, class materials, activity data, and
                evaluation instruments.
              </p>
            </div>
            <div className="ipo-arrow">
              <ArrowRight size={16} />
            </div>
            <div className="ipo-card">
              <span>PROCESS</span>
              <strong>Build &amp; refine</strong>
              <p>
                Plan, integrate AI and analytics, test with care, then refine
                from feedback.
              </p>
            </div>
            <div className="ipo-arrow">
              <ArrowRight size={16} />
            </div>
            <div className="ipo-card">
              <span>OUTPUT</span>
              <strong>Useful learning tools</strong>
              <p>
                An integrated platform evaluated for usability and
                acceptability.
              </p>
            </div>
            <div className="feedback-loop">
              <ArrowDownRight size={15} />
              <span>Community feedback returns to the next cycle</span>
              <ArrowLeft size={15} />
            </div>
          </div>
        </section>
        <section className="responsible-section" id="responsible">
          <div className="responsible-icon" data-reveal="up">
            <ShieldCheck size={23} />
          </div>
          <div data-reveal="left">
            <span className="eyebrow">RESPONSIBLE BY DESIGN</span>
            <h2>
              Support learning.
              <br />
              Respect its boundaries.
            </h2>
            <p>
              A capstone preview for Calasiao Educational Center, iSmart
              supports study without replacing teachers, grading, or independent
              thinking.
            </p>
            <div className="guardrail-list">
              <span>
                <Check size={14} /> Learning support, not autonomous teaching
              </span>
              <span>
                <Check size={14} /> In-app academic data only
              </span>
              <span>
                <Check size={14} /> No emotional AI or off-app tracking
              </span>
              <span>
                <Check size={14} /> No plagiarism or cheating facilitation
              </span>
            </div>
          </div>
          <div
            className="ethics-note"
            data-reveal="right"
            data-reveal-delay="1"
          >
            <LockKeyhole size={17} />
            <b>For any research evaluation</b>
            <p>
              Participation is voluntary and informed. Responses stay
              confidential, data is protected, and AI outputs are reviewed
              responsibly.
            </p>
            <div>
              <span>SUS usability score</span>
              <span>Weighted-mean acceptability</span>
            </div>
          </div>
        </section>
        <section className="faq-section">
          <div data-reveal="left">
            <span className="eyebrow">GOOD TO KNOW</span>
            <h2>Questions, answered.</h2>
            <p>A little clarity goes a long way.</p>
          </div>
          <div className="faq-list" data-reveal="right" data-reveal-delay="1">
            {[
              [
                "Who is iSmart designed for?",
                "Students, faculty, and administrators at Calasiao Educational Center.",
              ],
              [
                "How does the study path work?",
                "In-app study signals suggest topics to review. They are guidance—not judgments about a student.",
              ],
              [
                "Does AI grade student work or replace teachers?",
                "No. Teachers review learning materials, AI drafts, and all official grades.",
              ],
              [
                "How is research evaluation handled?",
                "Research participation is voluntary. Evaluation follows informed consent, confidentiality, and responsible AI practices.",
              ],
            ].map(([question, answer], index) => (
              <button
                className={`faq-item ${faq === index ? "open" : ""}`}
                key={question}
                onClick={() => setFaq(faq === index ? null : index)}
              >
                <span>
                  {question}
                  <ChevronDown size={17} />
                </span>
                {faq === index && <p>{answer}</p>}
              </button>
            ))}
          </div>
        </section>
        <footer className="landing-footer">
          <a className="brand" href="#top">
            <IconMark />
            <span>
              <b>iSmart</b>
            </span>
          </a>
          <span>A calmer place for class and study.</span>
          <a className="text-button" href="#top">
            Back to top <ArrowUpRight size={14} />
          </a>
        </footer>
      </main>
    );

  const nav = roleNav[role];
  const roleName =
    role === "student"
      ? "Student workspace"
      : role === "faculty"
        ? "Faculty workspace"
        : "Campus administration";
  const initials = role === "student" ? "AM" : role === "faculty" ? "JD" : "AD";

  return (
    <main
      className={`workspace-shell ${darkMode ? "theme-dark" : ""} ${section === "Messages" ? "messages-fullscreen" : ""} ${role === "student" && section === "iSmart AI Chat" ? "ai-chat-fullscreen" : ""}`}
    >
      <aside className={`app-sidebar ${mobileMenu ? "sidebar-open" : ""}`}>
        <div className="sidebar-brand">
          <IconMark />
          <span>
            <b>iSmart</b>
          </span>
          <button
            className="mobile-close"
            onClick={() => setMobileMenu(false)}
            aria-label="Close navigation"
          >
            <X size={17} />
          </button>
        </div>
        <button
          className="role-switcher"
          onClick={() => {
            const next =
              role === "student"
                ? "faculty"
                : role === "faculty"
                  ? "admin"
                  : "student";
            changeRole(next);
          }}
        >
          <span className="role-avatar">{initials}</span>
          <span>
            <b>
              {role === "student"
                ? "Alex Morgan"
                : role === "faculty"
                  ? "Jamie Dela Cruz"
                  : "Campus Admin"}
            </b>
            <small>{roleName}</small>
          </span>
          <MoreHorizontal size={17} />
        </button>
        <div className="sidebar-label">WORKSPACE</div>
        <nav className="side-nav" aria-label="Workspace sections">
          {nav.map((item, index) => {
            const icons =
              role === "student"
                ? [
                    LayoutDashboard,
                    BookOpen,
                    ClipboardCheck,
                    Sparkles,
                    Activity,
                    CalendarDays,
                    MessageCircle,
                    Settings2,
                  ]
                : role === "faculty"
                  ? [
                      LayoutDashboard,
                      BookOpen,
                      TrendingUp,
                      Sparkles,
                      ClipboardCheck,
                      MessageCircle,
                      Settings2,
                    ]
                  : [LayoutDashboard, BookOpen, Users, Settings2];
            const NavIcon = icons[index];
            return (
              <button
                key={item}
                className={`side-nav-item ${section === item ? "active" : ""}`}
                onClick={() => {
                  setSection(item);
                  setSubjectFocus(null);
                  setOpenCourseworkId(null);
                  setMobileMenu(false);
                }}
              >
                <NavIcon size={17} />
                <span>{item}</span>
                {item === "Messages" && <i className="nav-unread" />}
              </button>
            );
          })}
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-sdg">
            <span>SDG 4</span>
            <b>
              Quality education,
              <br />
              within reach.
            </b>
            <div className="sdg-progress">
              <i />
            </div>
            <small>Learning for everyone</small>
          </div>
          <button
            className="sidebar-logout"
            onClick={() => {
              setView("landing");
              setRole("student");
              setSection("Home");
              setMobileMenu(false);
            }}
          >
            <LogOut size={15} /> Log out
          </button>
        </div>
      </aside>
      <section className="app-main">
        <header className="app-topbar">
          {section === "Messages" || (role === "student" && section === "iSmart AI Chat") ? (
            <button
              className="messages-back-button"
              onClick={() =>
                setSection(
                  role === "student"
                    ? "Home"
                    : role === "faculty"
                      ? "Overview"
                      : "Admin Overview",
                )
              }
              aria-label="Back to dashboard"
            >
              <ArrowLeft size={18} />
              <span>Back</span>
            </button>
          ) : (
            <button
              className="mobile-menu-button"
              onClick={() => setMobileMenu(true)}
              aria-label="Open navigation"
            >
              <Menu size={19} />
            </button>
          )}
          <div className="breadcrumb">
            <span>iSmart</span>
            <ChevronRight size={14} />
            <b>{section}</b>
          </div>
          <div className="topbar-actions">
            <button
              className="topbar-icon"
              aria-label="Search"
              onClick={() => showNotice("Search is ready for this prototype.")}
            >
              <Search size={17} />
            </button>
            <button
              className="topbar-icon notification-button"
              aria-label="Notifications"
              onClick={() =>
                showNotice("You’re all caught up on notifications.")
              }
            >
              <Bell size={17} />
              <i />
            </button>
            <ThemeToggle
              darkMode={darkMode}
              onToggle={() => setDarkMode((value) => !value)}
            />
            <div className="topbar-divider" />
            <div className="topbar-user">
              <span className="role-avatar">{initials}</span>
              <span>
                <b>
                  {role === "student"
                    ? "Alex Morgan"
                    : role === "faculty"
                      ? "Jamie Dela Cruz"
                      : "Campus Admin"}
                </b>
                <small>
                  {role === "student"
                    ? "BS Information Technology"
                    : role === "faculty"
                      ? "College of Information & Computing"
                      : "Calasiao Educational Center"}
                </small>
              </span>
              <ChevronDown size={14} />
            </div>
          </div>
        </header>
        <div className="workspace-content">
          {section !== "Messages" && !(role === "student" && section === "iSmart AI Chat") && <div className="page-heading">
            <div>
              <span className="eyebrow">
                {role === "student"
                  ? "YOUR CLASSES"
                  : role === "faculty"
                    ? "YOUR TEACHING SPACE"
                    : "CAMPUS MANAGEMENT"}
              </span>
              <h1>
                {section === "Home"
                  ? "Good morning, Alex."
                  : section === "Overview"
                    ? "Good morning, Jamie."
                    : section === "Admin Overview"
                      ? "Campus at a glance."
                      : section}
              </h1>
              <p>
                {section === "Home"
                  ? "A fresh week, a little progress at a time."
                  : section === "Overview"
                    ? "Your classes, your insights, all in one place."
                    : section === "Admin Overview"
                      ? "A thoughtful overview of learning across CEC."
                      : section === "Tasks"
                        ? "Keep the next right thing in view."
                        : "Your campus workspace, built for better learning."}
              </p>
            </div>
            <div className="heading-right">
              <span className="date-chip">
                <CalendarDays size={14} /> Monday, December 14
              </span>
            </div>
          </div>}
          {role === "student" && (
            <StudentContent
              section={section}
              tasks={tasks}
              visibleTasks={visibleTasks}
              filter={filter}
              setFilter={setFilter}
              taskCount={taskCount}
              toggleTask={toggleTask}
              setSection={setSection}
              joined={joined}
              subjectCode={subjectCode}
              setSubjectCode={setSubjectCode}
              joinSubject={joinSubject}
              period={period}
              setPeriod={setPeriod}
              subjectTab={subjectTab}
              setSubjectTab={setSubjectTab}
              setFocus={setFocus}
              setFocusTime={setFocusTime}
              checkedIn={checkedIn}
              setCheckedIn={setCheckedIn}
              selectedChannel={selectedChannel}
              setSelectedChannel={setSelectedChannel}
              message={message}
              setMessage={setMessage}
              sendMessage={sendMessage}
              sentMessages={sentMessages}
              settingsSaved={settingsSaved}
              setSettingsSaved={setSettingsSaved}
              showNotice={showNotice}
              studioMode={studioMode}
              setStudioMode={setStudioMode}
              schedule={schedule}
              saveSchedule={saveSchedule}
              subjectFocus={subjectFocus}
              setSubjectFocus={setSubjectFocus}
              openCourseworkId={openCourseworkId}
              setOpenCourseworkId={setOpenCourseworkId}
              remindersEnabled={remindersEnabled}
              setRemindersEnabled={setRemindersEnabled}
              pdfName={pdfName}
              setPdfName={setPdfName}
              studyTool={studyTool}
              setStudyTool={setStudyTool}
              courseItems={courseItems}
  studentSubmissions={studentSubmissions}
              availableSubjects={availableSubjects}
              archivedSubjectCodes={studentArchivedCodes}
  activeSubjectCode={activeSubjectCode}
              setActiveSubjectCode={setActiveSubjectCode}
              submitCoursework={submitCoursework}
            />
          )}
          {role === "faculty" && (
            <FacultyContent
              section={section}
              setSection={setSection}
              generated={generated}
              setGenerated={setGenerated}
              riskFilter={riskFilter}
              setRiskFilter={setRiskFilter}
              showNotice={showNotice}
              selectedChannel={selectedChannel}
              setSelectedChannel={setSelectedChannel}
              message={message}
              setMessage={setMessage}
              sendMessage={sendMessage}
              sentMessages={sentMessages}
              settingsSaved={settingsSaved}
              setSettingsSaved={setSettingsSaved}
              studioMode={studioMode}
              setStudioMode={setStudioMode}
              courseItems={courseItems}
              additionalSubjects={availableSubjects.filter((subject) => !ismartSubjects.some((known) => known.code === subject.code))}
              archivedSubjectCodes={archivedSubjectCodes}
              setArchivedSubjectCodes={setArchivedSubjectCodes}
              selectedSubjectCode={activeSubjectCode}
              setSelectedSubjectCode={setActiveSubjectCode}
              period={period}
              setPeriod={setPeriod}
              studioSubjectCode={studioSubjectCode}
              studioPeriod={studioPeriod}
              setStudioSubjectCode={setStudioSubjectCode}
              setStudioPeriod={setStudioPeriod}
              saveCourseDraft={saveCourseDraft}
              publishCourseItem={publishCourseItem}
              updateCourseItem={updateCourseItem}
              publishExistingDraft={publishExistingDraft}
              studentSubmissions={studentSubmissions}
              reviewStudentSubmission={reviewStudentSubmission}
              pendingCourseDraft={pendingCourseDraft}
              setPendingCourseDraft={setPendingCourseDraft}
            />
          )}
          {role === "admin" && (
            <AdminContent
              section={section}
              showNotice={showNotice}
              settingsSaved={settingsSaved}
              setSettingsSaved={setSettingsSaved}
              adminUsers={adminUsers}
              onInviteUser={inviteAdminUser}
              onRemoveUser={removeAdminUser}
              adminSubjects={adminSubjects}
              onAddSubject={addAdminSubject}
              archivedSubjectCodes={archivedSubjectCodes}
              toggleSubjectArchive={toggleSubjectArchive}
            />
          )}
          <footer className="app-footer">
            <span>
              iSmart <i>·</i> Learning, together
            </span>
            <button
              onClick={() =>
                setSection(
                  role === "student"
                    ? "Settings"
                    : role === "faculty"
                      ? "Settings"
                      : "Admin Settings",
                )
              }
            >
              Responsible use &amp; privacy <ShieldCheck size={13} />
            </button>
          </footer>
        </div>
      </section>
      {notice && (
        <div className="toast-note" role="status">
          <CheckCircle2 size={17} />
          {notice}
        </div>
      )}
      {focus && (
        <div
          className="modal-scrim"
          role="presentation"
          onClick={() => setFocus(false)}
        >
          <section
            className="focus-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="focus-title"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="modal-close"
              onClick={() => setFocus(false)}
              aria-label="Close focus timer"
            >
              <X size={17} />
            </button>
            <div className="login-symbol">
              <Clock3 size={22} />
            </div>
            <span className="eyebrow">A LITTLE FOCUS GOES A LONG WAY</span>
            <h2 id="focus-title">Settle in and begin.</h2>
            <p>
              Choose a gentle focus session. You can pause or stop whenever you
              need.
            </p>
            <label className="timer-range">
              <span>Session length</span>
              <strong>
                {focusTime < 60
                  ? `${focusTime} minutes`
                  : focusTime === 60
                    ? "1 hour"
                    : `${Math.floor(focusTime / 60)} hr ${focusTime % 60} min`}
              </strong>
              <input
                type="range"
                min={30}
                max={120}
                step={5}
                value={focusTime}
                onChange={(event) => setFocusTime(Number(event.target.value))}
                aria-label="Focus session duration, 30 minutes to 2 hours"
              />
              <small>
                <span>30 minutes</span>
                <span>2 hours</span>
              </small>
            </label>
            <div className="timer-face">
              {String(Math.floor(focusTime / 60)).padStart(2, "0")}:
              {String(focusTime % 60).padStart(2, "0")}
            </div>
            <button
              className="button button-primary login-submit"
              onClick={() => {
                setFocus(false);
                showNotice(`${focusTime}-minute focus session started.`);
              }}
            >
              Start focus session <ArrowRight size={16} />
            </button>
            <small className="timer-footnote">
              This timer supports your study habits. Take breaks when you need
              them.
            </small>
          </section>
        </div>
      )}
    </main>
  );
}

function StudentContent({
  section,
  tasks,
  visibleTasks,
  filter,
  setFilter,
  taskCount,
  toggleTask,
  setSection,
  joined,
  subjectCode,
  setSubjectCode,
  joinSubject,
  period,
  setPeriod,
  subjectTab,
  setSubjectTab,
  setFocus,
  setFocusTime,
  checkedIn,
  setCheckedIn,
  selectedChannel,
  setSelectedChannel,
  message,
  setMessage,
  sendMessage,
  sentMessages,
  settingsSaved,
  setSettingsSaved,
  showNotice,
  studioMode,
  setStudioMode,
  schedule,
  saveSchedule,
  subjectFocus,
  setSubjectFocus,
  availableSubjects,
  archivedSubjectCodes,
  openCourseworkId,
  setOpenCourseworkId,
  remindersEnabled,
  setRemindersEnabled,
  pdfName,
  setPdfName,
  studyTool,
  setStudyTool,
  courseItems,
  studentSubmissions,
  activeSubjectCode,
  setActiveSubjectCode,
  submitCoursework,
}: any) {
  if (section === "Home")
    return (
      <StudentDashboard
        joined={joined}
        tasks={tasks}
        courseItems={courseItems}
        onNavigate={(target: string, code?: string, itemId?: string) => {
          if (code) setActiveSubjectCode(code);
          setSubjectFocus(target === "Subjects" && code ? code : null);
          setOpenCourseworkId(itemId ?? null);
          setSection(target);
        }}
      />
    );
  if (section === "Home legacy")
    return (
      <div className="dashboard-grid">
        <section className="daily-prompt">
          <div className="prompt-icon">
            <Lightbulb size={18} />
          </div>
          <div>
            <span>YOUR DAILY STUDY PROMPT</span>
            <p>
              Small, steady steps add up. What’s one thing you’d like to
              understand better today?
            </p>
          </div>
          <button onClick={() => setSection("iSmart AI Chat")}>
            Ask your tutor <ArrowRight size={15} />
          </button>
        </section>
        <div className="metric-row">
          <Metric
            title="ACTIVE TASKS"
            value={String(taskCount("Active") + taskCount("In Progress"))}
            detail="2 need your attention"
            icon={<ClipboardCheck size={17} />}
          />
          <Metric
            title="STUDY STREAK"
            value="6 days"
            detail="A lovely rhythm"
            icon={<TrendingUp size={17} />}
          />
          <Metric
            title="AVERAGE SCORE"
            value="86%"
            detail="Across 3 subjects"
            icon={<Target size={17} />}
          />
        </div>
        <section className="learning-path panel-card">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">STUDY ANALYTICS</span>
              <h2>Learning signals, at a glance.</h2>
              <p>Predictive guidance from your in-app study activity.</p>
            </div>
            <button
              className="subtle-button"
              onClick={() => setSection("Study Analytics")}
            >
              View Study Analytics <ArrowRight size={14} />
            </button>
          </div>
          <div className="path-summary">
            <div className="path-badge">
              <Brain size={21} />
            </div>
            <div>
              <b>Database normalization could use one more look.</b>
              <p>
                Your recent quiz and review activity suggest a short recap may
                help before your next practice.
              </p>
              <span className="signal-chip">
                <span /> Based on your study activity
              </span>
            </div>
          </div>
          <div className="path-actions">
            <button
              className="button button-primary button-sm"
              onClick={() => {
                setSection("iSmart AI Chat");
                showNotice("Your targeted review is ready to explore.");
              }}
            >
              <Target size={15} /> Start target review
            </button>
            <span>
              <LockKeyhole size={13} /> You’re in control of your learning
            </span>
          </div>
        </section>
        <section className="tasks-panel panel-card">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">THE NEXT RIGHT THING</span>
              <h2>Today’s tasks</h2>
            </div>
            <button
              className="subtle-button"
              onClick={() => setSection("Tasks")}
            >
              All tasks <ArrowRight size={14} />
            </button>
          </div>
          <TaskList visibleTasks={tasks.slice(0, 3)} toggleTask={toggleTask} />
        </section>
        <section className="schedule-panel panel-card">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">MONDAY, DECEMBER 14</span>
              <h2>Coming up</h2>
            </div>
            <button
              className="subtle-button"
              onClick={() => setSection("Schedule")}
            >
              Full schedule <ArrowRight size={14} />
            </button>
          </div>
          <div className="upcoming-class">
            <div className="class-time">
              10:30<small>AM</small>
            </div>
            <div className="class-marker" />
            <div className="class-info">
              <b>Database Systems</b>
              <span>
                CS302 <i /> Room 204
              </span>
            </div>
            <span className="class-countdown">in 20 min</span>
          </div>
          <div className="upcoming-class">
            <div className="class-time">
              1:00<small>PM</small>
            </div>
            <div className="class-marker marker-muted" />
            <div className="class-info">
              <b>Systems Analysis &amp; Design</b>
              <span>
                IT401 <i /> Room 108
              </span>
            </div>
            <span className="class-countdown">in 2h 50m</span>
          </div>
        </section>
      </div>
    );
  if (section === "Study Analytics")
    return (
      <StudentStudyAnalytics
        period={period}
        setPeriod={setPeriod}
        setSection={setSection}
        setStudyTool={setStudyTool}
      />
    );
  if (section === "Subjects")
    return (
      <StudentSubjectsView
        joined={joined}
        availableSubjects={availableSubjects}
              archivedCodes={archivedSubjectCodes}
          subjectCode={subjectCode}
        setSubjectCode={setSubjectCode}
        onJoinSubject={joinSubject}
        activeSubjectCode={activeSubjectCode}
        setActiveSubjectCode={setActiveSubjectCode}
        period={period}
        setPeriod={setPeriod}
        courseItems={courseItems}
        submissions={studentSubmissions}
        focusOnly={Boolean(subjectFocus)}
        onShowAllSubjects={() => setSubjectFocus(null)}
        onOpenCoursework={(itemId: string) => {
          setOpenCourseworkId(itemId);
          setSection("Assignments & Tasks");
        }}
      />
    );
  if (section === "Subjects legacy")
    return (
      <>
        <div className="join-subject panel-card">
          <div>
            <span className="eyebrow">YOUR CLASSES, ALL TOGETHER</span>
            <h2>Join a subject</h2>
            <p>Enter a subject code from your teacher to get started.</p>
          </div>
          <form
            onSubmit={(e: any) => {
              e.preventDefault();
              joinSubject();
            }}
          >
            <input
              value={subjectCode}
              onChange={(e: any) => setSubjectCode(e.target.value)}
              placeholder="e.g. CS302"
              aria-label="Subject code"
            />
            <button className="button button-primary button-sm" type="submit">
              <Plus size={15} /> Join subject
            </button>
          </form>
        </div>
        <div className="subject-layout">
          <div className="subject-list panel-card">
            <div className="panel-heading">
              <div>
                <span className="eyebrow">CURRENT ENROLLMENTS</span>
                <h2>Your subjects</h2>
              </div>
              <span className="count-pill">{joined.length} active</span>
            </div>
            {joined.map((code: string, i: number) => (
              <button
                key={code}
                className={`subject-row ${i === 0 ? "subject-selected" : ""}`}
                onClick={() => {}}
              >
                <span className={`subject-monogram tone-${i % 3}`}>
                  {code.slice(0, 2)}
                </span>
                <span>
                  <b>
                    {code === "CS302"
                      ? "Database Systems"
                      : code === "IT401"
                        ? "Systems Analysis & Design"
                        : code === "SEC4A"
                          ? "Cybersecurity Fundamentals"
                          : `${code} · Enrolled subject`}
                  </b>
                  <small>
                    {code} <i />{" "}
                    {
                      [
                        "Prof. Jamie Dela Cruz",
                        "Prof. M. Santos",
                        "Prof. R. Villanueva",
                      ][i % 3]
                    }
                  </small>
                </span>
                <ChevronRight size={16} />
              </button>
            ))}
          </div>
          <div className="subject-detail panel-card">
            <div className="subject-detail-top">
              <div>
                <span className="eyebrow">CS302 · DATABASE SYSTEMS</span>
                <h2>Database Systems</h2>
                <p>
                  Prof. Jamie Dela Cruz <i /> BS Information Technology
                </p>
              </div>
              <button
                className="subtle-button"
                onClick={() =>
                  showNotice(
                    "Subject options are available to your instructor.",
                  )
                }
              >
                <MoreHorizontal size={18} />
              </button>
            </div>
            <div className="period-tabs">
              {["Prelim", "Midterm", "Semi-Final", "Final"].map((item) => (
                <button
                  key={item}
                  className={period === item ? "active" : ""}
                  onClick={() => setPeriod(item)}
                >
                  {item}
                </button>
              ))}
            </div>
            <div className="subject-tabs">
              {["Lecture documents", "Activity submission"].map((item) => (
                <button
                  key={item}
                  className={subjectTab === item ? "active" : ""}
                  onClick={() => setSubjectTab(item)}
                >
                  {item}
                </button>
              ))}
            </div>
            <SubjectTab tab={subjectTab} showNotice={showNotice} />
          </div>
        </div>
      </>
    );
  if (section === "Assignments & Tasks")
    return (
      <StudentCourseworkView
        key={openCourseworkId ?? "coursework-list"}
        courseItems={courseItems}
        tasks={tasks}
        submissions={studentSubmissions}
        initialItemId={openCourseworkId}
        onSubmit={submitCoursework}
        onCloseItem={() => setOpenCourseworkId(null)}
      />
    );
  if (section === "Tasks")
    return (
      <>
        <div className="task-toolbar panel-card">
          <div>
            <span className="eyebrow">MAKE SPACE FOR WHAT MATTERS</span>
            <h2>
              {tasks.filter((task: any) => task.state !== "Done").length} things
              in progress
            </h2>
            <p>Choose a task when you’re ready. Progress belongs to you.</p>
          </div>
          <div className="task-toolbar-actions">
            <button
              className="button button-outline button-sm"
              onClick={() => {
                setFocusTime(30);
                setFocus(true);
              }}
            >
              <Clock3 size={15} /> Focus timer
            </button>
          </div>
        </div>
        <div className="filter-tabs">
          {["All", "Active", "In Progress", "Done"].map((item) => (
            <button
              key={item}
              className={filter === item ? "active" : ""}
              onClick={() => setFilter(item)}
            >
              {item}
              <span>{taskCount(item)}</span>
            </button>
          ))}
        </div>
        <section className="task-list-panel panel-card">
          <TaskList visibleTasks={visibleTasks} toggleTask={toggleTask} />
        </section>
        <div className="inline-guardrail">
          <ShieldCheck size={15} /> Study suggestions are supportive, not a
          measure of your ability.
        </div>
      </>
    );
  if (section === "iSmart AI Chat")
    return <StudentAIChat showNotice={showNotice} />;
  if (section === "Schedule")
    return (
      <StudentTimetable
        schedule={schedule}
        onSave={saveSchedule}
        remindersEnabled={remindersEnabled}
        setRemindersEnabled={setRemindersEnabled}
        onFocus={() => setFocus(true)}
        showNotice={showNotice}
      />
    );
  if (section === "Messages")
    return (
      <MessagesView
        selectedChannel={selectedChannel}
        setSelectedChannel={setSelectedChannel}
        message={message}
        setMessage={setMessage}
        sendMessage={sendMessage}
        sentMessages={sentMessages}
      />
    );
  return (
    <SettingsView
      settingsSaved={settingsSaved}
      setSettingsSaved={setSettingsSaved}
      showNotice={showNotice}
    />
  );
}

function StudentStudyAnalytics({ setSection, setStudyTool }: any) {
  const [subjectPeriods, setSubjectPeriods] = useState<
    Record<string, GradingPeriod>
  >({ CS302: "Prelim", IT401: "Prelim", SEC4A: "Prelim" });
  const subjects = [
    {
      code: "CS302",
      title: "Database Systems",
      topic: "Normalization",
      progress: 64,
      grades: { Prelim: 88, Midterm: 84, "Semi-Final": 90, Final: null },
    },
    {
      code: "IT401",
      title: "Systems Analysis & Design",
      topic: "Requirements modeling",
      progress: 78,
      grades: { Prelim: 84, Midterm: 86, "Semi-Final": 88, Final: null },
    },
    {
      code: "SEC4A",
      title: "Cybersecurity Fundamentals",
      topic: "Threat modeling",
      progress: 88,
      grades: { Prelim: 86, Midterm: 89, "Semi-Final": 91, Final: null },
    },
  ];

  return (
    <div className="student-analytics-page">
      <section className="analytics-summary panel-card">
        <div>
          <span className="eyebrow">YOUR STUDY ANALYTICS</span>
          <h2>See your progress, one step at a time.</h2>
          <p>
            Study signals and subject grades are grouped here as supportive
            guidance, not a measure of your ability.
          </p>
        </div>
        <div className="analytics-overview">
          <div>
            <b>86%</b>
            <small>
              current average
              <br />
              across subjects
            </small>
          </div>
          <div>
            <b>6 days</b>
            <small>
              study rhythm
              <br />
              this week
            </small>
          </div>
        </div>
      </section>
      <div className="metric-row">
        <Metric
          title="TOPICS ON TRACK"
          value="8"
          detail="Across your subjects"
          icon={<Activity size={17} />}
        />
        <Metric
          title="REVIEW SUGGESTED"
          value="2"
          detail="Choose what helps you"
          icon={<Brain size={17} />}
        />
        <Metric
          title="STUDY SESSIONS"
          value="5"
          detail="This week"
          icon={<Clock3 size={17} />}
        />
      </div>
      <section className="panel-card analytics-topic-panel">
        <div className="panel-heading">
          <div>
            <span className="eyebrow">PERSONAL STUDY SIGNALS</span>
            <h2>Topics to revisit</h2>
            <p>Pick a topic for a guided review in iSmart AI Chat.</p>
          </div>
        </div>
        {subjects.map((subject) => (
          <div className="study-topic-row" key={subject.code}>
            <span className="subject-monogram">{subject.code.slice(0, 2)}</span>
            <div>
              <b>{subject.topic}</b>
              <small>
                {subject.code} · {subject.title}
              </small>
              <div className="study-progress">
                <i style={{ width: `${subject.progress}%` }} />
              </div>
            </div>
            <span className="study-progress-label">{subject.progress}%</span>
            <button
              className="button button-outline button-sm"
              onClick={() => {
                setStudyTool("AI summary");
                setSection("iSmart AI Chat");
              }}
            >
              Review
            </button>
          </div>
        ))}
      </section>
      <section className="panel-card analytics-grade-card">
        <div className="panel-heading">
          <div>
            <span className="eyebrow">GRADES BY SUBJECT &amp; PERIOD</span>
            <h2>Your grade snapshot</h2>
            <p>
              Each subject uses the same grading periods as its course
              materials.
            </p>
          </div>
        </div>
        {subjects.map((subject, index) => {
          const selectedPeriod = subjectPeriods[subject.code];
          const grade = subject.grades[selectedPeriod];
          return (
            <article className="subject-grade-bento" key={subject.code}>
              <div className="subject-grade-heading">
                <span className={`subject-monogram tone-${index}`}>
                  {subject.code.slice(0, 2)}
                </span>
                <span>
                  <b>{subject.title}</b>
                  <small>{subject.code}</small>
                </span>
                <strong>{grade === null ? "—" : `${grade}%`}</strong>
              </div>
              <div
                className="period-tabs subject-grade-periods"
                aria-label={`${subject.title} grading period`}
              >
                {gradingPeriods.map((item) => (
                  <button
                    key={item}
                    className={selectedPeriod === item ? "active" : ""}
                    onClick={() =>
                      setSubjectPeriods((current) => ({
                        ...current,
                        [subject.code]: item,
                      }))
                    }
                  >
                    {item}
                  </button>
                ))}
              </div>
              <div className="grade-progress-track">
                <i style={{ width: `${grade ?? 0}%` }} />
              </div>
              <small className="grade-period-note">
                {grade === null
                  ? `${selectedPeriod} grade not posted yet.`
                  : `${selectedPeriod} grade · ${grade}%`}
              </small>
            </article>
          );
        })}
      </section>
    </div>
  );
}

function Metric({ title, value, detail, icon }: any) {
  return (
    <article className="metric-card">
      <div className="metric-top">
        <span>{title}</span>
        <i>{icon}</i>
      </div>
      <b className="metric-value">{value}</b>
      <small>{detail}</small>
    </article>
  );
}
function TaskList({ visibleTasks, toggleTask }: any) {
  return (
    <div className="task-list">
      {visibleTasks.map((task: any, index: number) => (
        <div
          className={`task-row ${task.state === "Done" ? "task-done" : ""}`}
          key={`${task.title}-${index}`}
        >
          <button
            className={`task-check ${task.state === "Done" ? "checked" : ""}`}
            onClick={() => toggleTask(task)}
            aria-label={
              task.state === "Done" ? "Mark as active" : "Mark as done"
            }
          >
            {task.state === "Done" && <Check size={13} />}
          </button>
          <div className="task-description">
            <b>{task.title}</b>
            <small>{task.subject}</small>
          </div>
          <span
            className={`task-status status-${task.state.toLowerCase().replace(" ", "-")}`}
          >
            {task.state}
          </span>
          <span className="task-due">
            <Clock3 size={13} />
            {task.due}
          </span>
          <button className="task-more" aria-label="Task options">
            <MoreHorizontal size={16} />
          </button>
        </div>
      ))}
    </div>
  );
}
function SubjectTab({ tab, showNotice }: any) {
  if (tab === "Lecture documents")
    return (
      <div className="resource-list">
        <div className="resource-row">
          <div className="resource-icon">
            <FileText size={17} />
          </div>
          <span>
            <b>Relational Database Concepts</b>
            <small>Lecture document · PDF · 24 pages · Updated Dec 10</small>
          </span>
          <button onClick={() => showNotice("Lecture preview opened.")}>
            Open <ArrowUpRight size={14} />
          </button>
        </div>
        <div className="resource-row">
          <div className="resource-icon">
            <FileText size={17} />
          </div>
          <span>
            <b>Normalization &amp; Dependencies</b>
            <small>PowerPoint deck · 18 slides · Updated Dec 8</small>
          </span>
          <button onClick={() => showNotice("Lecture preview opened.")}>
            Open <ArrowUpRight size={14} />
          </button>
        </div>
        <div className="subject-tip">
          <Lightbulb size={15} />
          Your instructor’s materials are the source for these study resources.
        </div>
      </div>
    );
  if (tab === "AI summary")
    return (
      <div className="subject-study-content">
        <div className="summary-head">
          <Sparkles size={17} />
          <span>
            <b>AI summary</b>
            <small>Based on your instructor’s lecture materials</small>
          </span>
          <button onClick={() => showNotice("Summary copied to your notes.")}>
            Copy summary
          </button>
        </div>
        <h3>Normalization, at a glance</h3>
        <p>
          Database normalization organizes relational tables to reduce redundant
          data and improve consistency. Each normal form addresses a different
          kind of dependency.
        </p>
        <ul>
          <li>
            <b>First Normal Form:</b> keep each field atomic and each row
            identifiable.
          </li>
          <li>
            <b>Second Normal Form:</b> remove partial dependencies on a
            composite key.
          </li>
          <li>
            <b>Third Normal Form:</b> remove transitive dependencies between
            non-key attributes.
          </li>
        </ul>
        <small className="ai-disclaimer">
          <ShieldCheck size={13} /> Review against the original lecture before
          relying on this summary.
        </small>
      </div>
    );
  if (tab === "Flashcards")
    return (
      <div className="flashcard-demo">
        <div className="flashcard">
          <span>FLASHCARD 1 OF 12</span>
          <b>What is the purpose of database normalization?</b>
          <small>Think it through, then reveal the idea.</small>
          <button
            onClick={(e: any) => {
              e.currentTarget.previousSibling.textContent =
                "To organize data and reduce redundancy while preserving data integrity.";
            }}
          >
            Reveal answer
          </button>
        </div>
        <button
          className="button button-outline button-sm"
          onClick={() => showNotice("Next flashcard ready.")}
        >
          Next card <ArrowRight size={14} />
        </button>
      </div>
    );
  if (tab === "Practice quiz")
    return (
      <div className="quiz-demo">
        <span className="eyebrow">PRACTICE · NOT GRADED</span>
        <h3>Which normal form removes transitive dependencies?</h3>
        {[
          "First Normal Form",
          "Second Normal Form",
          "Third Normal Form",
          "Boyce–Codd Normal Form",
        ].map((x, i) => (
          <button
            key={x}
            className="quiz-option"
            onClick={(e: any) => {
              document
                .querySelectorAll(".quiz-option")
                .forEach((el) => el.classList.remove("picked"));
              e.currentTarget.classList.add("picked");
              showNotice(
                i === 2
                  ? "That’s right—3NF addresses transitive dependencies."
                  : "Take another look at the normal form definitions.",
              );
            }}
          >
            <i>{String.fromCharCode(65 + i)}</i>
            {x}
          </button>
        ))}
      </div>
    );
  return (
    <div className="activity-submit">
      <span className="eyebrow">ACTIVITY · NORMALIZATION WORKSHEET</span>
      <h3>Explain one example of a transitive dependency.</h3>
      <p>
        Use your own words and refer to the lecture material. Your instructor
        reviews and grades submissions.
      </p>
      <textarea
        placeholder="Write your response or notes…"
        aria-label="Activity response"
      />
      <div className="submission-tools">
        <button
          className="button button-outline button-sm"
          onClick={() => showNotice("File attachment picker opened.")}
        >
          <Plus size={14} /> Attach a file or link
        </button>
        <button
          className="subtle-button"
          onClick={() => showNotice("Draft saved on this demo screen.")}
        >
          Save draft
        </button>
        <button
          className="button button-primary button-sm"
          onClick={() =>
            showNotice("Your activity was submitted in the prototype.")
          }
        >
          Submit activity <ArrowRight size={14} />
        </button>
      </div>
      <small className="submission-history">
        <Clock3 size={13} /> No submission yet <i /> Feedback appears here after
        your teacher reviews it.
      </small>
    </div>
  );
}
function MessagesView({
  selectedChannel,
  setSelectedChannel,
  message,
  setMessage,
  sendMessage,
  sentMessages,
}: any) {
  const [groupChats, setGroupChats] = useState<string[]>([]);
  const [showGroupForm, setShowGroupForm] = useState(false);
  const [groupName, setGroupName] = useState("");
  const [groupType, setGroupType] = useState("CS302 · Database Systems");

  const createGroupChat = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const name = groupName.trim();
    if (!name) return;
    const channel = `${name} · ${groupType}`;
    setGroupChats((current) => [...current, channel]);
    setSelectedChannel(channel);
    setGroupName("");
    setShowGroupForm(false);
  };

  return (
    <div className="messages-layout panel-card">
      <aside className="channel-sidebar">
        <span className="eyebrow">CAMPUS MESSAGES</span>
        <h2>Channels</h2>
        {["#general", "#study-groups", "#announcements"].map((channel) => (
          <button
            key={channel}
            className={selectedChannel === channel ? "active" : ""}
            onClick={() => setSelectedChannel(channel)}
          >
            <MessageCircle size={15} />
            {channel}
            {channel === "#announcements" && <i />}
          </button>
        ))}
        <div className="group-chat-heading">
          <span>SUBJECT &amp; CLASSWORK GROUPS</span>
          <button type="button" onClick={() => setShowGroupForm((value) => !value)} aria-label="Add group chat">
            <Plus size={16} />
          </button>
        </div>
        {groupChats.map((channel) => (
          <button
            key={channel}
            className={`group-channel ${selectedChannel === channel ? "active" : ""}`}
            onClick={() => setSelectedChannel(channel)}
          >
            <Users size={15} /> <span>{channel}</span>
          </button>
        ))}
        {showGroupForm && (
          <form className="group-chat-form" onSubmit={createGroupChat} onKeyDown={(event) => { if (event.key === "Enter" && (event.nativeEvent.isComposing || event.keyCode === 229)) event.preventDefault(); }}>
            <label>Group name<input value={groupName} onChange={(event) => setGroupName(event.target.value)} placeholder="e.g. Database study team" required /></label>
            <label>Subject or classwork<select value={groupType} onChange={(event) => setGroupType(event.target.value)}><option>CS302 · Database Systems</option><option>IT401 · Systems Analysis &amp; Design</option><option>SEC4A · Cybersecurity Fundamentals</option><option>CS302 · Normalization worksheet</option><option>SEC4A · Threat modeling quick check</option></select></label>
            <button className="button button-primary button-sm" type="submit">Create group</button>
          </form>
        )}
        <div className="channel-note">
          <ShieldCheck size={14} /> Be kind, stay on topic, and keep personal
          information private.
        </div>
      </aside>
      <section className="channel-chat">
        <div className="chat-heading">
          <div>
            <b>{selectedChannel}</b>
            <small>{selectedChannel.includes(" · ") ? "Subject & classwork group" : "iSmart campus community"}</small>
          </div>
          <button className="subtle-button" aria-label="Channel options">
            <MoreHorizontal size={18} />
          </button>
        </div>
        <div className="chat-messages">
          <div className="chat-day-divider">TODAY</div>
          {selectedChannel.startsWith("#") ? (
            <>
              <div className="chat-line">
                <span className="chat-avatar">JD</span>
                <div><b>Jamie Dela Cruz <small>9:14 AM</small></b><p>Good morning, everyone. I’ve added the normalization slides to CS302. Take a look before this afternoon’s practice.</p></div>
              </div>
              <div className="chat-line">
                <span className="chat-avatar avatar-blue">MS</span>
                <div><b>Mika Santos <small>9:22 AM</small></b><p>Thanks, Professor! The examples helped it click.</p></div>
              </div>
            </>
          ) : (sentMessages[selectedChannel] ?? []).length === 0 ? (
            <div className="group-chat-empty"><b>Start the conversation</b><p>Share questions, notes, or updates for this subject or classwork.</p></div>
          ) : null}
          {(sentMessages[selectedChannel] ?? []).map((m: string, i: number) => (
            <div className="chat-line own-message" key={`${m}-${i}`}>
              <span className="chat-avatar">AM</span>
              <div><b>Alex Morgan <small>Just now</small></b><p>{m}</p></div>
            </div>
          ))}
        </div>
        <form className="chat-composer" onSubmit={(event) => { event.preventDefault(); sendMessage(); }}>
          <input placeholder={`Message ${selectedChannel}…`} value={message} onChange={(event) => setMessage(event.target.value)} aria-label="Message channel" />
          <button className="button button-primary button-sm" type="submit" aria-label="Send message"><Send size={15} /></button>
        </form>
      </section>
    </div>
  );
}
function SettingsView({ settingsSaved, setSettingsSaved, showNotice }: any) {
  return (
    <div className="settings-grid">
      <section className="panel-card settings-panel">
        <span className="eyebrow">YOUR CAMPUS PROFILE</span>
        <h2>Preferences that feel right.</h2>
        <p>Adjust how iSmart supports your day.</p>
        <label className="setting-line">
          <span>
            <b>Study reminders</b>
            <small>A gentle nudge when a task is coming up.</small>
          </span>
          <input type="checkbox" defaultChecked />
        </label>
        <label className="setting-line">
          <span>
            <b>Weekly progress digest</b>
            <small>A private summary of your in-app study activity.</small>
          </span>
          <input type="checkbox" defaultChecked />
        </label>
        <label className="setting-line">
          <span>
            <b>Reduced motion</b>
            <small>Keep transitions quiet and comfortable.</small>
          </span>
          <input type="checkbox" />
        </label>
        <button
          className="button button-primary button-sm"
          onClick={() => {
            setSettingsSaved(true);
            showNotice("Your preferences have been saved.");
          }}
        >
          {settingsSaved ? "Preferences saved" : "Save preferences"}{" "}
          <Check size={15} />
        </button>
      </section>
      <section className="panel-card privacy-panel">
        <div className="privacy-icon">
          <LockKeyhole size={19} />
        </div>
        <span className="eyebrow">YOUR DATA, YOUR TRUST</span>
        <h2>Learning signals stay in context.</h2>
        <p>
          Study suggestions use only activity within this platform. iSmart does
          not track activity outside the app or use emotional AI.
        </p>
        <button
          className="subtle-button"
          onClick={() =>
            showNotice(
              "Privacy information is available to explore in this prototype.",
            )
          }
        >
          Read privacy &amp; responsible use <ArrowRight size={14} />
        </button>
      </section>
      <section className="panel-card profile-panel">
        <span className="eyebrow">PROFILE</span>
        <div className="profile-row">
          <span className="role-avatar">AM</span>
          <span>
            <b>Alex Morgan</b>
            <small>
              2024-00123 <i /> BS Information Technology
            </small>
          </span>
          <button
            className="subtle-button"
            onClick={() =>
              showNotice("Profile editing is available in the full system.")
            }
          >
            Edit
          </button>
        </div>
      </section>
    </div>
  );
}

function FacultyContent({
  section,
  setSection,
  generated,
  setGenerated,
  riskFilter,
  setRiskFilter,
  showNotice,
  selectedChannel,
  setSelectedChannel,
  message,
  setMessage,
  sendMessage,
  sentMessages,
  settingsSaved,
  setSettingsSaved,
  studioMode,
  setStudioMode,
  courseItems,
  additionalSubjects,
  archivedSubjectCodes,
  setArchivedSubjectCodes,
  selectedSubjectCode,
  setSelectedSubjectCode,
  period,
  setPeriod,
  studioSubjectCode,
  studioPeriod,
  setStudioSubjectCode,
  setStudioPeriod,
  saveCourseDraft,
  publishCourseItem,
  updateCourseItem,
  publishExistingDraft,
  studentSubmissions,
  reviewStudentSubmission,
  pendingCourseDraft,
  setPendingCourseDraft,
}: any) {
  const [quizTitle, setQuizTitle] = useState("Database Normalization Review");
  const [quizSourceId, setQuizSourceId] = useState("");
  const [studioFileName, setStudioFileName] = useState("");
  const [quizQuestions, setQuizQuestions] = useState([{ id: "draft-q1", prompt: "Which statement best describes a functional dependency?", choices: ["A relationship where one attribute determines another", "A visual database diagram", "A type of file export", "A query sorting rule"], correctIndex: 0, points: 1 }]);
  const postedMaterials = courseItems.filter((item: CourseItem) => item.subjectCode === selectedSubjectCode && item.status === "Published" && ["Material", "AI Learning Module"].includes(item.kind));
  if (section === "Course Guide")
    return <CourseGuideView subjectCode={selectedSubjectCode} onBack={() => setSection("Subjects")} />;
  if (section === "Subjects")
    return (
      <FacultySubjectsView
        courseItems={courseItems}
        additionalSubjects={additionalSubjects}
        archivedCodes={archivedSubjectCodes}
        setArchivedCodes={setArchivedSubjectCodes}
        selectedSubjectCode={selectedSubjectCode}
        setSelectedSubjectCode={setSelectedSubjectCode}
        period={period}
        setPeriod={setPeriod}
        onCreate={(subjectCode, gradingPeriod) => {
          setStudioSubjectCode(subjectCode);
          setStudioPeriod(gradingPeriod);
          setSection("Create course item");
        }}
        onPublishItem={publishExistingDraft}
        onPublish={publishCourseItem}
        onUpdate={updateCourseItem}
        onCourseGuide={() => setSection("Course Guide")}
      />
    );
  if (section === "Create course item")
    return (
      <FacultyMaterialStudio
        initialSubjectCode={studioSubjectCode}
        initialPeriod={studioPeriod}
        onBack={() => setSection("Subjects")}
        onContinue={(draft: Omit<CourseItem, "id" | "status">) => {
          setPendingCourseDraft(draft);
          setSection("Send to Subject");
        }}
      />
    );
  if (section === "Send to Subject" && pendingCourseDraft)
    return (
      <FacultySendToSubjectView
        draft={pendingCourseDraft}
        onBack={() => setSection("Create course item")}
        onSaveDraft={(draft: Omit<CourseItem, "id" | "status">) => {
          saveCourseDraft(draft);
          setPendingCourseDraft(null);
          setSection("Subjects");
        }}
        onPublish={(draft: Omit<CourseItem, "id" | "status">) => {
          publishCourseItem(draft);
          setPendingCourseDraft(null);
          setSection("Subjects");
        }}
      />
    );
  if (section === "Submissions & Grading")
    return (
      <FacultySubmissionView
        submissions={studentSubmissions}
        courseItems={courseItems}
        onReview={reviewStudentSubmission}
      />
    );
  if (section === "Overview")
    return (
      <div className="dashboard-grid faculty-grid">
        <div className="daily-prompt faculty-prompt">
          <div className="prompt-icon">
            <Lightbulb size={18} />
          </div>
          <div>
            <span>YOUR CLASSES</span>
            <p>
              Your CS302 students may benefit from a short review of
              normalization before the next quiz.
            </p>
          </div>
          <button onClick={() => setSection("Student Study Analytics")}>
            See class insights <ArrowRight size={15} />
          </button>
        </div>
        <div className="metric-row">
          <Metric
            title="ACTIVE SUBJECTS"
            value="4"
            detail="Across 2 programs"
            icon={<BookOpen size={17} />}
          />
        </div>
        <section className="panel-card faculty-class-panel">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">YOUR CLASSES</span>
              <h2>Learning, in progress.</h2>
              <p>
                Class-level signals help you decide where a little extra support
                could help.
              </p>
            </div>
            <button
              className="subtle-button"
              onClick={() => setSection("Student Study Analytics")}
            >
              View analytics <ArrowRight size={14} />
            </button>
          </div>
          {[
            ["CS302", "Database Systems", "32 students", "74% on track"],
            [
              "IT401",
              "Systems Analysis & Design",
              "28 students",
              "82% on track",
            ],
            [
              "SEC4A",
              "Cybersecurity Fundamentals",
              "25 students",
              "79% on track",
            ],
          ].map((x: any, i: number) => (
            <div className="faculty-course-row" key={x[0]}>
              <span className={`subject-monogram tone-${i}`}>
                {x[0].slice(0, 2)}
              </span>
              <span>
                <b>{x[1]}</b>
                <small>
                  {x[0]} <i /> {x[2]}
                </small>
              </span>
              <span className="course-progress">
                <i style={{ width: `${[74, 82, 79][i]}%` }} />
              </span>
              <small>{x[3]}</small>
              <button
                className="subtle-button"
                onClick={() => {
                  setSection("Submissions & Grading");
                  showNotice(`Opening ${x[0]} classwork.`);
                }}
              >
                <ArrowRight size={15} />
              </button>
            </div>
          ))}
        </section>
        <section className="panel-card faculty-actions-panel">
          <span className="eyebrow">QUICK ACTIONS</span>
          <h2>Make something useful.</h2>
          <button
            className="studio-tool-row"
            onClick={() => setSection("AI Classwork Studio")}
          >
            <span>
              <Sparkles size={16} />
            </span>
            <b>Build a class resource</b>
            <ChevronRight size={15} />
          </button>
          <button
            className="studio-tool-row"
            onClick={() => setSection("Submissions & Grading")}
          >
            <span>
              <ClipboardCheck size={16} />
            </span>
            <b>Review submissions</b>
            <ChevronRight size={15} />
          </button>
          <div className="responsible-mini">
            <ShieldCheck size={15} />
            <span>
              AI prepares drafts. You review every resource before students see
              it.
            </span>
          </div>
        </section>
      </div>
    );
  if (section === "Student Study Analytics")
    return (
      <>
        <div className="analytics-summary panel-card">
          <div>
            <span className="eyebrow">
              COHORT TELEMETRY · IN-APP LEARNING SIGNALS
            </span>
            <h2>Notice patterns. Offer support.</h2>
            <p>
              Class-level insights use study activity inside iSmart only. They
              are signals—not labels or predictions of a student’s potential.
            </p>
          </div>
          <div className="analytics-overview">
            <div>
              <b>85</b>
              <small>
                students
                <br />
                across classes
              </small>
            </div>
            <div>
              <b>76%</b>
              <small>
                concepts
                <br />
                on track
              </small>
            </div>
            <button
              className="button button-outline button-sm"
              onClick={() =>
                showNotice("Campus report prepared for this prototype.")
              }
            >
              <Download size={14} /> Export report
            </button>
          </div>
        </div>
        <div className="filter-tabs">
          {["All", "At-Risk", "Needs Review", "On Track"].map((x) => (
            <button
              key={x}
              className={riskFilter === x ? "active" : ""}
              onClick={() => setRiskFilter(x)}
            >
              {x}
              <span>
                {x === "All"
                  ? "85"
                  : x === "At-Risk"
                    ? "8"
                    : x === "Needs Review"
                      ? "14"
                      : "63"}
              </span>
            </button>
          ))}
        </div>
        <section className="panel-card cohort-panel">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">STUDENT SUPPORT OVERVIEW</span>
              <h2>Offer a review, not a label.</h2>
              <p>
                Indicators below summarize recent participation and concept
                checks.
              </p>
            </div>
            <button
              className="button button-primary button-sm"
              onClick={() =>
                showNotice(
                  "A targeted review draft is ready for faculty approval.",
                )
              }
            >
              <Send size={14} /> Send targeted review
            </button>
          </div>
          <div className="cohort-table">
            <div className="cohort-table-head">
              <span>STUDENT</span>
              <span>SUBJECT</span>
              <span>CONCEPT MASTERY</span>
              <span>SUPPORT SIGNAL</span>
              <span>ACTION</span>
            </div>
            {[
              ["A. Morgan", "CS302", "Normalization", "64", "Needs Review"],
              ["J. Rivera", "CS302", "Normalization", "48", "At-Risk"],
              [
                "M. Santos",
                "IT401",
                "Requirements analysis",
                "72",
                "Needs Review",
              ],
              ["C. Lim", "SEC4A", "Threat modeling", "88", "On Track"],
              ["K. Reyes", "CS302", "Normalization", "91", "On Track"],
            ]
              .filter(
                (row: any) => riskFilter === "All" || row[4] === riskFilter,
              )
              .map((row: any, i: number) => (
                <div className="cohort-row" key={row[0]}>
                  <span>
                    <i className={`student-dot dot-${i % 4}`} />
                    <b>{row[0]}</b>
                  </span>
                  <span>{row[1]}</span>
                  <span className="mastery-cell">
                    <b>{row[2]}</b>
                    <i>
                      <em style={{ width: `${row[3]}%` }} />
                    </i>
                  </span>
                  <span>
                    <i
                      className={`risk-indicator risk-${row[4].toLowerCase().replace(" ", "-")}`}
                    />
                    {row[4]}
                  </span>
                  <button
                    className="text-button"
                    onClick={() =>
                      showNotice(`Review details for ${row[0]} opened.`)
                    }
                  >
                    View <ArrowRight size={13} />
                  </button>
                </div>
              ))}
          </div>
          <div className="analytics-ethics">
            <ShieldCheck size={15} />
            <span>
              Use these patterns to invite support. Avoid treating automated
              indicators as definitive judgments about a learner.
            </span>
          </div>
        </section>
      </>
    );
  if (section === "AI Classwork Studio")
    return (
      <div className="studio-layout">
        <section className="panel-card studio-main faculty-studio">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">
                AI CLASSWORK, PPT, PDF &amp; ACTIVITY STUDIO
              </span>
              <h2>Build from your course materials.</h2>
              <p>
                Prepare a draft, review it, then decide what to publish to your
                class.
              </p>
            </div>
            <span className="ai-pill">
              <span /> Faculty-controlled
            </span>
          </div>
          <div className="studio-mode-tabs">
            {[
              "Build a learning module",
              "Summarize a PDF",
              "Write quiz questions",
              "Build an activity",
            ].map((x) => (
              <button
                className={studioMode === x ? "active" : ""}
                key={x}
                onClick={() => {
                  setStudioMode(x);
                  setGenerated(false);
                }}
              >
                {x}
              </button>
            ))}
          </div>
          <label className="field-label">
            SUBJECT CODE
            <select value={selectedSubjectCode} onChange={(event) => setSelectedSubjectCode(event.target.value)}>
              <option value="CS302">CS302 · Database Systems</option>
              <option value="IT401">IT401 · Systems Analysis</option>
              <option value="SEC4A">SEC4A · Cybersecurity</option>
            </select>
          </label>
          <label className="field-label">
            GRADING PERIOD
            <select value={studioPeriod} onChange={(event) => setStudioPeriod(event.target.value as GradingPeriod)}>
              {gradingPeriods.map((gradingPeriod) => <option key={gradingPeriod} value={gradingPeriod}>{gradingPeriod}</option>)}
            </select>
          </label>
          <label className="field-label">
            SOURCE MATERIAL
            <textarea placeholder="Paste lecture text, notes, or a link to your online material…" />
          </label>
          <label className="upload-zone">
            <input type="file" accept=".pdf,.ppt,.pptx,.doc,.docx,application/pdf" onChange={(event) => setStudioFileName(event.currentTarget.files?.[0]?.name ?? "")} />
            <span><Plus size={17} /></span>
            <b>{studioFileName || "Upload PDF, PPTX, or notes"}</b>
            <small>Or paste source text above · file text extraction is not enabled in this preview</small>
          </label>
          <div className="studio-form-actions">
            <span>
              <ShieldCheck size={14} /> Sample drafts only; live model generation and PDF text extraction are not connected in this preview.
            </span>
            <button
              className="button button-primary button-sm"
              onClick={() => {
                setGenerated(true);
                showNotice("Your draft is ready to review.");
              }}
            >
              <Sparkles size={15} /> Generate sample draft
            </button>
          </div>
          {generated && (
            <div className="generated-draft">
              <div className="generated-draft-head">
                <span className="ai-pill">
                  <Check size={13} /> DRAFT · REVIEW BEFORE SHARING
                </span>
                <button
                  className="subtle-button"
                  onClick={() => showNotice("Draft outline copied.")}
                >
                  Copy outline <ClipboardCheck size={14} />
                </button>
              </div>
              <h3>
                {studioMode === "Build a learning module"
                  ? "Database Normalization · Learning module"
                  : studioMode === "Write quiz questions"
                    ? "Database Normalization · Practice questions"
                    : studioMode === "Build an activity"
                      ? "Database Normalization · Class activity"
                      : "Database Normalization · PDF summary"}
              </h3>
              {studioMode === "Write quiz questions" ? (
                <section className="quiz-builder-panel">
                  <label className="quiz-title-field">Quiz title<input value={quizTitle} onChange={(event) => setQuizTitle(event.target.value)} /></label>
                  <div className="quiz-builder-summary"><span>{quizQuestions.length} questions</span><span>{quizQuestions.reduce((total, question) => total + question.points, 0)} points</span><span>30 sec / question</span><button className="button button-outline button-sm" onClick={() => setQuizQuestions((current) => [...current, { id: `draft-q${Date.now()}`, prompt: "", choices: ["", "", "", ""], correctIndex: 0, points: 1 }])}><Plus size={14} /> Create question</button></div>
                  <div className="quiz-ai-draft-panel"><div><span className="eyebrow">DRAFT WITH AI</span><p>Choose a posted course material to guide the draft.</p><small>Sample draft UI · model generation is not connected in this preview.</small></div><select aria-label="Posted material" value={quizSourceId} onChange={(event) => setQuizSourceId(event.target.value)}><option value="">Select posted material</option>{postedMaterials.map((item: CourseItem) => <option key={item.id} value={item.id}>{item.title}</option>)}</select><button className="button button-primary button-sm" onClick={() => { const sourceTitle = postedMaterials.find((item: CourseItem) => item.id === quizSourceId)?.title ?? "this material"; setQuizQuestions([{ id: `draft-q${Date.now()}-1`, prompt: `What is the central idea presented in ${sourceTitle}?`, choices: ["The main concept supported by the lesson", "An unrelated formatting detail", "A file property", "A personal preference"], correctIndex: 0, points: 1 }, { id: `draft-q${Date.now()}-2`, prompt: `Which action best demonstrates understanding of ${sourceTitle}?`, choices: ["Apply the key concept to a new example", "Repeat a heading without context", "Ignore the lesson evidence", "Choose an unrelated detail"], correctIndex: 0, points: 1 }, { id: `draft-q${Date.now()}-3`, prompt: `Why should learners review ${sourceTitle}?`, choices: ["To connect the key ideas and check their understanding", "To replace all class discussion", "To skip the activities", "To memorize a file name"], correctIndex: 0, points: 1 }]); }}><Sparkles size={14} /> Draft with AI</button></div>
                  <div className="quiz-question-list">{quizQuestions.map((question, index) => <fieldset className="quiz-question-card" key={question.id}><legend>{String(index + 1).padStart(2, "0")} · Multiple choice</legend><div className="quiz-question-card-heading"><span className="ai-pill">AI draft</span><label>Points<input aria-label={`Points for question ${index + 1}`} type="number" min="1" max="20" value={question.points} onChange={(event) => setQuizQuestions((current) => current.map((entry) => entry.id === question.id ? { ...entry, points: Number(event.target.value) || 1 } : entry))} /></label></div><label>Question<input value={question.prompt} onChange={(event) => setQuizQuestions((current) => current.map((entry) => entry.id === question.id ? { ...entry, prompt: event.target.value } : entry))} placeholder="Write a clear question" /></label><div className="quiz-question-choices">{question.choices.map((choice, choiceIndex) => <label key={choiceIndex}><span className={choiceIndex === question.correctIndex ? "answer-correct" : ""}>{String.fromCharCode(65 + choiceIndex)}{choiceIndex === question.correctIndex ? " · Correct answer" : ""}</span><input value={choice} onChange={(event) => setQuizQuestions((current) => current.map((entry) => entry.id === question.id ? { ...entry, choices: entry.choices.map((value, valueIndex) => valueIndex === choiceIndex ? event.target.value : value) } : entry))} /></label>)}</div><label>Correct answer<select value={question.correctIndex} onChange={(event) => setQuizQuestions((current) => current.map((entry) => entry.id === question.id ? { ...entry, correctIndex: Number(event.target.value) } : entry))}>{question.choices.map((_, choiceIndex) => <option key={choiceIndex} value={choiceIndex}>Option {String.fromCharCode(65 + choiceIndex)}</option>)}</select></label><div className="quiz-question-actions"><button className="subtle-button" disabled={index === 0} onClick={() => setQuizQuestions((current) => { const next = [...current]; [next[index - 1], next[index]] = [next[index], next[index - 1]]; return next; })}>Move up</button><button className="subtle-button" disabled={index === quizQuestions.length - 1} onClick={() => setQuizQuestions((current) => { const next = [...current]; [next[index], next[index + 1]] = [next[index + 1], next[index]]; return next; })}>Move down</button><button className="subtle-button" onClick={() => setQuizQuestions((current) => current.filter((entry) => entry.id !== question.id))}>Delete</button></div></fieldset>)}</div>
                </section>
              ) : (
                <ol>
                  <li>Why structure matters: reducing redundant data</li>
                  <li>First, second, and third normal forms</li>
                  <li>Functional dependencies and practical examples</li>
                  <li>Common design trade-offs and review prompts</li>
                </ol>
              )}
              <div className="generated-actions">
                <button
                  className="button button-outline button-sm"
                  onClick={() =>
                    showNotice("Slide deck download prepared for the demo.")
                  }
                >
                  <Download size={14} /> Download preview
                </button>
                <button
                  className="button button-primary button-sm"
                  onClick={() => {
                    const kind: CourseItem["kind"] = studioMode === "Build a learning module" ? "AI Learning Module" : studioMode === "Write quiz questions" ? "AI Quiz" : studioMode === "Build an activity" ? "Assignment" : "Material";
                    publishCourseItem({ title: studioMode === "Write quiz questions" ? quizTitle.trim() : `Database Normalization · ${studioMode}`, kind, subjectCode: selectedSubjectCode, period: studioPeriod, description: "Faculty-reviewed class resource prepared in AI Classwork Studio.", summarySections: [{ title: "Core concepts", content: "Review key terms and how they connect to the main idea." }, { title: "Worked example", content: "Follow a guided example and identify the reasoning at each step." }, { title: "Practice", content: "Apply the concept to a short class exercise." }, { title: "Review", content: "Summarize the key idea in your own words." }], questions: studioMode === "Write quiz questions" ? quizQuestions.map((question) => ({ id: question.id, prompt: question.prompt, choices: question.choices, correctIndex: question.correctIndex })) : undefined });
                    showNotice(`Draft published to ${selectedSubjectCode} · ${studioPeriod} for this preview session.`);
                  }}
                >
                  Publish to {selectedSubjectCode} <ArrowRight size={14} />
                </button>
              </div>
            </div>
          )}
        </section>
        <aside className="panel-card studio-tools">
          <span className="eyebrow">YOUR WORKBENCH</span>
          <h2>From material to momentum.</h2>
          <div className="workbench-step">
            <i>1</i>
            <span>
              <b>Add source material</b>
              <small>Slides, documents, notes, or links</small>
            </span>
          </div>
          <div className="workbench-step">
            <i>2</i>
            <span>
              <b>Generate a working draft</b>
              <small>Summary, deck, questions, activity</small>
            </span>
          </div>
          <div className="workbench-step">
            <i>3</i>
            <span>
              <b>Review &amp; publish</b>
              <small>You decide what your students see</small>
            </span>
          </div>
          <button
            className="studio-tool-row"
            onClick={() => {
              setStudioMode("Summarize a PDF");
              showNotice("Large document summarizer selected.");
            }}
          >
            <span>
              <FileText size={16} />
            </span>
            <b>Large document summarizer</b>
            <ChevronRight size={15} />
          </button>
        </aside>
      </div>
    );
  if (section === "Submissions & Grading")
    return (
      <>
        <div className="grading-summary panel-card">
          <div>
            <span className="eyebrow">SUBMISSIONS &amp; GRADING</span>
            <h2>Thoughtful feedback, returned.</h2>
            <p>
              Review student work and share clear feedback. Final grades remain
              in your hands.
            </p>
          </div>
          <div className="grading-count">
            <b>12</b>
            <span>awaiting review</span>
          </div>
        </div>
        <section className="panel-card submissions-panel">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">RECENT STUDENT WORK</span>
              <h2>Ready when you are.</h2>
            </div>
            <button
              className="subtle-button"
              onClick={() => showNotice("Showing newest submissions.")}
            >
              Most recent <ChevronDown size={14} />
            </button>
          </div>
          {[
            [
              "A. Morgan",
              "CS302",
              "Normalization worksheet",
              "Today, 9:42 AM",
              "In review",
            ],
            [
              "M. Santos",
              "IT401",
              "Requirements reflection",
              "Today, 8:16 AM",
              "Needs review",
            ],
            [
              "C. Lim",
              "SEC4A",
              "Threat model notes",
              "Yesterday, 3:28 PM",
              "Needs review",
            ],
            [
              "J. Rivera",
              "CS302",
              "Normalization worksheet",
              "Yesterday, 1:02 PM",
              "Needs review",
            ],
          ].map((x: any, i: number) => (
            <div className="submission-row" key={x[0] + x[1]}>
              <span className={`chat-avatar ${i % 2 ? "avatar-blue" : ""}`}>
                {x[0]
                  .split(" ")
                  .map((v: string) => v[0])
                  .join("")}
              </span>
              <span className="submission-student">
                <b>{x[0]}</b>
                <small>
                  {x[1]} <i /> {x[2]}
                </small>
              </span>
              <span className="submission-date">
                <Clock3 size={13} />
                {x[3]}
              </span>
              <span
                className={`task-status ${i === 0 ? "status-in-progress" : "status-active"}`}
              >
                {x[4]}
              </span>
              <button
                className="button button-outline button-sm"
                onClick={() => showNotice(`Reviewing ${x[0]}’s submission.`)}
              >
                Review <ArrowRight size={14} />
              </button>
            </div>
          ))}
        </section>
      </>
    );
  if (section === "Messages")
    return (
      <MessagesView
        selectedChannel={selectedChannel}
        setSelectedChannel={setSelectedChannel}
        message={message}
        setMessage={setMessage}
        sendMessage={sendMessage}
        sentMessages={sentMessages}
      />
    );
  return (
    <SettingsView
      settingsSaved={settingsSaved}
      setSettingsSaved={setSettingsSaved}
      showNotice={showNotice}
    />
  );
}

function AdminContent({
  section,
  showNotice,
  settingsSaved,
  setSettingsSaved,
  adminUsers,
  onInviteUser,
  onRemoveUser,
  adminSubjects,
  onAddSubject,
  archivedSubjectCodes,
  toggleSubjectArchive,
}: any) {
  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteName, setInviteName] = useState("");
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteDetails, setInviteDetails] = useState("");
  const [inviteRole, setInviteRole] = useState("Student");

  if (section === "Admin Overview")
    return (
      <div className="dashboard-grid admin-grid">
        <div className="daily-prompt admin-prompt">
          <div className="prompt-icon">
            <Activity size={18} />
          </div>
          <div>
            <span>INSTITUTION-WIDE VIEW</span>
            <p>
              Learning and course activity across CEC, with privacy and context
              at the center.
            </p>
          </div>
          <button onClick={() => showNotice("Campus overview is up to date.")}>
            Campus overview <ArrowRight size={15} />
          </button>
        </div>
        <div className="metric-row">
          <Metric
            title="ACTIVE STUDENTS"
            value="1,248"
            detail="Across academic programs"
            icon={<Users size={17} />}
          />
          <Metric
            title="ACTIVE SUBJECTS"
            value="86"
            detail="Across 5 colleges"
            icon={<BookOpen size={17} />}
          />
        </div>
        <section className="panel-card admin-subject-panel">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">SUBJECT DIRECTORY</span>
              <h2>Course access, organized.</h2>
              <p>
                Manage subject codes, faculty assignments, and enrollment at a
                glance.
              </p>
            </div>
            <button
              className="button button-primary button-sm"
              onClick={() => document.getElementById("admin-subject-form")?.scrollIntoView({ behavior: "smooth" })}
            >
              <Plus size={15} /> Add subject code
            </button>
          </div>
          <AdminSubjectTable subjects={adminSubjects} onAddSubject={onAddSubject} showNotice={showNotice} archivedCodes={archivedSubjectCodes} onToggleArchive={toggleSubjectArchive} />
        </section>
        <section className="panel-card admin-activity-panel">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">CAMPUS ACTIVITY</span>
              <h2>Recent publishing log</h2>
            </div>
            <button
              className="subtle-button"
              onClick={() => showNotice("Full publishing log opened.")}
            >
              View all <ArrowRight size={14} />
            </button>
          </div>
          {[
            [
              "Jamie Dela Cruz",
              "Study summary published to CS302",
              "Today, 9:14 AM",
            ],
            [
              "Mika Santos",
              "Practice quiz published to IT401",
              "Yesterday, 3:52 PM",
            ],
            [
              "Jamie Dela Cruz",
              "Lecture slides updated in SEC4A",
              "Dec 11, 1:20 PM",
            ],
          ].map((x: any) => (
            <div className="log-row" key={x[1]}>
              <span className="log-icon">
                <FileText size={15} />
              </span>
              <span>
                <b>{x[1]}</b>
                <small>
                  {x[0]} <i /> {x[2]}
                </small>
              </span>
              <CheckCircle2 size={15} />
            </div>
          ))}
        </section>
      </div>
    );
  if (section === "Subject Codes & Course Directory")
    return (
      <>
        <div className="directory-toolbar panel-card">
          <div>
            <span className="eyebrow">COURSE DIRECTORY</span>
            <h2>Subject access, made clear.</h2>
            <p>Create course codes, assign faculty, and review enrollment.</p>
          </div>
          <button
            className="button button-primary button-sm"
            onClick={() => document.getElementById("admin-subject-form")?.scrollIntoView({ behavior: "smooth" })}
          >
            <Plus size={15} /> Create subject code
          </button>
        </div>
        <section className="panel-card directory-panel">
          <AdminSubjectTable subjects={adminSubjects} onAddSubject={onAddSubject} showNotice={showNotice} archivedCodes={archivedSubjectCodes} onToggleArchive={toggleSubjectArchive} />
        </section>
      </>
    );
  if (section === "User & Role Directory")
    return (
      <>
        <div className="directory-toolbar panel-card">
          <div>
            <span className="eyebrow">CAMPUS ACCOUNTS</span>
            <h2>People and their workspaces.</h2>
            <p>Browse accounts and keep role access appropriate.</p>
          </div>
          <button
            className="button button-primary button-sm"
            onClick={() => setInviteOpen((open) => !open)}
          >
            <Plus size={15} /> {inviteOpen ? "Close invite form" : "Invite user"}
          </button>
        </div>
        {inviteOpen && (
          <form className="admin-form panel-card" onKeyDown={(event) => { if (event.key === "Enter" && (event.nativeEvent.isComposing || event.keyCode === 229)) event.preventDefault(); }} onSubmit={(event) => {
            event.preventDefault();
            onInviteUser({ name: inviteName.trim(), email: inviteEmail.trim().toLowerCase(), role: inviteRole, details: inviteDetails.trim() });
            setInviteName("");
            setInviteEmail("");
            setInviteDetails("");
            setInviteOpen(false);
          }}>
            <label>Full name<input required value={inviteName} onChange={(event) => setInviteName(event.target.value)} placeholder="e.g. Taylor Lee" /></label>
            <label>Email address<input required type="email" value={inviteEmail} onChange={(event) => setInviteEmail(event.target.value)} placeholder="name@school.edu" /></label>
            <label>Role<select value={inviteRole} onChange={(event) => setInviteRole(event.target.value)}><option>Student</option><option>Faculty</option><option>Administrator</option></select></label>
            <label>Program or department<input required value={inviteDetails} onChange={(event) => setInviteDetails(event.target.value)} placeholder="e.g. BS Information Technology" /></label>
            <button className="button button-primary button-sm" type="submit">Send invitation <ArrowRight size={14} /></button>
          </form>
        )}
        <div className="filter-tabs">
          {["All", "Students", "Faculty", "Administrators"].map((x, i) => (
            <button
              key={x}
              className={i === 0 ? "active" : ""}
              onClick={(e: any) => {
                document
                  .querySelectorAll(".filter-tabs button")
                  .forEach((el) => el.classList.remove("active"));
                e.currentTarget.classList.add("active");
              }}
            >
              {x}
              <span>{["1,412", "1,248", "156", "8"][i]}</span>
            </button>
          ))}
        </div>
        <section className="panel-card users-panel">
          {adminUsers.map((user: AdminUserRecord, index: number) => (
            <div className="user-row" key={user.id}>
              <span className={`role-avatar ${index % 2 ? "avatar-soft" : ""}`}>
                {user.name.split(" ").map((part: string) => part[0]).join("").slice(0, 2).toUpperCase()}
              </span>
              <span><b>{user.name}</b><small>{user.email ?? user.details}</small>{user.email && <small>{user.details}</small>}</span>
              <span className="role-tag">{user.role}</span>
              <span className={`task-status ${user.status === "Active" ? "status-done" : "status-active"}`}>{user.status}</span>
              <button className="subtle-button admin-remove-user" onClick={() => onRemoveUser(user.id)} aria-label={`Remove ${user.name}`} title={`Remove ${user.name}`}>
                <X size={16} />
              </button>
            </div>
          ))}
          {adminUsers.length === 0 && <p className="admin-empty-state">No user accounts are listed yet.</p>}
        </section>
      </>
    );
  if (section === "Campus Logs")
    return (
      <>
        <div className="analytics-summary panel-card">
          <div>
            <span className="eyebrow">CAMPUS ANALYTICS &amp; LOGS</span>
            <h2>Understand participation in context.</h2>
            <p>
              Aggregated, in-app signals describe platform engagement. They are
              not a measure of student ability.
            </p>
          </div>
          <div className="analytics-overview">
            <div>
              <b>78%</b>
              <small>
                weekly platform
                <br />
                engagement
              </small>
            </div>
            <div>
              <b>86</b>
              <small>
                active
                <br />
                subjects
              </small>
            </div>
            <button
              className="button button-outline button-sm"
              onClick={() =>
                showNotice("Campus report prepared for this prototype.")
              }
            >
              <Download size={14} /> Export report
            </button>
          </div>
        </div>
        <div className="admin-analytics-grid">
          <section className="panel-card">
            <span className="eyebrow">ENGAGEMENT SNAPSHOT</span>
            <h2>Learning, in context.</h2>
            <div className="engagement-bars">
              {[
                ["Mon", 72],
                ["Tue", 84],
                ["Wed", 66],
                ["Thu", 91],
                ["Fri", 77],
                ["Sat", 42],
                ["Sun", 36],
              ].map((x: any) => (
                <div key={x[0]}>
                  <i style={{ height: `${x[1]}%` }} />
                  <span>{x[0]}</span>
                </div>
              ))}
            </div>
            <small className="analytics-ethics">
              <ShieldCheck size={14} /> Aggregated activity only; individual
              study stays private to its course context.
            </small>
          </section>
          <section className="panel-card">
            <span className="eyebrow">RECENT PUBLISHING LOG</span>
            <h2>Course activity</h2>
            {[
              ["Jamie Dela Cruz", "Study summary to CS302", "Today, 9:14 AM"],
              ["Mika Santos", "Practice quiz to IT401", "Yesterday"],
              ["Jamie Dela Cruz", "Slides updated in SEC4A", "Dec 11"],
            ].map((x: any) => (
              <div className="log-row" key={x[1]}>
                <span className="log-icon">
                  <FileText size={15} />
                </span>
                <span>
                  <b>{x[1]}</b>
                  <small>
                    {x[0]} <i /> {x[2]}
                  </small>
                </span>
                <CheckCircle2 size={15} />
              </div>
            ))}
          </section>
        </div>
        <div className="inline-guardrail">
          <ShieldCheck size={15} /> Campus analytics are scoped to learning
          activity inside the app. No off-platform tracking or emotional AI.
        </div>
      </>
    );
  return (
    <SettingsView
      settingsSaved={settingsSaved}
      setSettingsSaved={setSettingsSaved}
      showNotice={showNotice}
    />
  );
}
function AdminSubjectTable({ subjects, onAddSubject, showNotice, archivedCodes, onToggleArchive }: any) {
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [faculty, setFaculty] = useState("");

  return (
    <>
      <form id="admin-subject-form" className="admin-form panel-card" onKeyDown={(event) => { if (event.key === "Enter" && (event.nativeEvent.isComposing || event.keyCode === 229)) event.preventDefault(); }} onSubmit={(event) => {
        event.preventDefault();
        onAddSubject({ code, name, faculty });
        setCode("");
        setName("");
        setFaculty("");
      }}>
        <label>Subject name<input required value={name} onChange={(event) => setName(event.target.value)} placeholder="e.g. Introduction to Programming" /></label>
        <label>Subject code<input required value={code} onChange={(event) => setCode(event.target.value.toUpperCase())} placeholder="e.g. CS101" maxLength={12} /></label>
        <label>Assigned faculty<input required value={faculty} onChange={(event) => setFaculty(event.target.value)} placeholder="e.g. Jamie Dela Cruz" /></label>
        <button className="button button-primary button-sm" type="submit"><Plus size={15} /> Create subject</button>
      </form>
      <div className="directory-table">
        <div className="directory-table-head"><span>SUBJECT CODE</span><span>COURSE</span><span>FACULTY</span><span>ENROLLED</span><span>STATUS</span><span /></div>
        {subjects.map((subject: AdminSubjectRecord, index: number) => (
          <div className="directory-table-row" key={subject.code}>
            <span className="course-code">{subject.code}</span>
            <span><b>{subject.name}</b></span>
            <span>{subject.faculty}</span>
            <span>{subject.enrolled} students</span>
            <span><i className={`risk-indicator ${subject.status === "Inactive" ? "risk-at-risk" : "risk-on-track"}`} />{subject.status}</span>
            <button type="button" className="subtle-button archive-subject-button" onClick={() => onToggleArchive(subject.code)} aria-label={`${archivedCodes.includes(subject.code) ? "Restore" : "Archive"} ${subject.code}`} title={archivedCodes.includes(subject.code) ? "Restore subject" : "Archive subject"}>{archivedCodes.includes(subject.code) ? <RotateCcw size={16} /> : <Archive size={16} />}</button>
          </div>
        ))}
      </div>
    </>
  );
}
