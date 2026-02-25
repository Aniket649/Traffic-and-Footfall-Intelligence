import Map "mo:core/Map";
import Array "mo:core/Array";
import Nat "mo:core/Nat";
import Time "mo:core/Time";
import Int "mo:core/Int";
import List "mo:core/List";
import Text "mo:core/Text";
import Float "mo:core/Float";
import Migration "migration";

(with migration = Migration.run)
actor {
  // Types
  type ZoneData = {
    id : Text;
    name : Text;
    peopleCount : Nat;
    riskScore : Nat;
    densityLevel : DensityLevel;
    capacity : Nat;
    lastUpdated : Int;
  };

  type Alert = {
    id : Text;
    message : Text;
    zoneId : Text;
    timestamp : Int;
    alertType : AlertType;
    riskScore : Nat;
  };

  type Prediction = {
    zoneId : Text;
    predictedCount : Nat;
    riskScore : Nat;
    timeWindowMinutes : Nat;
    suggestedAction : Text;
    timestamp : Int;
  };

  type DensityLevel = {
    #low;
    #medium;
    #high;
  };

  type AlertType = {
    #crowd;
    #hazard;
    #event;
    #zone;
  };

  type SystemStats = {
    totalPeopleCount : Nat;
    overallRiskScore : Nat;
    activeAlerts : Nat;
    scenarioPhase : Text;
    tickCounter : Nat;
  };

  type RiskLevel = {
    #low;
    #medium;
    #high;
  };

  type HistoricalSnapshot = {
    zoneId : Text;
    count : Nat;
    timestamp : Int;
  };

  type Heatmap = {
    data : [[Nat]];
    lastUpdated : Int;
  };

  // State variables
  let zones = Map.empty<Text, ZoneData>();
  let alertsMap = Map.empty<Text, Alert>();
  let predictionsMap = Map.empty<Text, List.List<Prediction>>();
  let historicalCache = Map.empty<Text, [HistoricalSnapshot]>();

  var tickCounter = 0;
  var riskThresholdLow = 33;
  var riskThresholdMedium = 66;
  var riskIncreaseFactor : Float = 1.5;
  var predictionTimeRange = 60000000;
  var historicalCacheSize = 25;

  var heatmapSize = 10;
  var heatmapData = Array.tabulate(
    10,
    func(i) {
      Array.tabulate(10, func(j) { 0 });
    },
  );

  // Core Simulation Engine
  public shared ({ caller }) func simulateTick() : async () {
    let currentTime = Time.now();
    tickCounter += 1;

    let zonesArray = zones.toArray();
    for ((zoneId, zoneData) in zonesArray.values()) {
      let newCount = updatePeopleCount(zoneData.peopleCount, currentTime);
      let riskScore = calculateRiskScore(newCount, zoneData.capacity);
      let densityLevel = calculateDensityLevel(riskScore);

      let updatedZone = {
        zoneData with
        peopleCount = newCount;
        riskScore;
        densityLevel;
        lastUpdated = currentTime;
      };

      zones.add(zoneId, updatedZone);
      updateHistoricalCache(zoneId, newCount, currentTime);
      generateAlerts(updatedZone, riskScore, currentTime);
    };

    updateHeatmap();
    generatePredictions(currentTime);
  };

  // Helper Functions
  func updatePeopleCount(currentCount : Nat, _timestamp : Int) : Nat {
    let timeOfDay = getCurrentTimeOfDay();
    let fluctuationRange = getDensityFluctuationRange(timeOfDay);

    let baseChange = fluctuationRange * 100.0;
    let change = if (baseChange >= 0.0) { Int.abs((baseChange).toInt()) } else { 0 };
    if (change > 100) { change - 100 } else { change };
  };

  func calculateRiskScore(peopleCount : Nat, capacity : Nat) : Nat {
    if (capacity == 0) { return 0 };
    if (peopleCount > capacity) { return 100 };
    let riskScore = (peopleCount * 100) / capacity;
    if (riskScore > 100) { 100 } else { Int.abs(riskScore) };
  };

  func calculateDensityLevel(riskScore : Nat) : DensityLevel {
    if (riskScore < riskThresholdLow) { #low }
    else if (riskScore >= riskThresholdLow and riskScore < riskThresholdMedium) {
      #medium;
    } else { #high };
  };

  func getCurrentTimeOfDay() : Text {
    let phase = tickCounter % 24;
    if (phase < 6) { "NIGHT_LOW" }
    else if (phase < 12) { "MORNING_SURGE" }
    else if (phase < 18) { "MIDDAY_PEAK" }
    else { "EVENING_DISPERSAL" };
  };

  func getDensityFluctuationRange(_timeOfDay : Text) : Float {
    switch (_timeOfDay) {
      case ("NIGHT_LOW") { 0.15 };
      case ("MORNING_SURGE") { 0.5 };
      case ("MIDDAY_PEAK") { 0.75 };
      case (_) { 0.35 };
    };
  };

  func generateAlerts(zoneData : ZoneData, riskScore : Nat, currentTime : Int) {
    if (riskScore > 70) {
      let alertId = getUniqueId("ALERT");
      let alert = {
        id = alertId;
        message = "Congestion in zone " # zoneData.id # " (" # riskScore.toText() # "%%)";
        timestamp = currentTime;
        riskScore;
        alertType = #zone;
        zoneId = zoneData.id;
      };
      alertsMap.add(alertId, alert);
    };
  };

  func generatePredictions(currentTime : Int) {
    predictionsMap.clear();

    let zonesArray = zones.toArray();

    for ((zoneId, _zoneData) in zonesArray.values()) {
      let predictionList = generatePredictionForZone(zoneId, currentTime);
      predictionsMap.add(zoneId, predictionList);
    };
  };

  func generatePredictionForZone(zoneId : Text, currentTime : Int) : List.List<Prediction> {
    let predictionList = List.empty<Prediction>();
    let timeWindows = [10, 15];
    let systemTimeArray = Array.tabulate(20, func(i) { i + 1 });

    let allTimeWindows = timeWindows.concat(systemTimeArray);

    for (window in allTimeWindows.values()) {
      let predictedCount = calculatePredictedCount(zoneId, window);
      let riskScore = getZoneRiskScore(zoneId);
      let suggestedAction = getSuggestedAction(riskScore);

      let prediction : Prediction = {
        zoneId;
        predictedCount;
        riskScore;
        timeWindowMinutes = window;
        suggestedAction;
        timestamp = currentTime;
      };

      predictionList.add(prediction);
    };

    if (predictionList.isEmpty()) {
      List.fromArray([emptyPrediction(zoneId, currentTime)]);
    } else {
      predictionList;
    };
  };

  func emptyPrediction(zoneId : Text, currentTime : Int) : Prediction {
    {
      zoneId;
      predictedCount = 0;
      riskScore = 0;
      timeWindowMinutes = 0;
      suggestedAction = "";
      timestamp = currentTime;
    };
  };

  func calculatePredictedCount(_zoneId : Text, _window : Nat) : Nat {
    1;
  };

  func getZoneRiskScore(zoneId : Text) : Nat {
    switch (zones.get(zoneId)) {
      case (?data) { data.riskScore };
      case (null) { 0 };
    };
  };

  func getSuggestedAction(riskScore : Nat) : Text {
    if (riskScore >= 0 and riskScore < 50) {
      "No action required. Normal operation.";
    } else if (riskScore >= 50 and riskScore < 75) {
      "Monitor crowd closely. Increase staff presence.";
    } else if (riskScore >= 75) {
      "Immediate action required. Redirect people, call emergency services.";
    } else {
      "Invalid risk score. Action unknown.";
    };
  };

  func updateHistoricalCache(zoneId : Text, count : Nat, timestamp : Int) {
    let existingCache = switch (historicalCache.get(zoneId)) {
      case (?cache) { cache };
      case (null) { [] };
    };

    let snapshot : HistoricalSnapshot = { zoneId; count; timestamp };
    let newCacheSize = if (existingCache.size() < historicalCacheSize) {
      existingCache.size() + 1;
    } else {
      existingCache.size();
    };
    let truncatedCache = Array.tabulate(
      newCacheSize,
      func(i) { if (i == 0) { snapshot } else { existingCache[i - 1] } },
    );

    historicalCache.add(zoneId, truncatedCache);
  };

  func updateHeatmap() {
    let newHeatmapData = Array.tabulate(
      heatmapSize,
      func(i) {
        Array.tabulate(
          heatmapSize,
          func(j) {
            let zoneIndex = (i + j) / 2;
            switch (zones.get(zoneIndex.toText())) {
              case (?data) { data.riskScore };
              case (null) { 0 };
            };
          },
        );
      },
    );
    heatmapData := newHeatmapData;
  };

  func getUniqueId(uniquePrefix : Text) : Text {
    let timestampSuffix = Time.now().toText();
    uniquePrefix # "-" # timestampSuffix;
  };

  // Query Functions
  public query ({ caller }) func getZones() : async [ZoneData] {
    zones.values().toArray();
  };

  public query ({ caller }) func getZone(_zoneId : Text) : async ?ZoneData {
    zones.values().toArray().find(func(zone) { zone.id == _zoneId });
  };

  public query ({ caller }) func getAlerts() : async [Alert] {
    alertsMap.values().toArray();
  };

  public query ({ caller }) func getPredictions() : async [Prediction] {
    let currentTime = Time.now();
    let allPredictions = predictionsMap.values().toArray();
    if (allPredictions.isEmpty()) { return [] };

    let flattenedPredictions = allPredictions.map(
        func(listOfPredictions) { listOfPredictions.toArray() }
      ).flatten();

    let validPredictions = flattenedPredictions.filter(
      func(p) { p.timestamp > currentTime - predictionTimeRange }
    );

    validPredictions;
  };

  public query ({ caller }) func getPredictionsForZone(_zoneId : Text) : async [Prediction] {
    // Simulate future state based on current conditions
    let timeWindows = [10, 15];

    let systemTimeArray = Array.tabulate(20, func(i) { i + 1 });

    let allTimeWindows = timeWindows.concat(systemTimeArray);

    Array.tabulate(
      allTimeWindows.size(),
      func(i) {
        let predictedCount = calculatePredictedCount(_zoneId, allTimeWindows[i]);
        let riskScore = getZoneRiskScore(_zoneId);
        let suggestedAction = getSuggestedAction(riskScore);

        {
          zoneId = _zoneId;
          predictedCount;
          riskScore;
          timeWindowMinutes = allTimeWindows[i];
          suggestedAction;
          timestamp = Time.now();
        };
      },
    );
  };

  public query ({ caller }) func getDensityHistogram() : async {
    low : Nat;
    medium : Nat;
    high : Nat;
  } {
    let zonesArray = zones.toArray();
    var low = 0;
    var medium = 0;
    var high = 0;

    for ((_, zone) in zonesArray.values()) {
      switch (zone.densityLevel) {
        case (#low) { low += 1 };
        case (#medium) { medium += 1 };
        case (#high) { high += 1 };
      };
    };

    { low; medium; high };
  };

  public query ({ caller }) func getSystemStats() : async SystemStats {
    let totalPeopleCount = zones.toArray().foldLeft(
      0,
      func(total, (_, zone)) {
        total + zone.peopleCount;
      },
    );

    let overallRiskScore = zones.toArray().foldLeft(
      0,
      func(total, (_, zone)) {
        total + zone.riskScore;
      },
    );

    {
      totalPeopleCount = Int.abs(totalPeopleCount);
      overallRiskScore = Int.abs(overallRiskScore);
      activeAlerts = alertsMap.toArray().size();
      scenarioPhase = getCurrentTimeOfDay();
      tickCounter;
    };
  };

  public query ({ caller }) func getZoneHistory(_zoneId : Text) : async [HistoricalSnapshot] {
    switch (historicalCache.get(_zoneId)) {
      case (?recordings) { recordings };
      case (null) { [] };
    };
  };

  public query ({ caller }) func getHeatmap() : async Heatmap {
    {
      data = heatmapData;
      lastUpdated = Time.now();
    };
  };

  public query ({ caller }) func getAllZones() : async [ZoneData] {
    let currentTime = Time.now();

    // Simulate multiple zones for demonstration
    let zonesArray = zones.toArray();

    Array.tabulate(zonesArray.size(), func(i) {
      let (_, zone) = zonesArray[i];
      {
        zone with
        peopleCount = zone.peopleCount;
        riskScore = zone.riskScore;
        densityLevel = zone.densityLevel;
        lastUpdated = currentTime + (i * 1000000);
      };
    });
  };

  public shared ({ caller }) func configureZoneCapacities(capacities : [Nat]) : async () {
    for ((i, capacity) in capacities.enumerate()) {
      let zoneId = "Zone " # (i + 1).toText();
      let currentPeopleCount = 0;
      let lastUpdated = Time.now();

      let zone : ZoneData = {
        id = zoneId;
        name = zoneId;
        peopleCount = currentPeopleCount;
        riskScore = 0;
        densityLevel = #low;
        capacity;
        lastUpdated;
      };

      zones.add(zoneId, zone);
    };
  };

  // Initialize with some random zone data
  public shared ({ caller }) func initializeZones(zoneArray : [ZoneData]) : async () {
    for (zone in zoneArray.values()) {
      zones.add(zone.id, zone);
    };
  };

  // Utility - empty for development initialization
  public shared ({ caller }) func initializePredictions(_predictions : [Prediction]) : async () {
    // No operation for now
  };

  public shared ({ caller }) func initializeHistoricalCache(_cacheArray : [(Text, [HistoricalSnapshot])]) : async () {
    // No operation for now
  };
};
