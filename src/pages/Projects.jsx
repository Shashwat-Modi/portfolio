import { Link } from "react-router-dom";
import { projectsData } from "../data/contentData";

function ProjectRow({ project, index }) {
  const reversed = index % 2 === 1;

  return (
    <article
      className={`flex flex-col md:min-h-[26rem] ${reversed ? "md:flex-row-reverse" : "md:flex-row"}`}
    >
      <div className="relative h-64 w-full overflow-hidden md:h-auto md:w-[60%]">
        <img
          src={project.image}
          alt={project.imageAlt ?? `${project.title} — abstract technology and data architecture`}
          className="h-full w-full object-cover"
          loading="lazy"
        />
      </div>

      <div className="flex w-full items-center bg-frozen-dew md:w-[40%] select-text selection:bg-charcoal selection:text-snowfall">
        <div className="border-4 border-white p-8 md:p-10">
          <span className="font-oldstyle-nums font-serif text-base font-bold text-dark-night/70">{String(index + 1).padStart(2, "0")}</span>
          <h2 className="mt-4 font-serif text-xl text-dark-night sm:text-2xl">{project.title}</h2>
          <p className="mt-4 text-base md:text-lg font-normal leading-relaxed text-dark-night">{project.description}</p>
          {project.metric && (
            <p className="mt-4 font-serif text-sm uppercase tracking-[0.25em] text-charcoal">
              {project.metric}
            </p>
          )}
          {project.link && (
            <Link
              to={project.link}
              className="mt-6 inline-block border-b border-dark-night/30 pb-0.5 font-serif text-base italic text-dark-night transition-colors duration-200 hover:border-dark-night"
            >
              Under the hood →
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}

export default function Projects() {
  return (
    <section className="mx-auto max-w-6xl px-6 py-20 md:px-10 md:py-32">
      <h1 className="font-serif text-3xl text-dark-night sm:text-4xl md:text-5xl">Projects</h1>

      <div className="mt-20 flex flex-col gap-16 md:mt-28 md:gap-20">
        {projectsData.map((project, i) => (
          <ProjectRow key={project.id} project={project} index={i} />
        ))}
      </div>
    </section>
  );
}
