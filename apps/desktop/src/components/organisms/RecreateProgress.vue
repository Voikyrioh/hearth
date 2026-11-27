<script setup lang="ts">
import { computed } from "vue";
import { safeText } from "@/audit/text";
import HButton from "@/components/atoms/HButton.vue";
import Callout from "@/components/molecules/Callout.vue";
import FormDialog from "@/components/molecules/FormDialog.vue";
import ProgressSteps from "@/components/molecules/ProgressSteps.vue";
import type { RecreateLaunch } from "@/composables/useServiceRecreate";
import { t } from "@/i18n";
import type { ServiceOperation } from "@/link";
import { recreateSteps } from "@/services/drift";

// Le suivi « Recréation de {nom} » (HRT-308, BR-EDIT-018, BR-EDIT-020 à BR-EDIT-022) : la fenêtre de confirmation devient
// cette vue de suivi (`FormDialog`). Les étapes sont celles que l'agent ouvre (vérification, enregistrement du monde,
// arrêt, création, démarrage), jamais un plan inventé. Aucune annulation ici : il n'y a pas d'image à récupérer pour
// recréer depuis la description (quand elle manque, la modification de version a sa propre vue). Les issues se disent
// ICI, par leurs CODES : recréé (tourne ou reste arrêté), pas recréé (le service est revenu à son état d'avant),
// interrompu, résultat inconnu (le lien est tombé avant la réponse : rien ne se relance).
const props = defineProps<{
  open: boolean;
  launch: RecreateLaunch;
  /** L'opération telle qu'elle court ; `null` avant sa première annonce. */
  operation: ServiceOperation | null;
  /** L'opération a pris fin : sa dernière image. */
  ended: ServiceOperation | null;
}>();
const emit = defineEmits<{ close: [] }>();

const name = computed(() => safeText(props.launch.name));
const running = computed(() => props.ended === null && !props.launch.unknown);
const steps = computed(() => recreateSteps(props.operation));
const succeeded = computed(() => props.ended?.status === "succeeded");
const interrupted = computed(() => props.ended?.status === "interrupted");
</script>

<template>
  <FormDialog
    :open="open"
    :title="t('drift.progress.title', { name })"
    hide-submit
    data-recreate-progress
    @cancel="emit('close')"
  >
    <div v-if="running" class="rp__body">
      <ProgressSteps :steps="steps" :label="t('drift.progress.steps')" />
      <p class="rp__note" data-recreate-close-note>{{ t("drift.progress.closeNote") }}</p>
    </div>

    <Callout v-else-if="launch.unknown && !ended" tone="warn" role="alert" data-recreate-unknown>
      <strong>{{ t("drift.progress.unknownNow") }}</strong>
      {{ t("drift.progress.unknownAfter") }}
    </Callout>

    <Callout v-else-if="succeeded" tone="ok" role="status" data-recreate-success>
      {{
        launch.running
          ? t("drift.progress.successRunning", { name })
          : t("drift.progress.successStopped", { name })
      }}
    </Callout>

    <Callout v-else-if="interrupted" tone="warn" role="alert" data-recreate-interrupted>
      {{ t("drift.progress.interrupted", { name }) }}
    </Callout>

    <Callout v-else tone="error" role="alert" data-recreate-failed>
      {{ t("drift.progress.failed", { name }) }}
    </Callout>

    <template #actions>
      <HButton :variant="running ? 'secondary' : 'primary'" autofocus data-recreate-close @click="emit('close')">
        {{ t("common.close") }}
      </HButton>
    </template>
  </FormDialog>
</template>

<style scoped>
.rp__body {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.rp__note {
  margin: 0;
  color: var(--tx-secondary);
}
</style>
