import { lazy, Suspense } from "react";
import { Route, Routes } from "react-router-dom";
import Layout from "./components/Layout";
import Home from "./pages/Home";
import Projects from "./pages/Projects";
import Journey from "./pages/Journey";
import Compiling from "./pages/Compiling";
import Notebook, { NotebookEntry } from "./pages/Notebook";
import NotFound from "./pages/NotFound";
import Contact from "./pages/Contact";
import Canvas from "./pages/Canvas";

// Lazy-loaded so the ~94 KB squad-fit dataset ships only with this page.
const IplMatchEngine = lazy(() => import("./pages/IplMatchEngine"));
// Scrapbook pages are lazy so the entry facts JSON never lands in the main bundle.
const Scrapbook = lazy(() => import("./pages/Scrapbook"));
const Geminids2026 = lazy(() => import("./pages/scrapbook/Geminids2026"));
// Library pages are lazy so the book catalogue ships only with /library.
const Library = lazy(() => import("./pages/Library"));
const BookDetail = lazy(() => import("./pages/library/BookDetail"));
const Movies = lazy(() => import("./pages/library/Movies"));
const PlaysIndex = lazy(() => import("./pages/library/Plays").then((m) => ({ default: m.PlaysIndex })));
const PlayDetail = lazy(() => import("./pages/library/Plays").then((m) => ({ default: m.PlayDetail })));
const LibraryIndex = lazy(() => import("./pages/library/LibraryIndex"));

function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/projects" element={<Projects />} />
        <Route
          path="/projects/ipl-match-engine"
          element={
            <Suspense fallback={<div className="min-h-screen" />}>
              <IplMatchEngine />
            </Suspense>
          }
        />
        <Route
          path="/scrapbook"
          element={
            <Suspense fallback={<div className="min-h-screen" />}>
              <Scrapbook />
            </Suspense>
          }
        />
        <Route
          path="/scrapbook/geminids-2026"
          element={
            <Suspense fallback={<div className="min-h-screen" />}>
              <Geminids2026 />
            </Suspense>
          }
        />
        <Route path="/journey" element={<Journey />} />
        <Route path="/compiling" element={<Compiling />} />
        <Route path="/notebook" element={<Notebook />} />
        <Route path="/notebook/:slug" element={<NotebookEntry />} />
        <Route
          path="/library"
          element={
            <Suspense fallback={<div className="min-h-screen" />}>
              <Library />
            </Suspense>
          }
        />
        <Route
          path="/library/books/:slug"
          element={
            <Suspense fallback={<div className="min-h-screen" />}>
              <BookDetail />
            </Suspense>
          }
        />
        <Route
          path="/library/movies"
          element={
            <Suspense fallback={<div className="min-h-screen" />}>
              <Movies />
            </Suspense>
          }
        />
        <Route
          path="/library/plays"
          element={
            <Suspense fallback={<div className="min-h-screen" />}>
              <PlaysIndex />
            </Suspense>
          }
        />
        <Route
          path="/library/plays/:slug"
          element={
            <Suspense fallback={<div className="min-h-screen" />}>
              <PlayDetail />
            </Suspense>
          }
        />
        <Route
          path="/library/index"
          element={
            <Suspense fallback={<div className="min-h-screen" />}>
              <LibraryIndex />
            </Suspense>
          }
        />
        <Route path="/contact" element={<Contact />} />
        <Route path="/canvas" element={<Canvas />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}

export default App;
