import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  TablePagination,
  CircularProgress,
  Rating,
} from "@mui/material";

function SongsTable({
  songs,
  page,
  perPage,
  total,
  onPageChange,
  loading,
  onRate,
}) {
  const handleChangePage = (event, newPage) => {
    onPageChange(newPage + 1);
  };

  return (
    <Paper>
      {loading ? (
        <CircularProgress style={{ margin: "20px auto", display: "block" }} />
      ) : (
        <>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Index</TableCell>
                  <TableCell>ID</TableCell>
                  <TableCell>Title</TableCell>
                  <TableCell>Danceability</TableCell>
                  <TableCell>Energy</TableCell>
                  <TableCell>Mode</TableCell>
                  <TableCell>Acousticness</TableCell>
                  <TableCell>Tempo</TableCell>
                  <TableCell>Duration (ms)</TableCell>
                  <TableCell>Number of Sections</TableCell>
                  <TableCell>Number of Segments</TableCell>
                  <TableCell>Star Rating</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {songs.map((row, idx) => (
                  <TableRow key={row.id || idx}>
                    <TableCell>{row.song_index ?? idx}</TableCell>
                    <TableCell>{row.id}</TableCell>
                    <TableCell>{row.title}</TableCell>
                    <TableCell>{row.danceability}</TableCell>
                    <TableCell>{row.energy}</TableCell>
                    <TableCell>{row.mode}</TableCell>
                    <TableCell>{row.acousticness}</TableCell>
                    <TableCell>{row.tempo}</TableCell>
                    <TableCell>{row.duration_ms}</TableCell>
                    <TableCell>{row.num_sections}</TableCell>
                    <TableCell>{row.num_segments}</TableCell>
                    <TableCell>
                      <Rating
                        name={`rating-${row.id}`}
                        value={row.star_rating ? Number(row.star_rating) : 0}
                        max={5}
                        onChange={(e, newValue) =>
                          onRate(row.id, newValue)
                        }
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
          <TablePagination
            component="div"
            count={total}
            page={page - 1}
            onPageChange={handleChangePage}
            rowsPerPage={perPage}
            rowsPerPageOptions={[perPage]}
          />
        </>
      )}
    </Paper>
  );
}

export default SongsTable;
