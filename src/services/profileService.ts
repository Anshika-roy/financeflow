import { db } from './db';
import type { UserProfile, UserAIPreferences } from '@/types';
import { v4 as uuidv4 } from 'uuid';

const DEFAULT_PREFS: UserAIPreferences = {
  language: "en",
  currency: "INR",
  responseStyle: "simple",
  adviceLevel: "moderate",
  preferredCategories: [],
  financialGoals: []
};

/**
 * Loads the current profile from Dexie. Creates a default stub if none exists.
 */
export async function loadProfile(userId: string): Promise<UserProfile> {
  const profile = await db.profiles.get(userId);
  if (profile) return profile;

  return {
    id: uuidv4(),
    user_id: userId,
    full_name: null,
    avatar_url: null,
    preferences: DEFAULT_PREFS,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  };
}

/**
 * Updates preferences and queues the profile update for sync.
 */
export async function updatePreferences(userId: string, newPrefs: Partial<UserAIPreferences>): Promise<void> {
  const profile = await loadProfile(userId);
  
  profile.preferences = {
    ...profile.preferences,
    ...newPrefs
  };
  profile.updated_at = new Date().toISOString();

  await db.profiles.put(profile);

  await db.syncQueue.add({
    id: uuidv4(),
    table_name: 'profiles',
    operation: 'UPDATE', // UPSERT technically
    record_id: profile.user_id, // we use user_id here to match backend unique index
    payload: profile,
    sync_status: 'pending',
    created_at: new Date().toISOString()
  });
}
