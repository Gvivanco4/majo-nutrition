import {
  GEB_METHOD_LABEL,
  ACTIVITY_LABEL,
} from "../constants/labels";

export function buildEnergySnapshot(energy) {
  return {
    geb: {
      method: energy.geb.method,
      methodLabel:
        GEB_METHOD_LABEL[energy.geb.method] ?? energy.geb.method,
      value: energy.geb.geb,
      overridden: energy.geb.overridden,
      overriddenLabel: energy.geb.overridden ? "Sí" : "No",
    },
    get: {
      activityLevel: energy.get.activityLevel,
      activityLabel:
        ACTIVITY_LABEL[energy.get.activityLevel] ??
        energy.get.activityLevel,
      factor: energy.get.factor,
      value: energy.get.get,
    },
  };
}
