package it.uni.ludex_backend.dao;

import it.uni.ludex_backend.model.Review;
import java.util.List;

public interface ReviewDao {
    int save(Review review);
    List<Review> findByUserId(Long userId);
    List<Review> findByGameId(Long gameId);
    Review findByUserIdAndGameId(Long userId, Long gameId);
    int delete(Long id);
    int update(Review review);
}