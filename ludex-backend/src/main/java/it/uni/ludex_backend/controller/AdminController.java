package it.uni.ludex_backend.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@CrossOrigin(origins = "http://localhost:4200")
public class AdminController {

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> getStats() {
        Map<String, Object> stats = new HashMap<>();
        stats.put("totalUsers", jdbcTemplate.queryForObject("SELECT COUNT(*) FROM users", Integer.class));
        stats.put("totalGames", jdbcTemplate.queryForObject("SELECT COUNT(*) FROM user_library", Integer.class));
        stats.put("totalActivities", jdbcTemplate.queryForObject("SELECT COUNT(*) FROM user_activities", Integer.class));
        return ResponseEntity.ok(stats);
    }


    @DeleteMapping("/users/{id}")
    public ResponseEntity<String> deleteUser(@PathVariable Long id) {
        // Eliminiamo prima i dati collegati per evitare errori di Foreign Key (vincoli del DB)
        jdbcTemplate.update("DELETE FROM user_followers WHERE follower_id = ? OR followed_id = ?", id, id);
        jdbcTemplate.update("DELETE FROM user_activities WHERE user_id = ?", id);
        jdbcTemplate.update("DELETE FROM user_library WHERE user_id = ?", id);


        jdbcTemplate.update("DELETE FROM users WHERE id = ?", id);

        return ResponseEntity.ok("Utente e tutti i suoi dati eliminati con successo!");
    }

    @PutMapping("/users/{id}/limit")
    public ResponseEntity<String> toggleLimitUser(@PathVariable Long id) {

        Boolean isLimited = jdbcTemplate.queryForObject("SELECT is_limited FROM users WHERE id = ?", Boolean.class, id);


        boolean newStatus = (isLimited != null && isLimited) ? false : true;

        jdbcTemplate.update("UPDATE users SET is_limited = ? WHERE id = ?", newStatus, id);

        return ResponseEntity.ok(newStatus ? "Utente limitato con successo!" : "Utente sbloccato!");
    }
}