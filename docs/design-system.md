# Design system

## Foundations

The design system is token-based. Components do not define their own palette or spacing values; they reference the custom properties in `public/css/tokens.css`.

## Colour

- **Background**: page canvas.
- **Surface**: cards, header, footer, controls and menus.
- **Text**: primary reading text.
- **Muted text**: secondary copy and metadata.
- **Border**: separators and component boundaries.
- **Accent**: links and keyboard focus.
- **Success**: positive status.
- **Danger**: errors and destructive status.

The light theme uses dark text on light surfaces. The dark theme uses light text on dark surfaces. Muted text is chosen so body copy reaches at least 4.5:1 against both backgrounds.

Theme precedence is:

1. `:root[data-theme="light"]` or `:root[data-theme="dark"]`
2. the operating-system preference from `prefers-color-scheme`
3. the light `:root` values

## Typography

The type scale is 0.75rem, 0.875rem, 1rem, 1.25rem, 1.5rem, 2rem and 2.5rem. Body text uses the base size; display and heading sizes step down or up from that scale.

## Spacing

Spacing is based on 4px (`0.25rem`) and 8px (`0.5rem`) increments. The scale includes 1 through 16, with layout padding and component gaps using these tokens only.

## Radii and shadows

Radii are small for controls, medium for cards and menus, and pill-shaped for tags. Shadows are subtle for resting cards and stronger for floating menus.

## Components

Buttons and menu controls have a minimum 44px touch target. Cards use a surface, border, radius and resting shadow. Tags use a neutral surface and pill radius. Sections and containers provide responsive content spacing. The header and footer use surface, border and container tokens.
