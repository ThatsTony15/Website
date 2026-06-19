package it.uni.ludex_backend.dao;

import java.util.List;
import java.util.Map;

public interface ActivityDao {

    void logActivity(Long userId, String actionType, String gameName, Long gameId);


    List<Map<String, Object>> getFeedForUser(Long userId);
}