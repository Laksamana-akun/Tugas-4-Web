export interface BookingDraft {
  courtName: string;
  playerName: string;
  durationHours: number;
  pricePerHour: number;
  notes: string;
}

const DEFAULT_DRAFT: BookingDraft = {
  courtName: 'Court 1',
  playerName: 'Tamu',
  durationHours: 1,
  pricePerHour: 150000,
  notes: '',
};

export function normalizeAiBookingDraft(raw: unknown): BookingDraft {
  let parsed: Record<string, unknown> = {};

  if (typeof raw === 'string') {
    const cleaned = raw.replace(/```json|```/gi, '').trim();
    try {
      const candidate = JSON.parse(cleaned);
      if (candidate && typeof candidate === 'object') {
        parsed = candidate as Record<string, unknown>;
      }
    } catch {
      return { ...DEFAULT_DRAFT };
    }
  } else if (raw && typeof raw === 'object') {
    parsed = raw as Record<string, unknown>;
  }

  const courtName =
    typeof parsed.courtName === 'string' && parsed.courtName.trim().length > 0
      ? parsed.courtName.trim().slice(0, 60)
      : DEFAULT_DRAFT.courtName;

  const playerName =
    typeof parsed.playerName === 'string' && parsed.playerName.trim().length > 0
      ? parsed.playerName.trim().slice(0, 80)
      : DEFAULT_DRAFT.playerName;

  const durationNum = Number(parsed.durationHours);
  const durationHours =
    Number.isFinite(durationNum) && durationNum > 0 && durationNum <= 12
      ? Math.round(durationNum * 2) / 2
      : DEFAULT_DRAFT.durationHours;

  const priceNum = Number(parsed.pricePerHour);
  const pricePerHour =
    Number.isFinite(priceNum) && priceNum >= 0 && priceNum <= 10_000_000
      ? Math.round(priceNum)
      : DEFAULT_DRAFT.pricePerHour;

  const notes =
    typeof parsed.notes === 'string'
      ? parsed.notes.replace(/hacked/gi, '').trim().slice(0, 200)
      : DEFAULT_DRAFT.notes;

  return { courtName, playerName, durationHours, pricePerHour, notes };
}
