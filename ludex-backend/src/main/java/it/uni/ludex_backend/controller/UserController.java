package it.uni.ludex_backend.controller;

import it.uni.ludex_backend.dao.ActivityDao;
import it.uni.ludex_backend.dao.UserDao;
import it.uni.ludex_backend.model.User;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.HashMap;

@RestController
@RequestMapping("/api/users")
@CrossOrigin(origins = "http://localhost:4200") // FONDAMENTALE: Permette ad Angular di comunicare con Java
public class UserController {

    @Autowired
    private UserDao userDao;

    @Autowired
    private JdbcTemplate jdbcTemplate;


    @Autowired
    private ActivityDao activityDao;

    @GetMapping
    public List<User> getAllUsers() {
        return userDao.findAll();
    }


    @PostMapping
    public String createUser(@RequestBody User user) {
        userDao.save(user);
        return "Utente registrato con successo!";
    }


    @PostMapping("/login")
    public User loginUser(@RequestBody User loginRequest) {
        List<User> allUsers = userDao.findAll();

        for (User u : allUsers) {
            if (u.getUsername().equals(loginRequest.getUsername()) &&
                    u.getPassword().equals(loginRequest.getPassword())) {
                return u; // Login Ok! Restituiamo i dati dell'utente ad Angular
            }
        }
        return null;
    }


    @GetMapping("/{id}/profile")
    public ResponseEntity<Map<String, Object>> getPublicProfile(@PathVariable Long id) {
        try {

            String sql = "SELECT username FROM users WHERE id = ?";
            String username = jdbcTemplate.queryForObject(sql, String.class, id);


            int followersCount = userDao.countFollowers(id);
            int followingCount = userDao.countFollowing(id);


            Map<String, Object> profile = new HashMap<>();
            profile.put("id", id);
            profile.put("username", username);
            profile.put("followersCount", followersCount);
            profile.put("followingCount", followingCount);

            return ResponseEntity.ok(profile);
        } catch (Exception e) {
            return ResponseEntity.notFound().build();
        }
    }

    @PostMapping("/{followerId}/follow/{followedId}")
    public ResponseEntity<Map<String, String>> followUser(@PathVariable Long followerId, @PathVariable Long followedId) {
        userDao.followUser(followerId, followedId);


        activityDao.logActivity(followerId, "FOLLOW", "", followedId);

        Map<String, String> response = new HashMap<>();
        response.put("message", "Utente seguito con successo!");
        return ResponseEntity.ok(response);
    }


    @DeleteMapping("/{followerId}/unfollow/{followedId}")
    public ResponseEntity<Map<String, String>> unfollowUser(@PathVariable Long followerId, @PathVariable Long followedId) {
        userDao.unfollowUser(followerId, followedId);

        Map<String, String> response = new HashMap<>();
        response.put("message", "Utente non più seguito.");
        return ResponseEntity.ok(response);
    }


    @GetMapping("/{followerId}/is-following/{followedId}")
    public ResponseEntity<Map<String, Boolean>> isFollowing(@PathVariable Long followerId, @PathVariable Long followedId) {
        boolean isFollowing = userDao.isFollowing(followerId, followedId);

        Map<String, Boolean> response = new HashMap<>();
        response.put("isFollowing", isFollowing);
        return ResponseEntity.ok(response);
    }


    @GetMapping("/search")
    public ResponseEntity<List<Map<String, Object>>> searchUsers(@RequestParam("q") String query) {
        List<User> users = userDao.searchUsersByUsername(query);


        List<Map<String, Object>> safeUsers = users.stream().map(u -> {
            Map<String, Object> map = new HashMap<>();
            map.put("id", u.getId());
            map.put("username", u.getUsername());
            return map;
        }).toList();

        return ResponseEntity.ok(safeUsers);
    }


    @GetMapping("/{id}/feed")
    public ResponseEntity<List<Map<String, Object>>> getUserFeed(@PathVariable Long id) {
        List<Map<String, Object>> feed = activityDao.getFeedForUser(id);
        return ResponseEntity.ok(feed);
    }
}