package com.mikveh4u.app;

import static org.junit.Assert.assertArrayEquals;
import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertNotNull;

import com.getcapacitor.PluginCall;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.PluginMethod;
import org.junit.Test;

public class CoarseGeolocationPluginTest {
    @Test
    public void bothPermissionAliasesOnlyRequireCoarseLocation() {
        CapacitorPlugin plugin = CoarseGeolocationPlugin.class.getAnnotation(CapacitorPlugin.class);
        assertEquals("Geolocation", plugin.name());
        assertEquals(2, plugin.permissions().length);
        assertEquals("location", plugin.permissions()[0].alias());
        assertEquals("coarseLocation", plugin.permissions()[1].alias());
        for (Permission permission : plugin.permissions()) {
            assertArrayEquals(new String[] { "android.permission.ACCESS_COARSE_LOCATION" }, permission.strings());
        }
    }

    @Test
    public void positionAndPermissionMethodsRemainAvailableToCapacitor() throws Exception {
        for (String method : new String[] { "getCurrentPosition", "checkPermissions", "requestPermissions" }) {
            assertNotNull(CoarseGeolocationPlugin.class.getMethod(method, PluginCall.class).getAnnotation(PluginMethod.class));
        }
    }
}
