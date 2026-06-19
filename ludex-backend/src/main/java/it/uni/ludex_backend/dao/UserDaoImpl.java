package it.uni.ludex_backend.dao;

import it.uni.ludex_backend.model.User;
import it.uni.ludex_backend.model.UserProxy;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Repository;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.List;

@Repository
public class UserDaoImpl implements UserDao {

    @Autowired
    private JdbcTemplate jdbcTemplate; // Strumento di Spring per fare query facilmente

    @Autowired
    private GameDao gameDao;


    private final RowMapper<User> userRowMapper = new RowMapper<User>() {
        @Override
        public User mapRow(ResultSet rs, int rowNum) throws SQLException {
            User user = new UserProxy(gameDao);
            user.setId(rs.getLong("id"));
            user.setUsername(rs.getString("username"));
            user.setEmail(rs.getString("email"));
            user.setPassword(rs.getString("password"));
            user.setRole(rs.getString("role"));
            return user;
        }
    };

    @Override
    public List<User> findAll() {
        String sql = "SELECT * FROM users";
        return jdbcTemplate.query(sql, userRowMapper);
    }

    @Override
    public User findById(Long id) {
        String sql = "SELECT * FROM users WHERE id = ?";
        // Se non trova nessuno, restituisce null
        return jdbcTemplate.query(sql, userRowMapper, id).stream().findFirst().orElse(null);
    }

    @Override
    public User findByUsername(String username) {
        String sql = "SELECT * FROM users WHERE username = ?";
        return jdbcTemplate.query(sql, userRowMapper, username).stream().findFirst().orElse(null);
    }

    @Override
    public int save(User user) {
        String sql = "INSERT INTO users (username, email, password, role) VALUES (?, ?, ?, ?)";
        // update() si usa per INSERT, UPDATE e DELETE
        return jdbcTemplate.update(sql, user.getUsername(), user.getEmail(), user.getPassword(), user.getRole());
    }

    @Override
    public void followUser(Long followerId, Long followedId) {
        String sql = "INSERT INTO user_followers (follower_id, followed_id) VALUES (?, ?) ON CONFLICT DO NOTHING";
        jdbcTemplate.update(sql, followerId, followedId);
    }

    @Override
    public void unfollowUser(Long followerId, Long followedId) {
        String sql = "DELETE FROM user_followers WHERE follower_id = ? AND followed_id = ?";
        jdbcTemplate.update(sql, followerId, followedId);
    }

    @Override
    public int countFollowers(Long userId) {
        String sql = "SELECT COUNT(*) FROM user_followers WHERE followed_id = ?";
        Integer count = jdbcTemplate.queryForObject(sql, Integer.class, userId);
        return count != null ? count : 0;
    }

    @Override
    public int countFollowing(Long userId) {
        String sql = "SELECT COUNT(*) FROM user_followers WHERE follower_id = ?";
        Integer count = jdbcTemplate.queryForObject(sql, Integer.class, userId);
        return count != null ? count : 0;
    }

    @Override
    public boolean isFollowing(Long followerId, Long followedId) {
        String sql = "SELECT COUNT(*) FROM user_followers WHERE follower_id = ? AND followed_id = ?";
        Integer count = jdbcTemplate.queryForObject(sql, Integer.class, followerId, followedId);
        return count != null && count > 0;
    }

    @Override
    public List<User> searchUsersByUsername(String query) {
        String sql = "SELECT * FROM users WHERE username ILIKE ?";
        return jdbcTemplate.query(sql, userRowMapper, "%" + query + "%");
    }
}