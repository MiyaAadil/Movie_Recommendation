import type { MovieDetail } from "./types";
import { Star } from "lucide-react";

interface MovieCardProps {
  movie: MovieDetail;
}

const MovieCard = ({ movie }: MovieCardProps) => (
  <article className="group overflow-hidden rounded-xl border border-[#e7e2d9] bg-white transition-transform duration-300 hover:-translate-y-1">
    <div className="aspect-[2/2.8] overflow-hidden bg-[#ebe8e1]">
      {movie.poster ? (
        <img src={movie.poster} alt={`Poster for ${movie.title}`} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
      ) : (
        <div className="flex h-full items-center justify-center px-4 text-center font-serif text-sm text-[#918b80]">Poster unavailable</div>
      )}
    </div>
    <div className="p-3 sm:p-4">
      <h3 className="line-clamp-2 font-serif text-base leading-snug text-[#24231f] sm:text-lg">{movie.title}</h3>
      <div className="mt-2 flex items-center justify-between gap-2 text-xs text-[#918b80]">
        <span>{movie.year > 0 ? movie.year : "Year unknown"}</span>
        <span className="inline-flex items-center gap-1 text-[#b96d32]"><Star size={13} className="fill-current" />{movie.rating.toFixed(1)}</span>
      </div>
      <p className="mt-3 line-clamp-3 text-xs leading-5 text-[#6f6b63]">{movie.synopsis}</p>
    </div>
  </article>
);

export default MovieCard;
