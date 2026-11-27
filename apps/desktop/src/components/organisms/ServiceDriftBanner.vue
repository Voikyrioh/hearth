<script setup lang="ts">
import { computed, useId } from "vue";
import HButton from "@/components/atoms/HButton.vue";
import Callout from "@/components/molecules/Callout.vue";
import ServiceRightReason from "@/components/molecules/ServiceRightReason.vue";
import { t } from "@/i18n";
import type { ServiceInfo } from "@/link";
import { differsList, hasDrift, type RecreateAvailability } from "@/services/drift";
import { canAct, type RightsGate } from "@/services/rights";

// Le bandeau d'écart de la fiche d'un service (HRT-308, BR-EDIT-038 à BR-EDIT-040, BR-EDIT-045) : au-dessus des
// onglets, donc visible depuis TOUS (vue d'ensemble, journaux, réglages, mods, sauvegardes), il dit que le conteneur
// diffère de la configuration que Hearth connaît (ou n'existe plus), nomme ce qui diffère (la mémoire et le processeur
// avec leurs deux valeurs) et propose « Recréer le service », sur une seule ligne. Un écart est affiché, jamais
// corrigé seul. Lecture seule : le bouton est inactif avec sa raison (le droit s'explique une fois par
// `ServiceRightReason`). Aucun bandeau sans écart ni pour un service adopté.
const props = defineProps<{
  service: ServiceInfo;
  /** Ce que le geste est pour ce compte ; `null` : pas de geste. */
  recreate: RecreateAvailability | null;
  gate: RightsGate;
}>();
const emit = defineEmits<{ recreate: [] }>();

const reasonId = useId();
/** Le droit manque : `ServiceRightReason` l'explique (une seule fois), le bandeau n'y ajoute rien. */
const rightsBlocked = computed(() => !canAct(props.gate));
const shown = computed(() => hasDrift(props.service));
const missing = computed(() => props.service.drift === "container_missing");
const differs = computed(() => (missing.value ? [] : differsList(props.service.driftDetail)));
</script>

<template>
  <Callout v-if="shown" tone="warn" :data-drift-banner="service.drift">
    <section class="band" :aria-label="t('drift.banner.region')">
      <h2 class="band__title">
        {{ missing ? t("drift.banner.missingTitle") : t("drift.banner.modifiedTitle") }}
      </h2>
      <p class="band__text">
        {{ missing ? t("drift.banner.missingText") : t("drift.banner.modifiedText") }}
      </p>
      <div v-if="differs.length > 0" class="band__differs" data-drift-differs>
        <strong>{{ t("drift.banner.differs") }}</strong>
        <ul class="band__list">
          <li v-for="line in differs" :key="line">{{ line }}</li>
        </ul>
      </div>
      <p
        v-if="recreate?.disabled && recreate.reason && !rightsBlocked"
        :id="reasonId"
        class="band__reason"
        data-drift-reason
      >
        {{ recreate.reason }}
      </p>
      <ServiceRightReason v-else-if="recreate?.disabled && rightsBlocked" :id="reasonId" :gate="gate" />
    </section>
    <template v-if="recreate" #actions>
      <HButton
        variant="primary"
        needs-link
        class="band__button"
        data-drift-recreate
        :disabled="recreate.disabled"
        :hint="recreate.reason ?? undefined"
        :described-by="recreate.disabled ? reasonId : undefined"
        @click="emit('recreate')"
      >
        {{ t("drift.recreate") }}
      </HButton>
    </template>
  </Callout>
</template>

<style scoped>
.band {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.band__title {
  margin: 0;
  font-size: var(--fs-body);
  font-weight: var(--fw-semibold);
}

.band__text,
.band__reason {
  margin: 0;
}

.band__reason {
  color: var(--tx-secondary);
}

.band__differs {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}

.band__list {
  margin: 0;
  padding-left: var(--space-5);
}

.band__button {
  white-space: nowrap;
}
</style>
