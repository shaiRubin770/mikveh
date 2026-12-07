package com.mikveh4u.app;

import android.Manifest;
import com.capacitorjs.plugins.geolocation.GeolocationPlugin;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;

// Capacitor 6 uses the "location" alias for position reads before Android 12.
// Keep both aliases coarse-only so those reads never request an undeclared
// fine-location permission. The upstream implementation and callbacks are reused.
@CapacitorPlugin(
    name = "Geolocation",
    permissions = {
        @Permission(strings = { Manifest.permission.ACCESS_COARSE_LOCATION }, alias = "location"),
        @Permission(strings = { Manifest.permission.ACCESS_COARSE_LOCATION }, alias = "coarseLocation")
    }
)
public class CoarseGeolocationPlugin extends GeolocationPlugin {}
