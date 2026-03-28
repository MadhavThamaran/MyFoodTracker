export const COMMON_UNITS: string[] = [
  'g', 'ml', 'fl oz', 'oz', 'lbs', 'cup', 'cups', 'tbsp', 'tsp', 'L', 'count', 'piece', 'slice', 'serving'
];

export function convertToGrams(quantity: number, unit: string | undefined): number {
  const u = (unit ?? 'g').toLowerCase().trim();
  switch (u) {
    case 'g':
    case 'gram':
    case 'grams':
      return quantity;
    case 'oz':
    case 'ounce':
    case 'ounces':
      return quantity * 28.3495;
    case 'lb':
    case 'lbs':
    case 'pound':
    case 'pounds':
      return quantity * 453.592;
    case 'kg':
    case 'kilogram':
    case 'kilograms':
      return quantity * 1000;
    case 'cup':
    case 'cups':
      return quantity * 236.588;
    case 'tbsp':
    case 'tablespoon':
    case 'tablespoons':
      return quantity * 14.787;
    case 'tsp':
    case 'teaspoon':
    case 'teaspoons':
      return quantity * 4.929;
    case 'fl oz':
    case 'fl. oz':
    case 'fluid ounce':
    case 'fluid ounces':
      return quantity * 29.5735;
    case 'ml':
    case 'milliliter':
    case 'milliliters':
      return quantity * 1;
    case 'l':
    case 'liter':
    case 'liters':
      return quantity * 1000;
    case 'count':
    case 'counts':
    case 'can':
    case 'cans':
    case 'bottle':
    case 'bottles':
      return quantity * 100; // 1 count = full item; macros stored per-count as per-100g
    case 'piece':
    case 'pieces':
    case 'large egg':
      return quantity * 50;
    case 'medium egg':
      return quantity * 44;
    case 'slice':
    case 'slices':
      return quantity * 28;
    case 'serving':
    case 'servings':
      return quantity * 100; // assume 100g serving if unspecified
    default:
      return quantity; // fallback: treat as grams
  }
}
