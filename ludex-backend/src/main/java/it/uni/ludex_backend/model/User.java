package it.uni.ludex_backend.model;

import com.fasterxml.jackson.annotation.JsonIgnore; // MAGIA ANTI-CRASH
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class User {

    private Long id;
    private String username;
    private String email;
    private String password;
    private String role;
    private List<Game> library;

    @JsonIgnore
    private Set<User> followers = new HashSet<>();

    @JsonIgnore
    private Set<User> following = new HashSet<>();

}