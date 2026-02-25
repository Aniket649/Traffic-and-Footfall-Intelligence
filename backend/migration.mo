import Map "mo:core/Map";
import List "mo:core/List";

module {
  type OldZoneData = {
    id : Text;
    name : Text;
    peopleCount : Nat;
    riskScore : Nat;
    densityLevel : {
      #low;
      #medium;
      #high;
    };
  };

  type OldAlert = {
    id : Text;
    message : Text;
    zoneId : Text;
    timestamp : Int;
    alertType : {
      #crowd;
      #hazard;
      #event;
    };
  };

  type OldPrediction = {
    zoneId : Text;
    predictedPeopleCount : Nat;
    predictedRiskScore : Nat;
    timestamp : Int;
  };

  type HistoricalSnapshot = {
    zoneId : Text;
    count : Nat;
    timestamp : Int;
  };

  type OldActor = {
    zoneData : Map.Map<Text, OldZoneData>;
    alertsMap : Map.Map<Text, OldAlert>;
    predictionsMap : Map.Map<Text, OldPrediction>;
    riskThresholdLow : Nat;
    riskThresholdMedium : Nat;
    peopleCountLow : Nat;
    riskIncreaseFactor : Float;
    predictionMargin : Float;
    predictionTimeRange : Int;
  };

  type NewZoneData = {
    id : Text;
    name : Text;
    peopleCount : Nat;
    riskScore : Nat;
    densityLevel : {
      #low;
      #medium;
      #high;
    };
    capacity : Nat;
    lastUpdated : Int;
  };

  type NewAlert = {
    id : Text;
    message : Text;
    zoneId : Text;
    timestamp : Int;
    alertType : {
      #crowd;
      #hazard;
      #event;
      #zone;
    };
    riskScore : Nat;
  };

  type NewPrediction = {
    zoneId : Text;
    predictedCount : Nat;
    riskScore : Nat;
    timeWindowMinutes : Nat;
    suggestedAction : Text;
    timestamp : Int;
  };

  type NewActor = {
    zones : Map.Map<Text, NewZoneData>;
    alertsMap : Map.Map<Text, NewAlert>;
    predictionsMap : Map.Map<Text, List.List<NewPrediction>>;
    historicalCache : Map.Map<Text, [HistoricalSnapshot]>;
    tickCounter : Nat;
    riskThresholdLow : Nat;
    riskThresholdMedium : Nat;
    riskIncreaseFactor : Float;
    predictionTimeRange : Nat;
    historicalCacheSize : Nat;
    heatmapSize : Nat;
    heatmapData : [[Nat]];
  };

  public func run(old : OldActor) : NewActor {
    let newZones = old.zoneData.map<Text, OldZoneData, NewZoneData>(
      func(_text, oldZone) {
        { oldZone with capacity = 0; lastUpdated = 0 };
      }
    );
    let newPredictionsMap = Map.empty<Text, List.List<NewPrediction>>();
    let newHistoricalCache = Map.empty<Text, [HistoricalSnapshot]>();
    let newAlertsMap = old.alertsMap.map<Text, OldAlert, NewAlert>(
      func(_text, oldAlert) {
        {
          oldAlert with
          riskScore = 0;
          alertType = convertAlertType(oldAlert.alertType);
        };
      }
    );
    {
      zones = newZones;
      alertsMap = newAlertsMap;
      predictionsMap = newPredictionsMap;
      historicalCache = newHistoricalCache;
      tickCounter = 0;
      riskThresholdLow = old.riskThresholdLow;
      riskThresholdMedium = old.riskThresholdMedium;
      riskIncreaseFactor = old.riskIncreaseFactor;
      predictionTimeRange = 60000000;
      historicalCacheSize = 25;
      heatmapSize = 10;
      heatmapData = Array.tabulate(
        10,
        func(i) {
          Array.tabulate(10, func(j) { 0 });
        },
      );
    };
  };

  func convertAlertType(oldType : { #crowd; #hazard; #event }) : { #crowd; #hazard; #event; #zone } {
    switch (oldType) {
      case (#crowd) { #crowd };
      case (#hazard) { #hazard };
      case (#event) { #event };
    };
  };
};
