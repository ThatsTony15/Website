package it.uni.ludex_backend.dao;

import it.uni.ludex_backend.model.LibraryItem;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Repository;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.List;

@Repository
public class LibraryItemDaoImpl implements LibraryItemDao {

    @Autowired
    private JdbcTemplate jdbcTemplate;


    private final RowMapper<LibraryItem> rowMapper = new RowMapper<LibraryItem>() {
        @Override
        public LibraryItem mapRow(ResultSet rs, int rowNum) throws SQLException {
            LibraryItem item = new LibraryItem();
            item.setId(rs.getLong("id"));
            item.setUserId(rs.getLong("user_id"));
            item.setGameId(rs.getLong("game_id"));
            item.setGameName(rs.getString("game_name"));
            item.setCoverImageId(rs.getString("cover_image_id"));
            item.setStatus(rs.getString("status"));
            return item;
        }
    };

    @Override
    public int save(LibraryItem item) {
        String sql = "INSERT INTO user_library (user_id, game_id, game_name, cover_image_id, status) VALUES (?, ?, ?, ?, ?)";
        return jdbcTemplate.update(sql, item.getUserId(), item.getGameId(), item.getGameName(), item.getCoverImageId(), item.getStatus());
    }

    @Override
    public List<LibraryItem> findByUserId(Long userId) {
        String sql = "SELECT * FROM user_library WHERE user_id = ?";
        return jdbcTemplate.query(sql, rowMapper, userId);
    }

    @Override
    public LibraryItem findByUserIdAndGameIdAndStatus(Long userId, Long gameId, String status) {
        String sql = "SELECT * FROM user_library WHERE user_id = ? AND game_id = ? AND status = ?";
        return jdbcTemplate.query(sql, rowMapper, userId, gameId, status).stream().findFirst().orElse(null);
    }
    @Override
    public int deleteByUserIdAndGameId(Long userId, Long gameId) {
        String sql = "DELETE FROM user_library WHERE user_id = ? AND game_id = ?";
        return jdbcTemplate.update(sql, userId, gameId);
    }
    @Override
    public LibraryItem findMainStatus(Long userId, Long gameId) {

        String sql = "SELECT * FROM user_library WHERE user_id = ? AND game_id = ? AND status != 'PREFERITO'";
        return jdbcTemplate.query(sql, rowMapper, userId, gameId).stream().findFirst().orElse(null);
    }

    @Override
    public int updateMainStatus(Long userId, Long gameId, String newStatus) {

        String sql = "UPDATE user_library SET status = ? WHERE user_id = ? AND game_id = ? AND status != 'PREFERITO'";
        return jdbcTemplate.update(sql, newStatus, userId, gameId);
    }
}