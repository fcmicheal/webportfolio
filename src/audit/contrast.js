function hexToRgb(hex) {
  const value = hex.trim().replace("#", "");
  if (/^[0-9a-f]{3}$/i.test(value)) {
    return [1,3,5].map((i) => parseInt(value[i] + value[i], 16));
  }
  if (/^[0-9a-f]{6}$/i.test(value)) {
    return [0,2,4].map((i) => parseInt(value.slice(i, i + 2), 16));
  }
  return null;
}

export function relativeLuminance(rgb) {
  const values = [rgb[0], rgb[1], rgb[2]].map((channel) => {
    const scaled = channel / 255;
    return scaled <= 0.04045 ? scaled / 12.92 : ((scaled + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * values[0] + 0.7152 * values[1] + 0.0722 * values[2];
}

export function contrastRatio(a, b) {
  const rgba = (value) => {
    if (Array.isArray(value)) return value;
    if (typeof value === "string") {
      const hex = hexToRgb(value);
      if (hex) return hex;
      const match = value.match(/rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:[,\s/]+([\d.]+))?\s*\)/i);
      if (match) {
        let alpha = match[4] === undefined ? 1 : Number(match[4]);
        if (alpha > 1 && match[4]?.includes("%")) alpha /= 100;
        return [Number(match[1]), Number(match[2]), Number(match[3]), alpha];
      }
    }
    throw new TypeError("Expected RGB, RGBA or hex colour");
  };
  const composite = (colour, backdrop = [255,255,255]) => {
    const rgb = rgba(colour);
    if (rgb.length < 4) return rgb;
    const alpha = rgb[3];
    return [0,1,2].map((i) => rgb[i] * alpha + backdrop[i] * (1 - alpha));
  };
  const first = composite(a);
  const second = composite(b, first);
  const l1 = relativeLuminance(first);
  const l2 = relativeLuminance(second);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

export function parseCustomProperties(css) {
  const result = {};
  const blockPattern = /([^{}]+)\{([^{}]*)\}/g;
  let match;
  while ((match = blockPattern.exec(String(css ?? ""))) !== null) {
    const selector = match[1].trim();
    const properties = {};
    for (const declaration of match[2].split(";")) {
      const separator = declaration.indexOf(":");
      if (separator > -1) properties[declaration.slice(0, separator).trim()] = declaration.slice(separator + 1).trim();
    }
    if (selector.startsWith(":root[data-theme=\"light\"]")) result.light = { ...result.light, ...properties };
    else if (selector.startsWith(":root[data-theme=\"dark\"]")) result.dark = { ...result.dark, ...properties };
    else if (selector === ":root" && !result.base) result.base = properties;
  }
  for (const theme of ["light", "dark"]) result[theme] = { ...(result.base ?? {}), ...(result[theme] ?? {}) };
  return result;
}

export const parseTokens = parseCustomProperties;
export const parseTokenCss = parseCustomProperties;
