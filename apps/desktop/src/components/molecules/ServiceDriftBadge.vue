<script setup lang="ts">
import { computed } from "vue";
import { safeText } from "@/audit/text";
import HIcon from "@/components/atoms/HIcon.vue";
import { t } from "@/i18n";
import type { DriftDetail, DriftKind } from "@/link";
import { driftLabel, listSummary } from "@/services/drift";

// Le repère d'écart d'une ligne de la liste (HRT-307, BR-EDIT-038, BR-EDIT-039) : un pictogramme ET des mots, jamais la
// couleur seule (« Modifié hors de Hearth », « Conteneur absent »), et sous lui, pour « Modifié hors de Hearth »
// seulement, ce qui diffère (deux champs puis « et {n} autre(s) »). `ServiceStateBadge` reste l'unique source des états ;
// ce repère s'ajoute à côté, il ne le remplace jamais. Le repère est lu avec le nom du service.
const props = defineProps<{
  drift: Exclude<DriftKind, "none">;
  detail: DriftDetail | null;
  serviceName: string;
}>();

const label = computed(() => driftLabel(props.drift));
const summary = computed(() =>
  props.drift === "modified_outside" ? listSummary(props.detail) : "",
);
const accessible = computed(() =>
  t("drift.rowLabel", { name: safeText(props.serviceName), label: label.value }),
);
</script>

<template>
  <span class="drift" :data-drift-badge="drift" role="group" :aria-label="accessible">
    <span class="drift__pill">
      <HIcon class="drift__icon" name="alert" size="sm" />
      <span class="drift__label">{{ label }}</span>
    </span>
    <span v-if="summary" class="drift__sub" data-drift-summary>{{ summary }}</span>
  </span>
</template>

<style scoped>
.drift {
  display: flex;
  flex-direction: column;
  min-width: 0;
  gap: var(--space-1);
  margin-top: var(--space-1);
}

/* Une pastille (maquette Liste) : fond teinté, pictogramme et mots ; jamais la couleur seule. */
.drift__pill {
  display: inline-flex;
  align-items: center;
  align-self: flex-start;
  gap: var(--space-1);
  max-width: 100%;
  min-width: 0;
  padding: var(--space-half) var(--space-2);
  font-size: var(--fs-small);
  border-radius: var(--radius-pill);
  background: var(--warn-tint);
  color: var(--warn);
  font-weight: var(--fw-semibold);
}

.drift__icon {
  flex: none;
}

.drift__label {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.drift__sub {
  overflow: hidden;
  color: var(--tx-secondary);
  font-size: var(--fs-small);
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
