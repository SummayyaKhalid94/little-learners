import AsyncStorage from "@react-native-async-storage/async-storage";
import { AppData, EMPTY_DATA } from "./types";
const KEY = "little-learners:data:v1";
export async function loadData(): Promise<AppData> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (!raw) return EMPTY_DATA;
    const value = JSON.parse(raw);
    return {
      profile: value.profile ?? null,
      videos: Array.isArray(value.videos) ? value.videos : [],
      assignments: Array.isArray(value.assignments) ? value.assignments : []
    };
  } catch { return EMPTY_DATA; }
}
export async function saveData(value: AppData): Promise<void> {
  await AsyncStorage.setItem(KEY, JSON.stringify(value));
}
