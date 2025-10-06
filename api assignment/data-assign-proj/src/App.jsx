import React, { useState, useEffect } from "react";

// --- Theme Management Hook (Simplified useDarkMode) ---
/**
 * Custom hook to manage the 'dark' class on the <html> element
 * based on a 'light' or 'dark' preference stored in local storage.
 */
const useDarkMode = () => {
  // State to store the current explicit theme mode ('light' or 'dark')
  // Fallback logic: check local storage, otherwise check OS preference for initial load
  const [mode, setMode] = useState(() => {
    const storedMode = localStorage.getItem("theme-mode");
    if (storedMode === "dark" || storedMode === "light") {
      return storedMode;
    }
    // Initial setup: use OS preference if no manual setting exists
    return window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  });

  // Effect to apply theme class to the document <html> element
  useEffect(() => {
    const root = window.document.documentElement;

    // Apply or remove the 'dark' class based on the 'mode' state
    if (mode === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }

    // Save the explicit preference to local storage
    localStorage.setItem("theme-mode", mode);
  }, [mode]); // Re-run effect whenever the mode state changes

  // Function to handle the theme selection from the UI (toggles between 'light', 'dark', or 'system')
  const handleThemeChange = (newMode) => {
    // If the user selects 'system', use the OS preference, otherwise use the selected mode
    if (newMode === "system") {
      setMode(
        window.matchMedia("(prefers-color-scheme: dark)").matches
          ? "dark"
          : "light"
      );
      // NOTE: For 'system', we don't save a preference in local storage in a real app,
      // but for this simplified hook, we'll let the useEffect save the resulting 'dark'/'light' mode.
    } else {
      setMode(newMode);
    }
  };

  return [mode, handleThemeChange];
};

// --- Reusable MovieCard Component (Tailwind CSS) ---
const MovieCard = ({ movie }) => {
  return (
    // Tailwind dark: prefix handles all theme switching based on <html> class
    <div className="bg-white dark:bg-gray-800 shadow-xl hover:shadow-2xl border border-gray-200 dark:border-gray-700 p-4 m-2 rounded-lg w-60 transform hover:scale-[1.02] transition-all duration-300">
      <img
        src={
          movie.Poster !== "N/A"
            ? movie.Poster
            : "https://via.placeholder.com/250x375?text=No+Poster"
        }
        alt={`${movie.Title} Poster`}
        // Added aspect ratio and object-cover for consistent image sizing
        className="w-full h-72 object-cover rounded-md mb-3"
      />
      <h3 className="text-lg font-semibold mb-1 text-gray-800 dark:text-gray-100 truncate">
        {movie.Title}
      </h3>
      <p className="text-sm text-gray-600 dark:text-gray-400">
        **Year:** {movie.Year}
      </p>
      <p className="text-sm text-gray-600 dark:text-gray-400">
        **Type:** {movie.Type}
      </p>
    </div>
  );
};

