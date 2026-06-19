package it.uni.ludex_backend.dao;

import it.uni.ludex_backend.model.Game;
import java.util.List;

public interface GameDao {
    List<Game> findGamesByUserId(Long userId);
}