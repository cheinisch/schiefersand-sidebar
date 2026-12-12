# Schiefersand Sidebar

Eine Seitenleiste mit Uhr, Navigation, Räumen und Personen links neben allen Seiten eines
Home-Assistant-Dashboards. Die Seiten selbst bleiben normale Ansichten und lassen sich mit dem
Editor von Home Assistant bearbeiten.

![Dashboard mit Seitenleiste](images/sidebar.png)

## Voraussetzungen

- [Schiefersand Cards](https://github.com/cheinisch/schiefersand-cards) ab 0.4.0 (liefert die Leiste selbst)
- [Schiefersand Theme](https://github.com/cheinisch/schiefersand-theme) und
  [Schiefersand Icons](https://github.com/cheinisch/schiefersand-icons) für das gezeigte Aussehen

## Installation

In HACS als benutzerdefiniertes Repository vom Typ **Dashboard** hinzufügen, herunterladen und den
Browser neu laden.

## Einrichten

Die Leiste erscheint nur bei Dashboards, deren Konfiguration den Schlüssel `schiefersand_sidebar`
enthält. Er gehört im Raw-Konfigurationseditor auf die oberste Ebene, neben `views`:

```yaml
schiefersand_sidebar:
  theme: Schiefersand
  width: 250
  items:
    - { name: Übersicht, path: uebersicht, icon: sand:layout-grid }
  rooms:
    - { name: Wohnzimmer, path: wohnzimmer, temperature: sensor.wohnzimmer_temperatur, lights: [light.wohnzimmer] }
  persons:
    - person.alex
views:
  - ...
```

Ein vollständiges Beispiel steht in [`examples/dashboard.yaml`](examples/dashboard.yaml).

Auf schmalen Bildschirmen wird aus der Leiste eine Navigation am unteren Rand (dafür Cards ab 0.5.0)
mit den ersten vier Seiten und einem Menü, das alle Seiten, Räume und Personen auflistet.

## Hinweis

Home Assistant hat für eine solche Leiste keine offizielle Schnittstelle. Das Modul hängt sich in die
Dashboard-Hülle ein. Ändert ein Update deren Aufbau, erscheint die Leiste nicht mehr; die Karten des
Dashboards bleiben nutzbar. Getestet mit Home Assistant 2026.12.

## Lizenz

Siehe [LICENSE](LICENSE).
