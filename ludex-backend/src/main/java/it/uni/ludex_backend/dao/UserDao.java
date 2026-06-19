package it.uni.ludex_backend.dao;

import it.uni.ludex_backend.model.User;
import java.util.List;

public interface UserDao {

    List<User> findAll();
    User findById(Long id);
    User findByUsername(String username);
    int save(User user);
    void followUser(Long followerId, Long followedId);
    void unfollowUser(Long followerId, Long followedId);
    int countFollowers(Long userId);
    int countFollowing(Long userId);
    boolean isFollowing(Long followerId, Long followedId);
    List<User> searchUsersByUsername(String query);
}