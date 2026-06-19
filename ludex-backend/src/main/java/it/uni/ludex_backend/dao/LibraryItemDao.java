package it.uni.ludex_backend.dao;

import it.uni.ludex_backend.model.LibraryItem;
import java.util.List;

public interface LibraryItemDao {
    int save(LibraryItem item);
    List<LibraryItem> findByUserId(Long userId);
    LibraryItem findByUserIdAndGameIdAndStatus(Long userId, Long gameId, String status);
    int deleteByUserIdAndGameId(Long userId, Long gameId);
    LibraryItem findMainStatus(Long userId, Long gameId);


    int updateMainStatus(Long userId, Long gameId, String newStatus);
}