// --- Main MovieSearch Component (Tailwind CSS) ---
const MovieSearch = () => {
  // themeMode will be 'light' or 'dark'
  const [themeMode, setThemeMode] = useDarkMode();

  const [movies, setMovies] = useState([]);
  const [searchInput, setSearchInput] = useState("thunder");
  const [currentSearch, setCurrentSearch] = useState("thunder"); // Track the term that was actually searched
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // We'll use this state variable to drive the fetch URL
  const API_KEY = '5baa7886'; // Moved API key out for clarity
  const API_URL = `https://omdbapi.com/?apikey=${API_KEY}&s=${currentSearch}`;

  const fetchMovies = async () => {
    // Only proceed if searchInput is not empty
    if (searchInput.trim() === "") {
      setError("Please enter a movie title to search.");
      setMovies([]);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      
      // Update the current search term before fetching
      setCurrentSearch(searchInput); 
      
      const response = await fetch(`https://omdbapi.com/?apikey=${API_KEY}&s=${searchInput.trim()}`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      if (data.Response === "True" && data.Search) {
        setMovies(data.Search);
      } else {
        setMovies([]);
        setError(data.Error || `No movies found for: "${searchInput.trim()}"`);
      }
    } catch (err) {
      console.error("Fetching failed:", err);
      setError("Failed to fetch data. Check API key or network connection.");
      setMovies([]);
    } finally {
      setLoading(false);
    }
  };

  // Initial data fetching
  useEffect(() => {
    fetchMovies();
  }, []);

  // Handler for theme selection from the dropdown
  const handleThemeSelect = (e) => {
    // e.target.value will be 'light', 'dark', or 'system'
    setThemeMode(e.target.value);
  };
  
  // Handler for search button click or Enter key press
  const handleSearchSubmit = (e) => {
    e.preventDefault(); // Prevent form submission if in a form
    fetchMovies();
  };
  
  // Handler for Enter key press on input
  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
        fetchMovies();
    }
  };

  // --- Conditional Rendering ---
  const baseClasses = "min-h-screen p-5 transition-colors duration-300";

  // Loading state with improved dark mode visibility
  if (loading) {
    return (
      <div
        className={`bg-gray-50 dark:bg-gray-900 text-gray-700 dark:text-gray-300 text-xl font-medium flex justify-center items-center ${baseClasses}`}
      >
        <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-current" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
        Loading movies...
      </div>
    );
  }

  // Error state with better styling
  if (error && movies.length === 0) {
    return (
      <div
        className={`bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-400 border border-red-300 dark:border-red-600 m-5 p-4 rounded-lg shadow-md ${baseClasses}`}
      >
        <p className="font-semibold text-lg mb-1">Search Error</p>
        <p>Error: {error}</p>
        <button 
            onClick={fetchMovies} 
            className="mt-3 px-4 py-2 bg-red-500 text-white rounded-md hover:bg-red-600 transition duration-150"
        >
            Try Again
        </button>
      </div>
    );
  }

  const themeOptions = [
    // The value here is what setThemeMode expects
    { id: "light", label: "Light Mode", value: "light" },
    { id: "dark", label: "Dark Mode", value: "dark" },
    { id: "system", label: "System Default", value: "system" },
  ];
  
  // Determine which option should be selected in the dropdown based on the stored preference
  const selectedThemeValue = localStorage.getItem("theme-mode") || "system";


  return (
    // Main container styles
    <div
      className={`bg-gray-50 text-gray-800 dark:bg-gray-900 dark:text-gray-200 ${baseClasses}`}
    >
      <h1 className="text-4xl font-extrabold text-center mb-10 text-gray-900 dark:text-white">
        OMDb Movie Search
      </h1>

      {/* Control Bar: Search and Theme Toggle */}
      <div className="mb-10 flex flex-col sm:flex-row justify-between items-center max-w-4xl mx-auto space-y-4 sm:space-y-0">
        
        {/* 1. Search Bar and Button */}
        <div className="flex w-full sm:w-auto">
          <input
            type="text"
            placeholder="Search for a movie..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            onKeyDown={handleKeyDown}
            className="flex-grow p-3 rounded-l-lg border-2 border-gray-300 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100 transition-colors shadow-inner"
          />
          <button 
            onClick={handleSearchSubmit}
            className="px-5 py-3 rounded-r-lg bg-blue-600 text-white font-semibold hover:bg-blue-700 transition duration-150 shadow-md hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400"
          >
            Search
          </button>
        </div>
        
        {/* 2. Theme Toggle Control */}
        <div className="flex items-center">
          <label htmlFor="theme-select" className="mr-3 text-sm font-medium whitespace-nowrap text-gray-700 dark:text-gray-300">
            Theme:
          </label>
          <select
            id="theme-select"
            // Use the preference from local storage as the controlled value
            defaultValue={selectedThemeValue} 
            onChange={handleThemeSelect}
            className="p-3 pr-8 rounded-lg border-2 border-gray-300 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100 appearance-none shadow-md transition-colors cursor-pointer"
            style={{
                backgroundImage: 'url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyMCAyMCIgZmlsbD0iY3VycmVudENvbG9yIj48cGF0aCBkPSJNOSAyMCBjLTUuNSAwIC0xMCAtNC41IC0xMCAtMTAgYyAwIC01LjUgNC41IC0xMCAxMCAtMTAgYyAwIDAgMCAwIDAgMTAgYzAgMCAwIDAgMCAxMCIgeiIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBmaWxsPSJub25lIi8+PC9zdmc>")',
                backgroundRepeat: 'no-repeat',
                backgroundPosition: 'right 0.75rem center',
                backgroundSize: '1.2rem',
                paddingRight: '2.5rem' // Ensure text doesn't overlap the custom icon
            }}
          >
            {themeOptions.map((option) => (
              <option key={option.id} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>
      
      {/* Search Results Header */}
      <h2 className="text-xl font-medium text-center mb-8 text-gray-700 dark:text-gray-300">
        Results for: "<span className="font-semibold text-gray-900 dark:text-white">{currentSearch}</span>"
      </h2>

      {/* Movie Cards Grid */}
      <div className="flex flex-wrap justify-center -m-2">
        {movies.map((movie) => (
          <MovieCard key={movie.imdbID} movie={movie} />
        ))}
      </div>
      
      {/* No results message */}
      {movies.length === 0 && !error && !loading && (
        <p className="text-center text-gray-500 dark:text-gray-400 mt-4 text-lg">
          No results found for your search. Try a different term!
        </p>
      )}
    </div>
  );
};

export default MovieSearch;