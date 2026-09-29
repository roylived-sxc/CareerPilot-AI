import AsyncStorage from "@react-native-async-storage/async-storage";
import { restoreResume } from "./resume/restore";
import {
  Application,
  Resume,
  isApplication,
  sampleApplications,
} from "./model";
const KEY = "careerpilot:v1";
export type StoredData = {
  applications: Application[];
  resume: Resume | null;
  draftJD?: string;
};
export async function readData(): Promise<StoredData> {
  const raw = await AsyncStorage.getItem(KEY);
  if (!raw) return { applications: sampleApplications, resume: null };
  const data = JSON.parse(raw);
  if (
    !data ||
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
  if (data.draftJD !== undefined && typeof data.draftJD !== "string")
    throw new Error("Invalid saved job description");
  return {
    applications: data.applications,
    resume: restoreResume(r),
    draftJD: data.draftJD ?? "",
  };
}
export async function writeData(data: StoredData) {
  await AsyncStorage.setItem(KEY, JSON.stringify(data));
}
