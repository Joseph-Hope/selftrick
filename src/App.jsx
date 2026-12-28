import { lazy, Suspense } from "react";
import { Link, Navigate, Route, Routes, useLocation } from "react-router";
import { Icon } from "./components/ui.jsx";
import { useStore } from "./lib/store.jsx";
import Account from "./pages/Account.jsx";
import { Adhd, Focus, Join, With } from "./pages/Adhd.jsx";
import { Board, Goal, NewWish, Ways } from "./pages/Board.jsx";
import Feed from "./pages/Feed.jsx";
import { Cards, Deck } from "./pages/Cards.jsx";
import Discipline from "./pages/Discipline.jsx";
import { Course, Courses } from "./pages/Courses.jsx";
import { Games, MindGame } from "./pages/Games.jsx";
import Journal from "./pages/Journal.jsx";
import Notes from "./pages/Notes.jsx";
import { Buffett, Path, Paths } from "./pages/Paths.jsx";
import Privacy from "./pages/Privacy.jsx";
import Progress from "./pages/Progress.jsx";
import { Areas, Journey, Level, Plan, Problem, Welcome } from "./pages/Start.jsx";
import Totals from "./pages/Totals.jsx";
import Videos from "./pages/Videos.jsx";
import Won from "./pages/Won.jsx";
import { FeedKnows, Look, You } from "./pages/You.jsx";

const Chess = lazy(() => import("./pages/Chess.jsx"));

const tabs = [
  ["today", "Today", ["today", "won", "with"]],
  ["paths", "Paths", ["paths", "journey", "buffett", "learn", "cards", "games"]],
  ["board", "Board", ["board"]],
  ["progress", "Progress", ["progress", "notes", "journal"]],
  ["you", "You", ["you", "adhd", "account", "privacy", "videos", "totals", "discipline"]],
];
const without = ["", "problem", "plan", "areas", "level", "focus", "join"];

export default function App() {
  const { s } = useStore();
  const here = useLocation().pathname.split("/")[1];
  const nav = s.started && !without.includes(here);
  return (
    <>
      <Routes>
        <Route path="/" element={s.started ? <Navigate to="/today" replace /> : <Welcome />} />
        <Route path="/problem" element={<Problem />} />
        <Route path="/journey" element={<Journey />} />
        <Route path="/plan" element={<Plan />} />
        <Route path="/areas" element={<Areas />} />
        <Route path="/level" element={<Level />} />
        <Route path="/account" element={<Account />} />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="/totals" element={<Totals />} />
        <Route path="/videos" element={<Videos />} />
        <Route path="/join" element={<Join />} />
        <Route path="/focus" element={<Focus />} />
        <Route path="/you/look" element={<Look />} />
        {s.started && (
          <>
            <Route path="/today" element={<Feed />} />
            <Route path="/won" element={<Won />} />
            <Route path="/paths" element={<Paths />} />
            <Route path="/paths/:id" element={<Path />} />
            <Route path="/learn" element={<Courses />} />
            <Route path="/learn/:id" element={<Course />} />
            <Route path="/cards" element={<Cards />} />
            <Route path="/cards/:id" element={<Deck />} />
            <Route path="/games" element={<Games />} />
            <Route path="/games/:id" element={<MindGame />} />
            {["/games/chess", "/games/chess/:id"].map((path) => (
              <Route key={path} path={path} element={<Suspense fallback={<main className="paper min-h-dvh" />}><Chess /></Suspense>} />
            ))}
            <Route path="/journal" element={<Journal />} />
            <Route path="/notes" element={<Notes />} />
            <Route path="/buffett" element={<Buffett />} />
            <Route path="/board" element={<Board />} />
            <Route path="/board/new" element={<NewWish />} />
            <Route path="/board/:id" element={<Goal />} />
            <Route path="/board/:id/ways" element={<Ways />} />
            <Route path="/progress" element={<Progress />} />
            <Route path="/discipline" element={<Discipline />} />
            <Route path="/adhd" element={<Adhd />} />
            <Route path="/with" element={<With />} />
            <Route path="/you" element={<You />} />
            <Route path="/you/feed" element={<FeedKnows />} />
          </>
        )}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      {nav && (
        <nav aria-label="Main" className="nav fixed inset-x-3.5 bottom-4 z-10 mx-auto flex max-w-md gap-0.5 rounded-full p-1.5 lg:inset-x-auto lg:left-5 lg:top-5 lg:bottom-5 lg:w-48 lg:flex-col lg:gap-1.5 lg:rounded-[28px] lg:p-3">
          <p className="hidden px-3 pt-2 pb-6 text-xl font-bold tracking-tight lg:block" style={{ fontStretch: "118%" }}>
            Selftrick
          </p>
          {tabs.map(([id, label, owns]) => (
            <Link key={id} to={`/${id}`} aria-current={owns.includes(here) ? "page" : undefined} className="min-w-0 flex-1 lg:flex-none! lg:flex-row! lg:justify-start! lg:gap-3! lg:px-4 lg:text-base!">
              <Icon name={id} />
              {label}
            </Link>
          ))}
        </nav>
      )}
    </>
  );
}
