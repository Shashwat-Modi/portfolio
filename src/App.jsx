import { lazy, Suspense } from "react";
import { Route, Routes } from "react-router-dom";
import Layout from "./components/Layout";
import Home from "./pages/Home";
import Projects from "./pages/Projects";
import Journey from "./pages/Journey";
import Compiling from "./pages/Compiling";
import Library from "./pages/Library";
import Contact from "./pages/Contact";
import Canvas from "./pages/Canvas";

// Lazy-loaded so the ~94 KB squad-fit dataset ships only with this page.
const IplMatchEngine = lazy(() => import("./pages/IplMatchEngine"));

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
        <Route path="/journey" element={<Journey />} />
        <Route path="/compiling" element={<Compiling />} />
        <Route path="/library" element={<Library />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/canvas" element={<Canvas />} />
      </Route>
    </Routes>
  );
}

export default App;
