package it.uni.ludex_backend.model;

public class LibraryItem {

    private Long id;
    private Long userId; // Usiamo solo l'ID dell'utente, molto più facile per SQL!
    private Long gameId;
    private String gameName;
    private String coverImageId;
    private String status;

    public LibraryItem() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }

    public Long getGameId() { return gameId; }
    public void setGameId(Long gameId) { this.gameId = gameId; }

    public String getGameName() { return gameName; }
    public void setGameName(String gameName) { this.gameName = gameName; }

    public String getCoverImageId() { return coverImageId; }
    public void setCoverImageId(String coverImageId) { this.coverImageId = coverImageId; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
}