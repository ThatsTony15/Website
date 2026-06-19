package it.uni.ludex_backend.dao;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Map;

@Repository
public class ActivityDaoImpl implements ActivityDao {

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @Override
    public void logActivity(Long userId, String actionType, String gameName, Long gameId) {
        String sql = "INSERT INTO user_activities (user_id, action_type, game_name, game_id) VALUES (?, ?, ?, ?)";
        jdbcTemplate.update(sql, userId, actionType, gameName, gameId);
    }

    @Override
    public List<Map<String, Object>> getFeedForUser(Long userId) {

        String sql = "SELECT ua.id, ua.user_id, ua.action_type, ua.game_name, ua.game_id, ua.created_at, u.username " +
                "FROM user_activities ua " +
                "JOIN users u ON ua.user_id = u.id " +
                "WHERE ua.user_id IN (SELECT followed_id FROM user_followers WHERE follower_id = ?) " +
                "   OR (ua.action_type = 'FOLLOW' AND ua.game_id = ?) " +
                "ORDER BY ua.created_at DESC " +
                "LIMIT 15";


        return jdbcTemplate.queryForList(sql, userId, userId);
    }
}