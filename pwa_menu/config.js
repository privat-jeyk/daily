// [TEMPLATE: ZENTRALE APP-KONFIGURATION]
const APP_CONFIG = {
  appName: "Meine PWA Vorlage",       // [TEMPLATE: App-Name]
  storageKey: "meine_pwa_notes_v1",   // [TEMPLATE: Eindeutiger Speicher-Key für Offline-Daten]
  themeColorLight: "#2563eb",         // [TEMPLATE: Hauptfarbe Hell]
  themeColorDark: "#1e293b",          // [TEMPLATE: Hauptfarbe Dunkel]
  tabs: [
    // [TEMPLATE: Tab-Navigation anpassen (id muss mit <section id="..."> übereinstimmen)]
    { id: "home", label: "Notizen", title: "Meine Notizen", icon: "📝" },
    { id: "suche", label: "Entdecken", title: "Entdecken", icon: "🔍" },
    { id: "profil", label: "Profil", title: "Einstellungen", icon: "👤" },
    { id: "schichtplan", label: "Schichtplanl", title: "Schichtplan", icon: "👤" }
  ]
};