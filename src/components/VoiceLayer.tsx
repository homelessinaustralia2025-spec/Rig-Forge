import { useMemo, type ReactNode } from 'react';
import { getEffectiveSpecies } from '../engine/species';
import { resolveVoiceProfile, type VoiceProfile } from '../engine/voiceProfiles';
import type { AvatarProfile } from '../engine/types';

export interface VoiceLayerProps {
  profile: AvatarProfile;
  manualOverride?: Partial<VoiceProfile>;
  children: (voiceProfile: VoiceProfile) => ReactNode;
}

/**
 * Pure hook helper that reads the active species and character ID from an AvatarProfile
 * and resolves the matching VoiceProfile (applying optional manual overrides).
 */
export function useResolvedVoiceProfile(
  profile: AvatarProfile,
  manualOverride?: Partial<VoiceProfile>
): VoiceProfile {
  const species = getEffectiveSpecies(profile);
  return useMemo(
    () => resolveVoiceProfile(species.id, profile.id, manualOverride),
    [species.id, profile.id, manualOverride]
  );
}

/**
 * VoiceLayer component: resolves the active species/character VoiceProfile
 * and passes it down to rendering and speech-control consumers.
 */
export function VoiceLayer({ profile, manualOverride, children }: VoiceLayerProps) {
  const voiceProfile = useResolvedVoiceProfile(profile, manualOverride);
  return <>{children(voiceProfile)}</>;
}
