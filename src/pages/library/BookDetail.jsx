import { Link, useParams } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import BookCover from "../../components/library/BookCover";
import { BOOKS, STATUS_LABEL, estimatedReadTime, getBook } from "../../data/library/books";

const STAMP_COLOR = { reading: "text-[#8c3b33]", read: "text-[#35593f]", "to-read": "text-charcoal/75" };
const keyClass = "text-[0.7rem] uppercase tracking-[0.14em] text-dark-night/55";

function Field({ label, children }) {
  return (
    <div className="grid grid-cols-1 gap-x-4 gap-y-0.5 py-1.5 sm:grid-cols-[9rem_1fr] sm:py-1">
      <dt className={keyClass}>{label}</dt>
      <dd className="m-0 text-sm text-charcoal">{children}</dd>
    </div>
  );
}

function BackLink() {
  return (
    <Link
      to="/library"
      className="inline-block border-b border-dark-night/30 pb-0.5 font-serif text-base italic text-dark-night transition-colors duration-200 hover:border-dark-night"
    >
      ← Back to the shelf
    </Link>
  );
}

function NotFound({ slug }) {
  return (
    <section className="mx-auto max-w-3xl px-6 py-20 md:py-32">
      <BackLink />
      <div className="catalog-card typewriter mt-10 px-6 pb-14 pt-6 sm:px-10">
        <p className={`catalog-card-rule pb-3 ${keyClass}`}>Card catalogue</p>
        <p className="mt-6 text-lg text-charcoal">No card filed under “{slug}”.</p>
        <p className="mt-2 text-sm text-dark-night/75">It may have been re-shelved. Try the shelf instead.</p>
      </div>
    </section>
  );
}

export default function BookDetail() {
  const { slug } = useParams();
  const book = getBook(slug);
  if (!book) return <NotFound slug={slug} />;

  const i = BOOKS.indexOf(book);
  const prev = BOOKS[i - 1];
  const next = BOOKS[i + 1];
  const readTime = estimatedReadTime(book.pages);
  const tags = [...book.genres, ...(book.vibeTags ?? [])];
  const hasNotes = book.shortNote || book.bestQuote || book.review;

  return (
    <section className="mx-auto max-w-5xl px-6 py-16 md:px-10 md:py-24">
      <BackLink />

      <div className="mt-10 grid items-start gap-10 md:grid-cols-[15rem_1fr] md:gap-14">
        <div className="mx-auto w-44 md:w-full">
          <BookCover key={book.slug} book={book} className="-rotate-[1.5deg]" eager />
        </div>

        <article className="catalog-card typewriter px-5 pb-14 pt-5 sm:px-9 sm:pt-7" aria-label={`Catalog card for ${book.title}`}>
          <div className="catalog-card-rule flex items-start justify-between gap-4 pb-3">
            <p className={`${keyClass} pt-1`}>From the home shelf</p>
            <span className={`catalog-stamp ${STAMP_COLOR[book.status]}`}>{STATUS_LABEL[book.status]}</span>
          </div>

          <h1 className="mt-5 font-['Cormorant_Garamond',serif] text-3xl font-semibold leading-[1.1] text-charcoal sm:text-[2.6rem]">{book.title}</h1>
          <p className="mt-2 font-serif text-base italic text-dark-night/85">
            {book.author}
            {book.translator && <span className="not-italic text-dark-night/65"> · translated by {book.translator}</span>}
          </p>

          <dl className="mt-6 border-t border-dashed border-temple-grey pt-3">
            {book.series && <Field label="Series">{book.series}</Field>}
            {book.originalYear != null && <Field label="Published">{book.originalYear}</Field>}
            {readTime && <Field label="Est. read time">{readTime}</Field>}
            {book.startedDate && <Field label="Started">{book.startedDate}</Field>}
            {book.finishedDate && <Field label="Finished">{book.finishedDate}</Field>}
            {book.reread && <Field label="Reread">Yes</Field>}
          </dl>

          <ul className="mt-4 flex list-none flex-wrap gap-1.5 p-0" aria-label="Genres and vibe">
            {tags.map((t) => (
              <li key={t} className="rounded-sm border border-dark-night/15 bg-white/40 px-2 py-0.5 font-label text-[0.62rem] uppercase tracking-[0.12em] text-dark-night/75">
                {t}
              </li>
            ))}
          </ul>

          {/* Score / recommendation slip */}
          <div className="score-slip mt-7 grid gap-x-6 gap-y-2 px-4 py-3 sm:grid-cols-[auto_1fr]">
            <div>
              <p className={keyClass}>Score</p>
              <p className="mt-0.5 font-['Cormorant_Garamond',serif] text-2xl font-semibold text-charcoal">
                {book.rating != null ? `${book.rating}/10` : "—"}
              </p>
            </div>
            <div className="space-y-1 text-sm text-charcoal">
              {book.bestFor && (
                <p>
                  <span className={keyClass}>Best for · </span>
                  {book.bestFor}
                </p>
              )}
              {book.skipIf && (
                <p>
                  <span className={keyClass}>Skip if · </span>
                  {book.skipIf}
                </p>
              )}
              {!book.bestFor && !book.skipIf && (
                <p className="pt-2 font-serif italic text-dark-night/60">{book.rating != null ? "No recommendation written yet." : "Not scored yet."}</p>
              )}
            </div>
          </div>

          {/* Ruled review area */}
          <div className="mt-8">
            <p className={keyClass}>Notes</p>
            <div className="ruled mt-1 min-h-[7rem] font-serif text-base text-charcoal">
              {hasNotes ? (
                <div className="[&_a]:underline [&_p]:m-0">
                  {book.shortNote && <p>{book.shortNote}</p>}
                  {book.bestQuote && <p className="italic">“{book.bestQuote}”</p>}
                  {book.review && <ReactMarkdown>{book.review}</ReactMarkdown>}
                </div>
              ) : (
                <p className="m-0 italic text-dark-night/55">Still annotating…</p>
              )}
            </div>
          </div>
        </article>
      </div>

      <nav className="mt-16 flex flex-wrap justify-between gap-6 border-t border-temple-grey pt-8" aria-label="Neighbouring books">
        {prev ? (
          <Link to={`/library/books/${prev.slug}`} className="group max-w-[45%]">
            <span className="font-label text-xs font-light uppercase tracking-[0.2em] text-charcoal">← Previous</span>
            <span className="mt-1 block font-serif text-base text-dark-night group-hover:underline">{prev.title}</span>
          </Link>
        ) : (
          <span />
        )}
        {next && (
          <Link to={`/library/books/${next.slug}`} className="group ml-auto max-w-[45%] text-right">
            <span className="font-label text-xs font-light uppercase tracking-[0.2em] text-charcoal">Next →</span>
            <span className="mt-1 block font-serif text-base text-dark-night group-hover:underline">{next.title}</span>
          </Link>
        )}
      </nav>
    </section>
  );
}
