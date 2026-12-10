import axios from "axios";
import type { Habit } from "../types";
import type { CardButtonHooksReturn } from "../types";
import { useState, useEffect, type Dispatch, type SetStateAction } from "react";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

type SetCommunityVersion = Dispatch<SetStateAction<number | null>>;

export function useCardButtonHooks(
  userId?: number,
  setCommunityVersion?: SetCommunityVersion
): CardButtonHooksReturn {
  const [habits, setHabits] = useState<Habit[]>([]);

  const bumpCommunityVersion = () => {
    setCommunityVersion?.((prev) => (prev ?? 0) + 1);
  };

  // Habit Timer Tick Interval
  useEffect(() => {
    const interval = setInterval(() => {
      const completedTimers: { id: number; totalSeconds: number }[] = [];

      setHabits((prevHabits) =>
        prevHabits.map((habit) => {
          if (
            habit.metric.kind !== "timer" ||
            !habit.metric.isRunning ||
            (habit.metric.durationSeconds ?? 0) >= habit.metric.targetMinutes * 60
          ) {
            return habit;
          }

          const currentSeconds = habit.metric.durationSeconds ?? 0;
          const nextSecond = currentSeconds + 1;
          const targetSeconds = habit.metric.targetMinutes * 60;
          const isNewlyCompleted = nextSecond === targetSeconds;

          if (isNewlyCompleted) {
            completedTimers.push({ id: habit.id, totalSeconds: nextSecond });
          }

          return {
            ...habit,
            streak: isNewlyCompleted ? habit.streak + 1 : habit.streak,
            metric: {
              ...habit.metric,
              durationSeconds: nextSecond,
              isRunning: !isNewlyCompleted,
            },
          };
        })
      );

      completedTimers.forEach(({ id, totalSeconds }) => {
        patchTimer(id, totalSeconds);
      });
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  // Display users habits
  useEffect(() => {
    console.log("Current userId value:", userId, typeof userId);

    if (!userId) {
      setHabits([]);
      return;
    }

    const fetchHabits = async () => {
      try {
        const response = await axios.get(`${API_BASE_URL}/api/habits?userId=${userId}`);
        console.log("First habit object properties:", response.data[0]);
        setHabits(response.data);
      } catch (err) {
        console.log("Error accured failed to fetch habits", err);
      }
    };

    fetchHabits();
  }, [userId]);

  // Add habits
  const handleAddHabit = async (habitData: Omit<Habit, "id" | "userId">) => {
    if (!userId) return;

    try {
      const response = await axios.post(`${API_BASE_URL}/api/habits`, {
        ...habitData,
        userId: userId,
      });
      setHabits((prev) => [...prev, response.data]);
    } catch (err) {
      console.error("Failed to create habit", err);
    }
  };

  // Remove habits
  const handleDelete = async (id: number): Promise<void> => {
    try {
      await axios.delete(`${API_BASE_URL}/api/habits/${id}`);

      setHabits((prev) => prev.filter((habit) => habit.id !== id));
      bumpCommunityVersion();
    } catch (err) {
      console.log("Failed to delete habit", err);
    }
  };

  // Patch toggle complete
  const patchHabitStatus = async (id: number, isComplete: boolean) => {
    try {
      const response = await axios.patch(`${API_BASE_URL}/api/habits/${id}`, {
        isComplete,
      });

      setHabits((prevHabits) =>
        prevHabits.map((habit) => (habit.id === id ? response.data : habit))
      );
      bumpCommunityVersion();
    } catch (err) {
      console.error("Failed to update habit status", err);
    }
  };

  // Patch increment and decrement
  const patchNumericHabit = async (id: number, increment: number) => {
    try {
      const response = await axios.patch(`${API_BASE_URL}/api/habits/${id}`, {
        increment,
      });

      setHabits((prevHabits) =>
        prevHabits.map((habit) => (habit.id === id ? response.data : habit))
      );
      bumpCommunityVersion();
    } catch (err) {
      console.error("Failed to update habit status", err);
    }
  };

  // Patch timer
  const patchTimer = async (id: number, durationSeconds: number) => {
    try {
      const response = await axios.patch(`${API_BASE_URL}/api/habits/${id}`, {
        durationSeconds,
      });

      setHabits((prevHabits) =>
        prevHabits.map((habit) => (habit.id === id ? response.data : habit))
      );
      bumpCommunityVersion();
    } catch (err) {
      console.error("Failed to update habit status", err);
    }
  };

  // Handle functions
  function toggleCompleted(id: number) {
    const habit = habits.find((h) => h.id === id);
    if (!habit || habit.metric.kind !== "boolean") return;

    const nextIsComplete = !habit.metric.completed;

    patchHabitStatus(id, nextIsComplete);
  }

  // Functions kind increment
  function handleIncrement(id: number) {
    const habit = habits.find((h) => h.id === id);
    if (!habit || habit.metric.kind !== "numeric") return;

    patchNumericHabit(id, 1);
  }

  // Function kind decrement
  function handleDecrement(id: number) {
    const habit = habits.find((h) => h.id === id);

    if (!habit || habit.metric.kind !== "numeric") return;

    patchNumericHabit(id, -1);
  }

  // Function kind timer
  function toggleTimer(id: number) {
    const habit = habits.find((h) => h.id === id);
    if (!habit || habit.metric.kind !== "timer") return;

    const nextIsRunning = !habit.metric.isRunning;

    setHabits((prevHabits) =>
      prevHabits.map((h) =>
        h.id === id
          ? {
              ...h,
              metric: { ...h.metric, isRunning: nextIsRunning },
            }
          : h
      )
    );

    if (!nextIsRunning) {
      const currentSeconds = habit.metric.durationSeconds || 0;
      patchTimer(id, currentSeconds);
    }
  }

  return {
    habits,
    handleAddHabit,
    handleDecrement,
    handleIncrement,
    toggleTimer,
    toggleCompleted,
    handleDelete,
  };
}