import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import ReactPaginateModule from 'react-paginate';
import toast, { Toaster } from 'react-hot-toast';
import css from './App.module.css';
import SearchBar from '../SearchBar/SearchBar';
import MovieGrid from '../MovieGrid/MovieGrid';
import Loader from '../Loader/Loader';
import ErrorMessage from '../ErrorMessage/ErrorMessage';
import ArrowIcon from '../ArrowIcon/ArrowIcon';
import MovieModal from '../MovieModal/MovieModal';
import { fetchMovies } from '../../services/movieService';
import type { Movie } from '../../types/movie';

const ReactPaginate =
    (ReactPaginateModule as unknown as { default?: typeof ReactPaginateModule }).default ??
    ReactPaginateModule;

export default function App() {
    const [query, setQuery] = useState('');
    const [page, setPage] = useState(1);
    const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);

    const { data, isLoading, isError, isSuccess } = useQuery({
        queryKey: ['movies', query, page],
        queryFn: () => fetchMovies(query, page),
        enabled: query !== '',
        placeholderData: (previousData, previousQuery) =>
            previousQuery?.queryKey[1] === query ? previousData : undefined,
    });

    const movies = data?.results ?? [];
    const totalPages = data?.total_pages ?? 0;

    useEffect(() => {
        if (isSuccess && data.results.length === 0) {
            toast.error('No movies found for your request.');
        }
    }, [isSuccess, data]);

    const handleSearch = (newQuery: string) => {
        setQuery(newQuery);
        setPage(1);
    };

    const closeModal = () => {
        setSelectedMovie(null);
    };

    return (
        <div className={css.app}>
            <SearchBar onSubmit={handleSearch} />
            {totalPages > 1 && (
                <ReactPaginate
                    pageCount={totalPages}
                    pageRangeDisplayed={5}
                    marginPagesDisplayed={1}
                    onPageChange={({ selected }) => setPage(selected + 1)}
                    forcePage={page - 1}
                    containerClassName={css.pagination}
                    activeClassName={css.active}
                    nextLabel={<ArrowIcon direction="right" />}
                    previousLabel={<ArrowIcon direction="left" />}
                />
            )}
            {isLoading && <Loader />}
            {isError && <ErrorMessage />}
            {movies.length > 0 && <MovieGrid movies={movies} onSelect={setSelectedMovie} />}
            {selectedMovie && <MovieModal movie={selectedMovie} onClose={closeModal} />}
            <Toaster position="top-right" />
        </div>
    );
}
