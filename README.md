# Schiefersand Sidebar

A sidebar with clock, navigation, rooms and persons to the left of all pages of a Home Assistant
dashboard. The pages themselves remain regular views and can be edited with the Home Assistant editor.

![Dashboard with sidebar](images/sidebar.png)

## Requirements

The sidebar works on its own. For the look shown here:

- [Schiefersand Cards](https://github.com/cheinisch/schiefersand-cards) 0.4.0 or later for the cards,
- [Schiefersand Theme](https://github.com/cheinisch/schiefersand-theme) and
  [Schiefersand Icons](https://github.com/cheinisch/schiefersand-icons)

## Installation

Add it in HACS as a custom repository of type **Dashboard**, download it and reload the browser.

## Setup

The sidebar only appears on dashboards whose configuration contains the key `schiefersand_sidebar`.
It goes on the top level in the raw configuration editor, next to `views`:

```yaml
schiefersand_sidebar:
  theme: Schiefersand
  width: 250
  items:
    - { name: Overview, path: overview, icon: sand:layout-grid }
  rooms:
    - { name: Living room, path: living-room, temperature: sensor.living_room_temperature, lights: [light.living_room] }
  persons:
    - person.alex
views:
  - ...
```

A complete example is in [`examples/dashboard.yaml`](examples/dashboard.yaml).

On narrow screens the sidebar turns into a navigation bar at the bottom with the first four pages
and a menu that lists all pages, rooms and persons.

## Note

Home Assistant has no official interface for a sidebar like this. The module hooks into the dashboard
shell. If an update changes its structure, the sidebar no longer appears; the cards of the dashboard
remain usable. Tested with Home Assistant 2026.12.

## License

See [LICENSE](LICENSE).
