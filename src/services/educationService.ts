import { DEFAULT_EDUCATION_SETTINGS } from '../data/defaultPortfolioData';
import { isSupabaseConfigured, requireSupabaseClient } from '../lib/supabase';
import type { EducationSettings } from '../types/portfolio';

const LOCAL_STORAGE_KEY = 'shubham_education_settings';

function notifyEducationUpdate() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('education-updated'));
    window.dispatchEvent(new Event('storage'));
  }
}

export function getLocalEducationSettings(): EducationSettings {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return DEFAULT_EDUCATION_SETTINGS;
    return { ...DEFAULT_EDUCATION_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_EDUCATION_SETTINGS;
  }
}

export async function fetchEducationSettings(): Promise<EducationSettings> {
  if (!isSupabaseConfigured) {
    return getLocalEducationSettings();
  }

  try {
    const client = requireSupabaseClient();
    const { data, error } = await client
      .from('education_settings')
      .select('*')
      .limit(1)
      .maybeSingle();

    if (error) {
      return getLocalEducationSettings();
    }

    return (data as EducationSettings | null) ?? DEFAULT_EDUCATION_SETTINGS;
  } catch {
    return getLocalEducationSettings();
  }
}

export async function updateEducationSettings(
  id: string,
  patch: Partial<Omit<EducationSettings, 'id' | 'created_at' | 'updated_at'>>
): Promise<EducationSettings> {
  if (!isSupabaseConfigured) {
    const current = getLocalEducationSettings();
    const updated: EducationSettings = {
      ...current,
      ...patch,
      id,
      updated_at: new Date().toISOString(),
    };
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updated));
    notifyEducationUpdate();
    return updated;
  }

  const client = requireSupabaseClient();
  const { data, error } = await client
    .from('education_settings')
    .upsert({ id, ...patch, updated_at: new Date().toISOString() })
    .select('*')
    .single();

  if (error) {
    throw new Error(`Failed to save education settings: ${error.message}`);
  }

  notifyEducationUpdate();
  return data as EducationSettings;
}
