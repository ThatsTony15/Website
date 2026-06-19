package it.uni.ludex_backend.dao;

import it.uni.ludex_backend.model.Review;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Repository;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.List;

@Repository
public class ReviewDaoImpl implements ReviewDao {

    @Autowired
    private JdbcTemplate jdbcTemplate;


    private final RowMapper<Review> rowMapper = new RowMapper<Review>() {
        @Override
        public Review mapRow(ResultSet rs, int rowNum) throws SQLException {
            Review review = new Review();
            review.setId(rs.getLong("id"));
            review.setUserId(rs.getLong("user_id"));
            review.setUsername(rs.getString("username"));
            review.setGameId(rs.getLong("game_id"));
            review.setGameName(rs.getString("game_name"));
            review.setRating(rs.getInt("rating"));
            review.setReviewText(rs.getString("review_text"));
            if (rs.getTimestamp("created_at") != null) {
                review.setCreatedAt(rs.getTimestamp("created_at").toLocalDateTime());
            }
            return review;
        }
    };

    @Override
    public int save(Review review) {
        String sql = "INSERT INTO reviews (user_id, game_id, game_name, rating, review_text) VALUES (?, ?, ?, ?, ?)";
        return jdbcTemplate.update(sql, review.getUserId(), review.getGameId(), review.getGameName(), review.getRating(), review.getReviewText());
    }

    @Override
    public List<Review> findByUserId(Long userId) {
        String sql = "SELECT r.*, u.username " +
                "FROM reviews r " +
                "JOIN users u ON r.user_id = u.id " +
                "WHERE r.user_id = ? " +
                "ORDER BY r.created_at DESC";
        return jdbcTemplate.query(sql, rowMapper, userId);
    }

    @Override
    public List<Review> findByGameId(Long gameId) {
        String sql = "SELECT r.*, u.username " +
                "FROM reviews r " +
                "JOIN users u ON r.user_id = u.id " +
                "WHERE r.game_id = ? " +
                "ORDER BY r.created_at DESC";
        return jdbcTemplate.query(sql, rowMapper, gameId);
    }

    @Override
    public Review findByUserIdAndGameId(Long userId, Long gameId) {
        String sql = "SELECT r.*, u.username " +
                "FROM reviews r " +
                "JOIN users u ON r.user_id = u.id " +
                "WHERE r.user_id = ? AND r.game_id = ?";
        List<Review> reviews = jdbcTemplate.query(sql, rowMapper, userId, gameId);
        return reviews.isEmpty() ? null : reviews.get(0);
    }

    @Override
    public int delete(Long id) {
        String sql = "DELETE FROM reviews WHERE id = ?";
        return jdbcTemplate.update(sql, id);
    }

    @Override
    public int update(Review review) {
        String sql = "UPDATE reviews SET rating = ?, review_text = ? WHERE id = ?";
        return jdbcTemplate.update(sql, review.getRating(), review.getReviewText(), review.getId());
    }

}