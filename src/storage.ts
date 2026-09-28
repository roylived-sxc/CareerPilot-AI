import AsyncStorage from "@react-native-async-storage/async-storage";
import { restoreResume } from "./resume/restore";
import {
  Application,
  Resume,
  isApplication,
  sampleApplications,
} from "./model";
const KEY = "careerpilot:v1";
export type StoredData = { applications: Application[]; resume: Resume | null };
export async function readData(): Promise<StoredData> {
  const raw = await AsyncStorage.getItem(KEY);
  if (!raw) return { applications: sampleApplications, resume: null };
  const data = JSON.parse(raw);
  if (
    !Array.isArray(data.applications) ||
    !data.applications.every(isApplication)
  )
    throw new Error("Invalid saved application data");
  const r = data.resume;
  if (
    r !== null &&
    (!r ||
      typeof r.name !== "string" ||
      typeof r.size !== "number" ||
      typeof r.selectedAt !== "string")
  )
    throw new Error("Invalid saved resume metadata");
  return { applications: data.applications, resume: restoreResume(r) };
}
export async function writeData(data: StoredData) {
  await AsyncStorage.setItem(KEY, JSON.stringify(data));
}
