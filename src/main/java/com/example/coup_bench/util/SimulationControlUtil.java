package com.example.coup_bench.util;

import org.springframework.stereotype.Component;

@Component
public class SimulationControlUtil {
    private volatile boolean cancelled = false;

    public void cancel() {
        cancelled = true;
    }

    public void reset() {
        cancelled = false;
    }

    public boolean isCancelled() {
        return cancelled;
    }
}
