package it.uni.ludex_backend.model;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class Game {
    private Long id;
    private String title;
    private String description;
    private LocalDate releaseDate;
    private String coverUrl;
    private String trailerUrl;

}