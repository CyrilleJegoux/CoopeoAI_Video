/** Position des 5 lignes de la facture : partagée par les plans 2 et 3. */
export const LIGNES_Y = [142, 178, 214, 250, 286] as const;
export const FACTURE = { angle: -2, pivot: [200, 210] as [number, number] };

/** Point de la facture une fois penchée. */
export const surFacture = (x: number, y: number) => {
  const r = (FACTURE.angle * Math.PI) / 180;
  const [px, py] = FACTURE.pivot;
  return { x: px + (x - px) * Math.cos(r) - (y - py) * Math.sin(r), y: py + (x - px) * Math.sin(r) + (y - py) * Math.cos(r) };
};
