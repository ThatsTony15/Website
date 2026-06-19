package it.uni.ludex_backend.model;

import it.uni.ludex_backend.dao.GameDao;
import java.util.List;


public class UserProxy extends User {

    private final GameDao gameDao;
    private boolean isLibraryLoaded = false;


    public UserProxy(GameDao gameDao) {
        this.gameDao = gameDao;
    }


    @Override
    public List<Game> getLibrary() {
        if (!isLibraryLoaded) {
            System.out.println("PROXY ATTIVATO: Sto caricando la libreria per l'utente " + this.getUsername());
            List<Game> games = gameDao.findGamesByUserId(this.getId());
            super.setLibrary(games);
            isLibraryLoaded = true;
        }
        return super.getLibrary();
    }
}