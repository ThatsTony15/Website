package it.uni.ludex_backend.dao;

import it.uni.ludex_backend.model.Game;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Repository;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.List;

@Repository
public class GameDaoImpl implements GameDao {

    @Autowired
    private JdbcTemplate jdbcTemplate;

    private final RowMapper<Game> gameRowMapper = new RowMapper<Game>() {
        @Override
        public Game mapRow(ResultSet rs, int rowNum) throws SQLException {
            Game game = new Game();
            game.setId(rs.getLong("id"));
            game.setTitle(rs.getString("title"));
            game.setDescription(rs.getString("description"));
            if (rs.getDate("release_date") != null) {
                game.setReleaseDate(rs.getDate("release_date").toLocalDate());
            }
            game.setCoverUrl(rs.getString("cover_url"));
            game.setTrailerUrl(rs.getString("trailer_url"));
            return game;
        }
    };

    @Override
    public List<Game> findGamesByUserId(Long userId) {
        String sql = "SELECT g.* FROM games g " +
                "JOIN user_library ul ON g.id = ul.game_id " +
                "WHERE ul.user_id = ?";
        return jdbcTemplate.query(sql, gameRowMapper, userId);
    }
}