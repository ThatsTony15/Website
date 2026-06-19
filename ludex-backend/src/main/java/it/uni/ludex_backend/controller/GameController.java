package it.uni.ludex_backend.controller;

import it.uni.ludex_backend.service.IgdbService;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.ArrayList;

@RestController
@CrossOrigin(origins = "http://localhost:4200")
public class GameController {

    private final IgdbService igdbService;

    public GameController(IgdbService igdbService) {
        this.igdbService = igdbService;
    }


    @GetMapping(value = "/api/games/trending", produces = "application/json")
    public String getTrendingGames(@RequestParam(name = "offset", defaultValue = "0") int offset) {

        System.out.println("Angular ha chiesto i giochi partendo dal numero: " + offset);
        return igdbService.getTrendingGames(offset);
    }

    @GetMapping(value = "/api/games/{id}", produces = "application/json")
    public String getGameDetail(@PathVariable("id") int id) {
        return igdbService.getGameDetail(id);
    }


    @GetMapping(value = "/api/games/search", produces = "application/json")
    public String searchGames(
            @RequestParam(name = "search", required = false) String search,
            @RequestParam(name = "genres", required = false) List<Integer> genres,
            @RequestParam(name = "sort", required = false, defaultValue = "popularity desc") String sort) {


        StringBuilder query = new StringBuilder("fields name, cover.image_id, rating, category, aggregated_rating, first_release_date; ");
        List<String> wheres = new ArrayList<>();


        wheres.add("cover != null");
        wheres.add("parent_game = null");


        if (search != null && !search.trim().isEmpty()) {
            wheres.add("name ~ *\"" + search + "\"*");
        }


        if (genres != null && !genres.isEmpty()) {
            String genreList = genres.stream().map(String::valueOf).collect(java.util.stream.Collectors.joining(","));
            wheres.add("genres = [" + genreList + "]");
        }


        query.append("where ").append(String.join(" & ", wheres)).append("; ");


        if (sort != null && !sort.trim().isEmpty()) {
            query.append("sort ").append(sort).append("; ");
        }


        query.append("limit 50;");


        return igdbService.getGamesWithQuery(query.toString());
    }
}