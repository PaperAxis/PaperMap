// Copyright (c) 2026 PaperAxis. All rights reserved.

import CoreLocation
import UIKit

/// Device location: foreground updates plus background delivery while sharing is on.
@MainActor
final class LocationService: NSObject, ObservableObject, CLLocationManagerDelegate {
    @Published private(set) var authorization: CLAuthorizationStatus = .notDetermined
    @Published private(set) var lastLocation: CLLocation?

    /// Called for every accepted fix; the app decides where to send it.
    var onLocation: ((CLLocation) -> Void)?

    private let manager = CLLocationManager()
    private var lastSentAt: Date?
    private var lastSent: CLLocation?
    private var running = false

    override init() {
        super.init()
        manager.delegate = self
        manager.desiredAccuracy = kCLLocationAccuracyBest
        manager.distanceFilter = 5
        manager.pausesLocationUpdatesAutomatically = false
        manager.activityType = .other
        authorization = manager.authorizationStatus
        UIDevice.current.isBatteryMonitoringEnabled = true
    }

    func start() {
        running = true
        switch manager.authorizationStatus {
        case .notDetermined:
            manager.requestWhenInUseAuthorization()
        case .authorizedWhenInUse:
            // Ask once for "Always" so sharing keeps working with the app closed.
            manager.requestAlwaysAuthorization()
            beginUpdates()
        case .authorizedAlways:
            beginUpdates()
        default:
            break
        }
    }

    func stop() {
        running = false
        manager.stopUpdatingLocation()
        manager.stopMonitoringSignificantLocationChanges()
    }

    /// Temporarily allow stationary fixes so chat never reuses an old location.
    private var pendingFixes = 0

    func currentLocation(timeout: TimeInterval = 15) async -> CLLocation? {
        let status = manager.authorizationStatus
        guard status == .authorizedAlways || status == .authorizedWhenInUse else { return nil }
        if !running { start() }
        pendingFixes += 1
        manager.distanceFilter = kCLDistanceFilterNone
        defer {
            pendingFixes -= 1
            if pendingFixes == 0 { manager.distanceFilter = 5 }
        }
        let deadline = Date().addingTimeInterval(timeout)
        var best: CLLocation?
        var refinementDeadline: Date?
        while running && Date() < deadline {
            if let fix = lastLocation, abs(fix.timestamp.timeIntervalSinceNow) <= 5 {
                if refinementDeadline == nil { refinementDeadline = Date().addingTimeInterval(4) }
                if fix.horizontalAccuracy <= 15 { return fix }
                if fix.horizontalAccuracy < (best?.horizontalAccuracy ?? .infinity) {
                    best = fix
                }
            }
            if let until = refinementDeadline, Date() >= until { return best }
            do { try await Task.sleep(nanoseconds: 250_000_000) }
            catch { return nil }
        }
        return running ? best : nil
    }

    var batteryPercent: Int? {
        let level = UIDevice.current.batteryLevel
        return level < 0 ? nil : Int((level * 100).rounded())
    }

    var isCharging: Bool? {
        switch UIDevice.current.batteryState {
        case .charging, .full: return true
        case .unplugged: return false
        default: return nil
        }
    }

    private func beginUpdates() {
        guard running else { return }
        let status = manager.authorizationStatus
        guard status == .authorizedAlways || status == .authorizedWhenInUse else { return }
        manager.allowsBackgroundLocationUpdates = true
        manager.showsBackgroundLocationIndicator = status == .authorizedWhenInUse
        manager.startUpdatingLocation()
        if status == .authorizedAlways, CLLocationManager.significantLocationChangeMonitoringAvailable() {
            // Relaunches the app after it was terminated, so sharing resumes.
            manager.startMonitoringSignificantLocationChanges()
        }
    }

    private func handle(_ location: CLLocation) {
        guard abs(location.timestamp.timeIntervalSinceNow) <= 30,
              location.horizontalAccuracy >= 0, location.horizontalAccuracy < 500 else { return }
        lastLocation = location
        // At most one upload per 15 s unless movement or a better fix warrants it.
        if let at = lastSentAt, let prev = lastSent,
           Date().timeIntervalSince(at) < 15, location.distance(from: prev) < 10,
           location.horizontalAccuracy >= prev.horizontalAccuracy / 2 {
            return
        }
        lastSentAt = Date()
        lastSent = location
        onLocation?(location)
    }

    nonisolated func locationManagerDidChangeAuthorization(_ manager: CLLocationManager) {
        let status = manager.authorizationStatus
        Task { @MainActor in
            self.authorization = status
            if status == .authorizedWhenInUse || status == .authorizedAlways {
                self.beginUpdates()
            }
        }
    }

    nonisolated func locationManager(_ manager: CLLocationManager, didUpdateLocations locations: [CLLocation]) {
        guard let last = locations.last else { return }
        Task { @MainActor in self.handle(last) }
    }

    nonisolated func locationManager(_ manager: CLLocationManager, didFailWithError error: Error) {
        // Transient (no fix yet, airplane mode); CoreLocation keeps trying.
    }
}
