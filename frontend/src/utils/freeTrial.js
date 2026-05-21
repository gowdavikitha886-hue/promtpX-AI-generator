const TRIAL_KEY = 'promptx_free_trial';
export const TRIAL_LIMIT = 100;

export const getTrialCount = () => {
  try {
    const count = localStorage.getItem(TRIAL_KEY);
    return count ? parseInt(count, 10) : 0;
  } catch {
    return 0;
  }
};

export const getTrialRemaining = () => {
  return Math.max(0, TRIAL_LIMIT - getTrialCount());
};

export const hasTrialRemaining = () => {
  return getTrialRemaining() > 0;
};

export const incrementTrialCount = () => {
  const count = getTrialCount() + 1;
  localStorage.setItem(TRIAL_KEY, count.toString());
  return count;
};

export const resetTrialCount = () => {
  localStorage.removeItem(TRIAL_KEY);
};
