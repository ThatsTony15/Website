package it.uni.ludex_backend.controller;

import it.uni.ludex_backend.dao.ReviewDao;
import it.uni.ludex_backend.model.Review;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/reviews")
@CrossOrigin(origins = "http://localhost:4200") // Il pass VIP per Angular!
public class ReviewController {

    @Autowired
    private ReviewDao reviewDao;


    @Autowired
    private JdbcTemplate jdbcTemplate;

    @PostMapping("/add")
    public ResponseEntity<String> addReview(@RequestBody Review review) {
        try {

            Boolean isLimited = jdbcTemplate.queryForObject(
                    "SELECT is_limited FROM users WHERE id = ?",
                    Boolean.class,
                    review.getUserId()
            );

            if (Boolean.TRUE.equals(isLimited)) {
                return ResponseEntity.status(403).body("Il tuo account è stato limitato da un Admin. Non puoi pubblicare recensioni! 🚫");
            }


            Review existing = reviewDao.findByUserIdAndGameId(review.getUserId(), review.getGameId());
            if (existing != null) {
                return ResponseEntity.badRequest().body("Hai già recensito questo gioco! Puoi modificare la tua recensione dal profilo.");
            }


            review.setCreatedAt(LocalDateTime.now());

            reviewDao.save(review);
            return ResponseEntity.ok("Recensione salvata con successo! ⭐");
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().body("Errore durante il salvataggio della recensione.");
        }
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<Review>> getUserReviews(@PathVariable Long userId) {
        return ResponseEntity.ok(reviewDao.findByUserId(userId));
    }

    @GetMapping("/game/{gameId}")
    public ResponseEntity<List<Review>> getGameReviews(@PathVariable Long gameId) {
        return ResponseEntity.ok(reviewDao.findByGameId(gameId));
    }

    @PutMapping("/update")
    public ResponseEntity<String> updateReview(@RequestBody Review review) {
        try {
            Boolean isLimited = jdbcTemplate.queryForObject(
                    "SELECT is_limited FROM users WHERE id = ?",
                    Boolean.class,
                    review.getUserId()
            );

            if (Boolean.TRUE.equals(isLimited)) {
                return ResponseEntity.status(403).body("Il tuo account è stato limitato. Non puoi modificare le recensioni! 🚫");
            }

            reviewDao.update(review);
            return ResponseEntity.ok("Recensione aggiornata! 🔄");
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Errore durante l'aggiornamento.");
        }
    }

    @DeleteMapping("/delete/{id}")
    public ResponseEntity<String> deleteReview(@PathVariable Long id) {
        try {
            reviewDao.delete(id);
            return ResponseEntity.ok("Recensione eliminata.");
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Errore durante l'eliminazione.");
        }
    }
}