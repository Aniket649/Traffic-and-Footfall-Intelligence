import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useActor } from "./useActor";
import type { ZoneData, Alert, Prediction, HistoricalSnapshot, SystemStats } from "../backend";

export function useZones() {
  const { actor, isFetching } = useActor();
  return useQuery<ZoneData[]>({
    queryKey: ["zones"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllZones();
    },
    enabled: !!actor && !isFetching,
    refetchInterval: 2000,
  });
}

export function useAlerts() {
  const { actor, isFetching } = useActor();
  return useQuery<Alert[]>({
    queryKey: ["alerts"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAlerts();
    },
    enabled: !!actor && !isFetching,
    refetchInterval: 2000,
  });
}

export function usePredictions() {
  const { actor, isFetching } = useActor();
  return useQuery<Prediction[]>({
    queryKey: ["predictions"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getPredictions();
    },
    enabled: !!actor && !isFetching,
    refetchInterval: 2000,
  });
}

export function useZoneHistory(zoneId: string) {
  const { actor, isFetching } = useActor();
  return useQuery<HistoricalSnapshot[]>({
    queryKey: ["zoneHistory", zoneId],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getZoneHistory(zoneId);
    },
    enabled: !!actor && !isFetching && !!zoneId,
    refetchInterval: 2000,
  });
}

export function useSystemStats() {
  const { actor, isFetching } = useActor();
  return useQuery<SystemStats>({
    queryKey: ["systemStats"],
    queryFn: async () => {
      if (!actor) {
        return {
          totalPeopleCount: BigInt(0),
          overallRiskScore: BigInt(0),
          activeAlerts: BigInt(0),
          scenarioPhase: "INITIALIZING",
          tickCounter: BigInt(0),
        } as SystemStats;
      }
      return actor.getSystemStats();
    },
    enabled: !!actor && !isFetching,
    refetchInterval: 2000,
  });
}

export function useSimulateTick() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error("Actor not initialized");
      return actor.simulateTick();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["zones"] });
      queryClient.invalidateQueries({ queryKey: ["alerts"] });
      queryClient.invalidateQueries({ queryKey: ["predictions"] });
      queryClient.invalidateQueries({ queryKey: ["systemStats"] });
      queryClient.invalidateQueries({ queryKey: ["zoneHistory"] });
    },
  });
}

export function useInitializeZones() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (zones: ZoneData[]) => {
      if (!actor) throw new Error("Actor not initialized");
      return actor.initializeZones(zones);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["zones"] });
    },
  });
}

export function useConfigureZoneCapacities() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (capacities: bigint[]) => {
      if (!actor) throw new Error("Actor not initialized");
      return actor.configureZoneCapacities(capacities);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["zones"] });
    },
  });
}
