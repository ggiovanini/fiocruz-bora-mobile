import type { Activity } from '@/mocks/model';

export const activitySendFailure = 'Não foi possível enviar a atividade para calcular as EVs. O registro está salvo neste aparelho. Tente novamente.';

/** Celebrate the effort without claiming points before server approval. */
export function registrationMessage(activity: Activity, live: boolean) {
  if (!live) return 'Registro salvo neste aparelho.';
  if (activity.status === 'pending') return 'Salvo. Aguardando envio.';
  if (activity.status === 'sending') return 'Enviando seu registro…';
  if (activity.status === 'failed') return activitySendFailure;
  return activity.validationStatus === 'approved' ? `Atividade registrada · ${activity.awardedEv ?? 0} EV` : 'Registrado. Aguardando validação.';
}
