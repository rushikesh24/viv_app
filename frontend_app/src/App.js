import React, { useState, useEffect } from "react";
import { Container, Typography } from "@mui/material";
import axios from "axios";
import SongsTable from "./components/SongsTable";
import SongsToolbar from "./components/SongsToolbar";
import LibraryMusicRoundedIcon from '@mui/icons-material/LibraryMusicRounded';

function App() {
  const [songs, setSongs] = useState([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);

  const perPage = 10;

  const fetchSongs = async (pageNum = 1, searchTerm = "") => {
    setLoading(true);
    try {
      let url = `http://127.0.0.1:5000/songs?page=${pageNum}&per_page=${perPage}`;
      if (searchTerm) {
        url = `http://127.0.0.1:5000/songs/search?title=${encodeURIComponent(
          searchTerm
        )}`;
      }
      const res = await axios.get(url);
      console.log(res.data);
      if (searchTerm) {
        setSongs(res.data);
        setTotal(res.data.length);
      } else {
        setSongs(res.data.songs);
        setTotal(res.data.total);
      }
      setPage(pageNum);
    } catch (err) {
      console.error("Error fetching songs", err);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchSongs();
  }, []);

  const handleSearch = () => {
    if (search.trim()) {
      fetchSongs(1, search);
    } else {
      fetchSongs(1);
    }
  };

  const handleExportCSV = () => {
    if (!songs.length) return;
    const headers = Object.keys(songs[0] || {});
    const csvRows = [
      headers.join(","),
      ...songs.map((row) =>
        headers.map((h) => JSON.stringify(row[h] ?? "")).join(",")
      ),
    ];
    const blob = new Blob([csvRows.join("\n")], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "songs.csv";
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const handleRateSong = async (id, rating) => {
    const prevSongs = [...songs];

    try {
      setSongs((prevSongs) =>
        prevSongs.map((song) =>
          song.id === id ? { ...song, star_rating: rating } : song
        )
      );

      await axios.post("http://127.0.0.1:5000/songs/rate", { id, rating });
    } catch (err) {
      console.error("Error rating song", err);

      setSongs(prevSongs);
    }
  };

  return (
    <Container>
      <Typography variant="h4" gutterBottom>
        <LibraryMusicRoundedIcon></LibraryMusicRoundedIcon> Songs Dashboard
      </Typography>

      <SongsToolbar
        search={search}
        setSearch={setSearch}
        onSearch={handleSearch}
        onExport={handleExportCSV}
      />

      <SongsTable
        songs={songs}
        page={page}
        perPage={perPage}
        total={total}
        onPageChange={(newPage) => fetchSongs(newPage, search)}
        loading={loading}
        onRate={handleRateSong}
      />
    </Container>
  );
}

export default App;
