<script setup lang="ts">
import { computed, useId } from "vue";
import HButton from "@/components/atoms/HButton.vue";
import HIcon from "@/components/atoms/HIcon.vue";
import Callout from "@/components/molecules/Callout.vue";
import { t } from "@/i18n";
import type { ServiceInfo } from "@/link";
import { differsList, hasDrift, type RecreateAvailability } from "@/services/drift";
import { canAct, type RightsGate } from "@/services/rights";

// Le bandeau d'écart de la fiche d'un service (HRT-308, BR-EDIT-038 à BR-EDIT-040, BR-EDIT-045) : au-dessus des
// onglets, donc visible depuis TOUS (vue d'ensemble, journaux, réglages, mods, sauvegardes), il dit que le conteneur
// diffère de la configuration que Hearth connaît (ou n'existe plus), nomme ce qui diffère (la mémoire et le processeur
// avec leurs deux valeurs) et propose « Recréer le service », sur une seule ligne. Un écart est affiché, jamais
// corrigé seul. Sans le droit, le bouton est inactif et une ligne courte le dit à côté (« Réservé aux comptes qui
// gèrent les services. », maquette FicheLectureSeule) ; l'action en cours est dite UNE fois, par la fiche (et
// l'infobulle du bouton). Aucun bandeau sans écart ni pour un service adopté.
const props = defineProps<{
  service: ServiceInfo;
  /** Ce que le geste est pour ce compte ; `null` : pas de geste. */
  recreate: RecreateAvailability | null;
  gate: RightsGate;
}>();
const emit = defineEmits<{ recreate: [] }>();

const reasonId = useId();
/** Le droit manque : une ligne courte le dit à côté du bouton ; la commande de l'administrateur est ailleurs. */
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
          <li v-for="line in differs" :key="line" class="band__chip">{{ line }}</li>
        </ul>
      </div>
    </section>
    <template v-if="recreate" #actions>
      <div class="band__act">
        <HButton
          variant="primary"
          size="sm"
          needs-link
          class="band__button"
          data-drift-recreate
          :disabled="recreate.disabled"
          :hint="recreate.reason ?? undefined"
          :described-by="rightsBlocked ? reasonId : undefined"
          @click="emit('recreate')"
        >
          <HIcon name="refresh" size="sm" />
          {{ t("drift.recreate") }}
        </HButton>
        <p v-if="recreate.disabled && rightsBlocked" :id="reasonId" class="band__reason" data-drift-reason>
          {{ t("drift.banner.reserved") }}
        </p>
      </div>
    </template>
  </Callout>
</template>

<style scoped>
.band {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  padding-right: var(--space-4);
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
  font-size: var(--fs-small);
}

.band__act {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: var(--space-2);
  text-align: right;
}

.band__differs {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}

/* « Ce qui diffère » en pastilles (maquette Fiche) */
.band__list {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
  margin: 0;
  padding: var(--space-1) 0 0;
  list-style: none;
}

.band__chip {
  padding: var(--space-half) var(--space-3);
  border: var(--border-width) solid color-mix(in srgb, var(--warn) 45%, transparent);
  border-radius: var(--radius-pill);
  background: var(--card-2);
  font-size: var(--fs-small);
}

.band__button {
  white-space: nowrap;
}
</style>
