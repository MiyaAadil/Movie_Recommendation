import { useState, type FormEvent } from "react";
import { ArrowDown, ArrowRight, Clapperboard, Search, Sparkles } from "lucide-react";
import type { MovieDetail, AppStatus } from "./types";
import MovieCard from "./MovieCard";

const moods = [
  "Something clever and a little strange",
  "A comfort watch for a rainy night",
  "A tense mystery with a great twist",
];

const App = () => {
  const [query, setQuery] = useState("");
  const [movies, setMovies] = useState<MovieDetail[]>([]);
  const [status, setStatus] = useState<AppStatus>("idle");
  const [errorMessage, setErrorMessage] = useState("");

  const handleSearch = async (event?: FormEvent<HTMLFormElement>) => {
    event?.preventDefault();
    if (!query.trim() || status === "loading") return;

    setStatus("loading");
    setErrorMessage("");

    try {
      const recommendRes = await fetch("/api/recommend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: query }),
      });
      const recommendData = await recommendRes.json();

      if (!recommendRes.ok || "error" in recommendData) {
        throw new Error(recommendData.error || "Failed to get recommendations");
      }

      const detailsRes = await fetch("/api/movie-details", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ titles: recommendData.titles }),
      });
      const detailsData = await detailsRes.json();

      if (!detailsRes.ok || "error" in detailsData) {
        throw new Error(detailsData.error || "Failed to fetch movie details");
      }

      setMovies(detailsData.movies);
      setStatus("success");
      window.setTimeout(() => document.getElementById("recommendations")?.scrollIntoView({ behavior: "smooth", block: "start" }), 80);
    } catch (err) {
      setStatus("error");
      setErrorMessage(err instanceof Error ? err.message : "Something went wrong");
    }
  };

  const chooseMood = (mood: string) => {
    setQuery(mood);
    document.getElementById("movie-search")?.focus();
  };

  return (
    <main className="min-h-screen bg-[#f7f5f0] text-[#24231f]">
      <header className="mx-auto flex w-full max-w-7xl items-center justify-between px-6 py-5 sm:px-10 lg:px-14">
        <a href="#home" className="flex items-center gap-2.5" aria-label="Reelgood home">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#d66a4c] text-white"><Clapperboard size={17} strokeWidth={1.8} /></span>
          <span className="font-serif text-[21px] font-semibold tracking-tight">reelgood<span className="text-[#d66a4c]">.</span></span>
        </a>
        <a href="#movie-search" className="rounded-full border border-[#dedbd3] px-4 py-2 text-sm font-medium transition-colors hover:border-[#24231f]">Find a film <ArrowRight className="ml-1 inline" size={14} /></a>
      </header>

      <section id="home" className="mx-auto grid max-w-7xl items-center gap-8 px-6 pb-14 pt-10 sm:gap-10 sm:px-10 md:grid-cols-[minmax(0,1.1fr)_minmax(0,.9fr)] md:gap-8 md:pb-20 md:pt-16 lg:px-14 lg:pt-20">
        <div className="min-w-0 max-w-2xl">
          <p className="mb-6 flex items-center gap-2 text-xs font-semibold uppercase tracking-[.2em] text-[#d66a4c]">Your next movie night, sorted</p>
          <h1 className="font-serif text-[clamp(2.8rem,8vw,6.8rem)] leading-[.96] tracking-[-.055em]">A good film<br />finds you <em className="font-normal text-[#d66a4c]">here.</em></h1>
          <p className="mt-7 max-w-lg text-base leading-7 text-[#6f6b63] sm:text-lg sm:leading-8">Tell us the mood, the setting, or the plot you can’t stop thinking about. We’ll find six movies worth your evening.</p>
        </div>

        <div className="relative mx-auto w-full min-w-0 max-w-[440px] md:ml-auto">
          <div className="relative aspect-[4/3] overflow-hidden rounded-[1.25rem] bg-[#d66a4c] sm:rounded-[1.75rem] md:aspect-square">
            <img className="absolute inset-0 h-full w-full object-cover object-center" src="/movie-poster.webp" alt="A collage of movie posters, from classic dramas to modern adventures" />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/65 via-black/20 to-transparent px-5 pb-5 pt-16 sm:px-7 sm:pb-7">
              <p className="text-xs font-medium uppercase tracking-[.18em] text-white/80">A little bit of everything</p>
              <p className="mt-1 font-serif text-2xl text-white sm:text-3xl">Find your kind of story.</p>
            </div>
          </div>
        </div>
      </section>

      <section id="movie-search" className="mx-auto max-w-7xl scroll-mt-8 px-6 pb-16 sm:px-10 lg:px-14">
        <div className="rounded-[1.5rem] border border-[#e7e2d9] bg-white p-5 shadow-[0_16px_50px_-38px_rgba(50,40,25,.35)] sm:rounded-[1.75rem] sm:p-8">
          <div className="mb-5 flex items-end justify-between gap-4">
            <div>
              <h2 className="mt-2 font-serif text-2xl tracking-tight sm:text-3xl">What are you in the mood for?</h2>
            </div>
          </div>
          <form onSubmit={handleSearch} className="flex flex-col gap-3 sm:flex-row">
            <label className="flex min-h-[58px] flex-1 items-center gap-3 rounded-xl border border-[#e7e2d9] bg-[#faf9f6] px-4 transition-colors focus-within:border-[#d66a4c]">
              <Search size={19} className="shrink-0 text-[#918b80]" />
              <input
                id="movie-search"
                type="text"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="A cozy mystery set by the sea..."
                className="w-full bg-transparent text-sm text-[#24231f] outline-none placeholder:text-[#aaa49a] sm:text-base"
              />
            </label>
            <button type="submit" disabled={status === "loading" || !query.trim()} className="min-h-[58px] rounded-xl bg-[#24231f] px-7 text-sm font-semibold text-white transition-colors hover:bg-[#d66a4c] disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer">
              {status === "loading" ? "Finding your movies..." : <>Find my movies <ArrowRight className="ml-2 inline" size={16} /></>}
            </button>
          </form>
          {status === "error" && <p role="alert" className="mt-3 text-sm text-[#b44835]">{errorMessage}</p>}
          <div className="mt-5 flex flex-wrap items-center gap-2">
            <span className="mr-1 text-xs text-[#918b80]">Try:</span>
            {moods.map((mood) => <button key={mood} type="button" onClick={() => chooseMood(mood)} className="rounded-full border border-[#e7e2d9] px-3 py-2 text-left text-xs text-[#6f6b63] transition-colors hover:border-[#d66a4c] hover:text-[#b44835] cursor-pointer">{mood}</button>)}
          </div>
        </div>
      </section>

      {status === "success" && (
        <section id="recommendations" className="mx-auto max-w-7xl scroll-mt-8 px-6 pb-20 sm:px-10 lg:px-14">
          <div className="mb-7 flex flex-col justify-between gap-2 border-b border-[#e7e2d9] pb-5 sm:flex-row sm:items-end">
            <div><p className="text-xs font-semibold uppercase tracking-[.18em] text-[#d66a4c]">Picked for your mood</p><h2 className="mt-2 font-serif text-3xl tracking-tight">Your next six</h2></div>
            <p className="max-w-md text-sm text-[#6f6b63]">Inspired by “{query}”</p>
          </div>
          {movies.length ? <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6 lg:gap-5">{movies.map((movie) => <MovieCard key={movie.title} movie={movie} />)}</div> : <p className="py-10 text-center text-[#6f6b63]">No matches found. Try describing your mood another way.</p>}
        </section>
      )}

      {status !== "success" && <section id="how-it-works" className="mx-auto flex max-w-7xl flex-col gap-5 border-t border-[#e7e2d9] px-6 py-8 text-sm text-[#6f6b63] sm:flex-row sm:items-center sm:justify-between sm:px-10 lg:px-14"><p><span className="mr-3 font-serif text-lg text-[#d66a4c]">01</span> Describe the kind of story you want.</p><p><span className="mr-3 font-serif text-lg text-[#d66a4c]">02</span> Get six films picked around it.</p><p><span className="mr-3 font-serif text-lg text-[#d66a4c]">03</span> Settle in and press play.</p></section>}

      <footer className="mx-auto flex max-w-7xl items-center justify-between px-6 py-6 text-xs text-[#918b80] sm:px-10 lg:px-14"><span>For the love of a good story.</span></footer>
    </main>
  );
};

export default App;
