import { useReducer } from "react";
import {
  createInitialState,
  dictionaryReducer,
} from "../lib/dictionarySimulator";
import { ActionType } from "../types/dictionary";

export function useDictionary() {
  const [state, dispatch] = useReducer(dictionaryReducer, createInitialState());

  const add = (key: string, value: string) =>
    dispatch({ type: ActionType.Add, key, value });

  const remove = (key: string) => dispatch({ type: ActionType.Remove, key });

  const reset = () => dispatch({ type: ActionType.Reset });

  return { state, add, remove, reset };
}
