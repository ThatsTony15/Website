package it.uni.ludex_backend.controller;

import it.uni.ludex_backend.dao.ActivityDao;
import it.uni.ludex_backend.dao.LibraryItemDao;
import it.uni.ludex_backend.dao.UserDao;
import it.uni.ludex_backend.model.LibraryItem;
import it.uni.ludex_backend.model.User;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/library")
@CrossOrigin(origins = "http://localhost:4200")
public class LibraryController {

    @Autowired
    private LibraryItemDao libraryItemDao;

    @Autowired
    private UserDao userDao;


    @Autowired
    private ActivityDao activityDao;

    @PostMapping("/add")
    public ResponseEntity<String> addToLibrary(@RequestBody Map<String, Object> payload) {
        try {
            Long userId = Long.valueOf(payload.get("userId").toString());
            Long gameId = Long.valueOf(payload.get("gameId").toString());
            String gameName = payload.get("gameName").toString();
            String coverImageId = payload.get("coverImageId") != null ? payload.get("coverImageId").toString() : null;
            String status = payload.get("status").toString();

            User user = userDao.findById(userId);
            if (user == null) {
                return ResponseEntity.badRequest().body("Errore: Utente non trovato.");
            }


            if (status.equals("PREFERITO")) {
                LibraryItem existingPref = libraryItemDao.findByUserIdAndGameIdAndStatus(userId, gameId, status);
                if (existingPref != null) {
                    return ResponseEntity.badRequest().body("Hai già questo gioco nei Preferiti! ❤️");
                }
            }

            else {
                LibraryItem existingMain = libraryItemDao.findMainStatus(userId, gameId);

                if (existingMain != null) {
                    if (existingMain.getStatus().equals(status)) {
                        return ResponseEntity.badRequest().body("Il gioco è già nella lista " + status);
                    } else {

                        libraryItemDao.updateMainStatus(userId, gameId, status);


                        activityDao.logActivity(userId, status, gameName, gameId);

                        return ResponseEntity.ok("Gioco spostato con successo in " + status + " 🔄");
                    }
                }
            }


            LibraryItem item = new LibraryItem();
            item.setUserId(userId);
            item.setGameId(gameId);
            item.setGameName(gameName);
            item.setCoverImageId(coverImageId);
            item.setStatus(status);

            libraryItemDao.save(item);


            activityDao.logActivity(userId, status, gameName, gameId);

            return ResponseEntity.ok("Gioco aggiunto con successo in " + status + " 🎮");

        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().body("Errore: " + e.getMessage());
        }
    }

    @GetMapping("/user/{userId}")
    public List<LibraryItem> getUserLibrary(@PathVariable Long userId) {
        return libraryItemDao.findByUserId(userId);
    }


    @DeleteMapping("/remove/{userId}/{gameId}")
    public ResponseEntity<String> removeFromLibrary(@PathVariable Long userId, @PathVariable Long gameId) {
        try {
            int rowsAffected = libraryItemDao.deleteByUserIdAndGameId(userId, gameId);
            if (rowsAffected > 0) {
                return ResponseEntity.ok("Gioco rimosso con successo!");
            } else {
                return ResponseEntity.badRequest().body("Gioco non trovato nella libreria.");
            }
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Errore durante la rimozione: " + e.getMessage());
        }
    }
}