import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Prediction {
    predictedCount: bigint;
    suggestedAction: string;
    timeWindowMinutes: bigint;
    timestamp: bigint;
    riskScore: bigint;
    zoneId: string;
}
export interface HistoricalSnapshot {
    count: bigint;
    timestamp: bigint;
    zoneId: string;
}
export interface ZoneData {
    id: string;
    name: string;
    lastUpdated: bigint;
    peopleCount: bigint;
    densityLevel: DensityLevel;
    capacity: bigint;
    riskScore: bigint;
}
export interface SystemStats {
    scenarioPhase: string;
    activeAlerts: bigint;
    totalPeopleCount: bigint;
    tickCounter: bigint;
    overallRiskScore: bigint;
}
export interface Heatmap {
    data: Array<Array<bigint>>;
    lastUpdated: bigint;
}
export interface Alert {
    id: string;
    alertType: AlertType;
    message: string;
    timestamp: bigint;
    riskScore: bigint;
    zoneId: string;
}
export enum AlertType {
    crowd = "crowd",
    zone = "zone",
    event = "event",
    hazard = "hazard"
}
export enum DensityLevel {
    low = "low",
    high = "high",
    medium = "medium"
}
export interface backendInterface {
    configureZoneCapacities(capacities: Array<bigint>): Promise<void>;
    getAlerts(): Promise<Array<Alert>>;
    getAllZones(): Promise<Array<ZoneData>>;
    getDensityHistogram(): Promise<{
        low: bigint;
        high: bigint;
        medium: bigint;
    }>;
    getHeatmap(): Promise<Heatmap>;
    getPredictions(): Promise<Array<Prediction>>;
    getPredictionsForZone(_zoneId: string): Promise<Array<Prediction>>;
    getSystemStats(): Promise<SystemStats>;
    getZone(_zoneId: string): Promise<ZoneData | null>;
    getZoneHistory(_zoneId: string): Promise<Array<HistoricalSnapshot>>;
    getZones(): Promise<Array<ZoneData>>;
    initializeHistoricalCache(_cacheArray: Array<[string, Array<HistoricalSnapshot>]>): Promise<void>;
    initializePredictions(_predictions: Array<Prediction>): Promise<void>;
    initializeZones(zoneArray: Array<ZoneData>): Promise<void>;
    simulateTick(): Promise<void>;
}
