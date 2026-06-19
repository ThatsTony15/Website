package it.uni.ludex_backend.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestTemplate;

import java.util.Map;

@Service
public class IgdbService {

    @Value("${igdb.client.id}")
    private String clientId;

    @Value("${igdb.client.secret}")
    private String clientSecret;

    private String accessToken;

    private void authenticate() {
        System.out.println("Richiesta di un nuovo token a Twitch in corso...");
        RestTemplate restTemplate = new RestTemplate();
        String url = "https://id.twitch.tv/oauth2/token?client_id=" + clientId + "&client_secret=" + clientSecret + "&grant_type=client_credentials";
        ResponseEntity<Map> response = restTemplate.postForEntity(url, null, Map.class);
        this.accessToken = (String) response.getBody().get("access_token");
        System.out.println("Nuovo token ottenuto con successo!");
    }

    public String getTrendingGames(int offset) {
        if (accessToken == null) {
            authenticate();
        }

        try {
            return makeApiCall(offset);
        } catch (HttpClientErrorException.Unauthorized | HttpClientErrorException.Forbidden e) {
            System.out.println("Token scaduto! Ne chiedo uno nuovo...");
            authenticate();
            return makeApiCall(offset);
        } catch (Exception e) {
            System.err.println("Errore imprevisto durante la chiamata a IGDB: " + e.getMessage());
            return "[]";
        }
    }

    private String makeApiCall(int offset) {
        RestTemplate restTemplate = new RestTemplate();
        HttpHeaders headers = new HttpHeaders();
        headers.set("Client-ID", clientId);
        headers.set("Authorization", "Bearer " + accessToken);
        headers.set("Content-Type", "text/plain");


        String query = "fields name, cover.image_id, rating, first_release_date; " +
                "where cover != null & parent_game = null; " +
                "sort total_rating_count desc; " +
                "limit 50; " +
                "offset " + offset + ";";

        HttpEntity<String> entity = new HttpEntity<>(query, headers);

        System.out.println("Inviando query con filtro cover: " + query);

        try {
            ResponseEntity<String> response = restTemplate.postForEntity("https://api.igdb.com/v4/games", entity, String.class);
            return response.getBody();
        } catch (Exception e) {
            System.err.println("Errore: " + e.getMessage());
            return "[]";
        }
    }

    public String getGameDetail(int gameId) {
        if (accessToken == null) {
            authenticate();
        }

        RestTemplate restTemplate = new RestTemplate();
        HttpHeaders headers = new HttpHeaders();
        headers.set("Client-ID", clientId);
        headers.set("Authorization", "Bearer " + accessToken);
        headers.set("Content-Type", "text/plain");


        String query = "fields name, cover.image_id, summary, videos.video_id, screenshots.image_id, genres.name, websites.url, rating, aggregated_rating, similar_games.name, similar_games.cover.image_id, collections.name, collections.games.name, collections.games.cover.image_id, collections.games.category, franchises.name, franchises.games.name, franchises.games.cover.image_id, franchises.games.category; " +
                "where id = " + gameId + ";";

        HttpEntity<String> entity = new HttpEntity<>(query, headers);

        try {
            ResponseEntity<String> response = restTemplate.postForEntity("https://api.igdb.com/v4/games", entity, String.class);
            return response.getBody();
        } catch (Exception e) {
            System.err.println("Errore nel recupero dettagli gioco: " + e.getMessage());
            return "{}";
        }
    }

    // IL NUOVO METODO CORRETTO
    public String getGamesWithQuery(String queryBody) {
        // Controlliamo se serve il token prima di fare la chiamata
        if (accessToken == null) {
            authenticate();
        }

        // Creiamo il "postino" che mancava
        RestTemplate restTemplate = new RestTemplate();

        HttpHeaders headers = new HttpHeaders();
        headers.set("Client-ID", clientId);
        headers.set("Authorization", "Bearer " + accessToken); // Usiamo la variabile corretta
        headers.set("Content-Type", "text/plain"); // Uniformato agli altri metodi

        HttpEntity<String> entity = new HttpEntity<>(queryBody, headers);

        try {
            // Usiamo postForEntity in modo identico agli altri metodi per evitare errori
            ResponseEntity<String> response = restTemplate.postForEntity("https://api.igdb.com/v4/games", entity, String.class);
            return response.getBody();
        } catch (Exception e) {
            System.err.println("Errore durante la query generica a IGDB: " + e.getMessage());
            return "[]";
        }
    }
}