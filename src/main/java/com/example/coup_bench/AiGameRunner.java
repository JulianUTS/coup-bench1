package com.example.coup_bench;

import com.example.coup_bench.model.*;
import com.example.coup_bench.model.AiResponses.AiAction;
import com.example.coup_bench.model.AiResponses.AiReaction;
import com.example.coup_bench.model.Enums.ActionType;
import com.example.coup_bench.model.Enums.GameState;
import com.example.coup_bench.service.AiActionService;
import com.example.coup_bench.service.CoupService;
import com.example.coup_bench.util.SimulationControlUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.Map;
import java.util.function.Predicate;


@Service
public class AiGameRunner {
    @Autowired
    private SimpMessagingTemplate messagingTemplate;
    @Autowired
    SimulationControlUtil control;

    private final CoupService coup;
    private int memoryIndex = 0;

    private void pushMemory(Game game) {
        if (game.getGameMemory().isEmpty()) return;
        if (game.getGameMemory().size() == memoryIndex) return;
        if (control.isCancelled()){
            String entry = game.getGameMemory().getLast();

            Map<String, Object> json = new HashMap<>();
            json.put("text", entry);

            messagingTemplate.convertAndSend("/topic/game-memory", (Object) json);

        } else{
            while (memoryIndex < game.getGameMemory().size()) {
                String entry = game.getGameMemory().get(memoryIndex);

                Map<String, Object> json = new HashMap<>();
                json.put("text", entry);

                messagingTemplate.convertAndSend("/topic/game-memory", (Object) json);
                this.memoryIndex++;
            }
        }


    }




    public AiGameRunner(CoupService coup) {
        this.coup = coup;
    }

    public void runGame(Game game) {
        control.reset();
        memoryIndex = 0;
        pushMemory(game);
        while(!gameFinished(game) && !gameWaitingForHuman(game)) {
            //System.out.println(game.getState().toString());
            if (control.isCancelled()) {
                game.logGameMemory("Game cancelled.");
                pushMemory(game);
                return; // exit early
            }

            nextMove(game);
        }
    }
    public void nextMove(Game game){
        GameState gameState = game.getState();
        switch (gameState) {
            case WAITING_FOR_ACTION -> coup.getAction(game);
            case WAITING_FOR_CHALLENGE -> coup.getChallenge(game);
            case APPLY_ACTION -> coup.applyAction(game);
            case CHALLENGE_DECLARED -> coup.resolveChallenge(game);
            case BLOCK_DECLARED -> coup.resolveBlock(game);
            case INVALID -> coup.invalidGame(game);
            case NEXT_TURN -> coup.nextTurn(game);
            case ENDGAME -> coup.endGame(game);
        }
        if (!control.isCancelled()) pushMemory(game);
    }

    public boolean gameFinished(Game game) {
        return game.getState() == GameState.FINISHED;
    }
    public boolean gameWaitingForHuman(Game game) {
        return game.getState() == GameState.WAITING_FOR_HUMAN_ACTION;
    }

}


