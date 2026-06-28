package com.example.coup_bench.model;

import com.example.coup_bench.model.Enums.GameState;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.messaging.simp.SimpMessagingTemplate;

import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.*;

public class Game {

    private final String id;
    private final List<Player> players = new ArrayList<>();
    private final List<ActionRecord> actionLog = new ArrayList<>();
    private final List<String> gameMemory = new ArrayList<>();
    private final List<InvalidActionRecord> invalidActionLog = new ArrayList<>();
    private long timestampStart;
    private final GameStats gameStats = new GameStats();
    private final String trial;

    private final long seed;

    private int currentPlayerIndex = 0;
    private GameState state = GameState.WAITING_FOR_PLAYERS;
    private int turn = 0;







    public Game(String id, String trial, long seed) {
        this.id = id;
        this.trial = trial;
        this.seed = seed;
    }

    public int getTurn() {
        return turn;
    }
    public List<ActionRecord> getActionLog() {
        return actionLog;
    }
    public List<InvalidActionRecord> getInvalidActionLog() {
        return invalidActionLog;
    }
    public long getTimestampStart() {return timestampStart;}
    public List<String> getGameMemory() {
        return gameMemory;
    }
    public int getPlayerIndex(String id) {
            return  players.indexOf(getPlayer(id));
    }
   ;

    public Map<String, Integer> seatOrder;


    public int getInvalidAction() {
        return invalidActionLog.size();
    }

    public void logGameMemory(String memory) {
        System.out.println(memory);
        gameMemory.add(memory);
    }

    public void logAction(ActionRecord record) {
        actionLog.add(record);
    }
    public void logInvalidAction(InvalidActionRecord record) {
        invalidActionLog.add(record);
    }
    public String getId() { return id; }
    public List<Player> getPlayers() { return players; }
    public GameState getState() { return state; }
    public void setState(GameState state) { this.state = state; }



    public String getWinnerId(Game game) {
        return game.getPlayers()
                .stream()
                .filter(Player::isAlive)
                .map(Player::getId)
                .findFirst()
                .orElse(null);
    }

    public void addPlayer(Player player) {
        if (state != GameState.WAITING_FOR_PLAYERS)
            throw new IllegalStateException("Game already started");
        players.add(player);
    }

    public void startGame() {
        Random rng = new Random(seed);
        Collections.shuffle(players, rng);
        this.timestampStart = System.currentTimeMillis();
        System.out.println("Gamestarted at: " +
                LocalTime.now().format(DateTimeFormatter.ofPattern("HH:mm:ss")));
        incrementTurn();
        this.seatOrder = new HashMap<>();
        for (int i = 0; i < players.size(); i++) {
            seatOrder.put(players.get(i).getId(), i);
        }
    }


    public Player getCurrentPlayer() {
        return players.get(currentPlayerIndex);
    }
    public void incrementTurn() {
        this.turn++;
        logGameMemory("Turn " + turn + ":");
    }

    public void nextCurrentPlayer(){
        do {
            currentPlayerIndex = (currentPlayerIndex + 1) % players.size();
        } while (!players.get(currentPlayerIndex).isAlive());
    }

    public Player getPlayer(String id) {
        return players.stream()
                .filter(p -> p.getId().equals(id))
                .findFirst()
                .orElseThrow();
    }

    public void killAllPlayers() {
        for(Player p : players){
            p.getCards().removeAll(p.getCards());
        }
    }


    public long getSeed() { return seed; }

    public Map<String, Integer> getSeatOrder() { return seatOrder; }

    public GameStats getGameStats() {
        return gameStats;
    }

    public String getTrial() {
        return trial;
    }
}